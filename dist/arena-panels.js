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

// Keep Arena preferences independent from the News/Wiki widths supplied by the shell.
(()=>{
 const grid=document.querySelector('.workspace'),column=document.getElementById('courtColumn');
 const key='arenaPanes',saved=window.AtlasUI.read(key,{})||{},sizes={};
 const axes=['Left','Right','Bottom'];
 const handles=Object.fromEntries(axes.map(k=>[k,document.getElementById('split'+k)]));
 const clamp=(n,lo,hi)=>Math.round(Math.max(lo,Math.min(hi,n)));
 function bounds(k){
  if(k==='Bottom')return [68,Math.max(68,column.clientHeight-355)];
  const other=k==='Left'?'Right':'Left';
  return [180,Math.max(180,Math.min(620,grid.clientWidth-332-sizes[other]))];
 }
 function apply(){
  for(const k of axes){
   grid.style.setProperty('--pane-'+k.toLowerCase(),sizes[k]+'px');
   const [min,max]=bounds(k),bar=handles[k];
   bar.setAttribute('aria-valuemin',min);bar.setAttribute('aria-valuemax',max);bar.setAttribute('aria-valuenow',sizes[k]);
  }
 }
 function fit(){
  if(!grid.clientWidth)return;
  const css=getComputedStyle(grid);
  for(const k of ['Left','Right']){
   const inherited=parseFloat(css.getPropertyValue('--arena-'+k.toLowerCase()))||280;
   sizes[k]=clamp(Number.isFinite(saved[k])?saved[k]:inherited,180,620);
  }
  const excess=Math.max(0,sizes.Left+sizes.Right+332-grid.clientWidth);
  if(excess){
   const space=sizes.Left+sizes.Right-360;
   sizes.Left=Math.max(180,sizes.Left-Math.round(excess*(sizes.Left-180)/(space||1)));
   sizes.Right=Math.max(180,grid.clientWidth-332-sizes.Left);
  }
  sizes.Bottom=clamp(Number.isFinite(saved.Bottom)?saved.Bottom:column.clientHeight*.24,...bounds('Bottom'));
  apply();
 }
 const persist=k=>{saved[k]=sizes[k];window.AtlasUI.write(key,saved);};
 for(const k of axes){
  const el=handles[k],vertical=k==='Bottom',sign=k==='Left'?1:-1;
  const coord=e=>vertical?e.clientY:e.clientX;
  const change=value=>{sizes[k]=clamp(value,...bounds(k));apply();};
  const reset=()=>{delete saved[k];window.AtlasUI.write(key,saved);fit();};
  window.AtlasUI.bindWindowDrag(el,{
   start(e){return {at:coord(e),size:sizes[k]};},
   move(e,s){change(s.size+sign*(coord(e)-s.at));},
   finish(e,s,cancel){if(cancel)change(s.size);else persist(k);}
  });
  el.addEventListener('dblclick',reset);
  el.addEventListener('keydown',e=>{
   const step=(vertical?{ArrowUp:-16,ArrowDown:16}:{ArrowLeft:-16,ArrowRight:16})[e.key];
   if(e.key==='Home'){e.preventDefault();reset();}
   else if(step){e.preventDefault();change(sizes[k]+step*sign);persist(k);}
  });
 }
 new ResizeObserver(fit).observe(grid);
 new MutationObserver(fit).observe(document.documentElement,{attributes:true,attributeFilter:['style']});
 fit();
})();
