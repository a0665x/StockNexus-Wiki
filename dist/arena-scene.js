/* Low-poly courtroom and sealed evidence graphs. Three.js r182, render on demand. */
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
  for(const n of data.nodes){
   const hit=[...n.keys].some(k=>keys.has(k));
   const mesh=new T.Mesh(new T.SphereGeometry(n.id===selected?.28:hit?.24:.16,10,7),new T.MeshBasicMaterial({color:n.id===selected?0xe4cb98:hit?0x9be9d0:palette[n.kind]||0x86d5bf}));
   const p=positions.get(n.id);mesh.position.set(p.x*scale,p.y*scale,p.z*scale);mesh.userData.id=n.id;group.add(mesh);picks.push(mesh);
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
  function box(x,y,z,w,h,d,color){const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,roughness:.82,metalness:.05}));mesh.position.set(x,y,z);room.add(mesh);return mesh;}
  box(0,-.55,1,19,.7,20,0x222829);box(0,-.14,1,18.6,.12,19.6,0x303839);
  box(0,.1,-5.5,11,.4,3.1,0x454b48);box(0,.05,-3.7,11.5,.2,.6,0x383f3e);
  box(0,.58,-4.5,9.5,.8,1,0x494a42);box(0,1.03,-4.5,9.7,.16,1.2,0x7f806a);
  // Cutaway back wall, acoustic fins, and restrained brass rail; no shadow maps.
  box(0,.8,-8,18.5,1.7,.25,0x323a3b);
  for(let i=-8;i<=8;i+=1)box(i,1,-7.8,.12,2,.24,0x495354);
  box(0,2.05,-7.8,18.5,.06,.3,0x93937b);
  for(const side of ['pro','con']){
   const x=side==='pro'?-6:6,c=side==='pro'?0x749e90:0x9d7e91;
   for(let i=0;i<4;i++){
    box(x,.4,i*3,2.5,.8,1,0x3c4645);box(x,.86,i*3,2.7,.13,1.2,c);
    box(x,.18,i*3-1,.75,.35,.65,0x485453);box(x,.65,i*3-1.3,.75,.75,.13,0x59645f);
   }
  }
  for(const [book,p] of Object.entries(M.destinations)){
   const c=book==='news'?0x86d5bf:0x91b8dd;
   box(p.x,.35,1,2,.7,1,0x3b4546);box(p.x,.77,1,2.1,.14,1.1,c);
   for(let i=0;i<3;i++)box(p.x-.4+(i%2)*.14,.9+i*.12,1,.6,.09,.5,i%2?0xaab6aa:c);
  }
  const graphGroups={};for(const [book,p] of Object.entries(M.destinations)){const group=new T.Group();group.position.set(p.x,2.45,.8);scene.add(group);graphGroups[book]=group;}
  const actors=new Map();let request=0,last=0,alive=true,visible=true,frames=0,packet=null,width=host.clientWidth,height=host.clientHeight;
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;host.dataset.paused=String(!visible);if(visible)wake();else stop();});observer.observe(host);
  const status=document.getElementById('sceneStatus');status.textContent='3D 法庭 · 沿走道查閱與討論';host.classList.add('is-3d');host.dataset.renderer='webgl';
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
   packet(value,makeGraph){const signature=JSON.stringify(value);if(packet===signature)return;packet=signature;for(const book of ['news','wiki']){const data=makeGraph(value||{sources:[],context:[]},book);evidence(graphGroups[book],data,.22);document.getElementById(book+'BookCount').textContent=data.nodes.length+' 節點 · '+data.links.length+' 關聯';}wake();},
   state(){return {renderer:host.dataset.renderer,frames,drawCalls:r.info.render.calls,triangles:r.info.render.triangles,buffer:[r.domElement.width,r.domElement.height],actors:[...actors].map(([id,a])=>({id,position:{...a.position},moving:!!a.task,queued:a.queue.length}))};},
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
  canvas.addEventListener('pointerup',e=>{if(!drag)return;const moved=drag.moved;drag=null;if(!moved){const rect=canvas.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2);ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(picks)[0];if(hit)onSelect(hit.object.userData.id);}});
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
