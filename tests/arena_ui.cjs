const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {JSDOM}=require('jsdom');
const {randomUUID}=require('node:crypto');
const tick=()=>new Promise(r=>setTimeout(r,5));
test('Stock-only re-entry resumes the right hearing and keeps an intentional draft, without submitting',async t=>{
 const stock='NASDAQ:NVDA',root='stocknexus.arena.v1.',agent={avatar:'lead',name:'A',runtime:'codex',model:'fixture'};
 const seats={'pro-lead':agent,'con-lead':agent,'judge-1':{...agent,avatar:'judge'}};
 const current={id:'nv',instrument:stock,status:'awaiting_review',phase:'awaiting_review',topic:'NVDA',seats,turns:[],events:[],verdicts:[],packet:{sources:[],context:[]}};
 const closed={...current,id:'done',status:'completed',phase:'judge'},tsla={...current,id:'tsla',instrument:'NASDAQ:TSLA'};
 async function load({url='',saved,runs=[tsla,current,closed],switchTo}={}){
  const w=new JSDOM(fs.readFileSync('dist/arena.html','utf8'),{url:'http://localhost/arena/court?instrument=NASDAQ%3ANVDA'+url,runScripts:'outside-only',pretendToBeVisual:true}).window;
  t.after(()=>w.close());
  const $=id=>w.document.getElementById(id),writes=[],reads=[];
  w.HTMLElement.prototype.scrollIntoView=()=>{};
  w.localStorage.setItem(root+stock,JSON.stringify({topic:'my draft',seats}));
  if(saved!==undefined)w.localStorage.setItem(root+'lastRun.'+stock,JSON.stringify(saved));
  w.localStorage.setItem(root+'lastRun','nv');
  let release;const delayed=new Promise(resolve=>release=resolve);
  w.fetch=async(path,opts={})=>{
   if(opts.body)writes.push(path);
   if(path.endsWith('/runs'))await delayed;
   const id=new URL(path,w.location.href).searchParams.get('id');
   if(path.includes('/run?'))reads.push(id);
   const data=path.endsWith('/runs')?{runs}:path.includes('/run?')?runs.find(r=>r.id===id):
    path.endsWith('/arena/catalog')?{adapters:[{id:'codex',name:'Codex',available:true,models:['fixture']}]}:
    path.endsWith('/context/catalog')?{instruments:[{instrument:stock},{instrument:tsla.instrument}]}:{sources:[],context:[]};
   return {ok:true,json:async()=>data};
  };
  for(const f of ['arena-models','arena-live','arena-progress','arena'])w.eval(fs.readFileSync('dist/'+f+'.js','utf8'));
  await tick();
  assert.equal($('gavel').disabled,true,'No draft cue while the hearing list is in flight');
  if(switchTo){$('instrument').value=switchTo;$('instrument').onchange();}
  release();await tick();await tick();assert.deepEqual(writes,[]);
  return {w,$,reads,cue:()=>w.document.querySelector('.court').dataset.cue};
 }
 const {w,$,reads,cue}=await load();
 assert.deepEqual(reads,['nv']);assert.equal($('history').value,'nv');assert.equal(cue(),'review');
 assert.ok($('gavel').disabled&&$('hearingProgress').hidden&&!$('startReview').disabled);
 assert.match($('progressText').textContent,/評審尚未開始/);
 $('draftMode').click();await tick();assert.equal($('topic').value,'my draft');assert.equal(cue(),'gavel');
 assert.equal(JSON.parse(w.localStorage.getItem(root+'lastRun.'+stock)),'');
 assert.deepEqual((await load({saved:''})).reads,[]);
 assert.deepEqual((await load({saved:'',url:'&run=done'})).reads,['done']);
 assert.deepEqual((await load({url:'&run=tsla'})).reads,[]);
 assert.deepEqual((await load({saved:'tsla'})).reads,['nv']);
 assert.deepEqual((await load({saved:'done',runs:[closed,current]})).reads,['done']);
 assert.deepEqual((await load({saved:'done',runs:[{...closed,status:'partial'},current]})).reads,['done']);
 assert.deepEqual((await load({saved:'elsewhere',runs:[closed,current]})).reads,[]);
 assert.deepEqual((await load({switchTo:tsla.instrument})).reads,[]);
});
test('Seat everyone keeps custom names and models, follows language, and only fills open reviewers after debate',async t=>{
 const w=new JSDOM(fs.readFileSync('dist/arena.html','utf8'),{url:'http://localhost/arena/court?instrument=NASDAQ:NVDA',runScripts:'outside-only',pretendToBeVisual:true}).window;
 t.after(()=>w.close());
 const d=w.document,$=id=>d.getElementById(id),key='stocknexus.arena.v1.NASDAQ:NVDA';
 const agent=(avatar,name)=>({avatar,name,runtime:'codex',model:'my-model',persona:'Keep exactly',weight:1});
 const seeds={'con-lead':agent('lead','我的答辯人'), 'pro-planner':agent('planner','支持方・推論規劃員')};
 w.localStorage.setItem(key,JSON.stringify({topic:'手寫命題',seats:seeds}));
 w.localStorage.setItem('stocknexus.arena.v1.profiles',JSON.stringify([seeds['pro-planner'],seeds['con-lead']]));
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
 w.HTMLDialogElement.prototype.close=function(){this.open=false;this.dispatchEvent(new w.Event('close'));};
 w.HTMLElement.prototype.scrollIntoView=()=>{};
 const posts=[];let hearing,unlock,online=false;
 const catalog={adapters:[{id:'codex',name:'Codex',available:true,models:['default','my-model']}]};
 w.fetch=async(path,options={})=>{
   let data={};
   if(path.endsWith('/arena/catalog')){if(!online)throw Error('offline');data=catalog;}
   if(path.endsWith('/context/catalog'))data={instruments:[{instrument:'NASDAQ:NVDA'}]};
   if(path.endsWith('/runs'))data={runs:hearing?[hearing]:[]};
   if(path.includes('/run?'))data=hearing;
   if(options.body){
     const body=JSON.parse(options.body);posts.push(body);
     if(path.endsWith('/start')){
       await new Promise(resolve=>unlock=resolve);
       hearing={...body,status:'awaiting_review',phase:'awaiting_review',packet:{sources:[],context:[]},events:[],turns:[],verdicts:[]};
       hearing.turns.push(
         {seat:'pro-scout',phase:'prepare',task:'research',status:'done',lookupAdjustment:{accepted:0,invalid:1,duplicate:0,overLimit:0,normalized:0}},
         {seat:'pro-scout',phase:'opening',task:'speech',status:'failed',error:'查閱的索引超出本庭資料範圍'});
       // A draft can also arrive here without a full bench.
       delete hearing.seats['judge-2'];delete hearing.seats['judge-3'];
     }else hearing={...hearing,phase:'judge',status:'completed',seats:{...hearing.seats,...body.seats}};
     data=hearing;
   }
   return {ok:true,json:async()=>data};
 };
 for(const script of ['i18n','arena-i18n','arena-models','arena-live','arena'])w.eval(fs.readFileSync('dist/'+script+'.js','utf8'));
 await tick();
 const seat=id=>d.querySelector('[data-seat="'+id+'"]'),count=id=>$(id).querySelectorAll('[data-occupied=true]').length;
 $('seatAll').click();assert.ok($('connections').open);assert.ok($('fillSeats').disabled);
 assert.equal(Object.keys(JSON.parse(w.localStorage.getItem(key)).seats).length,2);
 online=true;await $('recheckConnections').onclick();$('closeConnections').click();
 $('seatAll').click();$('seatAll').click();await tick();
 assert.deepEqual(['pro','con','jury'].map(count),[4,4,3]);assert.equal(posts.length,0);
 const snapshot=w.localStorage.getItem(key);
 assert.deepEqual(JSON.parse(snapshot).seats['con-lead'],seeds['con-lead']);
 assert.equal(JSON.parse(snapshot).seats['judge-3'].model,'default');
 seat('pro-planner').click();w.AtlasI18n.setLanguage('en');await tick();
 assert.equal($('agentName').value,'For · Planner');
 assert.equal(seat('pro-planner').querySelector('strong').textContent,'For · Planner');
 assert.match(seat('judge-3').getAttribute('aria-label'),/Reviewer 3/);
 assert.match($('saved').textContent,/For · Planner/);assert.match($('saved').textContent,/我的答辯人/);
 $('agentName').value='草稿 · Reviewer';$('agentName').dispatchEvent(new w.Event('input'));
 w.AtlasI18n.setLanguage('zh-Hant');await tick();
 assert.equal($('agentName').value,'草稿 · Reviewer');$('dismiss').click();
 assert.equal(w.localStorage.getItem(key),snapshot);
 assert.equal(seat('pro-scout').querySelector('strong').textContent,'支持方・立論員');
 w.AtlasI18n.setLanguage('en');await tick();
 let strikes=0;d.querySelector('.court').addEventListener('arena-strike',()=>strikes++);
 $('gavel').click();$('gavel').click();
 assert.ok($('languageCheck').open);
 assert.match($('languageMatch').textContent,/Different from the interface/);
 assert.equal(d.querySelector('#languageCheck input:checked').value,'zh-Hant');
 $('cancelLanguage').click();assert.equal(posts.length,0);assert.equal(strikes,0);
 $('gavel').click();$('confirmLanguage').click();$('confirmLanguage').click();
 assert.equal(posts.length,1);assert.equal(posts[0].language,'zh-Hant');assert.equal(strikes,1);
 w.AtlasI18n.setLanguage('zh-Hant');
 assert.equal($('gavel').getAttribute('aria-busy'),'true');assert.equal(d.querySelector('.court').dataset.cue,'');
 unlock();await tick();await tick();
 assert.equal(count('jury'),1);assert.equal(d.querySelector('.court').dataset.cue,'review');
 assert.match($('record').textContent,/調閱校正 · 有效 0 · 無效 1/);
 assert.match($('record').textContent,/原紀錄會保留/);
 w.AtlasI18n.setLanguage('en');await tick();
 assert.match($('record').textContent,/Lookup adjusted · accepted 0 · unknown 1/);
 assert.match($('record').textContent,/Reuse the setup/);
 assert.equal($('record').querySelector('[data-debater]').textContent,'For · Researcher');
 w.AtlasI18n.setLanguage('zh-Hant');await tick();
 const archive=JSON.stringify(hearing);$('seatAll').click();assert.equal(count('jury'),3);assert.equal(posts.length,1);
 assert.equal(JSON.stringify(hearing),archive);assert.equal($('startReview').disabled,false);
 w.AtlasI18n.setLanguage('en');
 $('startReview').click();$('startReview').click();await tick();await tick();
 assert.equal(posts[1].language,'zh-Hant');w.AtlasI18n.setLanguage('zh-Hant');await tick();
 assert.equal(posts.length,2);assert.deepEqual(Object.keys(posts[1].seats),['judge-1','judge-2','judge-3']);
 assert.ok($('seatAll').hidden&&$('startReview').hidden&&$('gavel').disabled);
 assert.notEqual(d.querySelector('.court').dataset.cue,'gavel');
 assert.equal($('openEvents').hasAttribute('aria-busy'),false);
});
test('Incremental English updates preserve an open source section and its focused control',async t=>{
 const dom=new JSDOM('<main id="record"></main>',{url:'http://localhost/',runScripts:'outside-only',pretendToBeVisual:true});t.after(()=>dom.window.close());const w=dom.window,d=w.document;
 for(const file of ['i18n.js','arena-i18n.js','arena-updates.js'])w.eval(fs.readFileSync('dist/'+file,'utf8'));
 const render=()=>{const fragment=d.createDocumentFragment(),detail=d.createElement('details'),button=d.createElement('button');detail.dataset.key='packet';button.textContent='關閉';detail.append(button);fragment.append(detail);w.ArenaUpdates.reconcile(d.querySelector('main'),fragment);};
 render();w.AtlasI18n.setLanguage('en');await tick();const original=d.querySelector('details'),button=d.querySelector('button');original.open=true;button.focus();assert.equal(button.textContent,'Close');
 render();assert.equal(d.querySelector('details'),original);assert.equal(d.activeElement,button);assert.equal(original.open,true);assert.equal(button.textContent,'Close');
});
test('Returning to an unchanged stock preview reuses its layout scope; a new version invalidates it',async t=>{
 const dom=new JSDOM(fs.readFileSync('dist/arena.html','utf8'),{url:'http://localhost/arena/court',runScripts:'outside-only'});t.after(()=>dom.window.close());const w=dom.window,d=w.document,scopes=[];
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};w.HTMLDialogElement.prototype.close=function(){this.open=false;this.dispatchEvent(new w.Event('close'));};
 w.ArenaScene={mount:()=>null,galaxy(host,data,config){scopes.push(config.scope);return {dispose(){},select(){}};}};
 w.eval(fs.readFileSync('dist/arena-live.js','utf8'));let version=1,time=0;
 const live=w.ArenaLive.mount({seatName:x=>x,api:async url=>({instrument:new URL(url,'http://localhost').searchParams.get('instrument'),as_of:String(++time),wiki_version:version,sources:[{id:'E1',title:'Source',text:'Evidence'}],context:[]})});
 for(const stock of ['NASDAQ:TSLA','NASDAQ:NVDA','NASDAQ:TSLA']){await live.preview(stock);d.querySelector('#newsBook').click();d.querySelector('#closeGalaxy').click();}
 assert.equal(scopes[0],scopes[2]);assert.notEqual(scopes[0],scopes[1]);version++;await live.preview('NASDAQ:TSLA');d.querySelector('#newsBook').click();assert.notEqual(scopes[0],scopes[3]);
});
test('empty court, audition, drag to seat, cancel move, remove, keyboard setup and gavel',async t=>{
  const dom=new JSDOM(fs.readFileSync('dist/arena.html','utf8'),{url:'http://localhost/arena?instrument=NASDAQ:NVDA',runScripts:'outside-only'});
  t.after(()=>dom.window.close());const w=dom.window,d=w.document,$=id=>d.getElementById(id);
  w.HTMLDialogElement.prototype.show=w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};w.HTMLDialogElement.prototype.close=function(){this.open=false;};
  w.HTMLElement.prototype.scrollIntoView=()=>{};Object.defineProperty(w,"crypto",{value:{randomUUID}});
  const catalog={adapters:[{id:'codex',models:['test-model'],available:true,name:'Codex',connection:'host'},{id:'gemini',name:'Gemini CLI',available:false,manualModel:true,models:[],connection:'Gemini CLI'}]};
  const posts=[];let result=null;
  w.fetch=async(path,opts={})=>{
    let body={};
    if(path.endsWith('/arena/catalog'))body=catalog;
    if(path.endsWith('/context/catalog'))body={instruments:[]};
    if(path.endsWith('/runs'))body={runs:result?[result]:[]};
    if(path.endsWith('/start')){
      const req=JSON.parse(opts.body);posts.push(req);
      result={...req,status:'completed',packet:{as_of:'test',sources:[],context:[]},turns:[],verdicts:[]};body=result;
    }
    if(path.includes('/run?'))body=result;
    return {ok:true,json:async()=>body};
  };
  // jsdom v16 lacks DragEvent/DataTransfer. Drive the installed drop handler directly.
  const drops=new WeakMap(),listen=w.HTMLElement.prototype.addEventListener;
  w.HTMLElement.prototype.addEventListener=function(type,fn,...args){
    if(type==='drop')drops.set(this,fn);
    return listen.call(this,type,fn,...args);
  };
  w.eval(fs.readFileSync('dist/arena-models.js','utf8'));
  w.eval(fs.readFileSync('dist/arena-live.js','utf8'));
  w.eval(fs.readFileSync('dist/arena.js','utf8'));await tick();
  const seat=id=>d.querySelector('[data-seat="'+id+'"]');
  const submit=()=>$('binding').dispatchEvent(new w.Event('submit',{cancelable:true}));
  function drop(node,p){
    drops.get(node)({preventDefault(){},dataTransfer:{getData:()=>JSON.stringify(p)}});
  }
  assert.equal(d.querySelectorAll('.seat').length,11);assert.equal(d.querySelectorAll('.occupant').length,0);
  const cue=()=>d.querySelector('.court').dataset.cue;
  assert.equal(cue(),'both');assert.equal($('gavel').disabled,true);assert.equal(posts.length,0);
  drop(seat('pro-scout'),{avatar:'planner'});assert.equal($('soul').open,true);
  assert.equal($('authSetup').open,false);assert.match($('authCommand').textContent,/codex login/);
  $('runtime').value='gemini';$('runtime').dispatchEvent(new w.Event('change'));
  assert.equal($('authSetup').open,true);assert.match($('authHint').textContent,/agy models/);assert.match($('authLink').href,/antigravity/);
  $('manualModel').value='custom-id';await $('refresh').onclick();assert.equal($('manualModel').value,'custom-id');
  $('runtime').value='codex';$('runtime').dispatchEvent(new w.Event('change'));
  $('agentName').value='Aria';submit();assert.equal(cue(),'con');
  assert.match(seat('pro-scout').textContent,/Aria/);assert.match($('saved').textContent,/Aria/);
  drop(seat('con-scout'),{avatar:'planner',from:'pro-scout',name:'Aria',runtime:'codex',model:'test-model'});
  $('dismiss').click();assert.match(seat('pro-scout').textContent,/Aria/);assert.match(seat('con-scout').textContent,/空席/);
  drop($('library'),{avatar:'planner',from:'pro-scout'});assert.match(seat('pro-scout').textContent,/空席/);
  $('saved').querySelector('button').click();assert.equal($('soul').open,true);submit();seat('con-lead').click();submit();assert.match(seat('con-lead').textContent,/Aria/);assert.equal(cue(),'pro');
  for(const s of [...d.querySelectorAll('.seat')].map(n=>n.dataset.seat).filter(s=>!['con-lead','judge-2','judge-3'].includes(s))){seat(s).click();submit();}
  $('editTopic').click();$('topic').value='Does the filing support the claim?';$('boardEditor').dispatchEvent(new w.Event('submit',{cancelable:true}));
  assert.equal(cue(),'gavel');assert.equal($('gavel').disabled,false);
  $('gavel').click();assert.equal(posts.length,0);
  assert.equal(d.querySelector('#languageCheck input:checked').value,'en');
  d.querySelector('#languageCheck input[value="zh-Hant"]').click();
  assert.match($('languagePolicy').textContent,/翻譯/);
  $('confirmLanguage').click();assert.equal(posts[0].topicLanguage,'en');assert.equal(posts[0].language,'zh-Hant');
  assert.equal(cue(),'');$('gavel').click();await tick();
  assert.equal(posts.length,1);assert.equal(posts[0].instrument,'NASDAQ:NVDA');assert.equal(Object.keys(posts[0].seats).length,9);
  assert.match($('record').textContent,/已結束/);
});

test('news and Wiki books show the sealed graph, a read highlights its nodes, observer asks about the selected hearing',async t=>{
  const dom=new JSDOM(fs.readFileSync('dist/arena.html','utf8'),{url:'http://localhost/arena/court',runScripts:'outside-only'});
  t.after(()=>dom.window.close());const w=dom.window,$=id=>w.document.getElementById(id);
  w.HTMLDialogElement.prototype.show=w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false};
  w.eval(fs.readFileSync('dist/arena-models.js','utf8'));
  w.eval(fs.readFileSync('dist/arena-live.js','utf8'));
  const packet={sources:[{id:'E1',revision:'original-A',title:'Orders',text:'Orders rose.'},{id:'E2',revision:'original-B',title:'Sales',text:'Sales fell.'}],
    context:[{layer:'News Graph',id:'EDGE-2',statement:'shared entity',sources:['E1','E2']},
      {layer:'L1',id:'L1-op',statement:'Sales outlook',sources:['E2']}],wiki_version:7,graph_snapshot:'snapshot1'};
  const asks=[];
  const live=w.ArenaLive.mount({seatName:id=>id,api:async(path,body)=>{asks.push([path,body]);return {answer:'The opposition checked sales.'};}});
  const r={id:'sample',topic:'Sales?',status:'running',phase:'rebuttal',packet,seats:{'pro-lead':{model:'fixture',runtime:'codex'}},
    events:[{seq:1,kind:'read',phase:'rebuttal',seat:'con-challenger',at:new Date().toISOString(),book:'wiki',ids:['K2']}],turns:[]};
  live.render(r);$('wikiBook').click();
  assert.equal($('galaxy').open,true);assert.equal($('constellation').querySelectorAll('circle').length,2);
  assert.equal($('constellation').querySelectorAll('.hit').length,1);assert.match($('nodeDetail').textContent,/L1-op/);
  $('closeGalaxy').click();$('newsBook').click();assert.equal($('constellation').querySelectorAll('line').length,1);
  $('closeGalaxy').click();$('eventLog').querySelector('button').click();assert.match($('galaxyTitle').textContent,/Wiki/);
  $('closeGalaxy').click();$('observerTab').click();assert.equal($('observerPane').hidden,false);
  $('observerQuestion').value='Which sources?';await $('observerForm').onsubmit({preventDefault(){}});
  assert.equal(asks[0][1].id,'sample');assert.match($('observerMessages').textContent,/checked sales/);
  live.render({...r,id:'another',events:[]});assert.equal($('observerMessages').textContent,'');
});

test('switching into the court preserves header and the original mode controls, including browser back',async()=>{
  const dom=new JSDOM('<header id="workbenchHeader"><button id="openSearch"></button><button id="openResults"></button><button id="relationOpen"></button></header><div id="workbenchModes" class="mode-tabs"><button id="modeNetwork" class="active"></button><button id="modeTimeline" hidden></button><button id="modeWiki"></button><button id="modeArena"></button></div><main id="stage"><div id="graphTools"></div></main><section hidden id="wikiPanel"><button id="wikiArena"></button></section>',{url:'http://localhost/',runScripts:'outside-only'});
  try{
    const w=dom.window,$=id=>w.document.getElementById(id),header=$('workbenchHeader'),modes=$('modeArena').parentElement;
    w.getComputedStyle=node=>node.style;const errors=[];w.addEventListener('error',e=>errors.push(e.message));
    // jsdom 16 rewrites message.source during dispatch. Deliver a browser-shaped event to the registered listener.
    let deliverFrameMessage;
    const listen=w.addEventListener.bind(w);
    w.addEventListener=(type,fn,...args)=>{if(type==='message')deliverFrameMessage=fn;return listen(type,fn,...args);};
    const showWiki=shown=>{$('wikiPanel').hidden=!shown;w.dispatchEvent(new w.Event('atlas-wiki-visibility'));};
    w.AtlasWiki={show:()=>showWiki(true),hide:()=>showWiki(false)};
    $('modeWiki').onclick=w.AtlasWiki.show;
    w.eval(fs.readFileSync('dist/arena-shell.js','utf8'));
    $('modeWiki').click();
    assert.equal(w.location.hash,'#wiki');assert.equal($('modeWiki').getAttribute('aria-pressed'),'true');
    $('modeNetwork').click();
    assert.equal($('wikiPanel').hidden,true);assert.equal(w.location.hash,'');assert.equal(modes.previousElementSibling,header);
    $('modeArena').click();
    assert.equal(w.location.pathname,'/arena');assert.equal($('arenaPanel').hidden,false);assert.equal(modes.previousElementSibling,header);
    assert.deepEqual(errors,[]);assert.equal($('workbenchHeader'),header);assert.equal($('modeArena').getAttribute('aria-pressed'),'true');
    const frame=$('arenaPanel').querySelector('iframe');
    const packet={origin:w.location.origin,data:{arenaStock:'NASDAQ:NVDA',arenaRun:'sample-run'}};
    deliverFrameMessage({...packet,source:w});
    assert.equal(new URL(w.location.href).searchParams.get('instrument'),null);
    deliverFrameMessage({...packet,source:frame.contentWindow});
    assert.equal(new URL(w.location.href).searchParams.get('instrument'),'NASDAQ:NVDA');assert.equal(new URL(w.location.href).searchParams.get('run'),'sample-run');
    w.history.replaceState({},'','/');w.dispatchEvent(new w.PopStateEvent('popstate'));
    assert.equal($('arenaPanel').hidden,true);assert.equal(modes.previousElementSibling,header);assert.equal($('modeNetwork').getAttribute('aria-pressed'),'true');
    w.AtlasWikiContext={confirmedSearch:()=>({instrument:'NASDAQ:NVDA'}),visible:()=>{}};
    $('modeArena').click();
    assert.equal(new URL(w.location.href).searchParams.get('run'),'sample-run');
    w.history.replaceState({},'','/arena?instrument=NASDAQ%3ANVDA&run=other');w.dispatchEvent(new w.PopStateEvent('popstate'));
    assert.equal(new URL(frame.src).searchParams.get('run'),'other');
    w.AtlasArenaShell.checkRevision('build-1');w.AtlasArenaShell.checkRevision(null);
    assert.ok($('arenaUpdate').hidden);
    w.AtlasArenaShell.checkRevision('build-2');assert.ok(!$('arenaUpdate').hidden);
    assert.match($('arenaUpdate').textContent,/重新載入/);
    assert.equal(new URL(w.location.href).searchParams.get('run'),'other');
    assert.deepEqual(errors,[]);
    await tick(); // Let the background stock notification settle before closing its window.
  }finally{dom.window.close();}
});

test('Given two stock previews in flight, the later selection owns the visible graph even if the old response finishes last',async t=>{
 const dom=new JSDOM(fs.readFileSync('dist/arena.html','utf8'),{url:'http://localhost/arena/court',runScripts:'outside-only'});
 t.after(()=>dom.window.close());const w=dom.window,$=id=>w.document.getElementById(id);
 w.HTMLDialogElement.prototype.show=w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
 w.eval(fs.readFileSync('dist/arena-live.js','utf8'));
 const pending={};const live=w.ArenaLive.mount({seatName:x=>x,api:path=>new Promise(resolve=>{pending[new URL(path,'http://localhost').searchParams.get('instrument')]=resolve;})});
 const first=live.preview('NASDAQ:NVDA'),second=live.preview('NASDAQ:TSLA');
 pending['NASDAQ:TSLA']({sources:[{id:'E1',title:'Tesla',text:'Latest selection'}],context:[]});await second;
 pending['NASDAQ:NVDA']({sources:[{id:'E1',title:'Nvidia',text:'Late previous stock'}],context:[]});await first;
 $('newsBook').click();assert.match($('nodeDetail').textContent,/Tesla/);assert.doesNotMatch($('nodeDetail').textContent,/Nvidia/);
 assert.match($('galaxyScope').textContent,/標的資料庫/);
 await live.preview('');assert.equal($('graphNodes').childElementCount,0);
});

test('Given an archived hearing, reuse creates a draft; partial debate then admits reviewers without editing the sealed speakers',async t=>{
 const dom=new JSDOM(fs.readFileSync('dist/arena.html','utf8'),{url:'http://localhost/arena/court?instrument=NASDAQ:TSLA',runScripts:'outside-only'});t.after(()=>dom.window.close());
 const w=dom.window,d=w.document,$=id=>d.getElementById(id);w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false};w.HTMLElement.prototype.scrollIntoView=()=>{};Object.defineProperty(w,'crypto',{value:{randomUUID}});
 const p=avatar=>({avatar,name:avatar,runtime:'codex',model:'test-model',persona:'Keep exact evidence',weight:1});
 const archived={id:'archived',instrument:'NASDAQ:TSLA',topic:'Which evidence supports TSLA?',status:'completed',seats:{'pro-lead':p('lead'),'con-challenger':p('challenger')},packet:{sources:[],context:[],as_of:'fixture'},turns:[],events:[],verdicts:[]};
 let active=archived;const posts=[];
 w.fetch=async(url,opts={})=>{let data={};if(url.endsWith('/catalog'))data=url.includes('/arena/')?{adapters:[{id:'codex',models:['test-model'],available:true,name:'Codex'}]}:{instruments:[{instrument:'NASDAQ:TSLA'}]};if(url.endsWith('/runs'))data={runs:[active]};if(url.includes('/run?'))data=active;if(opts.body){const body=JSON.parse(opts.body);posts.push({url,body});if(url.endsWith('/start'))active={...archived,...body,status:'awaiting_review',phase:'awaiting_review'};if(url.endsWith('/review'))active={...active,status:'completed',seats:{...active.seats,...body.seats}};data=active;}return {ok:true,json:async()=>data};};
 for(const file of ['arena-models.js','arena-live.js','arena.js'])w.eval(fs.readFileSync('dist/'+file,'utf8'));await tick();
 $('history').value='archived';$('history').dispatchEvent(new w.Event('change'));await tick();
 const clone=JSON.stringify(archived);d.querySelector('[data-drop-zone=con]').click();assert.match($('notice').textContent,/封存庭次/);
 await $('reuseRun').onclick();assert.equal($('gavel').disabled,false,'one actor per side suffices');assert.equal($('topic').value,archived.topic);
 $('gavel').click();await $('confirmLanguage').onclick();await tick();assert.equal(posts[0].body.protocol,3);assert.equal(Object.keys(posts[0].body.seats).length,2);assert.match($('ready').textContent,/加入一至三位評審/);assert.equal(d.querySelector('.court').dataset.cue,'judge');assert.equal($('gavel').disabled,true);
 d.querySelector('[data-seat="pro-lead"]').click();assert.equal($('model').disabled,true);$('dismiss').click();
 d.querySelector('[data-drop-zone=judge]').click();assert.equal($('model').disabled,false);$('binding').dispatchEvent(new w.Event('submit',{cancelable:true}));assert.equal($('gavel').disabled,true);
 let strikes=0;d.querySelector('.court').addEventListener('arena-strike',()=>strikes++);
 $('gavel').click();await $('gavel').onclick();assert.equal(posts.length,1);
 await $('startReview').onclick();await tick();assert.equal(posts[1].url,'/api/arena/review');assert.deepEqual(Object.keys(posts[1].body.seats),['judge-1']);assert.equal(JSON.stringify(archived),clone);assert.equal(posts.length,2);assert.equal(strikes,0);
});

test('Given a delayed TSLA start response, switching to NVDA keeps the new stock and its own draft',async t=>{
 const dom=new JSDOM(fs.readFileSync('dist/arena.html','utf8'),{url:'http://localhost/arena/court?instrument=NASDAQ:TSLA',runScripts:'outside-only'});t.after(()=>dom.window.close());const w=dom.window,d=w.document,$=id=>d.getElementById(id);
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false};Object.defineProperty(w,'crypto',{value:{randomUUID}});
 const profile={avatar:'lead',name:'Agent',runtime:'codex',model:'test-model'};w.localStorage.setItem('stocknexus.arena.v1.NASDAQ:TSLA',JSON.stringify({topic:'TSLA draft',seats:{'pro-lead':profile,'con-lead':profile}}));w.localStorage.setItem('stocknexus.arena.v1.NASDAQ:NVDA',JSON.stringify({topic:'NVDA draft',seats:{},requestId:'keep-nvda-request'}));
 let resolveStart,run;w.fetch=async(url,options={})=>{let data={};if(url.endsWith('/arena/catalog'))data={adapters:[{id:'codex',available:true,models:['test-model'],name:'Codex'}]};if(url.endsWith('/context/catalog'))data={instruments:[{instrument:'NASDAQ:TSLA'},{instrument:'NASDAQ:NVDA'}]};if(url.endsWith('/runs'))data={runs:run?[run]:[]};if(url.includes('/run?'))data=run;if(url.endsWith('/start'))return new Promise(resolve=>{resolveStart=()=>{run={...JSON.parse(options.body),status:'completed',turns:[],events:[],verdicts:[],packet:{sources:[],context:[]}};resolve({ok:true,json:async()=>run});};});return {ok:true,json:async()=>data};};
 for(const file of ['arena-models.js','arena-live.js','arena.js'])w.eval(fs.readFileSync('dist/'+file,'utf8'));await tick();$('gavel').click();const pending=$('confirmLanguage').onclick();$('instrument').value='NASDAQ:NVDA';$('instrument').dispatchEvent(new w.Event('change'));resolveStart();await pending;await tick();
 assert.equal($('instrument').value,'NASDAQ:NVDA');assert.equal($('instrument').disabled,false);assert.equal($('topic').value,'NVDA draft');assert.equal(JSON.parse(w.localStorage.getItem('stocknexus.arena.v1.NASDAQ:NVDA')).requestId,'keep-nvda-request');assert.equal(JSON.parse(w.localStorage.getItem('stocknexus.arena.v1.NASDAQ:TSLA')).requestId,undefined);
 const select=value=>{$('instrument').value=value;$('instrument').dispatchEvent(new w.Event('change'));};
 select('NASDAQ:TSLA');$('gavel').click();const second=$('confirmLanguage').onclick();select('NASDAQ:NVDA');select('NASDAQ:TSLA');$('editTopic').click();$('topic').value='Newer TSLA draft';$('boardEditor').dispatchEvent(new w.Event('submit',{cancelable:true}));resolveStart();await second;await tick();
 assert.equal($('topic').value,'Newer TSLA draft');assert.equal(JSON.parse(w.localStorage.getItem('stocknexus.arena.v1.NASDAQ:TSLA')).topic,'Newer TSLA draft');assert.equal($('instrument').disabled,false);
});

test('the stock book stays browsable during a hearing and the event reopens only its frozen evidence',async t=>{
  const dom=new JSDOM(fs.readFileSync('dist/arena.html','utf8'),{url:'http://localhost/arena/court',runScripts:'outside-only'});
  t.after(()=>dom.window.close());
  const w=dom.window,$=id=>w.document.getElementById(id);
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
  w.HTMLDialogElement.prototype.close=function(){this.open=false;this.dispatchEvent(new w.Event('close'));};
  let drawn=0;
  w.ArenaScene={mount:()=>null,galaxy(host,data){drawn=data.nodes.length;return {dispose(){},select(){}};}};
  w.eval(fs.readFileSync('dist/arena-live.js','utf8'));
  const nodes=Array.from({length:171},(_,i)=>({id:'revision-'+i,label:'Opinion '+i,text:'Detail '+i,kind:i===170?'L2':'Claim',layer:i===170?'L2':'L1'}));
  const library={instrument:'NASDAQ:NVDA',sources:[],context:[],library:{news:{nodes:[],links:[],total:0},wiki:{nodes,links:[['revision-170','revision-2']],total:171}}};
  const picks=[];
  const live=w.ArenaLive.mount({api:async()=>library,seatName:x=>x,materials:()=>picks,toggleMaterial:(book,id)=>picks.push({book,id})});
  await live.preview(library.instrument);$('wikiBook').click();
  assert.equal(drawn,171);assert.equal($('graphNodes').childElementCount,60);
  $('bookNext').click();assert.match($('bookPage').value,/2 \/ 3/);
  $('bookSearch').value='Opinion 170';$('bookSearch').dispatchEvent(new w.Event('input'));
  assert.equal($('graphNodes').childElementCount,1);$('graphNodes').firstChild.click();$('nodeDetail').querySelector('button').click();
  assert.deepEqual(picks,[{book:'wiki',id:'revision-170'}]);$('closeGalaxy').click();
  live.render({id:'hearing',instrument:library.instrument,status:'completed',seats:{'pro-lead':{runtime:'codex',model:'fixture'}},turns:[],
    packet:{instrument:library.instrument,sources:[],context:[{id:'revision-2',layer:'L1',statement:'Frozen claim',sources:[]}]},
    events:[{seq:1,kind:'read',phase:'prepare',seat:'pro-scout',at:new Date().toISOString(),book:'wiki',ids:['K1']}]});
  $('wikiBook').click();assert.equal($('bookScope').value,'library');assert.equal(drawn,171);
  assert.equal($('nodeDetail').querySelector('button'),null);$('closeGalaxy').click();
  $('eventLog').querySelector('button').click();assert.equal($('bookScope').value,'hearing');assert.equal(drawn,1);
  assert.match($('nodeDetail').textContent,/Frozen claim/);
});

test('An English issue keeps the same translated title, findings and chart when the toolbar switches to Chinese',async t=>{
 const w=new JSDOM(fs.readFileSync('dist/arena.html','utf8'),{url:'http://localhost/arena/court?instrument=NASDAQ:NVDA',runScripts:'outside-only',pretendToBeVisual:true}).window;
 t.after(()=>w.close());
 const $=id=>w.document.getElementById(id);
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
 w.HTMLDialogElement.prototype.close=function(){this.open=false;};
 w.matchMedia=()=>({matches:true});
 const claim={id:'C1',statement:'Orders rose',reason:'Order book',citations:[]};
 const review={seat:'judge-1',claim:'C1',reason:'Confirmed',scores:{credibility:2,logic:2,rebuttal:2,completeness:2},finding:'supported',citations:[]};
 const run={id:'english-issue',status:'completed',phase:'judge',topic:'訂單成長嗎？',language:'en',topicLanguage:'zh-Hant',boardTopic:'Did orders grow?',
  instrument:'NASDAQ:NVDA',packet:{sources:[],context:[]},events:[],seats:{
    'pro-scout':{avatar:'scout',runtime:'codex',model:'fixture',name:'A'},
    'judge-1':{avatar:'judge',runtime:'codex',model:'fixture',name:'B'}},turns:[
    {seat:'pro-scout',phase:'opening',status:'done',claim},
    {seat:review.seat,phase:'judge',status:'done',reviews:[review],edition:{chart:'rounds',focus:'C1'}}],
  verdicts:[{claim:'C1',votes:{supported:1},finding:'supported',reviews:[review]}]};
 const calls=[];
 w.fetch=async(url,options)=>{calls.push(options?.method||'GET');return {ok:true,json:async()=>url.includes('/run?')?run:url.includes('/catalog')?{instruments:[],adapters:[]}:{runs:[run]}};};
 for(const file of ['i18n.js','arena-i18n.js','arena-models.js','arena-live.js','arena-edition.js','arena-progress.js','arena.js'])w.eval(fs.readFileSync('dist/'+file,'utf8'));
 await tick();w.AtlasI18n.setLanguage('en');await tick();
 $('history').value=run.id;await $('history').onchange();await tick();
 assert.equal($('notice').textContent,'');
 w.ArenaEdition.open();
 assert.ok($('edition').open);
 const paper=$('paper').textContent;
 assert.match(paper,/The Arena Ledger/);assert.match(paper,/Opening/);assert.match(paper,/Did orders grow/);
 assert.equal($('topicInk').textContent,run.boardTopic);assert.equal($('topic').value,run.topic);
 w.AtlasI18n.setLanguage('zh-Hant');await tick();
 assert.equal($('paper').lang,'en');assert.equal($('paper').textContent,paper);
 assert.equal($('topicInk').textContent,run.boardTopic);assert.equal($('roundBoard').textContent,'Completed');
 assert.match($('saveEdition').textContent,/另存/);assert.match($('closeEdition').textContent,/關閉/);
 delete run.boardTopic;w.ArenaEdition.render(run);
 assert.match($('paper').textContent,/Translation unavailable/);assert.match($('paper').textContent,/訂單成長嗎/);
 assert.ok(calls.every(m=>m==='GET'));
});
