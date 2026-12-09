"""Document semantic graphs: resumable per-file work, independent of Wiki publication."""
import contextlib
import json
import re
import sqlite3
import threading
import uuid
from pathlib import Path
from urllib.parse import urlencode
from .project_files import atomic, differences
from .wiki.store import digest, encode, now

RULES='project-semantic-v2'
RELATIONS={'supports','contradicts','explains','qualifies','compares','same_entity','same_topic','related'}


class Graph:
    def __init__(self, folder):
        self.path=folder/'graph.sqlite3'; folder.mkdir(parents=True,exist_ok=True)
        with self.db() as db:
            db.executescript('CREATE TABLE IF NOT EXISTS nodes(id TEXT PRIMARY KEY,payload TEXT NOT NULL); CREATE TABLE IF NOT EXISTS edges(id TEXT PRIMARY KEY,payload TEXT NOT NULL); CREATE TABLE IF NOT EXISTS events(seq INTEGER PRIMARY KEY AUTOINCREMENT,payload TEXT NOT NULL);')
    @contextlib.contextmanager
    def db(self):
        db=sqlite3.connect(self.path,timeout=20);db.row_factory=sqlite3.Row
        try:
            with db:yield db
        finally:db.close()
    def add(self,nodes=(),edges=()):
        if not nodes and not edges:return
        with self.db() as db:
            for table,items in [('nodes',nodes),('edges',edges)]:
                for item in items:db.execute(f'INSERT OR REPLACE INTO {table} VALUES (?,?)',(item['id'],encode(item)))
            db.execute('INSERT INTO events(payload) VALUES (?)',(encode({'nodes':list(nodes),'edges':list(edges)}),))
    def read(self,after=None):
        with self.db() as db:
            cursor=db.execute('SELECT COALESCE(MAX(seq),0) FROM events').fetchone()[0]
            if after is not None:
                events=db.execute('SELECT seq,payload FROM events WHERE seq>? ORDER BY seq LIMIT 100',(after,)).fetchall()
                return {'events':[json.loads(r['payload']) for r in events],'cursor':events[-1]['seq'] if events else cursor}
            return {**{k:[json.loads(r[0]) for r in db.execute(f'SELECT payload FROM {k} ORDER BY id')] for k in ('nodes','edges')},'cursor':cursor}


def graph_store(projects,ident,generation):
    if not re.fullmatch('[a-f0-9]{32}',generation or ''):raise ValueError('Unknown graph generation')
    return Graph(projects.folder(ident)/'artifacts'/'semantic'/generation)


def batches(records):
    batch=[];size=0
    for record in records:
        if not record.get('text','').strip() or record.get('evidence',True) is False:continue
        # Split oversized passages without rewriting the original text.
        for offset in range(0,len(record['text']),12000):
            piece={**record,'text':record['text'][offset:offset+12000],'offset':offset}
            if batch and (size+len(piece['text'])>24000 or len(batch)>=40 or piece.get('parent_id')!=batch[0].get('parent_id')):yield batch;batch=[];size=0
            batch.append(piece);size+=len(piece['text'])
    if batch:yield batch


def validate_groups(output,passages):
    groups=output.get('groups') if isinstance(output,dict) else None
    if not isinstance(groups,list) or not groups:raise ValueError('Semantic result needs complete passage groups')
    start=0;result=[]
    for group in groups:
        end=group.get('end');title=group.get('title');topics=group.get('topics',[])
        if type(end) is not int or not start<=end<len(passages) or not isinstance(title,str) or not 1<=len(title.strip())<=300 or not isinstance(topics,list) or len(topics)>8 or any(not isinstance(t,str) or len(t)>120 for t in topics):raise ValueError('Invalid semantic group or incomplete coverage')
        result.append({'title':title.strip(),'topics':topics,'text':'\n\n'.join(r['text'] for r in passages[start:end+1]),'aliases':group.get('aliases',[]),'origins':[{'record':r['id'],'offset':r.get('offset',0),'locator':r.get('locator',{})} for r in passages[start:end+1]]})
        aliases=group.get('aliases',[])
        if not isinstance(aliases,list) or len(aliases)>12 or any(not isinstance(a,str) or len(a)>120 for a in aliases):raise ValueError('Invalid semantic aliases')
        start=end+1
    if start!=len(passages):raise ValueError('Semantic groups did not cover all original passages')
    return result


def validate_edges(proposals,nodes,*,indexed=False,allowed=None):
    if not isinstance(proposals,list) or len(proposals)>100:raise ValueError('Invalid semantic relations')
    index={i:n for i,n in enumerate(nodes)} if indexed else {n['id']:n for n in nodes}
    result=[]
    for edge in proposals:
        a,b=index.get(edge.get('source')),index.get(edge.get('target'))
        kind=edge.get('type');reason=edge.get('rationale');sq=edge.get('source_quote');tq=edge.get('target_quote')
        if not a or not b or a['id']==b['id'] or kind not in RELATIONS or not isinstance(reason,str) or not 1<=len(reason)<=2000:raise ValueError('Invalid semantic relation endpoints or explanation')
        if allowed is not None and frozenset((a['id'],b['id'])) not in allowed:raise ValueError('Relation was not in the supplied candidates')
        if any(not isinstance(q,str) or len(q.strip())<8 or q not in n['text'] for q,n in ((sq,a),(tq,b))):raise ValueError('Semantic edge quotes must match both original passages')
        result.append({'id':'semantic:'+digest([a['id'],b['id'],kind]),'source':a['id'],'target':b['id'],'type':kind,'rationale':reason,'citations':[{'node':a['id'],'quote':sq},{'node':b['id'],'quote':tq}],'origin':'llm','rules':RULES})
    return result


def semantic_evidence(projects,ident,generation,files=None):
    nodes=graph_store(projects,ident,generation).read()['nodes'];rows=[]
    if files is not None:
        selected={}
        for path,info in sorted(files.items()):selected.setdefault(info['hash'],path)
        nodes=[dict(n,file=selected[n['content_hash']],url='/api/projects/original?'+urlencode({'project':ident,'hash':n['content_hash'],'name':selected[n['content_hash']]}))
               for n in nodes if n.get('content_hash') in selected]
    for node in nodes:
        if node['kind']!='passage':continue
        logical=digest([ident,node['id'],node['file']]);fingerprint=digest([logical,node['title'],node['text']])
        rows.append({'id':logical,'revision_id':'article-'+fingerprint,'content_hash':fingerprint,'provider':'document','title':node['title'],'summary':node['text'],'published_at':None,'url':node['url'],
                     'document':{'project':ident,'collection':'project_'+ident.lower(),'source':node['content_hash'][:32],'id':node['id'],'document_id':node['content_hash'],'revision':1,'offset':0,'locator':node['origins'][0]['locator'],'origins':node['origins'],'path':node['file'],'available_at':node['available_at']}})
    return rows,nodes


class SemanticProjects:
    def publish_documents(self, ident, job, graph):
        """Publish complete files into an immutable, immediately usable snapshot."""
        with self.lock:
            if not self.semantic_alive(ident, job): return
            state = self.state(ident)
            previous = state.get('semantic_published') or {}
            completed = state['semantic_job']['documents']
            files = {p:f for p,f in job['files'].items()
                     if completed[p]['status']=='completed' or
                     (previous.get('model')==job['model'] and previous.get('rules')==RULES and previous.get('files',{}).get(p)==f)}
            data = graph.read()
            prior = graph_store(self, ident, previous['generation']).read() if previous else {'nodes':[], 'edges':[]}
            accepted = {p:f['hash'] for p,f in files.items()}
            refreshed={p for p in files if completed[p]['status']=='completed'}
            prior_nodes=[n for n in prior['nodes'] if n.get('file') not in refreshed]
            nodes = {n['id']:n for n in [*prior_nodes, *data['nodes']]
                     if n.get('file') in accepted and n.get('content_hash')==accepted[n['file']]}
            edges = {e['id']:e for e in [*prior['edges'], *data['edges']]
                     if e['source'] in nodes and e['target'] in nodes}
            generation = digest([sorted(nodes.items()), sorted(edges.items())])[:32]
            folder=self.folder(ident)/'artifacts'/'semantic'/generation
            if not (folder/'graph.sqlite3').exists():
                Graph(folder).add(list(nodes.values()), list(edges.values()))
            state['semantic_published'] = dict(generation=generation, files=files, news=[], news_sources=[],
                settings=job['settings'], model=job['model'], rules=RULES, published_at=now(), partial=len(files)<len(job['files']))
            self.save(ident, state)

    def semantic_start(self,ident,body):
        model=self.wiki.options(body)
        with self.lock:
            state=self.state(ident)
            if state.get('semantic_job',{}).get('status') in ('queued','running'):return state['semantic_job']
            if state['scan_status'] in ('waiting','syncing','unavailable'):raise ValueError('Wait for the source folder to synchronize')
            # Document graphs are independent of the Wiki's selected news inputs.
            news=[]
            files={p:f for p,f in state['files'].items() if f.get('supported') and f.get('hash')}
            if not files and not state.get('semantic_published'):raise ValueError('Add documents before building the document graph')
            cfg={'cross_document':body.get('cross_document',True),'candidate_limit':body.get('candidate_limit',6)}
            if type(cfg['cross_document']) is not bool or type(cfg['candidate_limit']) is not int or not 0<=cfg['candidate_limit']<=12:raise ValueError('Invalid semantic relation settings')
            previous=state.get('semantic_published',{})
            workers=body.get('workers',5)
            if workers=='auto':workers=5  # Compatibility for previously opened clients.
            if type(workers) is not int or not 1<=workers<=10:raise ValueError('Workers must be an integer between 1 and 10')
            if previous and not (state.get('semantic_job') or {}).get('relation_error') and previous.get('model')==model and previous.get('rules')==RULES and not differences(files,previous['files'])['total'] and not previous['news'] and not previous['news_sources'] and cfg==previous['settings']:
                return {'status':'noop','id':None}
            job={'id':uuid.uuid4().hex,'status':'queued','stage':'queued','model':model,'files':files,'news':news,'news_sources':[],'settings':cfg,'workers':workers,'capacity':10,'created_at':now(),'done':0,'total':len(files),'documents':{p:{'status':'queued','done':0,'total':0,'hash':f['hash']} for p,f in files.items()}}
            state['semantic_job']=job;self.save(ident,state);return job

    def semantic_alive(self,ident,job):
        current=self.state(ident).get('semantic_job') or {}
        return not self.stop.is_set() and current.get('id')==job['id'] and current['status']=='running'

    def semantic_progress(self,ident,job,path=None,**values):
        with self.lock:
            if not self.semantic_alive(ident,job):return False
            state=self.state(ident);current=state['semantic_job']
            if path:current['documents'][path].update(values);current['done']=sum(d['status']=='completed' for d in current['documents'].values())
            else:current.update(values)
            self.save(ident,state);return True

    def semantic_call(self,ident,job,path,endpoint,body):
        for attempt in range(3):
            if not self.semantic_alive(ident,job):raise RuntimeError('Processing cancelled')
            call=uuid.uuid4().hex
            with self.lock:
                if not self.semantic_alive(ident,job):raise RuntimeError('Processing cancelled')
                state=self.state(ident);current=state['semantic_job']
                files=sorted({n['file'] for pair in body.get('pairs',[]) for n in (pair['source'],pair['target'])}) if path is None else [path]
                current.setdefault('model_calls',{})[call]={'file':path,'files':files,'kind':'relations' if endpoint.endswith('/relations') else 'analysis','attempt':attempt}
                if path:current['documents'][path].update(call_id=call,retry=attempt)
                self.save(ident,state)
            try:
                result=self.wiki.bridge_request(endpoint,{'job_id':call,'parent_job_id':job['id'],'model':job['model'],**body},timeout=640)
                break
            except (RuntimeError,OSError) as error:
                if attempt==2 or not re.search(r'429|rate.limit|temporar|overload|timed.out|502|503',str(error),re.I):raise
                self.stop.wait(.5*(attempt+1))
            finally:
                with self.lock:
                    state=self.state(ident);current=state.get('semantic_job',{})
                    if current.get('id')==job['id']:
                        current.get('model_calls',{}).pop(call,None)
                        if path and current['documents'][path].get('call_id')==call:current['documents'][path]['call_id']=None
                        self.save(ident,state)
        if not self.semantic_alive(ident,job):raise RuntimeError('Processing cancelled')
        return result

    def semantic_process(self,ident):
        with self.lock:
            state=self.state(ident);job=state.get('semantic_job')
            if not job or job['status']!='queued':return
            job['status']='running';job['stage']='documents';self.save(ident,state)
        from .project_work_queue import run
        try:
            run(self,ident,job,state)
        except Exception as error:
            with self.lock:
                if self.semantic_alive(ident,job):
                    state=self.state(ident);state['semantic_job'].update(status='failed',error=str(error),finished_at=now());self.save(ident,state)

    def semantic_graph(self,ident,*,draft=False,generation=None,after=None):
        state=self.state(ident);job=state.get('semantic_job') or {};head=state.get('semantic_published') or {}
        current=job.get('id') if draft and job.get('status') in ('running','failed','interrupted','cancelled') else head.get('generation')
        if not current:return {'nodes':[],'edges':[],'generation':None,'cursor':0,'draft':False}
        result=graph_store(self,ident,current).read(after if generation==current else None)
        return {**result,'generation':current,'draft':current!=head.get('generation')}

    def semantic_cancel(self,ident):
        with self.lock:
            state=self.state(ident);job=state.get('semantic_job') or {}
            if job.get('status') not in ('queued','running'):return self.get(ident)
            job['status']='cancelled'
            if 'work_queue' in job:
                queue=job['work_queue'];queue.update(cancelled=queue.get('active',0)+queue.get('queued',0),active=0,queued=0)
            self.save(ident,state)
        try:self.wiki.bridge_request('/projects/cancel',{'job_id':job['id']},timeout=5)
        except Exception:pass
        return self.get(ident)

    def wiki_start(self,ident,body):
        with self.lock:
            state=self.state(ident);head=state.get('semantic_published')
            if not head:raise ValueError('Complete at least one document before starting L1')
            self.wiki.options(body)
            return self.update(ident,body,snapshot={**head,'news':[],'news_sources':[]})
