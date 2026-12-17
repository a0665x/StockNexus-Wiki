/* One interaction arbiter: visible mesh picking, world drag, board focus and input. */
window.ArenaSpatial=(()=>{
 'use strict';
 function mount({canvas,camera,host,actors,environment,board,press:printingPress,books,control,wake,lift,preview,finish,project}){
  const T=window.ArenaThree,M=window.ArenaMotion,L=window.ArenaLayout;
  const ray=new T.Raycaster(),pointer=new T.Vector2(),editor=document.getElementById('boardEditor');
  let press=null,savedCamera=null,editing=false;
  const emit=(name,detail)=>host.dispatchEvent(new CustomEvent(name,{bubbles:true,detail}));
  function aim(e){const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);camera.updateMatrixWorld();ray.setFromCamera(pointer,camera);}
  function pick(e){
   aim(e);const objects=[board,...books],printer=printingPress?.target();
   if(printer)objects.push(...printer.children.filter(mesh=>mesh.visible));
   for(const a of actors.values())if(a.model){a.model.model.userData.seat=a.id;a.model.root.updateMatrixWorld(true);objects.push(a.model.model);}
   const hits=ray.intersectObjects(objects,true),hit=hits.find(h=>!h.object.userData.hitTest||h.object.userData.hitTest(h.uv));if(!hit)return null;
   const blocker=environment()&&ray.intersectObject(environment(),true)[0];if(blocker&&blocker.distance<hit.distance-.12)return null;
   if(printer&&hit.object.parent===printer)return {kind:'printer',anchor:hit.point};
   if(hit.object===board)return {kind:'board'};
   if(hit.object.userData.book)return {kind:'book',id:hit.object.userData.book};
   for(let n=hit.object;n;n=n.parent)if(n.userData.seat)return {kind:'actor',id:n.userData.seat};
   return null;
  }
  function floorPoint(e){
   aim(e);const {origin,direction}=ray.ray;if(Math.abs(direction.y)<.001)return null;
   let t=-origin.y/direction.y;if(t<0)return null;
   let p={x:origin.x+direction.x*t,z:origin.z+direction.z*t};
   t=(M.heightAt(p)-origin.y)/direction.y;return {x:origin.x+direction.x*t,z:origin.z+direction.z*t};
  }
  function allowed(id,p){return M.walkable(p)&&[...actors.values()].every(a=>a.id===id||!a.model||Math.hypot(a.position.x-p.x,a.position.z-p.z)>=2.5);}
  function place(id,p){const a=actors.get(id);if(!a||!a.model||!allowed(id,p))return false;preview(a,p);wake();return true;}
  function move(id,dx,dz){const a=actors.get(id);if(!a)return false;const p={x:a.position.x+dx,z:a.position.z+dz};
   if(Math.abs(M.heightAt(p)-M.heightAt(a.position))>.31)return false;
   const ok=allowed(id,p);if(ok){lift(a);preview(a,p);finish(a);wake();}emit('arena-move-result',{ok});return ok;
  }
  // Keep the old obstacle until release. Accept only if current jobs remain navigable.
  function dropPress(){
   const base=M.pressBase,prior={x:base.x,z:base.z},to=printingPress.position();
   base.x=Math.round(to.x*4)/4;base.z=Math.round(to.z*4)/4;
   const cast=[...actors.values()].filter(a=>a.model),paths=new Map();
   for(const a of cast){
    const goal=a.returning?a.home:a.destination;
    if(!M.walkable(a.position)){Object.assign(base,prior);return false;}
    if(!a.path.length||!goal)continue;
    const path=M.route(a.position,goal,cast.filter(b=>b!==a).map(b=>b.position));
    if(!path.length){Object.assign(base,prior);return false;}
    paths.set(a,path.slice(1));
   }
   for(const [a,path] of paths)a.path=path;
   return true;
  }
  function down(e){
   if(e.button!==0||!e.isPrimary||editing){if(press)cancel();return;}
   const hit=pick(e);if(!hit)return;
   const p=hit.kind==='actor'?floorPoint(e):null,a=actors.get(hit.id);
   press={...hit,idPointer:e.pointerId,x:e.clientX,y:e.clientY,moved:false,original:a?{...a.position}:null,home:a?{...a.home}:null,offset:p&&a?{x:a.position.x-p.x,z:a.position.z-p.z}:null};
   if(hit.kind==='printer')press.original=printingPress.position();
   if(a){a.pressed=true;canvas.classList.add('pressing-actor');wake();}
   if(hit.kind!=='book'){canvas.focus({preventScroll:true});e.preventDefault();e.stopImmediatePropagation();control.enable(false);canvas.setPointerCapture(e.pointerId);}
  }
  function moving(e){
   if(!press){const hit=pick(e);canvas.classList.toggle('over-book',['book','board'].includes(hit?.kind));canvas.classList.toggle('over-press',hit?.kind==='printer');canvas.classList.toggle('over-actor',hit?.kind==='actor');for(const n of host.querySelectorAll('[data-seat]'))n.classList.toggle('is-pointed',hit?.kind==='actor'&&hit.id===n.dataset.seat);return;}
   if(e.pointerId!==press.idPointer)return;
   if(Math.hypot(e.clientX-press.x,e.clientY-press.y)>5)press.moved=true;
   if(press.kind==='printer'&&press.moved){
    host.classList.add('moving-press');aim(e);
    const {origin,direction}=ray.ray,{original,anchor}=press;
    if(Math.abs(direction.y)<.001)return;
    const distance=(anchor.y-origin.y)/direction.y;
    if(distance>0)printingPress.preview({x:original.x+origin.x+direction.x*distance-anchor.x,z:original.z+origin.z+direction.z*distance-anchor.z});
   }
   if(press.kind==='actor'&&press.moved){
    e.preventDefault();const a=actors.get(press.id),p=floorPoint(e);if(!a.dragging)lift(a);canvas.classList.add('moving-actor');document.body.classList.add('arena-lifting');
    // Carrying is not walking: furniture constrains the landing, not the held pointer.
    if(p&&press.offset)preview(a,{x:p.x+press.offset.x,z:p.z+press.offset.z});wake();
   }
  }
  function end(e){if(!press||e.pointerId!==press.idPointer)return;const p=press;press=null;const pressed=actors.get(p.id);if(pressed)pressed.pressed=false;canvas.classList.remove('pressing-actor');control.enable(true);canvas.classList.remove('moving-actor');document.body.classList.remove('arena-lifting');
   if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);
   if(p.kind==='printer'&&p.moved){
    host.classList.remove('moving-press');
    if(!dropPress())document.getElementById('cameraAnnouncement').textContent=window.AtlasI18n?.language()==='en'?'A character needs that space. Press returned.':'角色需要通行，印刷機已回到原位。';
    printingPress.restore();
   }else if(p.kind==='actor'){
    const a=actors.get(p.id),zone=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-drop-zone]')?.dataset.dropZone;
    if(p.moved){if(zone){finish(a,p.original);emit('arena-transfer',{seat:p.id,zone});}else {const occupied=[...actors.values()].filter(other=>other.id!==a.id&&other.model).map(other=>other.position);finish(a,M.safePlacement(a.position,occupied,a.returning||!a.task?a.home:a.destination)||p.original);emit('arena-position',{seat:p.id,position:{...a.position}});}}else emit('arena-select-seat',{seat:p.id});
   }else if(!p.moved){if(p.kind==='printer')window.ArenaEdition.open();else if(p.kind==='board')emit('arena-edit-board');else {const b=document.getElementById(p.id+'Book');b.focus({preventScroll:true});b.click();}}
   wake();
  }
  function cancel(){if(!press)return;const p=press;press=null;
   if(p.kind==='printer'){host.classList.remove('moving-press');printingPress.restore();}
   canvas.classList.remove('pressing-actor');const a=actors.get(p.id);if(a)a.pressed=false;if(a&&p.original){if(a.dragging)finish(a,p.original);}control.enable(true);canvas.classList.remove('moving-actor');document.body.classList.remove('arena-lifting');if(canvas.hasPointerCapture(p.idPointer))canvas.releasePointerCapture(p.idPointer);wake();}
  function escape(e){if(press&&e.key==='Escape'){e.preventDefault();e.stopPropagation();cancel();}}
  function key(e){if(e.key==='Escape'&&press){e.preventDefault();cancel();return;}const id=e.target.closest('[data-seat]')?.dataset.seat;
   const steps={ArrowLeft:[-.5,0],ArrowRight:[.5,0],ArrowUp:[0,-.5],ArrowDown:[0,.5]};if(id&&steps[e.key]){e.preventDefault();move(id,...steps[e.key]);}
  }
  function focusBoard(e){
   for(const b of document.querySelectorAll('[data-camera]'))b.disabled=!!e.detail;
   if(e.detail){cancel();savedCamera=control.state();editing=true;control.board();control.enable(false);layoutEditor();}
   else {editing=false;control.enable(true);control.restore(savedCamera);savedCamera=null;}
  }
  function layoutEditor(){if(!editing)return;const b=L.board,tl=project({x:b.x-b.width/2,z:b.z+.18},b.y+b.height/2),br=project({x:b.x+b.width/2,z:b.z+.18},b.y-b.height/2);
   const width=host.clientWidth,left=Math.max(8,tl.x),w=Math.min(width-left-8,Math.max(200,br.x-tl.x));
   editor.style.left=left+'px';editor.style.top=Math.max(8,tl.y)+'px';editor.style.width=w+'px';editor.style.minHeight=Math.max(180,br.y-tl.y)+'px';
  }
  const handlers=[['pointerdown',down],['pointermove',moving],['pointerup',end],['pointercancel',cancel],['lostpointercapture',cancel]];
  for(const [type,fn]of handlers)canvas.addEventListener(type,fn,true);
  function hidden(){if(document.hidden)cancel();}
  window.addEventListener('blur',cancel);document.addEventListener('visibilitychange',hidden);
  document.addEventListener('keydown',escape,true);host.addEventListener('keydown',key);host.addEventListener('arena-board-editor',focusBoard);
  return {move,pick,place,point:floorPoint,layoutEditor,editing:()=>editing,cancel,
   dispose(){cancel();window.removeEventListener('blur',cancel);document.removeEventListener('visibilitychange',hidden);for(const [type,fn]of handlers)canvas.removeEventListener(type,fn,true);document.removeEventListener('keydown',escape,true);host.removeEventListener('keydown',key);host.removeEventListener('arena-board-editor',focusBoard);}
  };
 }
 return {mount};
})();
