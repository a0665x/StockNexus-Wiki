/* The event log is an on-demand, nonmodal window; opening it never changes the scene. */
(()=>{
 const $=id=>document.getElementById(id),panel=$('eventsWindow'),handle=$('moveEvents'),launch=$('openEvents');
 const key='arenaEventsWindow',saved=window.AtlasUI.read(key,{})||{};
 let x=Number.isFinite(saved.x)?saved.x:innerWidth-460,y=Number.isFinite(saved.y)?saved.y:80,open=false;
 const bounds=()=>({left:8,top:8,right:innerWidth-8,bottom:innerHeight-8,width:innerWidth-16,height:innerHeight-16});
 const persist=()=>window.AtlasUI.write(key,{x,y,...sizer.state()});
 function place(){const r=panel.getBoundingClientRect();x=Math.max(8,Math.min(innerWidth-r.width-8,x));y=Math.max(8,Math.min(innerHeight-r.height-8,y));panel.style.left=x+'px';panel.style.top=y+'px';}
 function announce(){const en=window.AtlasI18n?.language()==='en';$('eventsAnnouncement').textContent=en?'Window position and size updated.':'視窗位置與大小已更新。';}
 const sizer=window.AtlasFloatingResize.attach({panel,bounds,collapsed:()=>!open,initial:saved,onStart(){},onMove(dx,dy){x+=dx;y+=dy;place();},onFinish(){place();persist();announce();}});
 window.AtlasUI.bindWindowDrag(handle,{start(e){return {x,y,pointerX:e.clientX,pointerY:e.clientY};},move(e,start){x=start.x+e.clientX-start.pointerX;y=start.y+e.clientY-start.pointerY;place();},finish(e,start,cancel){if(cancel){x=start.x;y=start.y;place();}persist();announce();}});
 handle.addEventListener('keydown',e=>{const d={ArrowLeft:[-20,0],ArrowRight:[20,0],ArrowUp:[0,-20],ArrowDown:[0,20]}[e.key];if(!d)return;e.preventDefault();x+=d[0];y+=d[1];place();persist();announce();});
 function close(){if(!open)return;open=false;if(panel.hidePopover)panel.hidePopover();else panel.close();launch.setAttribute('aria-expanded','false');launch.focus({preventScroll:true});}
 launch.onclick=()=>{if(open){close();return;}open=true;if(panel.showPopover)panel.showPopover();else panel.show();sizer.constrain();place();launch.setAttribute('aria-expanded','true');handle.focus({preventScroll:true});};
 $('closeEvents').onclick=close;
 $('resetEvents').onclick=()=>{x=innerWidth-460;y=80;sizer.constrain();place();persist();announce();};
 panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}});
 window.addEventListener('resize',()=>{if(open){sizer.constrain();place();}});
})();
