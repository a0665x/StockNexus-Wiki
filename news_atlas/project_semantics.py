"""Document semantic graphs: resumable per-file work, independent of Wiki publication."""
import contextlib
from concurrent.futures import ThreadPoolExecutor, as_completed
import json
import re
import sqlite3
import threading
import uuid
from pathlib import Path
from urllib.parse import urlencode
from .project_files import atomic, differences
from .wiki.store import digest, encode, now

RULES='project-semantic-v1'
RELATIONS={'supports','contradicts','explains','qualifies','compares','same_entity','related'}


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
        result.append({'title':title.strip(),'topics':topics,'text':'\n\n'.join(r['text'] for r in passages[start:end+1]),'origins':[{'record':r['id'],'offset':r.get('offset',0),'locator':r.get('locator',{})} for r in passages[start:end+1]]})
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


def semantic_evidence(projects,ident,generation):
    nodes=graph_store(projects,ident,generation).read()['nodes'];rows=[]
    for node in nodes:
        if node['kind']!='passage':continue
        logical=digest([ident,node['id']]);fingerprint=digest([logical,node['title'],node['text']])
        rows.append({'id':logical,'revision_id':'article-'+fingerprint,'content_hash':fingerprint,'provider':'document','title':node['title'],'summary':node['text'],'published_at':None,'url':node['url'],
                     'document':{'project':ident,'collection':'project_'+ident.lower(),'source':node['content_hash'][:32],'id':node['id'],'document_id':node['content_hash'],'revision':1,'offset':0,'locator':node['origins'][0]['locator'],'origins':node['origins'],'path':node['file'],'available_at':node['available_at']}})
    return rows,nodes


class SemanticProjects:
    def semantic_start(self,ident,body):
        model=self.wiki.options(body)
        with self.lock:
            state=self.state(ident)
            if state.get('semantic_job',{}).get('status') in ('queued','running'):return state['semantic_job']
            if state.get('job') and state['job']['status'] in ('queued','running'):raise ValueError('Wait for the Wiki job or cancel it first')
            if self.get(ident).get('research_job'):raise ValueError('Wait for L2 research or cancel it first')
            if state['scan_status'] in ('waiting','syncing','unavailable'):raise ValueError('Wait for the source folder to synchronize')
            # Document graphs are independent of the Wiki's selected news inputs.
            news=[]
            files={p:f for p,f in state['files'].items() if f.get('supported') and f.get('hash')}
            if not files and not state.get('semantic_published'):raise ValueError('Add documents before building the document graph')
            cfg={'cross_document':body.get('cross_document',True),'candidate_limit':body.get('candidate_limit',2)}
            if type(cfg['cross_document']) is not bool or type(cfg['candidate_limit']) is not int or not 0<=cfg['candidate_limit']<=5:raise ValueError('Invalid semantic relation settings')
            previous=state.get('semantic_published',{})
            changed=[p for p,f in files.items() if previous.get('model')!=model or previous.get('files',{}).get(p,{}).get('hash')!=f['hash']]
            count=len(changed)
            workers=body.get('workers','auto')
            if workers=='auto':workers=count
            if type(workers) is not int or not (workers==0 and body.get('workers','auto')=='auto' and count==0) and not 1<=workers<=count:raise ValueError('Workers must be between 1 and the number of pending documents')
            if previous and previous.get('model')==model and not differences(files,previous['files'])['total'] and not previous['news'] and not previous['news_sources'] and cfg==previous['settings']:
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
            self.semantic_progress(ident,job,path,call_id=call,retry=attempt)
            try:
                result=self.wiki.bridge_request(endpoint,{'job_id':call,'parent_job_id':job['id'],'model':job['model'],**body},timeout=640)
                break
            except (RuntimeError,OSError) as error:
                if attempt==2 or not re.search(r'429|rate.limit|temporar|overload|timed.out|502|503',str(error),re.I):raise
                self.stop.wait(.5*(attempt+1))
        if not self.semantic_alive(ident,job):raise RuntimeError('Processing cancelled')
        return result

    def semantic_process(self,ident):
        with self.lock:
            state=self.state(ident);job=state.get('semantic_job')
            if not job or job['status']!='queued':return
            job['status']='running';job['stage']='documents';self.save(ident,state)
        graph=graph_store(self,ident,job['id'])
        from .project_compile import extract
        errors=[]; guard=threading.Lock(); seen={}
        def document(path,info):
            try:
                self.semantic_progress(ident,job,path,status='reading')
                records=extract(self,ident,path,info);chunks=list(batches(records))
                if not chunks:raise ValueError('No readable passages')
                root='file:'+info['hash'];url='/api/projects/original?'+urlencode({'project':ident,'hash':info['hash'],'name':path})
                graph.add([{'id':root,'kind':'document','title':Path(path).name,'file':path,'content_hash':info['hash'],'url':url,'published_at':None}])
                sections={r['id']:root+':section:'+r['id'] for r in records if r.get('kind')=='section'}
                section_nodes=[{'id':sections[r['id']],'kind':'section','title':r['title'],'file':path,'content_hash':info['hash'],'url':url,'parent_id':sections.get(r.get('parent_id'),root),'origins':[{'locator':r.get('locator',{})}],'published_at':None} for r in records if r['id'] in sections]
                graph.add(section_nodes,[{'id':'contains:'+n['id'],'source':n['parent_id'],'target':n['id'],'type':'contains','origin':'structure'} for n in section_nodes])
                self.semantic_progress(ident,job,path,status='processing',total=len(chunks))
                omitted=0
                for i,batch in enumerate(chunks):
                    if not self.semantic_alive(ident,job):return
                    key=digest([RULES,info['hash'],job['model'],batch]);cache=self.folder(ident)/'artifacts'/'semantic-cache'/(key+'.json')
                    if cache.exists():output=json.loads(cache.read_text())
                    else:
                        output=self.semantic_call(ident,job,path,'/projects/semantic',{'passages':[{'index':j,'text':r['text']} for j,r in enumerate(batch)]})
                    groups=validate_groups(output,batch)
                    nodes=[{**unit,'id':'passage:'+digest([key,j]),'kind':'passage','file':path,'content_hash':info['hash'],'parent_id':sections.get(batch[0].get('parent_id'),root),'url':url,'published_at':None,'available_at':now()} for j,unit in enumerate(groups)]
                    relations=[{**e,'model':job['model']} for e in validate_edges(output.get('relations',[]),nodes,indexed=True)]
                    structural=[{'id':'contains:'+n['id'],'source':n['parent_id'],'target':n['id'],'type':'contains','origin':'structure'} for n in nodes]
                    if not self.semantic_alive(ident,job):return
                    atomic(cache,encode(output).encode());graph.add(nodes,structural+relations)
                    omitted+=max(0,min(100,int(output.get('omitted_relations',0))))
                    self.semantic_progress(ident,job,path,done=i+1,omitted_relations=omitted)
                self.semantic_progress(ident,job,path,status='completed',call_id=None)
            except Exception as error:
                with guard:errors.append(str(error))
                self.semantic_progress(ident,job,path,status='failed',error=str(error),call_id=None)
        try:
            unique=[]
            for path,info in sorted(job['files'].items()):
                if info['hash'] in seen:
                    self.semantic_progress(ident,job,path,duplicate_of=seen[info['hash']]);continue
                seen[info['hash']]=path;unique.append((path,info))
            with ThreadPoolExecutor(max_workers=max(1,min(10,job['workers'])),thread_name_prefix='project-pdf') as pool:
                list(pool.map(lambda item:document(*item),unique))
            completed=self.state(ident).get('semantic_job',{}).get('documents',{})
            for path,info in job['files'].items():
                original=seen[info['hash']]
                if original!=path:
                    outcome=completed.get(original,{})
                    self.semantic_progress(ident,job,path,**{k:v for k,v in outcome.items() if k in ('status','done','total','error','omitted_relations')})
            if errors:raise ValueError('; '.join(errors)[:2000])
            if not self.semantic_alive(ident,job):return
            news_nodes=[];news_edges=[]
            for a in job['news']:
                nid='news:'+a['revision_id']
                n={'id':nid,'kind':'news','title':a['title'],'text':a.get('summary',''),'provider':a['provider'],'published_at':a.get('published_at'),'url':a.get('url'),'sources':a.get('project_news_sources',[])}
                news_nodes.append(n)
            from datetime import datetime
            for source in job['news_sources']:
                root='news-source:'+source
                members=[n for n in news_nodes if n['kind']=='news' and source in n['sources']]
                news_nodes.append({'id':root,'kind':'news_source','title':source,'sources':[source],'published_at':None})
                news_edges.extend({'id':root+':'+n['id'],'source':root,'target':n['id'],'type':'contains','origin':'structure'} for n in members)
                dated=[]
                for n in members:
                    try:dated.append((datetime.fromisoformat(n['published_at'].replace('Z','+00:00')).timestamp(),n))
                    except (ValueError,TypeError,AttributeError):pass
                dated.sort(key=lambda item:(item[0],item[1]['id']))
                for (at,a),(bt,b) in zip(dated,dated[1:]):
                    if bt-at<=7*86400:
                        news_edges.append({'id':'time:'+digest([source,a['id'],b['id']]),'source':a['id'],'target':b['id'],'type':'temporal','origin':'publication_time','rationale':'Publication proximity within seven days; this is not evidence of causation.','citations':[{'node':n['id'],'quote':n['published_at']} for n in (a,b)]})
            graph.add(news_nodes,news_edges)
            if job['settings']['cross_document']:self.semantic_relations(ident,job,graph)
            with self.lock:
                if not self.semantic_alive(ident,job):return
                state=self.state(ident);state['semantic_published']={k:job[k] for k in ('files','news','news_sources','settings','model')}
                omitted=state['semantic_job'].get('omitted_relations',0)+sum(d.get('omitted_relations',0) for d in state['semantic_job']['documents'].values())
                state['semantic_published'].update(generation=job['id'],published_at=now(),omitted_relations=omitted)
                state['semantic_job'].update(status='completed',stage='completed',finished_at=now());self.save(ident,state)
        except Exception as error:
            with self.lock:
                if self.semantic_alive(ident,job):
                    state=self.state(ident);state['semantic_job'].update(status='failed',error=str(error),finished_at=now());self.save(ident,state)

    def semantic_relations(self,ident,job,graph):
        from collections import defaultdict,Counter
        nodes=[n for n in graph.read()['nodes'] if n['kind'] in ('passage','news') and n.get('text')]
        lookup={n['id']:n for n in nodes};index=defaultdict(list);pairs=[];used=set();limit=job['settings']['candidate_limit'];truncated=False
        for node in nodes:
            text=' '.join([node['title'],*node.get('topics',[]),node['text'][:3000]]).lower()
            terms=set(re.findall(r'[a-z][a-z0-9_-]{3,}',text))
            for run in re.findall(r'[\u3400-\u9fff]+',text):terms.update(run[i:i+2] for i in range(len(run)-1))
            terms-={'this','that','with','from','have','were','which','their','they','will','would','there','been'}
            scores=Counter(other for term in terms for other in index[term][-300:])
            for other,score in sorted(scores.items(),key=lambda item:(-item[1],item[0]))[:limit]:
                if score<2:continue
                key=tuple(sorted((other,node['id'])))
                if key not in used and not (lookup[other]['kind']=='news' and node['kind']=='news'):
                    used.add(key);pairs.append(key)
            for term in terms:index[term].append(node['id'])
            if len(pairs)>=1000:truncated=True;break
        self.semantic_progress(ident,job,stage='relations',relation_done=0,relation_total=len(pairs),candidates_truncated=truncated)
        def relate(offset):
            if not self.semantic_alive(ident,job):return
            batch=pairs[offset:offset+6];payload=[]
            for a,b in batch:
                payload.append({side:{k:n[k] for k in ('id','title','kind','published_at')}|{'text':n['text'][:6000]} for side,n in (('source',lookup[a]),('target',lookup[b]))})
            key=digest([RULES,'relations',job['model'],payload]);cache=self.folder(ident)/'artifacts'/'semantic-cache'/(key+'.json')
            output=json.loads(cache.read_text()) if cache.exists() else self.semantic_call(ident,job,None,'/projects/relations',{'pairs':payload})
            edges=[{**e,'model':job['model']} for e in validate_edges(output.get('relations'),nodes,allowed={frozenset(p) for p in batch})]
            if not self.semantic_alive(ident,job):return
            atomic(cache,encode(output).encode())
            return output,edges,len(batch)
        # Independent candidate batches share the same bounded model gate as file work.
        # Publish only after every batch finishes; cache each verified result for resume.
        omitted=done=0
        with ThreadPoolExecutor(max_workers=max(1,min(10,job['workers']))) as pool:
            futures=[pool.submit(relate,offset) for offset in range(0,len(pairs),6)]
            try:
                for future in as_completed(futures):
                    result=future.result()
                    if result is None or not self.semantic_alive(ident,job):return
                    output,edges,count=result
                    graph.add(edges=edges)
                    done+=count;omitted+=max(0,min(100,int(output.get('omitted_relations',0))))
                    self.semantic_progress(ident,job,relation_done=done,omitted_relations=omitted)
            finally:
                for future in futures:future.cancel()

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
            job['status']='cancelled';self.save(ident,state)
        try:self.wiki.bridge_request('/projects/cancel',{'job_id':job['id']},timeout=5)
        except Exception:pass
        return self.get(ident)

    def wiki_start(self,ident,body):
        with self.lock:
            state=self.state(ident);head=state.get('semantic_published')
            if not head:raise ValueError('Complete the document graph before starting L1')
            if state.get('semantic_job',{}).get('status') in ('queued','running'):raise ValueError('Wait for document processing to finish')
            self.wiki.options(body)
            active=state.get('job') or {}
            if active.get('status') in ('queued','running'):
                if 'news_sources' in body and sorted(body['news_sources'])!=active['news_sources']:
                    raise ValueError('Wait for the update to complete or cancel it before changing sources')
                return active
            if self.get(ident).get('research_job'):
                raise ValueError('Wait for L2 research or cancel it before changing sources')
            if 'news_sources' in body:
                self.configure(ident,{'news_sources':body['news_sources']})
                state=self.state(ident)
            from .project_compile import news_snapshot
            news,gaps=news_snapshot(self,state['news_sources'])
            if gaps:raise ValueError('Selected news databases are unavailable: '+', '.join(gaps))
            state.update(news=news,source_gaps=[]);self.save(ident,state)
            return self.update(ident,body,snapshot={**head,'news':news,'news_sources':state['news_sources']})
