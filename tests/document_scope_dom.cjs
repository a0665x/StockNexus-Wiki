// Given/When/Then journeys at shipped controls; only the HTTP boundary is simulated.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {JSDOM}=require('jsdom');
const read=name=>fs.readFileSync('dist/'+name,'utf8');
const tick=()=>new Promise(resolve=>setTimeout(resolve,10));
async function until(check){const end=Date.now()+4000;while(!check()){assert.ok(Date.now()<end,'UI did not settle');await tick();}}
async function fixture(t,workspace,setup=()=>{}){
  const w=new JSDOM('<button id="modeNetwork"></button><button id="modeTimeline"></button><button id="relationOpen"></button>',{url:'http://fixture.local/',runScripts:'outside-only'}).window;
  t.after(()=>w.close());
  const $=id=>w.document.getElementById(id),noop=()=>{},stub=new Proxy({},{get:()=>noop}),calls=[];
  w.HTMLDialogElement.prototype.close=function(){this.open=false;};
  Object.assign(w,{AtlasWikiContext:{selection:()=>({articles:[],search:{instrument:'NASDAQ:NVDA',ticker:'NVDA'}}),confirmedSearch:()=>({instrument:'NASDAQ:NVDA',ticker:'NVDA'}),visible:noop},
    AtlasUI:{...stub,labelIcon:n=>n},AtlasWikiTimeline:{initWindow:()=>stub,create:()=>stub},AtlasWikiLayout:{init:()=>stub},requestAnimationFrame:noop});
  w.eval(read('i18n.js'));w.eval(read('adaptive-poll.js'));w.eval(read('wiki-cache.js'));
  const catalog={writable:true,bridge_ready:true,news_databases:[{instrument:'NASDAQ:NVDA',articles:1}],document_collections:[{id:'research',sources:{notes:2}},{id:'other',sources:{notes:1}}],instruments:[{instrument:'NASDAQ:NVDA',version:1}]};
  w.fetch=async(url,options)=>{
    const body=options?.body?JSON.parse(options.body):null,p=new w.URL(url,w.location),action=p.pathname.split('/').at(-1),ident=p.searchParams.get('instrument');
    calls.push({action,body,ident});let value;
    if(action==='status')value=catalog;
    else if(action==='models')value={models:[{id:'fixture',name:'Fixture',reasoning:[{reasoningEffort:'low'}]}],default_model:'fixture'};
    else if(action==='workspace'){
      if(workspace)await workspace(body);
      value={instrument:'RESEARCH:'+body.collection.toUpperCase(),inputs:{stock:body.stock||null,collection:body.collection},label:[body.stock,body.collection].filter(Boolean).join(' + ')};
      if(!catalog.instruments.some(r=>r.instrument===value.instrument))catalog.instruments.push({...value,version:0});
    }else if(action==='jobs')value={jobs:[],classification_jobs:[],version:0,config:{enabled:false,model:'fixture',strategy:'lexical'},coverage:{scope_total:0}};
    else if(action==='graph')value={instrument:ident,version:0,versions:[],nodes:[],edges:[],total_nodes:0,taxonomy:{terms:[]},opinion_index:[],histories:{},perspectives:{categories:{},theses:[],total_theses:0}};
    else if(action==='range-counts')value={selected:0,pending:0,reused:0};
    else throw Error('Unexpected '+url);
    return {ok:true,json:async()=>JSON.parse(JSON.stringify(value))};
  };
  setup(w,catalog);
  w.eval(read('wiki-view.js'));await w.AtlasWiki.show();
  return {w,$,calls,catalog,change:(id,value)=>{$(id).value=value;$(id).dispatchEvent(new w.Event('change',{bubbles:true}));}};
}

test('News selection opens its saved Wiki even when a previous mixed Wiki was remembered',async t=>{
  const {w,$,calls}=await fixture(t,null,(w,catalog)=>{
    catalog.instruments.push({instrument:'RESEARCH:OLD',version:3,inputs:{stock:'NASDAQ:NVDA',collection:'research'}});
    w.localStorage.setItem('stocknexus.wikiInput','RESEARCH:OLD');
  });
  assert.equal($('wikiSaved'),null,'there is one input picker, no saved-Wiki selector');
  assert.equal(w.AtlasWiki.runtime.state().instrument,'NASDAQ:NVDA');
  assert.equal($('wikiDocuments').value,'');
  assert.ok(calls.some(c=>c.action==='graph'&&c.ident==='NASDAQ:NVDA'));
  assert.ok(calls.every(c=>!['workspace','plan','configure','start'].includes(c.action)));
});

test('Returning from News replaces a mixed input and reads the newly confirmed stock',async t=>{
  const {w,$,calls,catalog,change}=await fixture(t);
  change('wikiDocuments','research');
  await until(()=>w.AtlasWiki.runtime.state().instrument==='RESEARCH:RESEARCH'&&!$('wikiStart').disabled);
  w.AtlasWiki.hide();
  catalog.instruments.push({instrument:'NASDAQ:AMD',version:1});
  catalog.news_databases.push({instrument:'NASDAQ:AMD',articles:1});
  w.AtlasWikiContext.confirmedSearch=()=>({instrument:'NASDAQ:AMD',ticker:'AMD'});
  w.AtlasWikiContext.selection=()=>({articles:[],search:{instrument:'NASDAQ:AMD',ticker:'AMD'}});
  await w.AtlasWiki.show();
  assert.equal(w.AtlasWiki.runtime.state().instrument,'NASDAQ:AMD');
  assert.equal($('wikiDocuments').value,'');
  assert.ok(calls.some(c=>c.action==='graph'&&c.ident==='NASDAQ:AMD'));
  const option=$('wikiInstrument').options[0];
  await w.AtlasWiki.refresh();
  assert.equal($('wikiInstrument').options[0],option,'background reads keep the native source picker mounted');
  assert.ok(calls.every(c=>!['plan','configure','start'].includes(c.action)));
});

test('Given a failed mixed selection, clicking Start never falls back to the stock Wiki',async t=>{
  const {w,$,calls,change}=await fixture(t,async()=>{throw Error('Fixture connection lost');});
  change('wikiDocuments','research');
  await until(()=>$('wikiStatus').textContent.includes('Fixture connection lost'));
  assert.equal($('wikiDocuments').value,'research');
  assert.equal($('wikiStart').disabled,true,'unresolved mixed inputs must not enable stock maintenance');
  $('wikiStart').click();await tick();
  assert.ok(calls.every(c=>!['plan','configure'].includes(c.action)));
  assert.equal(w.AtlasWiki.sourceInstrument(),'');
  change('wikiDocuments','');await until(()=>w.AtlasWiki.runtime.state().instrument==='NASDAQ:NVDA'&&!$('wikiStart').disabled);
});

test('Given rapid collection switches, late replies cannot replace the latest selection',async t=>{
  const pending=new Map();
  const {w,$,calls,change}=await fixture(t,body=>new Promise(resolve=>pending.set(body.collection,resolve)));
  change('wikiDocuments','research');change('wikiDocuments','other');
  assert.equal($('wikiStart').disabled,true);$('wikiStart').click();
  pending.get('other')();await until(()=>w.AtlasWiki.runtime.state().instrument==='RESEARCH:OTHER'&&!$('wikiStart').disabled);
  pending.get('research')();await tick();
  assert.equal(w.AtlasWiki.runtime.state().instrument,'RESEARCH:OTHER');
  assert.equal($('wikiDocuments').value,'other');
  assert.match($('wikiInputNote').textContent,/other/);
  assert.match($('wikiInputTimeNote').textContent,/發布日期未知/);
  w.AtlasI18n.setLanguage('en');
  assert.match($('wikiInputTimeNote').textContent,/All dates/);
  w.AtlasWiki.hide();await w.AtlasWiki.show();
  assert.equal(w.AtlasWiki.runtime.state().instrument,'NASDAQ:NVDA');
  assert.ok(calls.every(c=>!['plan','configure'].includes(c.action)));
});

test('Given a stock link, document imports expose no stock-binding action',async t=>{
  const w=new JSDOM(read('documents.html'),{url:'http://fixture.local/documents?instrument=NASDAQ:NVDA',runScripts:'outside-only'}).window;
  t.after(()=>w.close());
  w.fetch=async()=>({ok:true,json:async()=>({collections:[]})});
  w.eval(read('documents.js'));await tick();
  assert.equal(w.document.getElementById('documentInstrument'),null);
  assert.ok(!w.document.querySelector('#documentChoices button'));
  assert.match(w.document.getElementById('documentScopeHelp').textContent,/混合 Wiki/);
  assert.match(w.document.getElementById('documentTimeHelp').textContent,/日期未知/);
});
