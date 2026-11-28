/* BDD: choosing concept assets never changes the running Arena or starts a model. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const {spawn}=require('node:child_process');let server,browser;
(async()=>{
 server=spawn('python3',['tests/arena_workbench_server.py'],{stdio:['ignore','pipe','pipe']});
 const base=await new Promise((resolve,reject)=>{let out='';server.stdout.on('data',s=>{out+=s;const m=out.match(/http:\/\/127.0.0.1:\d+/);if(m)resolve(m[0]);});server.stderr.on('data',s=>{if(String(s).includes('Traceback'))console.error(String(s));});server.on('exit',c=>reject(Error('fixture exited '+c)));setTimeout(()=>reject(Error('fixture timeout')),20000).unref();});
 browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1500,height:1100}}),errors=[],writes=[],api=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.method()!=='GET')writes.push(r.url());if(r.url().includes('/api/'))api.push(r.url());});
 await page.goto(base+'/arena/assets');await page.locator('#workspace').waitFor();
 await page.waitForFunction(()=>[...document.querySelectorAll('.crop img')].every(i=>i.complete&&i.naturalWidth>1000));
 assert.equal(await page.locator('#assetList button').count(),12);assert.equal(await page.locator('.candidate').count(),6);assert.equal(await page.locator('input:checked').count(),0);
 const catalog=await (await page.request.get(base+'/arena/assets/catalog.json')).json();assert.equal(catalog.groups.reduce((n,g)=>n+g.parts.length,0),41);
 for(const s of catalog.styles){const r=await page.request.get(base+'/arena/assets/'+s.image);assert.equal(r.status(),200);assert.match(r.headers()['content-type'],/image\/png/);}
 console.log('PASS 12 asset groups, 6 actual image sheets and 41 inventory parts; nothing preselected');
 await page.locator('#asset-02').click();await page.locator('#choice-B').check();await page.locator('#asset-03').click();await page.locator('#choice-C').check();
 await page.locator('#asset-10').click();await page.locator('#choice-E').check();await page.locator('#notes').fill('B02 樹冠減少星光；保留中文來源。');
 await page.locator('#asset-01').click();await page.locator('#choice-A').focus();await page.keyboard.press('ArrowRight');assert.equal(await page.locator('#choice-B').isChecked(),true);
 assert.match(await page.locator('#selectionText').inputValue(),/B02/);assert.match(await page.locator('#selectionText').inputValue(),/C03/);assert.match(await page.locator('#selectionText').inputValue(),/E10/);
 await page.locator('#wholeStyle').selectOption('D');await page.locator('#applyWhole').click();assert.match(await page.locator('#progress').innerText(),/12 \/ 12/);
 await page.locator('#undo').click();assert.match(await page.locator('#progress').innerText(),/4 \/ 12/);await page.locator('#clearOne').click();assert.match(await page.locator('#progress').innerText(),/3 \/ 12/);await page.locator('#undo').click();
 await page.reload();await page.locator('#workspace').waitFor();assert.match(await page.locator('#progress').innerText(),/4 \/ 12/);assert.equal(await page.locator('#notes').inputValue(),'B02 樹冠減少星光；保留中文來源。');
 console.log('PASS individual mixing, native keyboard selection, whole-style undo, clearing and reload persistence');
 await page.locator('#language').selectOption('en');assert.equal(await page.locator('html').getAttribute('lang'),'en');assert.equal(await page.locator('h1').innerText(),'Galaxy forum asset selection');assert.match(await page.locator('#selectionText').inputValue(),/B02 Knowledge-tree desk/);assert.match(await page.locator('#notes').inputValue(),/保留中文來源/);
 const downloaded=page.waitForEvent('download');await page.locator('#download').click();const file=await downloaded,data=JSON.parse(fs.readFileSync(await file.path(),'utf8'));
 assert.equal(data.stage,'concept_selection');assert.equal(data.selected.filter(x=>x.concept_id).length,4);assert.equal(data.selected.find(x=>x.group==='02').concept_id,'B02');assert.equal(data.selected.find(x=>x.group==='04').concept_id,null);assert.equal(data.notes,'B02 樹冠減少星光；保留中文來源。');
 await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('denied');}}}));await page.locator('#copy').click();assert.match(await page.locator('#actionStatus').innerText(),/manually/);assert.equal(await page.locator('#selectionText').evaluate(n=>n.selectionEnd-n.selectionStart),(await page.locator('#selectionText').inputValue()).length);
 console.log('PASS shared language, unchanged user notes, honest partial JSON export and manual-copy fallback');
 await page.locator('#language').selectOption('zh-Hant');await page.locator('#asset-02').click();await page.screenshot({path:'/tmp/arena-assets-desktop.png',fullPage:false});
 await page.setViewportSize({width:390,height:844});await page.locator('#assetPicker').selectOption('10');assert.match(await page.locator('#assetTitle').innerText(),/角色本體/);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);for(const label of await page.locator('.candidate label').all()){const b=await label.boundingBox();assert.ok(b.width>=44&&b.height>=44);}
 await page.screenshot({path:'/tmp/arena-assets-mobile.png',fullPage:false});
 assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);assert.deepEqual(api,[]);console.log('PASS mobile layout, readable image crops, zero browser errors, API reads or writes');
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{await browser?.close();server?.kill('SIGTERM');});
