// Shipped event handlers and asynchronous API boundaries; layout is covered by the browser journey.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {JSDOM}=require('jsdom');
const tick=()=>new Promise(resolve=>setTimeout(resolve,10));
async function until(check){const end=Date.now()+4000;while(!check()){assert.ok(Date.now()<end,'Timed out waiting for UI');await tick();}}
const read=name=>fs.readFileSync('dist/'+name,'utf8');

test('two selectors resolve independent document and mixed Wikis and use confirmed News as the default on reopen',async()=>{
  const w=new JSDOM('<button id="modeNetwork"></button><button id="modeTimeline"></button><button id="relationOpen"></button>',{url:'http://fixture.local/',runScripts:'outside-only',pretendToBeVisual:true}).window;
  const $=id=>w.document.getElementById(id),noop=()=>{},stub=new Proxy({},{get:()=>noop});
  w.HTMLDialogElement.prototype.close=function(){this.open=false;};
  Object.assign(w,{AtlasWikiContext:{selection:()=>({articles:[],search:{instrument:'NASDAQ:NVDA',ticker:'NVDA'}}),confirmedSearch:()=>({instrument:'NASDAQ:NVDA',ticker:'NVDA'}),visible:noop},
    AtlasUI:{...stub,labelIcon:n=>n},AtlasWikiTimeline:{initWindow:()=>stub,create:()=>stub},AtlasWikiLayout:{init:()=>stub},requestAnimationFrame:noop});
  w.eval(read('i18n.js'));w.eval(read('adaptive-poll.js'));w.eval(read('wiki-cache.js'));
  const calls=[],catalog={writable:true,bridge_ready:true,news_databases:[{instrument:'NASDAQ:NVDA',articles:1}],document_collections:[{id:'research',sources:{notes:2}}],instruments:[{instrument:'NASDAQ:NVDA',version:1,label:'NASDAQ:NVDA'}]};
  w.fetch=async(url,options)=>{
    const body=options?.body?JSON.parse(options.body):null,p=new w.URL(url,w.location),action=p.pathname.split('/').at(-1),ident=p.searchParams.get('instrument');
    calls.push({action,body});let value;
    if(action==='status')value=catalog;
    else if(action==='models')value={models:[{id:'fixture',name:'Fixture',reasoning:[{reasoningEffort:'low'}]}],default_model:'fixture'};
    else if(action==='workspace'){
      value={instrument:'RESEARCH:'+(body.stock?'MIXED':'DOCUMENTS'),inputs:{stock:body.stock||null,collection:body.collection},label:[body.stock,body.collection].filter(Boolean).join(' + ')};
      if(!catalog.instruments.some(r=>r.instrument===value.instrument))catalog.instruments.push({...value,version:0});
    }else if(action==='jobs')value={jobs:[],classification_jobs:[],version:0,config:{enabled:false,model:'fixture',strategy:'lexical'},coverage:{scope_total:0,scope_done:0,scope_pending:0}};
    else if(action==='graph')value={instrument:ident,version:0,versions:[],nodes:[],edges:[],total_nodes:0,taxonomy:{terms:[]},opinion_index:[],histories:{},perspectives:{categories:{},theses:[],total_theses:0}};
    else if(action==='range-counts')value={selected:0,pending:0,reused:0};
    else throw Error('Unexpected '+url);
    return {ok:true,json:async()=>JSON.parse(JSON.stringify(value))};
  };
  const change=(id,value)=>{$(id).value=value;$(id).dispatchEvent(new w.Event('change',{bubbles:true}));};
  try{
    w.eval(read('wiki-view.js'));await w.AtlasWiki.show();
    assert.equal(w.AtlasWiki.runtime.state().instrument,'NASDAQ:NVDA',$('wikiStatus').textContent);
    change('wikiInstrument','');await tick();change('wikiDocuments','research');
    await until(()=>w.AtlasWiki.runtime.state().instrument==='RESEARCH:DOCUMENTS'&&!$('wikiStart').disabled);
    assert.equal($('wikiInstrument').value,'');assert.equal($('wikiDocuments').value,'research');assert.ok($('wikiScope').disabled);
    assert.equal(w.AtlasWiki.sourceInstrument(),'');
    assert.match($('wikiInputNote').textContent,/不需要股票/);
    w.AtlasWiki.hide();await w.AtlasWiki.show();
    assert.equal(w.AtlasWiki.runtime.state().instrument,'NASDAQ:NVDA','News owns the default on entry');
    change('wikiDocuments','research');
    await until(()=>w.AtlasWiki.runtime.state().instrument==='RESEARCH:MIXED'&&!$('wikiStart').disabled);
    assert.match($('wikiInputNote').textContent,/獨立的混合 Wiki/);
    assert.equal(w.AtlasWiki.sourceInstrument(),'NASDAQ:NVDA');
    w.AtlasI18n.setLanguage('en');assert.match($('wikiInputNote').textContent,/separate mixed Wiki/);
    change('wikiDocuments','');await until(()=>w.AtlasWiki.runtime.state().instrument==='NASDAQ:NVDA');
    assert.equal($('wikiScope').disabled,false);
    assert.deepEqual(calls.filter(c=>c.action==='workspace').map(c=>c.body),[{stock:'',collection:'research'},{stock:'NASDAQ:NVDA',collection:'research'}]);
    assert.ok(calls.every(c=>!['plan','configure'].includes(c.action)),'selection alone cannot start inference');
    w.AtlasProjectCatalog=[{id:'A'.repeat(20),name:'Project A'}];w.dispatchEvent(new w.Event('atlas-project-catalog'));assert.ok(![...$('wikiDocuments').options].some(o=>o.value.startsWith('PROJECT:')),'Projects have their own explicit Wiki mode, not a news document binding');

  }finally{w.AtlasWiki?.hide();await tick();w.close();}
});

test('native Project shell shares global modes and keeps the same mounted workbench',async()=>{
 const w=new JSDOM('<div id="workbenchModes"><button id="modeNetwork"></button><button id="modeDocuments"></button><button id="modeWiki"></button><button id="modeArena"></button></div><section id="wikiPanel" hidden><header class="wiki-header"></header><div class="wiki-layout"><aside id="wikiControls"></aside></div></section><section id="projectWorkbench"><aside id="projectLeft"></aside></section>',{url:'http://fixture.local/',runScripts:'outside-only',pretendToBeVisual:true}).window;
 const $=id=>w.document.getElementById(id),shows=[];
 Object.assign(w,{ResizeObserver:class{observe(){}},AtlasProjects:{context:()=>({id:'A'}),show:async mode=>shows.push(mode),hide(){}},AtlasWiki:{hide(){$('wikiPanel').hidden=true;}},fetch:async()=>({ok:true,json:async()=>({projects:[]})})});
 try{w.eval(read('document-shell.js'));$('modeDocuments').click();await tick();assert.equal($('documentsPanel').querySelector('iframe'),null);assert.equal($('modeDocuments').getAttribute('aria-pressed'),'true');$('modeWiki').click();await tick();assert.deepEqual(shows,['documents']);assert.equal($('documentsPanel').hidden,true,'Wiki click leaves documents and is not hijacked by the selected Project');$('modeNetwork').click();assert.equal($('documentsPanel').hidden,true);}finally{w.close();}
});

test('global tasks collect all stores, rotate vertically, pause on hover and translate status',async()=>{
  const w=new JSDOM('<header id="workbenchHeader"><select id="language"></select></header><nav id="workbenchModes"><button id="modeArena"></button><button id="modeNetwork"></button><button id="modeWiki"></button><button id="modeDocuments"></button></nav>',{url:'http://fixture.local/',runScripts:'outside-only',pretendToBeVisual:true}).window;
  const intervals=new Map();let language='zh-Hant';
  Object.assign(w,{AbortSignal,matchMedia:()=>({matches:false}),setInterval:(fn,ms)=>intervals.set(ms,fn),
    AtlasI18n:{language:()=>language},AtlasRuntime:{activity:()=>({search:true,relations:true,saving:true,ticker:'NVDA'})}});
  w.fetch=async url=>({ok:true,json:async()=>url.includes('/arena/')?{runs:[{id:'arena',status:'running',topic:'Outlook'}]}:{tasks:[
    {id:'w',kind:'wiki',status:'running',label:'NASDAQ:NVDA'},
    {id:'d',kind:'documents',status:'running',label:'research',done:1,total:10}
  ]}});
  try{
    w.eval(read('adaptive-poll.js'));w.eval(read('background-tasks.js'));
    await until(()=>w.document.querySelectorAll('.task-list li').length===6);
    const box=w.document.querySelector('#backgroundTasks'),rail=box.querySelector('.task-rail');
    assert.equal(w.document.querySelectorAll('#workbenchModes button[aria-busy=true]').length,4);
    w.AtlasRuntime.activity=()=>({});
    w.AtlasBackgroundTasks.draw();
    assert.equal(w.document.querySelector('#modeNetwork').hasAttribute('aria-busy'),false);
    assert.equal(w.document.querySelectorAll('#workbenchModes button[aria-busy=true]').length,3);
    w.AtlasRuntime.activity=()=>({search:true,relations:true,saving:true,ticker:'NVDA'});
    w.AtlasBackgroundTasks.draw();
    assert.match(box.textContent,/整理文件.*1\/10/);
    intervals.get(3500)();assert.equal(rail.style.transform,'translateY(-24px)');
    box.dispatchEvent(new w.Event('mouseenter'));intervals.get(3500)();assert.equal(rail.style.transform,'translateY(-24px)');
    const button=box.querySelector('.task-list button');intervals.get(2500)();assert.equal(box.querySelector('.task-list button'),button,'unchanged polling keeps keyboard targets mounted');
    language='en';w.dispatchEvent(new w.Event('atlas-language'));
    assert.match(box.textContent,/Preparing documents.*Running/);assert.doesNotMatch(box.textContent,/進行中/);
    w.AtlasBackgroundTasks.set({id:'chat',kind:'chat',label:'LLM Wiki',status:'running'});
    assert.equal(box.querySelectorAll('.task-list li').length,7);
    w.AtlasBackgroundTasks.remove('chat');assert.equal(box.querySelectorAll('.task-list li').length,6);
  }finally{w.close();}
});
