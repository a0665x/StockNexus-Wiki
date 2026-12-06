/* Observational browser BDD recorder. Never invokes application actions or saves app state. */
const fs=require('node:fs'),path=require('node:path'),{performance}=require('node:perf_hooks');
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function observePage(){
 const events=[],limit=5000;
 const add=event=>{events.push({at:performance.timeOrigin+performance.now(),...event});if(events.length>limit)events.shift();};
 const label=n=>n?.id?'#'+n.id:n?.getAttribute?.('aria-label')||n?.tagName?.toLowerCase()||'';
 const visible=n=>n?.nodeType===1&&(n.checkVisibility?.({visibilityProperty:true})||n.matches('[role=status],[aria-live],.visually-hidden'));
 for(const type of ['pointerdown','pointerup','click','keydown','input','change','dragstart','drop'])document.addEventListener(type,e=>{
  add({kind:'input',type,target:label(e.target),trusted:e.isTrusted,...(type==='keydown'?{key:e.key.length===1?'character':e.key}:{})});
 },true);
 new MutationObserver(records=>{
  const seen=new Set();
  for(const record of records){
   const element=record.target.nodeType===1?record.target:record.target.parentElement;
   if(!element||element.closest('script,style'))continue;
   const n=element.closest('[id]')||element;
   if(!visible(n)&&!['hidden','open','aria-expanded','aria-selected'].includes(record.attributeName))continue;
   const target=label(element),scope=label(n),key=scope+':'+target+':'+record.type+':'+record.attributeName;if(seen.has(key))continue;seen.add(key);
   add({kind:'change',target,scope,type:record.type,attribute:record.attributeName||null,value:record.attributeName?element.getAttribute(record.attributeName):null,text:element.textContent?.trim().replace(/\s+/g,' ').slice(0,180)});
   if(seen.size>=24)break;
  }
 }).observe(document,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','open','class','aria-busy','aria-expanded','aria-selected','disabled','data-renderer']});
 for(const type of ['longtask','event'])try{
  new PerformanceObserver(list=>{for(const entry of list.getEntries())add({kind:type,name:entry.name,start:performance.timeOrigin+entry.startTime,duration:entry.duration,interactionId:entry.interactionId||null});}).observe({type,buffered:true,...(type==='event'?{durationThreshold:16}:{})});
 }catch{/* Unsupported performance entries are absent, never reported as zero. */}
 window.__bddObservation={events,supported:PerformanceObserver.supportedEntryTypes};
}

async function visibleState(frame){
 return frame.evaluate(()=>{
  const shown=n=>n?.checkVisibility?.({visibilityProperty:true})&&n.getClientRects().length;
  const ids=['notice','ready','count','sceneStatus','syncStatus','sourceIndex','nodeDetail','galaxyTitle','galaxyScope','record','progressLabel','progressText','resultBanner','proCapacity','conCapacity','judgeCapacity','setupStatus','connectionSummary','eventsTitle','wikiStatus','wikiTotals','saveStatus','activityText','viewLimit'];
  const state={path:location.pathname,language:document.documentElement.lang,title:document.title};
  for(const id of ids){const n=document.getElementById(id);if(shown(n))state[id]={text:n.innerText.trim().slice(0,1200),busy:n.getAttribute('aria-busy')};}
  for(const id of ['instrument','ticker','wikiInstrument','wikiDocuments','runtime','model','agentName','persona','topic','history']){const n=document.getElementById(id);if(shown(n))state[id]={value:n.value,disabled:n.disabled};}
  state.dialogs=[...document.querySelectorAll('dialog')].filter(shown).map(n=>({id:n.id,modal:n.matches(':modal'),title:n.querySelector('h2')?.textContent}));
  state.active=document.activeElement?.id||document.activeElement?.tagName;
  state.seats=[...document.querySelectorAll('.seat[data-occupied=true]')].map(n=>({seat:n.dataset.seat,label:n.getAttribute('aria-label'),text:n.innerText}));
  const court=document.querySelector('.court');if(court)state.scene={renderer:court.dataset.renderer,busy:court.getAttribute('aria-busy'),fallbackFigures:[...court.querySelectorAll('.seat .figure')].filter(shown).length};
  state.progress=[...document.querySelectorAll('progress')].filter(shown).map(n=>({id:n.id,value:n.value,max:n.max}));
  return state;
 });
}

async function until(check,{timeout=15000,description='expected visible outcome'}={}){
 const started=performance.now();let last;
 do{
  last=await check();if(last===true||last?.ok)return last;
  await delay(80);
 }while(performance.now()-started<timeout);
 const error=Error(`Timed out after ${Math.round(performance.now()-started)} ms: ${description}; last observed ${JSON.stringify(last)}`);error.actual=last;throw error;
}

class JourneyRecorder{
 constructor(directory,metadata={}){
  this.directory=path.resolve(directory);fs.mkdirSync(this.directory,{recursive:true});
  this.report={schema:1,startedAt:new Date().toISOString(),metadata,scenarios:[],steps:[]};this.active=null;
  this.network=[];this.errors=[];this.requests=new WeakMap();this.pending=new Map();
 }
 async attach(context,page){
  this.context=context;this.page=page;await context.addInitScript(observePage);
  page.on('pageerror',e=>this.errors.push({at:Date.now(),message:e.message}));
  page.on('request',r=>{const url=new URL(r.url()),item={at:Date.now(),method:r.method(),path:url.pathname,instrument:url.searchParams.get('instrument'),started:performance.now()};this.requests.set(r,item);this.pending.set(r,item);});
  page.on('response',r=>{const request=this.requests.get(r.request());if(request){request.status=r.status();request.headersAt=Date.now();request.headersMs=Math.round(performance.now()-request.started);}});
  const completed=(r,error)=>{const item=this.requests.get(r);if(!item)return;this.pending.delete(r);const {started,...safe}=item;this.network.push({...safe,endedAt:Date.now(),durationMs:Math.round(performance.now()-started),error:error||null});};
  page.on('requestfinished',r=>completed(r));page.on('requestfailed',r=>completed(r,r.failure()?.errorText));
 }
 async snapshot(){
  const result={};for(const frame of this.page.frames())try{const main=frame===this.page.mainFrame(),state=await visibleState(frame);state.frameVisible=main||await (await frame.frameElement()).isVisible();result[main?'workbench':new URL(frame.url()).pathname]=state;}catch{/* Navigation may remove a frame between observation and evaluation. */}
  return result;
 }
 async observations(since){
  const result=[];for(const frame of this.page.frames())try{const data=await frame.evaluate(since=>window.__bddObservation?.events.filter(e=>e.at>=since)||[],since);result.push(...data.map(e=>({...e,frame:new URL(frame.url()).pathname})));}catch{}
  return result.sort((a,b)=>a.at-b.at);
 }
 async scenario(id,given,work){
  const scenario={id,given,status:'running',startedAt:new Date().toISOString()},errorCount=this.errors.length;this.report.scenarios.push(scenario);this.active=id;
  try{await work();scenario.errors=this.errors.slice(errorCount);if(scenario.errors.length)throw Error(scenario.errors.map(e=>e.message).join('; '));scenario.status='pass';}catch(e){scenario.status='fail';scenario.error=e.message;console.error('FAIL',id,e.message);}
  finally{scenario.endedAt=new Date().toISOString();this.write();}
  return scenario.status==='pass';
 }
 async step({when,then,action,expect,budgetMs=2500,feedbackRequired=true,timeout=15000}){
  const index=this.report.steps.length+1,stem=String(index).padStart(3,'0'),before=await this.snapshot();
  const entry={index,scenario:this.active,when,then,budgetMs,feedbackRequired,status:'running',before};this.report.steps.push(entry);
  const capture=async suffix=>{const name=stem+'-'+suffix+'.png';try{await this.page.screenshot({path:path.join(this.directory,name),timeout:12000});return name;}catch(e){return {error:e.message};}};
  entry.beforeImage=await capture('before');
  this.write();
  const at=Date.now(),start=performance.now();entry.startedAt=new Date(at).toISOString();let actionEnd;
  try{
   await action();actionEnd=performance.now();entry.actionMs=Math.round(actionEnd-start);
   const observed=await until(expect,{timeout,description:then});entry.actual=observed===true?{ok:true}:observed;entry.status='pass';
  }catch(e){entry.status='fail';entry.error=e.message;if(e.actual!==undefined)entry.actual=e.actual;}
  const ended=Date.now();entry.elapsedMs=Math.round(performance.now()-start);entry.outcomeWaitMs=actionEnd?Math.round(performance.now()-actionEnd):null;
  entry.after=await this.snapshot();entry.afterImage=await capture(entry.status==='fail'?'failure':'after');
  entry.changes={};
  for(const frame of new Set([...Object.keys(before),...Object.keys(entry.after)])){
   const old=before[frame]||{},current=entry.after[frame]||{};
   entry.changes[frame]=Object.fromEntries([...new Set([...Object.keys(old),...Object.keys(current)])].filter(key=>JSON.stringify(old[key])!==JSON.stringify(current[key])).map(key=>[key,{before:old[key]??null,after:current[key]??null}]));
  }
  const observed=(await this.observations(at)).filter(e=>e.at<=ended);entry.events=observed.filter(e=>e.kind==='input'||e.kind==='change');
  const input=observed.find(e=>e.kind==='input'),change=input&&observed.find(e=>e.kind==='change'&&e.at>=input.at);
  entry.firstDomChangeMs=change?Math.round(change.at-input.at):null;
  const lastInput=observed.findLast(e=>e.kind==='input');
  entry.lastInputToOutcomeMs=lastInput?Math.max(0,Math.round(ended-lastInput.at)):null;
  entry.performance=observed.filter(e=>e.kind==='longtask'||e.kind==='event');
  entry.network=[...this.network,...this.pending.values()].filter(e=>e.at<=ended&&(!e.endedAt||e.endedAt>=at)).map(({started,...e})=>{
   if(e.endedAt&&e.endedAt<=ended)return e;
   const pending={...e,pending:true,durationMs:null};delete pending.endedAt;delete pending.error;
   if(e.headersAt>ended){delete pending.status;delete pending.headersMs;delete pending.headersAt;}
   return pending;
  });entry.errors=this.errors.filter(e=>e.at>=at&&e.at<=ended);
  if(entry.errors.length){entry.status='fail';entry.error=entry.errors.map(e=>e.message).join('; ');}
  entry.timingWarnings=[];
  if(entry.elapsedMs>budgetMs)entry.timingWarnings.push(`Visible outcome took ${entry.elapsedMs} ms; journey budget ${budgetMs} ms`);
  if(feedbackRequired&&input&&(!change||entry.firstDomChangeMs>2000))entry.timingWarnings.push(change?`First DOM feedback ${entry.firstDomChangeMs} ms exceeds 2000 ms`:'No DOM feedback observed; consult screenshots for canvas-only changes');
  this.write();console.log(JSON.stringify({step:index,scenario:this.active,when,status:entry.status,elapsedMs:entry.elapsedMs,firstDomChangeMs:entry.firstDomChangeMs,warnings:entry.timingWarnings}));
  if(entry.status==='fail')throw Error(entry.error||then);
  return entry;
 }
 write(){
  this.report.finishedAt=new Date().toISOString();this.report.summary={steps:this.report.steps.length,failed:this.report.steps.filter(s=>s.status==='fail').length,timingWarnings:this.report.steps.filter(s=>s.timingWarnings?.length).length,failedScenarios:this.report.scenarios.filter(s=>s.status==='fail').length};
  this.report.status=this.report.fatal||this.report.summary.failedScenarios?'fail':this.report.scenarios.some(s=>s.status==='running')||(this.report.cleanup&&this.report.cleanup!=='complete')?'running':this.report.scenarios.length?'pass':'not-run';
  this.report.uxStatus=this.report.status!=='pass'?'incomplete':this.report.summary.timingWarnings?'needs-attention':'within-budget';
  fs.writeFileSync(path.join(this.directory,'report.json'),JSON.stringify(this.report,null,2));
  fs.writeFileSync(path.join(this.directory,'steps.jsonl'),this.report.steps.map(s=>JSON.stringify(s)).join('\n')+'\n');
  const image=name=>typeof name==='string'?`<a href="${escape(name)}"><img loading="lazy" alt="操作畫面" src="${escape(name)}"></a>`:'';
  const rows=this.report.steps.map(s=>`<article class="${s.status}"><h2>${s.index}. ${escape(s.when)} · ${escape(s.status)}</h2><p>Given: ${escape(this.report.scenarios.find(x=>x.id===s.scenario)?.given)}</p><p>Then: ${escape(s.then)}</p><p><b>${s.elapsedMs??'—'} ms</b> · 操作／等待 ${s.actionMs??'—'} / ${s.outcomeWaitMs??'—'} ms · 最後輸入至結果 ${s.lastInputToOutcomeMs??'未觀測'} ms · 首次 DOM 變動 ${s.firstDomChangeMs??'未觀測'} ms</p>${s.timingWarnings?.map(w=>`<p class="warning">${escape(w)}</p>`).join('')||''}${s.error?`<pre>${escape(s.error)}</pre>`:''}<div class="images">${image(s.beforeImage)}${image(s.afterImage)}</div><details><summary>預期、實際狀態與頁面變動</summary><pre>${escape(JSON.stringify({expected:s.then,actual:s.actual,changes:s.changes},null,2))}</pre></details><details><summary>操作事件、DOM 時序、HTTP 與長任務</summary><pre>${escape(JSON.stringify({events:s.events,network:s.network,performance:s.performance},null,2))}</pre></details></article>`).join('');
  fs.writeFileSync(path.join(this.directory,'report.html'),`<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>StockNexus 使用者旅程 BDD</title><style>body{font:16px/1.6 system-ui;margin:24px auto;max-width:1200px;padding:0 20px;background:#15191c;color:#edf1f2}h1{font-size:26px}h2{font-size:19px}article{padding:20px;margin:24px 0;border:1px solid #58656b;border-left:5px solid #7ed2ad;border-radius:8px}.fail{border-left-color:#ff8b87}.warning{color:#ffd18e}.images{display:flex;gap:12px;flex-wrap:wrap}.images a{flex:1;min-width:260px}.images img{width:100%;height:auto}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#0d1114;padding:12px}summary{cursor:pointer;padding:8px}a{color:#9dd7f8}</style><h1>使用者旅程 BDD</h1><p><b>功能：${escape(this.report.status)} · 等待體驗：${escape(this.report.uxStatus)}</b></p>${this.report.fatal?`<pre class="fail">${escape(this.report.fatal)}</pre>`:""}<p>${escape(this.report.startedAt)} · ${this.report.summary.steps} 步 · ${this.report.summary.failed} 步失敗 · ${this.report.summary.timingWarnings} 步等待超標／待檢視</p><p>操作耗時包含 Playwright 等待控制項可操作；截圖與狀態擷取在計時之外。首個 DOM 變動不等於工作完成，也不等於 INP。Canvas-only 動作須搭配截圖與明確結果。測試模型時間不代表真實模型延遲。</p><details><summary>執行環境與場景結果</summary><pre>${escape(JSON.stringify({metadata:this.report.metadata,scenarios:this.report.scenarios},null,2))}</pre></details>${rows}</html>`);
 }
}
module.exports={JourneyRecorder,until,delay};
