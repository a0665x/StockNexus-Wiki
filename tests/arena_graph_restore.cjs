/* Actual News/Wiki renderers across an Arena cold entry and repeated mode changes. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),{spawn}=require('node:child_process');
let server,browser;
(async()=>{try{
 server=spawn('python3',['tests/arena_workbench_server.py'],{stdio:['ignore','pipe','pipe']});
 const base=await new Promise((resolve,reject)=>{let out='';server.stdout.on('data',s=>{out+=s;const m=out.match(/http:\/\/127\.0\.0\.1:\d+/);if(m)resolve(m[0]);});server.on('exit',c=>reject(Error('fixture '+c)));setTimeout(()=>reject(Error('fixture timeout')),20000).unref();});
 browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1400,height:1000},deviceScaleFactor:.6}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.url().endsWith('/api/workspace')&&r.status()>=400)errors.push('workspace HTTP '+r.status());});
 await page.addInitScript(dense=>{window.denseWiki=dense;
  window.graphAudit=[];window.graphInstances=[];let factory;
  Object.defineProperty(window,'ForceGraph3D',{configurable:true,get:()=>factory,set:value=>{factory=(...args)=>{
   const graph=value(...args),fit=graph.zoomToFit;window.graphInstances.push(graph);
   graph.zoomToFit=function(...args){window.graphAudit.push({op:'fit',nodes:graph.graphData().nodes.length,arena:document.body.classList.contains('arena-open'),time:performance.now()});return fit.apply(graph,args);};return graph;
  };}});
 },!!process.env.ARENA_DENSE_WIKI);
 if(process.env.ARENA_DENSE_WIKI)await page.route('**/api/wiki/graph?**',async r=>{const response=await r.fetch(),body=await response.json(),graph=body.graph||body;if(graph.nodes?.length){const template=graph.nodes[0];graph.nodes=Array.from({length:800},(_,i)=>({...template,id:'dense-'+i,stable_id:'dense-'+i}));graph.edges=[];graph.total_nodes=800;}await r.fulfill({response,json:body});});
 await page.route('**/api/arena/catalog',r=>r.fulfill({json:{adapters:[{id:'codex',name:'Codex',available:true,models:['fixture']}]}}));
 await page.route('**/api/arena/runs',r=>r.fulfill({json:{runs:[]}}));
 await page.route('**/arena-models/cosmos-scene.glb',r=>r.abort());
 await page.goto(base+'/arena',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.AtlasRuntime?.state().counts.loaded===3&&window.AtlasWiki?.runtime.data().nodes.length===(window.denseWiki?800:2));
 // A cold Arena entry preloads data, but must not allocate the hidden Wiki renderer.
 assert.equal(await page.evaluate(()=>!!AtlasWiki.graph()),false);
 await page.waitForTimeout(1600);
 console.log('HIDDEN',JSON.stringify(await page.evaluate(()=>({audit:graphAudit,graphs:graphInstances.map(g=>({camera:g.cameraPosition(),size:[g.width(),g.height()],bounds:g.getGraphBbox()}))}))));
 await page.locator('#modeNetwork').click();await page.waitForTimeout(8500);
 const news=await page.evaluate(()=>{const g=graphInstances[0];return {camera:g.cameraPosition(),bounds:g.getGraphBbox(),size:[g.width(),g.height()]};});
 await page.locator('#modeWiki').click();
 await page.waitForFunction(()=>!document.querySelector('#wikiPanel').hidden&&!!AtlasWiki.graph());
 if(process.env.ARENA_DENSE_WIKI){
  // Interrupt the newly mounted layout and let its cooldown expire behind Arena.
  await page.evaluate(()=>{AtlasWiki.graph().cooldownTime(800);document.querySelector('#modeArena').click();});
  await page.waitForTimeout(1600);
  await page.locator('#modeWiki').click();
 }
 await page.waitForTimeout(4500);
 const wiki=await page.evaluate(()=>{const g=AtlasWiki.graph();return {camera:g.cameraPosition(),bounds:g.getGraphBbox(),size:[g.width(),g.height()]};});
 console.log('VISIBLE',JSON.stringify({news,wiki}));
 const hiddenFits=await page.evaluate(()=>graphAudit.filter(e=>e.arena));assert.deepEqual(hiddenFits,[],'An Arena background preload must not fit a camera around unrendered/unsettled nodes');
 if(process.env.ARENA_DENSE_WIKI)assert.ok(await page.evaluate(()=>graphAudit.filter(e=>e.nodes===800).length>=2),'A resumed expired layout receives both initial and settled fits');
 for(const [name,g] of Object.entries({news,wiki})){
  const radius=Math.hypot(...['x','y','z'].map(k=>(g.bounds[k][1]-g.bounds[k][0])/2));
  assert.ok(Math.hypot(g.camera.x,g.camera.y,g.camera.z)>radius*1.4,name+' first visible view must fit the settled graph');
 }
 await page.evaluate(()=>AtlasWiki.graph().cameraPosition({x:80,y:60,z:240},undefined,0));
 await page.waitForTimeout(300);
 const before=await page.evaluate(()=>AtlasWiki.graph().cameraPosition());
 await page.locator('#modeArena').click();await page.locator('#modeWiki').click();await page.waitForTimeout(300);
 assert.deepEqual(await page.evaluate(()=>AtlasWiki.graph().cameraPosition()),before,'Returning to the same Wiki must preserve its user camera');
 await page.evaluate(async()=>{AtlasWorkspace.save('wiki',{camera:{x:80,y:60,z:240},viewportVersion:3});await AtlasWorkspace.flush();});
 await page.goto(base+'/arena',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.AtlasWiki?.runtime.data()?.nodes.length===(window.denseWiki?800:2));await page.locator('#modeWiki').click();await page.waitForTimeout(4500);
 assert.deepEqual(await page.evaluate(()=>{const {x,y,z}=AtlasWiki.graph().cameraPosition();return {x,y,z};}),{x:80,y:60,z:240},'valid saved Wiki camera survives an Arena cold preload');
 await page.evaluate(()=>AtlasWorkspace.flush());
 await page.route('**/api/workspace',async r=>{if(r.request().method()!=='GET')return r.continue();const response=await r.fetch(),body=await response.json();for(const section of ['news','wiki'])if(body[section]){body[section].camera={x:0,y:0,z:1};body[section].viewportVersion=2;}await r.fulfill({response,json:body});});
 await page.goto(base+'/arena',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.AtlasRuntime?.state().counts.loaded===3);await page.locator('#modeNetwork').click();await page.waitForTimeout(8500);
 assert.ok(await page.evaluate(()=>graphInstances[0].cameraPosition().z>100),'legacy collapsed camera is recalibrated');
 await page.locator('#modeWiki').click();await page.waitForTimeout(4500);assert.ok(await page.evaluate(()=>AtlasWiki.graph().cameraPosition().z>10),'legacy Wiki camera is recalibrated');
 await page.evaluate(()=>AtlasWorkspace.flush());assert.deepEqual(errors,[]);console.log('PASS hidden-fit isolation, same-stock camera return, valid saved camera on cold preload, legacy camera recalibration and workspace persistence');
}finally{await browser?.close();server?.kill('SIGTERM');}})().catch(e=>{console.error(e);process.exitCode=1;});
