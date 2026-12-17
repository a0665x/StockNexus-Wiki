/* Deep sky atelier, volumetric cast and actual evidence graphs. Render on demand. */
window.ArenaScene=(()=>{
 'use strict';
 const T=window.ArenaThree,M=window.ArenaMotion,L=window.ArenaLayout;
 const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function dispose(group){group.traverse(n=>{if(n.isInstancedMesh)n.dispose();n.geometry?.dispose();if(n.material)for(const m of [n.material].flat())m.dispose();});group.clear();}
 function renderer(host){
  const r=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  r.setClearColor(0x141617,0);host.prepend(r.domElement);return r;
 }
 function resize(r,host,camera,renderHeight,scale=1){
  const w=Math.max(1,host.clientWidth),h=Math.max(1,renderHeight||host.clientHeight),ratio=Math.min(window.devicePixelRatio||1,1.5,Math.sqrt(1200000/(w*h)));
  r.setSize(Math.floor(w*ratio*scale),Math.floor(h*ratio*scale),false);r.domElement.style.width=w+'px';r.domElement.style.height=h+'px';
  if(camera.isOrthographicCamera){const half=Math.max(11.7,13*h/w);camera.left=-half*w/h;camera.right=half*w/h;camera.top=half;camera.bottom=-half;}
  else camera.aspect=w/h;
  camera.updateProjectionMatrix();
 }
 function evidence(group,data){
  const colors={L1:0x91b8ff,L2:0xcd9aff,document:0xe4cb98,news:0x70d7c1};
  const mesh=new T.InstancedMesh(new T.SphereGeometry(1,12,8),new T.MeshLambertMaterial(),data.nodes.length);
  const dummy=new T.Object3D(),degree=new Map();
  for(const pair of data.links)for(const id of pair)degree.set(id,(degree.get(id)||0)+1);
  group.add(mesh);
  function lines(color,opacity){
   const line=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false}));
   line.geometry.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(data.links.length*6),3));
   line.frustumCulled=false;group.add(line);return line.geometry;
  }
  const base=lines(0x80b9db,.23),active=lines(0xffd38b,.92);
  function update(positions,selected,keys){
   const neighbors=new Set(),offset=new Map([[base,0],[active,0]]);
   for(const [a,b] of data.links){
    const p=positions.get(a),q=positions.get(b);if(!p||!q)continue;
    const geometry=a===selected||b===selected?active:base;
    if(geometry===active)neighbors.add(a===selected?b:a);
    const i=offset.get(geometry),attr=geometry.attributes.position;
    attr.setXYZ(i,p.x,p.y,p.z);attr.setXYZ(i+1,q.x,q.y,q.z);offset.set(geometry,i+2);
   }
   for(const [g,count] of offset){g.setDrawRange(0,count);g.attributes.position.needsUpdate=true;}
   const density=Math.max(.85,Math.min(1,Math.cbrt(700/data.nodes.length)));
   data.nodes.forEach((n,i)=>{
    const hit=keys.has(n.id)||[...n.keys].some(k=>keys.has(k)),p=positions.get(n.id);
    const size=.135+.022*Math.min(5,Math.sqrt(degree.get(n.id)||0));
    dummy.position.set(p.x,p.y,p.z);dummy.scale.setScalar((n.id===selected?.33:hit||neighbors.has(n.id)?.235:size)*density);
    dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
    const color=new T.Color(colors[n.layer]||colors[n.kind]||colors.news);
    if(n.id===selected)color.setHex(0xffbc51);
    else if(hit)color.setHex(0xb4ffda);
    else if(neighbors.has(n.id))color.lerp(new T.Color(0xfff0c9),.55);
    else if(neighbors.size)color.multiplyScalar(.5);
    mesh.setColorAt(i,color);
   });
   mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;
   mesh.computeBoundingSphere();
  }
  return {mesh,update};
 }
 // Maps are authored and packed in the GLB; all instances share their samplers.
 function finishMaterials(group){
  const shared=new Map();group.traverse(n=>{if(!n.isMesh)return;const original=n.material;
   if(!shared.has(original)){const material=new T.MeshLambertMaterial({color:original.color,map:original.map,emissive:original.emissive,emissiveMap:original.emissiveMap,vertexColors:original.vertexColors,side:original.side});if(material.map)material.map.anisotropy=2;shared.set(original,material);}n.material=shared.get(original);
  });return ()=>{};
 }
 function glassGalaxy(scene){
  const uniforms={time:{value:0},image:{value:null},rotation:{value:new T.Vector2(1,0)}};
  const material=new T.ShaderMaterial({uniforms,vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
   precision mediump float; varying vec2 vUv; uniform sampler2D image; uniform vec2 rotation;
   void main(){vec2 p=(vUv-vec2(.5,.46))*4.5;vec2 uv=mat2(rotation.x,-rotation.y,rotation.y,rotation.x)*p+.5;
    vec3 c=texture2D(image,uv).rgb*.88;gl_FragColor=vec4(c,1.);
   }`,depthWrite:true});
  const below=new T.Mesh(new T.PlaneGeometry(160,160),material);below.rotation.x=-Math.PI/2;below.position.y=-.22;below.name='flowing-galaxy-under-glass';scene.add(below);
  const glass=new T.Mesh(new T.PlaneGeometry(160,160),new T.MeshBasicMaterial({color:0x8ba8c6,transparent:true,opacity:.045,depthWrite:false}));glass.rotation.x=-Math.PI/2;glass.position.y=-.01;glass.name='continuous-glass';scene.add(glass);return uniforms;
 }
 // Fixed furniture shares one draw call. Only the mallet rotates around its grip.
 function courtProps(scene,host,project,wake){
  const oak=0x793e29,walnut=0x462620,gold=0xffc66a,bronze=0xba7438;
  const fixed=[],moving=[],signs=[];
  function part(list,geometry,color,x,y,z,rotation=0){
   geometry.rotateZ(rotation).translate(x,y,z);
   const rgb=new T.Color(color),colors=new Float32Array(geometry.attributes.position.count*3);
   for(let i=0;i<colors.length;i+=3)rgb.toArray(colors,i);
   geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));list.push(geometry);
  }
  function join(list){
   const mesh=new T.Mesh(T.mergeGeometries(list),new T.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.14}));
   list.forEach(g=>g.dispose());scene.add(mesh);return mesh;
  }
  const disc=(list,r,h,c,x,y,z=0,angle=0)=>part(list,new T.CylinderGeometry(r,r,h,24),c,x,y,z,angle);
  const box=(w,h,d,c,x,y,z)=>part(fixed,new T.BoxGeometry(w,h,d),c,x,y,z);
  function plaque(id,x,y,z,w,h,color){
   const canvas=document.createElement('canvas');canvas.width=640;canvas.height=224;
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
   const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}));
   face.position.set(x,y,z+.13);scene.add(face);
   box(w+.1,h+.1,.24,oak,x,y,z);
   const button=document.getElementById(id+'Target');
   function paint(){
    const c=canvas.getContext('2d'),gradient=c.createLinearGradient(0,0,0,224);
    gradient.addColorStop(0,color);gradient.addColorStop(1,'#171319');
    c.fillStyle=gradient;c.fillRect(0,0,640,224);
    c.strokeStyle='#edbb72';c.lineWidth=8;c.strokeRect(5,5,630,214);
    c.lineWidth=3;c.beginPath();c.roundRect(19,19,602,186,32);c.stroke();
    c.fillStyle='#ffd994';
    for(const x of [53,587]){
     c.beginPath();c.moveTo(x,82);c.lineTo(x+8,105);c.lineTo(x+23,112);c.lineTo(x+8,119);c.lineTo(x,142);c.lineTo(x-8,119);c.lineTo(x-23,112);c.lineTo(x-8,105);c.fill();
    }
    c.font='bold 121px "Arena Rounded",sans-serif';c.textAlign='center';c.textBaseline='middle';
    c.shadowColor='#070506';c.shadowOffsetY=6;c.fillStyle='#fff1c9';
    c.fillText(button.textContent,320,117,454);map.needsUpdate=true;wake();
   }
   const observer=new MutationObserver(paint);observer.observe(button,{childList:true,characterData:true,subtree:true});
   signs.push({button,point:face.position,w,map,observer,paint});
  }
  for(const side of [-1,1]){
   const x=side*9,z=2.3;
   box(2.26,.15,.64,walnut,x,1.4,z);box(2,.07,.57,gold,x,1.51,z);
   for(const dx of [-.92,.92])disc(fixed,.09,.62,bronze,x+dx,1.8,z);
   plaque(side<0?'pro':'con',x,2.53,z,3.12,1.12,side<0?'#23605b':'#723955');
  }
  plaque('judge',0,5.46,-8.6,3.35,1.18,'#684529');
  join(fixed);fixed.length=0;
  const {z,width,depth}=M.podium;
  box(2.53,.39,depth-.08,walnut,0,.195,z);box(2.58,.075,depth-.04,gold,0,.39,z);
  box(width,.16,depth,oak,0,.5,z);
  disc(fixed,.79,.12,bronze,-.53,.64,z);disc(fixed,.71,.12,walnut,-.53,.76,z);
  for(const [y,r,h,c] of [[0,.38,.89,oak],[0,.39,.28,gold],[-.49,.46,.22,walnut],[.49,.46,.22,walnut],[-.38,.45,.09,gold],[.38,.45,.09,gold],[-.59,.42,.05,bronze],[.59,.42,.05,bronze]]){
   disc(moving,r,h,c,-1.53,y);
  }
  for(const [x,r,len,c] of [[-.36,.118,1.92,oak],[.3,.17,.72,walnut],[-1,.19,.13,gold],[.62,.19,.12,gold],[-.06,.17,.09,gold]]){
   disc(moving,r,len,c,x,0,0,Math.PI/2);
  }
  const stand=join(fixed),hammer=join(moving);hammer.position.set(1,1.435,z);
  const gavel=document.getElementById('gavel'),boardCue=document.getElementById('boardCue');
  let start=null,strikes=0;
  function strike(){strikes++;if(!reduced()){start=performance.now();wake();}}
  host.addEventListener('arena-strike',strike);
  function pin(button,point,w){
   const p=project(point,point.y),edge=project({...point,x:point.x+w/2},point.y);
   const size=Math.max(44,Math.min(210,Math.hypot(edge.x-p.x,edge.y-p.y)*2));
   button.style.left=p.x+'px';button.style.top=p.y+'px';button.style.width=size+'px';
   button.style.height=Math.max(44,size*.42)+'px';
  }
  function draw(time,calm){
   if(calm)start=null;
   const t=start===null?1:Math.max(0,Math.min(1,(time-start)/580));
   const lift=t<.24?.23+.63*Math.sin(t/.24*Math.PI/2):t<.52?.86*(1-((t-.24)/.28)**2):.23*Math.sin((t-.52)/.48*Math.PI/2);
   hammer.rotation.z=-lift;
   if(t===1)start=null;
   locate();
   return start!==null;
  }
  function locate(){
   for(const sign of signs)pin(sign.button,sign.point,sign.w);
   pin(gavel,{x:0,y:1.61,z},3.3);pin(boardCue,L.board,1);
  }
  return {draw,locate,state:()=>({strikes,angle:hammer.rotation.z,visible:stand.visible&&hammer.visible}),paint(){signs.forEach(s=>s.paint());},dispose(){
   host.removeEventListener('arena-strike',strike);
   for(const s of signs){s.observer.disconnect();s.map.dispose();}
  }};
 }
 function mount(){
  const host=document.querySelector('.court');if(!host)return null;
  const stageState=value=>{host.dataset.renderer=value;host.setAttribute('aria-busy',String(value==='loading'));};
  if(!T||!M||!window.ArenaModels){stageState('fallback');document.getElementById('sceneStatus').textContent='平面配置 · 此瀏覽器無法啟用 3D';return null;}
  const status=document.getElementById('sceneStatus');
  let r;try{r=renderer(host);}catch{stageState('fallback');status.textContent='平面配置 · 此瀏覽器無法啟用 3D';return null;}
  const simulation=window.ArenaPerformance.clock(),quality=window.ArenaPerformance.quality();let wasActive=false;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.1,180);
  scene.background=new T.Color(0x111b30);scene.fog=new T.Fog(0x111b30,28,90);
  camera.position.fromArray(L.camera.position);camera.lookAt(...L.camera.target);camera.updateMatrixWorld();
  r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05;
  scene.add(new T.HemisphereLight(0xdce8ff,0x303044,1.6));
  const light=new T.DirectionalLight(0xffe1ba,1.7);light.position.set(-9,18,13);scene.add(light);
  const galaxy=glassGalaxy(scene),galaxyTime=galaxy.time;
  const stars=new T.InstancedMesh(new T.SphereGeometry(1,4,2),new T.MeshBasicMaterial({color:0xe3d5b5,fog:false}),420),starPose=new T.Object3D();
  let starSeed=411;const rand=()=>((starSeed=(starSeed*1664525+1013904223)>>>0)/4294967296);
  for(let i=0;i<420;i++){starPose.position.set((rand()-.5)*130,8+rand()*44,-28-rand()*45);starPose.scale.setScalar(.015+rand()*.045);starPose.updateMatrix();stars.setMatrixAt(i,starPose.matrix);}scene.add(stars);
  const aura=document.createElement('canvas');aura.width=aura.height=128;const ac=aura.getContext('2d'),ag=ac.createRadialGradient(64,64,0,64,64,64);
  ag.addColorStop(0,'rgba(255,196,114,.22)');ag.addColorStop(.22,'rgba(238,167,83,.07)');ag.addColorStop(1,'rgba(232,152,70,0)');ac.fillStyle=ag;ac.fillRect(0,0,128,128);
  const glowTexture=new T.CanvasTexture(aura),pools=[];for(const side of [-1,1])for(let i=0;i<4;i++)pools.push([side*L.deskX,0,L.deskRows[i]]);
  pools.push([0,0,6.5],[-3,.9,-8],[0,.9,-8],[3,.9,-8]);
  const lightPools=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:glowTexture,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}),pools.length);
  pools.forEach(([x,y,z],i)=>{starPose.position.set(x,y+.023,z);starPose.scale.set(4.7,1,3.8);starPose.updateMatrix();lightPools.setMatrixAt(i,starPose.matrix);});scene.add(lightPools);
  // Shared soft contact shading grounds furniture without real-time shadow maps.
  const shade=document.createElement('canvas');shade.width=shade.height=64;const sc=shade.getContext('2d'),gradient=sc.createRadialGradient(32,32,6,32,32,32);
  gradient.addColorStop(0,'rgba(25,29,22,.5)');gradient.addColorStop(1,'rgba(25,29,22,0)');sc.fillStyle=gradient;sc.fillRect(0,0,64,64);
  const shadeTexture=new T.CanvasTexture(shade),places=[];
  for(const side of [-1,1]){for(let i=0;i<4;i++){places.push([side*L.deskX,0,i*3,3.1,1.8],[side*L.deskX,0,i*3-1.3,2,1.7]);}}
  for(const p of L.reviewers)places.push([p.x,.9,p.z+(L.reviewDeskOffset??-1.5),3.1,1.8],[p.x,.9,p.z+(L.reviewChairOffset??-2.8),2,1.7]);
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
  const actors=new Map(),reservations=new Map();let request=0,last=0,alive=true,visible=true,frames=0,packet=null,width=host.clientWidth,height=host.clientHeight,assets=null,skipped=false,retryTimer=0,ambientTimer=0,releaseTextures=()=>{};
  let attentionUntil=0;
  const press=window.ArenaPress.mount(scene,host,wake,project);
  const props=courtProps(scene,host,project,wake);props.paint();
  const cameraControl=window.ArenaCamera.mount(r.domElement,camera,{layout:L,invalidate:wake});
  stageState('loading');status.textContent='正在載入資訊辯論場…';
  const spatial=window.ArenaSpatial.mount({canvas:r.domElement,camera,host,actors,environment:()=>assets?.environment.scene,board,press,books:bookTargets,control:cameraControl,wake,lift,preview,finish,project});
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;host.dataset.paused=String(!visible||reduced());if(visible)wake();else stop();});observer.observe(host);
  function stop(){cancelAnimationFrame(request);request=0;last=0;simulation.reset();wasActive=false;clearTimeout(retryTimer);retryTimer=0;clearTimeout(ambientTimer);ambientTimer=0;}
  function wake(){clearTimeout(ambientTimer);ambientTimer=0;if(alive&&!request&&!document.hidden&&visible&&!skipped&&assets)request=requestAnimationFrame(frame);}
  function project(point,y=1){const v=new T.Vector3(point.x,y,point.z).project(camera);return {x:(v.x+1)*width/2,y:(1-v.y)*height/2};}
  const layer=host.querySelector('#speechLayer');
  host.addEventListener('arena-speech',wake);
  // Echo a selected stage at its participants without replaying their tasks.
  const echoes=new Map();
  function clearEchoes(){
   for(const ring of echoes.keys())ring.remove();
   echoes.clear();
  }
  function highlight({detail:{k,seats}}){
   clearEchoes();
   if(reduced()||spatial.editing())return;
   function ringAt(point){
    const ring=document.createElement('span');ring.className='stage-echo';ring.setAttribute('aria-hidden','true');
    echoes.set(ring,point);host.append(ring);
    ring.animate([{scale:.45,opacity:0},{scale:1,opacity:1,offset:.32},{scale:1.45,opacity:0}],940)
     .onfinish=()=>{echoes.delete(ring);ring.remove();};
   }
   if(k==='packet'||k==='prepare')for(const p of Object.values(L.books))ringAt(()=>project(p,p.height*.5));
   if(k==='judge'&&!seats.length)for(const p of L.reviewers)ringAt(()=>project(p,1.9));
   for(const id of seats){
    const a=actors.get(id);
    if(a?.model)ringAt(()=>{const p=a.display||a.position;return project(p,M.heightAt(p)+1.1);});
   }
   wake();
  }
  host.addEventListener('arena-highlight',highlight);
  host.addEventListener('arena-print',clearEchoes);
  function placeClouds(){
   if(!layer.childElementCount)return;
   const small=width<600;
   for(const c of layer.querySelectorAll('.speech-cloud')){
    const a=actors.get(c.dataset.speaker),p=a?.display||a?.position;
    if(!a?.model||a.dragging){c.hidden=true;continue;}
    const q=project(p,M.heightAt(p)+2.53);
    c.hidden=q.x<0||q.x>width||q.y<0||q.y>height;
    if(c.hidden)continue;
    const half=small?15:Math.min(48,width/18);
    const offset=small&&c.dataset.side!=='judge'?(c.dataset.side==='pro'?-14:14):0;
    const x=Math.max(half+2,Math.min(width-half-2,q.x+offset));
    c.style.transform='translate3d('+x+'px,'+Math.max(33,q.y-4)+'px,0) translate(-50%,-100%)';
   }
  }
  function placeBooks(){
   for(const [id,p] of Object.entries(L.books)){
    const q=project(p,p.height*.6),target=document.getElementById(id+'Book');
    target.style.transform='translate3d('+q.x+'px,'+q.y+'px,0) translate(-50%,-50%)';
   }
  }
  function place(node){
   if(!node)return;
   const id=node.dataset.seat,side=id.split('-')[0],judge=side==='judge';
   const index=judge?Number(id.at(-1))-1:['scout','challenger','planner','lead'].indexOf(id.split('-')[1]);
   const label=node.lastElementChild;
   let x,y;
   if(width<600){
    const w=judge?(width-40)/3:(width-36)/2;
    x=judge?12+index*(w+8)+w/2:side==='pro'?12+w/2:width-12-w/2;
    y=height+(judge?58:112+index*48);
    node.style.width=w+'px';node.style.setProperty('--control-width',w+'px');label.style.left='';label.style.top='';
   }else{
    x=judge?width/2-112+index*112:side==='pro'?68:width-80;
    y=judge?52:Math.min(height*.46,height-188)+index*46;
    label.style.left='0';label.style.top='0';node.style.width='100px';
   }
   node.style.left='0';node.style.top='0';node.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,0)';
  }
  const occupied=id=>[...actors.values()].filter(a=>a.id!==id&&a.model).map(a=>a.position);
  function next(actor){
   const evt=actor.queue[0];if(!evt){actor.task=null;return;}
   const key=evt.book||evt.recipient;if(reservations.has(key)&&reservations.get(key)!==actor.id){retry();return;}
   // A dropped figure resumes its interrupted job before another queued job can reclaim the resource.
   if([...actors.values()].some(a=>a!==actor&&a.resumePending&&!a.dragging&&!a.returning&&(a.task?.book||a.task?.recipient)===key)){retry();return;}
   actor.queue.shift();const to=evt.book?M.destinations[evt.book]:M.meetingPoint(evt.recipient,actors.get(evt.recipient)?.position,occupied(actor.id));
   const path=to?M.route(actor.position,to,occupied(actor.id)):[];if(!path.length){actor.queue.unshift(evt);actor.retryUntil=performance.now()+500;retry();return;}
   reservations.set(key,actor.id);actor.reservation=key;
   actor.destination=to;actor.task=evt;actor.path=path.slice(1);actor.returning=false;actor.wait=0;actor.speed=0;
  }
  function retry(){if(!retryTimer)retryTimer=setTimeout(()=>{retryTimer=0;wake();},550);}
  function release(actor){if(reservations.get(actor.reservation)===actor.id)reservations.delete(actor.reservation);actor.reservation=null;}
  function lift(a){a.dragging=true;a.speed=0;release(a);}
  function preview(a,p){a.position={...p};a.previous={...p};a.display={...p};a.speed=0;}
  function finish(a,restore){
   if(restore)a.position={...restore};a.previous={...a.position};a.display={...a.position};a.dragging=false;a.settle=.4;a.speed=0;
   // Preserve the job, its dwell progress and queued events; only the spatial route changes.
   if(!a.task){a.task={kind:'return'};a.returning=true;a.destination={...a.home};}
   a.path=[];a.resumePending=true;resume(a);wake();
  }
  function resume(a){
   const key=!a.returning&&(a.task?.book||a.task?.recipient);
   if(key&&reservations.has(key)&&reservations.get(key)!==a.id){retry();return false;}
   const to=a.returning?a.home:a.task?.recipient?M.meetingPoint(a.task.recipient,actors.get(a.task.recipient)?.position,occupied(a.id)):a.destination;
   const path=to?M.route(a.position,to,occupied(a.id)):[];
   if(!path.length){retry();return false;}
   if(key){reservations.set(key,a.id);a.reservation=key;}
   a.destination=to;a.path=path.slice(1);a.resumePending=false;return true;
  }
  function frame(time){
   request=0;if(!alive||document.hidden||!visible||skipped||!host.clientWidth||!host.clientHeight){last=0;return;}
   const elapsed=last?(time-last)/1000:0;last=time;let moving=false;
   const calm=reduced()||spatial.editing();
   if(calm?quality.restore(time):quality.sample(elapsed*1000,time,wasActive))resize(r,host,camera,height,quality.scale);
   const steps=simulation.advance(elapsed,!calm);
   for(let stepIndex=0;stepIndex<steps.length;stepIndex++){const dt=steps[stepIndex];
   for(const [id,a] of actors){
    const node=host.querySelector('[data-seat="'+id+'"]');if(!node)continue;
    if(dt>0)a.previous={...a.position};
    if(reduced()){release(a);a.position={...(a.home||M.homes[id])};a.path=[];a.queue=[];a.task=null;}
    if(!a.task&&a.queue.length&&!calm&&!a.dragging&&!(a.retryUntil>performance.now()))next(a);

    let clip='Idle';
    if(a.task&&!calm&&!a.dragging&&(!a.resumePending||resume(a))){
     moving=true;
     if(a.path.length){
      const old=a.position,distance=Math.hypot(a.path[0].x-old.x,a.path[0].z-old.z);
      const desired=Math.min(1.6,Math.sqrt(6*distance));a.speed=Math.min(desired,a.speed+dt*5);
      const path=a.path.slice(),candidate=M.follow(a.position,path,dt,a.speed);
      if(occupied(id).every(p=>Math.hypot(p.x-candidate.x,p.z-candidate.z)>=2.4)){a.position=candidate;a.path=path;a.blocked=0;}
      else {a.speed=0;a.blocked=(a.blocked||0)+dt;if(a.blocked>.65){const reroute=M.route(a.position,a.returning?(a.home||M.homes[id]):a.destination,occupied(id));if(reroute.length)a.path=reroute.slice(1);a.blocked=0;}}

      a.model?.face(a.position.x-old.x,a.position.z-old.z,dt);
      node.dataset.moving='true';clip='Walk';
     }else if(!a.returning){
      node.dataset.moving='false';a.wait+=dt;clip=a.task.book?'Read':'Talk';
      if(a.task.book)a.model?.face(0,-1,dt);
      else {const partner=actors.get(a.task.recipient),h=partner?.position;if(h){a.model?.face(h.x-a.position.x,h.z-a.position.z,dt);if(!partner.task&&!partner.dragging){partner.reply=.15;partner.model?.face(a.position.x-h.x,a.position.z-h.z,dt);}}}
      if(a.wait>=1.6){a.returning=true;a.destination=a.home||M.homes[id];a.path=M.route(a.position,a.destination,occupied(id)).slice(1);}
     }else if(Math.hypot(a.position.x-a.home.x,a.position.z-a.home.z)>.08){
      a.wait+=dt;if(a.wait>.65){a.path=M.route(a.position,a.home,occupied(id)).slice(1);a.wait=0;}
     }else {node.dataset.moving='false';a.task=null;release(a);next(a);a.settle=.4;}
    }else{
     node.dataset.moving='false';
     if(!calm&&['speak','search','discuss'].includes(node.dataset.state)){clip=node.dataset.state==='search'?'Read':'Talk';moving=true;}
    }
    node.dataset.activity=a.task?.book?'reading':a.task?'discussing':'idle';
    if(a.model){
     const highlighted=a.pressed||a.dragging||a.agree>0||node.classList.contains('drop-on')||node.classList.contains('drag-origin')||document.activeElement===node;
     a.model.halo.visible=highlighted;
     a.model.halo.material.opacity=highlighted?.85:0;
     const carried=a.dragging||node.classList.contains('drag-origin'),lifted=carried&&!calm;
     // A carried figure remains visible over furniture; normal depth resumes on release.
     a.model.model.material.depthTest=!carried;a.model.model.material.depthWrite=!carried;a.model.model.renderOrder=carried?20:0;
     const floor=M.heightAt(a.position);
     if(lifted){clip='Drag';a.model.root.position.y=floor+.12;a.lifted=true;}
     else {a.model.root.position.y=floor;if(a.lifted){a.lifted=false;a.settle=.4;}}
     if(a.settle>0&&!calm){a.settle-=dt;moving=true;if(!a.task&&clip==='Idle')clip='Settle';}
     if(a.reply>0&&!calm){a.reply-=dt;moving=true;if(!a.task)clip='Talk';}
     if(a.agree>0&&!calm){a.agree-=dt;moving=true;clip='Agree';}if(a.dragging&&!calm){clip='Drag';moving=true;}
     a.model.root.position.x=a.position.x;a.model.root.position.z=a.position.z;
     if(!reduced())a.model.pose(reduced()?'Idle':clip,reduced()?0:dt,reduced(),a.speed/1.6);
    }
   }
   }
   for(const [id,a] of actors){if(!a.model)continue;
    const alpha=calm||a.dragging||!a.task?1:simulation.alpha,previous=a.previous||a.position;
    a.display=window.ArenaPerformance.interpolate(previous,a.position,alpha);
    a.model.root.position.x=a.display.x;a.model.root.position.z=a.display.z;
    a.model.orient(camera);

   }
   placeBooks();placeClouds();
   for(const [ring,point] of echoes){
    const p=point();ring.style.left=p.x+'px';ring.style.top=p.y+'px';
   }
   press.draw(time,calm,width,height);
   if(props.draw(time,calm))moving=true;
   if(!calm){galaxyTime.value=time/1000;galaxy.rotation.value.set(Math.cos(time*.000018),Math.sin(time*.000018));}spatial.layoutEditor();r.render(scene,camera);frames++;
   if(host.dataset.renderer==='loading'){stageState('webgl');status.textContent='';}
   wasActive=(moving||time<attentionUntil)&&!calm;
   if((moving||time<attentionUntil)&&!calm)wake();else if(!calm){ambientTimer=setTimeout(()=>{ambientTimer=0;wake();},83);}else {last=0;simulation.reset();}
  }
  function seats(){
   for(const node of host.querySelectorAll('[data-seat]')){
    const id=node.dataset.seat,occupied=node.dataset.occupied==='true',role=node.dataset.avatar,form=window.ArenaModels.appearance(role,node.dataset.appearance,id);
    if(!actors.has(id))actors.set(id,{id,position:{...M.homes[id]},previous:null,display:null,home:{...M.homes[id]},queue:[],path:[],task:null,model:null,settle:0,speed:0});
    const a=actors.get(id);
    if(a.dragging&&(!occupied||a.model?.role!==role||a.model?.form!==form))spatial.cancel();
    if(a.model&&(!occupied||a.model.role!==role||a.model.form!==form)){release(a);a.model.dispose();a.model=null;a.task=null;a.path=[];a.queue=[];}
    if(occupied&&assets&&!a.model){a.position=M.safePlacement(a.position,[...actors.values()].filter(other=>other.id!==id&&other.model).map(other=>other.position))||{...M.homes[id]};a.home={...M.homes[id]};a.model=window.ArenaModels.actor(assets.characters[form],role,form,camera);scene.add(a.model.root);a.model.face(-a.position.x,2-a.position.z,5);}
    node.dataset.model=String(!!a.model);place(node);
   }
   wake();
  }
  function reset(){simulation.reset();last=0;spatial.cancel();reservations.clear();for(const [id,a] of actors){Object.assign(a,{position:{...M.homes[id]},previous:null,display:null,home:{...M.homes[id]},queue:[],path:[],task:null,settle:0,speed:0,reservation:null,resumePending:false,dragging:false});a.model?.face(-a.position.x,2-a.position.z,5);a.model?.pose('Idle',0,true);if(a.model)a.model.root.rotation.y=0;}wake();}
  function fallback(message){
   stop();alive=false;host.removeEventListener('arena-speech',wake);props.dispose();spatial.dispose();cameraControl.dispose();host.classList.remove('is-3d','woodland');stageState('fallback');status.textContent=message;r.domElement.hidden=true;
   for(const n of host.querySelectorAll('[data-seat],.book-stack')){n.style.left='';n.style.top='';n.style.transform='';delete n.dataset.moving;delete n.dataset.model;}
  }
  function size(){
   if(!host.clientWidth||!host.clientHeight){stop();return;}width=host.clientWidth;
   const compact=width<600,narrowing=compact&&host.dataset.compact==='false';
   host.dataset.compact=String(compact);
   height=host.clientHeight-(compact?(host.dataset.seatControls==='open'?306:56):0);
   layer.style.height=height+'px';
   if(compact)document.getElementById('toggleSeats').style.top=height+5+'px';
   else document.getElementById('toggleSeats').style.top='';
   resize(r,host,camera,height,quality.scale);
   if(narrowing&&!spatial.editing())cameraControl.home();else cameraControl.resize();
   props.locate();spatial.layoutEditor();
   for(const node of host.querySelectorAll('[data-seat]'))place(node);
   placeBooks();placeClouds();
   wake();
  }
  const ro=new ResizeObserver(size);ro.observe(host);
  const seatToggle=document.getElementById('toggleSeats');
  function toggleSeats(){const open=host.dataset.seatControls!=='open';host.dataset.seatControls=open?'open':'closed';seatToggle.setAttribute('aria-expanded',String(open));size();}
  seatToggle.addEventListener('click',toggleSeats);
  const activityObserver=new MutationObserver(changes=>{let changed=false;for(const item of changes)if(item.oldValue!==item.target.dataset.state&&(item.oldValue!==null||item.target.dataset.state!=='idle')){const a=actors.get(item.target.dataset.seat);if(a?.model)a.settle=.25;changed=true;}if(changed)wake();});
  activityObserver.observe(host,{subtree:true,attributes:true,attributeFilter:['data-state'],attributeOldValue:true});
  function visibility(){host.dataset.paused=String(document.hidden||!visible||reduced());document.hidden?stop():wake();}document.addEventListener('visibilitychange',visibility);
  function contentVisibility(e){skipped=e.skipped;if(skipped)stop();else wake();}host.addEventListener('contentvisibilityautostatechange',contentVisibility);
  const mq=window.matchMedia('(prefers-reduced-motion: reduce)');mq.addEventListener('change',wake);
  function attention(e){if(e.type==='pointermove'&&!e.buttons)return;attentionUntil=performance.now()+800;wake();}
  for(const event of ['pointerdown','pointermove','wheel','keydown','dragstart','dragover','dragleave','drop','dragend','focusin','focusout'])host.addEventListener(event,attention);
  r.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback('平面配置 · 3D 已暫停，重新整理可重試');});
  window.ArenaModels.load().then(value=>{
   if(!alive)return;assets=value;galaxy.image.value=value.galaxy;releaseTextures=finishMaterials(value.environment.scene);scene.add(value.environment.scene);host.classList.add('is-3d','woodland');
   size();seats();wake();
  }).catch(()=>{if(alive)fallback('平面配置 · 模型載入失敗，重新整理可重試');});
  seats();resize(r,host,camera);paintTopic();document.fonts.load('148px "Arena Rounded"').then(()=>{if(alive){paintTopic();props.paint();}}).catch(()=>{});document.fonts.ready.then(()=>{if(alive){paintTopic();props.paint();}});
  return {seats,reset,move:(id,dx,dz)=>spatial.move(id,dx,dz),
   dropPoint:(x,y)=>spatial.point({clientX:x,clientY:y}),
   arrive(id,p){const a=actors.get(id);if(!a?.model||!p)return;const safe=M.safePlacement(p,occupied(id),a.home);if(safe){preview(a,safe);finish(a);}},
   agree(ids){if(reduced())return;for(const id of ids){const a=actors.get(id);if(a?.model){a.agree=1.5;const others=ids.filter(k=>k!==id).map(k=>actors.get(k)?.position).filter(Boolean);if(others.length)a.model.face(others[0].x-a.position.x,others[0].z-a.position.z,.25);}}wake();},
   visit(evt){const a=actors.get(evt.seat);if(!a||evt.recipient===evt.seat||reduced()||!host.querySelector('[data-seat="'+evt.seat+'"][data-occupied="true"]'))return;
    if(evt.seq!=null&&(a.task?.seq===evt.seq||a.queue.some(e=>e.seq===evt.seq)))return;
    a.queue.push(evt);if(!a.task&&!a.dragging)next(a);wake();},
   packet(value,makeGraph){if(packet===value)return;packet=value;for(const book of ['news','wiki']){const data=makeGraph(value||{sources:[],context:[]},book);document.getElementById(book+'BookCount').textContent=data.nodes.length+' 節點 · '+data.links.length+' 關聯';}wake();},
   state(){return {press:press.state(),gavel:props.state(),resolutionScale:quality.scale,frameMs:quality.frameMs,renderer:host.dataset.renderer,scene:L.scene,trees:Object.keys(M.homes).length,paused:reduced(),scheduled:!!request,floor:'continuous-glass',ambientTime:galaxyTime.value,sceneLines:scene.children.filter(n=>n.isLine||n.isLineSegments).length,models:assets?['Atelier-slices',...Object.keys(assets.characters)]:[],frames,drawCalls:r.info.render.calls,triangles:r.info.render.triangles,buffer:[r.domElement.width,r.domElement.height],camera:cameraControl.state(),board:{...boardText,point:project({x:L.board.x,z:L.board.z+.2},L.board.y),editing:spatial.editing()},books:Object.fromEntries(Object.entries(L.books).map(([id,p])=>[id,project(p,p.height*.6)])),actors:[...actors].map(([id,a])=>({id,position:{...a.position},home:{...a.home},task:a.task?{...a.task}:null,returning:!!a.returning,dragging:!!a.dragging,resuming:!!a.resumePending,screen:project(a.display||a.position,M.heightAt(a.display||a.position)+1.2),floor:M.heightAt(a.position),moving:!!a.task,queued:a.queue.length,reservation:a.reservation||null,model:a.model?.state()||null}))};},
   dispose(){alive=false;stop();host.removeEventListener('arena-speech',wake);host.removeEventListener('arena-highlight',highlight);host.removeEventListener('arena-print',clearEchoes);clearEchoes();props.dispose();press.dispose();releaseTextures();glowTexture.dispose();seatToggle.removeEventListener('click',toggleSeats);spatial.dispose();cameraControl.dispose();ro.disconnect();observer.disconnect();activityObserver.disconnect();inkObserver.disconnect();inkTexture.dispose();shadeTexture.dispose();document.removeEventListener('visibilitychange',visibility);host.removeEventListener('contentvisibilityautostatechange',contentVisibility);mq.removeEventListener('change',wake);for(const event of ['pointerdown','pointermove','wheel','keydown','dragstart','dragover','dragleave','drop','dragend','focusin','focusout'])host.removeEventListener(event,attention);for(const a of actors.values())a.model?.dispose();dispose(scene);r.dispose();r.domElement.remove();}
  };
 }
 function galaxy(host,data,{selected,keys,onSelect,scope}){
  if(!T||!M)return null;
  let r;try{r=renderer(host);}catch{return null;}
  host.classList.add('graph-3d');host.setAttribute('aria-busy','true');
  const scene=new T.Scene(),group=new T.Group(),camera=new T.PerspectiveCamera(42,1,.1,100);scene.add(group);
  const layout=window.ArenaGraphLayout.acquire(data,scope);let positions=layout.positions;
  const light=new T.DirectionalLight(0xfff6e3,2.4);light.position.set(-3,5,4);
  scene.add(light,new T.HemisphereLight(0xeef8ff,0x505878,1.55));
  const plot=evidence(group,data);
  let frame=0,drag=null,live=true,zoomLevel=1;
  function fit(){
   const radius=[...positions.values()].reduce((r,p)=>Math.max(r,Math.hypot(p.x,p.y,p.z)),1.25)+.35;
   const angle=Math.atan(Math.tan(camera.fov*Math.PI/360)*Math.min(1,camera.aspect));
   const distance=radius/Math.sin(angle);
   camera.far=distance*5;camera.position.set(0,0,distance*zoomLevel);camera.updateProjectionMatrix();
  }
  function reset(){group.rotation.set(.24,-.35,0);zoomLevel=1;fit();invalidate();}
  plot.update(positions,selected,keys);
  const progress=document.createElement('progress');progress.className='graph-layout-progress';progress.setAttribute('aria-label','正在排列圖譜');host.append(progress);
  const ray=new T.Raycaster(),pointer=new T.Vector2();
  function draw(){frame=0;if(live&&!document.hidden){r.render(scene,camera);host.dataset.frames=String(Number(host.dataset.frames||0)+1);}}
  function invalidate(){if(!frame&&live)frame=requestAnimationFrame(draw);}
  const ro=new ResizeObserver(()=>{resize(r,host,camera);fit();invalidate();});ro.observe(host);
  const canvas=r.domElement;canvas.tabIndex=0;canvas.setAttribute('role','img');canvas.setAttribute('aria-label','3D 星圖。方向鍵旋轉，+ / − 縮放。可從清單選取節點。');
  const tip=document.createElement('div');tip.className='book-tip raw';tip.hidden=true;host.append(tip);
  let hover;
  function hideTip(){clearTimeout(hover);tip.hidden=true;}
  function pick(e){
   const rect=canvas.getBoundingClientRect();
   pointer.set((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2);
   ray.setFromCamera(pointer,camera);
   const hit=ray.intersectObject(plot.mesh)[0];
   return hit&&data.nodes[hit.instanceId];
  }
  canvas.addEventListener('pointerleave',hideTip);
  canvas.addEventListener('pointerdown',e=>{
   if(e.button!==0)return;
   hideTip();drag={id:e.pointerId,x:e.clientX,y:e.clientY,distance:0};canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
   hideTip();
   if(!drag){
    if(e.pointerType==='mouse')hover=setTimeout(()=>{
     const node=pick(e);if(!node)return;
     tip.textContent=node.label;tip.hidden=false;
     tip.style.left=Math.max(0,Math.min(e.offsetX+12,host.clientWidth-tip.offsetWidth))+'px';
     tip.style.top=Math.max(0,Math.min(e.offsetY+12,host.clientHeight-tip.offsetHeight))+'px';
    },140);
    return;
   }
   if(drag.id!==e.pointerId)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   drag.distance+=Math.hypot(dx,dy);drag.x=e.clientX;drag.y=e.clientY;
   group.rotation.y+=dx*.008;group.rotation.x=Math.max(-1.1,Math.min(1.1,group.rotation.x+dy*.008));invalidate();
  });
  canvas.addEventListener('pointerup',e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const click=drag.distance<4;drag=null;
   if(click){const node=pick(e);if(node)onSelect(node.id);}
  });
  canvas.addEventListener('pointercancel',()=>{drag=null;});
  function zoom(factor){hideTip();zoomLevel=Math.min(3,Math.max(.08,zoomLevel*factor));fit();invalidate();}
  canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.1:.9);},{passive:false});
  canvas.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-'].includes(e.key))return;e.preventDefault();if(['+','=','-'].includes(e.key))zoom(e.key==='-'?1.1:.9);else{group.rotation.y+=(e.key==='ArrowLeft'?-.15:e.key==='ArrowRight'?.15:0);group.rotation.x+=(e.key==='ArrowUp'?-.15:e.key==='ArrowDown'?.15:0);invalidate();}});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();host.dispatchEvent(new CustomEvent('graph-unavailable'));});
  resize(r,host,camera);reset();
  layout.ready.then(value=>{if(!live||!value)return;hideTip();positions=value;plot.update(positions,selected,keys);fit();host.setAttribute('aria-busy','false');progress.remove();invalidate();});
  return {reset,select(id,newKeys){if(selected===id&&keys.size===newKeys.size&&[...newKeys].every(k=>keys.has(k)))return;selected=id;keys=newKeys;plot.update(positions,id,newKeys);invalidate();},dispose(){live=false;hideTip();tip.remove();layout.release();progress.remove();host.removeAttribute('aria-busy');cancelAnimationFrame(frame);ro.disconnect();dispose(scene);r.dispose();canvas.remove();host.classList.remove('graph-3d');}};
 }
 return {mount,galaxy};
})();
