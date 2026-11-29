/* Actual authored texture pixels must retain a readable silhouette at steep camera elevations. */
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const page=await browser.newPage();await page.setContent('<body></body>');
 for(const file of ['vendor/arena-three.min.js','arena-models.js'])await page.addScriptTag({path:path.resolve('dist',file)});
 const result=await page.evaluate(async png=>{
  const T=ArenaThree,texture=await new T.TextureLoader().loadAsync('data:image/png;base64,'+png);texture.colorSpace=T.SRGBColorSpace;
  const c=document.createElement('canvas');c.width=texture.image.width;c.height=texture.image.height;const x=c.getContext('2d');x.drawImage(texture.image,0,0);
  const asset={texture,width:c.width,height:c.height,alpha:x.getImageData(0,0,c.width,c.height).data};
  const r=new T.WebGLRenderer({alpha:true,preserveDrawingBuffer:true});r.setSize(180,180);r.setClearColor(0,0);document.body.append(r.domElement);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.1,30),a=ArenaModels.actor(asset,'scout','round');scene.add(a.model);a.pose('Idle',0,true);
  function pixels(elevation){camera.position.set(0,1.465+7*Math.sin(elevation),7*Math.cos(elevation));camera.lookAt(0,1.465,0);a.orient(camera);r.render(scene,camera);const bytes=new Uint8Array(180*180*4);r.getContext().readPixels(0,0,180,180,r.getContext().RGBA,r.getContext().UNSIGNED_BYTE,bytes);let count=0;for(let n=3;n<bytes.length;n+=4)if(bytes[n]>180)count++;return count;}
  a.face(0,1,5);const heading=a.state().heading,front=pixels(.05),steep=pixels(1.43),overhead=pixels(Math.PI/2-.001);
  return {front,steep,overhead,headingUnchanged:heading===a.state().heading};
 },fs.readFileSync('dist/arena-models/atelier-round.png').toString('base64'));
 console.log(JSON.stringify(result));assert.ok(result.steep>result.front*.65&&result.overhead>result.front*.65,'A top-down character must not collapse to the edge of its slice');assert.ok(result.headingUnchanged);
 console.log('PASS steep and overhead views retain the authored silhouette without changing world heading');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
