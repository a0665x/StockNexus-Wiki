"""Compile frozen Project inputs and publish validated L1 groups progressively."""
import json
import contextlib
from pathlib import Path
import sqlite3
import threading
from urllib.parse import urlencode

from .document_pdf import extract_pdf
from .project_files import atomic
from .wiki.store import WikiStore, capture, digest, encode, now
from .wiki.workbench import settings
from .wiki.compiler import WikiService


class ProjectCompiler(WikiService):
    """Reuse the validated compiler without starting stock maintenance or migration."""
    def __init__(self, projects, ident):
        self.projects, self.ident = projects, ident
        self.news, self.data_root, self.root = projects.wiki.news, projects.root, projects.wiki.root
        self.bridge_request = projects.wiki.bridge_request
        runner = projects.wiki.runner
        self.runner = self.bridge if getattr(runner,'__func__',None) is WikiService.bridge else runner
        self.lock, self.stop, self.wake = threading.RLock(), projects.stop, threading.Event()
        self.active = None

    def research_inputs(self, ident):
        return {'project':self.ident,'stock':None,'collection':self.projects.record(self.ident)['name'],
                'stocks':[]}


def store_for(projects, ident, generation):
    return WikiStore(projects.root, 'PROJECT:'+ident,
                     folder=projects.folder(ident)/'artifacts'/'states'/generation)


def news_snapshot(projects, sources):
    if not projects.wiki:
        return [], list(sources)
    available = {r['instrument']:r for r in projects.wiki.news_catalog()}
    rows, gaps = {}, []
    for source in sources:
        if source not in available:
            gaps.append(source)
            continue
        # Read an existing catalogued DB, never create a guessed company/ticker DB.
        path = projects.root/'graph'/available[source]['ticker']/'news-atlas.sqlite3'
        with contextlib.closing(sqlite3.connect(path.resolve().as_uri()+'?mode=ro',uri=True)) as db:
            found = db.execute('SELECT payload FROM articles ORDER BY id,provider LIMIT 10001').fetchall()
        if len(found)>10000:
            raise ValueError('Project news source exceeds 10,000 articles')
        for raw in found:
            article = capture(json.loads(raw[0]))
            entry = rows.setdefault(article['revision_id'],dict(article,project_news_sources=[]))
            entry['project_news_sources'].append(source)
    return sorted(rows.values(),key=lambda a:a['revision_id']), gaps


def extract(projects, ident, path, info):
    base = projects.folder(ident)/'artifacts'
    cache = base/'parsed'/(info['hash']+'.json')
    if cache.exists():
        return json.loads(cache.read_text())
    original = base/'originals'/info['hash']
    if Path(path).suffix.lower() == '.pdf':
        result = extract_pdf(original,Path(path).name)
        if not any(r.get('text','').strip() for r in result['records']):
            raise ValueError('PDF has no readable text; OCR is required: '+path)
        records = result['records']
    else:
        text = original.read_text(encoding='utf-8-sig')
        if not text.strip():
            raise ValueError('Document has no readable text: '+path)
        root = digest(info['hash'])[:24]
        records = [dict(id=root,kind='document',title=Path(path).name,evidence=False)]
        for offset in range(0,len(text),4000):
            records.append(dict(id=digest([root,offset])[:24],kind='passage',title=Path(path).name,
                                parent_id=root,text=text[offset:offset+4000],locator={'offset':offset}))
    atomic(cache,encode(records).encode())
    return records


def evidence(projects, ident, files):
    rows, graph, seen = [], [], set()
    for path,info in sorted(files.items()):
        if not info.get('supported') or info.get('hash') in seen:
            continue
        seen.add(info['hash'])
        records = extract(projects,ident,path,info)
        prefix = info['hash']+':'
        for record in records:
            node = {**record,'id':prefix+record['id'],'file':path,'content_hash':info['hash']}
            if record.get('parent_id'):
                node['parent_id'] = prefix+record['parent_id']
            graph.append(node)
            if record.get('evidence',True) is False or not record.get('text','').strip():
                continue
            for offset in range(0,len(record['text']),4000):
                text = record['text'][offset:offset+4000]
                if not text.strip():
                    continue
                logical = digest([ident,info['hash'],record['id'],offset])
                title = record['title']
                fingerprint = digest([logical,title,text])
                rows.append(dict(id=logical,revision_id='article-'+fingerprint,content_hash=fingerprint,
                    provider='document',title=title,summary=text,published_at=None,
                    url='/api/projects/original?'+urlencode(dict(project=ident,hash=info['hash'],name=path)),
                    document=dict(project=ident,collection='project_'+ident.lower(),source=info['hash'][:32],
                                  id=record['id'],document_id=info['hash'],revision=1,offset=offset,
                                  locator=record.get('locator',{}),path=path,available_at=now())))
    return rows, graph


def prune(store, active):
    """Invalidate dependent conclusions in the private copy; retain cited originals."""
    with store.connection() as db:
        nodes = {r['id']:json.loads(r['payload']) for r in db.execute('SELECT id,payload FROM nodes')}
        removed = {key for key,n in nodes.items() if
                   (n['kind']=='ArticleRevision' and key not in active) or
                   any(c['article_revision_id'] not in active for c in n.get('citations',[]))}
        edges = list(db.execute('SELECT source,target FROM edges'))
        while True:
            more = {r['source'] for r in edges if r['target'] in removed and r['source'] in nodes and nodes[r['source']]['kind']!='ArticleRevision'}-removed
            if not more:
                break
            removed.update(more)
        retry = {c['article_revision_id'] for key in removed for c in nodes[key].get('citations',[]) if c['article_revision_id'] in active}
        db.execute('DELETE FROM edges WHERE source IN (SELECT value FROM json_each(?)) OR target IN (SELECT value FROM json_each(?))',(encode(sorted(removed)),encode(sorted(removed))))
        db.execute('DELETE FROM nodes WHERE id IN (SELECT value FROM json_each(?))',(encode(sorted(removed)),))
        db.execute('DELETE FROM extractions WHERE revision IN (SELECT value FROM json_each(?))',(encode(sorted(retry)),))
        db.execute('INSERT OR REPLACE INTO metadata VALUES (?,?)',('project_active_revisions',encode(sorted(active))))


def build(projects, ident, job):
    previous = projects.state(ident).get('published')
    store = store_for(projects,ident,job['id'])
    if previous:
        with store_for(projects,ident,previous['generation']).connection() as source, store.connection() as destination:
            source.backup(destination)
    if job.get('retry_empty'):
        # Re-extract empty L1 without discarding immutable research snapshots.
        with store.connection() as db:
            for table in ('extractions','document_reviews','review_coverage','reviews','wiki_segments'):
                db.execute('DELETE FROM '+table)
    projects.progress(ident,job['id'],'extracting',0,len(job['files']))
    if job.get('semantic_generation'):
        from .project_semantics import semantic_evidence
        rows,graph=semantic_evidence(projects,ident,job['semantic_generation'],job['files'])
    else:
        rows, graph = evidence(projects,ident,job['files'])
    rows=[a for a in rows if a.get('document',{}).get('path') in job['files']]
    graph=[n for n in graph if n.get('file') in job['files']]
    from .project_taxonomy import seed
    seed(store,graph)
    if len(rows)>10000:
        raise ValueError('Project exceeds 10,000 evidence passages; split the folder or reduce selected news sources')
    active = {a['revision_id'] for a in rows}
    prune(store,active)
    store.ingest(rows)
    cfg = {**settings({'strategy':'lexical','evidence_size':1}), 'model':job['model'],
           'enabled':False,'catch_up':False,'subscriptions':[], 'revision_ids':[a['revision_id'] for a in rows],
           'document_ids':[a['revision_id'] for a in rows if a.get('document')], 'include_documents':False}
    store.configure(cfg)
    atomic(store.folder/'document-graph.json',encode(graph).encode())
    wiki_job = store.enqueue(job['model'],revision_ids=cfg['revision_ids'])
    engine = ProjectCompiler(projects,ident)
    projects.progress(ident,job['id'],'compiling',0,len(store.pending(revision_ids=cfg['revision_ids'])))
    while True:
        if not projects.running(ident,job['id']):
            store.cancel(wiki_job)
            return None
        engine.process(store,max_groups=1)
        current = next(j for j in store.jobs() if j['id']==wiki_job)
        if current['status'] not in ('queued','completed'):
            raise ValueError(current.get('error') or 'Project compilation did not complete')
        # Each compiler group is transactionally validated. Make completed L1
        # available without waiting for remaining evidence or a separate L2 job.
        with projects.lock:
            if projects.running(ident,job['id']):
                state=projects.state(ident)
                pending={a['revision_id'] for a in store.pending(revision_ids=cfg['revision_ids'])}
                complete_files={p:f for p,f in job['files'].items()
                    if not any(a['revision_id'] in pending for a in rows if a.get('document',{}).get('path')==p)}
                state['published']=dict(generation=job['id'],semantic_generation=job.get('semantic_generation'),
                    files=complete_files,news=[],news_sources=[],published_at=now(),partial=bool(pending))
                projects.save(ident,state)
        current = next(j for j in store.jobs() if j['id']==wiki_job)
        projects.progress(ident,job['id'],'compiling',current['done'],len(current['payload']['revisions']))
        if current['status'] == 'completed':
            if store.known(rows):
                raise ValueError('Some evidence is still pending; the previous complete result is retained')
            break
        if current['status'] != 'queued':
            raise ValueError(current.get('error') or 'Project compilation did not complete')
    # Completed groups are already readable; checkpoint the finished publication.
    with store.connection() as db:
        db.execute('PRAGMA wal_checkpoint(TRUNCATE)')
    return dict(generation=job['id'],semantic_generation=job.get('semantic_generation'),files=job['files'],news=job['news'],news_sources=job['news_sources'],published_at=now())
