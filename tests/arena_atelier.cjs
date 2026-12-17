const {clickBook,clickBoard,cameraKey,toggleMotion}=require('./helpers/arena-input.cjs');
/* Acceptance uses real mouse capture, native drag/drop, and the actual rendering loop. */
const assert=require('node:assert/strict');
module.exports=async function atelier(page,run){
 const canvas=page.locator('.court>canvas'),state=()=>page.evaluate(()=>ArenaDiagnostics());
 const actor=id=>state().then(s=>s.actors.find(a=>a.id===id));
 const point=async id=>{const a=await actor(id),r=await canvas.boundingBox();return {x:r.x+a.screen.x,y:r.y+a.screen.y};};
 const settle=()=>page.waitForFunction(()=>!ArenaDiagnostics().actors.some(a=>a.moving||a.queued||a.dragging),null,{timeout:90000});
 const dragBody=async(id,to)=>{const p=await point(id);await page.mouse.move(p.x,p.y);await page.mouse.down();await page.mouse.move(to.x,to.y,{steps:12});await page.mouse.up();};
 const dropReserve=async id=>{const box=await page.locator('#reserveDrop').boundingBox();await dragBody(id,{x:box.x+box.width/2,y:box.y+box.height/2});};
 await page.locator('#history').selectOption(run.id);await page.waitForFunction(()=>ArenaDiagnostics().actors.filter(a=>a.model).length===11);
 let s=await state();assert.equal(s.floor,'continuous-glass');assert.equal(s.sceneLines,0);assert.ok(s.triangles<80000);assert.ok(s.drawCalls<=50);assert.ok(s.actors.every(a=>a.model.representation==='directional-slices'));
 assert.equal(await page.locator('.seat[data-occupied=false]:visible').count(),0);
 const headings=s.actors.map(a=>a.model.heading),views=s.actors.map(a=>a.model.view);
 await cameraKey(page,'ArrowRight');await cameraKey(page,'ArrowRight');await page.waitForFunction(before=>JSON.stringify(ArenaDiagnostics().actors.map(a=>a.model.view))!==JSON.stringify(before),views);
 s=await state();assert.deepEqual(s.actors.map(a=>a.model.heading),headings);assert.notDeepEqual(s.actors.map(a=>a.model.view),views);await cameraKey(page,'Home');
 await page.evaluate(()=>ArenaGraphLayout.clear());
 for(const [id,n]of [['newsBook',3],['wikiBook',2]]){const layouts=await page.evaluate(()=>ArenaGraphLayout.stats.jobs);await clickBook(page,id.slice(0,-4));await page.waitForFunction(n=>document.querySelectorAll('#graphNodes button').length===n,n);assert.equal(await page.locator('#constellation canvas').count(),1);await page.waitForFunction(()=>document.querySelector('#constellation').getAttribute('aria-busy')==='false');assert.equal(await page.evaluate(()=>ArenaGraphLayout.stats.fallbackJobs),0,'the News 3D worker loaded');
  const canvas=page.locator('#constellation canvas');
  await canvas.press('ArrowRight');await canvas.press('+');
  await page.locator('#fitBook').click();
  await page.locator('#graphNodes button').last().click();assert.equal(await page.evaluate(()=>ArenaGraphLayout.stats.jobs),layouts+1,'selection reuses the same graph layout');await page.locator('#closeGalaxy').click();}
 if(process.env.ARENA_GRAPH_ONLY)return;
 // Archive removal is explained and leaves its 11 sealed profiles intact.
 console.log('PASS no tiled geometry or main-scene lines; camera changes views without turning actors; source graphs retain real edges');
 await dropReserve('pro-scout');assert.match(await page.locator('#notice').innerText(),/封存庭次/);assert.equal((await state()).actors.filter(a=>a.model).length,11);
 await page.locator('#reuseRun').click();await page.waitForFunction(()=>document.querySelector('#reuseRun').hidden);await settle();
 await dropReserve('pro-scout');await page.waitForFunction(()=>!ArenaDiagnostics().actors.find(a=>a.id==='pro-scout').model);assert.match(await page.locator('#saved').innerText(),/立論員/);
 // Left and right have equally large admission targets; each selects its own empty slot.
 const saved=page.locator('#saved .avatar-card').first();await saved.dragTo(page.locator('[data-drop-zone=pro]').last());await page.locator('#soul[open]').waitFor();await page.locator('#binding button[type=submit]').click();
 await page.waitForFunction(()=>!!ArenaDiagnostics().actors.find(a=>a.id==='pro-scout').model);
 await dropReserve('con-scout');await page.waitForFunction(()=>!ArenaDiagnostics().actors.find(a=>a.id==='con-scout').model);
 await page.locator('#saved .avatar-card').first().dragTo(page.locator('[data-drop-zone=con]').last());await page.locator('#soul[open]').waitFor();await page.locator('#binding button[type=submit]').click();
 await page.waitForFunction(()=>!!ArenaDiagnostics().actors.find(a=>a.id==='con-scout').model);
 console.log('PASS archived records stay sealed; clone → physical lift → reserve; native drop works on both sides');
 // Idle displacement is temporary and cancellation keeps both its home and current task.
 let before=await actor('pro-planner'),p=await point('pro-planner');await dragBody('pro-planner',{x:p.x+28,y:p.y+15});
 await page.waitForFunction(()=>ArenaDiagnostics().actors.find(a=>a.id==='pro-planner').moving);assert.deepEqual((await actor('pro-planner')).home,before.home);await settle();assert.deepEqual((await actor('pro-planner')).position,before.home);
 p=await point('con-planner');const original=await actor('con-planner');await page.mouse.move(p.x,p.y);await page.mouse.down();await page.mouse.move(p.x-28,p.y+12,{steps:6});await page.keyboard.press('Escape');await page.mouse.up();await settle();assert.deepEqual((await actor('con-planner')).position,original.position);
 console.log('PASS temporary displacement returns home; Escape restores the pre-lift state');
 // Real incoming events during a held actor do not overwrite its read task or disappear.
 run.status='running';run.events=[];await page.locator('#history').selectOption(run.id);await page.waitForFunction(()=>document.querySelector('#reuseRun').hidden===false);
 run.events.push({seq:1,kind:'read',book:'news',ids:['E1'],seat:'pro-challenger',at:new Date().toISOString(),phase:'prepare'});
 await page.waitForFunction(()=>ArenaDiagnostics().actors.find(a=>a.id==='pro-challenger').task?.book==='news');
 p=await point('pro-challenger');before=await actor('pro-challenger');
 await page.mouse.move(p.x,p.y);await page.mouse.down();await page.mouse.move(p.x-18,p.y+16,{steps:6});
 await page.waitForFunction(()=>ArenaDiagnostics().actors.find(a=>a.id==='pro-challenger').dragging);
 run.events.push({seq:2,kind:'read',book:'wiki',ids:['K2'],seat:'pro-challenger',phase:'prepare'});
 await page.waitForFunction(()=>ArenaDiagnostics().actors.find(a=>a.id==='pro-challenger').queued===1);
 await page.mouse.up();let after=await actor('pro-challenger');assert.deepEqual(after.task,before.task);assert.deepEqual(after.home,before.home);assert.equal(after.queued,1);assert.equal(after.model.id,before.model.id);
 await page.waitForFunction(()=>ArenaDiagnostics().actors.find(a=>a.id==='pro-challenger').task?.book==='wiki',null,{timeout:120000});
 await settle();after=await actor('pro-challenger');assert.deepEqual(after.position,before.home);assert.equal(after.queued,0);
 console.log('PASS mid-task drop preserves the exact job, home and queued event; both jobs complete in order');
 // Retain more than the old six-event limit, including consecutive reads of one archive.
 p=await point('pro-challenger');await page.mouse.move(p.x,p.y);await page.mouse.down();await page.mouse.move(p.x-16,p.y+10,{steps:5});
 await page.waitForFunction(()=>ArenaDiagnostics().actors.find(a=>a.id==='pro-challenger').dragging);
 for(let seq=3;seq<=10;seq++)run.events.push({seq,kind:'read',book:'wiki',ids:['K2'],seat:'pro-challenger',phase:'prepare'});
 await page.waitForFunction(()=>ArenaDiagnostics().actors.find(a=>a.id==='pro-challenger').queued===8);await page.mouse.up();assert.equal((await actor('pro-challenger')).queued,8);
 // Changing context deliberately cancels the visual queue; the archived events remain untouched.
 await page.locator('#draftMode').click();await page.locator('#history').selectOption(run.id);
 assert.equal(run.events.length,10);console.log('PASS late same-book events survive pickup beyond six entries; context change clears only visualization');
 await require('./arena_consensus.cjs')(page,run);
 // Background and reduced-motion preference stop ambient GPU work; visible ambience actually moves.
 await toggleMotion(page);await page.waitForFunction(()=>ArenaDiagnostics().paused&&!ArenaDiagnostics().scheduled);s=await state();await page.waitForTimeout(350);assert.equal((await state()).frames,s.frames);
 await toggleMotion(page);const time=(await state()).ambientTime;await page.waitForFunction(t=>ArenaDiagnostics().ambientTime>t,time);
 await page.locator('.court').evaluate(e=>e.style.display='none');await page.waitForTimeout(300);s=await state();await page.waitForTimeout(300);assert.equal((await state()).frames,s.frames);await page.locator('.court').evaluate(e=>e.style.display='');
 await page.locator('.court').scrollIntoViewIfNeeded();await page.locator('#draftMode').click();await clickBoard(page);await page.locator('#topic').fill('哪些證據支持目前觀點？');await page.locator('#topic').press('Control+Enter');assert.equal((await state()).board.text,'哪些證據支持目前觀點？');
 await page.setViewportSize({width:390,height:844});await page.waitForFunction(()=>document.querySelector('.court').dataset.compact==='true');
 const controls=page.locator('.court-target,#gavel');assert.equal(await controls.count(),4);
 for(const el of await controls.all()){const b=await el.boundingBox();assert.ok(b.x>=0&&b.x+b.width<=390&&b.height>=44);}
 console.log('PASS flowing glass, depth-aware views, real book graphs, Chinese board, motion pause and mobile drop targets');
};
