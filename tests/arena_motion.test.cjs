const test=require('node:test');
const assert=require('node:assert/strict');
const motion=require('../dist/arena-motion.js');
test('A full court can visit both archives with the front press centered or moved to any corner',()=>{
 const press=motion.pressBase,original={...press};
 try{
  assert.equal(press.x,0);
  for(const [x,z] of [[0,press.z],[-2.25,6.75],[2.25,6.75],[-2.25,8.5],[2.25,8.5]]){
   Object.assign(press,{x,z});
   assert.equal(motion.walkable(press),false);
   for(const home of Object.values(motion.homes)){
    const others=Object.values(motion.homes).filter(p=>p!==home);
    for(const to of Object.values(motion.destinations))assert.ok(motion.route(home,to,others).length>1);
   }
  }
 }finally{Object.assign(press,original);}
});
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
test('Given a crowded floor, routes clear other bodies and keep their final destinations separated',()=>{
 for(const [id,home] of Object.entries(motion.homes)){
  const others=Object.entries(motion.homes).filter(([key])=>key!==id).map(([,p])=>p);
  for(const goal of Object.values(motion.destinations)){
   const path=motion.route(home,goal,others);assert.ok(path.length>1,id+' can reach the archive');
   let p={...home};const remaining=path.slice(1);while(remaining.length){p=motion.follow(p,remaining,.05);assert.ok(others.every(q=>Math.hypot(p.x-q.x,p.z-q.z)>=2.39));}
  }
 }
});
test('Agreement requires real matching findings by distinct reviewers, not one vote or a chat animation',()=>{
 const verdict=(reviews,finding='supported')=>({seats:{'judge-1':{},'judge-2':{}},packet:{sources:[{id:'E1',text:'Exact evidence'}]},verdicts:[{claim:'C1',finding,reviews}]});
 const r=(seat,finding)=>({seat,finding,citations:[{id:'E1',quote:'Exact evidence'}]});
 for(const reviews of [[],[r('judge-1','supported')],[r('judge-1','supported'),r('judge-2','contradicted')],[r('judge-1','supported'),r('judge-1','supported')],[r('judge-1'),r('judge-2')],[r('judge-1','abstain'),r('judge-2','abstain')]])assert.deepEqual(motion.agreements(verdict(reviews)),[]);
 assert.deepEqual(motion.agreements(verdict([r('judge-1','insufficient'),r('judge-2','insufficient')],'insufficient')),[]);
 assert.deepEqual(motion.agreements(verdict([{...r('judge-1','supported'),citations:[]},r('judge-2','supported')])),[]);
 assert.deepEqual(motion.agreements(verdict([r('judge-1','supported'),r('judge-2','supported')],'unresolved')),[]);
 assert.deepEqual(motion.agreements(verdict([r('judge-1','supported'),r('judge-2','supported')])),[{key:'C1:supported',seats:['judge-1','judge-2']}]);
});
test('Adding a new seat after a manual move finds a safe nearby position instead of overlapping bodies',()=>{
 const taken={x:-5,z:2},p=motion.safePlacement(taken,[taken]);assert.ok(p&&motion.walkable(p));assert.ok(Math.hypot(p.x-taken.x,p.z-taken.z)>=2.5);
 const manual={x:-5.27,z:1.875};assert.deepEqual(motion.safePlacement(manual,[]),manual,'valid precise placements do not snap on reload');
});
test('Dropping over a desk lands on a navigable point and resumes home with occupied seats',()=>{
 for(const side of ['pro','con'])for(const crowded of [false,true]){
  const id=side+'-scout',home=motion.homes[id],others=crowded?Object.entries(motion.homes).filter(([key])=>key!==id).map(([,p])=>p):[];
  const landing=motion.safePlacement({x:side==='pro'?-8.28:8.28,z:0},others);
  assert.ok(landing&&motion.walkable(landing));
  const route=motion.route(landing,home,others);
  assert.ok(route.length>1,`${side} crowded=${crowded}: landing ${JSON.stringify(landing)} must resume the original job`);
  let position={...landing},frames=0;const remaining=route.slice(1);
  while(remaining.length&&frames++<2000){position=motion.follow(position,remaining,.05);assert.ok(motion.walkable(position));}
  assert.deepEqual(position,home);assert.ok(frames<2000);
 }
});
test('Outer drops on either side land in the original task’s connected aisle, with every other seat occupied',()=>{
 for(const id of ['pro-scout','con-scout','pro-planner','con-planner','judge-2']){
  const home=motion.homes[id],others=Object.entries(motion.homes).filter(([k])=>k!==id).map(([,p])=>p);
  for(const x of [-14,-11,0,11,14])for(const z of [-9,-3,4,10,12]){
   const landing=motion.safePlacement({x,z},others,home);
   assert.ok(landing,'a connected landing must exist');
   assert.ok(motion.route(landing,home,others).length,`${id}: ${x},${z} strands the actor at ${JSON.stringify(landing)}`);
  }
 }
});
test('Large books retain depth before and after the News 3D worker, without changing saved edges',()=>{
 const vm=require('node:vm'),fs=require('node:fs');
 const nodes=Array.from({length:600},(_,i)=>({id:'N'+i}));
 const links=nodes.slice(1).map(({id},i)=>['N'+Math.floor(i/3),id]);
 const before=JSON.stringify({nodes,links});
 let reply;
 const ctx=vm.createContext({setTimeout,clearTimeout,setInterval,clearInterval,performance,postMessage:x=>{reply=x;}});
 ctx.self=ctx;ctx.importScripts=(...paths)=>paths.forEach(file=>vm.runInContext(fs.readFileSync('dist'+file,'utf8'),ctx));
 vm.runInContext(fs.readFileSync('dist/arena-layout-worker.js','utf8'),ctx);
 ctx.onmessage({data:{nodes,links}});
 assert.equal(reply.error,undefined);
 for(const positions of [motion.initialLayout(nodes),new Map(reply.positions)]){
  assert.equal(positions.size,nodes.length);
  const span=k=>{const values=[...positions.values()].map(p=>p[k]);return Math.max(...values)-Math.min(...values);};
  assert.ok(span('z')>.45*Math.max(span('x'),span('y')));
 }
 assert.equal(JSON.stringify({nodes,links}),before);
});
