/* Galaxy forum, knowledge-tree seats and real evidence graphs. Three.js r182, render on demand. */
window.ArenaScene=(()=>{
 'use strict';
 const T=window.ArenaThree,M=window.ArenaMotion;
 const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function dispose(group){group.traverse(n=>{n.geometry?.dispose();if(n.material)for(const m of [n.material].flat())m.dispose();});group.clear();}
 function renderer(host){
  const r=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  r.setClearColor(0x141617,0);host.prepend(r.domElement);return r;
 }
 function resize(r,host,camera){
  const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight),ratio=Math.min(window.devicePixelRatio||1,1.5,Math.sqrt(1200000/(w*h)));
  r.setSize(Math.floor(w*ratio),Math.floor(h*ratio),false);r.domElement.style.width=w+'px';r.domElement.style.height=h+'px';
  if(camera.isOrthographicCamera){const half=Math.max(11.5,10.3*h/w);camera.left=-half*w/h;camera.right=half*w/h;camera.top=half;camera.bottom=-half;}
  else camera.aspect=w/h;
  camera.updateProjectionMatrix();
 }
 function evidence(group,data,scale=1,selected=null,keys=new Set()){
  dispose(group);const positions=M.layout(data.nodes,data.links),picks=[];
  const palette={L1:0x91b8dd,L2:0xc1b4dc,document:0xe4cb98};
  if(data.nodes.length){
   const mesh=new T.InstancedMesh(new T.SphereGeometry(1,8,5),new T.MeshBasicMaterial(),data.nodes.length),dummy=new T.Object3D();
   mesh.userData.ids=data.nodes.map(n=>n.id);
   data.nodes.forEach((n,i)=>{const hit=[...n.keys].some(k=>keys.has(k)),p=positions.get(n.id);
    const size=(n.id===selected?.28:hit?.24:.16)*Math.max(scale,.5);
    dummy.position.set(p.x*scale,p.y*scale,p.z*scale);dummy.scale.setScalar(size);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
    mesh.setColorAt(i,new T.Color(n.id===selected?0xe4cb98:hit?0x9be9d0:palette[n.kind]||(['Thesis','Claim','Event'].includes(n.kind)?0x91b8dd:0x86d5bf)));
   });mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;group.add(mesh);picks.push(mesh);
  }
  const lines=[];
  for(const [a,b] of data.links){const p=positions.get(a),q=positions.get(b);if(p&&q)lines.push(p.x*scale,p.y*scale,p.z*scale,q.x*scale,q.y*scale,q.z*scale);}
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(lines,3));
  group.add(new T.LineSegments(geometry,new T.LineBasicMaterial({color:0x7d9b9d,transparent:true,opacity:.6})));
  return picks;
 }
 function mount(){
  const host=document.querySelector('.court');if(!T||!M||!host)return null;
  let r;try{r=renderer(host);}catch(error){host.dataset.renderer='fallback';document.getElementById('sceneStatus').textContent='平面配置 · 此瀏覽器無法啟用 3D';return null;}
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-16,16,13,-13,.1,100);
  camera.position.set(0,30,22);camera.lookAt(0,0,1);camera.updateMatrixWorld();
  scene.add(new T.HemisphereLight(0xd8e6df,0x323b3b,2.4));const light=new T.DirectionalLight(0xffe8ca,2);light.position.set(-7,18,12);scene.add(light);
  const room=new T.Group();scene.add(room);
  function material(color,glow=0){return new T.MeshStandardMaterial({color,roughness:.65,metalness:.3,emissive:color,emissiveIntensity:glow});}
  function cylinder(x,y,z,top,bottom,h,color,segments=12){const m=new T.Mesh(new T.CylinderGeometry(top,bottom,h,segments),material(color));m.position.set(x,y,z);room.add(m);return m;}
  function line(points,color,opacity=.5){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));const m=new T.LineSegments(g,new T.LineBasicMaterial({color,transparent:true,opacity}));room.add(m);return m;}
  function ring(x,y,z,r,color,opacity=.35){const points=[];for(let i=0;i<80;i++){const a=i/80*Math.PI*2,b=(i+1)/80*Math.PI*2;points.push(x+Math.cos(a)*r,y,z+Math.sin(a)*r,x+Math.cos(b)*r,y,z+Math.sin(b)*r);}return line(points,color,opacity);}
  // A floating observatory, using the workbench's graphite, mint and muted blue.
  const island=cylinder(0,-.58,1,10.9,10.4,.65,0x202b2d,64);island.scale.z=1.04;
  cylinder(0,-.18,1,10.8,10.8,.12,0x253237,64).scale.z=1.04;
  ring(0,-.1,1,10.35,0x90c6c7,.6);ring(0,-.08,1,7.7,0x628286,.18);
  ring(0,-.06,1,3.15,0x91b8dd,.5);ring(0,-.065,1,3.4,0x86d5bf,.18);
  // Each desk grows out of a small knowledge tree; these are furniture, not data nodes.
  for(const [seat,p] of Object.entries(M.homes)){
   const c=seat.startsWith('pro')?0x86d5bf:seat.startsWith('con')?0xb4a2cf:0xd6c396;
   cylinder(p.x,0,p.z+.5,1.55,1.35,.18,0x2b3c40,20);ring(p.x,.105,p.z+.5,1.4,c,.45);
   const desk=cylinder(p.x,.76,p.z+1,.95,1.03,.14,0x536d70,16);desk.scale.z=.62;
   cylinder(p.x,.39,p.z+1,.12,.4,.7,0x354e51,7);
   const chair=cylinder(p.x,.25,p.z,.42,.33,.4,0x465c60,10);chair.scale.z=.8;
   cylinder(p.x,.63,p.z-.28,.38,.38,.55,0x3b5359,10).scale.z=.2;
   const base=new T.Vector3(p.x+(p.x<0?-.55:p.x>0?.55:0),.7,p.z+1.35),tips=[];
   cylinder(base.x,1.4,base.z,.07,.2,1.5,0x758e88,7);
   const branches=[];
   for(let i=0;i<5;i++){
    const a=i*2.4+seat.length*.3,r=.65+(i%2)*.25,tip=new T.Vector3(base.x+Math.cos(a)*r,2.25+(i%3)*.28,base.z+Math.sin(a)*r*.6);
    branches.push(base.x,1.3+i*.13,base.z,tip.x,tip.y,tip.z);tips.push(tip);
    const leaf=new T.Mesh(new T.SphereGeometry(.095,6,4),material(c,1.1));leaf.position.copy(tip);room.add(leaf);
    const start=new T.Vector3(base.x,1.3+i*.13,base.z),delta=tip.clone().sub(start);
    const branch=new T.Mesh(new T.CylinderGeometry(.035,.07,delta.length(),5),material(0x7f9a91));branch.position.copy(start).add(tip).multiplyScalar(.5);branch.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());room.add(branch);
    const crown=new T.Mesh(new T.SphereGeometry(.32,6,4),new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.2,transparent:true,opacity:.24,roughness:.75,depthWrite:false}));crown.position.copy(tip);crown.scale.set(1,.65,.8);room.add(crown);
    // Star-shaped lights sit in the canopy, not in an animated full-screen effect.
    const rays=[];for(const axis of [0,1]){const d=.19;const q=[tip.x,tip.y,tip.z],w=[...q];q[axis]-=d;w[axis]+=d;rays.push(...q,...w);}line(rays,c,.7);
   }
   line(branches,0x96b2ac,.7);
   for(const tip of tips.slice(0,3))line([base.x,-.05,base.z,tip.x,.05,p.z+.4],c,.28);
  }
  // Two physical archives frame actual, independently selectable 3D graphs.
  for(const [book,p] of Object.entries(M.destinations)){
   const c=book==='news'?0x86d5bf:0x91b8dd;
   cylinder(p.x,.2,1,1.1,.8,.4,0x354b51,16);ring(p.x,.43,1,.96,c,.7);
   for(let i=0;i<3;i++){
    const m=new T.Mesh(new T.BoxGeometry(.9,.1,.58),material(i%2?0x749399:c));m.position.set(p.x,.55+i*.13,1);m.rotation.y=(i-1)*.18;room.add(m);
   }
  }
  const stars=new T.InstancedMesh(new T.SphereGeometry(1,5,3),new T.MeshBasicMaterial({color:0xa3bfc7,transparent:true,opacity:.65}),170),star=new T.Object3D();
  for(let i=0;i<170;i++){const angle=i*2.39996,radius=3+Math.sqrt(i/170)*15;star.position.set(Math.cos(angle)*radius,-.75-(i%7)*.12,1+Math.sin(angle)*radius);star.scale.setScalar(i%11===0?.055:.022);star.updateMatrix();stars.setMatrixAt(i,star.matrix);}room.add(stars);
  // Bake stationary furniture by material; an actor step does not draw hundreds of objects.
  const batches=new Map();room.updateMatrixWorld(true);
  for(const object of [...room.children]){
   if(object.isInstancedMesh||!object.geometry||!object.material)continue;
   const m=object.material,key=[object.type,m.type,m.color?.getHex(),m.emissive?.getHex(),m.emissiveIntensity,m.opacity,m.depthWrite].join('/');
   if(!batches.has(key))batches.set(key,{geometry:[],material:m.clone(),lines:object.isLineSegments});
   batches.get(key).geometry.push(object.geometry.clone().applyMatrix4(object.matrixWorld));room.remove(object);object.geometry.dispose();m.dispose();
  }
  for(const batch of batches.values()){const geometry=T.mergeGeometries(batch.geometry);batch.geometry.forEach(g=>g.dispose());room.add(batch.lines?new T.LineSegments(geometry,batch.material):new T.Mesh(geometry,batch.material));}
  const graphGroups={};for(const [book,p] of Object.entries(M.destinations)){const group=new T.Group();group.position.set(p.x,2.45,.8);scene.add(group);graphGroups[book]=group;}
  const actors=new Map();let request=0,last=0,alive=true,visible=true,frames=0,packet=null,width=host.clientWidth,height=host.clientHeight;
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;host.dataset.paused=String(!visible);if(visible)wake();else stop();});observer.observe(host);
  const status=document.getElementById('sceneStatus');status.textContent='3D 知識樹席位 · 星圖保存真實資料關係';host.classList.add('is-3d');host.dataset.renderer='webgl';
  function stop(){cancelAnimationFrame(request);request=0;last=0;}
  function wake(){if(alive&&!request&&!document.hidden&&visible)request=requestAnimationFrame(frame);}
  function project(point,y=1){const v=new T.Vector3(point.x,y,point.z).project(camera);return {x:(v.x+1)*width/2,y:(1-v.y)*height/2};}
  function place(node,p,y){const q=project(p,y);node.style.left='0';node.style.top='0';node.style.transform='translate3d('+q.x+'px,'+q.y+'px,0) translate(-50%,'+(node.classList.contains('book-stack')?'-10%':'-82%')+')';}
  function next(actor){
   const evt=actor.queue.shift();if(!evt){actor.task=null;return;}
   const to=evt.book?M.destinations[evt.book]:M.homes[evt.recipient];if(!to){next(actor);return;}
   actor.task=evt;actor.path=M.route(actor.position,to).slice(1);actor.returning=false;actor.wait=0;
  }
  function frame(time){
   request=0;if(!alive||document.hidden||!visible)return;
   const dt=last?Math.min(.05,(time-last)/1000):0;last=time;let moving=false;
   for(const [id,a] of actors){
    const node=host.querySelector('[data-seat="'+id+'"]');if(!node)continue;
    if(reduced()){a.position={...M.homes[id]};a.path=[];a.queue=[];a.task=null;}
    if(a.task){
     moving=true;
     if(a.path.length){const dest=a.path[0],old=a.position;a.position=M.advance(old,dest,dt);node.dataset.facing=dest.x<old.x?'left':'right';if(Math.hypot(a.position.x-dest.x,a.position.z-dest.z)<.001)a.path.shift();node.dataset.moving='true';}
     else if(!a.returning){node.dataset.moving='false';a.wait+=dt;if(a.wait>=1.2){a.returning=true;a.path=M.route(a.position,M.homes[id]).slice(1);}}
     else {node.dataset.moving='false';a.task=null;next(a);}
     node.dataset.activity=a.task?.book?'reading':a.task?'discussing':'idle';
    }else{node.dataset.moving='false';node.dataset.activity='idle';}
    place(node,a.position,1.35);
   }
   for(const [book,p] of Object.entries(M.destinations))place(document.getElementById(book+'Book'),{x:p.x,z:width<600?5.8:2.7},.1);
   r.render(scene,camera);frames++;
   if(moving)wake();else last=0;
  }
  function seats(){for(const node of host.querySelectorAll('[data-seat]')){const id=node.dataset.seat;if(!actors.has(id))actors.set(id,{position:{...M.homes[id]},queue:[],path:[],task:null});}wake();}
  function reset(){for(const [id,a] of actors){Object.assign(a,{position:{...M.homes[id]},queue:[],path:[],task:null});}wake();}
  const ro=new ResizeObserver(()=>{width=host.clientWidth;height=host.clientHeight;resize(r,host,camera);wake();});ro.observe(host);
  function visibility(){host.dataset.paused=String(document.hidden||!visible);document.hidden?stop():wake();}document.addEventListener('visibilitychange',visibility);
  const mq=window.matchMedia('(prefers-reduced-motion: reduce)');mq.addEventListener('change',wake);
  r.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();stop();alive=false;host.classList.remove('is-3d');host.dataset.renderer='fallback';status.textContent='平面配置 · 3D 已暫停，重新整理可重試';for(const n of host.querySelectorAll('[data-seat],.book-stack')){n.style.left='';n.style.top='';n.style.transform='';delete n.dataset.moving;}});
  seats();resize(r,host,camera);wake();
  return {seats,reset,visit(evt){const a=actors.get(evt.seat);if(!a||reduced())return;
    // One persistent actor per seat. Coalesce repeated destination notifications in a burst.
    const dest=e=>e.book||e.recipient;
    if(dest(a.queue.at(-1)||a.task||{})===dest(evt))return;
    if(a.queue.length>=6)a.queue.splice(1,1);
    a.queue.push(evt);if(!a.task)next(a);wake();},
   packet(value,makeGraph){const signature=JSON.stringify(value);if(packet===signature)return;packet=signature;for(const book of ['news','wiki']){const data=makeGraph(value||{sources:[],context:[]},book);evidence(graphGroups[book],data,.16);document.getElementById(book+'BookCount').textContent=data.nodes.length+' 節點 · '+data.links.length+' 關聯';}wake();},
   state(){return {renderer:host.dataset.renderer,scene:'knowledge-galaxy',trees:Object.keys(M.homes).length,frames,drawCalls:r.info.render.calls,triangles:r.info.render.triangles,buffer:[r.domElement.width,r.domElement.height],actors:[...actors].map(([id,a])=>({id,position:{...a.position},moving:!!a.task,queued:a.queue.length}))};},
   dispose(){alive=false;stop();ro.disconnect();observer.disconnect();document.removeEventListener('visibilitychange',visibility);mq.removeEventListener('change',wake);dispose(scene);r.dispose();r.domElement.remove();}
  };
 }
 function galaxy(host,data,{selected,keys,onSelect}){
  if(!T||!M)return null;
  let r;try{r=renderer(host);}catch{return null;}
  host.classList.add('graph-3d');
  const scene=new T.Scene(),group=new T.Group(),camera=new T.PerspectiveCamera(42,1,.1,100);scene.add(group);
  const positions=M.layout(data.nodes,data.links),radius=Math.max(2,...[...positions.values()].map(p=>Math.hypot(p.x,p.y,p.z)));
  camera.position.set(0,1,radius*3);camera.lookAt(0,0,0);
  let picks=evidence(group,data,1,selected,keys),frame=0,drag=null,live=true;
  const ray=new T.Raycaster(),pointer=new T.Vector2();
  function draw(){frame=0;if(live&&!document.hidden){r.render(scene,camera);host.dataset.frames=String(Number(host.dataset.frames||0)+1);}}
  function invalidate(){if(!frame&&live)frame=requestAnimationFrame(draw);}
  const ro=new ResizeObserver(()=>{resize(r,host,camera);invalidate();});ro.observe(host);
  const canvas=r.domElement;canvas.tabIndex=0;canvas.setAttribute('role','img');canvas.setAttribute('aria-label','封存 3D 星圖；方向鍵旋轉，+ / − 縮放。下方清單可選取節點。');
  canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>2)drag.moved=true;group.rotation.y+=dx*.008;group.rotation.x=Math.max(-1.1,Math.min(1.1,group.rotation.x+dy*.008));drag.x=e.clientX;drag.y=e.clientY;invalidate();});
  canvas.addEventListener('pointerup',e=>{if(!drag)return;const moved=drag.moved;drag=null;if(!moved){const rect=canvas.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2);ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(picks)[0];if(hit)onSelect(hit.object.userData.ids?.[hit.instanceId]||hit.object.userData.id);}});
  canvas.addEventListener('pointercancel',()=>{drag=null;});
  function zoom(factor){camera.position.multiplyScalar(factor);camera.position.clampLength(radius*1.3,radius*6);invalidate();}
  canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.1:.9);},{passive:false});
  canvas.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-'].includes(e.key))return;e.preventDefault();if(['+','=','-'].includes(e.key))zoom(e.key==='-'?1.1:.9);else{group.rotation.y+=(e.key==='ArrowLeft'?-.15:e.key==='ArrowRight'?.15:0);group.rotation.x+=(e.key==='ArrowUp'?-.15:e.key==='ArrowDown'?.15:0);invalidate();}});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();host.dispatchEvent(new CustomEvent('graph-unavailable'));});
  resize(r,host,camera);invalidate();
  return {select(id,newKeys){picks=evidence(group,data,1,id,newKeys);invalidate();},dispose(){live=false;cancelAnimationFrame(frame);ro.disconnect();dispose(scene);r.dispose();canvas.remove();host.classList.remove('graph-3d');}};
 }
 return {mount,galaxy};
})();
