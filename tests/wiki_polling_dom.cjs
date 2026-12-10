// Real Wiki/cache/header handlers: automatic reads are not model work.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {JSDOM}=require('jsdom');
const flush=()=>new Promise(resolve=>setImmediate(resolve));
test('idle Wiki checks stay quiet, back off, and catch up on interaction without starting AI',async()=>{
 const w=new JSDOM('<header id="workbenchHeader"><select id="language"></select></header><button id="modeNetwork"></button><button id="modeTimeline"></button><button id="relationOpen"></button>',{url:'http://fixture.local/',runScripts:'outside-only'}).window;
 let clock=100000,serial=0,hold=false,release,hidden=false;const timers=new Map(),calls=[],noop=()=>{},stub=new Proxy({},{get:()=>noop});
 w.Date.now=()=>clock;Object.defineProperty(w.document,'hidden',{get:()=>hidden});
 w.setTimeout=(fn,ms=0)=>{timers.set(++serial,{fn,at:clock+ms});return serial;};w.clearTimeout=id=>timers.delete(id);
 w.setInterval=(fn,ms)=>{timers.set(++serial,{fn,at:clock+ms,interval:ms});return serial;};w.clearInterval=w.clearTimeout;
 async function advance(ms){const end=clock+ms;for(;;){const due=[...timers].filter(([,v])=>v.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!due)break;const [id,t]=due;clock=t.at;timers.delete(id);if(t.interval)timers.set(id,{...t,at:clock+t.interval});t.fn();await flush();}clock=end;await flush();}
 w.HTMLDialogElement.prototype.close=function(){this.open=false;};
 Object.assign(w,{AbortSignal,matchMedia:()=>({matches:false}),scheduler:{yield:async()=>{}},requestAnimationFrame:noop,
  AtlasWikiContext:{selection:()=>({articles:[],search:{instrument:'NASDAQ:NVDA',ticker:'NVDA'}}),confirmedSearch:()=>({instrument:'NASDAQ:NVDA',ticker:'NVDA'}),visible:noop},
  AtlasUI:{...stub,labelIcon:n=>n},AtlasWikiTimeline:{initWindow:()=>stub,create:()=>stub},AtlasWikiLayout:{init:()=>stub}});
 w.fetch=async(url,options)=>{
  const p=new w.URL(url,w.location),action=p.pathname.split('/').at(-1),ident=p.searchParams.get('instrument');calls.push({url,at:clock,options});
  if(action==='jobs'&&hold)await new Promise(r=>{release=r;});
  let value;
  if(action==='status')value={writable:true,bridge_ready:true,news_databases:[{instrument:'NASDAQ:NVDA',articles:1}],document_collections:[],instruments:[{instrument:'NASDAQ:NVDA',version:1}]};
  else if(action==='models')value={models:[{id:'fixture',reasoning:[{reasoningEffort:'low'}]}],default_model:'fixture'};
  else if(action==='jobs')value={jobs:[],classification_jobs:[],version:0,config:{enabled:false,model:'fixture',strategy:'lexical'},coverage:{scope_total:0,scope_done:0,scope_pending:0}};
  else if(action==='graph')value={instrument:ident,version:0,versions:[],nodes:[],edges:[],total_nodes:0,taxonomy:{terms:[]},opinion_index:[],histories:{},perspectives:{categories:{},theses:[],total_theses:0}};
  else if(action==='range-counts')value={selected:0,pending:0,reused:0};
  else if(action==='tasks')value={tasks:[]};else if(action==='runs')value={runs:[]};else throw Error(url);
  return {ok:true,json:async()=>value};
 };
 const read=f=>w.eval(fs.readFileSync('dist/'+f,'utf8')),jobs=()=>calls.filter(c=>c.url.includes('/wiki/jobs'));
 try{
  read('i18n.js');read('adaptive-poll.js');read('wiki-cache.js');read('background-tasks.js');read('wiki-view.js');
  await w.AtlasWiki.show();await advance(1000);hold=true;await advance(15000);
  assert.ok(release,'automatic check actually reached the server');
  assert.doesNotMatch(w.document.getElementById('backgroundTasks').textContent,/確認 Wiki 工作狀態|Checking Wiki work/,'routine status reads must not masquerade as running work');
  assert.equal(jobs().at(-1).options.priority,'low');hold=false;release();await flush();
  await advance(300000);const idleCount=jobs().length;await advance(60000);
  assert.ok(jobs().length-idleCount<=1,'after prolonged idle, at most one check per minute');
  hidden=true;w.document.dispatchEvent(new w.Event('visibilitychange'));const before=jobs().length;await advance(240000);assert.equal(jobs().length,before,'hidden and idle stops status checks');
  hidden=false;w.document.dispatchEvent(new w.Event('visibilitychange'));await advance(0);assert.equal(jobs().length,before+1,'return catches up once');
  for(let i=0;i<20;i++)w.document.dispatchEvent(new w.Event('pointerdown',{bubbles:true}));await advance(0);assert.equal(jobs().length,before+1,'input burst does not flood requests');
  let runtime={search:true,ticker:'NVDA',search_ticker:'SNXX'};w.AtlasRuntime={activity:()=>runtime};
  w.AtlasBackgroundTasks.set({id:'wiki-fixture',kind:'wiki',label:'NVDA',status:'running'});
  const taskText=()=>w.document.querySelector('.task-list').textContent;
  assert.match(taskText(),/搜尋新聞 · SNXX/);assert.match(taskText(),/LLM Wiki · NVDA/);
  assert.doesNotMatch(taskText(),/搜尋新聞 · NVDA/,'retained graph must not name the new search');
  runtime={search:false,ticker:'NVDA',search_ticker:''};w.AtlasBackgroundTasks.remove('wiki-fixture');
  assert.doesNotMatch(taskText(),/搜尋新聞/,'cancelled or completed search is removed');
  assert.ok(calls.every(c=>!c.options?.method||c.url.endsWith('range-counts')),'automatic checks never start model work');
 }finally{w.close();}
});
