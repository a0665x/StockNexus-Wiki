/* User-level BDD: real HTTP, native pointer/keyboard input, observable outcomes and measured waits. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{spawn,execFileSync}=require('node:child_process');
const {JourneyRecorder,until,delay}=require('./helpers/journey-recorder.cjs');
const {createHash}=require('node:crypto');
const root=path.resolve(__dirname,'..'),only=process.env.BDD_SCENARIO||'all';
const output=path.resolve(process.env.BDD_OUTPUT||'/tmp/stocknexus-bdd-'+new Date().toISOString().replace(/[:.]/g,'-'));
let server,browser,context,page,base=process.env.BDD_BASE_URL;
const live=!!base,stock=process.env.BDD_STOCK||(live?'NASDAQ:TSLA':'NASDAQ:NVDA');
const recorder=new JourneyRecorder(output,{source:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),mode:live?'live-read-only':'isolated-real-http-and-sqlite',model:live?'no-inference':'deterministic external model adapter; real Arena protocol/SSE',viewport:{width:1600,height:1100},deviceScaleFactor:.7,renderer:'Chromium SwiftShader; not hardware FPS or field INP',seed:Number(process.env.BDD_SEED||20261201)});
recorder.report.cleanup='pending';
recorder.report.metadata.workingTree=execFileSync('git',['status','--short'],{cwd:root,encoding:'utf8'}).trim();
recorder.report.metadata.fileHashes=Object.fromEntries(['dist/arena-shell.js','dist/arena-scene.js','dist/arena.css','tests/arena_user_journeys.cjs','tests/helpers/journey-recorder.cjs','tests/arena_journey_bridge.mjs','tests/arena_workbench_server.py',...fs.readdirSync(path.join(__dirname,'journeys')).map(n=>'tests/journeys/'+n)].map(file=>[file,createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex')]));
const court=()=>page.frameLocator('#arenaPanel iframe');
const courtFrame=()=>page.frames().find(f=>f.url().includes('/arena/court'));
const shown=locator=>locator.isVisible().catch(()=>false);
const textIs=async(locator,pattern)=>{const text=await locator.innerText().catch(()=>'');return {ok:pattern.test(text),text};};
const step=options=>recorder.step(options);
async function open(){
 await context?.close();context=await browser.newContext({viewport:{width:1600,height:1100},deviceScaleFactor:.7});page=await context.newPage();page.setDefaultTimeout(12000);page.setDefaultNavigationTimeout(60000);
 await recorder.attach(context,page);
 await context.route('**/api/**',route=>{
  const request=route.request(),url=new URL(request.url());
  const inferenceOrFetch=/^\/api\/(?:wiki\/|chat\/|search(?:$|\/))/.test(url.pathname)&&url.pathname!=='/api/wiki/range-counts';
  const liveArenaWrite=live&&/^\/api\/arena\/(?:start|review|observe|cancel)(?:$|\/)/.test(url.pathname);
  if(request.method()!=='GET'&&(inferenceOrFetch||liveArenaWrite)){(recorder.report.metadata.blockedActions||=[]).push(url.pathname);return route.abort();}
  if(live&&url.pathname==='/api/workspace'&&request.method()==='POST')return route.fulfill({status:200,contentType:'application/json',body:'{}'});
  return route.continue();
 });
 if(process.env.BDD_TRACE==='1')await context.tracing.start({screenshots:true,snapshots:true,sources:true});
 await step({when:'從網址開啟 Arena',then:'股票與來源就緒，3D 場景可見且沒有錯位的備援小角色',budgetMs:15000,timeout:60000,feedbackRequired:false,
  action:()=>page.goto(base+'/arena?instrument='+encodeURIComponent(stock),{waitUntil:'domcontentloaded'}),
  expect:async()=>{const f=court();if(!await shown(f.locator('#instrument')))return false;return {ok:await f.locator('#instrument').inputValue()===stock&&await f.locator('#sourceIndex').getAttribute('aria-busy')==='false'&&await shown(f.locator('.court[data-renderer=webgl]'))&&!await shown(f.locator('.court .seat .figure').first()),stock:await f.locator('#instrument').inputValue(),status:await f.locator('#sceneStatus').innerText()};}});
}
async function navigation(){
 await open();
 for(let round=1;round<=3;round++){
  await step({when:`第 ${round} 次切換至新聞 Graph`,then:'新聞圖可見，股票保留',action:()=>page.locator('#modeNetwork').click(),expect:async()=>({ok:await shown(page.locator('#graph canvas'))&&await page.locator('#ticker').inputValue()===stock,stock:await page.locator('#ticker').inputValue(),visible:await shown(page.locator('#graph canvas'))})});
  await step({when:`第 ${round} 次切換至 Wiki`,then:'Wiki 顯示同一股票與節點總數',action:()=>page.locator('#modeWiki').click(),expect:async()=>({ok:await shown(page.locator('#wikiPanel'))&&await page.evaluate(()=>AtlasWiki.runtime.state().instrument)===stock&&/節點|Nodes/.test(await page.locator('#wikiTotals').innerText()),stock:await page.evaluate(()=>AtlasWiki.runtime.state().instrument),totals:await page.locator('#wikiTotals').innerText()})});
  await step({when:`第 ${round} 次從 Wiki 返回 Arena`,then:'Arena 場景與選股仍可操作，沒有重複角色列',action:()=>page.locator('#modeArena').click(),expect:async()=>({ok:await shown(court().locator('.court[data-renderer=webgl]'))&&await court().locator('#instrument').inputValue()===stock&&!await shown(court().locator('.seat .figure').first()),stock:await court().locator('#instrument').inputValue()})});
 }
 await step({when:'用瀏覽器上一頁回 Wiki，再用下一頁返回 Arena',then:'歷史導覽恢復正確模式與股票，場景沒有重複載入備援角色',budgetMs:5000,action:async()=>{await page.goBack({waitUntil:'domcontentloaded'});assert.ok(await shown(page.locator('#wikiPanel')));await page.goForward({waitUntil:'domcontentloaded'});},expect:async()=>({ok:await shown(court().locator('.court[data-renderer=webgl]'))&&await court().locator('#instrument').inputValue()===stock&&!await shown(court().locator('.seat .figure').first()),url:page.url()})});
}
const helpers={open,court,courtFrame,step,shown,until,delay,getPage:()=>page,live,seed:recorder.report.metadata.seed};
const journeys={navigation:{given:'使用者在同一個股票工作區來回瀏覽，沒有要求抓取新聞或呼叫模型。',run:navigation},...require('./journeys/arena-core.cjs')(helpers),...require('./journeys/arena-interactions.cjs')(helpers),...require('./journeys/arena-hearing.cjs')(helpers)};
(async()=>{try{
 const unknown=only==='all'?[]:only.split(',').filter(id=>!Object.hasOwn(journeys,id));if(unknown.length)throw Error('Unknown BDD_SCENARIO: '+unknown.join(', '));
 if(!base){
  server=spawn('python3',['tests/arena_workbench_server.py','--journey'],{cwd:root,stdio:['ignore','pipe','pipe']});
  const log=fs.createWriteStream(path.join(output,'fixture.log'));server.stderr.pipe(log);
  base=await new Promise((resolve,reject)=>{let out='';server.stdout.on('data',chunk=>{out+=chunk;const m=out.match(/http:\/\/127\.0\.0\.1:\d+/);if(m)resolve(m[0]);});server.on('exit',code=>reject(Error('fixture exited '+code)));setTimeout(()=>reject(Error('Fixture startup timed out')),25000).unref();});
 }
 recorder.report.metadata.base=base;
 recorder.report.metadata.livePersistence=live?'Workspace writes stay inside the browser; read/cache endpoints use actual server responses':'Actual isolated SQLite/workspace persistence';
 browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(const [id,journey] of Object.entries(journeys))if(only==='all'||only.split(',').includes(id)){
  if(live&&journey.fixtureOnly){(recorder.report.metadata.skipped||=[]).push({id,reason:'Requires isolated fixture; production inference and fault injection are prohibited'});continue;}
  await recorder.scenario(id,journey.given,journey.run);
  if(process.env.BDD_TRACE==='1')await context.tracing.stop({path:path.join(output,id+'-trace.zip')});
 }
 if(!recorder.report.scenarios.length)throw Error('No runnable journeys in this mode: '+only);
 if(recorder.report.metadata.blockedActions?.length)throw Error('A journey attempted a prohibited action: '+recorder.report.metadata.blockedActions.join(', '));
 if(recorder.report.scenarios.some(s=>s.status==='fail')||process.env.BDD_STRICT_UX==='1'&&recorder.report.summary.timingWarnings)process.exitCode=1;
}catch(e){recorder.report.fatal=e.message;process.exitCode=1;console.error(e);}
finally{
 try{recorder.report.cleanup='browser';await context?.close();await browser?.close();}
 catch(e){recorder.report.fatal='Browser cleanup failed: '+e.message;process.exitCode=1;}
 finally{
  recorder.report.cleanup='fixture';
  if(server&&server.exitCode===null&&server.signalCode===null)await new Promise(resolve=>{
   const timer=setTimeout(()=>{recorder.report.fatal='Fixture cleanup timed out';process.exitCode=1;server.kill('SIGKILL');},6000);
   server.once('close',()=>{clearTimeout(timer);resolve();});server.kill('SIGTERM');
  });
  recorder.report.cleanup='complete';recorder.write();console.log('BDD_REPORT '+path.join(output,'report.html'));
 }
}})();
