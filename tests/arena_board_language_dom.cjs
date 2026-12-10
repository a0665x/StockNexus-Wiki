const assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
const flush=()=>new Promise(r=>setImmediate(r));
(async()=>{
 const w=new JSDOM(fs.readFileSync('dist/arena.html','utf8'),{url:'http://localhost/arena/court?instrument=NASDAQ:NVDA',runScripts:'outside-only',pretendToBeVisual:true}).window;
 try{
  let lang='zh-Hant';const calls=[];
  w.AtlasI18n={language:()=>lang,t:s=>s};
  w.ArenaModels={appearance:()=> 'fixture'};
  w.ArenaLive={figure:()=>w.document.createElement('span'),mount:()=>new Proxy({},{get:()=>()=>{}})};
  w.ArenaUpdates={watch:()=>({close(){}}),reconcile:(a,b)=>a.replaceChildren(b)};
  w.fetch=async(url,options)=>{calls.push({url,method:options?.method||'GET'});return {ok:true,json:async()=>url.includes('/catalog')?(url.includes('/context/')?{instruments:[{instrument:'NASDAQ:NVDA'}]}:{adapters:[]}):{runs:[]}};};
  const key='stocknexus.arena.v1.NASDAQ:NVDA';
  w.localStorage.setItem(key,JSON.stringify({seats:{},topic:'現有新聞與 Wiki 觀點，是否支持 NVDA 的成長論點？'}));
  w.eval(fs.readFileSync('dist/arena.js','utf8'));await flush();await flush();
  const $=id=>w.document.getElementById(id),change=value=>{lang=value;w.dispatchEvent(new w.Event('atlas-language'));};
  change('en');
  assert.equal($('topicInk').textContent,"Does the stored evidence support NVDA's growth thesis?",'legacy generated board topic follows the selected language');
  assert.equal($('topic').value,$('topicInk').textContent);
  change('zh-Hant');assert.match($('topicInk').textContent,/現有新聞/);
  $('editTopic').click();change('en');$('cancelTopic').click();
  assert.equal($('topicInk').textContent,"Does the stored evidence support NVDA's growth thesis?",'cancel editing catches up to the current language');
  change('zh-Hant');$('editTopic').click();$('topic').value='我的中文研究問題';change('en');
  assert.equal($('topic').value,'我的中文研究問題','language changes preserve unfinished user input');
  $('boardEditor').dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
  change('zh-Hant');change('en');assert.equal($('topicInk').textContent,'我的中文研究問題','user-written topics are not rewritten or sent for translation');
  assert.equal(JSON.parse(w.localStorage.getItem(key)).topic,'我的中文研究問題');
  const archived={id:'archived',instrument:'NASDAQ:NVDA',topic:'現有新聞與 Wiki 觀點，是否支持 NVDA 的成長論點？',status:'completed',seats:{},turns:[],claims:[],verdicts:[],packet:{sources:[],context:[],wiki_version:1,as_of:'2026-12-01'}};
  const originalFetch=w.fetch;w.fetch=async(url,options)=>url.startsWith('/api/arena/run?')?{ok:true,json:async()=>archived}:originalFetch(url,options);
  $('history').append(new w.Option('Archived','archived'));$('history').value='archived';await $('history').onchange();
  assert.equal($('topic').readOnly,true);change('zh-Hant');change('en');
  assert.equal($('topicInk').textContent,archived.topic,'archived hearing text stays exactly as recorded');
  await $('reuseRun').onclick();change('zh-Hant');change('en');
  assert.equal($('topicInk').textContent,archived.topic,'explicitly reused topics remain user-owned');
  assert.equal(calls.filter(c=>c.method==='POST').length,0,'switching language does not start models or change archived hearings');
  console.log('PASS Arena default topic follows language; custom and editing text survive; zero model writes');
 }finally{w.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
