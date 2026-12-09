// Read-only smoke on the deployed workbench; hold a real GET to expose the ticker regression.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=process.env.PROJECT_URL||'http://127.0.0.1:8765',out=process.env.POLL_BDD_OUTPUT||'/tmp/stocknexus-adaptive-20261209';
(async()=>{
 fs.mkdirSync(out,{recursive:true});const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-webgl']});
 try{
  const page=await browser.newPage({viewport:{width:1187,height:1004}}),errors=[],writes=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/api/wiki/**',route=>{const r=route.request(),p=new URL(r.url()).pathname;
   if(r.method()==='POST'&&!p.endsWith('/range-counts')){writes.push(p);return route.fulfill({status:409,json:{error:'Read-only acceptance'}});}return route.continue();});
  await page.addInitScript(()=>{
   const original=window.fetch;window.pollProbe={watch:false,reads:[],pending:0,ticker:[]};
   window.fetch=async(url,options)=>{
    const probe=window.pollProbe,observe=probe.watch&&String(url).includes('/api/wiki/jobs?');
    if(!observe)return original(url,options);
    probe.reads.push({at:Date.now(),priority:options?.priority});probe.pending++;
    try{const response=await original(url,options);await new Promise(r=>setTimeout(r,1800));return response;}finally{probe.pending--;}
   };
  });
  await page.goto(base);await page.waitForFunction(()=>window.AtlasWiki&&window.AtlasPolling&&!workspaceRestoring);
  await page.evaluate(async()=>{await AtlasWiki.show();await AtlasWiki.selectInstrument('NASDAQ:NVDA');});
  assert.equal(await page.evaluate(()=>AtlasWiki.l1Busy()),false,'Run smoke only while the selected Wiki is idle');
  await page.evaluate(()=>{
   pollProbe.watch=true;pollProbe.started=Date.now();
   new MutationObserver(()=>pollProbe.ticker.push(document.getElementById('backgroundTasks').textContent)).observe(document.getElementById('backgroundTasks'),{childList:true,subtree:true,characterData:true});
  });
  await page.waitForFunction(()=>pollProbe.pending>0,null,{timeout:30000});
  assert.doesNotMatch(await page.locator('#backgroundTasks').innerText(),/確認 Wiki 工作狀態|Checking Wiki work/);
  await page.waitForFunction(()=>pollProbe.reads.length>=2&&pollProbe.pending===0,null,{timeout:30000});
  const probe=await page.evaluate(()=>pollProbe),gap=probe.reads[1].at-probe.reads[0].at;
  assert.ok(gap>=15000,'idle checks are not the previous two-second loop');assert.ok(probe.reads.every(r=>r.priority==='low'));
  assert.ok(probe.ticker.every(s=>!/確認 Wiki 工作狀態|Checking Wiki work/.test(s)));assert.deepEqual(writes,[]);assert.deepEqual(errors,[]);
  const report={passed:true,checks:['actual Wiki status GET stays quiet while held','idle reads are separated by at least 15 seconds','routine requests use low priority','no model submission or page errors'],observedGapMs:gap,pageErrors:errors,modelWrites:writes};
  fs.writeFileSync(path.join(out,'live-poll.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
