const test=require('node:test'),assert=require('node:assert/strict');
const motion=require('../dist/arena-motion.js');
const perf=require('../dist/arena-performance.js');
const layouts=require('../dist/arena-graph-layout.js');
test('The same ten seconds completes the same journey at 10, 30 and 60 FPS, including corners',()=>{
 const distances=[10,30,60].map(fps=>{const clock=perf.clock();let p={x:0,z:0},path=[{x:4,z:0},{x:4,z:30}];
  for(let frame=0;frame<fps*10;frame++)for(const dt of clock.advance(1/fps))p=motion.follow(p,path,dt);
  return p;
 });for(const p of distances){assert.ok(Math.abs(p.x-4)<1e-8);assert.ok(Math.abs(p.z-12)<1e-8);}
});
test('Paused or hidden time never becomes a catch-up leap on resume',()=>{
 const clock=perf.clock();clock.advance(.01);clock.reset();assert.deepEqual(clock.advance(0),[0]);
 assert.ok(clock.advance(20).reduce((a,b)=>a+b,0)<=.250001);clock.advance(.01,false);assert.deepEqual(clock.advance(0),[0]);
});
test('120 Hz presentation interpolates between simulation steps without repeated travel positions',()=>{
 const clock=perf.clock(),path=[{x:100,z:0}];let p={x:0,z:0},before=p;const displayed=[];
 for(let frame=0;frame<120;frame++){for(const dt of clock.advance(1/120)){if(dt)before=p;p=motion.follow(p,path,dt);}displayed.push(perf.interpolate(before,p,clock.alpha).x);}
 for(let i=2;i<displayed.length;i++)assert.ok(Math.abs(displayed[i]-displayed[i-1]-1.6/120)<1e-8);
});
test('Repeated slow active frames lower resolution; idle gaps do not and recovery has hysteresis',()=>{
 const q=perf.quality();for(let n=0;n<20;n++)q.sample(100,100*n,false);assert.equal(q.scale,1);
 for(let n=0;n<8;n++)q.sample(90,2000+100*n,true);assert.ok(q.scale<1&&q.scale>=.55);
 const low=q.scale;for(let n=0;n<10;n++)q.sample(16,4000+n*16,true);assert.equal(q.scale,low);
 for(let n=0;n<180;n++)q.sample(16,5000+n*16,true);assert.ok(q.scale>low&&q.scale<=1);
});
test('Resolution recovers within two seconds of idle viewing instead of waiting for fast active frames',()=>{
 const q=perf.quality();for(let n=0;n<20;n++)q.sample(90,n*100,true);assert.equal(q.scale,.55);
 for(let n=0;n<25;n++)q.sample(83,2500+n*83,false);
 assert.equal(q.scale,1,'Stopping interaction must restore a sharp resting scene');
});
test('A cached layout is reused only for the same stock, version, filter and topology',async()=>{
 const jobs=[];const service=layouts.create({motion,worker:()=>{const w={postMessage(data){jobs.push(data);queueMicrotask(()=>w.onmessage({data:{positions:[...motion.layout(data.nodes,data.links)]}}));},terminate(){}};return w;}});
 const data={nodes:[{id:'a'},{id:'b'}],links:[['a','b']]};
 const first=service.acquire(data,'TSLA:v1:all');await first.ready;first.release();
 const second=service.acquire(data,'TSLA:v1:all');assert.deepEqual(await second.ready,await first.ready);second.release();assert.equal(jobs.length,1);
 for(const scope of ['NVDA:v1:all','TSLA:v2:all','TSLA:v1:filtered']){const view=service.acquire(data,scope);await view.ready;view.release();}assert.equal(jobs.length,4);
});
test('Unsupported workers yield during layout; closing cancels obsolete results',async()=>{
 let yields=0;const service=layouts.create({motion,worker(){throw Error('unsupported');},yieldTask:async()=>{yields++;}}),data={nodes:[{id:'a'},{id:'b'}],links:[['a','b']]};
 const view=service.acquire(data,'fallback');assert.deepEqual(await view.ready,motion.layout(data.nodes,data.links));assert.ok(yields>=100);view.release();
 const cancelled=service.acquire(data,'obsolete');cancelled.release();assert.equal(await cancelled.ready,null);assert.equal(service.stats.cancelled,1);
});
