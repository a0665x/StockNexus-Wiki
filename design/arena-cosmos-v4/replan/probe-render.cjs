/* Isolated deterministic render workload. No DB, model or production writes. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../../..'),base=process.env.ARENA_BASE_URL||'http://127.0.0.1:8765';
const variant=process.argv[2]||'candidate';
const roles=['scout','challenger','planner','lead'];
const seats=Object.fromEntries(['pro','con'].flatMap(side=>roles.map(avatar=>[side+'-'+avatar,{avatar,name:avatar,runtime:'codex',model:'fixture',weight:1}])));
for(let i=1;i<=3;i++)seats['judge-'+i]={avatar:'judge',name:'Judge '+i,runtime:'codex',model:'fixture',weight:1};
const packet={as_of:'2026-11-29',sources:[],context:[],wiki_edges:[]};
const run={id:'isolated-performance',instrument:'NASDAQ:NVDA',topic:'Rendering diagnostic',status:'completed',phase:'prepare',packet,seats,turns:[],events:[],verdicts:[]};
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 let report={variant,environment:'SwiftShader, fixed 615 px arena buffer, relative workload only'};
 try{
  const page=await browser.newPage({viewport:{width:1600,height:1100},deviceScaleFactor:.6});
  await page.route(base+'/**',async route=>{
   const u=new URL(route.request().url());
   if(u.pathname.startsWith('/api/')){
    let data={};
    if(u.pathname==='/api/arena/catalog')data={adapters:[{id:'codex',models:['fixture'],available:true,name:'Codex'}]};
    if(u.pathname==='/api/context/catalog')data={instruments:[{instrument:'NASDAQ:NVDA'}]};
    if(['/api/arena/packet','/api/arena/library'].includes(u.pathname))data=packet;
    if(u.pathname==='/api/arena/runs')data={runs:[run]};if(u.pathname==='/api/arena/run')data=run;
    return route.fulfill({json:data});
   }
   if(variant==='release')return route.continue();
   const name=u.pathname==='/arena/court'?'arena.html':u.pathname.slice(1),file=path.join(root,'dist',name);
   if(!file.startsWith(root+'/dist/')||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.abort();
   if(name==='arena-scene.js'&&['flat','no-environment'].includes(variant)){
    const prefix=`{const load=ArenaModels.load;ArenaModels.load=async()=>{const a=await load();${variant==='no-environment'?'a.environment.scene.visible=false;':`a.environment.scene.traverse(n=>{if(n.material){n.material=new ArenaThree.MeshBasicMaterial({color:n.material.color||0x808080,vertexColors:!!n.geometry?.attributes.color});}});for(const g of Object.values(a.characters))g.traverse(n=>{if(n.material)n.material=new ArenaThree.MeshBasicMaterial({color:n.material.color||0xffffff,vertexColors:!!n.geometry?.attributes.color});});`}return a;};}\n`;
    return route.fulfill({contentType:'text/javascript',body:prefix+fs.readFileSync(file,'utf8')});
   }
   return route.fulfill({path:file});
  });
  await page.goto(base+'/arena/court',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.ArenaDiagnostics?.().renderer==='webgl',null,{timeout:90000});
  await page.locator('#history').selectOption(run.id);
  await page.waitForFunction(()=>ArenaDiagnostics().actors.filter(a=>a.model).length===11&&ArenaDiagnostics().frames>2,null,{timeout:90000});
  // Rendering an active speaker exercises the real animation/render scheduling path without polling or DB.
  const result=await page.evaluate(async()=>{
   const node=document.querySelector('[data-seat="pro-scout"]');
   node.dataset.state='speak';await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   const before=ArenaDiagnostics(),start=performance.now(),long=[];
   const observer=new PerformanceObserver(l=>long.push(...l.getEntries().map(e=>e.duration)));observer.observe({type:'longtask'});
   await new Promise(r=>setTimeout(r,4000));
   const after=ArenaDiagnostics();observer.disconnect();node.dataset.state='idle';
   return {elapsedMs:Math.round(performance.now()-start),frames:after.frames-before.frames,triangles:after.triangles,drawCalls:after.drawCalls,buffer:after.buffer,longTasks:long.map(Math.round)};
  });
  await page.screenshot({path:'/tmp/arena-glass-current.png'});report={...report,...result};console.log(JSON.stringify(report));
  assert.ok(result.frames>=12,`active character rendered only ${result.frames} frames in ${result.elapsedMs} ms (minimum diagnostic floor: 12)`);
 }finally{fs.writeFileSync('/tmp/arena-render-'+variant+'.json',JSON.stringify(report,null,2));await browser.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
