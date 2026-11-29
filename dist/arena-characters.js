/* The same directional plush slices and actions as the court; no API or inference calls. */
(async()=>{
 'use strict';
 const T=window.ArenaThree,A=window.ArenaModels,I=window.AtlasI18n,$=id=>document.getElementById(id);
 I.extend({'下載八方向切片':'Download eight-view sheet','← 返回議庭':'← Back to forum','語言':'Language','星海研究員':'Deep sky researchers','六種漸層毛絨角色，以八方向切片呈現；動作與議庭共用。':'Six gradient forms without clothing or feet. Drag to orbit and inspect their sides and backs.','動作':'Action','待機':'Idle','漂移／小跳':'Drift / hop','閱讀':'Read','討論':'Discuss','共識':'Agreement','提起':'Lift','落地回彈':'Settle','面向':'Facing','正面':'Front','向右':'Right','背面':'Back','向左':'Left','暫停':'Pause','播放':'Play','下載 3D 角色':'Download 3D cast','下載動作索引':'Download motion index','載入毛絨角色中…':'Loading volumetric actors…','六位角色已就緒':'Six characters ready','角色無法載入；下方圖片仍可查看。':'Unable to load actors; reference portraits remain available below.','方向鍵旋轉，＋／− 縮放。':'Arrow keys rotate; + / − zoom.','動作與議庭共用；共識動作在實際議庭只由一致的審查結果觸發。':'Actions are shared with the forum. In the live forum, agreement is triggered only by matching review findings.','下載角色圖片':'Download portrait','下載動作切片':'Download motion frames','C01 胖圓':'C01 Round','C02 橢圓':'C02 Oval','C03 弧邊三角':'C03 Rounded triangle','C04 圓角方枕':'C04 Pillow','C05 雲朵':'C05 Cloud','C06 胖梨':'C06 Pear'});
 $('language').value=I.language();$('language').onchange=()=>I.setLanguage($('language').value);I.start();
 for(const [form,name] of Object.entries(A.forms)){const card=document.createElement('article');card.className='character';card.dataset.form=form;const img=new Image();img.src='/arena-models/atelier-'+form+'.png';img.alt=name;img.width=img.height=256;const h=document.createElement('h2');h.textContent=name;const link=document.createElement('a');link.href=img.src;link.download='cosmos-'+form+'.png';link.textContent='下載角色圖片';const frames=document.createElement('a');frames.href='/arena-models/atelier-'+form+'-motions.png';frames.download='atelier-'+form+'-motions.png';frames.textContent='下載動作切片';const frame=document.createElement('div');frame.className='character-frame';frame.append(img);card.append(frame,h,link,document.createTextNode(' · '),frames);$('cast').append(card);}
 let r;try{r=new T.WebGLRenderer({antialias:true,alpha:false});}catch{$('status').textContent='角色無法載入；下方圖片仍可查看。';return;}
 r.setPixelRatio(Math.min(1.5,devicePixelRatio));r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.1;
 const scene=new T.Scene();scene.background=new T.Color('#172238');const camera=new T.PerspectiveCamera(38,1,.1,80);camera.position.set(0,4.8,10.5);
 scene.add(new T.HemisphereLight(0xe1ecff,0x646070,2));const light=new T.DirectionalLight(0xffe2cc,2.5);light.position.set(-4,6,7);scene.add(light);
 const host=$('stage'),canvas=r.domElement;canvas.tabIndex=0;canvas.setAttribute('aria-label','3D');canvas.setAttribute('aria-describedby','help');host.append(canvas);
 const controls=new T.OrbitControls(camera,canvas);controls.target.set(0,2.4,0);controls.minDistance=6;controls.maxDistance=24;controls.enablePan=false;controls.update();
 const mq=matchMedia('(prefers-reduced-motion: reduce)');let paused=mq.matches,frame=0,last=0,visible=true,actors=[],frames=0,alive=true;
 function render(){for(const a of actors)a.orient(camera);r.render(scene,camera);frames++;}
 function stop(){cancelAnimationFrame(frame);frame=0;last=0;}
 function wake(){if(alive&&!frame&&!document.hidden&&visible)frame=requestAnimationFrame(tick);}
 function tick(t){frame=0;const dt=last?Math.min(.05,(t-last)/1000):0;last=t;if(!paused)for(const a of actors)a.pose($('action').value,dt);render();if(!paused)wake();else last=0;}
 function update(){for(const a of actors){a.face(Math.sin(Number($('direction').value)),Math.cos(Number($('direction').value)),5);a.pose($('action').value,0,true);}wake();}
 function play(){paused=!paused;$('play').textContent=paused?'播放':'暫停';stop();wake();}
 $('play').onclick=play;$('play').textContent=paused?'播放':'暫停';$('action').onchange=$('direction').onchange=update;
 controls.addEventListener('change',wake);
 canvas.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-'].includes(e.key))return;e.preventDefault();const v=camera.position.clone().sub(controls.target),s=new T.Spherical().setFromVector3(v);if(['+','=','-'].includes(e.key))s.radius=Math.max(7,Math.min(24,s.radius*(e.key==='-'?1.1:.9)));else{s.theta+=e.key==='ArrowLeft'?.2:e.key==='ArrowRight'?-.2:0;s.phi=Math.max(.15,Math.min(2.8,s.phi+(e.key==='ArrowUp'?-.15:e.key==='ArrowDown'?.15:0)));}camera.position.copy(controls.target).add(new T.Vector3().setFromSpherical(s));controls.update();wake();});
 let compactMode=null;
 function frameCast(force=false){const compact=host.clientWidth<650;if(compactMode===compact&&!force)return;compactMode=compact;
  actors.forEach((a,i)=>{const row=Math.floor(i/(compact?2:3));a.root.position.set(compact?(i%2-.5)*2.7:(i%3-1)*3.05,compact?(2-row)*2.3:(1-row)*2.15,compact?row-1:(row-.5)*3.4);});
  controls.target.set(0,compact?3.6:2.4,0);camera.position.set(0,compact?5.2:4.8,compact?12.5:10.5);controls.update();
 }
 const resize=new ResizeObserver(()=>{r.setSize(host.clientWidth,host.clientHeight);camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix();frameCast();wake();});resize.observe(host);
 const intersection=new IntersectionObserver(([e])=>{visible=e.isIntersecting;visible?wake():stop();});intersection.observe(host);
 document.addEventListener('visibilitychange',()=>document.hidden?stop():wake());mq.addEventListener('change',()=>{if(mq.matches&&!paused)play();});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();alive=false;stop();$('status').textContent='角色無法載入；下方圖片仍可查看。';});
 try{const cast=await A.characters();actors=Object.keys(A.forms).map(form=>{const a=A.actor(cast[form],'scout',form);scene.add(a.root);return a;});frameCast(true);$('status').textContent='六位角色已就緒';update();}catch{$('status').textContent='角色無法載入；下方圖片仍可查看。';paused=true;}
 window.ArenaCharacterDiagnostics=()=>({actors:actors.map(a=>a.state()),paused,frames,scheduled:!!frame,camera:camera.position.toArray()});
})();
