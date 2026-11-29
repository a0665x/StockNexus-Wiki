/* Woodland mesh environment + reference-generated directional plush sprites.
   A single persistent actor moves in world space; only its atlas UV changes. */
window.ArenaModels=(()=>{
 'use strict';
 const T=window.ArenaThree;
 let pending;
 const forms={round:'P01 胖圓',egg:'P02 橢圓',triangle:'P03 弧邊三角',pillow:'P04A 圓角方枕',cloud:'P04B 雲朵',pear:'P04C 胖梨'};
 const defaults={scout:'round',challenger:'egg',planner:'triangle',lead:'pillow',judge:'cloud'};
 function appearance(role,requested,seat=''){return Object.hasOwn(forms,requested)?requested:seat==='con-scout'?'pear':seat==='judge-2'?'pillow':seat==='judge-3'?'round':defaults[role]||'round';}
 let shadowTexture;
 function contactShadow(){
  if(!shadowTexture){const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,3,32,32,31);g.addColorStop(0,'rgba(0,0,0,.32)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);shadowTexture=new T.CanvasTexture(c);}
  const mesh=new T.Mesh(new T.PlaneGeometry(1.6,1.25),new T.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false}));mesh.rotation.x=-Math.PI/2;mesh.position.y=.055;return mesh;
 }
 async function atlas(form){
  const image=new Image();image.src='/arena-models/plush-'+form+'-atlas.png';await image.decode();
  const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;
  canvas.getContext('2d').drawImage(image,0,0);
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  // Mips would mix neighboring animation cells at small screen sizes.
  texture.generateMipmaps=false;texture.minFilter=texture.magFilter;
  return texture;
 }
 function load(){
  return pending ||= Promise.all([new T.GLTFLoader().loadAsync('/arena-models/woodland.glb'),...Object.keys(forms).map(atlas)]).then(([environment,...cast])=>({environment,characters:Object.fromEntries(Object.keys(forms).map((f,i)=>[f,cast[i]]))})).catch(error=>{pending=null;throw error;});
 }
 function actor(asset,role,form,camera){
  const root=new T.Group(),geometry=new T.PlaneGeometry(2.8,2.8);
  // All frames share the same foot pivot (128,232 in a 256px cell).
  geometry.translate(0,(232/256-.5)*2.8,0);
  const model=new T.Mesh(geometry,new T.MeshBasicMaterial({map:asset,transparent:true,alphaTest:.18,depthWrite:true,toneMapped:false}));
  model.quaternion.copy(camera.quaternion);model.position.y=.065;root.add(model);
  const shadow=contactShadow();root.add(shadow);
  const halo=new T.Mesh(new T.RingGeometry(.7,.74,40),new T.MeshBasicMaterial({color:0xe2bf7b,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));
  halo.rotation.x=-Math.PI/2;halo.position.y=.07;halo.material.forceSinglePass=true;halo.visible=false;root.add(halo);
  let active='',target=0,heading=0,elapsed=0,frame=0,row=0,direction=0;
  let cameraHeading=Math.atan2(camera.position.x,camera.position.z);
  const actions={Idle:0,Read:5,Talk:6,Drag:7,Settle:0};
  function updateFrame(){
   // Direction is relative to the camera, not to world axes. Hysteresis avoids
   // flipping side/front repeatedly while a path rounds a corner.
   const relative=Math.atan2(Math.sin(heading-cameraHeading),Math.cos(heading-cameraHeading));
   const nearest=((Math.round(relative/(Math.PI/2))%4)+4)%4;
   const center=direction*Math.PI/2,diff=Math.atan2(Math.sin(relative-center),Math.cos(relative-center));
   if(Math.abs(diff)>Math.PI/4+.12)direction=nearest;
   row=active==='Walk'?1+direction:actions[active]??0;
   const fps=active==='Walk'?7:active==='Idle'?2:4;
   frame=active==='Settle'?0:Math.floor(elapsed*fps)%4;
   const u0=(frame*256+.5)/1024,u1=((frame+1)*256-.5)/1024,v1=1-(row*256+.5)/2048,v0=1-((row+1)*256-.5)/2048;
   const uv=geometry.attributes.uv;uv.setXY(0,u0,v1);uv.setXY(1,u1,v1);uv.setXY(2,u0,v0);uv.setXY(3,u1,v0);uv.needsUpdate=true;
   model.scale.setScalar(active==='Settle'?1-.035*Math.sin(Math.min(1,elapsed/.4)*Math.PI):1);
  }
  function pose(name,seconds=0,instant=false,pace=1){
   if(name!=='Walk'&&!Object.hasOwn(actions,name))name='Idle';
   if(active!==name||instant){active=name;elapsed=0;}
   if(instant){heading=target=0;direction=0;}
   if(!instant)elapsed+=seconds*(name==='Walk'?Math.max(.25,Math.min(1.5,pace)):1);
   updateFrame();
  }
  pose('Idle');
  return {root,model,pose,halo,role,form,
   orient(view){model.quaternion.copy(view.quaternion);cameraHeading=Math.atan2(view.position.x-root.position.x,view.position.z-root.position.z);updateFrame();},
   face(x,z,dt){if(Math.hypot(x,z)>.001)target=Math.atan2(x,z);const d=Math.atan2(Math.sin(target-heading),Math.cos(target-heading));heading+=d*(1-Math.exp(-dt*12));},
   state(){return {id:root.uuid,form,clip:active,representation:'directional-sprite',frame,row,direction:active==='Walk'?['front','right','back','left'][direction]:'front',atlas:asset.image?'/arena-models/plush-'+form+'-atlas.png':null};},
   dispose(){geometry.dispose();model.material.dispose();halo.geometry.dispose();halo.material.dispose();shadow.geometry.dispose();shadow.material.dispose();root.removeFromParent();}
  };
 }
 return {load,actor,forms,appearance};
})();
