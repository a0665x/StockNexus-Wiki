const test=require('node:test');
const assert=require('node:assert/strict');
const motion=require('../dist/arena-motion.js');
test('Given occupied desks, when an agent visits an archive, then every step stays in a walkable aisle',()=>{
 for(const home of Object.values(motion.homes))for(const goal of Object.values(motion.destinations)){
  const route=motion.route(home,goal);
  assert.ok(route.length>1);assert.deepEqual(route[0],home);assert.deepEqual(route.at(-1),goal);
  for(let i=1;i<route.length;i++){
   const a=route[i-1],b=route[i];
   for(let t=0;t<=1;t+=.05)assert.ok(motion.walkable({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}));
  }
 }
});
test('Given a long frame or resumed tab, when an agent advances, then speed is bounded and the destination is not overshot',()=>{
 const start={x:0,z:0},goal={x:10,z:0};
 assert.ok(motion.advance(start,goal,20).x<=.15);
 assert.deepEqual(motion.advance({x:9.99,z:0},goal,.05),goal);
});
test('Given the same sealed graph, layout is deterministic, three dimensional and keeps only provided links',()=>{
 const nodes=[{id:'A'},{id:'B'},{id:'C'}],links=[['A','B']];
 const a=motion.layout(nodes,links),b=motion.layout(nodes,links);
 assert.deepEqual(a,b);assert.equal(a.size,3);
 assert.equal(new Set([...a.values()].map(p=>p.z)).size,3);
 assert.deepEqual(links,[['A','B']]);
});
test('Given a corner inside this frame, remaining distance continues along the next aisle without speeding up',()=>{
 const path=[{x:.05,z:0},{x:.05,z:1}];
 const after=motion.follow({x:0,z:0},path,.05);
 assert.ok(Math.abs(after.x-.05)<1e-9);assert.ok(Math.abs(after.z-.03)<1e-9);assert.equal(path.length,1);
 assert.deepEqual(motion.follow(after,[],5),after);
});
test('A conversation stops beside the recipient, with a navigable route and no overlapping seat',()=>{
 for(const [id,home] of Object.entries(motion.homes)){
  const goal=motion.meetingPoint(id);assert.ok(goal);assert.ok(motion.walkable(goal));assert.ok(Math.hypot(goal.x-home.x,goal.z-home.z)>=1.5);
  for(const start of Object.values(motion.homes))assert.ok(motion.route(start,goal).length);
 }
});
test('Every seat completes archive visits and returns through safe bounded simulation steps',()=>{
 for(const home of Object.values(motion.homes))for(const archive of Object.values(motion.destinations)){
  let position={...home};
  for(const destination of [archive,home]){
   const path=motion.route(position,destination).slice(1);let frames=0;
   while(path.length&&frames++<1000){const before=position;position=motion.follow(position,path,frames%7===0?.4:1/30);assert.ok(Math.hypot(position.x-before.x,position.z-before.z)<=.130001);assert.ok(motion.walkable(position));}
   assert.deepEqual(position,destination);assert.ok(frames<1000);
  }
 }
});
test('Reviewers descend the three low risers without walking off the high sides of the platform',()=>{
 for(const [id,home] of Object.entries(motion.homes).filter(([id])=>id.startsWith('judge'))){
  assert.ok(Math.abs(motion.heightAt(home)-.9)<1e-8);
  for(const book of Object.values(motion.destinations)){
   let point={...home},lastHeight=motion.heightAt(point);const path=motion.route(home,book).slice(1),levels=new Set([lastHeight.toFixed(1)]);
   for(let frame=0;path.length&&frame<2000;frame++){
    point=motion.follow(point,path,.05);const height=motion.heightAt(point);
    assert.ok(Math.abs(height-lastHeight)<=.301,id+' attempted a cliff edge');lastHeight=height;levels.add(height.toFixed(1));
   }
   assert.deepEqual([...levels].sort(),['0.0','0.3','0.6','0.9']);assert.deepEqual(point,book);
  }
 }
});
