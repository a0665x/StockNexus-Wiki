const fs=require('node:fs'),{performance}=require('node:perf_hooks'),{chromium}=require('playwright');
const base=process.env.ARENA_BASE_URL||'http://127.0.0.1:8765';
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const report={environment:'Chromium SwiftShader; workload/cause comparison, not hardware FPS',base,api:[],samples:[],errors:[]};
try {
 for(const stock of ['NASDAQ:TSLA','NASDAQ:NVDA'])for(let i=0;i<3;i++){
  const t=performance.now(),r=await fetch(base+'/api/arena/library?instrument='+encodeURIComponent(stock)),body=await r.arrayBuffer();
  report.api.push({stock,repeat:i,status:r.status,ms:Math.round(performance.now()-t),bytes:body.byteLength});
 }
 const page=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1});
 await page.addInitScript(()=>{
  const all=new Map();window.__glStats=all;window.__long=[];
  new PerformanceObserver(list=>{for(const e of list.getEntries())window.__long.push({ms:e.duration,start:e.startTime});}).observe({type:'longtask',buffered:true});
  for(const C of [window.WebGLRenderingContext,window.WebGL2RenderingContext])if(C)for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','clear']){
   if(!Object.hasOwn(C.prototype,name))continue;const fn=C.prototype[name];C.prototype[name]=function(...args){let s=all.get(this.canvas);if(!s){s={draws:0,clears:0};all.set(this.canvas,s);}s[name==='clear'?'clears':'draws']++;return fn.apply(this,args);};
  }
  window.__measure=()=>({long:window.__long.splice(0),contexts:[...all].map(([c,s])=>{const result={parent:c.parentElement?.id||c.parentElement?.className,visible:!!c.getClientRects().length,width:c.width,height:c.height,...s};s.draws=s.clears=0;return result;}),arena:window.ArenaDiagnostics?.()?{frames:ArenaDiagnostics().frames,triangles:ArenaDiagnostics().triangles,drawCalls:ArenaDiagnostics().drawCalls}:null});
 });
 page.on('pageerror',e=>report.errors.push(e.message));
 await page.route('**/api/**',r=>r.request().method()!=='GET'&&!r.request().url().includes('/api/graph/preview')?r.fulfill({json:{}}):/\/api\/(arena\/(start|observe)|wiki\/(start|configure)|search)(?:[?]|$)/.test(r.request().url())?r.abort():r.continue());
 const client=await page.context().newCDPSession(page);await client.send('Performance.enable');await client.send('Profiler.enable');await client.send('Profiler.setSamplingInterval',{interval:2000});
 const metrics=async()=>Object.fromEntries((await client.send('Performance.getMetrics')).metrics.filter(m=>['TaskDuration','ScriptDuration','LayoutDuration','RecalcStyleDuration','JSHeapUsedSize'].includes(m.name)).map(m=>[m.name,m.value]));
 async function sample(label){
  for(const f of page.frames())await f.evaluate(()=>window.__measure?.());const before=await metrics();await client.send('Profiler.start');const t=performance.now();await page.waitForTimeout(8000);const elapsed=performance.now()-t;
  const {profile}=await client.send('Profiler.stop');const after=await metrics();const frames=[];
  for(const f of page.frames())frames.push({path:new URL(f.url()).pathname,...await f.evaluate(()=>window.__measure?.())});
  const hot=profile.nodes.filter(n=>n.hitCount).sort((a,b)=>b.hitCount-a.hitCount).slice(0,12).map(n=>({function:n.callFrame.functionName||'(anonymous)',file:n.callFrame.url.split('?')[0].replace(base,''),line:n.callFrame.lineNumber,hits:n.hitCount}));
  report.samples.push({label,elapsedMs:Math.round(elapsed),cpu:Object.fromEntries(Object.entries(after).map(([k,v])=>[k,k==='JSHeapUsedSize'?v:v-before[k]])),frames,hot});console.log('PROFILE',label);
 }
 const start=performance.now();await page.goto(base+'/arena?instrument=NASDAQ%3ATSLA',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('#arenaPanel iframe')?.contentWindow?.ArenaDiagnostics?.().renderer==='webgl',null,{timeout:90000});
 const court=page.frames().find(f=>f.url().includes('/arena/court'));await court.waitForFunction(()=>document.querySelector('#sourceIndex')?.getAttribute('aria-busy')==='false',null,{timeout:90000});
 report.readyMs=Math.round(performance.now()-start);await page.waitForTimeout(2500);await sample('full-workbench-idle');await sample('full-workbench-settled');
 await page.locator('#arenaPanel').evaluate(el=>el.style.display='none');await page.waitForTimeout(800);await sample('arena-hidden-same-workbench');
 await page.goto(base+'/arena/court',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ArenaDiagnostics?.().renderer==='webgl',null,{timeout:90000});await page.locator('#instrument').selectOption('NASDAQ:TSLA');await page.waitForFunction(()=>document.querySelector('#sourceIndex')?.getAttribute('aria-busy')==='false',null,{timeout:90000});await page.waitForTimeout(1500);await sample('standalone-arena-idle');
} catch(e){report.error=e.message;process.exitCode=1;} finally {fs.writeFileSync('/tmp/arena-perf-settled.json',JSON.stringify(report,null,2));await browser.close();console.log('PROFILE_REPORT /tmp/arena-perf-settled.json');}})();
