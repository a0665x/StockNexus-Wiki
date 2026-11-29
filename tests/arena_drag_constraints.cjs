/* Real pointer capture/raycasting through the spatial controller, independent of GPU speed. */
const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});try{
 const page=await browser.newPage({viewport:{width:700,height:550}});await page.setContent('<style>body{margin:0}canvas{width:700px;height:550px;touch-action:none}</style><main id="host"><canvas tabindex="0"></canvas><div id="boardEditor" hidden></div></main>');
 for(const file of ['vendor/arena-three.min.js','arena-layout.js','arena-motion.js','arena-spatial.js'])await page.addScriptTag({path:path.resolve('dist',file)});
 const points=await page.evaluate(()=>{
  const T=ArenaThree,M=ArenaMotion,canvas=document.querySelector('canvas'),host=document.querySelector('main'),camera=new T.PerspectiveCamera(42,700/550,.1,100);camera.position.set(0,16,28);camera.lookAt(-4,0,0);camera.updateMatrixWorld();
  const root=new T.Group(),model=new T.Mesh(new T.BoxGeometry(1.8,2.5,1.5),new T.MeshBasicMaterial());model.position.y=1.4;root.add(model);root.position.set(-5,0,-3);root.updateMatrixWorld(true);
  const actor={id:'pro-scout',position:{x:-5,z:-3},home:{x:-5,z:-3},model:{root,model}},actors=new Map([[actor.id,actor]]),board=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial());board.position.set(100,100,100);board.updateMatrixWorld();
  const project=(p,y=0)=>{const v=new T.Vector3(p.x,y,p.z).project(camera);return {x:(v.x+1)*350,y:(1-v.y)*275};};
  const place=(a,p)=>{a.position={...p};root.position.x=p.x;root.position.z=p.z;root.updateMatrixWorld(true);};
  const spatial=ArenaSpatial.mount({canvas,camera,host,actors,environment:()=>null,board,books:[],control:{enable(){}},wake(){},lift:a=>a.dragging=true,preview:place,finish:(a,p)=>{if(p)place(a,p);a.dragging=false;},project});
  const start=project(actor.position,1.4),ground=spatial.point({clientX:start.x,clientY:start.y}),offset={x:actor.position.x-ground.x,z:actor.position.z-ground.z};
  const obstacle=M.obstacles.find(o=>o.x<-7&&o.z===0),target={x:obstacle.x,z:obstacle.z},pointer=project({x:target.x-offset.x,z:target.z-offset.z});
  for(const [id,p] of Object.entries(M.homes))if(id!==actor.id)actors.set(id,{id,position:{...p},model:{root:new T.Group(),model:new T.Group()}});
  window.dragProbe={actor,actors,canvas,spatial,target};return {start,pointer,target,blocked:!M.walkable(target)};
 });
 assert.ok(points.blocked);await page.mouse.move(points.start.x,points.start.y);await page.mouse.down();await page.mouse.move(points.pointer.x,points.pointer.y,{steps:10});
 const held=await page.evaluate(()=>({position:{...dragProbe.actor.position},dragging:dragProbe.actor.dragging,captured:dragProbe.canvas.hasPointerCapture(1)}));
 await page.mouse.up();const dropped=await page.evaluate(()=>{
  const {actor,actors}=dragProbe,others=[...actors.values()].filter(a=>a!==actor).map(a=>a.position),route=ArenaMotion.route(actor.position,actor.home,others);
  return {position:{...actor.position},valid:ArenaMotion.walkable(actor.position),home:actor.home,dragging:actor.dragging,route};
 });
 console.log(JSON.stringify({points,held,dropped}));assert.ok(held.dragging&&held.captured);assert.ok(Math.hypot(held.position.x-points.target.x,held.position.z-points.target.z)<.1,'A lifted actor must keep following the pointer over furniture');
 assert.ok(dropped.valid&&!dropped.dragging);assert.deepEqual(dropped.home,{x:-5,z:-3});assert.ok(dropped.route.length>1,'Landing must remain navigable with all other seats occupied');console.log('PASS lifted drag crosses furniture; release selects a navigable landing and retains home with occupied seats');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
