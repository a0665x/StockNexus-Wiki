const {clickBoard,cameraKey,toggleMotion}=require('./helpers/arena-input.cjs');
/* User gestures against a rendered scene; shared by standalone and workbench BDD. */
const assert=require('node:assert/strict');
module.exports=async function cameraAcceptance(page,court=page){
 const state=()=>court.evaluate(()=>ArenaDiagnostics());
 await cameraKey(court,'Home');
 await court.waitForFunction(()=>!ArenaDiagnostics().scheduled);
 const original=await state(),canvas=court.locator('.court>canvas');
 const labels=await court.locator('.bench .court-target').evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return {left:r.left,right:r.right};}));
 assert.ok(labels[0].right<labels[1].left,'For and Against signs must retain separate left/right anchors');
 // The movable printing press occupies the foreground centre. Orbit on bare floor.
 const box=await canvas.boundingBox(),x=box.x+box.width*.39,y=box.y+box.height*.81;
 assert.equal(original.actors.filter(a=>a.id.startsWith('judge')).length,3);
 assert.ok(original.actors.filter(a=>a.id.startsWith('judge')).every(a=>Math.abs(a.floor-.9)<1e-8));
 await page.mouse.move(x,y);await page.mouse.wheel(0,-240);
 await court.waitForFunction(d=>ArenaDiagnostics().camera.distance<d,original.camera.distance);
 const zoomed=await state();assert.deepEqual(zoomed.camera.target,original.camera.target);
 await page.mouse.move(x,y);
 assert.equal(await canvas.evaluate(el=>el.matches('.over-actor,.over-press,.over-book')),false,'orbit gesture must start on bare floor');
 await page.mouse.down();await page.mouse.move(x+110,y-30,{steps:7});await page.mouse.up();
 const orbited=await state();assert.notDeepEqual(orbited.camera.position,zoomed.camera.position);
 assert.ok(Math.abs(orbited.camera.distance-zoomed.camera.distance)<.01);
 await page.mouse.move(x,y);await page.mouse.down({button:'right'});await page.mouse.move(x+55,y,{steps:5});await page.mouse.up({button:'right'});
 assert.notDeepEqual((await state()).camera.target,orbited.camera.target);
 await canvas.focus();await page.keyboard.press('Home');assert.deepEqual((await state()).camera.position,original.camera.position);
 await page.keyboard.press('ArrowRight');assert.notDeepEqual((await state()).camera.position,original.camera.position);
 await page.keyboard.press('Shift+ArrowRight');assert.notDeepEqual((await state()).camera.target,original.camera.target);
 await page.keyboard.press('Home');
 await court.waitForFunction(()=>!ArenaDiagnostics().scheduled);
 for(const book of ['news','wiki']){
  const hit=(await state()).books[book],rect=await canvas.boundingBox();
  await page.mouse.click(rect.x+hit.x,rect.y+hit.y);
  await court.locator('#galaxy[open]').waitFor();
  assert.ok(await court.locator('#graphNodes button').count()>0,book+' physical book must open its real graph');
  assert.match(await court.locator('#galaxy h2').innerText(),book==='news'?/新聞|News/:/Wiki/);
  await page.keyboard.press('Escape');
  assert.equal(await court.evaluate(()=>document.activeElement.id),book+'Book');
 }
 const point=(await state()).books.news,rect=await canvas.boundingBox();
 await page.mouse.move(rect.x+point.x,rect.y+point.y);await page.mouse.down();await page.mouse.move(rect.x+point.x+80,rect.y+point.y+30,{steps:6});await page.mouse.up();
 assert.equal(await court.locator('#galaxy').evaluate(el=>el.open),false,'orbiting over a book is not a click');
 await cameraKey(court,'b');
 await court.evaluate(()=>document.fonts.ready);
 assert.equal((await state()).camera.view,'board');
 assert.equal((await state()).board.text,await court.locator('#topicInk').innerText());
 assert.equal((await state()).board.fits,true);
 assert.equal(await court.evaluate(()=>document.fonts.check('148px "Arena Rounded"')),true);
 const topic=await court.locator('#topicInk').innerText();
 const long='檢視真實新聞、風險與成長假設，逐項核對來源。'.repeat(20).slice(0,360);
 await court.locator('#topicInk').evaluate((el,text)=>{el.textContent=text;},long);
 await court.waitForFunction(text=>ArenaDiagnostics().board.text===text,long);
 assert.equal((await state()).board.fits,true);assert.equal((await state()).board.lines.join(''),long);
 await court.locator('#topicInk').evaluate((el,text)=>{el.textContent=text;},topic);
 await court.waitForFunction(text=>ArenaDiagnostics().board.text===text,topic);
 await cameraKey(court,'Home');
 // The flowing galaxy intentionally redraws at a low rate. Only a paused scene
 // should have no further frames; scheduled=false alone is an inter-frame gap.
 const wasPaused=(await state()).paused;if(!wasPaused)await toggleMotion(page,court);
 await court.waitForFunction(()=>ArenaDiagnostics().paused&&!ArenaDiagnostics().scheduled);const frames=(await state()).frames;
 await page.waitForTimeout(250);assert.equal((await state()).frames,frames,'a paused camera must rest without a perpetual animation loop');
 if(!wasPaused){await toggleMotion(page,court);await court.waitForFunction(()=>!ArenaDiagnostics().paused);}
 console.log('PASS three raised reviewers; wheel, orbit, pan, keyboard, reset, board focus, direct book picking and drag/click separation');
};
