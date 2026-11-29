/* Regression for diagnosis.json: actual alpha-tested directional slices, camera-independent world headings and depth. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../..');
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const page=await browser.newPage();await page.setContent('<body></body>');
 await page.addScriptTag({path:path.join(root,'dist/vendor/arena-three.min.js')});await page.addScriptTag({path:path.join(root,'dist/arena-models.js')});
 const result=await page.evaluate(async data=>{
  const T=ArenaThree,assets={};for(const [form,png]of Object.entries(data)){const texture=await new T.TextureLoader().loadAsync('data:image/png;base64,'+png);texture.colorSpace=T.SRGBColorSpace;const c=document.createElement('canvas');c.width=texture.image.width;c.height=texture.image.height;const ctx=c.getContext('2d');ctx.drawImage(texture.image,0,0);assets[form]={texture,width:c.width,height:c.height,alpha:ctx.getImageData(0,0,c.width,c.height).data};}
  const r=new T.WebGLRenderer({preserveDrawingBuffer:true,antialias:false});r.setSize(160,160);r.setClearColor(0x152033);document.body.append(r.domElement);
  const s=new T.Scene(),c=new T.PerspectiveCamera(36,1,.1,30);c.position.set(0,1.25,7);c.lookAt(0,1.25,0);s.add(new T.HemisphereLight(0xffffff,0x555566,3));
  const a=ArenaModels.actor(assets.round,'scout','round');s.add(a.root);
  const render=()=>{a.orient(c);r.render(s,c);return r.domElement.toDataURL();};const actions={};
  for(const clip of ['Idle','Walk','Read','Talk','Agree','Drag']){a.face(0,1,5);a.pose(clip,.2,true);const front=render();a.face(0,-1,5);a.pose(clip,.2);const back=render();actions[clip]=front!==back;}
  const heading=a.state().heading,rotation=a.model.quaternion.toArray();const before=render();c.position.set(6,2,1);c.lookAt(0,1.2,0);a.orient(c);const side=render();
  const worldUnchanged=heading===a.state().heading;
  c.position.set(0,1.25,7);c.lookAt(0,1.25,0);a.face(0,1,5);a.pose('Idle',0,true);a.root.position.z=.9;
  const b=ArenaModels.actor(assets.egg,'challenger','egg');b.root.position.z=-.9;s.add(b.root);
  const sample=()=>{a.orient(c);b.orient(c);r.render(s,c);const canvas=document.createElement('canvas');canvas.width=canvas.height=160;const ctx=canvas.getContext('2d');ctx.drawImage(r.domElement,0,0);return [...ctx.getImageData(80,79,1,1).data];};
  b.root.visible=false;const frontPixel=sample();b.root.visible=true;const overlapPixel=sample();a.root.visible=false;const rearPixel=sample();a.root.visible=true;
  let opaque=true;a.model.traverse(n=>{if(n.isMesh)opaque&&=!n.material.transparent&&n.material.depthTest&&n.material.depthWrite;});
  return {actions,cameraChangesVisibleSide:before!==side,worldUnchanged,opaque,frontPixel,overlapPixel,rearPixel};
 },Object.fromEntries(['round','egg'].map(f=>[f,fs.readFileSync(path.join(root,'dist/arena-models/atelier-'+f+'.png')).toString('base64')])));
 console.log(JSON.stringify(result));assert.ok(Object.values(result.actions).every(Boolean));assert.ok(result.cameraChangesVisibleSide&&result.worldUnchanged&&result.opaque);assert.deepEqual(result.overlapPixel,result.frontPixel);assert.notDeepEqual(result.frontPixel,result.rearPixel);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
