/* The evidence writer must preserve real delayed and failing visible outcomes. */
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {chromium}=require('playwright'),{JourneyRecorder}=require('./helpers/journey-recorder.cjs');
test('browser evidence records a delayed visible response and keeps a failed expectation with screenshots',async()=>{
 const directory=fs.mkdtempSync(path.join(os.tmpdir(),'bdd-recorder-'));
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
  const context=await browser.newContext(),page=await context.newPage(),recorder=new JourneyRecorder(directory,{fixture:true});await recorder.attach(context,page);
  await page.goto('data:text/html,'+encodeURIComponent('<div id="controls"><button>Load</button></div><button id="hide">Hide status</button><p id="notice" role="status">Idle</p><script>document.querySelector("#controls button").onclick=e=>{e.target.disabled=true;notice.textContent="Waiting";setTimeout(()=>notice.textContent="Complete",180)};hide.onclick=()=>notice.hidden=true</script>'));
  await recorder.scenario('delayed','A user-visible response arrives after an async wait.',()=>recorder.step({when:'Click Load',then:'Complete is visible',action:()=>page.getByRole('button',{name:'Load',exact:true}).click(),expect:async()=>({ok:await page.locator('#notice').innerText()==='Complete',text:await page.locator('#notice').innerText()}),budgetMs:50}));
  assert.equal(recorder.report.steps[0].status,'pass');assert.ok(recorder.report.steps[0].elapsedMs>=150);assert.ok(recorder.report.steps[0].timingWarnings.length);assert.ok(recorder.report.steps[0].events.some(e=>e.kind==='input'&&e.type==='click'));
  assert.ok(recorder.report.steps[0].events.some(e=>e.attribute==='disabled'&&e.target==='button'&&e.scope==='#controls'&&e.value===''));
  recorder.report.cleanup='pending';recorder.write();assert.equal(recorder.report.status,'running');
  recorder.report.cleanup='complete';recorder.write();assert.equal(recorder.report.status,'pass');
  await recorder.scenario('failure','The expected state never appears.',()=>recorder.step({when:'Hide the status',then:'An absent result should be reported honestly',action:()=>page.locator('#hide').click(),expect:async()=>({ok:false,text:await page.locator('#notice').innerText()}),timeout:250}));
  const report=JSON.parse(fs.readFileSync(path.join(directory,'report.json')));assert.equal(report.status,'fail');assert.equal(report.summary.failed,1);assert.equal(report.steps[1].actual.text,'Complete');assert.equal(report.steps[1].changes.workbench.notice.before.text,'Complete');assert.equal(report.steps[1].changes.workbench.notice.after,null);assert.ok(fs.statSync(path.join(directory,report.steps[1].afterImage)).size>0);assert.match(fs.readFileSync(path.join(directory,'report.html'),'utf8'),/An absent result/);
 }finally{await browser.close();fs.rmSync(directory,{recursive:true,force:true});}
});
