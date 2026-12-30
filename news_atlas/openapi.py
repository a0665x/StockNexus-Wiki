"""OpenAPI 3.1 contract; data schemas are sourced from the canonical JSON Schema."""
import copy
import json
from .api import SCHEMA_PATH
from .api_reference import GROUP_HELP, NOTES, TAG_HELP, TEXT_PATH
from .agent_workflows import annotate
from .chat_proxy import loopback_origins
from .regions import REGIONS

def obj(properties,required=()): return {'type':'object','properties':properties,**({'required':list(required)} if required else {})}
def arr(items,maximum=None): return {'type':'array','items':items,**({'maxItems':maximum} if maximum else {})}
def ref(name): return {'$ref':'#/components/schemas/'+name}
def string(maximum=None): return {'type':'string',**({'maxLength':maximum} if maximum else {})}

def workflow_responses(paths):
    """Describe the IDs, cursors and state needed by the next HTTP call."""
    def result(path,fields,method='get',status='200'):
        response=paths['/api/'+path][method]['responses'][status]
        response['content']['application/json']['schema']=obj(fields)

    integer={'type':'integer'}
    flag={'type':'boolean'}
    record={'type':'object'}
    rows=arr(record)
    page={'items':rows,'next_offset':{'type':['integer','null']},'total':integer}
    result('context/catalog',{'instruments':arr(obj({'instrument':string(),'articles':integer,
        'news_available':flag,'wiki_available':flag,'l1_version':integer,'l2_runs':integer}))})
    for resource in ('news','related','l2'):
        result('context/'+resource,{**page,'instrument':string(),'window':record,'bundle':record})
    result('context/graph',{**page,'version':integer,'collection':string()})
    result('context/l1',{'opinions':rows,'retrieval_limit':integer,'status':string()})
    result('context/prices',{'bars':rows,'status':string()})
    effort=obj({'reasoningEffort':string(),'description':string()})
    model=obj({'id':string(),'name':string(),'description':string(),'reasoning':arr(effort)})
    for path in ('chat/models','wiki/models','documents/models'):
        result(path,{'models':arr(model),'default_model':string(),'source':string()})
    result('wiki/plan',{'plan_id':string(),'instrument':string(),'expires_in':integer,'base_version':integer},'post')
    job={'job_id':{'type':['string','null']},'status':string(),'run_id':string()}
    result('wiki/jobs',job,'post','202')
    result('wiki/jobs',{'jobs':arr(obj({'id':string(),'status':string()})),'classification_jobs':rows,
                        'version':integer,'coverage':record,'config':record})
    result('wiki/research/availability',{'busy':flag,'active_job':{'type':['object','null']}})
    result('wiki/research/job',{'id':string(),'status':string(),'error':{'type':['string','null']},
                                'payload':obj({'run_id':string(),'comparison_id':string()})})
    for action in ('query','refresh'):
        result('wiki/research/'+action,job,'post')
    result('wiki/research/save',{'id':string(),'revision':string(),'run_id':string(),'mode':string()},'post')
    result('wiki/research/run',{'bundle':record,'result':record})
    result('wiki/markdown',{'markdown':string()})
    result('documents/prepare',{'records':rows,'warnings':arr({})},'post')
    result('documents/jobs',{'id':string(),'status':string()},'post','202')
    result('documents/jobs',{'id':string(),'status':string(),'jobs':rows,'draft':record})
    result('wiki/workspace',{'instrument':string(),'inputs':record},'post')
    result('projects/create',{'id':string(),'mode':string()},'post')
    result('projects/choose-folder',{'grant':string(),'path':string()},'post')
    result('projects/research',job,'post')
    result('arena/catalog',{'adapters':arr(obj({'id':string(),'models':arr(string()),'available':flag,'manualModel':flag}))})
    result('arena/library',{'library':obj({'news':record,'wiki':record})})
    hearing={'id':string(),'status':string(),'language':string(),'turns':rows,'packet':record,
             'verdicts':rows,'decision':{'type':['object','null']}}
    result('arena/run',hearing)
    for action in ('start','review'):
        result('arena/'+action,hearing,'post','202')

def specification(port=8765):
    raw=json.loads(SCHEMA_PATH.read_text())
    def convert(value):
        if isinstance(value,list): return [convert(v) for v in value]
        if isinstance(value,dict):
            return {k:('#/components/schemas/'+v.split('/')[-1] if k=='$ref' and v.startswith('#/$defs/') else '#/components/schemas/ChannelDefinitions' if k=='$ref' and v=='#/properties/channel_definitions' else convert(v)) for k,v in value.items()}
        return value
    schemas={k:convert(v) for k,v in raw['$defs'].items()}
    schemas['ChannelDefinitions']=convert(raw['properties']['channel_definitions'])
    provider={'type':'string','enum':['google','yahoo','massive']}
    date={'type':'string','format':'date'}
    region={'type':['string','null'],'enum':[None,*REGIONS],'description':'Shared Google/Yahoo RSS edition. UI defaults TW. Omission preserves legacy Google TW / Yahoo US Finance semantics; explicit editions have separate coverage. Does not affect Massive.'}
    graph_node=copy.deepcopy(schemas['article']);graph_node['required']=['id','title','source']
    graph_node['properties']['id']={'type':'string','minLength':1,'maxLength':100}
    graph_node['properties'].update(display_sources=arr(provider,3),article_id=string(100))
    schemas['GraphNode']=graph_node
    edge=copy.deepcopy(schemas['relation']);edge['required']=['id','source','target','weight']
    edge['properties'].update(id=string(200),source=string(100),target=string(100),scope=string(20),cross_sources=arr(provider,3))
    schemas['GraphEdge']=edge
    schemas['Graph']=obj({'articles':arr(ref('GraphNode')),'relations':arr(ref('GraphEdge'))},['articles','relations'])
    schemas['GraphPayload']=obj({'relations_pending':{'type':'boolean'},'relation_settings':ref('relation_settings'),'schema_version':{'const':'2.0'},'articles':arr(ref('article')),'relations':arr(ref('GraphEdge')),'source_graphs':{'type':'object','additionalProperties':ref('Graph')},'cross_relations':arr(ref('GraphEdge')),'channel_definitions':ref('ChannelDefinitions'),'channel_version':string(),'total_articles':{'type':'integer'},'display_limit':{'type':'null'}})
    schemas['Error']=obj({'error':string()},['error'])
    schemas['SearchRequest']=obj({'defer_relations':{'type':'boolean','default':False,'description':'Return news without computing a complete graph; UI computes a bounded view via /api/graph/preview.'},'relation_settings':ref('relation_settings'),'rss_region':region,'query':string(200),'ticker':string(40),'instrument':string(40),'sources':{**arr(provider,3),'minItems':1,'uniqueItems':True},'start':date,'end':date,'force_refresh':{'type':'boolean','default':False},'massive_key':{'type':'string','format':'password','maxLength':512,'writeOnly':True,'description':'Optional request override; otherwise uses a separately remembered host key, then MASSIVE_API_KEY. Never returned or stored in the news DB.'}},['sources'])
    schemas['SearchRequest']['description']='Web UI requires EXCHANGE:SYMBOL; instrument accepts this identity and ticker stays the provider symbol. Legacy API bare tickers remain supported. For TWSE:2330 or TPEX:6488 use Google/Yahoo RSS only. The default edition is TW and an empty query uses the company short name when available. Explicit ticker selects data/graph/<ticker>; missing ticker uses _unassigned. Inclusive UTC dates, up to one inclusive calendar year. Massive requires explicit ticker; Google/Yahoo require query or ticker. Missing dates default to the last 7 days.'
    schemas['SearchResult']=obj({'graph':ref('GraphPayload'),'sources':arr({'type':'object'}),'db':{'type':'object'},'elapsed':{'type':'number'},'partial':{'type':'boolean'}})
    schemas['StreamEvent']=obj({'type':{'enum':['cache','status','source','heartbeat','phase','graph','graph_error','done']},'graph':ref('GraphPayload'),'source':provider,'articles':arr(ref('article')),'error':{'type':['string','null']},'cache':{'type':'object'},'counts':{'type':'object'},'message':string(),'phase':string(),'elapsed':{'type':'number'},'db':{'type':'object'}},['type'])
    schemas['ChannelInput']=obj({'id':string(60),'name':{**string(40),'minLength':1},'keywords':{**arr({**string(60),'minLength':1},30),'minItems':1},'match':{'enum':['any','all'],'default':'any'},'color':{'type':'string','pattern':'^#[a-fA-F0-9]{6}$'}},['name','keywords'])
    schemas['ClassifyRequest']=obj({'articles':arr(obj({'id':string(100),'title':string(2000),'summary':string(12000)},['id','title']))},['articles'])
    schemas['RawArticle']=obj({'provider':provider,'title':string(2000),'url':{'type':'string','format':'uri'},'published_at':string(),'summary':string(12000),'publisher':string(),'symbols':arr(string(20))},['provider','title','url','published_at'])
    schemas['NormalizeRequest']=obj({'articles':arr(ref('RawArticle'))},['articles'])
    schemas['Filters']=obj({'sources':arr(provider,3),'channel':string(60),'start':date,'end':date,'exploration':ref('exploration')})
    schemas['FilterRequest']=obj({'graph':ref('Graph'),'filters':ref('Filters')},['graph'])
    schemas['ExploreRequest']=obj({'graph':ref('Graph'),'query':string(200),'limit':{'type':'integer','minimum':1,'maximum':10,'default':3},'root_ids':{**arr(string(100),10),'minItems':1,'uniqueItems':True},'exploration':ref('exploration')},['graph'])
    schemas['ExploreRequest']['description']='Provide a nonblank query OR explicit root_ids. Literal title/symbol/entity/topic/channel/summary scoring; no embeddings. Traversal cannot pass through a different selected root. Trees can share other nodes.'
    schemas['TreeNode']=obj({'id':string(),'parent':{'type':['string','null']},'edge':string(),'depth':{'type':'integer'},'strength':{'type':'number'}},['id','parent','depth','strength'])
    schemas['Tree']=obj({'root_id':string(),'nodes':arr(ref('TreeNode'),150),'edge_ids':arr(string()),'truncated':{'type':'boolean'}},['root_id','nodes','edge_ids','truncated'])
    schemas['RootMatch']=obj({'id':string(),'title':string(),'score':{'type':['number','null']},'evidence':arr(obj({'field':string(),'term':string(),'match':string(),'score':{'type':'number'}}))},['id','title','score','evidence'])
    schemas['ExploreResult']=obj({'query':string(),'roots':arr(ref('RootMatch'),10),'trees':arr(ref('Tree'),10),'shared_nodes':arr(obj({'id':string(),'root_ids':arr(string())})),'matched_articles':{'type':'integer'},'scanned_articles':{'type':'integer'},'exploration':ref('exploration'),'method':{'const':'weighted_prefix_v2'},'scope':{'const':'submitted_graph'},'note':string()},['roots','trees','method','scope'])
    view=convert(raw['properties']['view']);view['properties'].update(positions=arr(obj({'id':string(),'x':{'type':'number'},'y':{'type':'number'},'z':{'type':'number'}},['id','x','y','z'])),timeline_zoom={'type':'number','minimum':1,'maximum':4})
    view['properties'].update({'relation_scope':{'type':'string','enum':['complete','view','collection']},'relation_scope_ids':arr(string(),150000),'relations_pending':{'type':'boolean'}})
    schemas['CompletedRelationView']=obj({'scope':{'enum':['view','collection'],'default':'view'},'ids':arr(string(),150000),'sources':arr(provider,3),'separate':{'type':'boolean'},'relation_settings':ref('relation_settings'),'source_graphs':{'type':'object','additionalProperties':obj({'relations':arr(ref('GraphEdge'))})},'cross_relations':arr(ref('GraphEdge'))},['ids','sources','separate','relation_settings','source_graphs'])
    view['properties'].update({'selected_id':{'type':['string','null']},'highlight_mode':{'enum':['root','category']},'graph_channel':string(),'render_budget':{'type':'integer','enum':[100,200,400,800,1200,1600,2000,2400]},'relation_cache_version':{'type':'integer','enum':[0,1]},'relation_scope_sources':arr(provider,3),'relation_views':arr(ref('CompletedRelationView'),12)})
    schemas['View']=view
    schemas['SnapshotRequest']=obj({'name':string(120),'search':obj({'instrument':string(40),'rss_region':region,'query':string(200),'ticker':string(20),'start':date,'end':date}),'view':ref('View'),'source_graphs':{'type':'object','additionalProperties':ref('Graph')},'cross_relations':arr(ref('GraphEdge'))},['view','source_graphs'])
    schemas['SnapshotRequest']['description']='view.sources and view.separate are required. Source graph article IDs are canonical 24-char IDs; positions/focus IDs use provider::id in separate mode. Sanitized fields only; no credentials.'
    schemas['Snapshot']=obj({'id':string(),'name':string(),'created_at':{'type':'string','format':'date-time'},'search':{'type':'object'},'view':ref('View'),'source_graphs':{'type':'object','additionalProperties':ref('Graph')},'cross_relations':arr(ref('GraphEdge'))})
    schemas['DatabaseStats']=obj({k:{'type':'integer','minimum':0} for k in ('articles','coverage','attempts','snapshots')})
    schemas['NormalizeResult']=obj({'schema_version':{'const':'2.0'},'articles':arr(ref('article')),'rejected':arr(obj({'index':{'type':'integer'},'reason':string()},['index','reason'])),'persisted':{'const':False}},['articles','rejected','persisted'])
    schemas['TimelineResult']=obj({'timezone':{'const':'UTC'},'buckets':arr(obj({'channel':string(),'date':{'type':['string','null'],'format':'date'},'article_ids':arr(string()),'count':{'type':'integer'},'sources':{'type':'object','additionalProperties':{'type':'integer'}}},['channel','date','article_ids','count','sources'])),'relations':arr(ref('GraphEdge'))},['timezone','buckets','relations'])
    schemas['CacheResult']=obj({'graph':ref('GraphPayload'),'network_requests':{'const':0},'coverage':{'type':'object','additionalProperties':obj({'fresh_days':arr(obj({'day':date,'kind':string(),'checked_at':{'type':'number'}})),'missing_ranges':arr({'type':'array','prefixItems':[date,date],'minItems':2,'maxItems':2}),'end_exclusive':date})}},['graph','network_requests','coverage'])
    schemas['ChannelResult']=obj({'channels':ref('ChannelDefinitions'),'version':string()})
    schemas['SnapshotSummary']=obj({'id':string(),'name':string(),'created_at':{'type':'string','format':'date-time'},'sources':arr(provider)})
    view['required']=['sources','separate']
    paths={}
    def operation(path,method,name,summary,tag,request=None,response=None,description='',writes=False,network=False,parameters=None,code='200',media='application/json'):
        content={'description':'Success','content':{media:{'schema':response or {'type':'object'}}}}
        op={'operationId':name,'summary':summary,'tags':[tag],'description':description or NOTES[name],'responses':{code:content,'400':{'description':'Invalid input','content':{'application/json':{'schema':ref('Error')}}},'404':{'description':'Not found','content':{'application/json':{'schema':ref('Error')}}}},'x-mcp':{'readOnlyHint':not writes,'destructiveHint':method=='delete','idempotentHint':not writes,'openWorldHint':network}}
        if request: op['requestBody']={'required':True,'content':{'application/json':{'schema':request}}};op['responses']['415']={'description':'Content-Type must be application/json'}
        if parameters:op['parameters']=parameters
        paths.setdefault(path,{})[method]=op
    def grouped(path,method,name,tag,*args,**kwargs):
        summary,description=GROUP_HELP[name]
        operation(path,method,name,summary,tag,*args,description=description,**kwargs)

    for resource in ('catalog','news','related','prices','l1','l2'):
        parameters=[{'name':name,'in':'query','required':name=='instrument' and resource!='catalog','schema':schema} for name,schema in {
            'instrument':string(40),'days':{'type':'integer','minimum':1,'maximum':3660,'default':7},
            'end':{'type':'string','format':'date-time'},'query':string(2000),'id':string(200),
            'limit':{'type':'integer','minimum':1,'maximum':100,'default':20},'offset':{'type':'integer','minimum':0,'maximum':100000,'default':0}}.items()]
        names={'catalog':set(),'news':{'instrument','days','end','query','limit','offset'},'related':{'instrument','days','end','query','limit','offset','id'},'prices':{'instrument','days','end'},'l1':{'instrument','days','end','query'},'l2':{'instrument','days','end','query','limit','offset','id'}}[resource]
        parameters=[x for x in parameters if x['name'] in names]
        for parameter in parameters:
            if resource=='related' and parameter['name']=='id': parameter['required']=True
        grouped('/api/context/'+resource,'get','read_database_'+resource,'Research context',parameters=parameters)
        paths['/api/context/'+resource]['get']['responses']['403']={'description':'Origin is not allowed'}
        paths['/api/context/'+resource]['get']['responses']['503']={'description':'Database temporarily unavailable'}
    arena_id={'type':'string','format':'uuid'}
    arena_language={'type':'string','enum':['zh-Hant','en'],'description':'Language for model prose. Evidence quotes remain verbatim.'}
    seat=obj({'name':string(60),'avatar':{'enum':['scout','challenger','planner','lead','judge']},
              'nameOrigin':{'enum':['custom','seat']},'appearance':{'enum':['round','egg','triangle','pillow','cloud','pear']},
              'runtime':{'enum':['codex','claude','ollama','gemini']},'model':string(128),
              'persona':string(800),'weight':{'type':'integer','minimum':1,'maximum':5}},['name','avatar','runtime','model'])
    operation('/api/arena/catalog','get','arena_catalog','Detect host agent runtimes and models','Debate Arena')
    for name,summary in [('library','Browse selectable news and Wiki materials'),('packet','Preview automatic evidence before topic and material selection')]:
        operation('/api/arena/'+name,'get','arena_'+name,summary,'Debate Arena',
                  parameters=[{'name':'instrument','in':'query','required':name=='library','schema':string(40)}])
    operation('/api/arena/events','get','arena_events','Follow a hearing via server-sent events','Debate Arena',
              parameters=[{'name':'id','in':'query','required':True,'schema':arena_id}],
              media='text/event-stream',response=string(),description='Read SSE snapshot and patch messages. The stream stays open at awaiting_review. Review separately or cancel. Recover state with GET /api/arena/run using the same id.')
    operation('/api/arena/runs','get','arena_runs','List local hearings','Debate Arena')
    operation('/api/arena/run','get','arena_run','Read sealed sources, arguments and independent ballots','Debate Arena',
              parameters=[{'name':'id','in':'query','required':True,'schema':arena_id}])
    operation('/api/arena/start','post','arena_start','Freeze available evidence and start a hearing','Debate Arena',
              obj({'id':arena_id,'topic':string(360),'instrument':string(40),'language':arena_language,'topicLanguage':arena_language,
                   'materials':arr(obj({'book':{'enum':['news','wiki']},'id':string()},['book','id']),8),
                   'protocol':{'enum':[2,3],'default':2},'seats':{'type':'object','additionalProperties':seat,
                   'propertyNames':{'pattern':'^((pro|con)-(scout|challenger|planner|lead)|judge-[123])$'}}},
                  ['id','topic','seats']),writes=True,network=True,code='202',
              description='Use protocol 3 with at least one pro and one con seat, then review at awaiting_review. Protocol 2 requires all eight debaters and at least one judge. Choose model IDs from catalog. Set language for the whole hearing. topicLanguage requires language. Select materials by library book and node id.')
    operation('/api/arena/review','post','arena_review','Begin independent review of a hearing awaiting reviewers','Debate Arena',
              obj({'id':arena_id,'requestId':arena_id,'language':arena_language,'seats':{'type':'object','minProperties':1,'propertyNames':{'pattern':'^judge-[123]$'},'additionalProperties':seat}},
                  ['id','requestId','seats']),writes=True,network=True,code='202')
    operation('/api/arena/cancel','post','arena_cancel','Stop the hearing and cancel active turns','Debate Arena',
              obj({'id':arena_id},['id']),writes=True)
    operation('/api/arena/observe','post','arena_observe','Ask a read-only observer about a sealed hearing snapshot','Debate Arena',
              obj({'id':arena_id,'question':string(1200),'history':arr(obj({'role':string(12),'text':string(2400)}),6)},
                  ['id','question']),network=True)
    for action in ('catalog','library','packet','runs','run','events','start','review','cancel','observe'):
        operation_spec=next(iter(paths['/api/arena/'+action].values()))
        operation_spec['responses'].update({'403':{'description':'Same-origin local access required'},
                                           '503':{'description':'Host bridge or source database unavailable'}})
    paths['/api/arena/start']['post']['responses']['409']={'description':'A hearing is active or the ID was reused with a different configuration'}
    def param(name):return [{'name':name,'in':'path','required':True,'schema':string()}]
    operation('/api/agent/workflows','get','agent_workflows','Discover BDD scenarios and HTTP operations','System',
              response=obj({'version':string(),'openapi':string(),'instructions':string(),
                            'workflows':arr(obj({'id':string(),'given':string(),'when':arr(string()),'then':string()})),
                            'operations':{'type':'object','additionalProperties':obj({'method':string(),'path':string(),
                                **{k:{'type':'boolean'} for k in ('model','network','writes','destructive')}})}}),
              description='Ordered operation IDs for external agents. Resolve inputs and response types via /openapi.json. Flags describe possible effects, including optional actions.')
    operation('/api/status','get','get_status','Check server and database status','System',response=obj({'schema_version':string(),'db':ref('DatabaseStats'),'massive_configured':{'type':'boolean'}}))
    operation('/api/settings/massive-key','post','remember_massive_key','Store a Massive API key on this host','System',obj({'key':{'type':'string','minLength':1,'maxLength':512,'format':'password','writeOnly':True}},['key']),obj({'configured':{'type':'boolean'}}),description='Explicit opt-in: save the last key in a private host file (0600), outside SQLite and exports. Never returns the key. Reused across server restarts and ports on this host.',writes=True)
    operation('/api/settings/massive-key','delete','forget_massive_key','Remove the stored Massive API key','System',response=obj({'configured':{'type':'boolean'}}),description='Deletes only the remembered host file. MASSIVE_API_KEY environment configuration is unchanged.',writes=True)
    operation('/api/capabilities','get','get_capabilities','Discover supported features, source regions and limits','System')
    operation('/api/schema','get','get_data_schema','Read the canonical JSON Schema','System',description='Canonical Draft 2020-12 data schema. The static /schema/news-atlas.schema.json URL is equivalent.')
    operation('/api/search','post','search_news_stream','Search news providers and stream progress','News',ref('SearchRequest'),ref('StreamEvent'),description='NDJSON: one JSON event per line, not one JSON document. Updates cache. Source failures are events; HTTP 200 does not guarantee complete coverage. Use search_news_result for clients without streaming.',writes=True,network=True,media='application/x-ndjson')
    operation('/api/search/result','post','search_news_result','Search news providers and return one JSON response','News',ref('SearchRequest'),ref('SearchResult'),description='Same bounded acquisition as streaming search; waits for sources. Inspect partial and each source cache/error. May take up to the source request budget.',writes=True,network=True)
    operation('/api/cache/graph','post','read_cached_graph','Read cached news and identify coverage gaps','News',ref('SearchRequest'),ref('CacheResult'),description='No provider requests; force_refresh and massive_key are ignored. Coverage ranges use exclusive end dates; request end is inclusive.')
    # These are the stored observations before graph enrichment/classification.
    schemas['ArticleObservation']={**schemas['article'],'required':[
        'id','title','summary','url','published_at','source','symbols','language','fetched_at']}
    operation('/api/articles/{id}','get','get_article_observations','Read all provider observations for an article ID','News',response=obj({'articles':arr(ref('ArticleObservation'))}),parameters=param('id'))
    operation('/api/normalize','post','normalize_articles','Normalize, deduplicate and classify articles','Graph',ref('NormalizeRequest'),ref('NormalizeResult'),description='Pure transformation of supplied records. Does not fetch URLs or save to DB. Invalid title/URL/date records are listed in rejected; malformed request objects return 400.')
    operation('/api/graph/preview','post','preview_graph','Stream graph relation calculations','Graph',obj({'scope':{'enum':['view','collection'],'default':'view'},'ticker':string(20),'source_graphs':{'type':'object'},'relation_settings':ref('relation_settings'),'include_cross':{'type':'boolean','default':True},'stage':{'type':'string','enum':['strict','complete']}},['source_graphs']),{'type':'object'},description='NDJSON progress/partial/result/done. Legacy view scope permits 2400 unique IDs; collection scope permits 50000, independent of GPU rendering. Up to three source copies. pairs_checked counts date-window visits; pairs_computed and pairs_reused distinguish new scoring from persistent cache hits. include_cross=false skips cross-source work. Pair scores (including no match) persist separately; final edge selection covers the requested universe.',media='application/x-ndjson')
    operation('/api/graph/build','post','build_graph','Build a graph from supplied articles','Graph',obj({'ticker':string(20),'articles':arr(ref('article')),'source_graphs':{'type':'object','maxProperties':3,'additionalProperties':obj({'articles':arr(ref('GraphNode'))},['articles'])},'relation_settings':ref('relation_settings')}),ref('GraphPayload'),description='Provide articles OR source_graphs (google/yahoo/massive, all supplied articles). Rebuilds only supplied data, retains isolated and unknown-date nodes. Configurable rule switches, time windows, Jaccard thresholds, degree budgets and optional time half-life. No fetching or persistence; defaults preserve rules-v1.')
    operation('/api/graph/filter','post','filter_graph','Filter a graph by source, channel, date or edge thresholds','Graph',ref('FilterRequest'),ref('Graph'))
    operation('/api/graph/explore','post','explore_graph','Explore ranked or explicitly selected graph roots','Graph',ref('ExploreRequest'),ref('ExploreResult'),description='Searches only the submitted graph. No new relations are inferred. Scores are heuristic, not probability or causality.')
    operation('/api/timeline','post','aggregate_timeline','Group articles by UTC date and channel','Graph',ref('FilterRequest'),ref('TimelineResult'),description='Returns bucket article IDs, counts, source counts and unchanged filtered relations. No layout coordinates or causal inference.')
    operation('/api/channels','get','list_channels','List built-in and custom channels','Channels',response=ref('ChannelResult'))
    operation('/api/channels','post','save_channel','Create or update a custom channel','Channels',ref('ChannelInput'),obj({'channel':schemas['ChannelDefinitions']['items'],'channels':ref('ChannelDefinitions')}),description='Include a custom id to update. Built-ins are read-only. Up to 25 custom channels.',writes=True)
    operation('/api/channels/{id}','delete','delete_channel','Delete a custom channel','Channels',response=ref('ChannelResult'),parameters=param('id'),description='Only custom-* IDs. Existing snapshots retain frozen definitions.',writes=True)
    operation('/api/classify','post','classify_articles','Classify articles using current channel rules','Channels',ref('ClassifyRequest'),description='Pure classification; no fetching or persistence.')
    operation('/api/view/validate','post','validate_view','Validate and sanitize a view or snapshot','Snapshots',ref('SnapshotRequest'),ref('SnapshotRequest'),description='Uses the same validation as saving snapshots, without writing to DB. Useful before a future MCP write tool.')
    operation('/api/documents','get','read_document_collection','Browse document collections, nodes or an exact revision','Documents',
              response={'type':'object'},parameters=[{'in':'query','name':k,'required':False,'schema':string()} for k in ('collection','source','id','revision')],
              description='No parameters lists collections and source counts. collection returns current nodes, optionally filtered by source. Supply collection, source, id and revision to retrieve an exact historical record.')
    operation('/api/documents/import','post','import_document_collection','Preview or apply a JSONL document import','Documents',
              parameters=[{'in':'query','name':key,'required':True,'schema':schema} for key,schema in
                          [('collection',string(64)),('source',string(64)),('mode',{'enum':['preview','apply']})]],
              description='Send a UTF-8 JSONL file up to 32 MiB from an allowed same-origin client. Preview validates without writing. Apply imports the complete source batch and returns counts. Records require display titles but publication dates may be absent/null. Explicit content links accept an optional non-empty rationale of at most 2000 characters; importing does not infer relationships or semantic distances.',writes=True)
    upload=paths['/api/documents/import']['post']
    upload['description']+=' Stock binding is retired: instrument is rejected. Select the collection explicitly in LLM Wiki to include it in L1.'
    operation('/api/documents/bind','post','bind_document_source','Retired document binding endpoint','Documents',
              parameters=[{'in':'query','name':k,'required':True,'schema':string()} for k in ('collection','source','instrument')],
              description='Retired. Returns 410 without modifying bindings. Select documents explicitly in LLM Wiki instead.',writes=False,code='410',response=ref('Error'))
    paths['/api/documents/bind']['post']['deprecated']=True
    operation('/api/documents/prepare','post','prepare_document_pdf','Extract PDF sections and original passages','Documents',
              parameters=[{'in':'query','name':k,'required':True,'schema':string()} for k in ('collection','filename')],
              description='Upload one PDF up to 32 MiB. Saves a content-addressed original and returns editable records, page locations and extraction warnings. Does not publish graph nodes or run a model.',writes=True)
    paths['/api/documents/prepare']['post']['requestBody']={'required':True,'content':{'application/pdf':{'schema':{'type':'string','format':'binary'}}}}
    operation('/api/documents/original','get','read_original_pdf','Download a stored PDF by content hash','Documents',
              parameters=[{'in':'query','name':k,'required':True,'schema':string()} for k in ('collection','sha256')],
              description='Returns an immutable PDF from the requested collection. Browser page anchors select the original page.')
    paths['/api/documents/original']['get']['responses']['200']['content']={'application/pdf':{'schema':{'type':'string','format':'binary'}}}
    operation('/api/documents/models','get','document_semantic_models','List models for document segmentation','Documents',description='Uses the signed-in local Chat bridge model catalog.')
    operation('/api/documents/segment','post','segment_document_passages','Group passages within one section using a model','Documents',
              request=obj({'job_id':string(),'model':string(100),'records':{**arr({'type':'object'},100),'minItems':1}},['records']),
              description='Model call for up to 100 consecutive passages / 50000 characters. Validates complete ordered coverage and retains exact source text and spans. Returns proposed titles, topics and stock tags. Does not publish graph nodes.',writes=True)
    operation('/api/documents/cancel','post','cancel_document_segmentation','Cancel a document segmentation call','Documents',
              request=obj({'job_id':string()},['job_id']),writes=True)
    operation('/api/documents/jobs','get','list_document_jobs','List document jobs or retrieve a checkpoint','Documents',
              parameters=[{'name':k,'in':'query','schema':string()} for k in ('id','since')],description='Lists compact job summaries, or returns the complete checkpoint draft for one id. Originals and partial semantic progress survive view switches and restarts.')
    operation('/api/documents/jobs','post','start_document_job','Start or resume background document processing','Documents',
              request={'oneOf':[obj({'job_id':string()},['job_id']),
                                obj({'collection':string(64),'source':string(64),'records':{**arr({'type':'object'},10000),'minItems':1},
                                     'model':string(100),'warnings':arr({})},['collection','source','records'])]},
              writes=True,code='202',description='Submit records, collection, source and optional model. Uses the signed-in default model when omitted. Resume an interrupted/failed/cancelled job with job_id. Does not publish the graph.')
    for action in ('cancel','archive'):
        operation('/api/documents/job-'+action,'post','document_job_'+action,action.capitalize()+' a background document job','Documents',
                  request=obj({'id':string()},['id']),writes=True,code='202')
    project_id={'type':'string','pattern':'^[A-F0-9]{20}$'}
    project_fields={'project':project_id,'folder_grant':string(48),'name':string(100),'model':string(100),'reasoning_effort':string(),
                    'news_sources':{'type':'array','items':string(100),'maxItems':20},'path':string(4096),
                    'workers':{'oneOf':[{'const':'auto'},{'type':'integer','minimum':1,'maximum':10}],'default':5},'cross_document':{'type':'boolean'},'candidate_limit':{'type':'integer','minimum':0,'maximum':12,'default':6},'colors':{'type':'object','additionalProperties':{'type':'string','pattern':'^#[0-9a-fA-F]{6}$'}},
                    'query':string(2000),'scope_mode':{'enum':['project','window'],'default':'project'},
                    'include_background':{'type':'boolean','default':False},'retry_empty':{'type':'boolean','default':False,'description':'Explicitly rebuild a source-only L1 that produced no viewpoints; prior snapshot remains retained.'},
                    'lookback_days':{'type':'integer','minimum':1,'maximum':3660},
                    'news_l1':{'type':'array','maxItems':20,'items':obj({'instrument':string(100),'version':{'type':'integer','minimum':1}},['instrument','version'])},
                    'excluded_files':{'type':'array','maxItems':1000,'items':string(4096)},
                    'term':string(120),'expected_revision':string(100),'label':string(120),'merge_into':string(120)}
    for action,keys in [('catalog',[]),('status',['project']),('graph',['project']),('documents',['project']),('progress',['project']),('folders',['path']),('semantic',['project','draft','generation','after']),
                        ('research',['project','kind','id']),('article',['project','id']),('original',['project','hash','name'])]:
        parameters=[{'name':k,'in':'query','required':k not in ('name','id','draft','generation','after','path') or action=='article',
                     'schema':project_id if k=='project' else {'enum':['runs','run','job']} if k=='kind' else string()} for k in keys]
        grouped('/api/projects/'+action,'get','read_project_'+action,'Projects',parameters=parameters)
    paths['/api/projects/original']['get']['responses']['200']['content']={media:{'schema':{'type':'string','format':'binary'}} for media in ('application/pdf','text/plain')}
    operation('/api/projects/create','post','create_project','Create a research project','Projects',writes=True,
              request=obj({'name':string(100),'mode':{'enum':['host','linked','upload'],'default':'linked'},'folder':string(4096),'folder_grant':string(48),'news_sources':project_fields['news_sources'],
                           'request_id':{'type':'string','pattern':'^[A-Za-z0-9_-]{8,100}$'}},['name']),
              description='Supply matching Origin and Host. The UI creates host Projects using a grant from choose-folder. A duplicate host folder is rejected; open the existing Project. linked/upload remain legacy API modes. request_id deduplicates retries, including upload-mode creation. No AI.')
    for action,required,optional in [('configure',['project'],['name','news_sources','news_l1','excluded_files','colors']),('taxonomy',['project','term','expected_revision'],['label','merge_into']),('choose-folder',['path'],[]),('reconnect',['project','folder_grant'],[]),('wiki-start',['project','model'],['reasoning_effort','news_sources','retry_empty']),('wiki-cancel',['project'],[]),('scan',['project'],[]),
                                    ('remove',['project','path'],[]),('update',['project','model'],['workers','cross_document','candidate_limit']),
                                    ('cancel',['project'],[]),('research-preview',['project','query'],['scope_mode','include_background','lookback_days']),
                                    ('research',['project','query','model'],['scope_mode','include_background','lookback_days','reasoning_effort']),
                                    ('research-cancel',['project'],[])]:
        grouped('/api/projects/'+action,'post','write_project_'+action.replace('-','_'),'Projects',
                  request=obj({k:project_fields[k] for k in required+optional},required),writes=action!='research-preview',
                  network=action in ('update','wiki-start','research'))
    operation('/api/projects/upload','post','upload_project_file','Upload an original project file','Projects',writes=True,
              parameters=[{'name':k,'in':'query','required':True,'schema':project_fields[k]} for k in ('project','path')],
              description='Matching Origin and Host required. One raw file, 1 byte to 64 MiB, relative path only, upload-mode Projects only. Copies and counts changes; does not start AI.')
    paths['/api/projects/upload']['post']['requestBody']={'required':True,'content':{'application/octet-stream':{'schema':{'type':'string','format':'binary'}}}}
    for path,methods in paths.items():
        if path.startswith('/api/projects/'):
            for op in methods.values():
                op['responses'].update({'403':{'description':'Local origin is not allowed'},'503':{'description':'Storage or service unavailable'}})
                op['responses'].pop('404',None)
                op['responses'].pop('415',None)
    operation('/api/tasks','get','background_tasks','Check background tasks across databases','Documents',description='Active Wiki/research work, Project jobs and document jobs needing attention. News graph tasks are local to the open browser; Arena uses /api/arena/runs.')
    operation('/api/wiki/workspace','post','resolve_research_workspace','Resolve a document-only or mixed Wiki','Wiki',
              request=obj({'stock':{'type':['string','null']},'collection':string()},['collection']),writes=True,
              description='Resolves immutable stock + collection inputs to a stable research Wiki. No model call or source database merge. Blank stock creates a document-only Wiki. Stock-only Wikis keep existing paths.')
    upload['requestBody']={'required':True,'content':{'application/x-ndjson':{'schema':{'type':'string'}}}}
    upload['responses'].update({str(code):{'description':message} for code,message in
                               [(403,'Origin is not allowed'),(413,'Upload exceeds 32 MiB'),(415,'Expected application/x-ndjson'),(503,'Storage unavailable')]})
    operation('/api/snapshots','get','list_snapshots','List the 50 most recent graph snapshots','Snapshots',response=obj({'snapshots':arr(ref('SnapshotSummary'),50)}))
    operation('/api/snapshots','post','save_snapshot','Save a graph snapshot and view settings','Snapshots',ref('SnapshotRequest'),obj({'id':string(),'name':string(),'created_at':{'type':'string','format':'date-time'},'db':ref('DatabaseStats')}),description='Creates a new snapshot; never marks acquisition coverage complete. Freezes channel and root-selection state.',writes=True,code='201')
    operation('/api/snapshots/{id}','get','get_snapshot','Restore articles, relations and settings from a snapshot','Snapshots',response=ref('Snapshot'),parameters=param('id'))
    operation('/api/prices/lens','post','price_lens','Forward trading-day average returns','Prices',obj({'ticker':string(15),'graph_ticker':string(15),'articles':arr(obj({'id':string(100),'published_at':{'type':['string','null'],'format':'date-time'},'published_precision':{'enum':['date']}},['id']),100000),'massive_key':{'type':'string','format':'password','writeOnly':True,'maxLength':512}},['ticker','articles']),description='Explicit Massive ticker only. First complete US trading session close is baseline; mean of following 1/3/5/7 closes relative to baseline. Split-adjusted, excludes dividends and current ET day. Six-hour cache; missing complete horizons are null.',writes=True,network=True)
    schemas['Workspace']=obj({'news':obj({'draft':{'type':'object'},'snapshot':ref('SnapshotRequest'),'camera':{'type':'object'}}),'wiki':obj({'instrument':string(40),'controls':{'type':'object'},'root_selection':{'type':['object','null']},'root':{'type':['string','null']},'selected':{'type':['string','null']},'camera':{'type':'object'}})})
    operation('/api/workspace','get','read_workspace','Restore the news and Wiki workspaces','Workspace',response=ref('Workspace'),description='Trusted same-origin host state. Restores UI only; never starts model inference or provider acquisition.')
    operation('/api/workspace','post','save_workspace','Save the news or Wiki workspace','Workspace',obj({'section':{'enum':['news','wiki']},'value':{'type':'object'}},['section','value']),obj({'saved':{'const':True}}),description='Same-origin/local-peer guard. Whitelisted settings and sanitized snapshots only, no credentials. Section updates preserve the other runtime. Stored in data/private/workspace.sqlite3.',writes=True)
    schemas['ChatRuntime']=obj({'revision':{'type':'integer'},'dataset':{'type':['integer','string']},'surface':{'enum':['news','wiki','project']},'instrument':string(40),'version':{'type':'integer'},'date_range':{'type':['object','null']},'selected_node':{'type':['object','null']},'view_mode':{'enum':['network','timeline']},'root_ids':arr(string()),'scope_ids':arr(string()),'selected_article':{'type':['string','null']},'controls':arr({'type':'object'})},['revision'])
    schemas['ChatEvent']=obj({'type':{'enum':['conversation','status','message','heartbeat','done','error']},'message':string(),'text':string(),'cancelled':{'type':'boolean'}},['type'])
    schemas['ChatSync']=obj({'context':ref('ChatRuntime'),'graph':obj({'articles':arr({'type':'object'}),'nodes':arr({'type':'object'}),'histories':{'type':'object'},'edges':arr({'type':'object'})},['articles','edges']),'ack':obj({'id':string(),'error':string()},['id'])},['context'])
    for name,method,request,response,media in [
        ('status','get',None,obj({'ready':{'type':'boolean'}}),'application/json'),
        ('models','get',None,{'type':'object'},'application/json'),
        ('session','post',obj({'surface':{'enum':['news','wiki','project']},'project':project_id,'owner':string()}),
         obj({'token':string(),'owner':string()},['token']),'application/json'),
        ('history','post',obj({}),obj({'conversations':arr({'type':'object'})}),'application/json'),
        ('conversation','post',obj({'action':{'enum':['open','delete']},'id':string()},['action','id']),
         obj({'conversation':{'type':'object'},'deleted':string()}),'application/json'),
        ('sync','post',ref('ChatSync'),obj({'commands':arr({'type':'object'})}),'application/json'),
        ('turn','post',obj({'model':string(100),'message':{**string(24000),'minLength':1}},['message']),ref('ChatEvent'),'application/x-ndjson'),
        ('cancel','post',obj({}),obj({'ok':{'type':'boolean'}}),'application/json'),
        ('reset','post',obj({}),obj({'ok':{'type':'boolean'}}),'application/json')]:
        grouped('/api/chat/'+name,method,'chat_'+name,'Chat',request,response,writes=method=='post' and name!='history',network=name=='turn',media=media)
        op=paths['/api/chat/'+name][method]
        for status,label in [('401','Expired session'),('403','Not a local same-origin request'),('409','Busy or missing context'),('413','Context too large'),('503','Host chat bridge unavailable')]:op['responses'][status]={'description':label,'content':{'application/json':{'schema':ref('Error')}}}
        if name not in ('session','status','models'):op['security']=[{'ChatSession':[]}]
        if method=='post':op['parameters']=[{'name':'Origin','in':'header','required':True,'schema':{'type':'string','enum':loopback_origins(port)}}]
    for name,method in [('status','get'),('models','get'),('graph','get'),('jobs','get'),('article','get'),('node','get'),('markdown','get'),('range-counts','post'),('plan','post'),('apply','post'),('jobs','post'),('configure','post'),('cancel','post'),('stop','post'),('resume','post')]:
        grouped('/api/wiki/'+name,method,'wiki_'+method+'_'+name,'Wiki',request={'type':'object'} if method=='post' else None,writes=method=='post' and name!='range-counts',network=method=='post' and name in ('jobs','resume','apply'),code='202' if method=='post' and name=='jobs' else '200')
        op=paths['/api/wiki/'+name][method]
        if method=='get' and name not in ('status','models'):
            op['parameters']=[{'name':'instrument','in':'query','required':True,'schema':string()}]
            if name in ('graph','markdown','node'):op['parameters'].append({'name':'version','in':'query','schema':{'type':'integer','minimum':0}})
            if name=='markdown':op['parameters'].append({'name':'lang','in':'query','schema':{'enum':['en','zh-Hant']}})
            if name=='graph':
                op['parameters'].append({'name':'as_of','in':'query','schema':{'type':'string','format':'date-time'}})
                op['parameters'].extend({'name':key,'in':'query','schema':{'type':'string','format':'date'}} for key in ('start','end'))
            if name in ('article','node'):op['parameters'].append({'name':'id','in':'query','required':True,'schema':string()})
        if name=='node':op['parameters'].append({'name':'price_horizon','in':'query','schema':{'type':'integer','enum':[1,3,5,7]}})
        if method=='post':op['parameters']=[{'name':'Origin','in':'header','required':True,'schema':string()}]
        op['responses']['403']={'description':'Origin or peer not authorized'}
        op['responses']['503']={'description':'Wiki or model bridge unavailable'}
    graph_params={'instrument':string(40),'version':{'type':'integer','minimum':0},
                  'collection':{'enum':['nodes','edges']},'id':string(),'offset':{'type':'integer','minimum':0},
                  'limit':{'type':'integer','minimum':1,'maximum':100}}
    operation('/api/context/graph','get','read_versioned_graph','Page through versioned L1 nodes, evidence and revisions','Research context',
              parameters=[{'in':'query','name':k,'required':k=='instrument','schema':v} for k,v in graph_params.items()],
              description='Pin the returned version and follow next_offset until null for each collection. id selects a node or incident edges in either direction. Retains historical revisions.')
    maintenance={'instrument':string(40),'model':string(100),'news_db':{'type':'boolean'},
                 'scope':{'enum':['global','loaded','focus']},'operation':{'enum':['update','review']},
                 'date_range':obj({'start':date,'end':date},['start','end']),
                 'include_vix':{'type':'boolean','default':False,'description':'Consider dated VIX news from the same stock archive during L1 extraction.'},'reasoning_effort':string(),'workers':{'type':'integer','enum':[1,3,5,10],'default':1,'description':'Concurrent tree workers for Graph root incremental update; a concurrency cap, not a guaranteed speed multiplier.'},'continuous':{'type':'boolean'}}
    member=obj({'id':string(100),'provider':provider},['id','provider'])
    tree=obj({'root_id':string(150),'title':string(1000),'articles':{**arr(member,150),'minItems':1}},['root_id','articles'])
    maintenance.update(articles=arr({'type':'object'}),strategy={'enum':['lexical','chronological','root','fusion']},
        languages={**arr({'enum':['zh-Hant','en']},2),'minItems':1,'uniqueItems':True},
        evidence_size={'type':'integer','minimum':1,'maximum':20},coverage_level={'enum':['low','medium','high']},
        graph_settings=obj({'relation_settings':ref('relation_settings'),'exploration':ref('exploration')}),
        graph_universe=obj({'ticker':string(),'separate':{'type':'boolean'},
                            'articles':{**arr(member,50000),'minItems':1}},['ticker','articles']),
        graph_selection=obj({'ticker':string(),'trees':{**arr(tree,10),'minItems':1}},['ticker','trees']),
        graph_edges=arr({'type':'object'},30000),price_horizon={'enum':[1,3,5,7]})
    for action,fields,required in [
        ('range-counts',maintenance,['instrument']),
        ('configure',{'instrument':string(40),'enabled':{'type':'boolean'},'model':string(100),'reasoning_effort':string()},['instrument','enabled']),
        ('cancel',{'instrument':string(40),'job_id':string()},['instrument','job_id']),
        ('resume',{'instrument':string(40)},['instrument'])]:
        paths['/api/wiki/'+action]['post']['requestBody']['content']['application/json']['schema']=obj(fields,required)
    for action in ('plan','apply'):
        payload=paths['/api/wiki/'+action]['post']['requestBody']['content']['application/json']
        payload['schema']=obj(maintenance,['instrument','model'])
        payload['example']={'instrument':'NASDAQ:GOOGL','model':'gpt-6.1-sol','scope':'global','news_db':True,'operation':'update'}
    paths['/api/wiki/jobs']['post']['requestBody']['content']['application/json']['schema']=obj(
        {'plan_id':string(),'continuous':{'type':'boolean'},'classify_missing':{'type':'boolean'}},['plan_id'])
    stop=paths['/api/wiki/stop']['post']
    stop['requestBody']['content']['application/json']['schema']=obj({'instrument':string(40)},['instrument'])
    prefix='/api/wiki/research/'
    operation(prefix+'compare','post','compare_saved_viewpoints','Compare two exact L1/L2 viewpoints','L2 research',
              request=obj({'instrument':string(),'refs':{'type':'array','items':string(),'minItems':2,'maxItems':2,'uniqueItems':True},
                           'model':string(),'reasoning_effort':string()},['instrument','refs','model']),
              writes=True,network=True,code='202',description='Explicit model review. Reuses matching work. Poll research/job, then read comparison using payload.comparison_id. Originals are retained.')
    paths[prefix+'compare']['post']['responses']['200']=paths[prefix+'compare']['post']['responses']['202']
    for name in ('comparison-candidates','comparisons','comparison'):
        params=[{'name':'instrument','in':'query','required':True,'schema':string()}]
        if name=='comparison':params.append({'name':'id','in':'query','required':True,'schema':string()})
        else:params.append({'name':'offset','in':'query','schema':{'type':'integer','minimum':0}})
        if name=='comparison-candidates':params.append({'name':'q','in':'query','schema':string()})
        grouped(prefix+name,'get','read_'+name.replace('-','_'),'L2 research',parameters=params)
    for name in ('availability','job','runs','run','lenses','taxonomy'):
        keys=['instrument','id'] if name in ('job','run') else ['instrument']
        grouped(prefix+name,'get','read_research_'+name,'L2 research',
                  parameters=[{'name':key,'in':'query','required':True,'schema':string()} for key in keys])
    fields={'query':string(2000),'model':string(100),'lookback_days':{'type':'integer','minimum':1,'maximum':3660},
            'reasoning_effort':string(),'mode':{'enum':['live','pinned']},'terms':arr({'type':'object'}),
            'status':{'enum':['active','corrected','retracted']},'reason':string(500),'text':string(120),
            'facet':{'enum':['topic','driver','analysis_dimension']}}
    for name,required,optional in [
            ('query',['query'],['model','reasoning_effort','lookback_days']),
            ('refresh',['lens_id','expected_revision'],[]),('save',['run_id','mode'],[]),
            ('source-status',['revision_id','status','reason'],[]),
            ('candidate',['text','facet'],[]),('taxonomy',['expected_revision','terms'],[])]:
        keys=['instrument',*required]
        grouped(prefix+name,'post','write_research_'+name,'L2 research',
                  request=obj({k:fields.get(k,string()) for k in keys+optional},keys),
                  writes=True,network=name in ('query','refresh'))
        if name in ('query','refresh'):
            responses=paths[prefix+name]['post']['responses']
            responses['202']={'description':'Queued. Poll research/job with instrument and id.',
                              'content':{'application/json':{'schema':obj({'job_id':string(),'status':{'const':'queued'},
                                                                          'lens':{'type':'object'}},['job_id','status'])}}}
    for path,methods in paths.items():
        if 'post' not in methods or not path.startswith(('/api/documents/','/api/projects/','/api/wiki/','/api/arena/','/api/workspace')):
            continue
        op=methods['post']
        if not any(p['name']=='Origin' for p in op.get('parameters',[])):
            op.setdefault('parameters',[]).append({'name':'Origin','in':'header','required':True,'schema':string(),
                'description':'Set to the allowed server origin, including the port, with no trailing slash.'})
        op['responses'].setdefault('403',{'description':'Origin or peer not authorized'})
    for action,keys in [('graph',{'sync':{'enum':['1']},'since':string()}),
                        ('jobs',{'view':{'enum':['compact']},'config_token':string()}),
                        ('node',{'live':{'enum':['1','0']}})]:
        paths['/api/wiki/'+action]['get']['parameters'].extend(
            {'name':key,'in':'query','schema':schema} for key,schema in keys.items())
    workflow_responses(paths)
    annotate(paths)
    return {'openapi':'3.1.0',
            'tags':[{'name':tag, **({'description':TAG_HELP[tag]} if tag in TAG_HELP else {})}
                    for tag in dict.fromkeys(op['tags'][0] for methods in paths.values() for op in methods.values())],
            'externalDocs':{'url':TEXT_PATH,'description':'Plain-text API reference for agents'},
            'info':{'title':'StockNexus-Wiki API','version':'1.2.0','description':'Discover scenarios and effect flags with GET /api/agent/workflows. Begin cached research with GET /api/context/catalog for news counts, L1 version and L2 run counts. POST /api/cache/graph with instrument, sources and inclusive dates; inspect coverage per source. For gaps POST the same request to /api/search, consume NDJSON status/heartbeat/source/done, then check coverage again. To maintain L1 choose a model from /api/wiki/models, plan with news_db and global scope, start with plan_id, poll /api/wiki/jobs. For L2 check research/availability, submit research/query, poll research/job, read research/run using payload.run_id. Browse /api/context/graph for all published L1 revisions and relations. Local Chat has a session-scoped stdio MCP bridge for runtime context and acknowledged UI controls.'},'servers':[{'url':'/'}],'paths':paths,'components':{'schemas':schemas,'securitySchemes':{'ChatSession':{'type':'http','scheme':'bearer','description':'Ephemeral browser session token from /api/chat/session; never a model login credential.'}}}}
