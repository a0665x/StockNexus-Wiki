/* Open woodland forum, soft plush cast and actual evidence graphs. Render on demand. */
window.ArenaScene=(()=>{
 'use strict';
 const T=window.ArenaThree,M=window.ArenaMotion,L=window.ArenaLayout;
 const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function dispose(group){group.traverse(n=>{n.geometry?.dispose();if(n.material)for(const m of [n.material].flat())m.dispose();});group.clear();}
 function renderer(host){
  const r=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  r.setClearColor(0x141617,0);host.prepend(r.domElement);return r;
 }
 function resize(r,host,camera,renderHeight){
  const w=Math.max(1,host.clientWidth),h=Math.max(1,renderHeight||host.clientHeight),ratio=Math.min(window.devicePixelRatio||1,1.5,Math.sqrt(1200000/(w*h)));
  r.setSize(Math.floor(w*ratio),Math.floor(h*ratio),false);r.domElement.style.width=w+'px';r.domElement.style.height=h+'px';
  if(camera.isOrthographicCamera){const half=Math.max(11.7,13*h/w);camera.left=-half*w/h;camera.right=half*w/h;camera.top=half;camera.bottom=-half;}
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
  const host=document.querySelector('.court');if(!host)return null;
  if(!T||!M||!window.ArenaModels){host.dataset.renderer='fallback';document.getElementById('sceneStatus').textContent='平面配置 · 此瀏覽器無法啟用 3D';return null;}
  const status=document.getElementById('sceneStatus'),pause=document.getElementById('pauseScene');
  let r;try{r=renderer(host);}catch{host.dataset.renderer='fallback';status.textContent='平面配置 · 此瀏覽器無法啟用 3D';return null;}
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.1,180);
  scene.background=new T.Color(0x293530);scene.fog=new T.Fog(0x293530,48,100);
  camera.position.fromArray(L.camera.position);camera.lookAt(...L.camera.target);camera.updateMatrixWorld();
  r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.85;
  scene.add(new T.HemisphereLight(0xe6e3d9,0x465160,.9));
  const light=new T.DirectionalLight(0xffe6bd,1.4);light.position.set(-9,18,13);scene.add(light);
  const fill=new T.DirectionalLight(0xc4dbef,.55);fill.position.set(12,12,-6);scene.add(fill);
  const studio=new T.RoomEnvironment(),pmrem=new T.PMREMGenerator(r),environment=pmrem.fromScene(studio,.04);
  scene.environment=environment.texture;scene.environmentIntensity=.35;studio.dispose();pmrem.dispose();
  // Shared soft contact shading grounds furniture without real-time shadow maps.
  const shade=document.createElement('canvas');shade.width=shade.height=64;const sc=shade.getContext('2d'),gradient=sc.createRadialGradient(32,32,6,32,32,32);
  gradient.addColorStop(0,'rgba(25,29,22,.5)');gradient.addColorStop(1,'rgba(25,29,22,0)');sc.fillStyle=gradient;sc.fillRect(0,0,64,64);
  const shadeTexture=new T.CanvasTexture(shade),places=[];
  for(const side of [-1,1]){for(let i=0;i<4;i++){places.push([side*L.deskX,0,i*3,3.1,1.8],[side*L.deskX,0,i*3-1.3,2,1.7]);}for(const z of [2.7,6.2])places.push([side*10.7,0,z,2,1.7]);}
  for(const p of L.reviewers)places.push([p.x,.9,p.z-1.5,3.1,1.8],[p.x,.9,p.z-2.8,2,1.7]);
  for(const p of Object.values(L.books))places.push([p.x,0,p.z,3.2,2.2]);
  const shadows=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:shadeTexture,transparent:true,depthWrite:false,toneMapped:false}),places.length),shadowPose=new T.Object3D();
  places.forEach(([x,y,z,w,d],i)=>{shadowPose.position.set(x,y+.018,z);shadowPose.scale.set(w,1,d);shadowPose.updateMatrix();shadows.setMatrixAt(i,shadowPose.matrix);});scene.add(shadows);
  // Real topic text, measured after loading the self-hosted Traditional Chinese font.
  const ink=document.createElement('canvas');ink.width=1536;ink.height=810;
  const inkTexture=new T.CanvasTexture(ink);inkTexture.colorSpace=T.SRGBColorSpace;
  const board=new T.Mesh(new T.PlaneGeometry(L.board.width,L.board.height),new T.MeshBasicMaterial({map:inkTexture,toneMapped:false}));
  board.position.set(L.board.x,L.board.y,L.board.z+.16);scene.add(board);
  let boardText={};
  function paintTopic(){
   const ctx=ink.getContext('2d'),text=document.getElementById('topicInk').textContent||'';
   ctx.fillStyle='#283f38';ctx.fillRect(0,0,ink.width,ink.height);
   let size=148,lines=[];
   do {ctx.font=size+'px "Arena Rounded", "Arena Hand", sans-serif';lines=[];let line='';
    for(const ch of text){if(ch==='\n'||ctx.measureText(line+ch).width>ink.width-128){lines.push(line);line=ch==='\n'?'':ch;}else line+=ch;}lines.push(line);
    if(lines.length*size*1.28<=ink.height-110)break;size-=2;
   }while(size>14);
   ctx.fillStyle='#fff1cc';ctx.textBaseline='top';const top=Math.max(52,(ink.height-lines.length*size*1.28)/2);
   lines.forEach((line,i)=>ctx.fillText(line,64,top+i*size*1.28));
   boardText={text,lines,size,font:'Arena Rounded',fits:top+lines.length*size*1.28<=ink.height-40};inkTexture.needsUpdate=true;wake();
  }
  const inkObserver=new MutationObserver(paintTopic);inkObserver.observe(document.getElementById('topicInk'),{childList:true,characterData:true,subtree:true});
  const graphGroups={},bookTargets=[];
  for(const [book,p] of Object.entries(L.books)){
   const group=new T.Group();group.position.set(p.x,p.height+.75,p.z);scene.add(group);graphGroups[book]=group;
   const hit=new T.Mesh(new T.BoxGeometry(L.bookSize.width+.3,p.height+.1,L.bookSize.depth+.3),new T.MeshBasicMaterial());
   hit.position.set(p.x,p.height/2,p.z);hit.userData.book=book;hit.visible=false;scene.add(hit);bookTargets.push(hit);
  }
  const actors=new Map(),reservations=new Map();let request=0,last=0,alive=true,visible=true,frames=0,packet=null,width=host.clientWidth,height=host.clientHeight,assets=null,paused=false,skipped=false;
  let attentionUntil=0;
  const cameraControl=window.ArenaCamera.mount(r.domElement,camera,{layout:L,invalidate:wake});
  host.dataset.renderer='loading';status.textContent='正在載入林間研究小院…';pause.hidden=false;
  const ray=new T.Raycaster(),pointer=new T.Vector2();let press=null;
  function pick(e){const rect=r.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2);ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(bookTargets)[0];if(!hit)return null;
   const blocker=assets&&ray.intersectObject(assets.environment.scene,true)[0];return blocker&&blocker.distance<hit.distance-.2?null:hit.object.userData.book;}
  function bookDown(e){press=e.button===0&&e.isPrimary?{id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}:null;}
  function bookMove(e){if(press&&e.pointerId===press.id){if(Math.hypot(e.clientX-press.x,e.clientY-press.y)>5)press.moved=true;}else r.domElement.classList.toggle('over-book',!!pick(e));}
  function bookUp(e){if(!press||press.id!==e.pointerId)return;const moved=press.moved;press=null;if(!moved){const id=pick(e);if(id){const button=document.getElementById(id+'Book');button.focus({preventScroll:true});button.click();}}}
  function cancelPick(){press=null;}
  for(const [event,fn] of [['pointerdown',bookDown],['pointermove',bookMove],['pointerup',bookUp],['pointercancel',cancelPick],['lostpointercapture',cancelPick]])r.domElement.addEventListener(event,fn);
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;host.dataset.paused=String(!visible||paused);if(visible)wake();else stop();});observer.observe(host);
  function stop(){cancelAnimationFrame(request);request=0;last=0;}
  function wake(){if(alive&&!request&&!document.hidden&&visible&&!skipped&&assets)request=requestAnimationFrame(frame);}
  function project(point,y=1){const v=new T.Vector3(point.x,y,point.z).project(camera);return {x:(v.x+1)*width/2,y:(1-v.y)*height/2};}
  function place(node,p,y){
   if(!node)return;const id=node.dataset.seat,compact=width<600,label=id?node.lastElementChild:null;
   let q=project(p,y);
   if(id){const offset=new T.Vector3(0,1.25,0).applyQuaternion(camera.quaternion);q=project({x:p.x+offset.x,z:p.z+offset.z},M.heightAt(p)+offset.y+.065);q.y-=22;}
   if(compact){
    const side=id?.split('-')[0],index=id?['scout','challenger','planner','lead'].indexOf(id.split('-')[1]):-1;
    const w=side==='judge'?(width-40)/3:(width-36)/2;
    q=id?{x:side==='judge'?12+(Number(id.at(-1))-.5)*w+(Number(id.at(-1))-1)*8:side==='pro'?12+w/2:width-12-w/2,y:side==='judge'?340:394+index*48}:{x:node.id==='newsBook'?12+w/2:width-12-w/2,y:596};
    node.style.width=w+'px';node.style.setProperty('--control-width',w+'px');if(label){label.style.left='';label.style.top='';}
   }else if(id){
    const judge=id.startsWith('judge'),index=judge?Number(id.at(-1))-1:['scout','challenger','planner','lead'].indexOf(id.split('-')[1]);
    const left=judge?width/2-162+index*112:id.startsWith('pro')?18:width-130,top=judge?52:height*.46+index*46;
    label.style.left=(left-q.x+22)+'px';label.style.top=(top-q.y)+'px';node.style.width='44px';
   }else{q={x:width/2+(node.id==='newsBook'?-60:60),y:height-56};node.style.width='108px';}
   node.style.left='0';node.style.top='0';node.style.transform='translate3d('+q.x+'px,'+q.y+'px,0) translate(-50%,0)';
  }
  function next(actor){
   const evt=actor.queue[0];if(!evt){actor.task=null;return;}
   const key=evt.book||evt.recipient;if(reservations.has(key)&&reservations.get(key)!==actor.id)return;
   actor.queue.shift();const to=evt.book?M.destinations[evt.book]:M.meetingPoint(evt.recipient);
   const path=to?M.route(actor.position,to):[];if(!path.length){next(actor);return;}
   reservations.set(key,actor.id);actor.reservation=key;
   actor.task=evt;actor.path=path.slice(1);actor.returning=false;actor.wait=0;actor.speed=0;
  }
  function release(actor){if(reservations.get(actor.reservation)===actor.id)reservations.delete(actor.reservation);actor.reservation=null;}
  function frame(time){
   request=0;if(!alive||document.hidden||!visible||skipped||!host.clientWidth||!host.clientHeight){last=0;return;}
   const dt=last?Math.min(.05,(time-last)/1000):0;last=time;let moving=false;
   const calm=reduced()||paused;
   for(const [id,a] of actors){
    const node=host.querySelector('[data-seat="'+id+'"]');if(!node)continue;
    if(reduced()){release(a);a.position={...M.homes[id]};a.path=[];a.queue=[];a.task=null;}
    if(!a.task&&a.queue.length&&!calm)next(a);
    if(a.queue.length&&!calm)moving=true;
    let clip='Idle';
    if(a.task&&!calm){
     moving=true;
     if(a.path.length){
      const old=a.position,distance=Math.hypot(a.path[0].x-old.x,a.path[0].z-old.z);
      const desired=Math.min(1.6,Math.sqrt(6*distance));a.speed=Math.min(desired,a.speed+dt*5);
      a.position=M.follow(a.position,a.path,dt,a.speed);
      a.model?.face(a.position.x-old.x,a.position.z-old.z,dt);
      node.dataset.moving='true';clip='Walk';
     }else if(!a.returning){
      node.dataset.moving='false';a.wait+=dt;clip=a.task.book?'Read':'Talk';
      if(a.task.book)a.model?.face(0,-1,dt);
      else {const h=M.homes[a.task.recipient];if(h)a.model?.face(h.x-a.position.x,h.z-a.position.z,dt);}
      if(a.wait>=1.6){a.returning=true;a.path=M.route(a.position,M.homes[id]).slice(1);}
     }else {node.dataset.moving='false';a.task=null;release(a);next(a);a.settle=.4;}
    }else{
     node.dataset.moving='false';
     if(!calm&&['speak','search','discuss'].includes(node.dataset.state)){clip=node.dataset.state==='search'?'Read':'Talk';moving=true;}
    }
    node.dataset.activity=a.task?.book?'reading':a.task?'discussing':'idle';
    if(a.model){
     const highlighted=node.classList.contains('drop-on')||node.classList.contains('drag-origin')||document.activeElement===node;
     a.model.halo.visible=highlighted;
     a.model.halo.material.opacity=highlighted?.85:0;
     const lifted=node.classList.contains('drag-origin')&&!calm;
     const floor=M.heightAt(a.position);
     if(lifted){clip='Drag';a.model.root.position.y=floor+.12;a.lifted=true;}
     else {a.model.root.position.y=floor;if(a.lifted){a.lifted=false;a.settle=.4;}}
     if(a.settle>0&&!calm){a.settle-=dt;moving=true;if(!a.task&&clip==='Idle')clip='Settle';a.model.face(0,1,dt);}
     a.model.root.position.x=a.position.x;a.model.root.position.z=a.position.z;
     if(!paused)a.model.pose(reduced()?'Idle':clip,reduced()?0:dt,reduced(),a.speed/1.6);
     a.model.orient(camera);
    }
    // The native hit area follows the mesh; its caption sits outside the room.
    place(node,a.position,M.heightAt(a.position)+2.3);
   }
   for(const [book,p] of Object.entries(M.destinations))place(document.getElementById(book+'Book'),{x:p.x,z:4.1},.1);
   r.render(scene,camera);frames++;
   if((moving||time<attentionUntil)&&!calm)wake();else last=0;
  }
  function seats(){
   for(const node of host.querySelectorAll('[data-seat]')){
    const id=node.dataset.seat,occupied=node.dataset.occupied==='true',role=node.dataset.avatar,form=window.ArenaModels.appearance(role,node.dataset.appearance,id);
    if(!actors.has(id))actors.set(id,{id,position:{...M.homes[id]},queue:[],path:[],task:null,model:null,settle:0,speed:0});
    const a=actors.get(id);
    if(a.model&&(!occupied||a.model.role!==role||a.model.form!==form)){release(a);a.model.dispose();a.model=null;a.task=null;a.path=[];a.queue=[];}
    if(occupied&&assets&&!a.model){a.model=window.ArenaModels.actor(assets.characters[form],role,form,camera);scene.add(a.model.root);}
    node.dataset.model=String(!!a.model);
   }
   wake();
  }
  function reset(){reservations.clear();for(const [id,a] of actors){Object.assign(a,{position:{...M.homes[id]},queue:[],path:[],task:null,settle:0,speed:0,reservation:null});a.model?.pose('Idle',0,true);if(a.model)a.model.root.rotation.y=0;}wake();}
  function fallback(message){
   stop();alive=false;cameraControl.dispose();host.classList.remove('is-3d','woodland');host.dataset.renderer='fallback';status.textContent=message;pause.hidden=true;r.domElement.hidden=true;
   for(const n of host.querySelectorAll('[data-seat],.book-stack')){n.style.left='';n.style.top='';n.style.transform='';delete n.dataset.moving;delete n.dataset.model;}
  }
  function size(){
   if(!host.clientWidth||!host.clientHeight){stop();return;}width=host.clientWidth;const compact=width<600;host.dataset.compact=String(compact);height=compact?330:host.clientHeight;resize(r,host,camera,height);
   cameraControl.resize();for(const [id,a] of actors)place(host.querySelector('[data-seat="'+id+'"]'),a.position,M.heightAt(a.position)+2.3);
   for(const [book,p] of Object.entries(M.destinations))place(document.getElementById(book+'Book'),{x:p.x,z:4.1},.1);
   wake();
  }
  const ro=new ResizeObserver(size);ro.observe(host);
  const activityObserver=new MutationObserver(changes=>{let changed=false;for(const item of changes)if(item.oldValue!==item.target.dataset.state&&(item.oldValue!==null||item.target.dataset.state!=='idle')){const a=actors.get(item.target.dataset.seat);if(a?.model)a.settle=.25;changed=true;}if(changed)wake();});
  activityObserver.observe(host,{subtree:true,attributes:true,attributeFilter:['data-state'],attributeOldValue:true});
  function visibility(){host.dataset.paused=String(document.hidden||!visible||paused);document.hidden?stop():wake();}document.addEventListener('visibilitychange',visibility);
  function contentVisibility(e){skipped=e.skipped;if(skipped)stop();else wake();}host.addEventListener('contentvisibilityautostatechange',contentVisibility);
  const mq=window.matchMedia('(prefers-reduced-motion: reduce)');mq.addEventListener('change',wake);
  function attention(){attentionUntil=performance.now()+800;wake();}
  for(const event of ['dragstart','dragover','dragleave','drop','dragend','focusin','focusout'])host.addEventListener(event,attention);
  pause.onclick=()=>{paused=!paused;pause.textContent=paused?'繼續角色動作':'暫停角色動作';host.dataset.paused=String(paused);wake();};
  r.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback('平面配置 · 3D 已暫停，重新整理可重試');});
  window.ArenaModels.load().then(value=>{
   if(!alive)return;assets=value;scene.add(value.environment.scene);host.classList.add('is-3d','woodland');host.dataset.renderer='webgl';
   status.textContent='林間研究小院 · 布偶研究員';size();seats();wake();
  }).catch(()=>{if(alive)fallback('平面配置 · 模型載入失敗，重新整理可重試');});
  seats();resize(r,host,camera);paintTopic();document.fonts.load('148px "Arena Rounded"').then(()=>{if(alive)paintTopic();}).catch(()=>{});document.fonts.ready.then(()=>{if(alive)paintTopic();});
  return {seats,reset,visit(evt){const a=actors.get(evt.seat);if(!a||reduced()||!host.querySelector('[data-seat="'+evt.seat+'"][data-occupied="true"]'))return;
    const dest=e=>e.book||e.recipient;
    if(dest(a.queue.at(-1)||a.task||{})===dest(evt))return;
    if(a.queue.length>=6)a.queue.splice(1,1);
    a.queue.push(evt);if(!a.task)next(a);wake();},
   packet(value,makeGraph){const signature=JSON.stringify(value);if(packet===signature)return;packet=signature;for(const book of ['news','wiki']){const data=makeGraph(value||{sources:[],context:[]},book);evidence(graphGroups[book],data,.16);document.getElementById(book+'BookCount').textContent=data.nodes.length+' 節點 · '+data.links.length+' 關聯';}wake();},
   state(){return {renderer:host.dataset.renderer,scene:L.scene,trees:Object.keys(M.homes).length,paused,scheduled:!!request,models:assets?['B-series',...Object.keys(assets.characters)]:[],frames,drawCalls:r.info.render.calls,triangles:r.info.render.triangles,buffer:[r.domElement.width,r.domElement.height],camera:cameraControl.state(),board:boardText,books:Object.fromEntries(Object.entries(L.books).map(([id,p])=>[id,project(p,p.height*.6)])),actors:[...actors].map(([id,a])=>({id,position:{...a.position},floor:M.heightAt(a.position),moving:!!a.task,queued:a.queue.length,reservation:a.reservation||null,model:a.model?.state()||null}))};},
   dispose(){alive=false;stop();cameraControl.dispose();ro.disconnect();observer.disconnect();activityObserver.disconnect();inkObserver.disconnect();inkTexture.dispose();shadeTexture.dispose();document.removeEventListener('visibilitychange',visibility);host.removeEventListener('contentvisibilityautostatechange',contentVisibility);mq.removeEventListener('change',wake);for(const event of ['dragstart','dragover','dragleave','drop','dragend','focusin','focusout'])host.removeEventListener(event,attention);for(const a of actors.values())a.model?.dispose();dispose(scene);environment.dispose();r.dispose();r.domElement.remove();}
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
