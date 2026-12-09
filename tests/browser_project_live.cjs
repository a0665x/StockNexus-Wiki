// Opt-in acceptance against the user's local service and real signed-in model.
// Mutations use visible browser controls; API reads only observe the resulting state.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
if(process.env.ATLAS_LIVE_ACCEPTANCE!=='1')throw Error('Set ATLAS_LIVE_ACCEPTANCE=1 only with authorization for real uploads and model usage.');
const phase=process.argv[2]||'inspect',base=process.env.LIVE_PROJECT_URL||'http://127.0.0.1:8765',out=process.env.LIVE_PROJECT_OUTPUT||'/tmp/stocknexus-project-live-20261205';
const source=process.env.LIVE_PROJECT_FILES;
if(['prepare','sample-prepare','manage'].includes(phase)&&!source)throw Error('Set LIVE_PROJECT_FILES to the authorized seven-PDF acceptance dataset on this machine.');
fs.mkdirSync(out,{recursive:true});
const statePath=path.join(out,'state.json'),saved=fs.existsSync(statePath)?JSON.parse(fs.readFileSync(statePath)):{};
const reportPath=path.join(out,'report.json'),report=fs.existsSync(reportPath)?JSON.parse(fs.readFileSync(reportPath)):{boundary:'Real local HTTP, SQLite, Chromium, original user PDFs and signed-in Codex model; no mocked inference',steps:[]};
let context,page;
const save=()=>{fs.writeFileSync(statePath,JSON.stringify(saved,null,2));fs.writeFileSync(reportPath,JSON.stringify(report,null,2));};
async function read(route){const r=await page.request.get(base+route);assert.equal(r.status(),200,route);return r.json();}
async function snapshot(name,extra={}){
 const view=await page.evaluate(()=>Object.fromEntries(['activeProject','projectStatus','projectError','updateScope','projectModelStatus','workerStatus','projectProgressLabel','projectResearchStatus','projectSelection','graphCount'].map(id=>[id,document.getElementById(id)?.textContent])));
 await page.screenshot({path:path.join(out,name+'.png'),fullPage:true});
 report.steps.push({name,at:new Date().toISOString(),view,...extra});save();console.log(JSON.stringify({name,...extra,view}));
}
async function pick(button,files){const chooser=page.waitForEvent('filechooser');await page.locator(button).click();await(await chooser).setFiles(files);}
async function waitFor(fn,timeout=60000){await page.waitForFunction(fn,null,{timeout});}
async function start(){
 context=await chromium.launchPersistentContext(path.join(out,'profile'),{executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',headless:true,viewport:{width:1440,height:1000},acceptDownloads:true,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']});
 await context.addInitScript(()=>{
  window.__projectRuntimes=new Map();window.__liveActions=[];
  document.addEventListener('click',e=>{const n=e.target.closest('button,summary,a,input[type=radio],input[type=checkbox]');if(n)window.__liveActions.push({id:n.id||null,label:(n.innerText||n.getAttribute('aria-label')||n.name||'').slice(0,150),trusted:e.isTrusted});},true);
  for(const key of ['ForceGraph3D','AtlasChatPanel']){let value;Object.defineProperty(window,key,{configurable:true,get:()=>value,set(v){
   if(key==='ForceGraph3D'&&typeof v==='function')value=(...a)=>{const mount=v(...a);return(...b)=>{window.__projectGraph=mount(...b);return __projectGraph;};};
   else if(key==='AtlasChatPanel'&&v?.mount){const original=v.mount;v.mount=function(o){if(o.project)__projectRuntimes.set(o.project,o.runtime);return original(o);};value=v;}else value=v;
  }});}
 });
 page=await context.newPage();page.setDefaultTimeout(20000);
 if(process.env.LIVE_PROJECT_SOURCE==='1'){
  report.checkoutAssets=[];
  for(const name of ['projects.js','projects.css','projects.html'])await page.route(new RegExp('/'+(name==='projects.html'?'projects':name.replace('.','\\.'))+'(?:\\?|$)'),route=>{
   report.checkoutAssets.push({name,sha256:require('node:crypto').createHash('sha256').update(fs.readFileSync(path.resolve('dist',name))).digest('hex')});return route.fulfill({path:path.resolve('dist',name),contentType:name.endsWith('.js')?'application/javascript':name.endsWith('.css')?'text/css':'text/html'});
  });
  report.frontend='current checkout assets against real existing local APIs';
 }else{report.frontend='served production assets';delete report.checkoutAssets;}
 const errors=[];page.on('pageerror',e=>errors.push(e.message));report.lastErrors=errors;
 await page.goto(base+'/?'+(saved.project?'project='+saved.project:'')+'#documents',{waitUntil:'domcontentloaded'});
 await waitFor(()=>!!window.AtlasProjects&&document.querySelectorAll('#projectModel option').length>1);
 if(saved.project)await waitFor(()=>document.querySelector('#projectPicker').value!==''&&!document.querySelector('#projectFileSection').hidden);
 if(process.env.LIVE_PROJECT_SOURCE==='1')assert.equal(new Set(report.checkoutAssets.map(a=>a.name)).size,3,'all preview assets must actually load from the checkout');
}
async function openWiki(){
 await page.locator('#modeWiki').click();await page.locator('#wikiDocuments').waitFor({state:'visible'});
 await page.locator('#wikiDocuments').selectOption('PROJECT:'+saved.project);
 await waitFor(()=>!document.querySelector('#documentsPanel').hidden&&document.querySelector('#updateButton').textContent.includes('L1'));
}
(async()=>{try{
 await start();
 if(phase==='sample-prepare'){
  assert.ok(!saved.project,'Reuse the saved sample project rather than recreating it.');
  const file=fs.readdirSync(source).find(n=>n.startsWith('sec.gov_')&&n.endsWith('.pdf'));assert.ok(file);
  await page.locator('#projectPicker').selectOption('__new__');if(await page.locator('#uploadAlternative').getAttribute('open')===null)await page.locator('#uploadAlternative summary').click();await page.locator('#useHostFolder').uncheck();await pick('#chooseProjectFiles',path.join(source,file));await waitFor(()=>document.querySelectorAll('#newFileList li').length===1);
  await page.locator('#projectName').fill('SEC 文件 · Wiki 與 Chat 實測');await page.locator('#createProjectButton').click();await waitFor(()=>document.querySelectorAll('#projectFiles .project-file').length===1&&!document.querySelector('#updateButton').disabled,120000);
  saved.project=await page.locator('#projectPicker').inputValue();saved.model=await page.locator('#projectModel').inputValue();save();
  await snapshot('01-real-sec-original-uploaded');await page.locator('#updateButton').click();await waitFor(()=>!document.querySelector('#cancelUpdate').hidden);await snapshot('02-real-sec-graph-submitted');
 }else if(phase==='prepare'){
  assert.ok(!saved.project,'Project already created; use later phases to avoid duplicate uploads.');
  const before=await read('/api/projects/catalog');saved.originalProjects=before.projects.map(p=>p.id);
  await page.locator('#projectPicker').selectOption('__new__');if(await page.locator('#uploadAlternative').getAttribute('open')===null)await page.locator('#uploadAlternative summary').click();await page.locator('#useHostFolder').uncheck();assert.equal(await page.locator('#projectName').inputValue(),'');
  await pick('#chooseUploadFolder',source);await waitFor(()=>document.querySelectorAll('#newFileList li').length===7);
  assert.equal(await page.locator('#projectName').inputValue(),'files');assert.ok(await page.locator('#createProjectButton').isEnabled());
  await page.locator('#projectName').fill('Stock update deck · 實測 2026-12-05');
  await page.locator('#refreshProjectModels').click();await waitFor(()=>!document.querySelector('#refreshProjectModels').disabled&&!!document.querySelector('#projectModel').value);
  await page.locator('#projectProcessingSettings').click();await page.locator('#projectWorkers').selectOption('7');
  await page.locator('#crossDocument').uncheck();await page.locator('#crossDocument').check();
  await page.locator('#candidateLimit').fill('1');await page.locator('#edgeType').selectOption('structure');await page.locator('#edgeType').selectOption('all');
  assert.equal(await page.locator('#newsDays').count(),0);await page.locator('#closeProjectSettings').click();
  await snapshot('01-folder-staged-models-ready',{files:7,model:await page.locator('#projectModel').inputValue()});
  await page.locator('#createProjectButton').click();await waitFor(()=>document.querySelectorAll('#projectFiles .project-file').length===7&&document.querySelector('#updateButton').disabled===false,120000);
  saved.project=await page.locator('#projectPicker').inputValue();save();
  const p=await read('/api/projects/status?project='+saved.project);assert.equal(p.files.length,7);assert.ok(!p.semantic_job);
  saved.fileHashes=p.files.map(f=>({path:f.path,hash:f.hash,size:f.size}));saved.model=await page.locator('#projectModel').inputValue();save();
  await snapshot('02-seven-originals-uploaded-without-inference');
  await openWiki();assert.ok(await page.locator('#updateButton').isDisabled());await snapshot('03-wiki-explains-document-prerequisite');
  await page.locator('#modeDocuments').click();await waitFor(()=>document.querySelector('#updateButton').textContent.includes('文件圖'));
  await page.locator('#updateButton').click();await waitFor(()=>!document.querySelector('#cancelUpdate').hidden||/失敗/.test(document.querySelector('#projectStatus').textContent));
  await snapshot('04-document-generation-submitted');
 }else if(phase==='manage'){
  const p=await read('/api/projects/status?project='+saved.project);
  if(['running','queued'].includes(p.semantic_job?.status)){await page.locator('#cancelUpdate').click();await waitFor(()=>document.querySelector('#cancelUpdate').hidden,60000);await snapshot('05-stopped-before-file-management');}
  const file=fs.readdirSync(source).find(n=>n.endsWith('.pdf'));
  await pick('#addProjectFiles',path.join(source,file));await waitFor(()=>document.querySelectorAll('#uploadQueue li').length===1);
  await page.locator('#uploadQueue button').click();assert.equal(await page.locator('#uploadQueue li').count(),0);
  const card=page.locator('#projectFiles .project-file').first(),original=await card.locator('a').getAttribute('href');
  page.once('dialog',d=>d.dismiss());await card.locator('.project-file-remove').click();assert.equal(await page.locator('#projectFiles .project-file').count(),7);
  page.once('dialog',d=>d.accept());await card.locator('.project-file-remove').click();await waitFor(()=>document.querySelectorAll('#projectFiles .project-file').length===6);
  assert.equal((await page.request.get(new URL(original,base).href)).status(),200,'removal preserves historical original');
  await pick('#addProjectFolder',source);await waitFor(()=>document.querySelectorAll('#uploadQueue li').length===7);
  await page.locator('#sendProjectUploads').click();await waitFor(()=>document.querySelectorAll('#projectFiles .project-file').length===7&&document.querySelector('#sendProjectUploads').hidden,120000);
  const after=await read('/api/projects/status?project='+saved.project);
  assert.deepEqual(after.files.map(f=>({path:f.path,hash:f.hash,size:f.size})).sort((a,b)=>a.path.localeCompare(b.path)),saved.fileHashes.toSorted((a,b)=>a.path.localeCompare(b.path)));
  await snapshot('05-file-management-and-original-retention');
  await page.locator('#updateButton').click();await waitFor(()=>!document.querySelector('#cancelUpdate').hidden);
  await page.locator('#cancelUpdate').click();await waitFor(()=>document.querySelector('#cancelUpdate').hidden,60000);await snapshot('06-stopped-work-is-retryable');
  await page.locator('#updateButton').click();await waitFor(()=>!document.querySelector('#cancelUpdate').hidden);await snapshot('07-resumed-real-documents');
 }else if(phase==='inspect'){
  const p=await read('/api/projects/status?project='+saved.project);const j=p.semantic_job;
  await snapshot('status-'+Date.now(),{project:saved.project,semantic:j?{status:j.status,stage:j.stage,done:j.done,total:j.total,error:j.error,relation_done:j.relation_done,relation_total:j.relation_total,documents:j.documents}:null,published:p.semantic_published,wiki:p.job,wikiPublished:p.published,research:p.research_job});
 }else if(phase==='cancel-resume'||phase==='stop'||phase==='resume'){
  if(phase!=='resume'){
  await page.locator('#cancelUpdate').click();await waitFor(()=>document.querySelector('#cancelUpdate').hidden,60000);await snapshot('05-stopped-document-job');
  }
  if(phase!=='stop'){
  await page.locator('#updateButton').click();await waitFor(()=>!document.querySelector('#cancelUpdate').hidden);await snapshot('06-resumed-document-job');
  }
 }else if(phase==='wiki'){
  const p=await read('/api/projects/status?project='+saved.project);assert.ok(p.semantic_published,'Document graph must be complete');
  await openWiki();await page.locator('#saveSources').click();await page.locator('#updateButton').click();await waitFor(()=>!document.querySelector('#cancelUpdate').hidden);await snapshot('10-wiki-l1-submitted');
 }else if(['review','published-review','chat-draft','layout'].includes(phase)){
  const published=['review','published-review'].includes(phase),graph=await read('/api/projects/semantic?project='+saved.project+(!published?'&draft=1':''));assert.ok(graph.nodes.length>1);if(published)assert.ok(!graph.draft);
  const nodeById=new Map(graph.nodes.map(n=>[n.id,n]));
  for(const e of graph.edges.filter(e=>e.origin==='llm'))for(const c of e.citations){assert.ok(nodeById.get(c.node)?.text.includes(c.quote),'published relation quotes must occur in original text');}
  await page.locator('#projectProcessingSettings').click();await page.locator('#edgeType').selectOption('semantic');await page.locator('#closeProjectSettings').click();await snapshot('08-semantic-relations-filter');
  await page.locator('#projectProcessingSettings').click();await page.locator('#edgeType').selectOption('structure');await page.locator('#closeProjectSettings').click();
  await page.locator('#graphSearch').fill('SpaceX-Third-Quarter-2026');await page.locator('#graphSearch').fill('');
  await page.locator('#projectProcessingSettings').click();await page.locator('#edgeType').selectOption('all');await page.locator('#closeProjectSettings').click();await page.locator('#graphReset').click();
  await waitFor(()=>window.__projectGraph?.graphData().nodes.some(n=>n.kind==='document'&&Number.isFinite(n.x)));
  const canvas=page.locator('#projectGraph canvas');await canvas.scrollIntoViewIfNeeded();
  let chosen=null;
  for(let attempt=0;attempt<5&&!chosen;attempt++){
   const points=await page.evaluate(()=>{const g=__projectGraph,b=document.querySelector('#projectGraph canvas').getBoundingClientRect();return g.graphData().nodes.filter(n=>n.kind==='document').map(n=>({id:n.id,title:n.title,file:n.file,...g.graph2ScreenCoords(n.x,n.y,n.z)})).filter(n=>n.x>15&&n.y>15&&n.x<b.width-15&&n.y<b.height-15).map(n=>({...n,x:n.x+b.x,y:n.y+b.y})).sort((a,b)=>Number(b.title.startsWith('sec.gov'))-Number(a.title.startsWith('sec.gov')));});
   for(const p of points){await page.mouse.click(p.x,p.y);const s=await page.evaluate(id=>__projectRuntimes.get(id)?.state(),saved.project);if(s?.selected_node?.id===p.id){chosen=p;break;}}
   if(!chosen)await page.waitForTimeout(500);
  }
  assert.ok(chosen,'real pointer click must select a document galaxy');saved.selectedFile=chosen.file;save();
  const expected=graph.nodes.filter(n=>n.file===chosen.file).map(n=>n.id).sort();const scope=await page.evaluate(id=>__projectRuntimes.get(id).state(),saved.project);assert.deepEqual([...scope.scope_ids].sort(),expected);
  const original=page.locator('#projectReaders a').filter({hasText:'開啟原件'}).first();await original.waitFor();const href=await original.getAttribute('href');
  const popup=page.waitForEvent('popup');await original.click();const pdf=await popup;await pdf.waitForLoadState('domcontentloaded').catch(()=>{});assert.ok(pdf.url().includes('/api/projects/original'));await pdf.close();
  assert.equal((await page.request.get(new URL(href,base).href)).headers()['content-type'],'application/pdf');
  const layout=await page.evaluate(()=>{const g=__projectGraph,ns=g.graphData().nodes;return {bounds:Object.fromEntries(['x','y','z'].map(k=>[k,[Math.min(...ns.map(n=>n[k])),Math.max(...ns.map(n=>n[k]))]])),camera:g.cameraPosition(),roots:ns.filter(n=>n.kind==='document').map(n=>({title:n.title,x:n.x,y:n.y,z:n.z,...{screen:g.graph2ScreenCoords(n.x,n.y,n.z)}}))};});
  await snapshot('09-document-galaxy-and-original',{file:chosen.file,nodes:graph.nodes.length,relations:graph.edges.filter(e=>e.origin==='llm').length,layout});
  if(base==='http://127.0.0.1:8765'&&['review','chat-draft'].includes(phase)){
  await page.locator('#project'+saved.project+'chatTab').click();await page.locator('#projectReaders .chat-compose textarea').fill('請先使用工具讀取我在文件圖點選的這份文件，僅依所選內容用繁體中文列出三個重點，引用原文片段並附原件連結。請先說出文件名稱；無法讀到的內容明確說明。');
  await page.locator('#project'+saved.project+'chatModel').selectOption(saved.model);await page.locator('#projectReaders .chat-send').click();
  await waitFor(()=>document.querySelector('#projectReaders .chat-compose')?.getAttribute('aria-busy')==='false',600000);
  const answer=await page.locator('#projectReaders .chat-message.assistant').allTextContents();
  fs.writeFileSync(path.join(out,'document-chat.json'),JSON.stringify({selected:chosen,scope_ids:expected,answer},null,2));
  assert.ok(answer.join('').length>50,'actual model must return a substantive answer');assert.equal(await page.locator('#projectReaders .chat-send-error').count(),0);
  await snapshot('09-real-document-galaxy-chat',{file:chosen.file,nodes:graph.nodes.length,relations:graph.edges.filter(e=>e.origin==='llm').length});
  await page.locator('#projectReaders .chat-history-toggle').click();await page.locator('#projectReaders .chat-history-open').first().click();
  await page.locator('#projectReaders .chat-history-toggle').click();
  await page.locator('#projectReaders .chat-toolbar button').filter({hasText:'新對話'}).click();
  await page.locator('#projectReaders .chat-compose textarea').fill('請先使用工具讀取這份文件，整理全部觀點和引用。');await page.locator('#projectReaders .chat-send').click();
  await page.locator('#projectReaders .chat-toolbar button').filter({hasText:'停止'}).click();await waitFor(()=>document.querySelector('#projectReaders .chat-compose')?.getAttribute('aria-busy')==='false',60000);
  await snapshot('09-chat-history-new-and-stop');
  }
  await page.setViewportSize({width:420,height:900});await waitFor(()=>document.documentElement.scrollWidth<=innerWidth+1);await snapshot('09-mobile-layout');
 }else if(phase==='wiki-review'){
  await openWiki();const graph=await read('/api/projects/graph?project='+saved.project);assert.ok(graph.nodes.length>0);assert.ok(graph.nodes.some(n=>n.citations?.length));
  const cited=graph.nodes.find(n=>['Claim','Event','Thesis'].includes(n.kind)&&n.citations?.length);assert.ok(cited,'L1 must contain a cited interpretation, not merely source nodes');
  await page.locator('.project-node-list summary').click();await page.locator('#projectNodes button').filter({hasText:cited.title}).first().click();await page.locator('#projectReaders blockquote').first().waitFor();
  await snapshot('12-l1-published-with-source-citations',{nodes:graph.nodes.length,edges:graph.edges.length});
  await page.locator('#wikiProjectLayer').selectOption('l2');await page.locator('#researchRuns button').filter({hasText:'根據這份 Tesla 股東投票文件'}).first().click();await waitFor(()=>document.querySelector('#projectResearchResult h3')?.textContent.startsWith('根據這份 Tesla 股東投票文件'));
  const result=await page.locator('#projectResearchResult').innerText();assert.ok(result.length>100);fs.writeFileSync(path.join(out,'l2-research.txt'),result);
  await page.locator('#projectResearchResult .project-research-gaps summary').click();assert.ok((await page.locator('#projectResearchResult .project-research-gaps').innerText()).includes('投票方式'));
  await page.locator('#projectResearchResult details:not(.project-research-gaps) summary').first().click();
  await snapshot('13-l2-saved-research-restored');
 }else if(phase==='research-stop'){
  await openWiki();await page.locator('#wikiProjectLayer').selectOption('l2');
  await page.locator('#projectResearchQuestion').fill('根據這份 Tesla 股東投票文件，董事會推薦哪些提案與董事候選人？股東能如何投票，以及自願零售投票計畫有什麼限制？分清楚董事會立場與文件明文規則，列出原文引用與尚未提供的資訊。請逐條核對支持與反證。');
  await page.locator('#askProject').click();await waitFor(()=>!document.querySelector('#cancelResearch').hidden);
  const submitted=(await read('/api/projects/status?project='+saved.project)).research_job;assert.ok(submitted);
  await page.waitForFunction(async ident=>(await(await fetch('/api/projects/status?project='+ident)).json()).research_job?.status==='running',saved.project,{timeout:60000});await page.waitForTimeout(1000);
  await page.locator('#cancelResearch').click();await waitFor(()=>document.querySelector('#cancelResearch').hidden);
  await page.waitForTimeout(2000);
  const job=await read('/api/projects/research?project='+saved.project+'&kind=job&id='+submitted.id);assert.equal(job.status,'cancelled');assert.match(await page.locator('#projectResearchStatus').innerText(),/研究已停止/);
  await page.locator('#researchRuns button').filter({hasText:'根據這份 Tesla 股東投票文件'}).first().click();await waitFor(()=>document.querySelector('#projectResearchResult h3')?.textContent.startsWith('根據這份 Tesla 股東投票文件'));await snapshot('14-stop-research-preserves-saved-result');
 }else if(phase==='research'){
  await openWiki();await page.locator('#wikiProjectLayer').selectOption('l2');
  await page.locator('#researchScope').selectOption('window');await page.locator('#researchBackground').check();await page.locator('#researchDays').fill('30');await page.locator('#researchScope').selectOption('project');
  await page.locator('#projectResearchQuestion').fill('根據這份 Tesla 股東投票文件，董事會推薦哪些提案與董事候選人？股東能如何投票，以及自願零售投票計畫有什麼限制？分清楚董事會立場與文件明文規則，列出原文引用與尚未提供的資訊。');
  await page.locator('#askProject').click();await waitFor(()=>!document.querySelector('#cancelResearch').hidden);await snapshot('11-l2-research-submitted');
 }else throw Error('Unknown phase '+phase);
 report.steps.push({name:phase+'-controls',actions:await page.evaluate(()=>window.__liveActions)});
 assert.deepEqual(report.lastErrors,[],'Browser runtime errors');save();
}catch(e){report.steps.push({name:phase,status:'failed',error:e.message,at:new Date().toISOString()});save();if(page)await page.screenshot({path:path.join(out,'failure-'+phase+'.png'),fullPage:true}).catch(()=>{});throw e;
}finally{await context?.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
