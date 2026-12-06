/* Project data and display remain scoped to one stable identity across the shared shell. */
(() => {
 if(window.AtlasProjects)return;
 const root=document.getElementById('projectWorkbench'),$=id=>root.querySelector('#'+id),make=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
 let selected='',state=null,catalog={projects:[],news_sources:[]},surface='documents',visible=true,ticket=0,graphRequest=0,runRequest=0,entry='open',folder=null,folderPage=null,createToken=null;
 let renderer=null,nodes=new Map(),edges=new Map(),rendered=new Map(),generation=null,cursor=0,graphDraft=false,selectedNode=null,selectedEdge=null,polling=false,wikiStamp='',researchJob=null,researchRun=null,revision=0,researchRevision=0;
 const sourceNode=n=>surface!=='documents'||!(['news','news_source'].includes(n.kind)||(n.provider&&n.provider!=='document'));
 const relationName=type=>({contains:t('包含','Contains'),related:t('主題相關','Related topic'),supports:t('支持','Supports'),contradicts:t('矛盾','Contradicts'),explains:t('說明','Explains'),qualifies:t('條件／限制','Qualifies'),compares:t('比較','Compares'),same_entity:t('相同實體','Same entity'),temporal:t('新聞發布時間接近','Publication proximity'),derived_from:t('依據觀點','Derived from')})[type]||type;
 const sourceDrafts=new Map();
 let uploadDraft=[],creating=false,readingFiles=false,selectionError='',workerPreference='auto',modelsLoading=false,modelError='';
 const uploadQueues=new Map(),uploading=new Set();
 const readers=new Map(),colors=['#79b4ed','#e6b16b','#b3a3e9','#83cbb7','#df8ea3','#a4c875','#90cbd5'];
 const t=(zh,en)=>window.AtlasI18n?.language()==='en'?en:zh;
 const docBusy=()=>['queued','running'].includes(state?.semantic_job?.status),wikiBusy=()=>['queued','running'].includes(state?.job?.status);
 const err=e=>{$('projectError').textContent=e.message||String(e);};
 async function api(path,body){const r=await fetch('/api/projects/'+path,body===undefined?undefined:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const value=await r.json();if(!r.ok)throw Error(value.error||r.status);return value;}
 function localize(){root.querySelectorAll('[data-zh]').forEach(e=>e.textContent=t(e.dataset.zh,e.dataset.en));render();}
 function processingError(value){return /Semantic (edge quotes|citation validation)/.test(value||'')?t('關聯引用未通過原文核對。已完成內容保留，可重試未完成文件。','A relation citation did not match the source. Completed work is retained; retry unfinished files.'):value;}
 function statusName(value){return ({queued:t('排隊','Queued'),reading:t('整理原文','Reading source'),processing:t('語意整理','Semantic processing'),completed:t('完成','Complete'),failed:t('失敗，可重試','Failed; retry available'),cancelled:t('已停止','Stopped'),interrupted:t('已中斷，可續作','Interrupted; resume available')})[value]||value;}
 function metadata(){return {id:selected,name:state?.name,surface};}
 function treeKey(n){return (n.file?'file:'+n.file:null)||n.sources?.[0]||n.provider||n.file||'wiki';}
 function color(key){return state?.colors?.[key]||colors[[...String(key)].reduce((v,c)=>v+c.charCodeAt(0),0)%colors.length];}
 function scopeSelected(){return [...$('newsSources').querySelectorAll('input:checked')].map(n=>n.value);}
 function sourceChoices(chosen=sourceDrafts.get(selected)||state?.news_sources||[]){
  $('newsSources').replaceChildren();for(const s of catalog.news_sources){const label=make('label'),box=make('input');box.type='checkbox';box.value=s.instrument;box.checked=chosen.includes(s.instrument);box.onchange=()=>{sourceDrafts.set(selected,scopeSelected());render();};label.append(box,document.createTextNode(s.instrument+' · '+s.articles));$('newsSources').append(label);}
  for(const ident of chosen.filter(id=>!catalog.news_sources.some(s=>s.instrument===id))){const label=make('label'),box=make('input');box.type='checkbox';box.value=ident;box.checked=true;box.onchange=()=>{sourceDrafts.set(selected,scopeSelected());render();};label.append(box,document.createTextNode(ident+' · '+t('目前無法使用','Unavailable')));$('newsSources').append(label);}
  if(!catalog.news_sources.length&&!chosen.length)$('newsSources').append(make('p',t('目前沒有新聞資料庫。','No news databases available.')));
 }
 function entryMode(){entry=$('createNew').checked?'create':'open';$('openProjectFields').hidden=entry!=='open';$('createProject').hidden=entry!=='create';$('saveSources').hidden=entry==='create';$('projectSettings').hidden=surface!=='wiki'||entry==='create'||!state;uploadView();$('projectStart').hidden=false;$('wikiResearch').hidden=surface!=='wiki'||entry==='create'||!state;$('projectFileSection').hidden=entry==='create'||!state;
  $('settingsProjectName').textContent=entry==='create'?$('projectName').value.trim():state?.name||'';render();}
 function fileList(){
  if(!state)return;const present=new Set();
  for(const file of state.files){present.add(file.path);let card=[...$('projectFiles').children].find(e=>e.dataset.path===file.path);
   if(!card){card=make('div');card.className='project-file';card.dataset.path=file.path;const hue=make('input'),link=make('a'),status=make('small'),progress=make('progress');hue.type='color';hue.setAttribute('aria-label',file.path+' '+t('樹的顏色','tree color'));hue.onchange=async()=>{const id=selected,version=ticket;try{const next={...(state.colors||{}),['file:'+(state.semantic_job?.documents?.[file.path]?.duplicate_of||file.path)]:hue.value};await api('configure',{project:id,colors:next});if(version===ticket){state.colors=next;draw();}}catch(e){err(e);}};card.append(hue,link,status,progress);$('projectFiles').append(card);}
   const [hue,link,label,progress]=card.children;if(document.activeElement!==hue)hue.value=color('file:'+(state.semantic_job?.documents?.[file.path]?.duplicate_of||file.path));link.textContent=file.path;link.href='/api/projects/original?'+new URLSearchParams({project:selected,hash:file.hash||'',name:file.path});link.target='_blank';link.rel='noopener';
   const work=state.semantic_job?.documents?.[file.path];const modelCall=state.worker_activity?.calls?.find(c=>c.id===work?.call_id);const known=work&&work.hash===file.hash;
   label.textContent=file.error||(!file.supported?t('格式不支援','Unsupported format'):known?(work.duplicate_of?t('相同內容：','Same content: ')+work.duplicate_of:(modelCall?.state==='queued'?t('等待模型名額','Waiting for model slot'):statusName(work.status))+(work.total?' · '+work.done+'/'+work.total:'')+(work.error?'\n'+processingError(work.error):'')):t('待處理','Pending'));
   label.className=work?.status==='failed'?'failed':'';let retry=card.querySelector('button');if(!retry){retry=make('button');retry.type='button';retry.onclick=()=>$('updateProject').requestSubmit();card.append(retry);}retry.textContent=t('續作未完成文件','Resume unfinished files');retry.hidden=surface!=='documents'||!known||!['failed','interrupted','cancelled'].includes(work.status);retry.disabled=docBusy()||wikiBusy()||!$('projectModel').value;progress.hidden=!known||!['processing','reading'].includes(work.status);if(work?.total){progress.max=work.total;progress.value=work.done;}else progress.removeAttribute('value');
   let remove=card.querySelector('.project-file-remove');if(!remove){remove=make('button');remove.type='button';remove.className='project-file-remove';remove.onclick=async()=>{const id=selected,version=ticket;if(!window.confirm(t('從此專案移除 '+file.path+'？原始電腦檔案與歷史引用會保留。','Remove '+file.path+' from this project? The file on your device and historical citations remain.')))return;remove.disabled=true;try{const next=await api('remove',{project:id,path:file.path});if(version===ticket){state=next;render();}}catch(error){if(version===ticket)err(error);}finally{if(version===ticket)remove.disabled=false;}};card.append(remove);}
   remove.textContent=t('從專案移除','Remove from project');remove.hidden=state.mode!=='upload'||surface!=='documents';remove.disabled=uploading.has(selected)||docBusy()||wikiBusy()||!!state.research_job;
  }
  for(const child of [...$('projectFiles').children])if(!present.has(child.dataset.path))child.remove();
  const newsBox=$('projectNewsTrees');newsBox.hidden=surface!=='wiki';const stamp=JSON.stringify([state.news_sources,state.colors]);if(newsBox.dataset.stamp!==stamp){newsBox.dataset.stamp=stamp;newsBox.replaceChildren();for(const source of state.news_sources){const label=make('label',source),input=make('input');input.type='color';input.value=color(source);input.setAttribute('aria-label',source+' '+t('樹的顏色','tree color'));input.onchange=async()=>{await action('configure',{colors:{...state.colors,[source]:input.value}});draw();};label.prepend(input);newsBox.append(label);}}

 }
 function workerChoices(max){
  const select=$('projectWorkers');if(select.options.length!==max+1){select.replaceChildren(new Option(t('自動：依待處理文件數','Auto: pending files'),'auto'));for(let i=1;i<=max;i++)select.add(new Option(String(i),String(i)));}
  select.options[0].text=t('自動：依待處理文件數','Auto: pending files');select.value=[...select.options].some(o=>o.value===workerPreference)?workerPreference:'auto';
 }
 function render(){
  uploadView();selectionLabel();const draft=entry==='create'||!state,emptyWiki=state?.published&&state.wiki_opinion_count===0;
  $('documentProcessingSettings').hidden=surface!=='documents';$('projectRelationTitle').textContent=surface==='documents'?t('關聯與處理設定','Relations and processing'):t('圖譜顯示設定','Graph display settings');$('projectProcessingSettings').textContent=surface==='documents'?t('處理設定','Processing settings'):t('圖譜顯示','Graph display');
  $('graphSource').hidden=surface==='documents';if(surface==='documents')$('graphSource').value='all';$('wikiResearch').hidden=surface!=='wiki'||draft;$('projectStart').hidden=false;
  $('projectModel').disabled=modelsLoading||$('projectModel').options.length<=1;$('refreshProjectModels').disabled=modelsLoading;
  $('projectModelStatus').hidden=!modelsLoading&&!!$('projectModel').value;$('projectModelStatus').textContent=modelsLoading?t('正在讀取模型…','Loading models…'):$('projectModel').options.length>1?t('選擇模型後才能開始整理。','Select a model to start processing.'):t('模型服務尚未連線；仍可建立專案與上傳文件。','Model service is not connected. You can still create projects and upload files.');
  $('projectModelHelp').hidden=modelsLoading||$('projectModel').options.length>1;$('projectModelError').textContent=modelError;
  $('projectProcessingNote').hidden=false;$('projectProcessingNote').textContent=t('可先選擇處理設定；建立並上傳後，再開始整理文件圖。','Choose processing settings now; build the document graph after creating and uploading.');if(!draft)$('projectProcessingNote').textContent=surface==='documents'?t('整理原文與關聯，建立文件圖。完成後可到 LLM Wiki 整理觀點。','Organize original text and relations into a document graph, then use LLM Wiki to synthesize viewpoints.'):t('L1 整理來源觀點與引用；L2 根據你的問題進一步研究。','L1 organizes source viewpoints and citations; L2 researches your question.');
  if(draft){
   $('projectSettings').hidden=true;$('projectFileSection').hidden=true;$('projectResearchResult').hidden=true;
   $('updateScope').textContent='';$('updateButton').textContent=t('開始處理文件圖','Build document graph');$('updateButton').hidden=false;$('updateButton').disabled=true;
   for(const id of ['cancelUpdate','askProject','cancelResearch','projectProgress'])$(id).hidden=true;
   for(const id of ['projectProgressLabel','workerStatus','sourceGaps'])$(id).textContent='';
   workerChoices(uploadDraft.filter(uploadable).length);if(!state)$('projectEmpty').textContent=t('尚無文件圖譜。','No document graph yet.');return;
  }
  $('projectEmpty').textContent=surface==='documents'?t('尚無文件圖譜。','No document graph yet.'):!state.semantic_published?t('請先在客製化文件完成文件圖，再開始整理 L1。','First complete the document graph, then start L1 here.'):$('wikiProjectLayer').value==='l2'?t('輸入研究問題並開始 L2，或開啟已保存的研究。','Enter a research question and start L2, or open saved research.'):t('文件圖已完成，L1 尚未建立。','Document graph ready; L1 has not been built.');
  const busy=surface==='documents'?docBusy():wikiBusy(),job=surface==='documents'?state.semantic_job:state.job;
  $('projectGraphState').hidden=surface!=='documents'||!state.semantic_published||!['queued','running','failed','interrupted','cancelled'].includes(state.semantic_job?.status);
  $('activeProject').textContent=state.name;$('projectSurfaceName').textContent=surface==='documents'?t('文件語意圖','Document graph'):'LLM Wiki';$('settingsProjectName').textContent=entry==='create'?$('projectName').value.trim():state.name;
  $('projectSettings').hidden=surface!=='wiki'||entry==='create';$('projectFileSection').hidden=entry==='create';
  $('sourceFolder').textContent=state.source||t('從裝置上傳的文件','Files uploaded from your device');$('settingsFields').disabled=docBusy()||wikiBusy()||!!state.research_job;$('saveSources').hidden=entry==='create';
  $('updateButton').textContent=surface==='documents'?t('開始處理文件圖','Build document graph'):emptyWiki?t('重新整理 L1','Retry L1'):t('開始整理 L1','Build L1');
  $('updateButton').disabled=entry==='create'||uploading.has(selected)||docBusy()||wikiBusy()||!!state.research_job||!$('projectModel').value||(surface==='wiki'?!state.semantic_published:!state.files.some(f=>f.supported)&&!state.semantic_published||['waiting','syncing','unavailable'].includes(state.scan_status));
  $('cancelUpdate').hidden=!busy;$('wikiResearch').hidden=surface!=='wiki'||entry==='create';const l2=surface==='wiki'&&$('wikiProjectLayer').value==='l2';$('projectStart').hidden=false;$('projectResearchResult').hidden=!l2;$('updateButton').hidden=l2;$('askProject').hidden=!l2;$('cancelResearch').hidden=!l2||!researchJob;
  const p=state.pending;$('updateScope').textContent=state.name+' · '+t('新增 ','Added ')+p.added+' · '+t('修改 ','Changed ')+p.modified+' · '+t('待移除 ','Removed ')+p.removed;
  if(surface==='documents'&&state.semantic_published&&(state.semantic_published.settings?.cross_document!==$('crossDocument').checked||Number(state.semantic_published.settings?.candidate_limit)!==Number($('candidateLimit').value)))$('updateScope').textContent+=' · '+t('關聯設定待套用','Relation settings pending');
  if(surface==='wiki')$('updateScope').textContent=state.name+' · '+(!state.semantic_published?t('尚無完成的文件圖；請先處理來源。','No completed document graph; prepare the sources first.'):!state.published?t('文件圖可用：請開始整理 L1。','Document graph ready: build L1 next.'):state.wiki_stale?t('L1 已過期：請先更新 L1，才能開始新 L2。','L1 is outdated: update L1 before starting a new L2.'):t('L1 與完成的文件圖一致。','L1 matches the completed document graph.'));
  const sourceChanged=JSON.stringify(scopeSelected().sort())!==JSON.stringify([...state.news_sources].sort());
  if(surface==='wiki'&&emptyWiki)$('updateScope').textContent=t('上次未產生可引用的觀點；請重新整理 L1，再開始 L2。','No cited viewpoints were produced. Retry L1 before starting L2.');
  if(surface==='wiki'&&sourceChanged)$('updateScope').textContent+=' · '+t('開始整理 L1 時套用所選新聞','Selected news will be applied when L1 starts');
  if(busy&&state.pending_next)$('updateScope').textContent+=' · '+t('下次待處理 ','Next batch ')+(state.pending_next.total+(surface==='wiki'?state.pending_next.news:0));
  let message=state.scan_status==='unavailable'?t('來源資料夾暫時失聯；保留已保存內容。','Source folder unavailable; saved data is retained.'):state.scan_status==='syncing'?t('等待檔案寫入穩定。','Waiting for file writes to settle.'):surface==='documents'?(graphDraft?t('顯示尚未完成的建構圖。','Showing incomplete construction graph.'):state.semantic_published?t('顯示已完成文件圖。','Showing completed document graph.'):t('尚無完成的文件圖。','No completed document graph yet.')):(state.published?t('顯示上次完成的 Wiki。','Showing the last completed Wiki.'):t('文件圖完成後即可整理 L1。','L1 can be built after the document graph is complete.'));
  if(busy)message=job?.status==='queued'?t('工作已排隊，等待處理名額；可切換畫面。','Queued for a processing slot; you can switch views.'):t('正在處理，可切換畫面；建構中圖層尚未發布。','Processing continues across views; the draft is not yet published.');
  if(job&&['failed','interrupted','cancelled'].includes(job.status))message+=' '+statusName(job.status)+(job.error?' · '+processingError(job.error):'');
  if(graphDraft&&!busy)message+=' '+t('目前為未完成的建構圖。','The displayed construction graph is incomplete.');$('projectStatus').textContent=message;
  $('projectProgress').classList.toggle('pending',!busy);$('projectProgress').hidden=!busy;const relation=job?.stage==='relations',done=relation?job.relation_done:job?.done||0,total=relation?job.relation_total:job?.total||0;
  $('projectProgressLabel').textContent=busy?(relation?t('核對語意關聯','Verifying semantic links'):surface==='documents'?t('文件完成','Documents complete'):t('L1 證據整理','L1 evidence'))+' '+done+' / '+total:'';
  if(total){$('projectProgress').max=total;$('projectProgress').value=done;}else $('projectProgress').removeAttribute('value');
  if(!busy&&surface==='documents'&&p.total){$('projectProgress').hidden=false;$('projectProgress').max=Math.max(p.total,state.files.filter(f=>f.supported).length+p.removed);$('projectProgress').value=p.total;$('projectProgressLabel').textContent=t('待處理文件變動：','Pending file changes: ')+p.total;}
  const docs=Object.values(state.semantic_job?.documents||{}),running=docs.filter(d=>['reading','processing'].includes(d.status)).length,queued=docs.filter(d=>d.status==='queued').length;
  $('workerStatus').textContent=surface==='documents'&&state.semantic_job?t('設定 workers：','Requested workers: ')+state.semantic_job.workers+' · '+t('執行模型：','Active model calls: ')+(state.worker_activity?.calls?.filter(c=>c.state==='running').length||0)+' · '+t('處理文件：','Assigned files: ')+running+' · '+t('排隊：','Queued: ')+queued+(state.semantic_job.candidates_truncated?' · '+t('候選達上限，未宣稱完整關聯','Candidate budget reached; not exhaustive'):''):'';
  $('sourceGaps').textContent=surface==='wiki'&&state.source_gaps?.length?t('新聞來源暫時無法使用：','News source unavailable: ')+state.source_gaps.join(', '):'';
  workerChoices(Math.max(0,state.semantic_published?.model!==$('projectModel').value?state.files.filter(f=>f.supported).length:state.pending.added+state.pending.modified));
  const omitted=(state.semantic_job?.omitted_relations||0)+docs.reduce((sum,d)=>sum+(d.omitted_relations||0),0);if(surface==='documents'&&omitted)$('workerStatus').textContent+=t(` · 已略過 ${omitted} 條未通過原文核對的候選關聯`,` · Skipped ${omitted} candidate relations whose quotes did not match the source`);
  researchJob=state.research_job?.id||researchJob;$('askProject').disabled=emptyWiki||docBusy()||wikiBusy()||!!researchJob||!state.published||state.wiki_stale||sourceChanged||!$('projectModel').value;$('cancelResearch').hidden=surface!=='wiki'||$('wikiProjectLayer').value!=='l2'||!researchJob;
  fileList();
 }
 async function loadCatalog(){catalog=await api('catalog');window.AtlasProjectCatalog=catalog.projects;window.dispatchEvent(new Event('atlas-project-catalog'));$('projectPicker').replaceChildren(new Option(t('選擇專案…','Choose project…'),''));catalog.projects.forEach(p=>$('projectPicker').add(new Option(p.name,p.id)));$('projectPicker').value=selected;}
 async function choose(id){const version=++ticket;selected=id;$('projectPicker').value=id;$('projectGraphState').value='live';state=null;researchJob=null;researchRun=null;generation=null;cursor=0;wikiStamp='';nodes.clear();edges.clear();rendered.clear();selectedNode=null;selectedEdge=null;draw();$('projectError').textContent='';$('projectFiles').replaceChildren();$('projectResearchResult').replaceChildren();
  for(const item of readers.values()){item.wrapper.hidden=true;item.chat?.setVisible?.(false);}
  if(!id){$('activeProject').textContent=t('開啟或建立專案','Open or create a project');$('projectSettings').hidden=true;$('projectFileSection').hidden=true;render();return;}
  try{const value=await api('status?'+new URLSearchParams({project:id}));if(version!==ticket)return;state=value;const settings=state.semantic_job?.settings||state.semantic_published?.settings;if(settings){$('crossDocument').checked=settings.cross_document;$('candidateLimit').value=settings.candidate_limit;}sourceChoices();mountReader();render();
   try{localStorage.setItem('stocknexus.activeProject',id);}catch{}const url=new URL(location.href);url.searchParams.set('project',id);history.replaceState({},'',url);
   await loadGraph();if(surface==='wiki')await loadRuns();
  }catch(e){if(version===ticket)err(e);}
 }
 async function action(path,body={}){const version=ticket;try{const value=await api(path,{...body,project:selected});if(version!==ticket)return;state=value;render();return value;}catch(e){if(version===ticket)err(e);}}
 async function loadGraph(){if(!state)return;const version=ticket,request=++graphRequest,layer=surface;
  try{let data;if(layer==='documents')data=await api('semantic?'+new URLSearchParams({project:selected,draft:$('projectGraphState').value==='complete'?'0':'1',generation:generation||'',after:cursor}));else{const stamp=state.published?.published_at||'';if(wikiStamp===stamp&&nodes.size)return;data=await api('graph?'+new URLSearchParams({project:selected}));data={...data,generation:stamp,edges:(data.edges||[]).map(e=>({...e,id:e.id||e.revision_id,source:e.source.stable_id||e.source,target:e.target.stable_id||e.target,type:e.relation_type,origin:'llm'}))};wikiStamp=stamp;if($('wikiProjectLayer').value==='l2'){const baseNodes=data.nodes||[];const baseEdges=data.edges||[];if(researchRun){const run=researchRun,claims=run.result.claims||[],opinions=run.bundle.opinions||[];data.nodes=[...baseNodes,...claims.map(c=>({id:'l2:'+run.id+':'+c.id,kind:'ResearchClaim',layer:'L2',title:c.statement,summary:c.statement,derived_from:c.derived_from,run_id:run.id,citations:opinions.filter(o=>(c.derived_from||[]).includes(o.claim_id)).flatMap(o=>o.evidence||[])}))];data.edges=[...baseEdges];for(const c of claims)for(const o of opinions.filter(o=>(c.derived_from||[]).includes(o.claim_id))){const parent=baseNodes.find(n=>n.id===o.node_id||o.claim_id?.startsWith(n.id+':'));if(parent)data.edges.push({id:'derive:'+run.id+':'+c.id+':'+parent.id,source:'l2:'+run.id+':'+c.id,target:parent.id,type:'derived_from',origin:'structure'});}}else{data.nodes=[];data.edges=[];}}}
   if(version!==ticket||request!==graphRequest||layer!==surface)return;
   if(!data.events){nodes=new Map((data.nodes||[]).map(n=>[n.id,n]));edges=new Map((data.edges||[]).map(e=>[e.id,e]));}else for(const event of data.events){for(const n of event.nodes)nodes.set(n.id,n);for(const e of event.edges)edges.set(e.id,e);}
   const changed=generation!==data.generation||cursor!==data.cursor||!data.events;generation=data.generation;cursor=data.cursor||0;graphDraft=!!data.draft;if(changed){if(selectedNode&&!nodes.has(selectedNode.id))currentReader().replaceChildren(make('h3',t('原文與關聯','Sources and relations')));selectedNode=nodes.get(selectedNode?.id)||null;if(selectedEdge&&!edges.has(selectedEdge.id))selectedEdge=null;revision++;draw();}render();
  }catch(e){if(version===ticket)err(e);}
 }
 function matches(n){const source=$('graphSource').value,q=$('graphSearch').value.toLowerCase(),news=['news','news_source'].includes(n.kind)||(n.provider&&n.provider!=='document');let match=(surface!=='documents'||!news)&&(source==='all'||(source==='news'?news:!news));
  return match&&(!q||JSON.stringify(n).toLowerCase().includes(q));}
 function draw(){selectionLabel();const all=[...nodes.values()],shown=all.filter(matches).slice(0,2400),ids=new Set(shown.map(n=>n.id)),type=$('edgeType').value;
  const links=[...edges.values()].filter(e=>ids.has(e.source)&&ids.has(e.target)&&(type==='all'||(type==='semantic'?e.origin==='llm':e.origin==='structure')));
  $('projectEmpty').hidden=shown.length>0;$('graphCount').textContent=t('顯示 ','Showing ')+shown.length+' / '+all.length+t(' 節點 · ',' nodes · ')+links.length+t(' 關聯',' links')+(graphDraft?' · '+t('建構中','Draft'):'');
  $('projectNodes').replaceChildren();for(const n of shown.slice(0,120)){const li=make('li'),button=make('button',n.title||n.id);button.type='button';button.onclick=()=>details(n);li.append(button);$('projectNodes').append(li);}
  if(typeof ForceGraph3D!=='function')return;
  if(!renderer){renderer=ForceGraph3D()($('projectGraph')).showNavInfo(false).backgroundColor(getComputedStyle(root).getPropertyValue('--bg').trim()||'#141617').nodeLabel(n=>String(n.title||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))).nodeColor(n=>color(treeKey(n))).nodeVal(n=>n.kind==='document'||n.kind==='news_source'?55:n.kind==='section'?6:2).linkColor(e=>e.origin==='llm'?'#8fbaad99':'#69787d55').linkWidth(e=>e.origin==='llm'?.9:.35).onNodeClick(details).onLinkClick(edgeDetails).onBackgroundClick(event=>{if(!event||!$('projectGraph').contains(event.target))return;selectedNode=null;selectedEdge=null;revision++;currentReader().replaceChildren(make('h3',t('原文與關聯','Sources and relations')));selectionLabel();}).cooldownTicks(50);renderer.cameraPosition({x:0,y:0,z:1500});renderer.d3Force('charge').strength(-12).distanceMax(180);renderer.d3Force('link').distance(e=>e.origin==='llm'?160:35).strength(e=>e.origin==='llm'?.025:.25);let particles=[];const home=alpha=>{for(const n of particles)for(const k of ['x','y','z'])n['v'+k]+=(n['home'+k]-n[k])*.12*alpha;};home.initialize=ns=>{particles=ns;};renderer.d3Force('galaxy',home);renderer.d3Force('center',null);}
  const keys=[...new Set(all.map(treeKey))].sort(),columns=Math.ceil(Math.sqrt(keys.length)),rows=Math.ceil(keys.length/columns),centers=new Map(keys.map((key,i)=>[key,{x:(i%columns-(columns-1)/2)*420,y:(Math.floor(i/columns)-(rows-1)/2)*380,z:0}]));
  const physical=shown.map(n=>{let value=rendered.get(n.id);const center=centers.get(treeKey(n)),isRoot=['document','news_source'].includes(n.kind);if(!value){const seed=[...String(n.id)].reduce((v,c)=>Math.imul(v^c.charCodeAt(0),16777619)>>>0,2166136261),phase=(seed%6283)/1000,radius=isRoot?0:25+(seed%85);value={x:center.x+radius*Math.cos(phase),y:center.y+radius*Math.sin(phase),z:((seed>>>12)%121)-60};rendered.set(n.id,value);}Object.assign(value,n);for(const k of ['x','y','z']){value['home'+k]=center[k];if(isRoot)value['f'+k]=center[k]+(k==='x'?-105:k==='y'?-95:50);}return value;});
  renderer.width($('projectGraph').clientWidth).height(Math.max(180,$('projectGraph').clientHeight)).graphData({nodes:physical,links:links.map(e=>({...e}))});if(visible)renderer.resumeAnimation();else renderer.pauseAnimation();
 }
 function fitGraph(){
  if(!renderer)return;const points=renderer.graphData().nodes.filter(n=>['x','y','z'].every(k=>Number.isFinite(n[k])));if(!points.length)return;
  const bounds=Object.fromEntries(['x','y','z'].map(k=>[k,[Math.min(...points.map(n=>n[k])),Math.max(...points.map(n=>n[k]))]])),center=Object.fromEntries(Object.entries(bounds).map(([k,[a,b]])=>[k,(a+b)/2]));
  const aspect=$('projectGraph').clientWidth/Math.max(1,$('projectGraph').clientHeight),tan=Math.tan((renderer.camera().fov||50)*Math.PI/360),distance=Math.max(500,Math.max((bounds.y[1]-bounds.y[0])/(2*tan),(bounds.x[1]-bounds.x[0])/(2*tan*aspect))*1.2+(bounds.z[1]-bounds.z[0])/2+40);
  renderer.cameraPosition({...center,z:center.z+distance},center,400);
 }
 function conversationScope(){
  const eligible=new Map([...nodes].filter(([,n])=>sourceNode(n)));
  if(selectedEdge){return {kind:'relation',label:relationName(selectedEdge.type||selectedEdge.relation_type),ids:[...new Set([selectedEdge.source,selectedEdge.target])].filter(id=>eligible.has(id))};}
  if(!selectedNode||!eligible.has(selectedNode.id))return {kind:'project',label:state?.name||'',ids:[...eligible.keys()]};
  const ids=new Set([selectedNode.id]),galaxy=surface==='documents'&&['document','section'].includes(selectedNode.kind);
  if(galaxy){
   const children=new Map(),add=(parent,child)=>{if(!eligible.has(child))return;if(!children.has(parent))children.set(parent,new Set());children.get(parent).add(child);};
   for(const node of eligible.values())if(node.parent_id)add(node.parent_id,node.id);
   for(const edge of edges.values())if(edge.type==='contains'&&edge.origin==='structure')add(edge.source,edge.target);
   const queue=[selectedNode.id];for(let i=0;i<queue.length;i++)for(const child of children.get(queue[i])||[])if(!ids.has(child)){ids.add(child);queue.push(child);}
  }
  return {kind:galaxy?'galaxy':'node',label:selectedNode.title||selectedNode.id,ids:[...ids]};
 }
 function selectionLabel(){const scope=conversationScope();$('projectSelection').hidden=!state;$('projectSelection').textContent=t('對話範圍：','Conversation scope: ')+scope.label+' · '+scope.ids.length+t(' 個節點',' nodes');readers.get(selected)?.chat?.refreshContext?.();}
 function currentReader(){return readers.get(selected)?.article||$('projectDetails');}
 function safeLink(url,label){if(!url)return make('span',label);const a=make('a',label);try{const parsed=new URL(url,location.origin);if(!['http:','https:'].includes(parsed.protocol))return make('span',label);a.href=parsed.href;}catch{return make('span',label);}a.target='_blank';a.rel='noopener';return a;}
 async function details(node){selectedNode=nodes.get(node.id)||node;selectedEdge=null;revision++;selectionLabel();const panel=currentReader();panel.replaceChildren(make('h3',node.title||node.id),make('p',node.text||node.summary||''),make('p',node.published_at||t('日期未知','Date unknown')));if(node.file)panel.append(make('p',node.file));if(node.url){const page=node.origins?.[0]?.locator?.page_start||node.origins?.[0]?.locator?.page;panel.append(safeLink(node.url+(page?'#page='+page:''),t('開啟原件','Open original')));}
  const version=ticket,selectionRevision=revision;for(const cite of node.citations||[]){const quote=make('blockquote',cite.quote);panel.append(quote);if(cite.url)quote.append(safeLink(cite.url,t('開啟原件','Open original')));if(cite.article_revision_id)try{const a=await api('article?'+new URLSearchParams({project:selected,id:cite.article_revision_id}));if(version!==ticket||selectionRevision!==revision)return;quote.append(safeLink(a.url,a.title));}catch(e){if(version===ticket)err(e);}}
  if(version!==ticket||selectionRevision!==revision)return;
  for(const edge of edges.values())if(edge.source===node.id||edge.target===node.id){const b=make('button',relationName(edge.type)+' · '+(nodes.get(edge.source===node.id?edge.target:edge.source)?.title||''));b.type='button';b.onclick=()=>edgeDetails(edge);panel.append(b);}
 }
 function edgeDetails(edge){selectedEdge={...edge,source:edge.source?.id||edge.source,target:edge.target?.id||edge.target};selectedNode=null;revision++;selectionLabel();const panel=currentReader();panel.replaceChildren(make('h3',relationName(edge.type||edge.relation_type)),make('p',edge.rationale||t('文件結構／已保存的關聯','Document structure / saved relation')));for(const c of edge.citations||[]){const q=make('blockquote',c.quote);const node=nodes.get(c.node);if(node)q.append(safeLink(node.url,node.title));panel.append(q);}}
 function mountReader(){if(readers.has(selected)){const reader=readers.get(selected);reader.wrapper.hidden=false;reader.article.replaceChildren(make('h3',t('原文與關聯','Sources and relations')));return;}
  $('projectDetails').hidden=true;const wrapper=make('div'),article=make('article');article.append(make('h3',t('原文與關聯','Sources and relations')));wrapper.append(article);$('projectReaders').append(wrapper);const id=selected;
  const runtime={state:()=>{if(id!==selected)return {revision,dataset:id+':inactive',surface:'project',project:id,instrument:'PROJECT:'+id,project_name:catalog.projects.find(p=>p.id===id)?.name,layer:'documents',scope_ids:[],counts:{scope:0,loaded:0},controls:[]};const scope=conversationScope();return ({revision,dataset:id+':'+surface+':'+generation+':'+cursor,surface:'project',project:id,instrument:'PROJECT:'+id,project_name:catalog.projects.find(p=>p.id===id)?.name,layer:surface==='documents'?'documents':$('wikiProjectLayer').value.toUpperCase(),draft:graphDraft,research_run:researchRun?.id,research_question:researchRun?.bundle?.lens?.query,version:generation,language:window.AtlasI18n?.language(),selected_node:selectedNode,selected_edge:selectedEdge,scope_kind:scope.kind,scope_label:scope.label,scope_ids:scope.ids,counts:{scope:scope.ids.length,loaded:nodes.size},view_mode:'network',controls:[]});},
   data:()=>{if(id!==selected)return {nodes:[],articles:[],edges:[],histories:{}};const source=[...nodes.values()].filter(sourceNode),ids=new Set(source.map(n=>n.id));return {nodes:source,articles:source.map(n=>({...n,summary:n.text||n.summary||''})),edges:[...edges.values()].filter(e=>ids.has(e.source)&&ids.has(e.target)),histories:{}};},
   act:async cmd=>{if(id!==selected)throw Error('Project selection changed');if(cmd.kind==='read')return runtime.state();if(cmd.kind==='select_article'){const n=nodes.get(cmd.id);if(!n)throw Error('Unknown node');details(n);return runtime.state();}if(cmd.kind==='read_research'&&cmd.run_id)return {...await api('research?'+new URLSearchParams({project:id,kind:'run',id:cmd.run_id})),run_id:cmd.run_id};if(cmd.kind==='read_database'){const p=cmd.params||{};if(p.instrument&&p.instrument!=='PROJECT:'+id)throw Error('Select this Project to read its data');if(p.resource==='catalog')return {instrument:'PROJECT:'+id,project:state};if(p.resource==='l1'||p.resource==='graph')return {instrument:'PROJECT:'+id,...await api((p.resource==='l1'?'graph':'semantic')+'?'+new URLSearchParams({project:id}))};if(p.resource==='l2')return {instrument:'PROJECT:'+id,...await api('research?'+new URLSearchParams({project:id,kind:'runs'}))};throw Error('This Project reader does not access another stock database');}throw Error('This action is unavailable in the Project view');}};
  const chat=window.AtlasChatPanel?.mount({runtime,detail:wrapper,prefix:'project'+id,title:'原文與關聯',surface:'project',project:id});readers.set(id,{wrapper,article,chat});
 }
 async function loadRuns(){if(!selected||!state?.published)return;const version=ticket,request=++runRequest;try{const data=await api('research?'+new URLSearchParams({project:selected,kind:'runs'}));if(version!==ticket||request!==runRequest)return;$('researchRuns').replaceChildren();const seen=new Set();for(const run of data.runs){const key=JSON.stringify([run.lens.query,run.lens.time_policy]);if(seen.has(key))continue;seen.add(key);const b=make('button',run.lens.query);b.type='button';b.onclick=()=>readRun(run.id);const li=make('li');li.append(b);$('researchRuns').append(li);}}catch(e){if(version===ticket)err(e);}}
 async function readRun(id){const version=ticket,request=++runRequest;try{const run=await api('research?'+new URLSearchParams({project:selected,kind:'run',id}));if(version!==ticket||request!==runRequest)return;researchRun=run;wikiStamp='';await loadGraph();revision++;const panel=$('projectResearchResult');panel.replaceChildren(make('h3',run.bundle.lens.query));if(run.stale)panel.append(make('p',t('來源已更新，待重新研究。','Sources changed; run research again.')));for(const claim of run.result.claims||[]){panel.append(make('p',claim.statement));if(claim.assumptions?.length||claim.invalidating_conditions?.length){const conditions=make('details');conditions.append(make('summary',t('成立與失效條件','Assumptions and limits')));for(const [label,values] of [[t('成立條件：','Assumptions: '),claim.assumptions],[t('失效條件：','Invalidating conditions: '),claim.invalidating_conditions]])for(const value of values||[])conditions.append(make('p',label+value));panel.append(conditions);}}if(run.result.gaps?.length){const gaps=make('details');gaps.className='project-research-gaps';gaps.append(make('summary',t('資料限制與未回答問題','Evidence gaps and unanswered questions')));for(const value of run.result.gaps)gaps.append(make('p',value));panel.append(gaps);}for(const opinion of run.bundle.opinions||[])for(const c of opinion.evidence){const q=make('blockquote',c.quote);q.append(safeLink(c.url,c.published_at||t('日期未知','Date unknown')));panel.append(q);}$('projectResearchQuestion').value=run.bundle.lens.query;}catch(e){if(version===ticket)err(e);}}
 function uploadable(item){return ['ready','failed'].includes(item.phase);}
 function fileSize(size){return size<1024?size+' B':size<1048576?(size/1024).toFixed(1)+' KiB':(size/1048576).toFixed(1)+' MiB';}
 function uploadRows(container,items,onRemove){
  const stamp=JSON.stringify([t('zh','en'),items.map(i=>[i.path,i.size,i.phase,i.error,i.replacing])]);if(container.dataset.stamp===stamp)return;container.dataset.stamp=stamp;container.replaceChildren();
  for(const item of items.filter(i=>i.phase!=='done')){
   const row=make('li'),name=make('span',item.path),meta=make('small'),remove=make('button',t('移除','Remove'));
   name.className='upload-filename';meta.textContent=fileSize(item.size)+' · '+(item.error||({ready:item.replacing?t('待上傳：更新同名版本','Ready: replace matching file'):t('待上傳','Ready to upload'),uploading:t('上傳中…','Uploading…'),failed:t('上傳失敗，可重試','Upload failed; retry available')})[item.phase]);
   if(item.error)meta.className='failed';remove.type='button';remove.disabled=item.phase==='uploading';remove.setAttribute('aria-label',t('移除 ','Remove ')+item.path);remove.onclick=()=>onRemove(item);row.append(name,meta,remove);container.append(row);
  }
 }
 function uploadView(){
  const host=$('useHostFolder').checked,count=uploadDraft.filter(uploadable).length;
  $('newUploadFields').hidden=host;$('hostFolderFields').hidden=!host;
  $('createProjectButton').textContent=creating?t('正在建立…','Creating…'):host?t('建立專案','Create project'):t('建立並上傳','Create and upload')+(count?' ('+count+')':'');
  $('createProjectButton').disabled=creating||readingFiles||!$('projectName').value.trim()||(host?!folder:!count);
  for(const id of ['openExisting','createNew','useHostFolder','projectName','chooseProjectFiles','chooseUploadFolder','chooseFolder','projectPicker'])$(id).disabled=creating||readingFiles;
  $('newFileSummary').textContent=uploadDraft.length?t(`${count} 份可上傳`,`${count} ready to upload`)+(uploadDraft.length>count?t(`，${uploadDraft.length-count} 份無法上傳，詳見清單。`,`; ${uploadDraft.length-count} cannot be uploaded; see the file list.`):''):t('尚未選擇檔案','No files selected');
  $('projectCreateStatus').textContent=readingFiles?t('正在讀取資料夾…','Reading folder…'):creating?t('正在建立專案…','Creating project…'):selectionError||(!$('projectName').value.trim()?t('請填寫專案名稱，或選擇資料夾自動帶入名稱。','Enter a project name, or choose a folder to use its name.'):(host&&!folder)?t('尚未選擇伺服器資料夾。','No server folder selected.'):!host&&!count?t('尚無可上傳的檔案；請選擇 PDF、TXT 或 Markdown。','No uploadable files. Choose PDF, TXT or Markdown.'):host?'':t(`已選擇 ${count} 份檔案，按下「建立並上傳」後才會上傳。`,`${count} files selected. Create and upload sends them to this project.`));
  uploadRows($('newFileList'),uploadDraft,item=>{uploadDraft=uploadDraft.filter(i=>i!==item);render();});
  const managing=!!state&&state.mode==='upload'&&surface==='documents'&&entry==='open',queue=uploadQueues.get(selected)||[],busy=uploading.has(selected),pending=queue.filter(uploadable).length,done=queue.filter(i=>i.phase==='done').length;
  $('projectUploadManager').hidden=!managing;
  $('uploadSummary').textContent=queue.length?t(`已上傳 ${done} / ${queue.length} 份`+(busy?' · 上傳中…':''),`${done} / ${queue.length} uploaded`+(busy?' · Uploading…':'')):'';
  for(const id of ['addProjectFiles','addProjectFolder'])$(id).disabled=busy;
  $('sendProjectUploads').hidden=!pending;$('sendProjectUploads').disabled=busy;
  $('sendProjectUploads').textContent=queue.some(i=>i.phase==='failed')?t('重試未成功檔案','Retry unsuccessful files'):t(`上傳 ${pending} 份檔案`,`Upload ${pending} files`);
  uploadRows($('uploadQueue'),queue,item=>{queue.splice(queue.indexOf(item),1);uploadView();});
 }
 function stageFiles(files,ident){
  if(!files.length||(!ident&&creating))return;
  const queue=ident?(uploadQueues.get(ident)||[]):uploadDraft;
  if(ident&&uploading.has(ident))return;
  for(const picked of files){
   const file=picked.file||picked,path=picked.path||file.webkitRelativePath||file.name;
   const invalid=!/\.(pdf|txt|md)$/i.test(path)?t('不支援此格式；請選 PDF、TXT 或 Markdown。','Unsupported format; choose PDF, TXT or Markdown.'):!file.size?t('空白檔案，請重新選擇。','Empty file; choose another file.'):file.size>64*1024*1024?t('超過每份 64 MiB 上限。','Exceeds the 64 MiB per-file limit.'):path.split('/').some(p=>!p||p==='..'||p.startsWith('.'))||/[\\\x00]/.test(path)?t('檔案名稱不適用，請重新命名。','Rename this file before uploading.'):'';
   const item={file,path,size:file.size,phase:invalid?'invalid':'ready',error:invalid,replacing:ident===selected&&state?.files.some(f=>f.path===path)};
   const old=queue.findIndex(i=>i.path===path);if(old<0)queue.push(item);else queue.splice(old,1,item);
  }
  if(ident)uploadQueues.set(ident,queue);else{uploadDraft=queue;$('useHostFolder').checked=false;const first=queue.find(uploadable)||queue[0];if(first&&!$('projectName').value.trim())$('projectName').value=(first.path.includes('/')?first.path.split('/')[0]:first.path.replace(/\.[^.]+$/,'')).slice(0,100);}
  selectionError='';render();
 }
 async function readDrop(entry,parent,picked){
  const path=parent+entry.name;
  if(entry.isFile){const file=await new Promise((resolve,reject)=>entry.file(resolve,reject));picked.push({file,path});return;}
  if(!entry.isDirectory)return;
  const reader=entry.createReader();for(;;){const batch=await new Promise((resolve,reject)=>reader.readEntries(resolve,reject));if(!batch.length)break;for(const child of batch)await readDrop(child,path+'/',picked);}
 }
 function bindPicker(button,input,target){
  $(button).onclick=()=>{const ident=target();if(ident&&state?.mode!=='upload')return;$(input).dataset.project=ident||'';$(input).value='';$(input).click();};
  $(input).onchange=()=>stageFiles([...$(input).files],$(input).dataset.project||'');
 }
 for(const [button,input] of [['chooseProjectFiles','newProjectFiles'],['chooseUploadFolder','newProjectFolder']])bindPicker(button,input,()=>null);
 for(const [button,input] of [['addProjectFiles','moreProjectFiles'],['addProjectFolder','moreProjectFolder']])bindPicker(button,input,()=>selected);
 for(const [id,target] of [['projectDropzone',()=>null],['projectUploadManager',()=>selected]]){
  const zone=$(id);zone.ondragover=e=>{if(![...e.dataTransfer.types].includes('Files'))return;e.preventDefault();e.dataTransfer.dropEffect='copy';zone.classList.add('drag-over');};zone.ondragleave=()=>zone.classList.remove('drag-over');
  zone.ondrop=async e=>{
   e.preventDefault();zone.classList.remove('drag-over');if(readingFiles||creating)return;const ident=target();if(ident&&uploading.has(ident))return;
   const files=[...e.dataTransfer.files],entries=[...(e.dataTransfer.items||[])].filter(i=>i.kind==='file').map(i=>i.webkitGetAsEntry?.());
   if(!entries.some(entry=>entry?.isDirectory)){stageFiles(files,ident);return;}
   readingFiles=true;selectionError='';uploadView();
   try{const picked=[];for(const entry of entries){if(!entry)throw Error(t('無法讀取拖入的資料夾，請使用「選擇整個資料夾」。','Cannot read this dropped folder. Use Choose a folder.'));await readDrop(entry,'',picked);}if(!picked.length)throw Error(t('資料夾是空的，請選擇含有文件的資料夾。','This folder is empty. Choose a folder containing documents.'));stageFiles(picked,ident);}
   catch(error){selectionError=error.message;err(error);}finally{readingFiles=false;render();}
  };
 }
 async function sendUploads(ident){
  if(uploading.has(ident))return;const queue=uploadQueues.get(ident)||[],batch=queue.filter(uploadable);if(!batch.length)return;
  uploading.add(ident);render();
  const task='project-upload:'+ident;
  try{for(const item of batch){
   if(!queue.includes(item))continue;item.phase='uploading';item.error='';uploadView();
   window.AtlasBackgroundTasks?.set({id:task,kind:'documents',label:catalog.projects.find(p=>p.id===ident)?.name||t('上傳文件','Upload documents'),status:'running',done:queue.filter(i=>i.phase==='done').length,total:queue.length});
   try{const response=await fetch('/api/projects/upload?'+new URLSearchParams({project:ident,path:item.path}),{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:item.file});const value=await response.json();if(!response.ok)throw Error(value.error||t('上傳失敗','Upload failed'));
    item.phase='done';item.file=null;if(selected===ident&&state?.id===ident)state=value;
   }catch(error){item.phase='failed';item.error=error.message;}
   render();
  }}finally{uploading.delete(ident);window.AtlasBackgroundTasks?.remove(task);render();try{await loadCatalog();}catch(error){if(selected===ident)err(error);}}
 }
 $('useHostFolder').onchange=()=>{$('openMatching').hidden=true;uploadView();};
 $('sendProjectUploads').onclick=()=>sendUploads(selected);
 async function browseFolder(path){try{const page=await api('folders'+(path?'?'+new URLSearchParams({path}):''));folderPage=page;$('folderPath').textContent=page.path||t('這台電腦','This computer');$('folderEntries').replaceChildren();for(const f of page.entries){const li=make('li'),b=make('button','▸ '+f.name);b.type='button';b.onclick=()=>browseFolder(f.path);li.append(b);$('folderEntries').append(li);}$('selectFolder').disabled=!page.selectable;$('folderError').textContent=page.truncated?t('目錄較多，僅顯示前 1,000 個。','Showing the first 1,000 folders.'):'';}catch(e){$('folderError').textContent=e.message;}}
 $('chooseFolder').onclick=()=>{$('projectFolderDialog').showModal();browseFolder(folder?.path);};$('closeFolder').onclick=()=>$('projectFolderDialog').close();$('folderUp').onclick=()=>browseFolder(folderPage?.parent);$('selectFolder').onclick=async()=>{try{folder=await api('choose-folder',{path:folderPage.path});if(!$('projectName').value.trim())$('projectName').value=folder.path.split('/').filter(Boolean).at(-1).slice(0,100);$('selectedFolder').textContent=folder.path;$('projectFolderDialog').close();entryMode();}catch(e){$('folderError').textContent=e.message;}};
 $('openExisting').onchange=$('createNew').onchange=entryMode;$('projectName').oninput=entryMode;$('projectPicker').onchange=()=>choose($('projectPicker').value);
 $('createProject').onsubmit=async event=>{
  event.preventDefault();if(creating||readingFiles)return;
  if(!$('projectName').value.trim()){uploadView();$('projectName').focus();return;}
  const host=$('useHostFolder').checked;
  if(host?!folder:!uploadDraft.some(uploadable)){err(Error(host?t('請先選擇伺服器資料夾。','Choose a server folder first.'):t('請先選擇可上傳的檔案。','Choose files to upload first.')));return;}
  const existing=host&&catalog.projects.find(p=>p.source===folder.path);
  if(existing){$('openMatching').hidden=false;$('openMatching').onclick=()=>{$('openExisting').checked=true;entryMode();$('projectPicker').value=existing.id;choose(existing.id);};err(Error(t('此資料夾已有專案，請開啟已有專案。','This folder already has a project. Open it instead.')));return;}
  const definition={name:$('projectName').value.trim(),mode:host?'host':'upload',...(host?{folder_grant:folder.grant}:{}),news_sources:[]},signature=JSON.stringify(definition);
  if(createToken?.signature!==signature)createToken={signature,id:crypto.randomUUID()};creating=true;uploadView();$('projectError').textContent='';
  let ident;
  try{const value=await api('create',{...definition,request_id:createToken.id});ident=value.id;createToken=null;
   if(!host){uploadQueues.set(ident,uploadDraft);uploadDraft=[];}
   await loadCatalog();$('openExisting').checked=true;entryMode();$('projectPicker').value=ident;await choose(ident);
  }catch(e){err(e);}finally{creating=false;uploadView();}
  if(ident&&!host)await sendUploads(ident);
 };
 $('configureProject').onsubmit=async event=>{event.preventDefault();await action('configure',{news_sources:scopeSelected()});};
 $('projectModel').onchange=render;$('projectWorkers').onchange=()=>{workerPreference=$('projectWorkers').value;};$('refreshProjectModels').onclick=loadModels;for(const id of ['crossDocument','candidateLimit'])$(id).onchange=render;$('updateProject').onsubmit=async event=>{event.preventDefault();if(!state||entry==='create'||uploading.has(selected)||!$('projectModel').value)return;$('updateButton').disabled=true;if(surface==='documents')$('projectGraphState').value='live';const value=$('projectWorkers').value;await action(surface==='documents'?'update':'wiki-start',{...(surface==='wiki'?{news_sources:scopeSelected(),retry_empty:!!state.published&&state.wiki_opinion_count===0}:{}),model:$('projectModel').value,workers:value==='auto'?'auto':Number(value),cross_document:$('crossDocument').checked,candidate_limit:Number($('candidateLimit').value)});};
 $('cancelUpdate').onclick=()=>action(surface==='documents'?'cancel':'wiki-cancel');
 $('projectProcessingSettings').onclick=()=>$('projectRelationDialog').showModal();$('closeProjectSettings').onclick=()=>$('projectRelationDialog').close();for(const id of ['graphSource','edgeType'])$(id).onchange=draw;$('projectGraphState').onchange=()=>{generation=null;cursor=0;loadGraph();};$('graphSearch').oninput=draw;$('graphReset').onclick=()=>fitGraph();
 $('wikiProjectLayer').onchange=()=>{$('researchView').hidden=$('wikiProjectLayer').value!=='l2';wikiStamp='';selectedNode=null;selectedEdge=null;render();loadGraph();loadRuns();};$('researchScope').onchange=()=>{$('projectResearchWindow').hidden=$('researchScope').value!=='window';};
 $('researchProject').onsubmit=async event=>{event.preventDefault();const version=ticket;try{const job=await api('research',{project:selected,query:$('projectResearchQuestion').value,model:$('projectModel').value,scope_mode:$('researchScope').value,lookback_days:Number($('researchDays').value),include_background:$('researchScope').value==='window'&&$('researchBackground').checked});if(version!==ticket)return;researchJob=job.job_id;$('projectResearchStatus').textContent=t('L2 研究中…','Researching L2…');render();}catch(e){err(e);}};
 $('cancelResearch').onclick=async()=>{const version=ticket;try{await api('research-cancel',{project:selected});if(version===ticket){researchRevision++;researchJob=null;state.research_job=null;$('projectResearchStatus').textContent=t('研究已停止，已完成結果保留。','Research stopped; completed results are retained.');render();}}catch(e){err(e);}};
 async function poll(){if(!selected||!state||polling)return;polling=true;const version=ticket,researchVersion=researchRevision;try{const value=await api('status?'+new URLSearchParams({project:selected}));if(version!==ticket)return;if(researchVersion!==researchRevision)value.research_job=state.research_job;state=value;if(docBusy()){try{const activity=await api('progress?'+new URLSearchParams({project:selected}));if(version!==ticket)return;if(activity.job_id===state.semantic_job.id)state.worker_activity=activity;}catch{}}render();if(visible)await loadGraph();if(researchJob){const id=researchJob,job=await api('research?'+new URLSearchParams({project:selected,kind:'job',id}));if(version!==ticket||id!==researchJob)return;if(['completed','failed','cancelled'].includes(job.status)){researchJob=null;state.research_job=null;$('projectResearchStatus').textContent=job.error||statusName(job.status);render();await loadRuns();if(job.payload.run_id)await readRun(job.payload.run_id);}}}catch(e){if(version===ticket)err(e);}finally{polling=false;}}
 for(const [id,side] of [['projectLeftSplit','left'],['projectRightSplit','right']]){let start=null;const bar=$(id);bar.onpointerdown=e=>{start={x:e.clientX,width:$(side==='left'?'projectLeft':'projectRight').getBoundingClientRect().width};bar.setPointerCapture(e.pointerId);};bar.onpointermove=e=>{if(!start)return;const width=Math.max(160,Math.min(480,start.width+(e.clientX-start.x)*(side==='left'?1:-1)));root.style.setProperty('--project-'+side,width+'px');renderer?.width($('projectGraph').clientWidth);};bar.onpointerup=bar.onpointercancel=()=>{start=null;};bar.onkeydown=e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();const width=$(side==='left'?'projectLeft':'projectRight').getBoundingClientRect().width;root.style.setProperty('--project-'+side,Math.max(160,Math.min(480,width+(e.key==='ArrowRight'?20:-20)))+'px');renderer?.width($('projectGraph').clientWidth);};}
 new ResizeObserver(()=>{if(renderer&&visible)renderer.width($('projectGraph').clientWidth).height(Math.max(180,$('projectGraph').clientHeight));}).observe($('projectStage'));
 window.addEventListener('atlas-language',localize);
 window.AtlasProjects={context:metadata,select:choose,settings:()=>$('projectRelationDialog').showModal(),async show(mode='documents',id,stock){visible=true;if(surface!==mode){selectedNode=null;selectedEdge=null;currentReader().replaceChildren(make('h3',t('原文與關聯','Sources and relations')));}surface=mode;generation=null;cursor=0;wikiStamp='';nodes.clear();edges.clear();await ready;if(id&&id!==selected)await choose(id);else{sourceChoices();render();await loadGraph();}if(mode==='wiki'){if(stock!==undefined){sourceDrafts.set(selected,stock?[stock]:[]);sourceChoices();render();}loadRuns();}renderer?.resumeAnimation();},hide(){visible=false;renderer?.pauseAnimation();for(const r of readers.values())r.chat?.setVisible?.(false);}};
 async function loadModels(){
  if(modelsLoading)return;modelsLoading=true;modelError='';render();const old=$('projectModel').value;let m={models:[]};
  try{const r=await fetch('/api/wiki/models');const value=await r.json();if(!r.ok)throw Error(value.error);m=value;}catch(error){modelError=error.message||String(error);}finally{
   $('projectModel').replaceChildren(new Option(t('選擇模型','Choose model'),''),...(m.models||[]).map(m=>new Option(m.name||m.id,m.id)));
   $('projectModel').value=(m.models||[]).some(m=>m.id===old)?old:m.default_model||m.models?.[0]?.id||'';modelsLoading=false;render();
  }
 }
 const ready=(async()=>{try{await loadCatalog();await loadModels();let id=new URLSearchParams(location.search).get('project');try{id=id||localStorage.getItem('stocknexus.activeProject');}catch{}if(catalog.projects.some(p=>p.id===id))await choose(id);localize();}catch(e){err(e);}})();setInterval(poll,1500);
})();
