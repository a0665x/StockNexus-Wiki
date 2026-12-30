const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
class Element {
  constructor() { this.value=''; this.children=[]; this.handlers={}; this.style={}; this.className=''; this.disabled=false; this.classList={add(){},remove(){},toggle(){},contains(){return false}}; }
  reportValidity(){return true}
  closest(selector){return selector==='label'?this:null}
  setAttribute(name,value){this[name]=value}
  append(...e){this.children.push(...e)} replaceChildren(...e){this.children=e}
  addEventListener(name,cb){this.handlers[name]=cb} getBoundingClientRect(){return {width:900,height:600,left:0,top:0}} click(){}
}
const elements = new Map();
const get = id => {if(!elements.has(id))elements.set(id,new Element());return elements.get(id)};
get('wikiPanel').hidden=true;
get('query').value='TSLA';get('ticker').value='NASDAQ:TSLA';get('start').value='2026-01-01';get('end').value='2026-01-07';
let data={nodes:[],links:[]},onNodeClick,paused=false,graphWrites=0;
const graph=new Proxy(function(){},{get(t,k){
  if(k==='onNodeClick')return callback=>{onNodeClick=callback;return graph};
  if(k==='graphData')return x=>{if(x){data=x;graphWrites++;return graph}return data};
  if(k==='pauseAnimation')return ()=>{paused=true;return graph};
  if(k==='resumeAnimation')return ()=>{paused=false;return graph};
  if(k==='d3Force')return ()=>({strength(){return this},distance(){return this}});
  return ()=>graph;
},apply(){return graph}});
const article={id:'one',title:'Tesla launches product',source:{provider:'massive',publisher:'Publisher'},symbols:['TSLA'],url:'https://example.com/a',published_at:'2026-01-01T00:00:00Z',summary:''};
let finish;const wait=new Promise(resolve=>finish=resolve);let reads=0;
const document={getElementById:get,createElement:()=>new Element(),createElementNS:()=>new Element(),querySelectorAll:()=>[{value:'massive'},{value:'google'}],body:new Element()};
const context={document,ForceGraph3D:()=>()=>graph,ResizeObserver:class{observe(){}},console,Date,URL,Blob,TextDecoder,TextEncoder,Uint8Array,AbortController,setTimeout:(fn,ms)=>ms===80?setTimeout(fn,0):0,clearTimeout(){},setInterval:()=>0,clearInterval(){},fetch:async()=>({ok:true,body:{getReader:()=>({read:async()=>{reads++;if(reads===1)return {value:new TextEncoder().encode(JSON.stringify({type:'source',source:'massive',completed:1,total:2,articles:[article],error:null})+'\n'),done:false};await wait;return {value:new TextEncoder().encode(JSON.stringify({type:'done'})+'\n'),done:reads>2}},cancel(){}})}})};
context.addEventListener=()=>{};context.document.addEventListener=()=>{};context.AtlasWorkspace={ready:new Promise(()=>{}),save(){}};
// These VMs render without a browser layout engine.
Element.prototype.ownerDocument=context.document;
Element.prototype.getClientRects=()=>[];
Element.prototype.querySelector=()=>new Element();
context.document.querySelector=()=>new Element();
// The market picker itself runs in browser_stock_market.py. This VM tests streaming.
context.AtlasMarkets={name:()=>'',market:()=> 'US',initNews:()=>({
  current:()=>get('ticker').value,sync:()=>get('ticker').value,restore(){}
})};
vm.createContext(context);vm.runInContext(fs.readFileSync('dist/i18n.js','utf8'),context);vm.runInContext(fs.readFileSync('dist/explorer-ui.js','utf8'),context);vm.runInContext(fs.readFileSync('dist/graph-view.js','utf8'),context);vm.runInContext(fs.readFileSync('dist/timeline.js','utf8'),context);vm.runInContext(fs.readFileSync('dist/glow.js','utf8'),context);vm.runInContext(fs.readFileSync('dist/date-range.js','utf8'),context);vm.runInContext(fs.readFileSync('dist/interaction.js','utf8'),context);vm.runInContext(fs.readFileSync('dist/time-lens.js','utf8'),context);vm.runInContext(fs.readFileSync('dist/app.js','utf8'),context);
(async()=>{
  get('start').value='2026-01-01';get('end').value='2026-01-07';
  vm.runInContext("exportMeta={ticker:'NVDA',instrument:'NASDAQ:NVDA'}",context);
  const pending=get('form').handlers.submit({preventDefault(){}});
  assert.equal(context.AtlasRuntime.activity().search_ticker||context.AtlasRuntime.activity().ticker,'TSLA','running search belongs to its submitted stock, not the retained NVDA graph');
  get('ticker').value='NASDAQ:SNXX';
  assert.equal(context.AtlasRuntime.activity().search_ticker,'TSLA','editing the next draft does not rename an active search');
  get('ticker').value='NASDAQ:TSLA';
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(data.nodes.length,1,'Massive results must render before the slower Google source finishes');
  let attempts=0;
  context.fetch=async()=>{attempts++;return {ok:false,json:async()=>({error:'Snapshot fixture failure'})};};
  finish();await pending;
  assert.equal(attempts,1,'Completed search automatically saves once');
  assert(get('autoSnapshot').checked && get('saveDB').disabled);
  assert.equal(vm.runInContext('sourceStates.massive.new',context),1,'Failed write retains new count');
  get('autoSnapshot').checked=false;get('autoSnapshot').onchange();

  assert.equal(get('saveDB').disabled,false,'Completed results can be saved');
  assert.equal(get('progress').value,1);
  assert.equal(get('composition').children.length,1,'Source composition bar contains newly fetched data');
  assert.equal(get('composition').children[0].className,'segment new');
  data.nodes[0].x=57;data.nodes[0].y=18;data.nodes[0].z=-5;
  get('view-massive').checked=false;get('view-massive').handlers.change();
  assert.equal(data.nodes.length,0,'Unchecking source immediately removes its nodes');
  assert.equal(get('saveDB').disabled,true,'Empty graph cannot be saved');
  get('view-massive').checked=true;get('view-massive').handlers.change();
  assert.equal(data.nodes.length,1);
  assert.equal(data.nodes[0].id,'one','Default is mixed source graph');
  assert.equal(data.nodes[0].x,57,'Source toggle retains prior coordinates');
  get('separateSources').checked=true;get('separateSources').handlers.change();
  assert.equal(data.nodes[0].id,'massive::one');
  get('separateSources').checked=false;get('separateSources').handlers.change();
  assert.equal(data.nodes[0].id,'one','Merged view restores canonical IDs');
  get('modeTimeline').onclick();
  assert.equal(get('timeline').hidden,false);assert.equal(get('graph').hidden,true);
  assert.equal(get('timeline').children.length,1,'Timeline SVG sheet rendered');
  get('timelineCutoff').value=0;get('timelineCutoff').oninput();
  assert.equal(get('cutoffLabel').textContent,'2026-01-01 UTC');
  get('modeNetwork').onclick();
  assert.equal(get('graph').hidden,false);assert.equal(data.nodes[0].x,57,'Timeline switching preserves network coordinates');
  let savedBody;
  context.fetch=async(url,options)=>{
    if(options?.method==='POST'){savedBody=JSON.parse(options.body);return {ok:true,json:async()=>({id:'saved',name:'TSLA',db:{articles:1,snapshots:1}})}}
    return {ok:true,json:async()=>({snapshots:[]})};
  };
  // A source can have persisted search results while excluded from this snapshot.
  vm.runInContext("sourceStates.yahoo={done:true,total:2,cached:1,new:1,phase:'完成'}",context);
  get('view-yahoo').checked=false;get('view-yahoo').handlers.change();
  await get('saveDB').onclick();
  assert(!savedBody.source_graphs.yahoo);
  assert.equal(vm.runInContext('sourceStates.yahoo.cached',context),2);
  assert.equal(vm.runInContext('sourceStates.yahoo.phase',context),'完成');
  assert.deepEqual(get('composition').children.map(el=>el.className),['segment cached','segment cached']);
  assert.equal(vm.runInContext('sourceStates.massive.new',context),0);
  assert.equal(vm.runInContext('sourceStates.massive.cached',context),1);
  assert.equal(savedBody.source_graphs.massive.articles.length,1);
  assert.equal(savedBody.view.separate,false);
  assert.equal(savedBody.source_graphs.massive.articles[0].id,'one');
  assert(!('massive_key' in savedBody.search));
  assert(get('saveStatus').textContent.startsWith('已儲存'));
  vm.runInContext("clearFocus();setHovered(articles[0]);if(focusRoot()!==null)throw Error('Hover must not confirm root');if(!candidateTrace.nodes.has(articles[0].id))throw Error('Missing candidate preview');if(nodeColor(articles[0])!==colors[articles[0].source.provider])throw Error('Preview dimmed global nodes');if(glowState().config.brightness>=glowConfig.brightness)throw Error('Preview must be subtler than confirmed glow');if(savedPayload().view.focus.root_ids.length)throw Error('Preview must not be saved as a root');showArticle(articles[0]);setHovered({...articles[0],id:'another'});if(focusRoot()!==articles[0].id)throw Error('Confirmed root replaced');clearFocus();setHovered(articles[0]);if(focusRoot()!==null)throw Error('Hover after clear must not reenter');showArticle(articles[0]);if(focusRoot()!==articles[0].id)throw Error('Click must confirm');clearFocus();",context);
  get('query').value='my unfinished query';get('ticker').value='NVDA';get('start').value='2026-01-02';get('end').value='2026-01-06';
  context.fetch=async()=>({ok:true,json:async()=>({...savedBody,view:{...savedBody.view,positions:savedBody.view.positions||[]},id:'saved',name:'Older TSLA',search:{query:'TSLA',ticker:'TSLA',start:'2026-01-01',end:'2026-01-07'}})});
  await vm.runInContext("restoreSnapshot('saved')",context);
  assert.equal(get('query').value,'my unfinished query','Snapshot must not overwrite editable query');assert.equal(get('ticker').value,'NVDA');assert.equal(get('start').value,'2026-01-02');assert.equal(get('end').value,'2026-01-06');
  context.fetch=()=>{throw Error('Runtime search must never call a server, including an old server returning 404')};
  get('rootQuery').value='Tesla';get('rootLimit').value='3';const runtimeNodes=data.nodes;
  await get('rootSearchSubmit').onclick({preventDefault(){}});
  assert.equal(vm.runInContext('keywordLocked && focusRoot()==="one"',context),true);
  assert(get('rootSearchStatus').textContent.includes('命中'));assert.equal(get('rootSearchSpinner').hidden,true);
  assert.equal(data.nodes,runtimeNodes,'Search must preserve live node objects');
  assert.equal(data.nodes[0].x,57,'Search must preserve positions');
  vm.runInContext("setHovered({...articles[0],id:'another'});if(focusRoot()!=='one')throw Error('Keyword roots changed');",context);
  assert.equal(vm.runInContext('savedPayload().view.focus.mode',context),'keyword');
  get('rootQuery').value='robot';await get('rootSearch').handlers.keydown({key:'Enter',preventDefault(){}});
  assert.equal(data.nodes,runtimeNodes);assert.equal(vm.runInContext('focusRoot()',context),'one','No matches retain prior focus');
  assert(get('rootSearchStatus').textContent.includes('保留'));
  get('modeTimeline').onclick();const timelineNodes=data.nodes;
  await get('rootSearchSubmit').onclick({preventDefault(){}});
  assert.equal(vm.runInContext('viewMode',context),'timeline');assert.equal(data.nodes,timelineNodes);
  const rank=context.AtlasView.rankRoots;context.AtlasView.rankRoots=()=>{throw Error('ranking test error')};
  get('rootQuery').value='Tesla';const failed=get('rootSearchSubmit').onclick({preventDefault(){}});
  assert.equal(get('rootSearchSpinner').hidden,false);assert.equal(get('rootSearchSubmit').disabled,true);await failed;
  assert(get('rootSearchStatus').textContent.includes('ranking test error'));assert.equal(get('rootSearchSubmit').disabled,false);assert.equal(get('rootSearchSpinner').hidden,true);context.AtlasView.rankRoots=rank;
  get('rootQuery').value='Tesla';vm.runInContext('glowConfig.enabled=false',context);await get('rootSearchSubmit').onclick({preventDefault(){}});assert(get('rootSearchStatus').textContent.includes('光暈已關閉'));vm.runInContext('glowConfig.enabled=true',context);
  get('rootLimit').value='11';await get('rootSearchSubmit').onclick({preventDefault(){}});assert(get('rootSearchStatus').textContent.includes('1–10'));get('rootLimit').value='3';
  get('rootQuery').value='';await get('rootSearchSubmit').onclick({preventDefault(){}});assert(get('rootSearchStatus').textContent.includes('請輸入'));
  get('modeNetwork').onclick();vm.runInContext('clearFocus()',context);
  assert.equal(vm.runInContext('focusRoot()',context),null);
  const beforeTime=data.nodes;
  get('timeSizeEnabled').checked=true;get('timeFocusSlider').value=0;get('timeSizeEnabled').onchange();
  assert.equal(vm.runInContext('AtlasTimeline.timeScale(articles[0],timeFocus,timelineBounds)',context),2,'Focus day doubles radius');
  get('timeFocusSlider').value=6;get('timeFocusSlider').oninput();
  assert(vm.runInContext('AtlasTimeline.timeScale(articles[0],timeFocus,timelineBounds)',context)<1.1);
  assert.equal(data.nodes,beforeTime,'Date lens never replaces graph objects');assert.equal(data.nodes[0].x,57);
  get('timeSizeEnabled').checked=false;get('timeSizeEnabled').onchange();assert.equal(vm.runInContext('AtlasTimeline.timeScale(articles[0],timeFocus,timelineBounds)',context),1);
  vm.runInContext("showArticle(articles[0]);switchMode('timeline');timelineCutoff='2025-12-31';rebuild();",context);
  // An empty channel keeps global root state and complete snapshot data.
  vm.runInContext("basePayload.channel_definitions=[{id:'empty',name:'Empty'}];channelFilter='empty';rebuild();",context);
  assert.equal(vm.runInContext('articles.length',context),0);
  assert.equal(vm.runInContext('focusRoot()',context),'one','Hidden root is retained through channel filtering');
  assert.equal(vm.runInContext('savedPayload().source_graphs.massive.articles.length',context),1);
  assert.equal(vm.runInContext('savedPayload().view.time_focus.enabled',context),false);
  vm.runInContext('updateTimeCurve({peak:9,width:.06})',context);
  assert.equal(vm.runInContext('savedPayload().view.time_focus.peak',context),9);
  const filteredSnapshot=vm.runInContext('savedPayload()',context);
  context.fetch=async()=>({ok:true,json:async()=>({...filteredSnapshot,id:'saved',name:'Hidden root'})});
  await vm.runInContext("restoreSnapshot('saved')",context);
  assert.equal(vm.runInContext('focusRoot()',context),'one','Filtered snapshot restores hidden root');
  assert.equal(vm.runInContext('articles.length',context),1,'Legacy timeline snapshot opens complete data in 3D');
  assert.equal(vm.runInContext('viewMode',context),'network');
  assert.equal(get('timelineControls').hidden,true);
  assert.equal(vm.runInContext('timeFocus.peak',context),9);assert.equal(vm.runInContext('timeFocus.width',context),.06);
  get('modeNetwork').onclick();assert.equal(vm.runInContext('focusRoot()',context),'one');assert.equal(data.nodes.length,1);
  vm.runInContext("channelFilter='all';timelineCutoff=null",context);
  let prevented=false;
  get('graph').handlers.webglcontextlost({preventDefault(){prevented=true},statusMessage:'GPU context unavailable'});
  assert(prevented);assert.equal(vm.runInContext('viewMode',context),'network');assert.equal(get('timelineControls').hidden,true);assert.equal(get('graphFallback').hidden,false);
  vm.runInContext('rebuild()',context);assert.equal(get('graphFallback').hidden,false,'Rebuild cannot hide context loss');
  assert.equal(vm.runInContext('graphFailure.kind',context),'context-lost');
  get('modeTimeline').onclick();assert.equal(get('empty').hidden,false,'A failed graph shows its error without switching to the hidden timeline');
  assert.equal(get('modeNetwork').disabled,false,'Recovery remains available');
  const restoredNodes=data.nodes;get('graph').handlers.webglcontextrestored();
  assert.equal(get('empty').hidden,true);assert.equal(vm.runInContext('graphFailure',context),null);
  assert.equal(data.nodes,restoredNodes,'Restoring a WebGL context does not replace the graph');
  assert.equal(get('graphFallback').hidden,true);assert.equal(get('modeNetwork').disabled,false);
  assert.equal(vm.runInContext('viewMode',context),'network','Recovery resumes the selected 3D view');
  get('modeNetwork').onclick();assert.equal(vm.runInContext('viewMode',context),'network');
  // A saved graph can retain coordinates outside the current GPU slice. Grouping
  // changes same-day ordering, bringing some of those unrendered positions back.
  const groupingRows=Array.from({length:120},(_,i)=>({...article,id:'group-'+String(i).padStart(3,'0'),source:{provider:i%2?'yahoo':'google',publisher:'Fixture'},channels:[]}));
  const groupingSaved={search:{ticker:'TSLA'},view:{sources:['google','yahoo'],separate:false,render_budget:100,positions:groupingRows.map((n,i)=>({id:n.id,x:i,y:i*2,z:i*3})),channel_definitions:[{id:'other',name:'Other'}]},source_graphs:{google:{articles:groupingRows.filter(n=>n.source.provider==='google'),relations:[{source:'group-100',target:'group-118',type:'shared_topic',weight:.9}]},yahoo:{articles:groupingRows.filter(n=>n.source.provider==='yahoo'),relations:[]}},cross_relations:[]};
  const savedBeforeGrouping=JSON.stringify(groupingSaved);
  context.groupingSaved=groupingSaved;await vm.runInContext('restoreSnapshot(null,groupingSaved)',context);
  assert.equal(data.nodes.length,100);assert.ok(!data.nodes.some(n=>n.id==='group-118'));
  for(const separate of [true,false,true,false]){
    get('separateSources').checked=separate;get('separateSources').handlers.change();
    assert.ok(data.nodes.every(n=>n.id===(separate?n.display_provider+'::'+n.article_id:n.article_id)),'restored coordinates must never overwrite a node identity when source grouping changes');
    const ids=new Set(data.nodes.map(n=>n.id));assert.equal(ids.size,data.nodes.length);
    for(const edge of data.links)assert.ok(ids.has(edge.source)&&ids.has(edge.target),'every rendered link must resolve after grouping');
    if(separate){const restored=data.nodes.find(n=>n.id==='google::group-118');assert.ok(restored);assert.deepEqual([restored.x,restored.y,restored.z],[118,236,354],'off-screen coordinates are reused without copying their old id');}
  }
  assert.equal(JSON.stringify(groupingSaved),savedBeforeGrouping,'grouping cannot rewrite the saved graph or DB payload');
  // Category mode deliberately opens details without acquiring a tree. Switching
  // back to single-root mode must highlight the same article's linked tree and
  // expose that tree to Agent, with or without source-prefixed node IDs.
  for(const separate of [false,true]){
    get('separateSources').checked=separate;get('separateSources').handlers.change();
    vm.runInContext("clearFocus();graphChannel='';setHighlightMode('category')",context);
    const clicked=vm.runInContext("focusView.articles.find(n=>n.article_id==='group-100')",context);
    onNodeClick(clicked);
    assert.equal(vm.runInContext('selected',context),clicked.id,'category clicks still open article details');
    assert.equal(vm.runInContext('focusRoot()',context),null,'category clicks cannot silently change the selected tree');
    assert.equal(vm.runInContext('graphHasHighlight()',context),false,'an empty category has no highlighted nodes');
    get('highlightModeSwitch').checked=false;get('highlightModeSwitch').onchange();onNodeClick(clicked);
    assert.equal(vm.runInContext('focusRoot()',context),clicked.id);
    assert.equal(vm.runInContext('graphHasHighlight()',context),true);
    const ids=['group-100','group-118'].map(id=>separate?'google::'+id:id);
    assert.deepEqual(new Set(vm.runInContext('[...glowState().trace.nodes.keys()]',context)),new Set(ids),'single-root glow includes the linked article');
    const state=context.AtlasRuntime.state();assert.equal(state.scope_kind,'roots_and_relations');
    assert.deepEqual(new Set(state.scope_ids),new Set(ids),'Agent scope matches the highlighted tree');
  }
  // Source labels are a display scope, independent of Channels and prior roots.
  const tag={id:'tag-'+ 'a'.repeat(24),label:'Restaurants',provider:'google',field:'category'};
  const tagged=structuredClone(groupingSaved);
  tagged.source_graphs.google.articles[0].source_tags=[tag];
  tagged.source_graphs.yahoo.articles[0].source_tags=[{...tag,provider:'yahoo'}];
  context.tagged=tagged;await vm.runInContext('restoreSnapshot(null,tagged)',context);
  const tagIds=['group-000','group-001'];
  for(const separate of [false,true,false]){
    get('separateSources').checked=separate;get('separateSources').handlers.change();
    vm.runInContext("setHighlightMode('root');showArticle(focusView.articles.find(n=>n.article_id==='group-100'));setHighlightMode('category')",context);
    get('graphChannel').value=tag.id;get('graphChannel').onchange();
    const ids=tagIds.map((id,i)=>separate?(i?'yahoo':'google')+'::'+id:id);
    assert.deepEqual(new Set(vm.runInContext('[...categoryTrace.nodes.keys()]',context)),new Set(ids));
    assert.deepEqual(new Set(context.AtlasRuntime.state().scope_ids),new Set(ids),'Agent scope equals highlighted tag members');
    assert.equal(context.AtlasRuntime.state().highlight_target.id,tag.id);
    const focus=context.AtlasWikiContext.selection('focus');
    assert.deepEqual(new Set(focus.articles.map(a=>a.id)),new Set(tagIds),'Wiki focus excludes a previously selected root');
    assert.equal(context.AtlasWikiContext.selection('global').articles.length,120,'tag does not shrink full Wiki universe');
    assert.equal(focus.graph_universe.articles.length,120);
    assert.ok(focus.articles.every(a=>!('source_tags' in a)),'provider labels are not Wiki evidence');
    const snapshot=vm.runInContext('savedPayload()',context);assert.equal(snapshot.view.graph_channel,'');assert.equal(snapshot.view.highlight_target.id,tag.id);
    context.tagSnapshot=snapshot;await vm.runInContext('restoreSnapshot(null,tagSnapshot)',context);
    assert.deepEqual(new Set(context.AtlasRuntime.state().scope_ids),new Set(ids),'save/restore preserves the same scope');
  }
  assert.deepEqual(get('graphChannel').children.slice(1).map(e=>e.label),['來源標籤','系統分類']);
  get('view-yahoo').checked=false;get('view-yahoo').handlers.change();
  assert.deepEqual([...context.AtlasRuntime.state().scope_ids],['group-000'],'disabled sources are excluded from tag scope');
  await vm.runInContext('restoreSnapshot(null,groupingSaved)',context);
  assert.equal(context.AtlasRuntime.state().highlight_target,null,'a new snapshot without tags cannot retain an old tag target');
  console.log('PASS: offline runtime search, zero-match preservation, Enter isolation, locked roots; live stream, source toggles, progress composition, grouping, timeline mode, position continuity and save payload');
  await largeSnapshotSwitch();
})().catch(e=>{finish();console.error(e);process.exitCode=1});

async function largeSnapshotSwitch(){
  const run=code=>vm.runInContext(code,context);
  const frames=[],tasks=[];
  context.requestAnimationFrame=fn=>frames.push(fn);
  context.setTimeout=(fn,ms)=>{if(ms===0)tasks.push(fn)};
  const frame=()=>frames.splice(0).forEach(fn=>fn());
  const flush=()=>tasks.splice(0).forEach(fn=>fn());
  context.AtlasViewRelations={say:zh=>zh};
  function snapshot(ticker,count){
    const articles=Array.from({length:count},(_,i)=>({...article,id:ticker+'-'+String(i).padStart(5,'0'),title:ticker+' '+i,symbols:[ticker]}));
    const relations=articles.slice(0,700).flatMap((a,i)=>[1,2,3,4].map(k=>({
      source:a.id,target:articles[i+k].id,type:'shared_entity',weight:.9
    })));
    return {name:ticker,search:{ticker},source_graphs:{massive:{articles,relations}},
      view:{sources:['massive'],separate:false,channel_definitions:[{id:'other',name:'Other'}]}};
  }
  context.nvda=snapshot('NVDA',11653);
  await run('restoreSnapshot(null,nvda)');
  get('list').children[0].children.at(-1).onclick();
  const page=()=>get('list').children[0].children[2].value;
  assert.equal(page(),2);
  let respond;
  context.fetch=()=>new Promise(resolve=>{respond=resolve});
  const pending=run("restoreSnapshot('TSM',null,'TSM')");
  assert(paused);
  assert.equal(page(),2);
  assert.match(get('list').children[1]['data-article-id'],/^NVDA-/);
  get('graph').handlers.pointerenter();
  assert(!paused,'Old graph can still be used while waiting');
  const tsm=snapshot('TSM',1647);
  tsm.view.selected_id='TSM-00999';
  const writes=graphWrites;
  respond({ok:true,json:async()=>tsm});
  await pending;
  assert.equal(page(),1);
  assert.equal(run('articles.length'),1647);
  assert.equal(get('list').children.length,101);
  assert(get('list').children.slice(1).every(row=>row['data-article-id'].startsWith('TSM-')));
  assert.equal(graphWrites,writes+1,'Restore selection before building the one final projection');
  assert.equal(data.nodes.length,800);
  assert.equal(data.nodes[0].id,'TSM-00999');
  assert.equal(get('activityEdgesValue').textContent,'2400 / 2800');
  assert.equal(get('graph').style.visibility,'hidden');
  assert(paused);
  frame();flush();assert(paused);
  frame();assert(paused,'The second list frame precedes WebGL work');
  flush();assert(!paused);
  assert.equal(get('graph').style.visibility,'');

  context.fetch=async()=>({ok:false,json:async()=>({error:'offline'})});
  await run("restoreSnapshot('failed')");
  assert(!paused,'Failed reads resume the retained graph');
  assert.equal(data.nodes[0].id,'TSM-00999');
  await run('restoreSnapshot(null,nvda)');
  frame();
  context.fetch=async()=>({ok:true,json:async()=>tsm});
  await run("restoreSnapshot('TSM')");
  frame();flush();assert(paused,'An earlier callback cannot reveal a newer graph too soon');
  frame();flush();assert(!paused);
  assert.equal(data.nodes[0].id,'TSM-00999');
  get('renderBudget').value='100';
  get('renderBudget').onchange();
  assert.equal(get('activityEdgesValue').textContent,'300 / 386','Changing the graph slice updates the eligible link count');
  console.log('PASS: large snapshot switch, list paint before WebGL, failure and rapid switch recovery');
}
