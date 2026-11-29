/* Eight authored views per plush; world heading is independent of the camera. */
window.ArenaModels=(()=>{
 'use strict';
 const T=window.ArenaThree;
 const forms={round:'C01 胖圓',egg:'C02 橢圓',triangle:'C03 弧邊三角',pillow:'C04 圓角方枕',cloud:'C05 雲朵',pear:'C06 胖梨'};
 const defaults={scout:'round',challenger:'egg',planner:'triangle',lead:'pillow',judge:'cloud'};
 let pending,castPending,shadowTexture;
 function appearance(role,requested,seat=''){return Object.hasOwn(forms,requested)?requested:seat==='con-scout'?'pear':seat==='judge-2'?'pillow':seat==='judge-3'?'round':defaults[role]||'round';}
 function contactShadow(){
  if(!shadowTexture){const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,3,32,32,31);g.addColorStop(0,'rgba(0,0,0,.35)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);shadowTexture=new T.CanvasTexture(c);}
  const mesh=new T.Mesh(new T.PlaneGeometry(1.9,1.55),new T.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false}));mesh.rotation.x=-Math.PI/2;mesh.position.y=.045;return mesh;
 }
 function characters(){return castPending ||= Promise.all(Object.keys(forms).map(async form=>{
  const texture=await new T.TextureLoader().loadAsync('/arena-models/atelier-'+form+'.png');texture.colorSpace=T.SRGBColorSpace;texture.generateMipmaps=true;
  const c=document.createElement('canvas');c.width=texture.image.width;c.height=texture.image.height;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(texture.image,0,0);
  return [form,{texture,alpha:ctx.getImageData(0,0,c.width,c.height).data,width:c.width,height:c.height}];
 })).then(Object.fromEntries).catch(error=>{castPending=null;throw error;});}
 function load(){return pending ||= Promise.all([new T.GLTFLoader().loadAsync('/arena-models/cosmos-scene.glb'),characters(),new T.TextureLoader().loadAsync('/arena-models/atelier-galaxy.png')]).then(([environment,characters,galaxy])=>{galaxy.colorSpace=T.SRGBColorSpace;return {environment,characters,galaxy};}).catch(error=>{pending=null;throw error;});}
 function actor(asset,role,form){
  const root=new T.Group(),texture=asset.texture.clone();texture.needsUpdate=true;texture.repeat.set(.25,.5);
  const material=new T.MeshBasicMaterial({map:texture,alphaTest:.72,transparent:false,depthWrite:true,depthTest:true,side:T.DoubleSide,toneMapped:false});
  const model=new T.Mesh(new T.PlaneGeometry(2.65,2.65),material);root.add(model);if(role==='judge')root.scale.setScalar(.84);
  const shadow=contactShadow();root.add(shadow);
  const halo=new T.Mesh(new T.RingGeometry(1,1.04,40),new T.MeshBasicMaterial({color:0xe2bf7b,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));halo.rotation.x=-Math.PI/2;halo.position.y=.055;halo.visible=false;root.add(halo);
  let active='Idle',elapsed=0,heading=0,target=0,view=0,tilt=0,mirrored=false,cell=0;
  const center=new T.Vector3();
  const hopping=['round','triangle','cloud'].includes(form);
  function setView(index){
   view=index;cell=index;mirrored=false;
   // The cloud/pear profile source has one clean side; reflect that view for its opposite.
   if(form==='cloud'&&(index===2||index===6)){cell=2;mirrored=index===2;}
   if(form==='pear'&&index===6){cell=2;mirrored=true;}
   texture.repeat.set(mirrored?-.25:.25,.5);texture.offset.set((cell%4+(mirrored?1:0))/4,cell<4?.5:0);
  }
  model.userData.hitTest=uv=>{if(!uv)return false;const u=(cell%4+(mirrored?1-uv.x:uv.x))/4,v=(Math.floor(cell/4)+1-uv.y)/2,x=Math.min(asset.width-1,Math.max(0,Math.floor(u*asset.width))),y=Math.min(asset.height-1,Math.max(0,Math.floor(v*asset.height)));return asset.alpha[(y*asset.width+x)*4+3]>=184;};
  function pose(name,seconds=0,instant=false,pace=1){
   if(!['Idle','Walk','Read','Talk','Agree','Drag','Settle'].includes(name))name='Idle';
   if(active!==name||instant){active=name;elapsed=0;}
   if(!instant)elapsed+=seconds*(name==='Walk'?Math.max(.35,Math.min(1.5,pace)):1);
   let bob=.14,squash=1;tilt=0;
   if(name==='Walk'){const wave=Math.sin(elapsed*(hopping?8:5));bob+=hopping?Math.max(0,wave)*.25:.055*(1+wave);squash=hopping?1-.08*Math.cos(elapsed*8):1+.025*wave;tilt=hopping?.035*wave:.085*Math.sin(elapsed*2.5);}
   else if(name==='Talk'){bob+=Math.max(0,Math.sin(elapsed*5))*.08;tilt=Math.sin(elapsed*5)*.065;squash=1+.025*Math.sin(elapsed*5);}
   else if(name==='Read'){tilt=.05+Math.sin(elapsed*3)*.025;}
   else if(name==='Agree'){const t=Math.min(1,elapsed/1.5),wave=Math.sin(t*Math.PI*4);bob+=Math.max(0,wave)*.3;squash=1-.08*Math.cos(t*Math.PI*4);tilt=wave*.1;}
   else if(name==='Drag'){bob=.55;squash=1.05;tilt=Math.sin(elapsed*7)*.035;}
   else if(name==='Settle'){const t=Math.min(1,elapsed/.4);squash=1-.12*Math.sin(t*Math.PI);}
   model.position.y=1.325+bob;model.scale.set(1/Math.sqrt(squash),squash,1);shadow.scale.setScalar(1-bob*.25);
  }
  pose('Idle');setView(0);
  return {root,model,halo,role,form,pose,
   orient(camera){model.getWorldPosition(center);const dx=camera.position.x-center.x,dz=camera.position.z-center.z,angle=Math.atan2(dx,dz),elevation=Math.atan2(camera.position.y-center.y,Math.hypot(dx,dz)),relative=(heading-angle+Math.PI*4)%(Math.PI*2);setView(Math.round(relative/(Math.PI/4))%8);model.rotation.set(-elevation,angle,tilt,'YXZ');},
   face(x,z,dt){if(Math.hypot(x,z)>.001)target=Math.atan2(x,z);const d=Math.atan2(Math.sin(target-heading),Math.cos(target-heading));heading+=d*(1-Math.exp(-dt*12));},
   state(){return {id:root.uuid,form,clip:active,representation:'directional-slices',heading,view,frame:Math.floor(elapsed*8)%4,movement:hopping?'hop':'drift',deformation:{height:model.position.y,squash:model.scale.y,tilt}};},
   dispose(){texture.dispose();model.geometry.dispose();material.dispose();halo.geometry.dispose();halo.material.dispose();shadow.geometry.dispose();shadow.material.dispose();root.removeFromParent();}
  };
 }
 return {load,characters,actor,forms,appearance};
})();
