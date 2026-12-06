"""Stable research pools. Only an explicit update creates cost-bearing work."""
import contextlib
import json
import os
from pathlib import Path
import re
import sqlite3
import threading
import time
import uuid

from . import project_files
from .project_semantics import SemanticProjects
from .wiki.store import encode, now, digest


class Projects(SemanticProjects):
    def __init__(self, root, *, roots=None, clock=time.time, start_worker=True, wiki=None, stable_seconds=2):
        self.root = Path(root)
        self.base = self.root/'projects'
        self.base.mkdir(parents=True, exist_ok=True)
        self.path = self.base/'projects.sqlite3'
        self.roots = [Path(p).resolve() for p in (roots if roots is not None else os.environ.get('NEWS_ATLAS_PROJECT_ROOTS','').split(os.pathsep)) if p]
        self.clock, self.stable_seconds, self.wiki = clock, stable_seconds, wiki
        self.lock = threading.RLock()
        self.stop = threading.Event()
        self.thread = None
        self.work_thread = None
        with self.connect() as db:
            db.execute('CREATE TABLE IF NOT EXISTS projects (id TEXT PRIMARY KEY, name TEXT NOT NULL, directory TEXT NOT NULL, source TEXT UNIQUE, mode TEXT NOT NULL)')
            db.execute('CREATE TABLE IF NOT EXISTS create_requests (id TEXT PRIMARY KEY, project TEXT NOT NULL, signature TEXT NOT NULL)')
        for p in self.list():
            state = self.state(p['id'])
            if state.get('semantic_job',{}).get('status') in ('running','queued'):
                state['semantic_job'].update(status='interrupted',error='Service restarted; press Start to resume.')
                self.save(p['id'],state)
            if state.get('job') and state['job']['status']=='running':
                state['job'].update(status='interrupted',error='Service restarted; press Update to retry. The last complete result is retained.')
                self.save(p['id'],state)
            if state.get('published'):
                with self.wiki_store(p['id']).connection() as db:
                    db.execute("UPDATE research_jobs SET status='failed',error='Service restarted; retry research explicitly',updated_at=? WHERE status='running'",(now(),))
        if start_worker:
            self.thread = threading.Thread(target=self.loop, daemon=True, name='project-sync')
            self.thread.start()
            self.work_thread = threading.Thread(target=self.work_loop,daemon=True,name='project-worker')
            self.work_thread.start()

    @contextlib.contextmanager
    def connect(self, ident=None):
        path = self.path if ident is None else self.folder(ident)/'project.sqlite3'
        db = sqlite3.connect(path, timeout=15)
        db.row_factory = sqlite3.Row
        try:
            with db:
                yield db
        finally:
            db.close()

    def record(self, ident):
        if not isinstance(ident, str) or not re.fullmatch(r'[A-F0-9]{20}', ident):
            raise ValueError('Unknown Project')
        with self.connect() as db:
            row = db.execute('SELECT * FROM projects WHERE id=?',(ident,)).fetchone()
        if not row:
            raise ValueError('Unknown Project')
        return dict(row)

    def folder(self, ident):
        return self.base/self.record(ident)['directory']

    def state(self, ident):
        with self.connect(ident) as db:
            return json.loads(db.execute("SELECT value FROM state WHERE key='state'").fetchone()[0])

    def save(self, ident, state):
        with self.connect(ident) as db:
            db.execute("UPDATE state SET value=? WHERE key='state'",(encode(state),))

    def create(self, body):
        name = body.get('name','').strip()
        if not 1 <= len(name) <= 100:
            raise ValueError('Enter a Project name (1–100 characters)')
        mode = body.get('mode','linked')
        if mode not in ('linked','upload','host'):
            raise ValueError('Choose linked folder or one-time upload')
        source = None
        token = body.get('request_id')
        if token is not None and (not isinstance(token,str) or not re.fullmatch(r'[A-Za-z0-9_-]{8,100}',token)):
            raise ValueError('Invalid create request identity')
        if mode=='host':
            source=self.wiki.bridge_request('/projects/folders',{'action':'info','grant':body.get('folder_grant')})['path']
        if mode == 'linked':
            raw = Path(body.get('folder',''))
            source = raw.resolve()
            if not raw.is_absolute() or raw.is_symlink() or not source.is_dir() or not any(source.is_relative_to(r) for r in self.roots) or source.is_relative_to(self.base.resolve()):
                raise ValueError('Select an available folder inside the configured Project source roots')
            source = str(source)
        sources=body.get('news_sources',[])
        if not isinstance(sources,list) or len(sources)>20 or any(not isinstance(s,str) for s in sources):raise ValueError('Select existing news databases')
        if sources and not set(sources)<={s['instrument'] for s in self.wiki.news_catalog()}:raise ValueError('Select existing news databases')
        from .project_compile import news_snapshot
        selected_news,gaps=news_snapshot(self,sources)
        with self.lock:
            with self.connect() as db:
                db.execute('BEGIN IMMEDIATE')
                signature=digest([name,mode,source,sorted(sources)])
                if token:
                    repeated=db.execute('SELECT project,signature FROM create_requests WHERE id=?',(token,)).fetchone()
                    if repeated:
                        if repeated['signature']!=signature:
                            raise ValueError('This create request already belongs to a different Project definition')
                        return self.get(repeated['project'])
                if source:
                    existing = db.execute('SELECT id FROM projects WHERE source=?',(source,)).fetchone()
                    if existing:
                        if mode=='host':raise ValueError('This folder already has a Project; open that Project instead')
                        return self.get(existing['id'])
                ident = uuid.uuid4().hex[:20].upper()
                slug = re.sub(r'[^a-zA-Z0-9_-]+','_',name).strip('_')[:50] or 'project'
                directory = slug+'--'+ident[:8].lower()
                folder = self.base/directory
                folder.mkdir()
                with sqlite3.connect(folder/'project.sqlite3') as state_db:
                    state_db.execute('CREATE TABLE state (key TEXT PRIMARY KEY,value TEXT NOT NULL)')
                    initial = dict(folder_grant=body.get('folder_grant') if mode=='host' else None,files={}, observations={}, waiting=[], skipped=[], published=None,
                                   news_sources=sorted(set(sources)), news=selected_news, source_gaps=gaps, job=None, scan_status='waiting' if source else 'upload', scanned_at=None)
                    state_db.execute('INSERT INTO state VALUES (?,?)',('state',encode(initial)))
                db.execute('INSERT INTO projects VALUES (?,?,?,?,?)',(ident,name,directory,source,mode))
                if token:
                    db.execute('INSERT INTO create_requests VALUES (?,?,?)',(token,ident,signature))
            return self.get(ident)

    def list(self):
        with self.connect() as db:
            ids = [r[0] for r in db.execute('SELECT id FROM projects ORDER BY name,id')]
        return [self.get(i) for i in ids]

    def get(self, ident):
        record, state = self.record(ident), self.state(ident)
        published = state.get('semantic_published') or state.get('published') or {}
        result = {**record, **state, 'instrument':'PROJECT:'+ident,
                  'pending':project_files.differences(state['files'],published.get('files',{}))}
        result.pop('observations',None)
        result.pop('folder_grant',None)
        wiki_published=state.get('published') or {}
        prior = {a['revision_id'] for a in wiki_published.get('news',[])}
        current = {a['revision_id'] for a in state.get('news',[])}
        result['pending']['news'] = len(prior ^ current)
        result['pending']['scope_changed'] = state['news_sources'] != wiki_published.get('news_sources',[])
        if state.get('job') and state['job']['status'] in ('queued','running'):
            frozen=state['job']
            result['pending_next']=project_files.differences(state['files'],frozen['files'])
            result['pending_next']['news']=len(current ^ {a['revision_id'] for a in frozen['news']})
        result['files'] = [dict(path=p,**r) for p,r in sorted(state['files'].items())]
        result.pop('news',None)
        if result['job']:
            result['job'] = {k:v for k,v in result['job'].items() if k not in ('files','news')}
        if result['published']:
            result['published'] = {k:v for k,v in result['published'].items() if k not in ('files','news','generation')}
            with self.wiki_store(ident).connection() as db:
                result['wiki_opinion_count']=db.execute("SELECT count(*) FROM nodes WHERE kind IN ('Claim','Event','Thesis')").fetchone()[0]
                active=db.execute("SELECT id,status FROM research_jobs WHERE status IN ('queued','running') ORDER BY created_at LIMIT 1").fetchone()
            result['research_job']=dict(active) if active else None
        for key in ('semantic_job','semantic_published'):
            if result.get(key):result[key]={k:v for k,v in result[key].items() if k not in ('files','news')}
        result['wiki_stale']=self.wiki_outdated(state)
        if state.get('semantic_job',{}).get('status') in ('queued','running'):
            result['pending_next']=project_files.differences(state['files'],state['semantic_job']['files'])
            result['pending_next']['news']=len(current ^ {a['revision_id'] for a in state['semantic_job']['news']})
        return result

    def configure(self, ident, body):
        with self.lock:
            state = self.state(ident)
            if any(k in body for k in ('name','news_sources')) and state.get('job') and state['job']['status'] in ('queued','running'):
                raise ValueError('Wait for the update to complete or cancel it before changing sources')
            if any(k in body for k in ('name','news_sources')) and state.get('semantic_job',{}).get('status') in ('queued','running'):
                raise ValueError('Wait for document processing or cancel it before changing sources')
            if 'colors' in body:
                colors=body['colors']
                if not isinstance(colors,dict) or len(colors)>1000 or any(not isinstance(k,str) or not isinstance(v,str) or not re.fullmatch('#[a-fA-F0-9]{6}',v) for k,v in colors.items()):raise ValueError('Invalid tree colors')
                state['colors']=colors
            if 'news_sources' in body:
                from .wiki.store import instrument
                sources = body['news_sources']
                if not isinstance(sources,list) or len(sources)>20:
                    raise ValueError('Select up to 20 news sources')
                available={s['instrument'] for s in self.wiki.news_catalog()}|set(state['news_sources'])
                if any(not isinstance(s,str) or s not in available for s in sources):raise ValueError('Select existing news databases')
                for source in sources:
                    if not isinstance(source,str) or not 1<len(source)<=100:
                        raise ValueError('Invalid company news source')
                    if not source.startswith('company:'):
                        instrument(source)
                        if source.startswith(('RESEARCH:','PROJECT:')):
                            raise ValueError('Select a news source, not another research pool')
                from .project_compile import news_snapshot
                state['news_sources'] = sorted(set(sources))
                state['news'], state['source_gaps'] = news_snapshot(self,state['news_sources'])
            if 'name' in body:
                name = body['name'].strip()
                if not 1 <= len(name) <= 100:
                    raise ValueError('Enter a Project name (1–100 characters)')
                with self.connect() as db:
                    db.execute('UPDATE projects SET name=? WHERE id=?',(name,ident))
            self.save(ident,state)
            return self.get(ident)

    def scan(self, ident):
        with self.lock:
            record, state = self.record(ident), self.state(ident)
            from .project_compile import news_snapshot
            state['news'], state['source_gaps'] = news_snapshot(self,state['news_sources'])
            if record['mode'] not in ('linked','host'):
                self.save(ident,state)
                return self.get(ident)
            try:
                if record['mode']=='host':
                    found=self.wiki.bridge_request('/projects/folders',{'action':'scan','grant':state['folder_grant'],'project':ident},timeout=125)
                    files,observations,waiting,skipped=(found[k] for k in ('files','observations','waiting','skipped'))
                else:
                    files, observations, waiting, skipped = project_files.scan(Path(record['source']),self.folder(ident),
                        state['files'],state['observations'],self.clock(),self.stable_seconds)
                state.update(files=files,observations=observations,waiting=waiting,skipped=skipped,scan_status='syncing' if waiting else 'ready',scan_error=None)
            except (OSError,ValueError,RuntimeError) as error:
                state.update(scan_status='unavailable',scan_error=str(error))
            state['scanned_at'] = now()
            self.save(ident,state)
            return self.get(ident)

    def file_bytes(self, ident, relative):
        relative = project_files.relative(relative)
        file = self.state(ident)['files'].get(relative)
        if not file or not file.get('hash'):
            raise ValueError('File is unavailable')
        return (self.folder(ident)/'artifacts'/'originals'/file['hash']).read_bytes()

    def upload(self, ident, relative, data):
        if self.record(ident)['mode'] != 'upload':
            raise ValueError('This Project follows its linked folder; add files to that folder')
        relative = project_files.relative(relative)
        with self.lock:
            info = project_files.copy_content(self.folder(ident),relative,data)
            state = self.state(ident)
            state['files'][relative] = info
            state['scanned_at'] = now()
            self.save(ident,state)
            return self.get(ident)

    def remove_upload(self, ident, relative):
        if self.record(ident)['mode'] != 'upload':
            raise ValueError('Remove linked files in their source folder')
        relative = project_files.relative(relative)
        with self.lock:
            state = self.state(ident)
            state['files'].pop(relative,None)
            self.save(ident,state)
            return self.get(ident)

    def update(self, ident, body, *, snapshot=None):
        if self.wiki is None:
            raise ValueError('Wiki service is unavailable')
        model = self.wiki.options(body)
        with self.lock:
            state = self.state(ident)
            if state.get('job') and state['job']['status'] in ('queued','running'):
                return state['job']
            with self.wiki_store(ident).connection() as db:
                if db.execute("SELECT 1 FROM research_jobs WHERE status IN ('queued','running')").fetchone():
                    raise ValueError('Wait for Project research to finish before updating sources')
            if snapshot is None and state['scan_status'] in ('waiting','syncing','unavailable'):
                raise ValueError('Wait until the linked folder has finished synchronizing')
            published = state.get('published') or {}
            retry_empty=body.get('retry_empty',False)
            if type(retry_empty) is not bool:raise ValueError('retry_empty must be boolean')
            if retry_empty and (not published or self.get(ident).get('wiki_opinion_count',0)>0):
                raise ValueError('Retry empty L1 is only available when the saved L1 has no viewpoints')
            from .project_compile import news_snapshot
            news, gaps = news_snapshot(self,state['news_sources']) if snapshot is None else (snapshot['news'],[])
            if snapshot is None:state.update(news=news,source_gaps=gaps)
            files=snapshot['files'] if snapshot else state['files']
            sources=snapshot['news_sources'] if snapshot else state['news_sources']
            if not published and not news and not any(f.get('supported') for f in files.values()):
                raise ValueError('Add a supported document or an available news source before updating')
            if not retry_empty and not project_files.differences(files,published.get('files',{}))['total'] and published and news == published.get('news',[]) and sources==published.get('news_sources',[]) and (snapshot is None or published.get('semantic_generation')==snapshot['generation']):
                return {'id':None,'status':'noop'}
            job = dict(id=uuid.uuid4().hex,status='queued',stage='queued',done=0,total=0,model=model,
                       files=files,news=news,news_sources=sources,created_at=now(),retry_empty=retry_empty)
            if snapshot:job['semantic_generation']=snapshot['generation']
            job['changes']={**project_files.differences(files,published.get('files',{})),
                            'news':len({a['revision_id'] for a in news}^{a['revision_id'] for a in published.get('news',[])})}
            state['job'] = job
            self.save(ident,state)
            return job

    def running(self, ident, job_id):
        job = self.state(ident).get('job')
        return not self.stop.is_set() and job and job['id']==job_id and job['status']=='running'

    def progress(self, ident, job_id, stage, done, total):
        with self.lock:
            state = self.state(ident)
            if state.get('job') and state['job']['id']==job_id and state['job']['status']=='running':
                state['job'].update(stage=stage,done=done,total=total)
                self.save(ident,state)

    def process(self, ident):
        from .project_compile import build
        with self.lock:
            state = self.state(ident)
            if not state.get('job') or state['job']['status']!='queued':
                return
            state['job']['status'] = 'running'
            job = dict(state['job'])
            self.save(ident,state)
        try:
            published = build(self,ident,job)
            with self.lock:
                if not self.running(ident,job['id']):
                    return
                state = self.state(ident)
                state['published'] = published
                state['job'].update(status='completed',stage='completed',finished_at=now())
                self.save(ident,state)
        except Exception as error:
            with self.lock:
                state = self.state(ident)
                if state.get('job') and state['job']['id']==job['id'] and state['job']['status']=='running':
                    state['job'].update(status='failed',error=str(error),finished_at=now())
                    self.save(ident,state)

    def cancel(self, ident):
        with self.lock:
            state = self.state(ident)
            if state.get('job') and state['job']['status'] in ('queued','running'):
                state['job']['status'] = 'cancelled'
                self.save(ident,state)
            return self.get(ident)

    def wiki_store(self, ident):
        from .project_compile import store_for
        published = self.state(ident).get('published')
        return store_for(self,ident,published['generation'] if published else 'empty')

    def graph(self, ident):
        return self.wiki_store(ident).graph()

    def document_graph(self, ident):
        store = self.wiki_store(ident)
        path = store.folder/'document-graph.json'
        return {'nodes':json.loads(path.read_text()) if path.exists() else []}

    def research_preview(self, ident, body):
        from .wiki.research import Research
        with self.lock:
            self.require_current_l1(ident)
            return Research(self.wiki_store(ident)).prepare(body)[1]

    def require_current_l1(self, ident):
        """Guard the published input, under the same lock as job creation."""
        state = self.state(ident)
        published = state.get('published')
        if not published:
            raise ValueError('Update this Project to build L1 before asking a research question')
        if self.wiki_outdated(state):
            raise ValueError('L1 is outdated; update the selected news and document evidence before starting L2')
        if any((state.get(key) or {}).get('status') in ('queued','running')
               for key in ('semantic_job','job')):
            raise ValueError('Wait for the Project update or cancel it before starting research')
        with self.wiki_store(ident).connection() as db:
            if not db.execute("SELECT 1 FROM nodes WHERE kind IN ('Claim','Event','Thesis') LIMIT 1").fetchone():
                raise ValueError('L1 has no viewpoints yet; retry L1 before starting L2')

    @staticmethod
    def wiki_outdated(state):
        published=state.get('published') or {}
        head=state.get('semantic_published')
        return bool((head and published.get('semantic_generation')!=head['generation']) or
                    (published and (state['news_sources']!=published.get('news_sources',[]) or
                     {a['revision_id'] for a in state.get('news',[])}!=
                     {a['revision_id'] for a in published.get('news',[])})))

    def ask(self, ident, body):
        from .wiki.research import Research
        self.wiki.options(body)
        with self.lock:
            self.require_current_l1(ident)
            return Research(self.wiki_store(ident)).query(body)

    def research_read(self, ident, kind, value=None):
        from .wiki.research import Research
        result = Research(self.wiki_store(ident)).read(kind,value)
        if kind=='run':
            result['stale'] = result['bundle']['manifest']['epochs']['corpus'] != result['current_epochs']['corpus']
        return result

    def cancel_research(self, ident):
        with self.lock, self.wiki_store(ident).connection() as db:
            ids=[row['id'] for row in db.execute("SELECT id FROM research_jobs WHERE status IN ('queued','running')")]
            db.execute("UPDATE research_jobs SET status='cancelled',updated_at=? WHERE status IN ('queued','running')",(now(),))
        for job_id in ids:
            try:self.wiki.bridge_request('/wiki/cancel',{'job_id':job_id},timeout=2)
            except (OSError,ValueError,RuntimeError):pass
        return {'cancelled':True}

    def process_research(self, ident):
        from .wiki.research import Research
        from .project_compile import ProjectCompiler
        with self.lock:
            state = self.state(ident)
            if not state.get('published') or state.get('job') and state['job']['status'] in ('queued','running'):
                return
            store = self.wiki_store(ident)
        Research(store).process(ProjectCompiler(self,ident))

    def work_loop(self):
        while not self.stop.wait(1):
            for p in self.list():
                if self.stop.is_set():
                    break
                self.semantic_process(p['id'])
                self.process(p['id'])
                self.process_research(p['id'])

    def loop(self):
        while not self.stop.wait(2):
            for p in self.list():
                if self.stop.is_set():
                    break
                try:
                    self.scan(p['id'])
                except (OSError, ValueError, sqlite3.Error):
                    import logging
                    logging.getLogger(__name__).exception('Project scan failed')

    def close(self):
        self.stop.set()
        if self.thread:
            self.thread.join(timeout=5)
        if self.work_thread:
            self.work_thread.join(timeout=2)
