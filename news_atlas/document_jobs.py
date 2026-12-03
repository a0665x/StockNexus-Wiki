"""Durable, serial semantic preparation. Publication remains an explicit action."""
import contextlib
import json
import logging
from pathlib import Path
import sqlite3
import threading
import uuid

from . import documents
from .document_pdf import semantic_groups
from .document_processing import bridge
from .wiki.store import now

_SERVICE_LOCK = threading.Lock()


def manifests(records):
    children = {}
    for row in records:
        children.setdefault(row.get('parent_id'), []).append(row['id'])
    for row in records:
        if row['kind'] != 'document':
            continue
        seen = set()
        pending = list(children.get(row['id'], []))
        while pending:
            ident = pending.pop()
            if ident in seen:
                continue
            seen.add(ident)
            pending.extend(children.get(ident, []))
        row['members'] = [r['id'] for r in records if r['id'] in seen]


class DocumentJobs:
    def __init__(self, root, *, start_worker=True, segment=bridge):
        self.root = Path(root)
        self.path = self.root/'private/document-jobs.sqlite3'
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.segment = segment
        self.lock = threading.RLock()
        self.wake = threading.Event()
        self.closed = threading.Event()
        with self.connect() as db:
            db.execute('PRAGMA journal_mode=WAL')
            db.execute('CREATE TABLE IF NOT EXISTS jobs (id TEXT PRIMARY KEY,status TEXT NOT NULL,updated_at TEXT NOT NULL,payload TEXT NOT NULL,error TEXT,done INTEGER NOT NULL,total INTEGER NOT NULL,call_id TEXT)')
            columns={r['name'] for r in db.execute('PRAGMA table_info(jobs)')}
            for field in ('collection','source','label'):
                if field not in columns:
                    db.execute(f"ALTER TABLE jobs ADD COLUMN {field} TEXT NOT NULL DEFAULT ''")
                    if field!='label':
                        db.execute(f"UPDATE jobs SET {field}=json_extract(payload,'$.{field}')")
            db.execute('CREATE INDEX IF NOT EXISTS job_source ON jobs(collection,source,status)')
            db.execute('CREATE INDEX IF NOT EXISTS job_queue ON jobs(status,updated_at)')
            db.execute("UPDATE jobs SET status='interrupted',call_id=NULL WHERE status='running'")
        self.thread = None
        if start_worker:
            self.thread = threading.Thread(target=self.worker, name='document-preparation', daemon=True)
            self.thread.start()

    @contextlib.contextmanager
    def connect(self):
        db = sqlite3.connect(self.path, timeout=15)
        db.row_factory = sqlite3.Row
        try:
            with db:
                yield db
        finally:
            db.close()

    def get(self, ident, since=None):
        with self.connect() as db:
            if since:
                summary=db.execute('SELECT id,status,updated_at,error,done,total FROM jobs WHERE id=?',(ident,)).fetchone()
                if summary and summary['updated_at']==since:
                    return {**dict(summary),'unchanged':True}
            row = db.execute('SELECT * FROM jobs WHERE id=?', (ident,)).fetchone()
        if not row:
            raise ValueError('Unknown document job')
        return {**dict(row), 'draft':json.loads(row['payload']), 'payload':None}

    def list(self):
        with self.connect() as db:
            return [dict(row) for row in db.execute("SELECT id,status,updated_at,error,done,total,collection,source,label FROM jobs WHERE status IN ('queued','running') OR id IN (SELECT id FROM jobs ORDER BY updated_at DESC LIMIT 100) ORDER BY (status IN ('queued','running')) DESC,updated_at DESC")]

    @staticmethod
    def overlapping(db, collection, source, records):
        ids={row['id'] for row in records}
        for row in db.execute("SELECT payload FROM jobs WHERE status IN ('queued','running') AND collection=? AND source=?",(collection,source)):
            if any(record['id'] in ids for record in json.loads(row[0])['records']):
                return True
        return False

    def start(self, body):
        if body.get('job_id'):
            with self.lock, self.connect() as db:
                job = self.get(body['job_id'])
                if job['status'] not in ('interrupted','failed','cancelled'):
                    raise ValueError('This job cannot be resumed')
                if self.overlapping(db,job['draft']['collection'],job['draft']['source'],job['draft']['records']):
                    raise ValueError('An overlapping document already has an active draft')
                db.execute("UPDATE jobs SET status='queued',error=NULL,updated_at=? WHERE id=?", (now(), job['id']))
                self.wake.set()
                return {'id':job['id'], 'status':'queued'}
        collection, source = body.get('collection'), body.get('source')
        documents.folder(self.root, collection)
        documents.records_schema.slug(source)
        records = body.get('records')
        if not isinstance(records, list) or not 1 <= len(records) <= 10000:
            raise ValueError('Provide 1–10000 original records')
        for row in records:
            documents.records_schema.validate(row, 'draft')
            if row['kind']=='passage' and not row.get('locator',{}).get('spans'):
                raise ValueError('Passages require original source spans')
        index = {row['id']:row for row in records}
        if len(index)!=len(records):
            raise ValueError('Duplicate record IDs')
        for row in records:
            seen = set()
            while row.get('parent_id'):
                if row['id'] in seen or row['parent_id'] not in index:
                    raise ValueError('Invalid draft hierarchy')
                seen.add(row['id'])
                row = index[row['parent_id']]
        model = body.get('model') or None
        if model is not None and (not isinstance(model,str) or len(model)>100):
            raise ValueError('Invalid model')
        payload = dict(collection=collection,source=source,records=records,
                       warnings=body.get('warnings',[]),model=model)
        total = sum(r['kind']=='passage' and r.get('extraction')!='model-grouped-original-text' for r in records)
        titles=[r['title'] for r in records if r['kind']=='document']
        label=', '.join(titles[:3])[:500]+(f' + {len(titles)-3}' if len(titles)>3 else '')
        ident = uuid.uuid4().hex
        with self.lock, self.connect() as db:
            if self.overlapping(db,collection,source,records):
                raise ValueError('An overlapping document already has an active draft')
            db.execute('INSERT INTO jobs (id,status,updated_at,payload,error,done,total,call_id,collection,source,label) VALUES (?,?,?,?,?,?,?,NULL,?,?,?)', (ident,'queued',now(),json.dumps(payload,ensure_ascii=False),None,0,total,collection,source,label))
        self.wake.set()
        return {'id':ident,'status':'queued'}

    def cancel(self, ident):
        with self.lock, self.connect() as db:
            job = self.get(ident)
            db.execute("UPDATE jobs SET status='cancelled',updated_at=? WHERE id=? AND status IN ('queued','running')", (now(),ident))
        if job['call_id']:
            try:
                self.segment(self.root,'/documents/cancel',{'job_id':job['call_id']})
            except RuntimeError:
                pass
        return {'id':ident,'status':self.get(ident)['status']}

    def archive(self, ident):
        with self.lock, self.connect() as db:
            job=self.get(ident)
            if job['status'] in ('queued','running'):
                raise ValueError('Stop this job before archiving it')
            db.execute("UPDATE jobs SET status='archived',updated_at=? WHERE id=?",(now(),ident))
        return {'id':ident,'status':'archived'}

    def process(self, ident):
        with self.lock, self.connect() as db:
            if not db.execute("UPDATE jobs SET status='running',updated_at=? WHERE id=? AND status='queued'", (now(),ident)).rowcount:
                return
        job = self.get(ident)
        draft = job['draft']
        try:
            if not draft.get('model'):
                catalog = self.segment(self.root,'/wiki/models')
                draft['model'] = catalog.get('default_model') or next((m['id'] for m in catalog.get('models',[])),None)
                if not draft['model']:
                    raise RuntimeError('Model catalog is unavailable')
            while not self.closed.is_set():
                if self.get(ident)['status']!='running':
                    return
                pending = [r for r in draft['records'] if r['kind']=='passage' and r.get('extraction')!='model-grouped-original-text']
                if not pending:
                    with self.connect() as db:
                        db.execute("UPDATE jobs SET status='completed',call_id=NULL,updated_at=? WHERE id=? AND status='running'", (now(),ident))
                    return
                first = pending[0]
                peers = [r for r in draft['records'] if r['kind']=='passage' and r['parent_id']==first['parent_id']]
                batch, size = [], 0
                for row in peers[peers.index(first):]:
                    if row.get('extraction')=='model-grouped-original-text' or len(batch)>=80 or size+len(row['text'])>30000:
                        break
                    batch.append(row)
                    size += len(row['text'])
                if not batch:
                    raise ValueError('An original passage exceeds 30000 characters; split it in preview before retrying')
                call = uuid.uuid4().hex
                with self.lock, self.connect() as db:
                    if not db.execute("UPDATE jobs SET call_id=? WHERE id=? AND status='running'", (call,ident)).rowcount:
                        return
                result = self.segment(self.root,'/documents/segment',dict(job_id=call,model=draft['model'],passages=[dict(index=i,text=r['text'],heading=r['locator'].get('heading','')) for i,r in enumerate(batch)]))
                grouped = semantic_groups(batch,result['groups'])
                for row in grouped:
                    documents.records_schema.validate(row,'draft')
                with self.lock, self.connect() as db:
                    if self.get(ident)['status']!='running':
                        return
                    ids = {r['id'] for r in batch}
                    offset = next(i for i,r in enumerate(draft['records']) if r['id'] in ids)
                    draft['records'] = [r for r in draft['records'] if r['id'] not in ids]
                    draft['records'][offset:offset] = grouped
                    manifests(draft['records'])
                    db.execute('UPDATE jobs SET payload=?,done=done+?,call_id=NULL,updated_at=? WHERE id=?', (json.dumps(draft,ensure_ascii=False),len(batch),now(),ident))
        except Exception as exc:
            logging.getLogger(__name__).warning('Document job %s failed: %s',ident,type(exc).__name__)
            with self.connect() as db:
                db.execute("UPDATE jobs SET status='failed',error=?,call_id=NULL,updated_at=? WHERE id=? AND status='running'", (str(exc)[:1000],now(),ident))

    def worker(self):
        while not self.closed.is_set():
            with self.connect() as db:
                row = db.execute("SELECT id FROM jobs WHERE status='queued' ORDER BY updated_at LIMIT 1").fetchone()
            if row:
                self.process(row['id'])
            else:
                self.wake.wait(2)
                self.wake.clear()

    def close(self):
        self.closed.set()
        self.wake.set()


def service(handler):
    # Initialized before serving in production; lazy path supports embedded/test servers.
    with _SERVICE_LOCK:
        if not hasattr(handler.server,'document_jobs'):
            handler.server.document_jobs=DocumentJobs(handler.store.path.parent)
    return handler.server.document_jobs


def handle(handler):
    from urllib.parse import parse_qs,urlsplit
    from .wiki.http import writable
    if not writable(handler):
        handler.json_response(403,{'error':'Use an allowed same-origin host'})
        return
    url=urlsplit(handler.path)
    try:
        jobs=service(handler)
        if handler.command=='GET':
            params=parse_qs(url.query)
            ident=params.get('id',[None])[0]
            result=jobs.get(ident,params.get('since',[None])[0]) if ident else {'jobs':jobs.list()}
        else:
            length=int(handler.headers.get('Content-Length','0'))
            if not 0<length<=32*1024*1024 or handler.headers.get_content_type()!='application/json':
                raise ValueError('Expected JSON, up to 32 MiB')
            body=json.loads(handler.rfile.read(length))
            if not isinstance(body,dict):
                raise ValueError('Expected JSON object')
            if url.path.endswith('/job-cancel'):
                result=jobs.cancel(body.get('id'))
            elif url.path.endswith('/job-archive'):
                result=jobs.archive(body.get('id'))
            else:
                result=jobs.start(body)
        handler.json_response(200 if handler.command=='GET' else 202,result)
    except (ValueError,TypeError,KeyError) as exc:
        handler.json_response(400,{'error':str(exc)})
    except (OSError,sqlite3.Error):
        handler.json_response(503,{'error':'Document job storage is unavailable'})
