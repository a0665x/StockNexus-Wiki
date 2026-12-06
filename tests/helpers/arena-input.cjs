/* Native pointer/keyboard input. Diagnostics only locate the rendered board. */
async function clickBoard(court){
 const canvas=court.locator('.court > canvas');
 if(await canvas.isVisible()){
  const point=await canvas.evaluate(()=>window.ArenaDiagnostics().board.point);
  await canvas.click({position:{x:point.x,y:point.y}});
 }else await court.locator('#editTopic').click(); // Accessible WebGL fallback.
 await court.locator('#boardEditor').waitFor({state:'visible'});
}
async function cameraKey(court,key){await court.locator('.court > canvas').press(key);}
async function toggleMotion(page,court=page){
 const reduced=await court.locator('.court').evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 await page.emulateMedia({reducedMotion:reduced?'no-preference':'reduce'});
 // Media changes and their resize/render callbacks are asynchronous browser work.
 await court.locator('.court').evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))));
}
module.exports={clickBoard,cameraKey,toggleMotion};
