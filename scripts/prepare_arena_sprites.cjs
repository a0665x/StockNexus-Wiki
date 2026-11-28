/* Package image_gen's approved cutouts into aligned game frames; no character redraw.
   NODE_PATH=/tmp/arena-browser-tools/node_modules node scripts/prepare_arena_sprites.cjs */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),source=path.join(root,'design/arena-plush-v3/sprites'),out=path.join(root,'dist/arena-models');
const forms=['round','egg','triangle','pillow','cloud','pear'];
const rows=['Idle','WalkFront','WalkRight','WalkBack','WalkLeft','Read','Talk','Drag'];
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
(async()=>{
 const server=http.createServer((req,res)=>{
  const name=path.basename(new URL(req.url,'http://localhost').pathname),file=path.join(source,name);
  if(forms.some(f=>name===`plush-${f}-source.png`)){res.setHeader('Content-Type','image/png');res.end(fs.readFileSync(file));}
  else{res.setHeader('Content-Type','text/html');res.end('<!doctype html><title>Sprite packaging</title>');}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
  const page=await browser.newPage();await page.goto(`http://127.0.0.1:${server.address().port}`);
  const manifest={version:2,representation:'directional-sprite',reference:'design/arena-plush-v3/cast-concept.png',columns:4,rows:8,cell:256,pivot:[128,232],rowNames:rows,directions:['front','right','back','left'],forms:[]};
  for(const form of forms){
   const result=await page.evaluate(async ({form,rows})=>{
    const image=new Image();image.src=`/plush-${form}-source.png`;await image.decode();
    const source=document.createElement('canvas');source.width=image.width;source.height=image.height;
    const ctx=source.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);
    const frames=[];
    // Find the main opaque connected component, ignoring isolated alpha fringe specks.
    // This only defines a crop/anchor; source colors and alpha are never rewritten.
    for(let row=0;row<8;row++)for(let col=0;col<4;col++){
     const x=Math.round(col*image.width/4),y=Math.round(row*image.height/8),w=Math.round((col+1)*image.width/4)-x,h=Math.round((row+1)*image.height/8)-y;
     const data=ctx.getImageData(x,y,w,h).data,seen=new Uint8Array(w*h);let best=[];
     for(let i=0;i<w*h;i++){
      if(seen[i]||data[i*4+3]<160)continue;
      const connected=[i];seen[i]=1;
      for(let k=0;k<connected.length;k++){
       const q=connected[k],px=q%w,py=Math.floor(q/w);
       for(const n of [px>0?q-1:-1,px<w-1?q+1:-1,py>0?q-w:-1,py<h-1?q+w:-1])if(n>=0&&!seen[n]&&data[n*4+3]>=160){seen[n]=1;connected.push(n);}
      }
      if(connected.length>best.length)best=connected;
     }
     if(best.length<w*h*.12)throw Error(form+' missing subject in '+row+','+col);
     let left=w,right=0,top=h,bottom=0;
     for(const i of best){left=Math.min(left,i%w);right=Math.max(right,i%w);top=Math.min(top,Math.floor(i/w));bottom=Math.max(bottom,Math.floor(i/w));}
     const padding=3,leftCrop=Math.max(0,left-padding),topCrop=Math.max(0,top-padding),rightCrop=Math.min(w,right+padding+1),bottomCrop=Math.min(h,bottom+padding+1);
     frames.push({action:rows[row],frame:col,sourceCell:[x,y,w,h],crop:[x+leftCrop,y+topCrop,rightCrop-leftCrop,bottomCrop-topCrop],center:x+(left+right)/2,baseline:y+bottom,height:bottom-top+1,width:right-left+1});
    }
    // One scale per actor preserves body proportions across all directions and actions.
    const heights=frames.filter(f=>f.action==='Idle').map(f=>f.height).sort((a,b)=>a-b);
    const scale=Math.min(206/heights[1],228/Math.max(...frames.map(f=>f.crop[2])),220/Math.max(...frames.map(f=>f.crop[3])));
    const atlas=document.createElement('canvas');atlas.width=1024;atlas.height=2048;const ac=atlas.getContext('2d');
    const thumb=document.createElement('canvas');thumb.width=thumb.height=256;
    frames.forEach((f,i)=>{
     const [sx,sy,sw,sh]=f.crop,col=i%4,row=Math.floor(i/4),dx=col*256+128+(sx-f.center)*scale,dy=row*256+232+(sy-f.baseline)*scale;
     ac.drawImage(image,sx,sy,sw,sh,dx,dy,sw*scale,sh*scale);
     f.rect=[col*256,row*256,256,256];f.pivot=[128,232];f.packedBounds=[dx-col*256,dy-row*256,sw*scale,sh*scale].map(n=>Math.round(n*100)/100);
    });
    thumb.getContext('2d').drawImage(atlas,0,0,256,256,0,0,256,256);
    return {atlas:atlas.toDataURL('image/png').split(',')[1],thumbnail:thumb.toDataURL('image/png').split(',')[1],sourceSize:[image.width,image.height],scale,frames};
   },{form,rows});
   const atlas=path.join(out,`plush-${form}-atlas.png`),thumb=path.join(out,`plush-${form}.png`);
   fs.writeFileSync(atlas,Buffer.from(result.atlas,'base64'));fs.writeFileSync(thumb,Buffer.from(result.thumbnail,'base64'));
   manifest.forms.push({id:form,atlas:path.basename(atlas),thumbnail:path.basename(thumb),source:`design/arena-plush-v3/sprites/plush-${form}-source.png`,sourceSize:result.sourceSize,sourceSha256:sha(path.join(source,`plush-${form}-source.png`)),atlasSha256:sha(atlas),scale:result.scale,frames:result.frames});
   console.log(form+': 32 aligned RGBA frames');
  }
  fs.writeFileSync(path.join(out,'plush-slices.json'),JSON.stringify(manifest,null,2)+'\n');
 }finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
})().catch(e=>{console.error(e);process.exitCode=1;});
