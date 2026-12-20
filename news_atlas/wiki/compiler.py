"""Bounded incremental compiler; the LLM can propose JSON, never write the DB."""
import json
import copy
import contextlib
import itertools
import http.client
import datetime as dt
import threading
import time
import uuid
import sqlite3
import logging
from .store import WikiStore, capture, instrument, digest, now, PROMPT_VERSION, validate_proposal, migrate_legacy
from ..chat_proxy import UnixConnection
from ..search import query_key
from .workbench import settings, batches, usage_summary, news_day

from . import document_evidence
from .view_sync import GraphViews
from .evidence import OPTION_KEYS, selected_graph_rows, bounded_groups, cached_market
from .forest import MAX_UNIVERSE_ARTICLES, maintenance_rows, workload

from .trace import span, timed, emit, job_fields, admitted, job_state, error_fields

log=logging.getLogger(__name__)

def check_target_count(rows):
    if len(rows)>MAX_UNIVERSE_ARTICLES:
        raise ValueError(f'整理區間超過 {MAX_UNIVERSE_ARTICLES} 篇，請分段選取日期')

class WikiBridgeError(RuntimeError):
    def __init__(self, message, code, sdk_stage=None):
        super().__init__(message)
        self.code = code
        self.sdk_stage = sdk_stage


class WikiService:
    def __init__(self,news,runner=None,start_worker=True):
        self.news=news;self.data_root=getattr(news,'data_root',news.path.parent);migrate_legacy(self.data_root);self.root=self.data_root/'llm_wiki'
        emit(self,'state','service',status='started')
        self.graph_views=GraphViews()
        self.runner=runner or self.bridge
        self._coverage_cache={};self._coverage_lock=threading.RLock()
        self._preview_forest = None
        self.plans={};self.lock=threading.RLock();self.stop=threading.Event();self.wake=threading.Event()
        self.thread=None;self.active=None
        # A crashed model call is not silently retried (it may have consumed quota).
        for store in self.stores():
            with store.connection() as db:
                interrupted=db.execute("UPDATE jobs SET status='interrupted',error='服務重啟；可預覽後續跑',updated_at=? WHERE status='running'",(now(),)).rowcount
            with store.connection() as db:
                for r in db.execute("SELECT payload FROM research_jobs WHERE status='running'").fetchall():
                    payload=json.loads(r[0])
                    if payload.get('lens_id'):
                        db.execute("UPDATE research_lenses SET payload=json_set(payload,'$.last_error',?) WHERE id=?",('服務重啟；保留舊結果，請手動重試',payload['lens_id']))
                db.execute("UPDATE research_jobs SET status='failed',error='服務重啟；保留舊結果，請手動重試',updated_at=? WHERE status='running'",(now(),))
            if interrupted:
                cfg=store.config();cfg["enabled"]=False;cfg['catch_up']=False;store.configure(cfg)
        if start_worker:
            self.thread=threading.Thread(target=self.loop,daemon=True,name='wiki-worker');self.thread.start()

    def stores(self):
        if not self.root.exists(): return []
        result=[]
        for p in sorted(self.root.glob('*/wiki.sqlite3')):
            try:
                with sqlite3.connect(f'file:{p}?mode=ro',uri=True) as db:
                    row=db.execute("SELECT value FROM metadata WHERE key='instrument'").fetchone()
                    if row and json.loads(row[0]).startswith('RESEARCH:') and not db.execute("SELECT 1 FROM metadata WHERE key='research_inputs'").fetchone():
                        continue
                if row: result.append(WikiStore(self.root,json.loads(row[0])))
            except (sqlite3.Error,ValueError): log.warning('Wiki registry entry could not be read')
        return result

    def store(self,ident):
        return WikiStore(self.root,instrument(ident))

    def bridge_request(self,path,body=None,timeout=140):
        # The host process may predate a container rebuild. Check the live
        # protocol before any L1 request, including single-worker maintenance.
        if path=='/wiki/compile' and (body or {}).get('operation','update') in ('update','review'):
            status=self.bridge_request('/status',timeout=5)
            if status.get('wiki_reference_protocol')!='turn-local-v1':
                raise WikiBridgeError('Wiki 模型橋接仍是舊版。請等目前工作結束後執行 ./run.sh chat start，再繼續整理。','bridge_unavailable')
        conn=UnixConnection(self.data_root/'private/chat.sock');conn.timeout=timeout
        try:
            conn.request('GET' if body is None else 'POST',path,body=None if body is None else json.dumps(body).encode(),headers={'Content-Type':'application/json'})
            response=conn.getresponse();payload=json.loads(response.read(1024*1024))
            if response.status!=200:
                raise WikiBridgeError(payload.get('error','LLM橋接失敗'),payload.get('code') or ('bridge_unavailable' if response.status==503 else 'bridge_error'),payload.get('sdk_stage'))
            return payload
        except TimeoutError as error:
            raise WikiBridgeError('Timed out waiting for the local Wiki bridge response','transport_timeout') from error
        except (FileNotFoundError,ConnectionRefusedError,PermissionError) as error:
            raise WikiBridgeError('Local Wiki bridge is unavailable','bridge_unavailable') from error
        except (OSError,http.client.HTTPException,json.JSONDecodeError) as error:
            raise WikiBridgeError('Local Wiki bridge response was interrupted','transport_error') from error
        finally: conn.close()

    def run_model(self,store,job,article,context):
        # A distinct correlation ID per attempt; parent cancellation keeps job identity.
        call_id=uuid.uuid4().hex
        job={**job,'trace_id':call_id}
        meta=article.get('_group',{})
        with span(store,'model_call',**job_fields(store,job),call_id=call_id,
                  worker=job.get('worker'),root_id=meta.get('root_id'),part=meta.get('part'),
                  repair=bool(job.get('repair')),evidence_count=len(article.get('_evidence',[])),
                  context_count=len(context),input_bytes=len(json.dumps([{k:v for k,v in article.items() if k not in ('_covered_articles','_checkpoint')},context]).encode())) as metrics:
            result=self.runner(store,job,article,context)
            if isinstance(result,dict):
                metrics['usage']={k:v for k,v in (result.get('usage') or {}).items() if k in ('input_tokens','output_tokens','cached_input_tokens') and type(v)==int}
                proposal=result.get('proposal',{})
                if isinstance(proposal,dict):metrics['counts']={k:len(proposal[k]) for k in ('nodes','relations','claims','opinions') if isinstance(proposal.get(k),list)}
            return result

    def bridge(self,store,job,article,context):
        return self.bridge_request('/wiki/compile',{'job_id':job.get('call_id',job['id']),'parent_job_id':job['id'],'trace_id':job.get('trace_id'),'instrument':self.news_instrument(store.instrument) or store.instrument,'research_inputs':self.research_inputs(store.instrument),'model':job['payload']['model'],'article':{k:v for k,v in article.items() if k not in ('_covered_articles','_checkpoint')},'context':context,'operation':job['payload'].get('operation','update'),'repair':job.get('repair'),**{k:job['payload'].get(k) for k in ('reasoning_effort','languages')}},timeout=1240 if job['payload'].get('operation','update')=='update' and article.get('_group',{}).get('root_id') else 640)

    def news_catalog(self):
        """Only nonempty, explicitly identified news DBs; never guess exchanges."""
        if not hasattr(self.news,'stores'):return []
        known={s.instrument.split(':')[1]:s.instrument for s in self.stores() if not s.instrument.startswith('RESEARCH:')}
        result=[]
        for news in self.news.stores():
            ticker=news.path.parent.name
            if ticker=='_unassigned':continue
            with news.connection() as db:
                count=db.execute('SELECT count(*) FROM articles').fetchone()[0]
                if not count:continue
                ident=known.get(ticker)
                if db.execute("SELECT 1 FROM sqlite_master WHERE name='graph_metadata'").fetchone():
                    meta=db.execute("SELECT value FROM graph_metadata WHERE key='instrument'").fetchone()
                    if meta:ident=meta[0]
                if not ident:
                    for row in db.execute('SELECT search_json FROM snapshots ORDER BY created_at DESC'):
                        value=json.loads(row[0]).get('instrument')
                        if value and value.split(':')[-1]==ticker:ident=value;break
            try:valid=bool(ident and instrument(ident).split(':')[1]==ticker)
            except ValueError:valid=False
            if valid:
                result.append({'instrument':ident,'ticker':ticker,'articles':count})
        return result

    def research_inputs(self,ident):
        from .workspaces import inputs
        return inputs(self.data_root,ident)

    def news_instrument(self,ident):
        definition=self.research_inputs(ident)
        return definition['stock'] if definition else ident

    def info(self):
        try: bridge=self.bridge_request('/status',timeout=2)
        except RuntimeError: bridge={'ready':False}
        stocks=[]
        for store in self.stores():
            with store.connection() as db:
                version=db.execute('SELECT COALESCE(max(version),0) FROM versions').fetchone()[0]
                total=db.execute('SELECT count(*) FROM nodes').fetchone()[0]
                enabled=db.execute("SELECT json_extract(value,'$.enabled') FROM metadata WHERE key='config'").fetchone()
            definition=self.research_inputs(store.instrument)
            from .workspaces import label
            stocks.append({'inputs':definition,'label':label(definition) if definition else store.instrument,'instrument':store.instrument,'version':version,'nodes':total,'enabled':bool(enabled and enabled[0])})
        from ..documents import query as document_catalog
        return {'document_collections':document_catalog(self.data_root)['collections'],'instruments':stocks,'news_databases':self.news_catalog(),'bridge_ready':bridge.get('wiki_ready',False),'default_model':bridge.get('wiki_model',''),'storage':'llm_wiki/<ticker>/wiki.sqlite3','prompt_version':PROMPT_VERSION,
                'bridge_update_required':bool(self.runner==self.bridge and bridge.get('wiki_ready') and bridge.get('wiki_reference_protocol')!='turn-local-v1')}

    @staticmethod
    def options(body):
        model=body.get('model','')
        if not isinstance(model,str) or not 1<=len(model)<=100 or not all(c.isalnum() or c in '-_./:' for c in model): raise ValueError('請指定有效模型名稱')
        return model

    @staticmethod
    def date_range(body):
        value=body.get('date_range')
        if value is None:return None
        if not isinstance(value,dict) or set(value)!={'start','end'}:raise ValueError('請指定完整起訖日期')
        start=dt.date.fromisoformat(value['start']);end=dt.date.fromisoformat(value['end'])
        if start>end:raise ValueError('開始日期不得晚於結束日期')
        return {'start':start.isoformat(),'end':end.isoformat()}

    @staticmethod
    def in_range(a,dates):
        if not dates:return True
        if not a['published_at']:return False
        day=dt.datetime.fromisoformat(a['published_at'].replace('Z','+00:00')).astimezone(dt.timezone.utc).date().isoformat()
        return dates['start']<=day<=dates['end']

    def subscribed(self,subscriptions,dates,ident=None):
        rows={}
        if not subscriptions:return []
        if ident:
            ident=self.news_instrument(ident)
            if not ident:return []
        from ..graph_storage import select
        news=select(self.news,ident.split(':',1)[1] if ident else '')
        with news.connection() as db:
            for sub in subscriptions:
                # Date filtering precedes the cap, so expanding older ranges is usable.
                found=db.execute("""SELECT a.payload FROM articles a JOIN memberships m
                    ON a.id=m.article_id AND a.provider=m.provider WHERE m.provider=? AND m.query_key=?
                    AND (? IS NULL OR date(a.published_at) BETWEEN ? AND ?)
                    LIMIT ?""",(sub['provider'],sub['query_key'],None if not dates else 1,(dates or {}).get('start'),(dates or {}).get('end'),MAX_UNIVERSE_ARTICLES+1))
                for r in found:
                    article=capture(json.loads(r[0]))
                    rows[article['revision_id']]=article
                    check_target_count(rows)
        return list(rows.values())

    def range_counts(self,body):
        return self.plan(body,counts_only=True)

    @timed('plan')
    def plan(self,body,*,counts_only=False):
        ident=instrument(body.get('instrument'))
        definition=self.research_inputs(ident)
        news_ident=(definition['stock'] if definition else ident)
        if definition:
            # Scope membership is stored, never trusted from stale browser graph state.
            body={**body,'scope':'global','news_db':bool(news_ident),'articles':[],
                  'sources':[],'search':{},'graph_edges':[]}
            if not news_ident:body['include_vix']=False
            for key in ('graph_selection','graph_universe'):
                body.pop(key,None)
        model=None if counts_only else self.options(body)
        options=settings(body)
        from .store import folder_name
        new_preview=counts_only and not (self.root/folder_name(ident)/'wiki.sqlite3').exists()
        include_documents = body.get('scope','loaded')=='global' and body.get('operation','update')=='update'
        documents,bindings = document_evidence.snapshot(self.data_root,ident) if include_documents else ([],[])
        if new_preview and not body.get('news_db') and not documents:
            raise ValueError('此股票尚未建立Wiki')
        store=None if new_preview else self.store(ident)
        config = store.config() if store else {}
        operation=body.get('operation','update')
        if operation not in ('update','review'):raise ValueError('無效維護方式')
        if operation=='review':options['coverage_level']='high'
        if options['workers']>1 and (options['strategy']!='root' or operation!='update'):
            raise ValueError('Parallel workers require Graph root incremental update')
        dates=self.date_range(body)
        if body.get('news_db'):
            if body.get('scope','global')!='global':raise ValueError('新聞 DB 模式使用全局範圍')
            available={x['instrument'] for x in self.news_catalog()}
            if news_ident not in available:raise ValueError('此股票沒有可用新聞 DB')
            news=self.news.for_ticker((news_ident or ident).split(':')[1])
            with news.connection() as db:
                # Stream in-range rows. Sorting full JSON blobs here spills to the
                # container's temporary filesystem. The queue orders IDs instead.
                raw=db.execute("SELECT payload FROM articles WHERE (? IS NULL OR date(published_at) BETWEEN ? AND ?) LIMIT ?",(None if not dates else 1,(dates or {}).get('start'),(dates or {}).get('end'),MAX_UNIVERSE_ARTICLES+1))
                articles=[json.loads(x[0]) for x in raw]
            check_target_count(articles)
            body={**body,'articles':articles,'sources':[],'search':{'ticker':(news_ident or ident).split(':')[1]}}
            if options['strategy']=='root':
                body['graph_universe']={'ticker':(news_ident or ident).split(':')[1],'separate':False,'articles':[{'provider':a['source']['provider'],'id':a['id']} for a in articles]}
        rows=body.get('articles',[])
        # A loaded archive can include older years and duplicate revisions.
        # Apply the target bound only to the authorized, deduplicated dates below.
        if not isinstance(rows,list): raise ValueError('無效新聞清單')
        rows=list(map(capture,rows))
        search=body.get('search',{});sources=body.get('sources',[])
        if not isinstance(search,dict) or not isinstance(sources,list) or len(sources)>3 or any(p not in ('google','yahoo','massive') for p in sources): raise ValueError('無效追蹤範圍')
        subscriptions=[]
        for p in sources:
            term=search.get('ticker' if p=='massive' else 'query','')
            if not isinstance(term,str) or len(term)>200: raise ValueError('無效來源查詢')
            if term.strip(): subscriptions.append({'provider':p,'term':term,'query_key':query_key(p,term,search.get('rss_region'))})
        if search.get('ticker') and str(search['ticker']).upper()!=(news_ident or ident).split(':')[1]: raise ValueError('搜尋股票與Wiki股票不同，請先確認選取範圍')
        if body.get('scope','loaded') not in ('global','loaded','focus'):
            raise ValueError('無效選取範圍')
        if options['strategy']=='root' and body.get('graph_universe'):
            if body.get('scope')=='global' and not subscriptions and not rows and not body.get('news_db'):
                subscriptions=config.get('subscriptions',[])
        elif body.get('scope','loaded')=='global' and not body.get('news_db'):
            if not subscriptions and not rows:
                subscriptions=config.get('subscriptions',[])
                # Reopening a saved Wiki must not depend on the News Graph being mounted.
                if store:
                    with store.connection() as db:
                        saved=[json.loads(r[0]) for r in db.execute("SELECT payload FROM articles WHERE source_id NOT LIKE 'document:%' ORDER BY captured_at,id")]
                    rows=list({(a['provider'],a['id']):a for a in saved}.values())
            latest={(a['provider'],a['id']):a for a in rows}
            latest.update({(a['provider'],a['id']):a for a in self.subscribed(subscriptions,dates,ident)})
            rows=list(latest.values())
        context_rows=[]
        if options['strategy']=='root' and documents and body.get('news_db') and not body['articles']:
            options['graph_selection']={'ticker':(news_ident or ident).split(':')[1],'mode':'coverage','trees':[]}
        if options['strategy']=='root' and not (body.get('news_db') and not body['articles']):
            if not body.get('graph_settings'):options['graph_settings']=config.get('graph_settings',options['graph_settings'])
            universe=body.get('graph_universe') or config.get('graph_universe')
            if documents and universe and universe.get('articles')==[]:
                universe=config.get('graph_universe')
            if universe:
                from .forest import prepare
                cached = config.get('graph_selection')
                preview = self._preview_forest
                if preview and preview[:2] == (ident, dates):
                    cached = preview[2]
                rows,context_rows,options['graph_selection']=prepare(self.news,news_ident or ident,universe,options['graph_settings'],dates,cached=cached)
                if counts_only:
                    # Keep just the last preview. prepare revalidates the full input fingerprint.
                    self._preview_forest = (ident, dates, options['graph_selection'])
                options['graph_universe']=universe;options['graph_context_revisions']=[a['revision_id'] for a in context_rows]
            else:
                selection=body.get('graph_selection') or config.get('graph_selection')
                in_range=[a for a in rows if self.in_range(a,dates)]
                empty_selection=not selection or (isinstance(selection,dict)
                    and selection.get('ticker')==(news_ident or ident).split(':')[1] and selection.get('trees')==[])
                if bindings and not in_range and empty_selection:
                    selection={'ticker':(news_ident or ident).split(':')[1],'mode':'coverage','trees':[]}
                    raw=[]
                else:
                    raw=selected_graph_rows(self.news,news_ident or ident,selection,dates)
                options['graph_selection']=selection
                rows=list(map(capture,raw))
            if options['workers']>1 and options['graph_selection'].get('mode')!='coverage':
                # Legacy clicked-root jobs use the serial dispatcher. Never accept
                # a parallel setting that that dispatcher would silently ignore.
                raise ValueError('並行 worker 需要完整新聞圖譜覆蓋；請先載入同一股票的新聞圖譜再套用設定')
        rows=list({a['revision_id']:a for a in rows if self.in_range(a,dates)}.values())
        check_target_count(rows)
        unseen=store.known(rows) if store else rows
        pending=len(unseen)
        if operation=='review':
            pending=len(store.pending_ids(revision_ids=[a['revision_id'] for a in rows],review=True)) if store else 0
        counts={'selected':len(rows),'pending':pending,'reused':len(rows)-len(unseen)}
        if options['strategy']=='root' and operation=='update':
            from .parallel import tree_coverage
            from .evidence import root_groups
            trees=tree_coverage(options,rows,unseen)
            if trees is None:
                total=sum(1 for _ in root_groups(rows,options)) if rows else 0
                left=sum(1 for _ in root_groups(unseen,options)) if unseen else 0
                trees={'total':total,'done':total-left,'pending':left}
            counts['trees']=trees
            selection=workload(rows,unseen,options)
            if selection is not None:
                counts['maintenance']=selection
                pending=selection['pending']
        if bindings:
            counts['documents']=document_evidence.workload(store,documents,bindings)
        if counts_only:
            return counts
        ids={a['id'] for a in rows}
        supplied=options['graph_edges'] or store.config().get('graph_edges',[])
        options['graph_edges']=[e for e in supplied if e['source'].split('::')[-1] in ids and e['target'].split('::')[-1] in ids]
        with store.connection() as db: base=db.execute('SELECT COALESCE(max(version),0) FROM versions').fetchone()[0]
        plan={**options,'include_documents':include_documents,'documents':documents,'settings_version':store.config().get('settings_version',0),'id':uuid.uuid4().hex,'instrument':store.instrument,'model':model,'rows':rows,'context_rows':context_rows,'subscriptions':subscriptions,'date_range':dates,'operation':operation,'base_version':base,'expires':time.time()+600}
        with self.lock:
            self.plans={k:p for k,p in self.plans.items() if p['expires']>time.time()}
            if len(self.plans)>=4: self.plans.pop(next(iter(self.plans)))
            self.plans[plan['id']]=plan
        with store.connection() as db:used=db.execute('SELECT count(*) FROM calls WHERE day=?',(now()[:10],)).fetchone()[0]
        dated=sorted(news_day(a['published_at']) for a in rows if a['published_at'])
        return {'date_bounds':{'start':dated[0],'end':dated[-1]} if dated else None,'graph_selection':options.get('graph_selection'),'grouping_edges':len(options['graph_edges']),'usage':usage_summary(store,(dates or {}).get('start'),(dates or {}).get('end')),**{k:options[k] for k in ('coverage_level','workers','reasoning_effort','languages','evidence_size','strategy')},'daily_used':used,'plan_id':plan['id'],'instrument':store.instrument,'base_version':base,**counts,'next_batch':pending+counts.get('documents',{}).get('pending',0),'model':model,'date_range':dates,'operation':operation,'watch_sources':subscriptions,'expires_in':600,'note':'以本次日期與維護深度選取目標。沿用已處理版本，未選入的文章不列為已完成。'}

    @timed('enqueue_request')
    def start(self,body):
        if not isinstance(body.get('continuous',False),bool) or not isinstance(body.get('classify_missing',False),bool): raise ValueError('無效持續維護設定')
        with self.lock:
            plan=self.plans.get(body.get('plan_id'))
            if not plan or plan['expires']<time.time(): raise ValueError('預覽已失效，請重新預覽')
            store=self.store(plan['instrument'])
            with store.connection() as db:
                base=db.execute('SELECT COALESCE(max(version),0) FROM versions').fetchone()[0]
                if db.execute("SELECT 1 FROM jobs WHERE status IN ('queued','running')").fetchone(): raise ValueError('此股票已有工作，請等待完成或先停止，再重新預覽')
            if base!=plan['base_version']: raise ValueError('Wiki版本已改變，請重新預覽')
            if plan['operation']=='review' and body.get('continuous'):raise ValueError('局部校正僅能手動執行，不可持續重跑')
            targets=maintenance_rows(plan['rows'],plan)
            pending=store.pending_ids(limit=1,revision_ids=[a['revision_id'] for a in targets],review=True) if plan['operation']=='review' else store.known(targets)
            classification=None
            if body.get('classify_missing') and plan['operation']=='update':
                from .classifier import enqueue
                classification=enqueue(store,plan['model'],plan.get('reasoning_effort','high'),date_range=plan['date_range'])
            if not pending and not (plan['documents'] and store.known(plan['documents'])):
                self.plans.pop(plan['id'],None)
                if classification and classification.get('job_id'):
                    store.configure({**store.config(),**{k:plan[k] for k in OPTION_KEYS if k in plan},'enabled':False,'catch_up':False,'model':plan['model'],'subscriptions':plan['subscriptions'],'date_range':plan['date_range'],'revision_ids':[a['revision_id'] for a in plan['rows']], 'include_documents':plan['include_documents'], 'document_ids':[a['revision_id'] for a in plan['documents']]})
                    self.wake.set()
                    return {**classification,'instrument':store.instrument}
                return {'job_id':None,'instrument':store.instrument,'status':'noop','message':'此範圍沒有待辦；未啟動模型，原設定保留。'}
            store.ingest([*plan.get('context_rows',[]),*plan['rows'],*plan['documents']])
            cfg={**{k:plan[k] for k in OPTION_KEYS if k in plan},'enabled':body.get('continuous',False),'catch_up':plan['operation']=='update','model':plan['model'],'subscriptions':plan['subscriptions'],'date_range':plan['date_range'],'revision_ids':[a['revision_id'] for a in plan['rows']], 'include_documents':plan['include_documents'], 'document_ids':[a['revision_id'] for a in plan['documents']]}
            store.configure(cfg)
            ident=store.enqueue(cfg['model'],revision_ids=[a['revision_id'] for a in targets]+cfg['document_ids'],operation=plan['operation'])
            self.plans.pop(plan['id'],None);self.wake.set()
        return {'job_id':ident,'instrument':store.instrument}

    @timed('settings_apply')
    def apply(self,body):
        # Validate/rebuild before cancellation: a bad setting must leave the old work alive.
        if not isinstance(body.get('continuous',False),bool):raise ValueError('無效持續維護設定')
        if body.get('operation')=='review' and body.get('continuous'):raise ValueError('重審不能持續重跑')
        preview=self.plan(body)
        with self.lock:
            plan=self.plans[preview['plan_id']];store=self.store(plan['instrument'])
            active=[j for j in store.jobs() if j['status'] in ('queued','running')]
            cfg=store.config();continuing=bool(active or cfg.get('catch_up') or cfg.get('enabled'))
            for job in active:self._cancel({'instrument':store.instrument,'job_id':job['id']})
            # Late results are rejected by publish's status check. Old failure handlers
            # must not disable this new config. The single worker waits for abort to finish.
            with store.connection() as db:plan['base_version']=db.execute('SELECT COALESCE(max(version),0) FROM versions').fetchone()[0]
            plan['settings_version']=int(cfg.get('settings_version',0))+1
            cfg.update({k:plan[k] for k in OPTION_KEYS if k in plan})
            store.ingest([*plan.get('context_rows',[]),*plan['rows'],*plan['documents']])
            cfg.update(include_documents=plan['include_documents'],document_ids=[a['revision_id'] for a in plan['documents']],model=plan['model'],enabled=False,catch_up=False,subscriptions=plan['subscriptions'],date_range=plan['date_range'],revision_ids=[a['revision_id'] for a in plan['rows']])
            if continuing and plan['operation']=='review':
                with store.connection() as db:done={r[0] for j in active for r in db.execute('SELECT revision FROM reviews WHERE job_id=?',(j['id'],))}
                plan['rows']=[a for a in plan['rows'] if a['revision_id'] not in done]
            store.configure(cfg)
            if continuing:
                result=self.start({'plan_id':plan['id'],'continuous':bool(body.get('continuous',False))})
            else:
                self.plans.pop(plan['id'],None);result={'status':'saved','job_id':None,'instrument':store.instrument}
            log.info('wiki_settings applied instrument=%s version=%s resumed=%s',store.instrument,plan['settings_version'],continuing)
            return {**result,'settings_version':plan['settings_version'],'resumed':bool(continuing and result.get('job_id'))}

    def scope_rows(self,store,dates=None):
        cfg=store.config();dates=cfg.get('date_range') if dates is None else dates
        if not self.news_instrument(store.instrument):return []
        if cfg.get('strategy')=='root' and cfg.get('graph_universe'):
            from .forest import universe_rows,in_range
            return [capture(a) for a in universe_rows(self.news,self.news_instrument(store.instrument),cfg['graph_universe']) if in_range(a,dates)]
        if cfg.get('strategy')=='root' and cfg.get('include_documents') and not (cfg.get('graph_selection') or {}).get('trees'):return []
        if cfg.get('strategy')=='root':return list(map(capture,selected_graph_rows(self.news,self.news_instrument(store.instrument),cfg.get('graph_selection'),dates)))
        with store.connection() as db:
            initial=[json.loads(r[0]) for r in db.execute('SELECT payload FROM articles WHERE id IN (SELECT value FROM json_each(?))',(json.dumps(cfg.get('revision_ids',[])),))]
        rows={(a['provider'],a['id']):a for a in initial if self.in_range(a,dates)}
        fresh=map(capture,selected_graph_rows(self.news,self.news_instrument(store.instrument),cfg.get('graph_selection'),dates)) if cfg.get('strategy')=='root' else self.subscribed(cfg.get('subscriptions',[]),dates,store.instrument)
        rows.update({(a['provider'],a['id']):a for a in fresh})
        return list(rows.values())

    def coverage(self,store):
        # Key both main files and WAL: publishes, imports and newly acquired news
        # invalidate immediately; TTL bounds changes on unusual filesystems.
        def signature():
            news_path=(self.data_root/'graph'/(self.news_instrument(store.instrument) or store.instrument).split(':')[1]/'news-atlas.sqlite3') if hasattr(self.news,'for_ticker') else self.news.path
            files=[store.path,news_path,*sorted((self.data_root/'graph').glob('*/documents.sqlite3'))]
            out=[]
            for path in files:
                for suffix in ('','-wal'):
                    try:
                        st=type(path)(str(path)+suffix).stat();out.append((st.st_dev,st.st_ino,st.st_size,st.st_mtime_ns))
                    except FileNotFoundError:out.append(None)
            return tuple(out)+(now()[:10],)
        with self._coverage_lock:
            key=signature();cached=self._coverage_cache.get(store.instrument)
            if cached and cached[0]==key and time.monotonic()-cached[1]<5:return copy.deepcopy(cached[2])
            value=self._coverage(store)
            if len(self._coverage_cache)>=64:self._coverage_cache.pop(next(iter(self._coverage_cache)))
            self._coverage_cache[store.instrument]=(signature(),time.monotonic(),value)
            return copy.deepcopy(value)

    def _coverage(self,store):
        cfg=store.config()
        try:rows=self.scope_rows(store)
        except ValueError as error:return {'unavailable':True,'instrument':store.instrument,'error':str(error)+'；舊 Wiki 仍可閱讀，請縮小日期後重新預覽。'}
        missing=store.known(rows);ids=[a['revision_id'] for a in rows]
        with store.connection() as db:
            captured=db.execute("SELECT count(*) FROM articles WHERE source_id NOT LIKE 'document:%'").fetchone()[0]
            extracted=db.execute("SELECT count(DISTINCT revision) FROM extractions JOIN articles ON id=revision WHERE source_id NOT LIKE 'document:%'").fetchone()[0]
            used=db.execute('SELECT count(*) FROM calls WHERE day=?',(now()[:10],)).fetchone()[0]
            rejected=db.execute('SELECT count(*) FROM rejected_proposals').fetchone()[0]
        done=len(rows)-len(missing)
        with store.connection() as db:
            reviewed=db.execute('SELECT count(*) FROM review_coverage WHERE revision IN (SELECT value FROM json_each(?))',(json.dumps(ids),)).fetchone()[0]
        from .parallel import tree_coverage
        trees=tree_coverage(cfg,rows,missing)
        maintenance=workload(rows,missing,cfg)
        documents,bindings=document_evidence.snapshot(self.data_root,store.instrument) if cfg.get('include_documents') else ([],[])
        doc_counts=document_evidence.workload(store,documents,bindings,details=False) if bindings else {}
        return {**({'documents':doc_counts} if bindings else {}),'trees':trees,'scope_total':len(rows),'scope_done':done,'scope_pending':len(missing),'scope_percent':round(100*done/len(rows),2) if rows else 0,
            'maintenance':maintenance,'review_done':reviewed,'review_total':done,'captured_revisions':captured,'extracted_revisions':extracted,
            'daily_calls':used,'rejected_responses':rejected,'usage':usage_summary(store,(cfg.get('date_range') or {}).get('start'),(cfg.get('date_range') or {}).get('end')),
            'storage':str(store.path.relative_to(self.data_root)),'instrument':store.instrument,'date_range':cfg.get('date_range'),
            'subscriptions':cfg.get('subscriptions',[]),'note':'分母為已確認查詢及日期範圍的最新新聞版本，不是全部新聞DB或渲染節點；校正覆蓋不代表正確率。'}

    def resume(self,body):
        with self.lock:
            store=self.store(body.get('instrument'));cfg=store.config();self.options(cfg)
            if any(j['status'] in ('queued','running') for j in store.jobs()):raise ValueError('此股票已有工作，請等待完成或先停止')
            dates=cfg.get('date_range')
            if dates:dates={**dates,'end':max(dates['end'],now()[:10])}
            rows=self.scope_rows(store,dates)
            check_target_count(rows)
            store.ingest(rows);cfg.update(date_range=dates,revision_ids=[a['revision_id'] for a in rows],catch_up=True)
            store.configure(cfg);self._refresh(store,retry_deferred=True)
            from .classifier import enqueue
            classification=enqueue(store,cfg['model'],cfg.get('reasoning_effort','high'),date_range=dates)
            self.wake.set()
            return {'instrument':store.instrument,'coverage':self.coverage(store),'config':store.config(),'classification':classification}

    def configure(self,body):
        with self.lock:return self._configure(body)

    def _configure(self,body):
        store=self.store(body.get('instrument'));cfg=store.config()
        enabled=body.get('enabled')
        if not isinstance(enabled,bool): raise ValueError('enabled必須是boolean')
        if 'model' in body or 'reasoning_effort' in body:
            with store.connection() as db:
                classification=db.execute("SELECT 1 FROM research_jobs WHERE status IN ('queued','running') AND json_extract(payload,'$.operation')='classify_l1' LIMIT 1").fetchone()
            if classification or any(j['status'] in ('queued','running') for j in store.jobs()):
                raise ValueError('請先停止現有工作再更換模型設定')
            changed={**cfg,**{k:body[k] for k in ('model','reasoning_effort') if k in body}}
            self.options(changed);settings(changed)
            changed['settings_version']=int(cfg.get('settings_version',0))+1
            cfg=changed
        if enabled: self.options(cfg)
        cfg['enabled']=enabled;cfg['catch_up']=False;store.configure(cfg);self.wake.set()
        return cfg

    def stop_maintenance(self,body):
        """Stop this instrument's L1 work and watcher in one durable transaction."""
        with self.lock:
            store=self.store(body.get('instrument'))
            with store.connection() as db:
                db.execute('BEGIN IMMEDIATE')
                cfg=store.config()
                cfg.update(enabled=False,catch_up=False)
                db.execute('INSERT OR REPLACE INTO metadata VALUES (?,?)',('config',json.dumps(cfg)))
                stamp=now()
                jobs=db.execute("""UPDATE jobs SET status='cancelled',updated_at=?
                    WHERE status IN ('queued','running') RETURNING id""",(stamp,)).fetchall()
                classifiers=db.execute("""UPDATE research_jobs SET status='cancelled',updated_at=?
                    WHERE status IN ('queued','running') AND json_extract(payload,'$.operation')='classify_l1'
                    RETURNING id""",(stamp,)).fetchall()
            ids=[r[0] for r in [*jobs,*classifiers]]
            for ident in ids:
                try:self.bridge_request('/wiki/cancel',{'job_id':ident},timeout=2)
                except RuntimeError:pass
            return {'instrument':store.instrument,'cancelled_jobs':ids,'enabled':False,'catch_up':False}

    def cancel(self,body):
        with self.lock:return self._cancel(body)

    def _cancel(self,body):
        store=self.store(body.get('instrument'));ident=body.get('job_id')
        with store.connection() as db:
            classification=db.execute("SELECT 1 FROM research_jobs WHERE id=? AND json_extract(payload,'$.operation')='classify_l1'",(ident,)).fetchone()
        if not classification:store.cancel(ident)
        with store.connection() as db:
            db.execute("UPDATE research_jobs SET status='cancelled',updated_at=? WHERE json_extract(payload,'$.operation')='classify_l1' AND status IN ('queued','running')",(now(),))
        try: self.bridge_request('/wiki/cancel',{'job_id':body.get('job_id')},timeout=2)
        except RuntimeError: pass
        cfg=store.config();cfg['enabled']=False;cfg['catch_up']=False;store.configure(cfg)
        return {'cancelled':True,'continuous':False}

    def refresh(self,store):
        with self.lock:return self._refresh(store)

    def _refresh(self,store,*,retry_deferred=False):
        cfg=store.config()
        if not (cfg['enabled'] or cfg.get('catch_up')): return
        # Active jobs already own a frozen universe; rebuild only after they drain.
        with store.connection() as db:
            if db.execute("SELECT 1 FROM jobs WHERE status IN ('queued','running')").fetchone():return
        # Only memberships explicitly authorized in preview; no provider calls here.
        if cfg.get('strategy')=='root' and cfg.get('graph_universe'):
            from .forest import prepare
            rows,context,cfg['graph_selection']=prepare(self.news,self.news_instrument(store.instrument),cfg['graph_universe'],cfg['graph_settings'],cfg.get('date_range'))
            store.ingest(context);cfg['graph_context_revisions']=[a['revision_id'] for a in context];cfg['revision_ids']=[a['revision_id'] for a in rows];store.configure(cfg)
        elif cfg.get('strategy')=='root':
            rows=self.scope_rows(store)
        else:rows=self.subscribed(cfg['subscriptions'],cfg.get('date_range'),store.instrument)
        store.ingest(rows)
        with store.connection() as db:
            initial=[json.loads(r[0]) for r in db.execute('SELECT payload FROM articles WHERE id IN (SELECT value FROM json_each(?))',(json.dumps(cfg.get('revision_ids',[])),))]
        latest={(a['provider'],a['id']):a for a in initial}
        latest.update({(a['provider'],a['id']):a for a in rows})
        deferred=set()
        if cfg.get('strategy')=='root' and not retry_deferred:
            with store.connection() as db:
                deferred={r[0] for r in db.execute("SELECT value FROM json_each((SELECT value FROM metadata WHERE key='deferred_l1_revisions'))")}
        targets=maintenance_rows(list(latest.values()),cfg)
        ids=[a['revision_id'] for a in targets if a['revision_id'] not in deferred]
        if cfg.get('include_documents'):
            if cfg.get('enabled') or retry_deferred:
                documents,_=document_evidence.snapshot(self.data_root,store.instrument)
                ids_now=[a['revision_id'] for a in documents]
                if ids_now!=cfg.get('document_ids'):
                    store.ingest(store.known(documents))
                    cfg['document_ids']=ids_now
                    store.configure(cfg)
            ids.extend(r for r in cfg.get('document_ids',[]) if r not in deferred)
        if store.pending_ids(limit=1,revision_ids=ids):
            store.enqueue(cfg['model'],revision_ids=ids)
        elif cfg.get('catch_up'):
            cfg['catch_up']=False;store.configure(cfg)

    def other_work_waiting(self, store):
        # The idle lanes of a single active stock may refill independently. Check
        # before each refill so a newly submitted stock or classifier gets a turn.
        for path in self.root.glob('*/wiki.sqlite3'):
            with contextlib.closing(sqlite3.connect(path.resolve().as_uri()+'?mode=ro',uri=True)) as db:
                if path != store.path and db.execute("SELECT 1 FROM jobs WHERE status='queued' LIMIT 1").fetchone():
                    return True
                if db.execute("SELECT 1 FROM research_jobs WHERE status='queued' AND json_extract(payload,'$.operation')='classify_l1' LIMIT 1").fetchone():
                    return True
        return False

    def process(self,store,max_groups=None):
        with store.connection() as db:
            row=db.execute("SELECT payload FROM jobs WHERE status='queued' ORDER BY created_at LIMIT 1").fetchone()
        payload=json.loads(row[0]) if row else {}
        if payload.get("graph_selection",{}).get("mode")=="coverage" and payload.get("operation")!="review":
            from .parallel import process
            return process(self,store,max_groups)
        return self._process_serial(store,max_groups)

    def _process_serial(self,store,max_groups=None):
        with store.connection() as db:
            db.execute('BEGIN IMMEDIATE')
            raw=db.execute("SELECT * FROM jobs WHERE status='queued' ORDER BY created_at LIMIT 1").fetchone()
            if not raw: return
            job=dict(raw);job['payload']=json.loads(job['payload'])
            db.execute("UPDATE jobs SET status='running',updated_at=? WHERE id=?",(now(),job['id']))
        self.active=(store,job['id']);admitted(store,job)
        try:
            with store.connection() as db:
                rows=[json.loads(r[0]) for r in db.execute('SELECT payload FROM articles WHERE id IN (SELECT value FROM json_each(?))',(json.dumps(job['payload']['revisions']),))]
            if job['payload'].get('operation')!='review':rows=store.known(rows)
            else:
                with store.connection() as db:reviewed={r[0] for r in db.execute('SELECT revision FROM reviews WHERE job_id=?',(job['id'],))}
                rows=[a for a in rows if a['revision_id'] not in reviewed]
            doc_rows=[a for a in rows if a.get('document')]
            rows=[a for a in rows if not a.get('document')]
            forest=job['payload'].get('graph_selection',{})
            if forest.get('mode')=='coverage':
                from .forest import groups
                with store.connection() as db:context_rows=[json.loads(r[0]) for r in db.execute('SELECT payload FROM articles WHERE id IN (SELECT value FROM json_each(?))',(json.dumps(job['payload']['context_revisions']),))]
                work=groups(rows,context_rows,forest);market_rows=context_rows
            else:
                work=((g,meta,g) for g,meta in bounded_groups(batches(rows,job['payload'])));market_rows=rows
            work=itertools.chain(document_evidence.groups(doc_rows),work)
            # Forward outcomes are evaluation-only, never contemporaneous model evidence.
            market={a['revision_id']:None for a in market_rows}
            completed_groups=0
            for group,group_info,covered in work:
                article={**group[0],'_evidence':group,'_market':{},'_group':group_info,'_context_revisions':job['payload'].get('context_revisions')};article['_covered_articles']=covered
                if forest.get('mode')=='coverage':article['_context_revisions']=[a['revision_id'] for a in group]
                if article.get('document'):article['_context_revisions']=None
                revision=article['revision_id']
                if self.stop.is_set(): return
                with store.connection() as db:
                    if job['payload'].get('operation')!='review' and db.execute('SELECT 1 FROM extractions WHERE revision=?',(revision,)).fetchone(): continue
                with span(store,'context_resolve',**job_fields(store,job),root_id=group_info.get('root_id'),part=group_info.get('part')):
                    context,reuse = store.prepare_segment(job, article)
                job['current_title']=article['title']
                with store.connection() as db:
                    db.execute("UPDATE jobs SET payload=json_set(payload,'$.current_title',?,'$.current_date',?,'$.current_size',?,'$.group_info',json(?)) WHERE id=?",(article['title'],article['published_at'],len(group),json.dumps(group_info),job['id']))
                for attempt in range(2):
                    if reuse is None and not store.reserve_call(job,revision):return
                    store.stage(job,'reused' if reuse else 'repairing' if attempt else 'compiling',revision)
                    output=reuse if reuse is not None else self.run_model(store,job,article,context)
                    if not isinstance(output,dict) or not isinstance(output.get('usage',{}),dict): raise ValueError('LLM回覆格式錯誤')
                    try:
                        with span(store,'validate',**job_fields(store,job)):
                            validate_proposal(article,output.get('proposal'),context)
                        if job['payload'].get('operation')=='review':
                            targets={n['id'] for n in context}
                            revised={r['source'] for r in output.get('proposal',{}).get('relations',[]) if r.get('type') in ('UPDATES','EXTENDS') and r.get('target') in targets}
                            if any(n['key'] not in revised for n in output.get('proposal',{}).get('nodes',[])):raise ValueError('重新檢視的新增節點須以 UPDATES 或 EXTENDS 連向既有觀點')
                    except ValueError as error:
                        store.reject(job,article,output.get('proposal'),error,output.get('usage',{}))
                        if attempt:raise
                        job['repair']={'error':str(error),'proposal':output.get('proposal')}
                        continue
                    store.stage(job,'publishing',revision)
                    try:
                        if not store.publish(job,article,output.get('proposal'),context,output.get('usage',{})): return
                    except ValueError as error:
                        # A concurrent revision can invalidate an otherwise valid
                        # proposal. Preserve paid output; never retry stale context.
                        store.reject(job,article,output.get('proposal'),error,output.get('usage',{}))
                        raise
                    job.pop('repair',None)
                    break
                # Yield only after an entire tree has committed its coverage. Splitting
                # earlier would replay already published segments on the next turn.
                if covered:
                    completed_groups+=1
                    if max_groups is not None and completed_groups>=max_groups:
                        with store.connection() as db:
                            changed=db.execute("UPDATE jobs SET status=CASE WHEN done>=json_array_length(payload,'$.revisions') THEN 'completed' ELSE 'queued' END,updated_at=? WHERE id=? AND status='running'",(now(),job['id'])).rowcount
                        if changed:self.wake.set()
                        return
            with store.connection() as db: db.execute("UPDATE jobs SET status='completed',updated_at=? WHERE id=? AND status='running'",(now(),job['id']))
            if store.config().get('catch_up'):self.wake.set()
            log.info('wiki_job completed instrument=%s job=%s',store.instrument,job['id'])
        except Exception as error:
            emit(store,'error','job',**job_fields(store,job),**error_fields(error))
            with self.lock:
                with store.connection() as db:
                    # A restart must never observe terminal failure with catch-up
                    # still enabled: both changes belong to one durable commit.
                    db.execute('BEGIN IMMEDIATE')
                    failed=db.execute("UPDATE jobs SET status='failed',error=?,updated_at=? WHERE id=? AND status='running'",(str(error)[:600],now(),job['id'])).rowcount
                    if failed:
                        saved=db.execute("SELECT value FROM metadata WHERE key='config'").fetchone()
                        cfg=json.loads(saved[0]) if saved else {}
                        cfg['enabled']=False;cfg['catch_up']=False
                        db.execute('INSERT OR REPLACE INTO metadata VALUES (?,?)',('config',json.dumps(cfg)))
            log.warning('wiki_job failed instrument=%s job=%s error_type=%s',store.instrument,job['id'],type(error).__name__)
        finally:
            job_state(store,job)
            self.active=None

    def tick(self,max_groups=None):
        for store in self.stores():
            if self.stop.is_set(): break
            self.refresh(store);self.process(store,max_groups=max_groups)
            from .research import Research, enabled
            if enabled() and not self.stop.is_set():
                from .classifier import process as classify_pending
                classify_pending(store,self)
                research=Research(store);research.observe_news(self.news)
                l1_busy=False
                for candidate in self.stores():
                    with candidate.connection() as db:
                        l1_busy=l1_busy or bool(db.execute("SELECT 1 FROM jobs WHERE status IN ('queued','running')").fetchone()) or bool(db.execute("SELECT 1 FROM research_jobs WHERE json_extract(payload,'$.operation')='classify_l1' AND status IN ('queued','running')").fetchone())
                if not l1_busy:research.refresh_live();research.process(self)
                else:
                    with store.connection() as db:
                        waiting=db.execute("SELECT id FROM research_jobs WHERE status='queued' AND COALESCE(json_extract(payload,'$.operation'),'')!='classify_l1'").fetchall()
                    for row in waiting:emit(store,'state','research_deferred',instrument=store.instrument,job_id=row['id'],reason='l1_or_classification_pending')

    def loop(self):
        while not self.stop.is_set():
            try: self.tick(max_groups=1)
            except Exception: log.exception('Wiki worker cycle failed')
            self.wake.wait(60);self.wake.clear()

    def close(self):
        self.stop.set();self.wake.set()
        if self.active:
            try: self.bridge_request('/wiki/cancel',{'job_id':self.active[1]},timeout=2)
            except RuntimeError: pass
