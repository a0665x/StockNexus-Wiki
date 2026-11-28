/* Deterministic room navigation and graph placement; no network or inferred edges. */
(function(root){
 'use strict';
 const roles=['scout','challenger','planner','lead'];
 const homes=Object.fromEntries(['pro','con'].flatMap(side=>roles.map((role,i)=>[side+'-'+role,{x:side==='pro'?-4:4,z:-1+i*3}])));
 for(let i=1;i<=3;i++)homes['judge-'+i]={x:(i-2)*4,z:-3.5};
 const destinations={news:{x:-2,z:2.5},wiki:{x:2,z:2.5}};
 const obstacles=[...['pro','con'].flatMap(side=>roles.map((_,i)=>({x:side==='pro'?-6:6,z:i*3,width:2.5,depth:1}))),
  ...['pro','con'].flatMap(side=>roles.map((_,i)=>({x:side==='pro'?-6:6,z:-1.85+i*3,width:.9,depth:.8}))),
  ...[-4,0,4].map(x=>({x,z:-6.85,width:.9,depth:.8})),
  {x:0,z:-7.5,width:4,depth:.4},
  {x:0,z:-5,width:10.5,depth:1.1},{x:-2,z:1,width:2,depth:1},{x:2,z:1,width:2,depth:1},
  {x:0,z:6.4,width:2.5,depth:2.5},{x:-1.7,z:6.4,width:.85,depth:.85},{x:1.7,z:6.4,width:.85,depth:.85}];
 const walkable=p=>p.x>=-9&&p.x<=9&&p.z>=-7.5&&p.z<=10&&!obstacles.some(o=>Math.abs(p.x-o.x)<o.width/2+.65&&Math.abs(p.z-o.z)<o.depth/2+.65);
 function meetingPoint(seat){const h=homes[seat];if(!h)return null;return [[h.x<0?1.5:-1.5,0],[0,1.5],[0,-1.5]].map(([x,z])=>({x:h.x+x,z:h.z+z})).find(walkable)||null;}
 const key=p=>p.x+','+p.z;
 function route(start,end){
  const snap=p=>({x:Math.round(p.x*2)/2,z:Math.round(p.z*2)/2});
  const a=snap(start),b=snap(end),goal=key(b),open=[a],cost=new Map([[key(a),0]]),previous=new Map(),points=new Map([[key(a),a]]);
  if(!walkable(a)||!walkable(b))return [];
  while(open.length){
   open.sort((p,q)=>(cost.get(key(p))+Math.abs(p.x-b.x)+Math.abs(p.z-b.z))-(cost.get(key(q))+Math.abs(q.x-b.x)+Math.abs(q.z-b.z)));
   const p=open.shift(),id=key(p);
   if(id===goal){
    const path=[b];let k=goal;while(previous.has(k)){k=previous.get(k);path.unshift(points.get(k));}
    path[0]={...start};path[path.length-1]={...end};
    return path.filter((v,i)=>i===0||i===path.length-1||(path[i-1].x!==path[i+1].x&&path[i-1].z!==path[i+1].z));
   }
   for(const [dx,dz] of [[.5,0],[0,.5],[-.5,0],[0,-.5]]){
    const n={x:p.x+dx,z:p.z+dz},k=key(n),g=cost.get(id)+.5;
    if(!walkable(n)||g>=(cost.get(k)??Infinity))continue;
    cost.set(k,g);previous.set(k,id);points.set(k,n);open.push(n);
   }
  }
  return [];
 }
 function advance(p,target,seconds){
  const d=Math.hypot(target.x-p.x,target.z-p.z),step=Math.min(d,1.6*Math.max(0,Math.min(.05,seconds)));
  return d?{x:p.x+(target.x-p.x)*step/d,z:p.z+(target.z-p.z)*step/d}:{...target};
 }
 // Carry the remainder of a frame around a waypoint; corners must not slow or teleport an actor.
 function follow(p,path,seconds,speed=1.6){
  let remaining=Math.max(0,Math.min(1.6,speed))*Math.max(0,Math.min(.05,seconds)),point={...p};
  while(path.length&&remaining>0){const target=path[0],d=Math.hypot(target.x-point.x,target.z-point.z),step=Math.min(d,remaining);
   if(d)point={x:point.x+(target.x-point.x)*step/d,z:point.z+(target.z-point.z)*step/d};
   remaining-=step;if(d<=step+.000001){point={...target};path.shift();}else break;
  }return point;
 }
 function layout(nodes,links){
  const point=new Map(nodes.map((n,i)=>[n.id,{x:Math.cos(i*2.399)*Math.sqrt(i+1),y:Math.sin(i*2.399)*Math.sqrt(i+1)*.7,z:Math.sin(i*1.73)*1.8}]));
  for(let step=0;step<100;step++){
   const force=new Map(nodes.map(n=>[n.id,{x:0,y:0,z:0}]));
   function push(a,b,k){const p=point.get(a),q=point.get(b);if(!p||!q)return;const d=Math.max(.1,Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z));for(const axis of ['x','y','z']){const f=(p[axis]-q[axis])/d*k(d);force.get(a)[axis]+=f;force.get(b)[axis]-=f;}}
   for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++)push(nodes[i].id,nodes[j].id,d=>.08/(d*d));
   for(const [a,b] of links)push(a,b,d=>(1.6-d)*.018);
   for(const [id,p] of point)for(const axis of ['x','y','z'])p[axis]+=force.get(id)[axis]-p[axis]*.002;
  }
  return point;
 }
 const api={homes,destinations,obstacles,walkable,route,advance,follow,meetingPoint,layout};
 if(typeof module==='object')module.exports=api;else root.ArenaMotion=api;
})(globalThis);
