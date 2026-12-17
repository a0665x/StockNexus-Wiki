/* Desktop letterpress. Batch the stationary frame and the flywheel separately.
   The printing cycle shares the court's visibility-aware ambient frame clock. */
window.ArenaPress=(()=>{
 const T=window.ArenaThree;
 function build(){
  const root=new T.Group();
  root.position.set(1.85,.015,7.35);root.rotation.y=-.42;
  const wood=0x873823,dark=0x431e1d,copper=0xc17737,gold=0xffcf7b,iron=0x422823;
  const fixed=[],wheel=[],ram=[];
  function part(list,geometry,color,x,y,z,rx=0,rz=0){
   geometry.rotateX(rx).rotateZ(rz).translate(x,y,z);
   const channel=new Float32Array(geometry.attributes.position.count*3),c=new T.Color(color);
   for(let i=0;i<channel.length;i+=3)c.toArray(channel,i);
   geometry.setAttribute('color',new T.Float32BufferAttribute(channel,3));list.push(geometry);
  }
  const box=(w,h,d,c,x,y,z,rx=0)=>part(fixed,new T.BoxGeometry(w,h,d),c,x,y,z,rx);
  const rod=(x,y,z,r,h,c,side=false,group=fixed)=>part(group,new T.CylinderGeometry(r,r,h,20),c,x,y,z,0,side?Math.PI/2:0);
  const ball=(x,y,z,r,c,group=fixed)=>part(group,new T.SphereGeometry(r,12,8),c,x,y,z);
  function join(list){
   const mesh=new T.Mesh(T.mergeGeometries(list),new T.MeshStandardMaterial({vertexColors:true,roughness:.44,metalness:.23}));
   list.forEach(g=>g.dispose());root.add(mesh);return mesh;
  }
  for(const [w,h,d,c,y] of [[3.45,.2,2.26,dark,.12],[3.42,.06,2.23,gold,.24],[3.33,.22,2.14,wood,.36],[2.9,.21,1.82,iron,.56]])box(w,h,d,c,0,y,0);
  box(2.55,.1,1.18,dark,0,.36,1.39,.18);
  for(const s of [-1,1]){
   const x=1.41*s;
   box(.34,1.15,1.91,wood,x,1,0);box(.36,.13,2.02,copper,x,.51,0);
   box(.35,.42,1.21,wood,x,1.73,-.26);
   box(.36,.14,1.25,gold,x,1.96,-.26);
   box(.33,.18,.92,wood,x,1.73,.59,.52);
   for(const [y,z,r] of [[1.19,.68,.34],[2.15,-.26,.27],[1.86,-.8,.17]]){
    rod(x,y,z,r,.44,copper,true);rod(x*1.11,y,z,r*.72,.2,gold,true);rod(x*1.2,y,z,r*.4,.15,iron,true);
   }
   rod(x,1.73,.82,.055,1.26,copper);ball(x,2.4,.82,.096,gold);
   for(const y of [.68,1.43,1.97])ball(x,y,.97,.061,gold);
  }
  for(const [y,z,r,c] of [[1.16,.72,.29,wood],[2.16,-.26,.145,dark],[1.86,-.81,.1,iron],[1.86,.52,.062,copper],[2.42,-.79,.07,copper]]){
   rod(0,y,z,r,2.86,c,true);
   for(const s of [-1,1])rod(s*1.18,y,z,r+.03,.11,gold,true);
  }
  for(const [y,r,h,c] of [[1.61,.34,.12,copper],[1.97,.082,.72,gold],[2.2,.19,.27,copper],[2.49,.06,.28,iron]])rod(0,y,.15,r,h,c,false,ram);
  ball(0,2.65,.12,.125,gold,ram);
  for(let i=0;i<24;i++){
   const a=i*Math.PI/12;
   part(wheel,new T.BoxGeometry(.15,.105,.157),i%2?gold:copper,0,.51*Math.cos(a),.51*Math.sin(a),a);
   if(!(i%4))part(wheel,new T.BoxGeometry(.11,.5,.055),gold,0,.25*Math.cos(a),.25*Math.sin(a),a);
  }
  rod(0,0,0,.17,.34,gold,true,wheel);rod(.18,0,.48,.075,.4,dark,true,wheel);ball(.4,0,.48,.084,gold,wheel);
  join(fixed);const fly=join(wheel),platen=join(ram);fly.position.set(1.79,1.05,-.13);
  const stock=new T.Mesh(new T.PlaneGeometry(2.16,2.24),new T.MeshStandardMaterial({color:0xfff5d9,side:T.DoubleSide}));
  stock.rotation.x=-.39;stock.position.set(0,2.09,-.66);root.add(stock);
  const canvas=document.createElement('canvas');canvas.width=384;canvas.height=480;
  const ink=canvas.getContext('2d');ink.fillStyle='#fff2d5';ink.fillRect(0,0,384,480);
  ink.fillStyle='#272332';ink.font='bold 40px Georgia';ink.fillText('The Arena Ledger',20,57,344);
  ink.fillRect(20,72,344,7);ink.fillRect(20,85,344,2);
  for(let col=0;col<3;col++)for(let j=0;j<21;j++){
   ink.fillStyle='#463d38';ink.fillRect(22+col*116,107+j*16,j%6?104:68,5);
  }
  ink.fillStyle='#226965';ink.fillRect(20,100,220,145);
  ink.fillStyle='#efcb7c';ink.font='95px serif';ink.fillText('⚖',80,208);
  ink.fillStyle='#993c32';ink.fillRect(20,448,346,10);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const sheet=new T.PlaneGeometry(2.18,1,1,18);
  const paper=new T.Mesh(sheet,new T.MeshBasicMaterial({map,side:T.DoubleSide,toneMapped:false,transparent:true}));
  paper.frustumCulled=false;root.add(paper);
  function draw(time,calm){
   const p=calm?.72:(time%5200)/5200;
   const feed=Math.min(1,p/.72);
   fly.rotation.x=-feed*Math.PI*4;platen.position.y=-.16*Math.sin(feed*Math.PI*4)**2;
   stock.position.y=2.2-.45*feed;
   const {position,uv}=sheet.attributes;
   for(let i=0;i<position.count;i++){
    const v=Math.floor(i/2)/18,d=feed*v;
    position.setY(i,.84-.44*d+.06*Math.sin(d*Math.PI)-.17*Math.max(0,p-.78)*4);
    position.setZ(i,.73+2.25*d);uv.setY(i,feed-d);
   }
   position.needsUpdate=uv.needsUpdate=true;
   paper.material.opacity=Math.min(1,(1-p)*8);
   return feed;
  }
  return {root,draw,dispose:()=>map.dispose()};
 }
 function mount(scene,host,wake,project){
  let machine,feed=0,start=0;
  const pivot={x:1.85,z:7.35};
  function change(e){
   if(e.detail&&!machine){machine=build();scene.add(machine.root);}
   if(machine){machine.root.visible=!!e.detail;start=performance.now();wake();}
  }
  host.addEventListener('arena-print',change);
  const visible=()=>machine?.root.visible===true;
  return {
   draw(time,calm){if(visible())feed=machine.draw(Math.max(0,time-start),calm);},
   target:()=>visible()?machine.root:null,
   state:()=>({visible:visible(),feed,point:project(pivot,1.32)}),
   dispose(){host.removeEventListener('arena-print',change);machine?.dispose();}
  };
 }
 return {mount};
})();
