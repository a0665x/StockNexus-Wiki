/* BDD visual asset viewer: same RGBA atlas as production, real Canvas and HTTP. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),{spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
let server,browser;
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'arena-sprites-'));
 server=spawn('python3',['server.py'],{env:{...process.env,PORT:'0',PYTHONUNBUFFERED:'1',NEWS_ATLAS_DB:path.join(tmp,'news-atlas.sqlite3'),NEWS_ATLAS_CACHE_ONLY:'1'},stdio:['ignore','pipe','pipe']});
 const base=await new Promise((resolve,reject)=>{let out='';server.stdout.on('data',chunk=>{out+=chunk;const m=out.match(/http:\/\/127\.0\.0\.1:\d+/);if(m)resolve(m[0]);});server.on('exit',code=>reject(Error('server exit '+code)));setTimeout(()=>reject(Error('server timeout')),15000).unref();});
 browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1280,height:1100}}),errors=[],api=[];
 page.on('pageerror',e=>errors.push(e.message));await page.route('**/api/**',r=>{api.push(r.request().url());return r.abort();});
 await page.goto(base+'/arena/characters');await page.waitForFunction(()=>document.querySelector('#status').textContent==='六位角色已就緒');
 assert.equal(await page.locator('.character canvas').count(),6);
 const first=page.locator('.character canvas').first(),before=await first.evaluate(c=>c.toDataURL());
 await page.waitForFunction(before=>document.querySelector('.character canvas').toDataURL()!==before,before);
 await page.locator('#play').click();const frozen=await first.evaluate(c=>c.toDataURL());await page.waitForTimeout(400);assert.equal(await first.evaluate(c=>c.toDataURL()),frozen);
 const coverage=await page.locator('canvas').evaluateAll(canvases=>canvases.map(c=>{const pixels=c.getContext('2d').getImageData(0,0,256,256).data;let transparent=0,opaque=0;for(let i=3;i<pixels.length;i+=4){if(pixels[i]===0)transparent++;if(pixels[i]>200)opaque++;}return {transparent,opaque,corners:[3,255*4+3,255*256*4+3,pixels.length-1].map(i=>pixels[i])};}));
 for(const c of coverage){assert.ok(c.transparent>25000);assert.ok(c.opaque>16000);assert.deepEqual(c.corners,[0,0,0,0]);}
 console.log('PASS six distinct transparent clothed actors animate, pause and retain clean corners');
 const views=new Set();for(const direction of ['1','2','3','4']){await page.locator('#direction').selectOption(direction);views.add(await first.evaluate(c=>c.toDataURL()));}assert.equal(views.size,4);
 const actions=new Set();for(const action of ['Idle','Read','Talk','Drag']){await page.locator('#action').selectOption(action);assert.ok(await page.locator('#direction').isDisabled());actions.add(await first.evaluate(c=>c.toDataURL()));}assert.equal(actions.size,4);
 for(const a of await page.locator('.character a').evaluateAll(nodes=>nodes.map(n=>n.href))){const response=await page.request.get(a);assert.equal(response.status(),200);assert.match(response.headers()['content-type'],/image\/png/);}
 console.log('PASS four directions, action-specific frames and six downloadable atlases');
 await page.locator('#action').selectOption('Idle');await page.locator('#language').selectOption('en');assert.equal(await page.locator('h1').innerText(),'Plush researchers');await page.locator('#language').selectOption('zh-Hant');
 await page.screenshot({path:'/tmp/arena-sprites-preview.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:'/tmp/arena-sprites-mobile.png',fullPage:true});
 await page.emulateMedia({reducedMotion:'reduce'});await page.reload();await page.waitForFunction(()=>document.querySelector('#status').textContent==='六位角色已就緒');assert.equal(await page.locator('#play').innerText(),'播放');const still=await first.evaluate(c=>c.toDataURL());await page.waitForTimeout(400);assert.equal(await first.evaluate(c=>c.toDataURL()),still);
 assert.deepEqual(errors,[]);assert.deepEqual(api,[]);console.log('PASS language round trip, mobile layout, reduced-motion static default, zero API calls');
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{await browser?.close();server?.kill('SIGTERM');});
