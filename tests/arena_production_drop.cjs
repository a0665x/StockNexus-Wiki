/* Real deployed workbench gestures; only an isolated browser draft is edited. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{let browser;try{
 const base=process.env.ARENA_BASE_URL||'http://127.0.0.1:8765',id=process.env.ARENA_RUN_ID;
 assert.ok(id,'Set ARENA_RUN_ID to an existing completed hearing.');
 browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1600,height:1100}}),errors=[],writes=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/api/**',route=>{const r=route.request();if(r.method()!=='GET'&&/\/api\/(arena\/|wiki\/(start|configure)|search)/.test(r.url())){writes.push(r.url());return route.abort();}return route.continue();});
 const before=await (await page.request.get(base+'/api/arena/run?id='+encodeURIComponent(id))).text(),recorded=JSON.parse(before);
 assert.equal(recorded.status,'completed');
 await page.goto(base+'/arena?instrument='+encodeURIComponent(recorded.instrument)+'&run='+encodeURIComponent(id),{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('#arenaPanel iframe')?.contentWindow?.ArenaDiagnostics,null,{timeout:60000});
 const court=page.frames().find(f=>f.url().includes('/arena/court'));
 await court.waitForFunction(n=>document.querySelector('#record').textContent.includes('已結束')&&ArenaDiagnostics().actors.filter(a=>a.model).length===n,Object.keys(recorded.seats).length,{timeout:90000});
 await court.locator('#reuseRun').click();await court.waitForFunction(()=>document.querySelector('#reuseRun').hidden);
 await court.locator('.court').scrollIntoViewIfNeeded();
 console.log('PASS exact archived URL opened and cloned into an isolated draft');
 const profile=seat=>court.evaluate(({stock,seat})=>JSON.parse(localStorage.getItem('stocknexus.arena.v1.'+stock)).seats[seat],{stock:recorded.instrument,seat});
 for(const seat of ['pro-scout','con-scout','judge-1']){
  const original=await profile(seat);assert.ok(original,'The acceptance hearing needs '+seat);
  // Older recordings predate the explicit appearance field; retain their effective form.
  const expected={...original,appearance:await court.evaluate(({p,seat})=>ArenaModels.appearance(p.avatar,p.appearance,seat),{p:original,seat})};
  await court.waitForFunction(()=>!ArenaDiagnostics().actors.some(a=>a.moving||a.queued||a.dragging),null,{timeout:90000});
  const a=await court.evaluate(seat=>ArenaDiagnostics().actors.find(a=>a.id===seat),seat),canvas=await court.locator('.court>canvas').boundingBox(),target=await court.locator('#reserveDrop').boundingBox();
  await page.mouse.move(canvas.x+a.screen.x,canvas.y+a.screen.y);await page.mouse.down();await page.mouse.move(target.x+target.width/2,target.y+target.height/2,{steps:14});await page.mouse.up();
  await court.waitForFunction(seat=>!ArenaDiagnostics().actors.find(a=>a.id===seat).model,seat);
  assert.equal(await profile(seat),undefined);assert.match(await court.locator('#notice').innerText(),/模型設定已保留/);
  await court.locator('#saved .avatar-card').first().dragTo(court.locator('[data-drop-zone='+seat.split('-')[0]+']').last());
  await court.locator('#soul[open]').waitFor();assert.equal(await court.locator('#model').inputValue(),original.model);assert.equal(await court.locator('#persona').inputValue(),original.persona||'');
  await court.locator('#binding button[type=submit]').click();
  await court.waitForFunction(seat=>!!ArenaDiagnostics().actors.find(a=>a.id===seat).model,seat);assert.deepEqual(await profile(seat),expected);
  console.log('PASS deployed physical pickup → reserve → '+seat.split('-')[0]+' admission; model/prompt preserved');
 }
 assert.equal(await (await page.request.get(base+'/api/arena/run?id='+encodeURIComponent(id))).text(),before);
 assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);console.log('PASS actual TSLA workbench left/right/reviewer gestures; archived hearing unchanged and no inference');
}finally{await browser?.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
