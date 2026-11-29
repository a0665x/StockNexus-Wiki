/* Direct camera gestures, explicit click/keyboard alternatives, no idle animation. */
window.ArenaCamera=(()=>{
 'use strict';
 function mount(canvas,camera,{layout,invalidate}){
  const T=window.ArenaThree,controls=new T.OrbitControls(camera,canvas),toolbar=document.getElementById('cameraTools');
  controls.enableDamping=false;controls.screenSpacePanning=false;controls.minDistance=7;controls.maxDistance=65;
  controls.minPolarAngle=.15;controls.maxPolarAngle=Math.PI/2-.08;controls.rotateSpeed=.7;
  canvas.tabIndex=0;canvas.setAttribute('role','group');canvas.setAttribute('aria-label','星海研究場景');canvas.setAttribute('aria-describedby','cameraHelp');
  let view='home';
  function changed(){
   const before=controls.target.clone();controls.target.x=Math.max(-24,Math.min(24,controls.target.x));controls.target.z=Math.max(-24,Math.min(24,controls.target.z));
   canvas.parentElement.dataset.view=view;camera.position.add(controls.target.clone().sub(before));camera.updateMatrixWorld();invalidate();
  }
  controls.addEventListener('change',changed);
  function home(){view='home';controls.target.fromArray(layout.camera.target);camera.position.fromArray(layout.camera.position);
   if(canvas.parentElement.dataset.compact==='true'){controls.target.x=0;camera.position.x=0;}
   const offset=camera.position.clone().sub(controls.target),fit=(layout.camera.frameWidth||28)/(2*Math.tan(camera.fov*Math.PI/360)*camera.aspect);
   camera.position.copy(controls.target).add(offset.setLength(Math.max(offset.length(),fit)));controls.update();changed();}
  function board(){
   view='board';const b=layout.board;controls.target.set(b.x,b.y,b.z);
   // Fit the whole board on both narrow and wide screens, leaving its wood frame visible.
   const distance=Math.max(7,(b.width/Math.max(.3,camera.aspect)+1.4)/(2*Math.tan(camera.fov*Math.PI/360)),(b.height+1.8)/(2*Math.tan(camera.fov*Math.PI/360)));
   camera.position.set(b.x,b.y+.2,b.z+distance);controls.update();changed();
  }
  function action(name){
   if(name==='home')home();else if(name==='board')board();
   else {
    view='custom';const offset=camera.position.clone().sub(controls.target),s=new T.Spherical().setFromVector3(offset);
    if(name==='in'||name==='out')s.radius=Math.max(7,Math.min(65,s.radius*(name==='in'?.85:1.18)));
    else if(name.startsWith('turn'))s.theta+=name==='turnLeft'?.18:-.18;
    else if(name==='tiltUp'||name==='tiltDown')s.phi=Math.max(.15,Math.min(Math.PI/2-.08,s.phi+(name==='tiltUp'?-.13:.13)));
    else {
     const right=new T.Vector3().setFromMatrixColumn(camera.matrix,0);right.y=0;right.normalize();
     const forward=new T.Vector3().crossVectors(new T.Vector3(0,1,0),right);
     controls.target.addScaledVector(name==='left'||name==='right'?right:forward,name==='left'||name==='up'?-1:1);
    }
    camera.position.copy(controls.target).add(new T.Vector3().setFromSpherical(s));controls.update();changed();
   }
   const labels={home:'已回到全景',board:'已對準命題板',in:'已放大場景',out:'已縮小場景',turnLeft:'已向左旋轉',turnRight:'已向右旋轉',tiltUp:'已提高視角',tiltDown:'已降低視角',left:'已向左移動',right:'已向右移動',up:'已向前移動',down:'已向後移動'};
   document.getElementById('cameraAnnouncement').textContent=labels[name]||'';
  }
  function click(e){const name=e.target.closest('[data-camera]')?.dataset.camera;if(name)action(name);}
  function key(e){
   const names={ArrowLeft:e.shiftKey?'left':'turnLeft',ArrowRight:e.shiftKey?'right':'turnRight',ArrowUp:e.shiftKey?'up':'tiltUp',ArrowDown:e.shiftKey?'down':'tiltDown','+':'in','=':'in','-':'out',Home:'home',b:'board',B:'board'};
   if(e.ctrlKey||e.metaKey||e.altKey||!names[e.key])return;e.preventDefault();action(names[e.key]);
  }
  function start(){view='custom';canvas.parentElement.dataset.view=view;canvas.classList.add('is-orbiting');}
  function end(){canvas.classList.remove('is-orbiting');}
  controls.addEventListener('start',start);controls.addEventListener('end',end);
  canvas.addEventListener('lostpointercapture',end);canvas.addEventListener('pointercancel',end);canvas.addEventListener('keydown',key);
  toolbar.addEventListener('click',click);toolbar.hidden=false;
  home();
  return {home,board,enable(value){controls.enabled=value;},restore(saved){if(!saved)return;view=saved.view;camera.position.fromArray(saved.position);controls.target.fromArray(saved.target);controls.update();changed();},resize(){if(view==='board')board();else if(view==='home')home();},state(){return {view,position:camera.position.toArray(),target:controls.target.toArray(),distance:camera.position.distanceTo(controls.target)};},dispose(){controls.dispose();toolbar.hidden=true;toolbar.removeEventListener('click',click);canvas.removeEventListener('keydown',key);canvas.removeEventListener('lostpointercapture',end);canvas.removeEventListener('pointercancel',end);controls.removeEventListener('change',changed);controls.removeEventListener('start',start);controls.removeEventListener('end',end);}};
 }
 return {mount};
})();
