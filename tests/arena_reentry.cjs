const {clickBoard,cameraKey,toggleMotion}=require('./helpers/arena-input.cjs');
/* Real workbench mode changes, with model loading delayed to expose the transition frame. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),{spawn}=require('node:child_process');
let server,browser;
(async()=>{try{
 server=spawn('python3',['tests/arena_workbench_server.py'],{stdio:['ignore','pipe','pipe']});
 const base=await new Promise((resolve,reject)=>{let out='';server.stdout.on('data',s=>{out+=s;const m=out.match(/http:\/\/127\.0\.0\.1:\d+/);if(m)resolve(m[0]);});server.on('exit',c=>reject(Error('fixture server '+c)));setTimeout(()=>reject(Error('fixture timeout')),20000).unref();});
 browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1400,height:1000},deviceScaleFactor:.6}),errors=[],writes=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.method()==='POST'&&/\/api\/(arena\/(start|review|observe)|wiki\/(start|configure)|search)/.test(r.url()))writes.push(r.url());});
 await page.route('**/api/arena/catalog',r=>r.fulfill({json:{adapters:[{id:'codex',name:'Codex',models:['fixture'],available:true,connection:'fixture'}]}}));
 await page.route('**/api/arena/runs',r=>r.fulfill({json:{runs:[]}}));
 let release;const gate=new Promise(r=>release=r);await page.route('**/arena-models/cosmos-scene.glb',async r=>{await gate;await r.continue();});
 await page.goto(base+'/arena',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.querySelector('#arenaPanel iframe')?.contentWindow?.ArenaDiagnostics);
 const court=page.frames().find(f=>f.url().includes('/arena/court'));
 await court.waitForFunction(()=>document.querySelector('#setupModel').value==='fixture');await court.locator('#openConnections').click();await court.locator('#fillSeats').click();
 await page.locator('#modeNetwork').click();await page.locator('#modeArena').click();
 const loading=await court.evaluate(()=>({renderer:ArenaDiagnostics().renderer,figures:[...document.querySelectorAll('.court .seat .figure')].filter(n=>n.checkVisibility({visibilityProperty:true})).length,classes:document.querySelector('.court').className}));
 console.log('LOADING_REENTRY',JSON.stringify(loading));await page.screenshot({path:'/tmp/arena-reentry-loading.png'});
 release();await court.waitForFunction(()=>ArenaDiagnostics().actors.filter(a=>a.model).length===11,null,{timeout:60000});
 await toggleMotion(page,court);await court.waitForFunction(()=>ArenaDiagnostics().paused&&!ArenaDiagnostics().scheduled);
 assert.equal(await court.evaluate(()=>ArenaDiagnostics().resolutionScale),1,'Pausing must restore baseline sharpness without waiting for fast active frames');
 const original=await court.evaluate(()=>{window.reentryIdentity={};return ArenaDiagnostics().actors.map(a=>a.model?.id);});
 const switches=[];
 for(let i=0;i<3;i++){
  await page.locator('#modeNetwork').click();await page.locator('#modeArena').click();
  switches.push(await court.evaluate(()=>({sameWindow:!!window.reentryIdentity,ids:ArenaDiagnostics().actors.map(a=>a.model?.id),figures:[...document.querySelectorAll('.court .seat .figure')].filter(n=>n.checkVisibility({visibilityProperty:true})).length,buffer:ArenaDiagnostics().buffer})));
 }
 await court.locator('.court').screenshot({path:'/tmp/arena-reentry-ready.png'});
 const canvas=court.locator('.court > canvas');await canvas.focus();
 for(let i=0;i<12;i++)await canvas.press('ArrowUp');
 await court.waitForFunction(()=>!ArenaDiagnostics().scheduled);await court.locator('.court').screenshot({path:'/tmp/arena-reentry-overhead.png'});
 console.log('READY_REENTRY',JSON.stringify(switches));assert.equal(loading.figures,0,'Loading / reentry must not flash misplaced fallback character thumbnails');
 for(const sample of switches){assert.ok(sample.sameWindow);assert.deepEqual(sample.ids,original);assert.equal(sample.figures,0);assert.ok(sample.buffer.every(n=>n>0));}
 await page.route('**/arena-models/cosmos-scene.glb',r=>r.abort());await page.reload({waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('#arenaPanel iframe')?.contentWindow?.ArenaDiagnostics?.().renderer==='fallback',null,{timeout:60000});
 const fallback=page.frames().find(f=>f.url().includes('/arena/court'));await fallback.waitForFunction(()=>document.querySelectorAll('.court .seat .figure').length===11);
 assert.equal(await fallback.locator('.court .seat .figure:visible').count(),11,'A genuine load failure must restore the usable native fallback');
 assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);console.log('PASS loading and repeated News/Arena switching preserve the scene without duplicate thumbnail rows');
}finally{await browser?.close();server?.kill('SIGTERM');}})().catch(e=>{console.error(e);process.exitCode=1;});
