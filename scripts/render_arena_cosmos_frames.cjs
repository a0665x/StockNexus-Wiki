/* Export actions from the exact directional assets and pose controller used by the court. */
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),out=path.join(root,'dist/arena-models'),forms=['round','egg','triangle','pillow','cloud','pear'];
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const page=await browser.newPage();await page.setContent('<body></body>');await page.addScriptTag({path:path.join(root,'dist/vendor/arena-three.min.js')});await page.addScriptTag({path:path.join(root,'dist/arena-models.js')});
 await page.evaluate(async data=>{const T=ArenaThree,assets={};for(const [form,png]of Object.entries(data)){const texture=await new T.TextureLoader().loadAsync('data:image/png;base64,'+png);texture.colorSpace=T.SRGBColorSpace;const c=document.createElement('canvas');c.width=texture.image.width;c.height=texture.image.height;const ctx=c.getContext('2d');ctx.drawImage(texture.image,0,0);assets[form]={texture,width:c.width,height:c.height,alpha:ctx.getImageData(0,0,c.width,c.height).data};}
 const r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});r.setSize(128,128);r.setClearColor(0,0);
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1.8,1.8,1.8,-1.8,.1,20);camera.position.set(0,1.8,8);camera.lookAt(0,1.8,0);
 window.capture=form=>{const a=ArenaModels.actor(assets[form],'scout',form);scene.add(a.root);a.root.children[1].visible=false;
  const c=document.createElement('canvas');c.width=1024;c.height=3584;const ctx=c.getContext('2d'),actions=['Idle','Walk','Read','Talk','Agree','Drag','Settle'];
  for(let v=0;v<8;v++)for(let j=0;j<actions.length;j++)for(let f=0;f<4;f++){a.face(Math.sin(v*Math.PI/4),Math.cos(v*Math.PI/4),5);a.pose(actions[j],0,true);a.pose(actions[j],f*.125);a.orient(camera);r.render(scene,camera);ctx.drawImage(r.domElement,v*128,(j*4+f)*128);}
  a.dispose();return c.toDataURL('image/png').split(',')[1];};
 },Object.fromEntries(forms.map(f=>[f,fs.readFileSync(path.join(out,'atelier-'+f+'.png')).toString('base64')])));
 for(const form of forms){const image=await page.evaluate(form=>capture(form),form);fs.writeFileSync(path.join(out,'atelier-'+form+'-motions.png'),Buffer.from(image,'base64'));console.log('FRAMES',form);}
 const file=path.join(out,'atelier-motion.json'),manifest=JSON.parse(fs.readFileSync(file));manifest.exports={cell:128,columns:8,rows:28,views:manifest.viewOrder,actions:manifest.actions,times:[0,.125,.25,.375],row:'actionIndex * 4 + timeIndex',column:'viewIndex',pattern:'atelier-{form}-motions.png',purpose:'Export from the actual directional renderer and shared pose controller. Runtime reuses the eight-view source and applies poses; these sheets are optional downloads.'};fs.writeFileSync(file,JSON.stringify(manifest,null,2)+'\n');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
