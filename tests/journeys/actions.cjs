const {clickBoard,cameraKey,toggleMotion}=require('../helpers/arena-input.cjs');
/* Public controls only. Diagnostic reads locate objects in the canvas; they never move them. */
const assert=require('node:assert/strict');
const {until}=require('../helpers/journey-recorder.cjs');
async function admit(f,side,name,avatar='scout'){
 await f.locator('#palette [data-avatar="'+avatar+'"]').click();
 await f.locator('button[data-drop-zone="'+side+'"]').click();
 await f.locator('#agentName').fill(name);
 await f.locator('#binding [type=submit]').click();
}
async function topic(f,value){
 await clickBoard(f);await f.locator('#topic').fill(value);
 await f.locator('#topic').press('Control+Enter');
}
async function actorPoint(f,frame,id){
 const actor=await frame.evaluate(id=>window.ArenaDiagnostics().actors.find(a=>a.id===id),id);
 assert.ok(actor,'Visible scene must contain actor '+id);
 const box=await f.locator('.court > canvas').boundingBox();
 assert.ok(box&&actor.screen.x>=0&&actor.screen.x<=box.width&&actor.screen.y>=0&&actor.screen.y<=box.height,'Actor must be inside the visible canvas');
 return {x:box.x+actor.screen.x,y:box.y+actor.screen.y};
}
async function pickup(page,f,frame,id){
 const p=await actorPoint(f,frame,id);await page.mouse.move(p.x,p.y);await page.mouse.down();
 await page.mouse.move(p.x+12,p.y-18,{steps:5});
 await until(()=>frame.evaluate(id=>!!window.ArenaDiagnostics().actors.find(a=>a.id===id)?.dragging,id),{timeout:4000,description:'Physical pointer picked up '+id});
}
async function dropAt(page,target){
 const b=await target.boundingBox();assert.ok(b,'Drop target is visible');
 await page.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:16});await page.mouse.up();
}
module.exports={admit,topic,pickup,dropAt};
