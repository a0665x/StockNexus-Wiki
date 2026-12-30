// Exercise the shipped Wiki entry, cache and DOM with controlled frame and WebGL boundaries.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {JSDOM}=require('jsdom');

function fixture(t,selected='n0'){
 const w=new JSDOM('<button id="modeNetwork"></button><button id="modeTimeline"></button><button id="relationOpen"></button>',
  {url:'http://fixture.local/',runScripts:'outside-only'}).window;
 t.after(()=>w.close());
 const $=id=>w.document.getElementById(id),noop=()=>{},stub=new Proxy({},{get:()=>noop});
 const instrument='NYSE:TSM',search={instrument,ticker:'TSM'},frames=[],timers=new Map(),mounts=[],reads=[];
 const nodes=Array.from({length:2137},(_,i)=>({id:'n'+i,kind:i<2?'Claim':'ArticleRevision',title:'Opinion '+i,
  classification_terms:['dc'],citations:[{quote:'Snapshot '+i}]}));
 const edges=nodes.slice(1,527).map(n=>({source:{stable_id:n.id},target:{stable_id:'n0'},relation_type:'SUPPORTS'}));
 const graph={instrument,version:126,versions:[{version:126}],nodes,edges,total_nodes:nodes.length,
  taxonomy:{terms:[{id:'dc',label:'資料中心',color:'#73ddca'}]},
  opinion_index:nodes.slice(0,2).map(n=>({...n,dates:['2026-12-19']}))};
 let serial=0,body={nodes:[],links:[]};
 const budget={};
 const renderer=new Proxy({
  warmupTicks(n){budget.warmup=n;return renderer;},
  cooldownTicks(n){budget.cooldown=n;return renderer;},
  graphData(value){if(!value)return body;body=value;return renderer;},
  controls:()=>({}),cameraPosition:()=>({x:1,y:2,z:3})
 },{get:(obj,key)=>obj[key]||(()=>renderer)});
 w.HTMLDialogElement.prototype.close=noop;
 Object.assign(w,{AbortSignal,structuredClone,matchMedia:()=>({matches:false}),scheduler:{yield:async()=>{}},
  AtlasWikiContext:{selection:()=>({articles:[],search}),confirmedSearch:()=>search,visible:noop},
  AtlasUI:{...stub,labelIcon:n=>n},AtlasWikiTimeline:{initWindow:()=>stub,create:()=>stub},AtlasWikiLayout:{init:()=>stub},
  ResizeObserver:class{observe(){}},ForceGraph3D:()=>()=>{mounts.push($('wikiDetail').textContent);return renderer;},
  requestAnimationFrame:fn=>frames.push(fn),setTimeout:(fn,ms=0)=>{timers.set(++serial,{fn,ms});return serial;},clearTimeout:id=>timers.delete(id)
 });
 function runTimers(max=0){for(const [id,{fn,ms}] of [...timers])if(ms<=max&&timers.delete(id))fn();}
 function frame(){frames.splice(0).forEach(fn=>fn());runTimers();}
 w.localStorage.setItem('stocknexus.wikiRuntime',JSON.stringify({instrument,selected,controls:{wikiRange:'all'}}));
 w.fetch=async url=>{
  const p=new w.URL(url,w.location),action=p.pathname.split('/').at(-1);
  let value;
  if(action==='status')value={bridge_ready:true,writable:true,instruments:[{instrument,version:126}],news_databases:[{instrument,articles:10}]};
  else if(action==='models')value={models:[{id:'fixture',reasoning:[{reasoningEffort:'low'}]}],default_model:'fixture'};
  else if(action==='jobs')value={jobs:[],version:126,config:{model:'fixture'},coverage:{}};
  else if(action==='graph')value={kind:'full',token:'126',instrument,graph};
  else if(action==='node'){
   const id=p.searchParams.get('id');
   return new Promise(resolve=>reads.push({id,reply:(ok=true)=>resolve({ok,json:async()=>ok?{
    ...nodes.find(n=>n.id===id),citations:[{quote:'Verified '+id}],current_market:[{ticker:'TSM',horizon:3,mean_return:.01}]
   }:{error:'unavailable'}})}));
  }else if(action==='range-counts')value={selected:0,pending:0};
  else throw Error(url);
  return {ok:true,json:async()=>value};
 };
 for(const file of ['i18n','adaptive-poll','wiki-cache','wiki-view'])w.eval(fs.readFileSync('dist/'+file+'.js','utf8'));
 return {w,$,wiki:w.AtlasWiki,frame,runTimers,mounts,reads,budget};
}
const flush=()=>new Promise(resolve=>setImmediate(resolve));

test('Wiki waits for saved settings before enabling a catalog with Astra listed first',async t=>{
 const {w,wiki,$}=fixture(t,null);
 const base=w.fetch;
 let release;
 w.fetch=async(url,options)=>{
  const response=await base(url,options);
  if(url.includes('/jobs?'))await new Promise(resolve=>{release=resolve;});
  if(url.endsWith('/models')){
   const catalog=await response.json();
   catalog.models.unshift({id:'gpt-6.3-astra',name:'Astra',reasoning:[{reasoningEffort:'high'}]});
  }
  return response;
 };
 const opening=wiki.show();await flush();
 const picker=$('wikiModel');
 assert.ok(release);
 assert.equal(picker.disabled,true);
 assert.equal(picker.value,'fixture|low');
 release();await opening;
 assert.equal(picker.disabled,false);
 assert.equal(picker.value,'fixture|low');
 picker.value='gpt-6.3-astra|high';
 picker.dispatchEvent(new w.Event('input'));
 assert.equal(picker.value,'gpt-6.3-astra|high');
});

test('a late initial graph cannot discard the in-flight Continue response',async t=>{
 const {w,wiki,$}=fixture(t,null);
 const base=w.fetch;
 let graphGate,submitGate,queued=false,submissions=0;
 const reply=value=>({ok:true,json:async()=>value});
 w.fetch=async(url,options)=>{
  if(url.endsWith('/plan'))return reply({plan_id:'approval'});
  if(url.endsWith('/jobs')&&options.method==='POST'){
   submissions++;
   await new Promise(resolve=>{submitGate=resolve;});
   queued=true;return reply({job_id:'j'});
  }
  const body=await (await base(url,options)).json();
  if(url.includes('/graph?')&&!graphGate)await new Promise(resolve=>{graphGate=resolve;});
  if(url.includes('/jobs?')&&queued)body.jobs=[{id:'j',status:'queued',done:0,payload:{strategy:'root',total:10}}];
  return reply(body);
 };
 const opening=wiki.show();await flush();await flush();
 assert.ok(graphGate);assert.equal($('wikiStart').disabled,false);
 const starting=$('wikiStart').onclick();await flush();
 assert.ok(submitGate,$('wikiStatus').textContent);
 graphGate();await opening;
 assert.equal($('wikiStart').disabled,true);
 submitGate();await starting;
 assert.equal(submissions,1);
 assert.equal($('wikiStart').textContent,'整理中…');
 assert.equal($('wikiPause').hidden,false);
});

test('slow graph transfer does not stall tree progress or roll it back on arrival',async t=>{
 const {w,wiki,$,frame,runTimers}=fixture(t,null);
 Object.defineProperty(w.document,'hidden',{value:false,configurable:true});
 const base=w.fetch;
 let version=126,segments=4,release,graphReads=0;
 w.fetch=async(url,options)=>{
  const out=await base(url,options),body=await out.json();
  if(url.includes('/jobs?')){
   body.version=version;body.epoch='e'+version;
   body.coverage={trees:{done:3,pending:7,total:10},scope_done:22,scope_total:75};
   body.jobs=[{id:'j',status:'running',done:22,usage:{},payload:{strategy:'root',total:75,
    workers:1,saved_segments:segments,workers_state:{1:{root_id:'a',status:'running',tree:4,completed_parts:1,parts:4}}}}];
  }else if(url.includes('/graph?')){
   graphReads++;
   body.token=String(version);body.epoch='e'+version;body.graph={...body.graph,version};
   if(graphReads===2)await new Promise(resolve=>{release=resolve;});
  }
  return {ok:true,json:async()=>body};
 };
 const tick=async()=>{runTimers(2500);await flush();await flush();};
 await wiki.show();frame();frame();
 version++;segments++;await tick();
 assert.ok(release,'the live graph request is held');
 segments++;version++;await tick();
 assert.match($('wikiPublishedResult').textContent,/v128/,'progress does not wait for the slow graph');
 assert.match($('wikiLive').textContent,/本次已保存 6 段/);
 assert.match($('wikiCoverage').textContent,/3\/10/,'a segment is not an entire tree');
 assert.equal(graphReads,2,'no overlapping snapshot reads');
 release();await flush();await flush();
 assert.equal(wiki.runtime.state().version,127);
 assert.match($('wikiPublishedResult').textContent,/v128/);
 await tick();assert.equal(wiki.runtime.state().version,128);
 assert.equal(graphReads,3);
});

test('a drag or hidden tab defers the graph without suspending worker progress',async t=>{
 const {w,wiki,$,frame,runTimers}=fixture(t,null);
 Object.defineProperty(w.document,'hidden',{value:false,writable:true,configurable:true});
 const base=w.fetch;
 let version=126,graphReads=0,release;
 w.fetch=async(url,options)=>{
  const body=await (await base(url,options)).json();
  if(url.includes('/jobs?')){
   body.epoch='e'+version;body.version=version;
   body.jobs=[{id:'active',status:'running',done:3,payload:{total:100,strategy:'root'}}];
  }else if(url.includes('/graph?')){
   body.graph={...body.graph,version};body.token=String(version);body.epoch='e'+version;
   if(++graphReads===2)await new Promise(r=>{release=r;});
  }
  return {ok:true,json:async()=>body};
 };
 const tick=async(ms=2500)=>{runTimers(ms);await flush();await flush();};
 const pointer=type=>$('wikiCanvas').dispatchEvent(Object.assign(new w.MouseEvent(type,{bubbles:true}),{pointerId:7}));
 await wiki.show();frame();frame();
 version++;await tick();assert.ok(release);
 pointer('pointerdown');release();await flush();await flush();
 assert.equal(wiki.runtime.state().version,126,'no swap under a held pointer');
 version++;await tick();
 assert.match($('wikiPublishedResult').textContent,/v128/);
 assert.equal(graphReads,2);
 pointer('lostpointercapture');await tick();
 assert.equal(wiki.runtime.state().version,128,'loss of capture unblocks the next update');
 w.document.hidden=true;w.document.dispatchEvent(new w.Event('visibilitychange'));
 const before=graphReads;version++;await tick(16000);
 assert.match($('wikiPublishedResult').textContent,/v129/);
 assert.equal(graphReads,before);
 w.document.hidden=false;w.document.dispatchEvent(new w.Event('visibilitychange'));await tick();
 assert.equal(wiki.runtime.state().version,129);
 w.document.body.classList.add('arena-open');wiki.suspend();
 const covered=graphReads;version++;await tick();
 assert.match($('wikiPublishedResult').textContent,/v130/);
 assert.equal(graphReads,covered,'covered Wiki polls work but does not fetch a new graph');
 w.document.body.classList.remove('arena-open');wiki.resume();await tick();
 assert.equal(wiki.runtime.state().version,130);
});

test('saved Wiki paints the opinion, then complete market and citation details before mounting the large graph',async t=>{
 const {wiki,$,mounts,reads,frame}=fixture(t);
 const opening=wiki.show();await flush();
 assert.equal(reads[0]?.id,'n0',$('wikiStatus').textContent);
 assert.equal($('wikiDetail').querySelector('h3').textContent,'Opinion 0');
 assert.equal($('wikiDetail').querySelector('blockquote').textContent,'Snapshot 0');
 frame();frame();assert.equal(mounts.length,0);
 reads[0].reply();await opening;
 assert.match($('wikiDetail').querySelector('.wiki-market-current').textContent,/1\.00%/);
 assert.equal($('wikiDetail').querySelector('blockquote').textContent,'Verified n0');
 frame();assert.equal(mounts.length,0);
 frame();assert.equal(mounts.length,1);
 assert.match(mounts[0],/Verified n0/);
 assert.equal(wiki.graph().graphData().nodes.length,800);
 assert.equal(wiki.graph().graphData().links.length,526);
});

test('dense first fit advances four steps without cutting the layout budget or changing a later filter',async t=>{
 const {w,wiki,$,frame,budget}=fixture(t,null);
 await wiki.show();
 frame();frame();
 assert.equal(wiki.graph().graphData().nodes.length,800);
 assert.deepEqual(budget,{warmup:4,cooldown:66});
 $('wikiKind').value='Claim';$('wikiKind').dispatchEvent(new w.Event('change'));
 assert.equal(wiki.graph().graphData().nodes.length,2);
 assert.deepEqual(budget,{warmup:0,cooldown:70});
});

test('without a saved opinion the category list paints first and hiding defers the mount until return',async t=>{
 const {wiki,$,mounts,reads,frame}=fixture(t,null);
 await wiki.show();
 assert.ok($('wikiInsights').querySelector('.wiki-category'),$('wikiStatus').textContent);
 assert.equal(reads.length,0);
 frame();assert.equal(mounts.length,0);
 wiki.hide();frame();assert.equal(mounts.length,0);
 await wiki.show();frame();frame();assert.equal(mounts.length,1);
});

test('a stalled node cannot starve the graph or replace a newer choice',async t=>{
 const {wiki,$,mounts,reads,frame,runTimers}=fixture(t);
 const opening=wiki.show();await flush();
 runTimers(2000);frame();frame();assert.equal(mounts.length,1);
 const next=wiki.selectNode('n1');reads[1].reply();await next;
 reads[0].reply();await opening;frame();frame();
 assert.equal($('wikiDetail').querySelector('blockquote').textContent,'Verified n1');
 assert.equal(mounts.length,1);
});

test('a warm snapshot shows quotes during revalidation and a manual selection wins',async t=>{
 const {w,wiki,$,reads,mounts,frame,runTimers}=fixture(t);
 wiki.preload({instrument:'NYSE:TSM',ticker:'TSM'});runTimers(100);await flush();
 const fetch=w.fetch;
 let release;
 w.fetch=async(url,options)=>{
  if(url.includes('/jobs?'))await new Promise(resolve=>{release=resolve;});
  return fetch(url,options);
 };
 const opening=wiki.show();await flush();
 assert.ok(release);
 assert.equal($('wikiDetail').querySelector('blockquote')?.textContent,'Snapshot 0');
 assert.equal(wiki.runtime.state().counts.visible,800);
 assert.equal(reads.length,0);
 const next=wiki.selectNode('n1');
 release();await flush();
 assert.deepEqual(reads.map(r=>r.id),['n1']);
 frame();frame();assert.equal(mounts.length,0);
 reads[0].reply();await next;await opening;
 frame();assert.equal(mounts.length,0);
 frame();assert.match(mounts[0],/Verified n1/);
});

test('a failed node retains snapshot quotes and a filter change discards the queued projection',async t=>{
 const {w,wiki,$,reads,mounts,frame}=fixture(t);
 const opening=wiki.show();await flush();reads[0].reply(false);await opening;
 assert.equal($('wikiDetail').querySelector('blockquote').textContent,'Snapshot 0');
 frame();
 $('wikiKind').value='Claim';$('wikiKind').dispatchEvent(new w.Event('change'));
 assert.equal(wiki.graph().graphData().nodes.length,2);
 frame();frame();
 assert.equal(mounts.length,1);
 assert.equal(wiki.graph().graphData().nodes.length,2);
});

test('a slow model catalog never holds back the saved graph or enables processing early',async t=>{
 const {w,wiki,$,frame,mounts}=fixture(t,null);
 const fetch=w.fetch;
 let release;
 w.fetch=(url,options)=>url.endsWith('/models')?
  new Promise(resolve=>{release=()=>resolve(fetch(url,options));}):fetch(url,options);
 const opening=wiki.show();await flush();frame();frame();
 assert.equal(mounts.length,1);
 assert.equal($('wikiInstrument').value,'NYSE:TSM');
 assert.match($('wikiSelection').textContent,/沒有文章/);
 assert.equal($('wikiStart').disabled,true);
 assert.equal($('wikiModel').disabled,true);
 release();await opening;await flush();
 assert.equal($('wikiModel').value,'fixture|low');
 assert.equal($('wikiStart').disabled,false);
 assert.equal(mounts.length,1);
});

test('a covered Wiki defers a pending mount and builds a large tree only on expansion',async t=>{
 const {w,wiki,$,frame,mounts}=fixture(t,null);
 const fetch=w.fetch;
 w.fetch=async(url,options)=>{
  const response=await fetch(url,options);
  if(!url.includes('/graph?'))return response;
  const value=await response.json();
  for(let i=0;i<80;i++){
   value.graph.taxonomy.terms.push({id:'t'+i,label:'Tag '+i,color:'#73ddca'});
   value.graph.opinion_index[0].classification_terms.push('t'+i);
  }
  return {ok:true,json:async()=>value};
 };
 await wiki.show();
 w.document.body.classList.add('arena-open');wiki.suspend();
 frame();frame();assert.equal(mounts.length,0);
 w.document.body.classList.remove('arena-open');wiki.resume();
 frame();frame();assert.equal(mounts.length,1);
 const tree=$('wikiInsights');
 assert.equal(tree.querySelectorAll('.wiki-category').length,0);
 tree.querySelector('summary').click();await new Promise(resolve=>setTimeout(resolve,10));
 assert.equal(tree.querySelectorAll('.wiki-category').length,81);
 assert.equal(tree.querySelector('.wiki-category').dataset.category,'dc');
 assert.equal(tree.querySelector('.wiki-category:last-child').dataset.category,'t79');
});

test('a model catalog failure leaves saved data readable without a stale executable model',async t=>{
 const {w,wiki,$,frame}=fixture(t,null);
 const fetch=w.fetch;
 w.fetch=(url,options)=>url.endsWith('/models')?Promise.reject(Error('offline')):fetch(url,options);
 await wiki.show();frame();frame();
 assert.equal(wiki.runtime.state().version,126);
 assert.ok(wiki.graph().graphData().nodes.length);
 assert.equal($('wikiModel').value,'');
 assert.equal($('wikiStart').disabled,true);
 assert.match($('wikiStatus').textContent,/仍可檢視/);
});
