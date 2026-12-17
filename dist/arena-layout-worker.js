'use strict';
importScripts('/arena-layout.js','/arena-motion.js','/vendor/news-force.min.js');

// Use the News 3D solver on private copies. Only the book's real edges exert attraction.
self.onmessage=({data:{nodes,links}})=>{
 try{
  const seeds=ArenaMotion.initialLayout(nodes);
  const points=nodes.map(({id})=>({id,...seeds.get(id)}));
  const edges=links.map(([source,target])=>({source,target}));
  const ticks=nodes.length>1500?28:60;
  const sim=NewsForce.forceSimulation(points,3).stop().alphaDecay(1-Math.pow(.01,1/ticks))
   .force('link',NewsForce.forceLink(edges).id(n=>n.id).distance(2.2).strength(.32))
   .force('charge',NewsForce.forceManyBody().strength(-.65))
   .force('center',NewsForce.forceCenter());
  sim.tick(ticks);
  const radius=points.reduce((r,p)=>Math.max(r,Math.hypot(p.x,p.y,p.z)),1);
  if(!Number.isFinite(radius))throw Error('Invalid layout');
  const scale=1.3*Math.cbrt(nodes.length)/radius;
  self.postMessage({positions:points.map(({id,x,y,z})=>[id,{x:x*scale,y:y*scale,z:z*scale}])});
 }catch{self.postMessage({error:true});}
};
