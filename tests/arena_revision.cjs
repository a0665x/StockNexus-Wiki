/* Real pointer/keyboard BDD for the model editor, orbit-safe controls and activity window. */
const assert=require('node:assert/strict');
module.exports=async(page,run)=>{
 await page.locator('#history').selectOption(run.id);await page.waitForFunction(()=>ArenaDiagnostics().actors.filter(a=>a.model).length===11);
 await page.locator('#pauseScene').click();await page.waitForFunction(()=>ArenaDiagnostics().paused&&!ArenaDiagnostics().scheduled);
 await page.locator('#toggleSeats').click();await page.locator('.camera-tools summary').click();
 for(let i=0;i<8;i++){
  await page.locator('[data-camera=turnRight]').click();
  for(const side of ['pro','con']){
   await page.locator('[data-seat="'+side+'-planner"] strong').click();
   await page.locator('#soul[open]').waitFor();assert.match(await page.locator('#soulTitle').innerText(),/推論規劃員/);
   await page.locator('#dismiss').click();
  }
 }
 await page.locator('.camera-tools summary').click();await page.locator('[data-camera=home]').click();await page.locator('#toggleSeats').click();
 console.log('PASS planner configuration remains accessible through eight orbit angles, both sides');
 await page.locator('#openEvents').click();const panel=page.locator('#eventsWindow');await panel.waitFor({state:'visible'});
 assert.equal(await page.locator('#sourcePane #eventLog').count(),0);
 const first=await panel.boundingBox(),handle=await page.locator('#moveEvents').boundingBox();
 await page.mouse.move(handle.x+handle.width/2,handle.y+handle.height/2);await page.mouse.down();await page.mouse.move(260,220,{steps:8});await page.mouse.up();
 let moved=await panel.boundingBox();assert.ok(Math.abs(first.x-moved.x)>20);await page.locator('#moveEvents').focus();await page.keyboard.press('ArrowRight');const keyed=await panel.boundingBox();assert.ok(keyed.x>moved.x);
 const corner=await panel.locator('[data-resize-edge=se]').boundingBox();await page.mouse.move(corner.x+4,corner.y+4);await page.mouse.down();await page.mouse.move(corner.x+90,corner.y+80,{steps:5});await page.mouse.up();
 const resized=await panel.boundingBox();assert.ok(resized.width>keyed.width+40&&resized.height>keyed.height+40);
 // This window is nonmodal: the camera continues to respond without dismissing it.
 const camera=await page.evaluate(()=>ArenaDiagnostics().camera);await page.locator('[data-camera=in]').click();assert.notDeepEqual(await page.evaluate(()=>ArenaDiagnostics().camera),camera);assert.equal(await panel.isVisible(),true);
 await page.locator('#closeEvents').click();assert.equal(await panel.isVisible(),false);await page.locator('#openEvents').click();assert.deepEqual(await panel.boundingBox(),resized);
 await page.setViewportSize({width:700,height:600});const clamped=await panel.boundingBox();assert.ok(clamped.x>=0&&clamped.y>=0&&clamped.x+clamped.width<=700&&clamped.y+clamped.height<=600);
 await page.locator('#moveEvents').focus();await page.keyboard.press('Escape');assert.equal(await panel.isVisible(),false);
 await page.setViewportSize({width:1600,height:1100});
 console.log('PASS nonmodal activity window moves, resizes, reopens, reclamps and closes by keyboard');
 await page.locator('#reuseRun').click();await page.locator('#toggleSeats').click();await page.locator('[data-seat="pro-planner"] strong').click();
 assert.equal(await page.locator('#model').evaluate(n=>n.tagName),'SELECT');assert.ok((await page.locator('#model option').count())>=1);
 await page.locator('#persona').fill('Keep contrary evidence');await page.locator('#binding [type=submit]').click();
 await page.locator('#saved .avatar-card').first().click();await page.locator('#soul[open]').waitFor();assert.equal(await page.locator('#persona').inputValue(),'Keep contrary evidence');
 await page.locator('#persona').fill('Updated reserve instructions');await page.locator('#binding [type=submit]').click();
 assert.equal(await page.locator('#soul').isVisible(),false);
 await page.evaluate(()=>AtlasI18n.setLanguage('en'));await page.locator('#openEvents').click();assert.equal(await page.locator('#eventsTitle').innerText(),'Discussion activity');await page.locator('#closeEvents').click();
 console.log('PASS saved-agent editor opens directly, retains model and prompt, and activity controls translate');
};
