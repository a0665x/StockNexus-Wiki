const {clickBoard,cameraKey,toggleMotion}=require('./helpers/arena-input.cjs');
/* Read-only production acceptance. Requires ARENA_RUN_ID for an already completed hearing. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{let browser;try{
 browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1600,height:1100}}),errors=[],modelWrites=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.method()==='POST'&&/\/api\/(arena\/(start|observe|review)|wiki\/(start|configure))/.test(r.url()))modelWrites.push(r.url());});
 const base=process.env.ARENA_BASE_URL||'http://127.0.0.1:8765',run=process.env.ARENA_RUN_ID;
 assert.ok(run,'Set ARENA_RUN_ID to an existing completed hearing; this test never starts inference.');
 const recorded=await (await page.request.get(base+'/api/arena/run?id='+encodeURIComponent(run))).json();
 assert.equal(recorded.status,'completed');const stock=recorded.instrument,turns=recorded.turns.length;
 const catalog=await (await page.request.get(base+'/api/arena/catalog')).json();
 await page.route('**/api/**',route=>/\/api\/(arena\/(start|observe|review)|wiki\/(start|configure)|search)(?:[?]|$)/.test(route.request().url())?route.abort():route.continue());
 const library=await (await page.request.get(base+'/api/arena/library?instrument='+encodeURIComponent(stock))).json();
 assert.equal(library.instrument,stock);console.log('LIBRARY',JSON.stringify({version:library.wiki_version,news:{shown:library.library.news.nodes.length,total:library.library.news.total,edges:library.library.news.links.length},wiki:{shown:library.library.wiki.nodes.length,total:library.library.wiki.total,edges:library.library.wiki.links.length}}));
 await page.goto(base+'/arena?instrument='+encodeURIComponent(stock),{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('#arenaPanel iframe')?.contentWindow?.ArenaDiagnostics,null,{timeout:60000});
 let court=page.frames().find(f=>f.url().includes('/arena/court'));
 await court.waitForFunction(()=>document.querySelector('#sourceIndex').getAttribute('aria-busy')==='false',null,{timeout:90000});
 await page.waitForFunction(stock=>AtlasRuntime.state().search.ticker===stock.split(':')[1]&&AtlasRuntime.state().counts.loaded>0&&AtlasWiki.runtime.state().instrument===stock&&AtlasWiki.runtime.state().counts.loaded>0,stock,{timeout:90000});
 await court.waitForFunction(()=>document.querySelector('#syncStatus').textContent.includes('已同步'),null,{timeout:90000});
 console.log('SYNC',JSON.stringify(await page.evaluate(()=>({news:AtlasRuntime.state().counts,wiki:AtlasWiki.runtime.state().counts,version:AtlasWiki.runtime.state().version}))));
 for(const book of ['news','wiki']){
  await court.locator('#'+book+'Book').click();assert.equal(await court.locator('#graphNodes button').count(),Math.min(60,library.library[book].nodes.length));
  const first=library.library[book].nodes[0];await court.locator('#graphNodes button').first().click();
  await court.waitForFunction(()=>document.querySelector('#constellation').getAttribute('aria-busy')==='false',null,{timeout:60000});
  assert.ok((await court.locator('#nodeDetail').innerText()).includes(first.label));await court.locator('#closeGalaxy').click();
 }
 const layouts=await court.evaluate(()=>({...ArenaGraphLayout.stats}));assert.ok(layouts.workerJobs>=2);console.log('LAYOUT',JSON.stringify(layouts));
 await court.waitForFunction(()=>ArenaDiagnostics().renderer==='webgl',null,{timeout:60000});await require('./arena_camera.cjs')(page,court);
 await page.locator('#language').selectOption('en');await court.waitForFunction(()=>document.documentElement.lang==='en');assert.equal(await court.locator('.court-head h1').innerText(),'Information Debate Arena');
 const untranslated=await court.evaluate(()=>{const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),out=[];while(walk.nextNode()){const n=walk.currentNode,p=n.parentElement;if(p&&!p.closest('.raw,[data-own-i18n],script,style,textarea')&&p.getClientRects().length&&/[\u3400-\u9fff]/.test(n.textContent))out.push(n.textContent);}return out;});
 fs.writeFileSync('/tmp/arena-v2-untranslated.json',JSON.stringify(untranslated,null,2));assert.deepEqual(untranslated,[]);console.log('PASS English interface preserves raw evidence');
 await court.locator('#openConnections').click();console.log('AUTH',await court.locator('#runtimeCards').innerText());await court.locator('#closeConnections').click();
 await page.locator('#language').selectOption('zh-Hant');await court.waitForFunction(()=>document.documentElement.lang==='zh-Hant');
 await court.evaluate(()=>document.fonts.ready);await page.screenshot({path:'/tmp/arena-v2-real-library.png'});
 await court.locator('#history').selectOption(run);await court.waitForFunction(()=>document.querySelector('#record').textContent.includes('已結束'));
 await page.waitForURL(u=>u.searchParams.get('run')===run,{timeout:30000});assert.equal(new URL(page.url()).searchParams.get('run'),run);assert.equal(await court.locator('.seat .occupant').count(),Object.keys(recorded.seats).length);
 assert.ok((await court.locator('#record').innerText()).includes(turns+' 回合完成'));await court.locator('#newsBook').click();assert.match(await court.locator('#galaxyScope').innerText(),/標的資料庫/);await court.locator('#bookScope').selectOption('hearing');assert.match(await court.locator('#galaxyScope').innerText(),/本庭封存/);await court.locator('#closeGalaxy').click();
 await court.locator('.court').scrollIntoViewIfNeeded();await court.waitForFunction(n=>ArenaDiagnostics().renderer==='webgl'&&ArenaDiagnostics().actors.filter(a=>a.model).length===n,Object.keys(recorded.seats).length,{timeout:60000});
 const modelState=await court.evaluate(()=>ArenaDiagnostics());assert.equal(modelState.scene,'deep-sky-atelier');assert.equal(modelState.floor,'continuous-glass');assert.equal(modelState.sceneLines,0);assert.ok(modelState.actors.filter(a=>a.model).every(a=>a.model.representation==='directional-slices'));assert.ok(modelState.triangles<80000);assert.equal(new Set(modelState.actors.filter(a=>a.model).map(a=>a.model.form)).size,6);console.log('MODELS',JSON.stringify({scene:modelState.scene,actors:modelState.actors.filter(a=>a.model).length,triangles:modelState.triangles,drawCalls:modelState.drawCalls}));
 assert.equal(await court.locator('#roundSummary details').count(),4);assert.ok(await court.locator('#hearingStatus').isVisible());
 if(recorded.phase==='judge'){const total=Object.keys(recorded.seats).filter(k=>k.startsWith('judge-')).length;assert.equal(await court.locator('#hearingProgress').evaluate(n=>n.max),total);}
 await court.locator('#openEvents').click();assert.equal(await court.locator('#eventsWindow').isVisible(),true);assert.equal(await court.locator('#sourcePane #eventLog').count(),0);await court.locator('#closeEvents').click();
 const wasPaused=modelState.paused;if(!wasPaused)await toggleMotion(page,court);
 await court.waitForFunction(()=>ArenaDiagnostics().paused&&!ArenaDiagnostics().scheduled&&ArenaDiagnostics().resolutionScale===1);
 const ids=modelState.actors.filter(a=>a.model).map(a=>a.model.id);
 for(let i=0;i<3;i++){
  await page.locator('#modeNetwork').click();await page.locator('#modeArena').click();
  const visible=await court.evaluate(()=>({ids:ArenaDiagnostics().actors.filter(a=>a.model).map(a=>a.model.id),renderer:ArenaDiagnostics().renderer,figures:[...document.querySelectorAll('.court .seat .figure')].filter(n=>n.checkVisibility({visibilityProperty:true})).length}));
  assert.deepEqual(visible.ids,ids);assert.equal(visible.renderer,'webgl');assert.equal(visible.figures,0);
 }
 const canvas=court.locator('.court > canvas');await canvas.focus();for(let i=0;i<12;i++)await canvas.press('ArrowUp');
 await court.waitForFunction(()=>!ArenaDiagnostics().scheduled);await court.locator('.court').screenshot({path:'/tmp/arena-cosmos-overhead.png'});
 await canvas.press('Home');await court.waitForFunction(()=>!ArenaDiagnostics().scheduled);
 console.log('PASS repeated News/Arena switching retains actors without thumbnail rows; paused scene restores baseline resolution');
 await court.locator('.court').screenshot({path:'/tmp/arena-cosmos-live.png'});
 if(!wasPaused)await toggleMotion(page,court);
 await page.screenshot({path:'/tmp/arena-v2-real-discussion.png'});
 await court.locator('#reuseRun').click();await court.waitForFunction(()=>document.querySelector('#reuseRun').hidden);assert.equal(await court.locator('.seat .occupant').count(),Object.keys(recorded.seats).length);
 await court.locator('#toggleSeats').click();await court.locator('[data-seat=pro-planner] strong').click();
 const codex=catalog.adapters.find(a=>a.id==='codex'),ollama=catalog.adapters.find(a=>a.id==='ollama');
 await court.locator('#runtime').selectOption('codex');assert.deepEqual(await court.locator('#model option').evaluateAll(ns=>ns.map(n=>n.value)),codex.models);assert.ok(codex.models.length>1);
 await court.locator('#model').selectOption(codex.models.at(-1));await court.locator('#binding [type=submit]').click();
 await court.locator('#saved .avatar-card').first().click();assert.equal(await court.locator('#model').inputValue(),codex.models.at(-1));
 await court.locator('#runtime').selectOption('ollama');assert.deepEqual(await court.locator('#model option').evaluateAll(ns=>ns.map(n=>n.value)),ollama.models);assert.ok(ollama.models.length>1);
 await court.locator('#model').selectOption(ollama.models.at(-1));await court.locator('#binding [type=submit]').click();
 console.log('PASS real full model catalogs in editor',JSON.stringify({codex:codex.models.length,ollama:ollama.models.length}));
 await court.locator('#history').selectOption(run);
 // Selecting a history option starts an asynchronous read. Reload the accepted run URL,
 // rather than cancelling that read while the browser still points at the cloned draft.
 await page.waitForURL(u=>u.searchParams.get('run')===run,{timeout:30000});
 await court.waitForFunction(turns=>document.querySelector('#record').textContent.includes(turns+' 回合完成'),turns,{timeout:30000});
 console.log('RELOAD_URL',page.url());
 await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(turns=>document.querySelector('#arenaPanel iframe')?.contentWindow?.document.querySelector('#record')?.textContent.includes(turns+' 回合完成'),turns,{timeout:90000});
 assert.deepEqual(errors,[]);assert.deepEqual(modelWrites,[]);console.log('PASS production source content, background datasets, languages, model help, completed real discussion and deep-link reload; no new model calls');
}finally{await browser?.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
