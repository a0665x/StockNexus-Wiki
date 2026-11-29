/* BDD acceptance: real HTTP routes and Chromium/WebGL; model responses are isolated fixtures.
   NODE_PATH=/tmp/arena-browser-tools/node_modules node tests/arena_browser.cjs */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'arena-bdd-'));
const roles=['scout','challenger','planner','lead'];
const seats=Object.fromEntries(['pro','con'].flatMap(side=>roles.map(role=>[side+'-'+role,{avatar:role,name:({'scout':'立論員','challenger':'駁論員','planner':'推論規劃員','lead':'總答辯員'})[role],runtime:'codex',model:'fixture',weight:1}])));
for(let i=1;i<=3;i++)seats['judge-'+i]={avatar:'judge',name:'評審 '+i,runtime:'codex',model:'fixture',weight:1};
const packet={as_of:'2026-11-28',wiki_version:7,graph_snapshot:'fixture-snapshot',sources:[{id:'E1',revision:'article-a',title:'Orders',text:'Orders rose.'},{id:'E2',revision:'article-b',title:'Sales',text:'Sales fell.'},{id:'E3',revision:'article-c',title:'Inventory',text:'Inventory stable.'}],context:[{layer:'News Graph',id:'edge-ab',statement:'shared entity',sources:['E1','E2']},{layer:'L1',id:'opinion-a',statement:'Demand may improve.',sources:['E1']}],wiki_edges:[]};
let run={id:'fixture-hearing',instrument:'NASDAQ:NVDA',topic:'需求是否改善？',status:'completed',phase:'prepare',packet,seats,turns:[],events:[],verdicts:[]},posts=0;
let child,browser,debugPage;
(async()=>{
 child=spawn(process.env.PYTHON||'python3',['server.py'],{env:{...process.env,PORT:'0',PYTHONUNBUFFERED:'1',NEWS_ATLAS_DB:path.join(tmp,'data','news-atlas.sqlite3'),NEWS_ATLAS_CACHE_ONLY:'1'},stdio:['ignore','pipe','pipe']});
 const base=await new Promise((resolve,reject)=>{let text='';child.stdout.on('data',s=>{text+=s;const m=text.match(/News Atlas: (http:\/\/127\.0\.0\.1:\d+)/);if(m)resolve(m[1]);});child.on('exit',c=>reject(Error('test server exited '+c)));setTimeout(()=>reject(Error('test server startup timeout')),15000).unref();});
 browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=debugPage=await browser.newPage({viewport:{width:1600,height:1100}}),errors=[];page.on('pageerror',e=>errors.push(e.stack));
 await page.route('**/api/**',async route=>{const u=new URL(route.request().url());let data={};if(route.request().method()==='POST')posts++;
  if(u.pathname==='/api/arena/catalog')data={adapters:[{id:'codex',models:['fixture'],available:true,name:'Codex',connection:'fixture'}]};
  if(u.pathname==='/api/context/catalog')data={instruments:[{instrument:'NASDAQ:NVDA'}]};
  if(['/api/arena/packet','/api/arena/library'].includes(u.pathname))data=packet;
  if(u.pathname==='/api/arena/runs')data={runs:[run]};if(u.pathname==='/api/arena/run')data=run;
  await route.fulfill({contentType:'application/json',body:JSON.stringify(data)});
 });
 await page.goto(base+'/arena/court',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ArenaDiagnostics?.().renderer==='webgl');
 await page.locator('.seat').first().waitFor();
 if(process.env.ARENA_CAMERA_ONLY){await page.locator('#history').selectOption(run.id);await page.waitForFunction(()=>ArenaDiagnostics().actors.filter(a=>a.model).length===11&&!ArenaDiagnostics().scheduled);await require('./arena_camera.cjs')(page);return;}
 if(process.env.ARENA_CAPTURE_ONLY){
  await page.locator('#history').selectOption(run.id);await page.waitForFunction(()=>ArenaDiagnostics().actors.filter(a=>a.model).length===11&&!ArenaDiagnostics().scheduled);
  await page.evaluate(()=>document.fonts.ready);const dir=process.env.ARENA_SCREENSHOTS||tmp;fs.mkdirSync(dir,{recursive:true});
  await page.screenshot({path:path.join(dir,'desktop.png'),fullPage:true});await page.locator('.court').screenshot({path:path.join(dir,'scene.png')});
  await page.locator('[data-camera=board]').click();await page.waitForFunction(()=>!ArenaDiagnostics().scheduled);await page.locator('.court').screenshot({path:path.join(dir,'board.png')});
  await page.locator('[data-camera=home]').click();await page.setViewportSize({width:390,height:844});await page.waitForFunction(()=>document.querySelector('.court').dataset.compact==='true'&&!ArenaDiagnostics().scheduled);
  await page.screenshot({path:path.join(dir,'mobile.png'),fullPage:true});await page.locator('.court').screenshot({path:path.join(dir,'mobile-scene.png')});console.log('CAPTURED',dir);return;
 }
 // A real mouse drag preserves draft until the binding dialog is confirmed.
 await page.locator('#instrument').selectOption('NASDAQ:NVDA');await page.locator('#newsBook').click();await page.waitForFunction(()=>document.querySelector('#graphNodes').childElementCount===3);assert.match(await page.locator('#galaxyScope').innerText(),/開庭前預覽/);await page.locator('#closeGalaxy').click();console.log('PASS draft stock preview reads real packet without opening a hearing');
 const from=page.locator('#palette .avatar-card').first(),to=page.locator('[data-seat="pro-scout"]');
 await from.dragTo(to);await page.locator('#soul[open]').waitFor();await page.locator('#agentName').fill('測試角色');await page.locator('#binding button[type=submit]').click();
 assert.match(await to.innerText(),/測試角色/);assert.equal(await page.locator('.drag-origin,.drop-on').count(),0);
 await to.click();await page.locator('#appearance').selectOption('cloud');await page.locator('#binding button[type=submit]').click();
 await page.waitForFunction(()=>ArenaDiagnostics().actors.find(a=>a.id==='pro-scout')?.model?.form==='cloud');
 assert.match(await to.locator('img').getAttribute('src'),/plush-cloud/);
 await page.reload();await page.waitForFunction(()=>ArenaDiagnostics().actors.find(a=>a.id==='pro-scout')?.model?.form==='cloud');
 await to.dragTo(page.locator('[data-seat="con-scout"]'));await page.locator('#dismiss').click();assert.match(await to.innerText(),/測試角色/);
 console.log('PASS drag → bind, drag → cancel retains source, drop feedback cleans up');
 await page.locator('#history').selectOption(run.id);await page.waitForFunction(()=>document.querySelectorAll('.seat .figure').length===11);
 await page.waitForFunction(()=>ArenaDiagnostics().actors.filter(a=>a.model).length===11);
 await page.waitForFunction(()=>!ArenaDiagnostics().scheduled,null,{timeout:15000});let state=await page.evaluate(()=>ArenaDiagnostics());assert.equal(state.actors.length,11);assert.equal(state.scene,'woodland-forum');assert.ok(state.triangles<130000);assert.ok(state.drawCalls<=125);assert.ok(state.buffer[0]*state.buffer[1]<=1200000);
 assert.equal(new Set(state.actors.map(a=>a.model.id)).size,11);assert.ok(state.actors.every(a=>a.model.representation==='directional-sprite'&&a.model.atlas.endsWith('-atlas.png')));assert.equal(new Set(state.actors.map(a=>a.model.form)).size,6);
 await page.waitForTimeout(300);assert.equal((await page.evaluate(()=>ArenaDiagnostics())).frames,state.frames,'idle scene must stop rendering');
 await require('./arena_camera.cjs')(page);
 await page.locator('#newsBook').click();assert.equal(await page.locator('#graphNodes button').count(),3);assert.match(await page.locator('#galaxyScope').innerText(),/3 節點 \/ 1 關聯/);
 assert.equal(await page.locator('#constellation canvas').count(),1);await page.locator('#graphNodes [data-node="article-b"]').click();assert.match(await page.locator('#nodeDetail').innerText(),/Sales fell/);assert.equal(await page.evaluate(()=>document.activeElement.dataset.node),'article-b');
 await page.locator('#constellation canvas').focus();await page.keyboard.press('ArrowRight');await page.locator('#closeGalaxy').click();await page.waitForFunction(()=>!document.querySelector('#constellation canvas'));
 await page.locator('#wikiBook').click();assert.match(await page.locator('#galaxyScope').innerText(),/2 節點 \/ 1 關聯/);await page.locator('#closeGalaxy').click();
 console.log('PASS sealed graph nodes/edges, 3D source selection, keyboard rotation, disposal and idle render budget');
 // Append an actual read event through the polling path; the actor itself follows the aisle.
 run={...run,status:'running',events:[{seq:1,at:new Date().toISOString(),kind:'read',book:'news',ids:['E1'],seat:'pro-challenger',phase:'prepare'}]};
 await page.locator('#draftMode').click();await page.locator('#history').selectOption(run.id);await page.waitForFunction(()=>ArenaDiagnostics().actors.some(a=>a.moving));
 let a=await page.evaluate(()=>ArenaDiagnostics().actors.find(a=>a.id==='pro-challenger'));
 await page.waitForFunction(frame=>{const a=ArenaDiagnostics().actors.find(a=>a.id==='pro-challenger');return a.model.clip==='Walk'&&a.model.frame!==frame;},a.model.frame,{timeout:15000});
 let b=await page.evaluate(()=>ArenaDiagnostics().actors.find(a=>a.id==='pro-challenger'));
 assert.ok(Math.hypot(b.position.x-a.position.x,b.position.z-a.position.z)>0);assert.ok(Math.hypot(b.position.x-a.position.x,b.position.z-a.position.z)<2);
 assert.equal(a.model.id,b.model.id);assert.equal(b.model.clip,'Walk');assert.notEqual(a.model.frame,b.model.frame,'the actual atlas UV must advance');assert.ok(b.model.row>=1&&b.model.row<=4);
 assert.equal(await page.locator('[data-seat="pro-challenger"]').count(),1);assert.equal(await page.locator('.visitor').count(),0);
 await page.locator('#pauseScene').click();await page.waitForFunction(()=>ArenaDiagnostics().paused&&!ArenaDiagnostics().scheduled,null,{timeout:10000});const held=await page.evaluate(()=>ArenaDiagnostics());await page.waitForTimeout(300);assert.equal((await page.evaluate(()=>ArenaDiagnostics())).frames,held.frames);assert.deepEqual((await page.evaluate(()=>ArenaDiagnostics())).actors.find(a=>a.id==='pro-challenger').position,held.actors.find(a=>a.id==='pro-challenger').position);await page.locator('#pauseScene').click();
 await page.locator('.court').evaluate(el=>el.style.display='none');await page.waitForTimeout(200);const paused=await page.evaluate(()=>ArenaDiagnostics().frames);await page.waitForTimeout(250);assert.equal(await page.evaluate(()=>ArenaDiagnostics().frames),paused);await page.locator('.court').evaluate(el=>el.style.display='');
 await page.locator('.court').scrollIntoViewIfNeeded();await page.waitForFunction(()=>!ArenaDiagnostics().actors.some(a=>a.moving),null,{timeout:90000});assert.deepEqual((await page.evaluate(()=>ArenaDiagnostics().actors.find(a=>a.id==='pro-challenger'))).position,{x:-4,z:2});
 console.log('PASS one actor per seat, bounded travel, dwell and return; polling never restarts movement');
 run.events.push({seq:2,kind:'read',book:'news',ids:['E1'],seat:'pro-challenger',phase:'prepare'},{seq:3,kind:'read',book:'news',ids:['E2'],seat:'con-challenger',phase:'prepare'});
 await page.waitForFunction(()=>ArenaDiagnostics().actors.some(a=>a.queued>0));
 const waiting=await page.evaluate(()=>ArenaDiagnostics());assert.equal(waiting.actors.filter(a=>a.reservation==='news').length,1);
 const waitingId=waiting.actors.find(a=>a.queued>0).id;
 await page.waitForFunction(id=>ArenaDiagnostics().actors.find(a=>a.id===id)?.reservation==='news',waitingId,{timeout:120000});
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!ArenaDiagnostics().actors.some(a=>a.moving||a.queued));await page.emulateMedia({reducedMotion:'no-preference'});
 console.log('PASS shared archive waits for the previous reader and releases the queue without overlapping the destination');
 // Record chosen event highlights and mobile controls without triggering inference.
 await page.locator('#eventLog button').first().click();assert.equal(await page.locator('#graphNodes .hit').count(),1);await page.locator('#closeGalaxy').click();
 const shots=process.env.ARENA_SCREENSHOTS||tmp;fs.mkdirSync(shots,{recursive:true});await page.screenshot({path:path.join(shots,'arena-desktop.png')});
 await page.setViewportSize({width:390,height:844});await page.waitForFunction(()=>document.querySelector('.court').dataset.compact==='true'&&ArenaDiagnostics().buffer[0]<=600&&!ArenaDiagnostics().scheduled,null,{timeout:15000});
 const boxes=await page.locator('.seat,.book-stack').evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return {id:n.dataset.seat||n.id,x:r.x,y:r.y,w:r.width,h:r.height};}));
 for(const b of boxes){assert.ok(b.x>=0&&b.x+b.w<=390,b.id+' outside viewport');assert.ok(b.h>=44,b.id+' touch target too short');}
 for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){const a=boxes[i],b=boxes[j];assert.ok(Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)<=2||Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)<=2,`overlap ${a.id} / ${b.id}`);}
 await page.screenshot({path:path.join(shots,'arena-mobile.png')});await page.locator('#showLibrary').click();assert.ok(await page.locator('#palette').isVisible());await page.locator('#showLibrary').click();
 console.log('PASS mobile controls remain in bounds and do not overlap');
 await page.emulateMedia({reducedMotion:'reduce'});run.events.push({seq:4,at:new Date().toISOString(),kind:'read',book:'wiki',ids:['K2'],seat:'con-scout',phase:'prepare'});await page.waitForTimeout(1200);assert.equal((await page.evaluate(()=>ArenaDiagnostics())).actors.filter(a=>a.moving).length,0);assert.match(await page.locator('#eventLog').innerText(),/K2/);
 console.log('PASS reduced motion preserves read events without movement');
 // Losing WebGL leaves all native controls and source reading available.
 await page.evaluate(()=>document.querySelector('.court canvas').dispatchEvent(new Event('webglcontextlost',{cancelable:true})));assert.equal(await page.locator('.court.is-3d').count(),0);assert.equal(await page.locator('.seat').count(),11);
 await page.route('**/arena-models/plush-round-atlas.png',route=>route.abort());await page.reload();await page.waitForFunction(()=>ArenaDiagnostics().renderer==='fallback');assert.match(await page.locator('#sceneStatus').innerText(),/模型載入失敗/);await page.locator('#newsBook').click();await page.locator('#graphNodes button').first().waitFor();await page.locator('#closeGalaxy').click();
 assert.deepEqual(errors,[]);assert.equal(posts,0,'no model or persistence submissions in read-only fixtures');console.log('PASS WebGL fallback, zero browser errors, zero model requests');
 console.log(JSON.stringify({screenshots:shots,render:state}));
})().catch(async e=>{console.error(e);if(debugPage){console.error(JSON.stringify(await debugPage.evaluate(()=>ArenaDiagnostics()).catch(()=>null)));await debugPage.screenshot({path:'/tmp/arena-d-series-failure.png'}).catch(()=>{});}process.exitCode=1;}).finally(async()=>{if(browser)await browser.close();if(child)child.kill('SIGTERM');setTimeout(()=>process.exit(process.exitCode||0),1000).unref();});
