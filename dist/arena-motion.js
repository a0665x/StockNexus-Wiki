/* Deterministic room navigation and graph placement; no network or inferred edges. */
(function(root){
 'use strict';
 const roles=['scout','challenger','planner','lead'];
 const room=typeof module==='object'?require('./arena-layout.js'):root.ArenaLayout;
 const homes=Object.fromEntries(['pro','con'].flatMap(side=>roles.map((role,i)=>[side+'-'+role,{x:side==='pro'?-5:5,z:[-3,2,6.5,10.5][i]}])));
 room.reviewers.forEach((p,i)=>homes['judge-'+(i+1)]={...p});
 const destinations=Object.fromEntries(Object.entries(room.books).map(([k,p])=>[k,{x:p.x,z:p.z+2.2}]));
 // Leave half-grid aisles at z=-3.5 and z=-1 on both sides of the low plinth.
 const podium={x:0,z:-2.25,width:2.68,depth:.76,clearanceZ:.86};
 // The press fits between the two half-grid paths at x = ±2.5.
 const pressBase={x:0,z:7.75,width:2.68,depth:2};
 const obstacles=[podium,pressBase,...[-1,1].flatMap(side=>roles.flatMap((_,i)=>[
  {x:side*room.deskX,z:room.deskRows[i],width:2.5,depth:1.18},{x:side*room.deskX,z:room.deskRows[i]-1.3,width:1.5,depth:1.2}])),
  ...room.reviewers.flatMap(p=>[{x:p.x,z:p.z+(room.reviewDeskOffset??-1.5),width:2.5,depth:1.18},{x:p.x,z:p.z+(room.reviewChairOffset??-2.8),width:1.5,depth:1.2}]),
  {x:room.board.x,z:room.board.z,width:room.board.width+.8,depth:1.3},
  ...Object.values(room.books).map(p=>({x:p.x,z:p.z,width:room.bookSize.width+.2,depth:room.bookSize.depth+.2})),
  ...[[-9,2.3],[9,2.3],[-9,-6.7],[-11,10.5],[10.8,11.5],[-6,-10.5],[5,-10.5]].map(([x,z])=>({x,z,width:1.8,depth:1.1}))];
 const walkable=p=>p.x>=-14&&p.x<=14&&p.z>=-10&&p.z<=12&&!obstacles.some(o=>Math.abs(p.x-o.x)<o.width/2+1.15&&Math.abs(p.z-o.z)<o.depth/2+(o.clearanceZ??1.15));
 const snap=p=>({x:Math.round(p.x*2)/2,z:Math.round(p.z*2)/2});
 function safePlacement(desired,occupied=[],destination=null){
  // A precise landing must also be clear after navigation snaps to its half-unit grid.
  const clear=p=>walkable(p)&&occupied.every(q=>Math.hypot(p.x-q.x,p.z-q.z)>=2.5);
  const valid=p=>clear(p)&&clear(snap(p));
  if(destination){
   // Flood the reachable half-unit grid once. An empty patch outside this component
   // is not a landing: it can strand a figure behind furniture or the raised platform.
   const goal=snap(destination),queue=[goal],seen=new Set([key(goal)]);
   const free=p=>walkable(p)&&occupied.every(q=>Math.hypot(p.x-q.x,p.z-q.z)>=2.4);
   if(!free(goal))return null;
   for(let i=0;i<queue.length;i++)for(const [dx,dz] of [[.5,0],[-.5,0],[0,.5],[0,-.5]]){
    const p=queue[i],n={x:p.x+dx,z:p.z+dz},k=key(n);
    if(!seen.has(k)&&free(n)&&Math.abs(heightAt(n)-heightAt(p))<=.31){seen.add(k);queue.push(n);}
   }
   if(valid(desired)&&seen.has(key(snap(desired))))return {...desired};
   let best=null,distance=Infinity;for(const p of queue)if(valid(p)){const d=(p.x-desired.x)**2+(p.z-desired.z)**2;if(d<distance){best=p;distance=d;}}
   return best?{...best}:null;
  }
  if(valid(desired))return {...desired};
  for(let r=.5;r<=6;r+=.5)for(let i=0;i<16;i++){const a=i*Math.PI/8,p={x:desired.x+Math.cos(a)*r,z:desired.z+Math.sin(a)*r};if(valid(p))return p;}return null;
 }
 function heightAt(p){const s=room.platform;if(Math.abs(p.x)>s.width/2||p.z<s.back||p.z>s.front)return 0;return Math.min(s.steps,1+Math.floor((s.front-p.z)/s.tread))*s.riser;}
 function meetingPoint(seat,position=homes[seat],occupied=[]){const h=position;if(!h)return null;return [[h.x<0?2.7:-2.7,0],[0,2.7],[0,-2.7]].map(([x,z])=>({x:h.x+x,z:h.z+z})).find(p=>walkable(p)&&occupied.every(q=>Math.hypot(q.x-p.x,q.z-p.z)>=2.4))||null;}
 const key=p=>p.x+','+p.z;
 function route(start,end,occupied=[]){
  const a=snap(start),b=snap(end),goal=key(b),open=[a],cost=new Map([[key(a),0]]),previous=new Map(),points=new Map([[key(a),a]]);
  const free=p=>walkable(p)&&occupied.every(q=>Math.hypot(q.x-p.x,q.z-p.z)>=2.4);
  if(!walkable(a)||!free(b))return [];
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
    if(!free(n)||Math.abs(heightAt(n)-heightAt(p))>.31||g>=(cost.get(k)??Infinity))continue;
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
 // A volume-filling seed keeps the first frame and non-worker fallback three-dimensional.
 function initialLayout(nodes){
  return new Map(nodes.map((n,i)=>{
   const r=nodes.length===1?0:1.3*Math.cbrt(i+1),z=2*((i*.754877666+.5)%1)-1;
   const xy=r*Math.sqrt(1-z*z),angle=i*2.39996323;
   return [n.id,{x:Math.cos(angle)*xy,y:Math.sin(angle)*xy,z:z*r}];
  }));
 }
 function* layoutSteps(nodes,links){
  const point=initialLayout(nodes);
  const large=nodes.length>300;
  for(let step=0;step<(large?24:100);step++){
   const force=new Map(nodes.map(n=>[n.id,{x:0,y:0,z:0}]));
   function push(a,b,k){const p=point.get(a),q=point.get(b);if(!p||!q)return;const d=Math.max(.1,Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z));for(const axis of ['x','y','z']){const f=(p[axis]-q[axis])/d*k(d);force.get(a)[axis]+=f;force.get(b)[axis]-=f;}}
   // Sample repulsion for large catalogs; every saved edge still attracts its endpoints.
   if(large){for(let i=0;i<nodes.length;i++)for(let k=1;k<=4;k++){
    const j=(i+k*31+step*17)%nodes.length;if(i!==j)push(nodes[i].id,nodes[j].id,d=>.08/(d*d));
   }}else for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++)push(nodes[i].id,nodes[j].id,d=>.08/(d*d));
   for(const [a,b] of links)push(a,b,d=>(1.6-d)*.018);
   for(const [id,p] of point)for(const axis of ['x','y','z'])p[axis]+=force.get(id)[axis]-p[axis]*.002;
   yield point;
  }
  return point;
 }
 function layout(nodes,links){let point=initialLayout(nodes);for(const next of layoutSteps(nodes,links))point=next;return point;}
 function agreements(run){return (run?.verdicts||[]).filter(v=>{
  if(!v.claim||!['supported','contradicted'].includes(v.finding)||v.reviews?.length<2)return false;
  const seats=new Set(v.reviews.map(r=>r.seat));if(seats.size!==v.reviews.length)return false;
  return v.reviews.every(r=>run.seats?.[r.seat]&&r.finding===v.finding&&r.citations?.length&&r.citations.every(c=>run.packet?.sources?.some(s=>s.id===c.id&&c.quote?.length>=3&&s.text.includes(c.quote))));
 }).map(v=>({key:v.claim+':'+v.finding,seats:v.reviews.map(r=>r.seat)}));}

 const api={homes,destinations,podium,pressBase,obstacles,walkable,route,advance,follow,meetingPoint,layout,layoutSteps,initialLayout,heightAt,agreements,safePlacement};
 if(typeof module==='object')module.exports=api;else root.ArenaMotion=api;
})(globalThis);
