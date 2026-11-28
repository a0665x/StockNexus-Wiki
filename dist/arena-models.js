/* D-series GLBs are authored in scripts/build_arena_models.py. No network/model inference. */
window.ArenaModels=(()=>{
 'use strict';
 const T=window.ArenaThree;
 let pending;
 const colors={scout:0x476e67,challenger:0x455e79,planner:0x71617e,lead:0x354357,judge:0x8d7b59};
 const uniforms=new Map();
 let shadowTexture;
 function contactShadow(){
  if(!shadowTexture){const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,3,32,32,31);g.addColorStop(0,'rgba(0,0,0,.32)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);shadowTexture=new T.CanvasTexture(c);}
  const mesh=new T.Mesh(new T.PlaneGeometry(1.6,1.25),new T.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false}));mesh.rotation.x=-Math.PI/2;mesh.position.y=.055;return mesh;
 }
 function load(){
  return pending ||= Promise.all(['planetarium','scholar'].map(name=>new T.GLTFLoader().loadAsync('/arena-models/'+name+'.glb'))).catch(error=>{pending=null;throw error;});
 }
 function actor(asset,role){
  const root=new T.Group(),model=T.cloneSkeleton(asset.scene),mixer=new T.AnimationMixer(model);
  const actions=Object.fromEntries(asset.animations.map(clip=>[clip.name,mixer.clipAction(clip)]));
  const color=colors[role]||colors.scout;
  model.traverse(n=>{if(!n.isMesh)return;n.frustumCulled=false;
   if(n.material.name==='Navy_leather'){
    if(!uniforms.has(role)){const mat=n.material.clone();mat.color.setHex(color);uniforms.set(role,mat);}
    n.material=uniforms.get(role);
   }
  });
  root.add(model);
  const shadow=contactShadow();root.add(shadow);
  const halo=new T.Mesh(new T.RingGeometry(.7,.74,40),new T.MeshBasicMaterial({color:0xe2bf7b,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));
  halo.rotation.x=-Math.PI/2;halo.position.y=.07;halo.material.forceSinglePass=true;halo.visible=false;root.add(halo);
  const bones=[];model.traverse(n=>{if(n.isBone)bones.push(n);});
  let active='',target=0;
  function pose(name,seconds=0,instant=false){
   if(!actions[name])name='Idle';
   if(instant){mixer.stopAllAction();actions[name].reset().play();active=name;mixer.update(0);return;}
   if(active!==name){const previous=actions[active],next=actions[name];next.reset().fadeIn(.18).play();previous?.fadeOut(.18);active=name;}
   mixer.update(seconds);
  }
  pose('Idle');
  return {root,model,pose,halo,role,
   face(x,z,dt){if(Math.hypot(x,z)>.001)target=Math.atan2(x,z);const d=Math.atan2(Math.sin(target-root.rotation.y),Math.cos(target-root.rotation.y));root.rotation.y+=d*(1-Math.exp(-dt*12));},
   state(){return {id:root.uuid,clip:active,bones:bones.length,stride:bones.find(b=>b.name==='thigh_L')?.quaternion.toArray(),skinCount:(()=>{let n=0;model.traverse(o=>{if(o.isSkinnedMesh)n++;});return n;})()};},
   dispose(){mixer.stopAllAction();mixer.uncacheRoot(model);halo.geometry.dispose();halo.material.dispose();shadow.geometry.dispose();shadow.material.dispose();root.removeFromParent();}
  };
 }
 return {load,actor};
})();
