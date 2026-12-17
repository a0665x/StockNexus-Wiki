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
 // A divider grows the panel before it, or the panel after it for bottom/right anchors.
 function bind(k,el,sign,read,change,reset){
  const horizontal=el.getAttribute('aria-orientation')==='horizontal';
  const coord=e=>horizontal?e.clientY:e.clientX;
  let drag=null;
  function finish(cancel){
   if(!drag)return;
   const {id,size}=drag;drag=null;
   if(cancel)change(size);else persist(k);
   el.classList.remove('is-resizing');
   document.body.classList.remove('arena-resizing');
   document.body.style.removeProperty('--arena-resize-cursor');
   if(el.hasPointerCapture(id))el.releasePointerCapture(id);
  }
  el.addEventListener('pointerdown',e=>{
   if(drag||e.button!==0||!e.isPrimary)return;
   drag={id:e.pointerId,at:coord(e),size:read()};
   el.setPointerCapture(e.pointerId);
   el.focus({preventScroll:true});e.preventDefault();
   el.classList.add('is-resizing');
   document.body.style.setProperty('--arena-resize-cursor',horizontal?'row-resize':'col-resize');
   document.body.classList.add('arena-resizing');
  });
  el.addEventListener('pointermove',e=>{
   if(drag?.id===e.pointerId)change(drag.size+sign*(coord(e)-drag.at));
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
   el.addEventListener(type,e=>{if(drag?.id===e.pointerId)finish(type!=='pointerup');});
  }
  window.addEventListener('blur',()=>finish(true));
  const restore=()=>{delete saved[k];window.AtlasUI.write(key,saved);reset();};
  el.addEventListener('dblclick',restore);
  el.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&drag){e.preventDefault();finish(true);return;}
   const step=(horizontal?{ArrowUp:-16,ArrowDown:16}:{ArrowLeft:-16,ArrowRight:16})[e.key];
   if(e.key==='Home'){e.preventDefault();restore();}
   else if(step){e.preventDefault();change(read()+step*sign);persist(k);}
  });
 }
 for(const k of axes){
  bind(k,handles[k],k==='Left'?1:-1,()=>sizes[k],value=>{
   sizes[k]=clamp(value,...bounds(k));apply();
  },fit);
 }
 // Measure the two adjacent rows only. Tabs, labels and mobile drawers take up
 // different amounts of space as the available width and language change.
 function rows(k,minimum,otherMinimum,sign=1){
  const bar=document.getElementById('split'+k);
  const target=document.getElementById(bar.getAttribute('aria-controls'));
  const other=sign===1?bar.nextElementSibling:bar.previousElementSibling;
  const read=()=>target.offsetHeight;
  // Apply the preference before a hidden tab is painted. Bound it once the row has a size.
  if(Number.isFinite(saved[k]))target.style.flexBasis=saved[k]+'px';
  function resize(preferred){
   if(!bar.offsetHeight)return;
   const parent=bar.parentElement;
   const style=getComputedStyle(parent);
   const occupied=Array.from(parent.children).reduce((sum,n)=>{
    if(n===target||n===other||!n.offsetHeight)return sum;
    const css=getComputedStyle(n);
    return sum+n.offsetHeight+parseFloat(css.marginTop)+parseFloat(css.marginBottom);
   },0);
   const available=Math.max(0,Math.floor(parent.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom)-occupied));
   const min=Math.min(minimum,Math.floor(available*.6));
   const max=Math.max(min,available-otherMinimum);
   target.style.minHeight=min+'px';target.style.maxHeight=max+'px';
   target.style.flexBasis=Number.isFinite(preferred)?clamp(preferred,min,max)+'px':'';
   sizes[k]=read();
   bar.setAttribute('aria-valuemin',min);bar.setAttribute('aria-valuemax',max);
   bar.setAttribute('aria-valuenow',sizes[k]);
  }
  const refresh=()=>{if(!bar.classList.contains('is-resizing'))resize(saved[k]);};
  const observer=new ResizeObserver(refresh);
  for(const node of [bar.parentElement,...bar.parentElement.children])observer.observe(node);
  bind(k,bar,sign,read,resize,refresh);
  refresh();
 }
 rows('Setup',72,150);
 rows('Palette',66,100);
 rows('Sources',78,90);
 rows('Chat',120,64,-1);
 new ResizeObserver(fit).observe(grid);
 new MutationObserver(fit).observe(document.documentElement,{attributes:true,attributeFilter:['style']});
 fit();
})();
