const assert=require('node:assert/strict');
module.exports=async(page,run)=>{
 const initial=await page.evaluate(()=>ArenaDiagnostics()),ids=initial.actors.map(a=>a.model.id);
 run.events.push({seq:Math.max(0,...run.events.map(e=>e.seq))+1,at:new Date().toISOString(),kind:'brief',seat:'pro-scout',recipient:'con-scout',phase:'regroup'});
 await page.waitForFunction(()=>{const a=ArenaDiagnostics().actors;return a.find(a=>a.id==='pro-scout').model.clip==='Talk'&&a.find(a=>a.id==='con-scout').model.clip==='Talk'&&Math.abs(a.find(a=>a.id==='pro-scout').model.deformation.tilt)>.001;},null,{timeout:90000});
 const s=await page.evaluate(()=>ArenaDiagnostics()),a=s.actors.find(a=>a.id==='pro-scout'),b=s.actors.find(a=>a.id==='con-scout');
 assert.ok(Math.hypot(a.position.x-b.position.x,a.position.z-b.position.z)>=2.4);
 for(const [from,to]of [[a,b],[b,a]])assert.ok(Math.cos(Math.atan2(to.position.x-from.position.x,to.position.z-from.position.z)-from.model.heading)>.8,'both participants face the actual partner');
 assert.deepEqual(s.actors.map(a=>a.model.id),ids,'discussion does not clone actors');
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!ArenaDiagnostics().actors.some(a=>a.moving));
 console.log('PASS actual delivery routes to a partner; both 3D bodies face each other and twist without clones or overlap');
};
