/* Read-only actual-data viewport check after deployment; no acquisition or model requests. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{let browser;try{
 browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1600,height:1100},deviceScaleFactor:.6}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(()=>{let factory;window.graphInstances=[];Object.defineProperty(window,'ForceGraph3D',{configurable:true,get:()=>factory,set:value=>{factory=(...args)=>{const graph=value(...args);graphInstances.push(graph);return graph;};}});});
 const base=process.env.ARENA_BASE_URL||'http://127.0.0.1:8765',id=process.env.ARENA_RUN_ID;assert.ok(id);
 await page.route('**/api/**',r=>/\/api\/(arena\/(start|review|observe)|wiki\/(start|configure)|search)(?:[?]|$)/.test(r.request().url())?r.abort():r.continue());
 await page.goto(base+'/arena?instrument=NASDAQ%3ATSLA&run='+encodeURIComponent(id),{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>AtlasRuntime.state().counts.loaded>0&&AtlasWiki.runtime.data()?.nodes.length>0,null,{timeout:90000});
 const inspect=which=>{const g=which==='news'?graphInstances[0]:AtlasWiki.graph();const camera=g.cameraPosition(),bounds=g.getGraphBbox(),center=Object.fromEntries(['x','y','z'].map(k=>[k,(bounds[k][0]+bounds[k][1])/2])),radius=Math.hypot(...['x','y','z'].map(k=>(bounds[k][1]-bounds[k][0])/2));return {nodes:g.graphData().nodes.length,camera,radius,distance:Math.hypot(...['x','y','z'].map(k=>camera[k]-center[k]))};};
 const result={};
 await page.locator('#modeNetwork').click();await page.waitForTimeout(9000);result.news=await page.evaluate(inspect,'news');
 await page.screenshot({path:'/tmp/arena-controls-news.png'});
 await page.locator('#modeWiki').click();await page.waitForTimeout(4500);result.wiki=await page.evaluate(inspect,'wiki');
 await page.screenshot({path:'/tmp/arena-controls-wiki.png'});
 fs.writeFileSync('/tmp/arena-controls-actual-viewports.json',JSON.stringify(result,null,2));
 for(const [name,g] of Object.entries(result))assert.ok(g.nodes>0&&g.distance>g.radius*1.4,name+' camera should frame actual graph bounds');
 assert.deepEqual(errors,[]);console.log('PASS actual TSLA News/Wiki viewport bounds',JSON.stringify(result));
}finally{await browser?.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
