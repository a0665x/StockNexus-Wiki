const {clickBoard,cameraKey,toggleMotion}=require('./helpers/arena-input.cjs');
/* BDD acceptance: real HTTP routes and Chromium/WebGL; model responses are isolated fixtures.
   NODE_PATH=/tmp/arena-browser-tools/node_modules node tests/arena_browser.cjs */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'arena-bdd-'));
const roles=['scout','challenger','planner','lead'];
const seats=Object.fromEntries(['pro','con'].flatMap(side=>roles.map(role=>[side+'-'+role,{avatar:role,name:({'scout':'立論員','challenger':'駁論員','planner':'推論規劃員','lead':'總答辯員'})[role],runtime:'codex',model:'fixture',weight:1}])));
for(let i=1;i<=3;i++)seats['judge-'+i]={avatar:'judge',name:'評審 '+i,runtime:'codex',model:'fixture',weight:1};
const packet={as_of:'2026-11-28',wiki_version:7,graph_snapshot:'fixture-snapshot',sources:[{id:'E1',revision:'article-a',title:'Orders',text:'Orders rose.'},{id:'E2',revision:'article-b',title:'Sales',text:'Sales fell.'},{id:'E3',revision:'article-c',title:'Inventory',text:'Inventory stable.'}],context:[{layer:'News Graph',id:'edge-ab',statement:'shared entity',sources:['E1','E2']},{layer:'L1',id:'opinion-a',statement:'Demand may improve.',sources:['E1']}],wiki_edges:[]};
// Books open the stock library, which is fetched before the user chooses a hearing.
const library=process.env.ARENA_LATENCY_ONLY?{...packet,context:[],sources:Array.from({length:1200},(_,i)=>({
 id:'E'+(i+1),revision:'article-'+i,title:'Source '+i,text:'Actual fixture source '+i
}))}:packet;
let run={id:'fixture-hearing',instrument:'NASDAQ:NVDA',topic:'需求是否改善？',status:'completed',phase:'prepare',packet,seats,turns:[],events:[],verdicts:[]},posts=0;
let child,browser,debugPage;
(async()=>{
 child=spawn(process.env.PYTHON||'python3',['server.py'],{env:{...process.env,PORT:'0',PYTHONUNBUFFERED:'1',NEWS_ATLAS_DB:path.join(tmp,'data','news-atlas.sqlite3'),NEWS_ATLAS_CACHE_ONLY:'1'},stdio:['ignore','pipe','pipe']});
 const base=await new Promise((resolve,reject)=>{let text='';child.stdout.on('data',s=>{text+=s;const m=text.match(/News Atlas: (http:\/\/127\.0\.0\.1:\d+)/);if(m)resolve(m[1]);});child.on('exit',c=>reject(Error('test server exited '+c)));setTimeout(()=>reject(Error('test server startup timeout')),15000).unref();});
 browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=debugPage=await browser.newPage({viewport:{width:1600,height:1100},deviceScaleFactor:process.env.ARENA_CAPTURE_ONLY||process.env.ARENA_EDITION_ONLY?1:.6}),errors=[];page.on('pageerror',e=>errors.push(e.stack));
 await page.route('**/api/**',async route=>{const u=new URL(route.request().url());let data={};if(route.request().method()==='POST')posts++;
  if(u.pathname==='/api/arena/catalog')data={adapters:[{id:'codex',models:['fixture'],available:true,name:'Codex',connection:'fixture'}]};
  if(u.pathname==='/api/context/catalog')data={instruments:[{instrument:'NASDAQ:NVDA'}]};
  if(u.pathname==='/api/arena/packet')data=packet;
  if(u.pathname==='/api/arena/library')data=library;
  if(u.pathname==='/api/arena/runs')data={runs:[run]};if(u.pathname==='/api/arena/run')data=run;
  await route.fulfill({contentType:'application/json',body:JSON.stringify(data)});
 });
 if(process.env.ARENA_EDITION_ONLY)page.on('pageerror',e=>console.error(e.message));
 if(process.env.ARENA_LATENCY_ONLY)await page.addInitScript(()=>{window.__streams=[];window.EventSource=class{constructor(){__streams.push(this);}close(){this.closed=true;}};});
 await page.goto(base+'/arena/court',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ArenaDiagnostics?.().renderer==='webgl',null,{timeout:60000});
 await page.waitForFunction(()=>document.querySelectorAll('.seat').length===11);
 if(process.env.ARENA_EDITION_ONLY){
  const shot=async name=>{if(process.env.ARENA_SCREENSHOTS)await page.screenshot({path:path.join(process.env.ARENA_SCREENSHOTS,name+'.png')});};
  const stage=key=>page.locator('#flowPath [data-step="'+key+'"]');
  const gavelArrow=()=>page.locator('#gavel').evaluate(n=>getComputedStyle(n,'::before').content!=='none');
  const wave=button=>button.evaluate(n=>({name:getComputedStyle(n).animationName,busy:n.getAttribute('aria-busy')}));
  const press=()=>page.evaluate(()=>ArenaDiagnostics().press);
  const dragPress=async(dx,dy,cancel=false)=>{
   const {point}=await press(),c=await page.locator('.court>canvas').first().boundingBox();
   await page.mouse.move(c.x+point.x,c.y+point.y);await page.mouse.down();
   await page.mouse.move(c.x+point.x+dx,c.y+point.y+dy,{steps:6});
   if(cancel)await page.keyboard.press('Escape');
   await page.mouse.up();
  };
  const idle=await press();
  assert.ok(idle.visible&&!idle.ready&&idle.x===0&&idle.feed===0);
  await dragPress(-52,9);
  const moved=await press();assert.ok(moved.x<0);
  await dragPress(42,-8,true);assert.equal((await press()).x,moved.x);
  const ids=['pro-scout','con-scout'];
  delete run.seats['judge-2'];delete run.seats['judge-3'];run.protocol=3;run.phase='opening';run.status='running';run.created='2026-11-28T18:03:00Z';
  run.turns=ids.map((seat,i)=>({seat,status:'done',phase:'opening',task:'speech',claim:{id:'C'+(i+1),statement:i?'庫存仍然持平，尚無法確定需求反轉。':'訂單增加，支持需求回升的說法。',reason:'查閱公司季報。',citations:[{id:i?'E3':'E1',quote:i?'Inventory stable.':'Orders rose.'}]}}));
  await page.locator('#history').selectOption(run.id);
  await page.locator('#flowPath [data-state=active]').waitFor({timeout:8000});
  assert.equal(await stage('opening').getAttribute('data-state'),'active');
  assert.equal(await gavelArrow(),false);
  assert.deepEqual(await wave(stage('opening')),{name:'work-current',busy:'true'});
  await page.emulateMedia({reducedMotion:'reduce'});
  assert.deepEqual(await wave(stage('opening')),{name:'none',busy:'true'});
  await page.emulateMedia({reducedMotion:'no-preference'});
  assert.match(await stage('opening').evaluate(n=>getComputedStyle(n,'::after').animationName),/signal-in/);
  assert.ok(!(await press()).ready);
  assert.equal(await stage('opening').locator('i').evaluate(n=>getComputedStyle(n).animationName),'stage-beat');
  await shot('flow-live');
  await stage('packet').click();assert.ok(await page.locator('#record details[data-key=packet]').evaluate(d=>d.open));
  assert.equal(await page.locator('.stage-echo').count(),2);
  run.phase='closing';
  await page.locator('#flowPath [data-step=closing][data-state=active]').waitFor({timeout:12000});
  assert.equal(await gavelArrow(),false);assert.ok(await page.locator('#gavel').isDisabled());
  run.status='awaiting_review';run.phase='awaiting_review';
  await page.locator('#flowPath [data-state=waiting]').waitFor({timeout:12000});
  assert.match(await page.locator('#history option:checked').textContent(),/等待開始評審/);
  assert.equal(await gavelArrow(),false);
  assert.ok(await page.locator('#gavel').isDisabled());
  assert.ok(await page.locator('#hearingProgress').isHidden());
  assert.match(await page.locator('#progressText').innerText(),/評審尚未開始/);
  assert.ok(await page.locator('#startReview').isEnabled());
  assert.equal((await wave(stage('judge'))).busy,'false');
  await shot('review-ready');
  assert.ok(await stage('report').isDisabled());
  assert.equal(await stage('packet').getAttribute('aria-pressed'),'true');
  await page.locator('#flowFollow').click();
  run.phase='judge';run.status='running';
  await page.locator('#flowPath [data-step=judge][data-state=active]').waitFor({timeout:12000});
  assert.match(await page.locator('#history option:checked').textContent(),/進行中/);
  assert.equal(await gavelArrow(),false);assert.ok(await page.locator('#gavel').isDisabled());
  assert.deepEqual(await wave(page.locator('#startReview')),{name:'work-current',busy:'true'});
  assert.ok(await page.locator('#hearingProgress').isVisible());
  assert.equal(await page.locator('#hearingProgress').getAttribute('max'),'1','This fixture has one seated reviewer');
  await shot('review-running');
  const refs=run.turns.map((x,i)=>({seat:'judge-1',claim:x.claim.id,finding:i?'insufficient':'supported',reason:i?'目前沒有直接的需求預測。':'公司報告確認訂單成長，尚須查核下一季能否延續。',citations:x.claim.citations,scores:{credibility:3,logic:3,rebuttal:2,completeness:2}}));
  run.turns.push({seat:'judge-1',phase:'judge',task:'ballot',status:'done',reviews:refs,edition:{focus:'C1',chart:'findings'}});
  run.status='completed';run.phase='judge';run.ended='2026-11-28T18:20:00Z';
  run.verdicts=refs.map(j=>({claim:j.claim,finding:j.finding,reviews:[j],votes:{[j.finding]:1}}));
  run.decision={winner:'pro',weights:{pro:1,con:0,tie:0,abstain:0},ballots:[{seat:'judge-1',choice:'pro',points:{pro:1.625,con:0}}]};
  await page.locator('#flowPath [data-state=printed]').waitFor({timeout:12000});
  assert.equal(await gavelArrow(),false);
  assert.equal(await page.locator('#startReview').isVisible(),false);
  assert.equal(await page.locator('#flowPath [aria-busy=true]').count(),0);
  await page.waitForFunction(()=>ArenaDiagnostics().press.feed>.9);
  assert.ok(await page.locator('#paperHint').isVisible());
  await page.locator('#paperHint').click();assert.ok(await page.locator('#edition').isVisible());await page.keyboard.press('Escape');
  await dragPress(60,-10);
  assert.ok((await press()).x>moved.x);assert.ok(!await page.locator('#edition').isVisible());
  await page.waitForFunction(()=>ArenaDiagnostics().press.feed>.92);
  const machine=await press();assert.ok(machine.visible&&machine.ready);
  await shot('court-edition');
  const canvas=await page.locator('.court>canvas').first().boundingBox();
  await page.mouse.click(canvas.x+machine.paper.x,canvas.y+machine.paper.y);
  await page.locator('#edition[open]').waitFor({timeout:4500});
  await shot('paper-edition');
  const downloading=page.waitForEvent('download');await page.locator('#saveEdition').click();
  const file=await downloading;assert.match(file.suggestedFilename(),/^Arena-NASDAQ_NVDA-.*zh-Hant\.html$/);
  const filename=path.join(tmp,'saved.html');await file.saveAs(filename);
  const offline=await browser.newPage({offline:true,javaScriptEnabled:false});
  await offline.goto(require('node:url').pathToFileURL(filename).href);
  assert.equal(await offline.locator('script,iframe,link,form').count(),0);
  assert.equal(await offline.locator('.edition-bar').count(),4);
  assert.equal(await offline.locator('.edition-bar').first().evaluate(n=>getComputedStyle(n).display),'grid');
  await offline.locator('details summary').first().click();assert.match(await offline.locator('details').first().innerText(),/Orders rose/);
  await offline.close();
  assert.equal(await page.locator('#paper table tbody tr').count(),1);
  assert.equal(await page.locator('#paper figure').getAttribute('data-chart'),'findings');
  await page.locator('#paper details').first().locator('summary').click();
  assert.match(await page.locator('#paper details').first().innerText(),/Orders rose/);
  await page.keyboard.press('Escape');await stage('report').click();
  await page.evaluate(()=>AtlasI18n.setLanguage('en'));
  assert.match(await page.locator('#editionTitle').innerText(),/Arena Ledger/);
  assert.match(await page.locator('#saveEdition').innerText(),/Save HTML/);
  await page.locator('#closeEdition').click();
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(()=>ArenaDiagnostics().paused&&ArenaDiagnostics().press.feed===1&&!ArenaDiagnostics().scheduled);
  await page.setViewportSize({width:390,height:844});await stage('report').click();
  assert.ok(await page.locator('#edition').evaluate(n=>n.scrollWidth<=n.clientWidth+1));
  assert.ok(await page.locator('#saveEdition').isVisible());
  await shot('mobile-edition');await page.keyboard.press('Escape');
  const reload=async()=>{await page.locator('#history').selectOption('');await page.locator('#history').selectOption(run.id);await page.locator('#hearingFlow').waitFor({timeout:8000});};
  run.status='partial';run.turns.at(-1).status='failed';run.turns.at(-1).reviews=[];run.verdicts.forEach(v=>v.reviews=[]);
  await reload();assert.ok((await press()).visible&&!(await press()).ready);assert.ok(await stage('report').isDisabled());
  assert.ok(!await page.locator('#paperHint').isVisible());
  delete run.decision;delete run.protocol;run.status='completed';run.turns.forEach(x=>delete x.phase);
  run.turns.at(-1).status='done';run.turns.at(-1).reviews=refs;run.verdicts.forEach((v,i)=>v.reviews=[refs[i]]);
  await reload();await stage('report').click();
  assert.match(await page.locator('#paper').innerText(),/No overall vote/);assert.equal(await page.locator('#paper table').count(),0);
  await page.keyboard.press('Escape');
  for(const kind of ['rounds','none']){
   run.turns.at(-1).edition.chart=kind;
   await reload();await stage('report').click();
   assert.equal(await page.locator('#paper .edition-round').count(),kind==='rounds'?4:0);
   assert.equal(await page.locator('#paper figure').count(),kind==='none'?0:1);
   await page.keyboard.press('Escape');
  }
  assert.equal(posts,0);assert.deepEqual(errors,[]);
  console.log('PASS hearing flow, real mesh click, report, reduced motion, mobile, failed reviews and legacy hearing');return;
 }
 if(process.env.ARENA_STOPPED_ONLY){
  run.status='cancelled';run.seats['pro-scout'].name='支持方・立論員';
  run.turns=['pro','con'].flatMap(side=>[
   {seat:side+'-scout',phase:'prepare',status:'done',task:'research',note:'先查核訂單數量。',readIds:['E1'],...(side==='con'&&{caption:{en:'Check orders first.'}})},
   {seat:side+'-planner',phase:'prepare',status:'cancelled',task:'brief',error:'使用者停止本庭'}
  ]);
  await page.locator('#history').selectOption(run.id);
  await page.locator('#reuseRun.next-action').waitFor({timeout:8000});
  assert.ok(await page.locator('#gavel').isDisabled());
  assert.equal(await page.locator('#hearingProgress').evaluate(n=>n.value),2);
  await page.evaluate(()=>AtlasI18n.setLanguage('en'));
  assert.match(await page.locator('#ready').innerText(),/stopped.*Reuse this hearing/);
  assert.match(await page.locator('#roundBoard').innerText(),/Preparation.*Stopped/);
  assert.match(await page.locator('#progressText').innerText(),/2 \/ 4 tasks completed/);
  const bubble=page.locator('[data-speaker=pro-scout]'),detail=page.locator('#speech-pro-scout');
  await bubble.focus();
  assert.doesNotMatch(await bubble.getAttribute('aria-label'),/\p{Script=Han}/u);
  assert.match(await detail.innerText(),/Researcher.*Preparation/);
  assert.doesNotMatch(await detail.innerText(),/先查核/);
  await detail.locator('summary').click({timeout:5000});
  assert.match(await detail.innerText(),/先查核/);
  await page.keyboard.press('Escape');
  await page.locator('[data-speaker=con-scout]').focus();
  assert.match(await page.locator('#speech-con-scout').innerText(),/Check orders first/);
  await page.evaluate(()=>AtlasI18n.setLanguage('zh-Hant'));
  assert.match(await page.locator('#speech-con-scout').innerText(),/先查核/);
  assert.match(await page.locator('#ready').innerText(),/已停止.*沿用本庭配置/);
  await page.locator('#reuseRun').click();
  assert.equal(await page.locator('.speech-cloud').count(),0);
  assert.ok(await page.locator('#gavel').isEnabled());assert.equal(posts,0);assert.deepEqual(errors,[]);
  console.log('PASS stopped hearing, language switch, source disclosure and draft without POST');return;
 }
 if(process.env.ARENA_PANES_ONLY){
  const read=selector=>page.locator(selector).boundingBox();
  const dragPane=async(edge,pane,dx,dy)=>{
   const bar=page.locator('#split'+edge);
   await bar.hover({timeout:5000});
   assert.equal(await bar.evaluate(el=>getComputedStyle(el).cursor),dx?'col-resize':'row-resize');
   const h=await bar.boundingBox(),before=await read(pane);
   const x=h.x+h.width/2,y=h.y+h.height/2;
   await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+dx,y+dy,{steps:4});await page.mouse.up();
   const now=await read(pane);
   assert.ok(Math.abs((dy?now.height-before.height:now.width-before.width)-Math.abs(dx||dy))<=2,
    edge+' resizes '+JSON.stringify({before,now}));
  };
  await dragPane('Left','#library',55,0);
  await dragPane('Right','#inspector',-35,0);
  await dragPane('Bottom','#hearings',0,-60);
  await dragPane('Setup','#librarySetup',0,42);
  assert.equal(await page.locator('#splitPalette').isVisible(),false);
  await page.locator('#sourceIndex[aria-busy=false]').waitFor();
  await dragPane('Sources','#sourceOverview',0,45);
  await page.locator('#observerTab').click();
  const logHeight=(await read('#observerMessages')).height;
  await page.locator('#observerQuestion').fill('Keep this draft');
  await dragPane('Chat','#observerQuestion',0,-70);
  assert.equal((await read('#observerMessages')).height,logHeight-70);
  assert.equal(await page.locator('#observerQuestion').inputValue(),'Keep this draft');
  const inputHeight=(await read('#observerQuestion')).height;
  await page.locator('#sourceTab').click();await page.locator('#observerTab').click();
  assert.equal((await read('#observerQuestion')).height,inputHeight);
  const width=(await read('#library')).width;
  await page.reload();await page.waitForFunction(()=>window.ArenaDiagnostics?.().renderer==='webgl');
  assert.equal((await read('#library')).width,width);
  await page.locator('#observerTab').click();
  assert.equal((await read('#observerQuestion')).height,inputHeight);
  await page.locator('#splitChat').press('ArrowDown');
  assert.equal((await read('#observerQuestion')).height,inputHeight-16);
  await page.locator('#splitChat').dblclick();
  assert.equal((await read('#observerQuestion')).height,inputHeight-70);
  await page.locator('#sourceTab').click();
  await page.locator('#splitLeft').press('Home');
  assert.ok((await read('#library')).width<width);
  await page.evaluate(()=>AtlasI18n.setLanguage('en'));
  run.status='running';run.phase='opening';
  run.turns=[{seat:'pro-scout',phase:'opening',status:'done',claim:{id:'C1',statement:'Opening argument about the market',reason:'Because the order book grew',citations:[]}}];
  await page.locator('#history').selectOption(run.id);
  const bubble=page.locator('[data-speaker=pro-scout]');
  await bubble.hover({timeout:8000});assert.match(await page.locator('.speech-detail:visible').innerText(),/order book/);
  await page.mouse.move(10,10);await page.locator('.speech-detail').waitFor({state:'hidden'});
  assert.match(await page.locator('#roundBoard').innerText(),/1 \/ 4/);
  run.phase='rebuttal';run.turns.push({seat:'con-scout',phase:'rebuttal',status:'done',note:'New counterpoint'});
  await page.waitForFunction(()=>document.querySelector('#roundBoard').textContent.includes('2 / 4'),null,{timeout:10000});
  await page.locator('[data-speaker=con-scout]').focus();
  assert.match(await page.locator('.speech-detail:visible').innerText(),/counterpoint/);
  await page.keyboard.press('Escape');assert.equal(await page.locator('.speech-detail:visible').count(),0);
  assert.deepEqual(errors,[]);assert.equal(posts,0);
  await page.setViewportSize({width:390,height:844});
  await page.locator('#showInspector').click();await page.locator('#observerTab').click();
  await dragPane('Chat','#observerQuestion',0,-45);
  assert.ok((await read('#observerSend')).y<844);
  console.log('PASS pane dividers, mobile chat, opening → rebuttal, hover, focus and dismissal');
  return;
 }
 if(process.env.ARENA_GUIDE_ONLY){
  const cue=name=>page.locator('.court[data-cue="'+name+'"]').waitFor({timeout:10000});
  const arrow=id=>page.locator('#'+id).evaluate(b=>getComputedStyle(b,'::before').content!=='none');
  const gavel=page.locator('#gavel');
  await cue('both');assert.ok(await arrow('proTarget')&&await arrow('conTarget'));
  assert.ok(await gavel.isDisabled());
  for(const side of ['pro','con']){
   await page.locator('#palette [data-avatar=scout]').dragTo(page.locator('#'+side+'Target'));
   await page.locator('#binding [type=submit]').click();
   await cue(side==='pro'?'con':'gavel');
   if(side==='pro'){
    const divider=page.locator('#splitPalette');
    await divider.waitFor();const height=await page.locator('#palette').evaluate(n=>n.offsetHeight);
    await divider.press('ArrowUp');
    assert.equal(await page.locator('#palette').evaluate(n=>n.offsetHeight),height-16);
    await divider.press('Home');
   }
   assert.equal(await arrow('proTarget'),false);assert.equal(await arrow('conTarget'),side==='pro');
  }
  assert.ok(await arrow('gavel'));
  const box=await gavel.boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2;
  await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+13,y);await page.mouse.up();
  assert.equal(await page.evaluate(()=>ArenaDiagnostics().gavel.strikes),0);
  const starts=[];
  await page.route('**/api/arena/start',async r=>{
   starts.push(r.request().postDataJSON());
   await r.fulfill({json:{id:run.id}});
  });
  await page.mouse.dblclick(x,y);
  await page.waitForFunction(()=>ArenaDiagnostics().gavel.strikes===1);
  await page.locator('#reuseRun').waitFor();
  await page.waitForFunction(()=>{const g=ArenaDiagnostics().gavel;return g.visible&&Math.abs(g.angle+.23)<.001;},null,{timeout:3500});
  assert.equal(starts.length,1);assert.equal(starts[0].protocol,3);
  assert.deepEqual(Object.keys(starts[0].seats).sort(),['con-scout','pro-scout']);
  assert.equal(await page.evaluate(()=>ArenaDiagnostics().gavel.strikes),1);
  assert.deepEqual(errors,[]);assert.equal(posts,0);
  console.log('PASS in-scene arrows, native two-side drag, mouse movement guard, single strike and request');
  return;
 }
 if(process.env.ARENA_CAPTURE_ONLY){
  await page.locator('#history').selectOption(run.id);await page.waitForFunction(()=>ArenaDiagnostics().actors.filter(a=>a.model).length===11);
  await toggleMotion(page);await page.waitForFunction(()=>ArenaDiagnostics().paused&&!ArenaDiagnostics().scheduled);
  await page.evaluate(()=>document.fonts.ready);const dir=process.env.ARENA_SCREENSHOTS||tmp;fs.mkdirSync(dir,{recursive:true});
  await page.screenshot({path:path.join(dir,'desktop.png'),fullPage:true});await page.locator('.court').screenshot({path:path.join(dir,'scene.png')});
  await cameraKey(page,'b');await page.waitForFunction(()=>!ArenaDiagnostics().scheduled);await page.locator('.court').screenshot({path:path.join(dir,'board.png')});
  await page.locator('#reuseRun').click();await clickBoard(page);await page.locator('#topic').fill('NVDA 的成長論點，哪些證據支持？\n哪些資料仍然不足？');await page.locator('.court').screenshot({path:path.join(dir,'board-edit.png')});await page.locator('#finishTopic').click();await page.locator('#history').selectOption(run.id);
  await cameraKey(page,'Home');await page.setViewportSize({width:390,height:844});await page.waitForFunction(()=>document.querySelector('.court').dataset.compact==='true'&&!ArenaDiagnostics().scheduled);
  await page.screenshot({path:path.join(dir,'mobile.png'),fullPage:true});await page.locator('.court').screenshot({path:path.join(dir,'mobile-scene.png')});await page.locator('#toggleSeats').click();await page.locator('#newsBook').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(dir,'mobile-controls.png')});
  const preview=await browser.newPage({viewport:{width:1100,height:950}});await preview.emulateMedia({reducedMotion:'reduce'});await preview.goto(base+'/arena/characters');await preview.waitForFunction(()=>window.ArenaCharacterDiagnostics?.().actors.length===6&&!ArenaCharacterDiagnostics().scheduled);await preview.evaluate(()=>document.fonts.ready);await preview.screenshot({path:path.join(dir,'characters.png'),fullPage:true});await preview.setViewportSize({width:390,height:844});await preview.screenshot({path:path.join(dir,'characters-mobile.png'),fullPage:true});await preview.close();assert.deepEqual(errors,[]);console.log('CAPTURED',dir);return;
 }
 if(process.env.ARENA_REVISION_ONLY){await require('./arena_revision.cjs')(page,run);assert.deepEqual(errors,[]);assert.equal(posts,0);return;}
 if(process.env.ARENA_LATENCY_ONLY){await require('./arena_latency.cjs')(page,run);assert.deepEqual(errors,[]);assert.equal(posts,0);return;}
 await require('./arena_atelier.cjs')(page,run);
 if(!process.env.ARENA_ATELIER_ONLY)await require('./arena_characters.cjs')(browser,base);
 assert.deepEqual(errors,[]);assert.equal(posts,0,'no model requests from spatial actions');console.log('PASS zero browser errors / model requests');
})().catch(async e=>{console.error(e);if(debugPage){console.error(JSON.stringify(await debugPage.evaluate(()=>ArenaDiagnostics()).catch(()=>null)));await debugPage.screenshot({path:'/tmp/arena-d-series-failure.png'}).catch(()=>{});}process.exitCode=1;}).finally(async()=>{if(browser)await browser.close();if(child)child.kill('SIGTERM');setTimeout(()=>process.exit(process.exitCode||0),1000).unref();});
