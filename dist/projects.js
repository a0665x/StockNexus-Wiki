/* Project selection uses the News pointer/glow engines, with document-owned scope. */
(function(root){
 const exploratory=e=>['related','same_topic','same_entity'].includes(e.type);
 function settings(value={}){const cfg={type:['all','evidence','exploratory'].includes(value.type)?value.type:'all',crossDocument:value.crossDocument!==false};for(const [key,min,max,fallback] of [['depth',0,6,2],['branchLimit',1,12,6],['maxNodes',1,150,150]])cfg[key]=Number.isFinite(Number(value[key]))?Math.max(min,Math.min(max,Math.round(Number(value[key])))):fallback;return cfg;}
 function fileOf(node,index){const seen=new Set();while(node&&!seen.has(node.id)){if(node.file)return node.file;seen.add(node.id);node=index.get(node.parent_id);}return '';}
 function explore(nodes,edges,rootId,options={}){
  const cfg=settings(options),index=new Map(nodes.map(n=>[n.id,n])),hits=new Map(),chosen=new Set(),adj=new Map(),limitedBy=new Set();let truncated=false;
  if(!index.has(rootId))return {nodes:hits,edges:chosen,roots:[],truncated};
  for(const e of edges){const a=e.source?.id||e.source,b=e.target?.id||e.target;if(e.origin!=='llm'||!index.has(a)||!index.has(b)||!['supports','contradicts','explains','qualifies','compares','related','same_topic','same_entity'].includes(e.type))continue;
   if(cfg.type==='evidence'&&exploratory(e)||cfg.type==='exploratory'&&!exploratory(e)||!cfg.crossDocument&&fileOf(index.get(a),index)!==fileOf(index.get(b),index))continue;
   for(const [from,to] of [[a,b],[b,a]]){if(!adj.has(from))adj.set(from,[]);adj.get(from).push({to,e});}
  }
  for(const links of adj.values())links.sort((a,b)=>Number(exploratory(a.e))-Number(exploratory(b.e))||String(a.e.id).localeCompare(String(b.e.id)));
  hits.set(rootId,{depth:0,parents:[]});const queue=[rootId];
  for(let i=0;i<queue.length;i++){const id=queue[i],depth=hits.get(id).depth;if(depth>=cfg.depth)continue;let branches=0;
   for(const {to,e} of adj.get(id)||[]){if(hits.has(to))continue;if(branches>=cfg.branchLimit||hits.size>=cfg.maxNodes){truncated=true;limitedBy.add(hits.size>=cfg.maxNodes?'nodes':'branches');break;}hits.set(to,{depth:depth+1,parents:[id]});chosen.add(e.id);queue.push(to);branches++;}
  }
  return {nodes:hits,edges:chosen,roots:[rootId],truncated,limitedBy:[...limitedBy]};
 }
 function layout(nodes,edges){const index=new Map(nodes.map(n=>[n.id,n])),files=new Set(nodes.map(n=>fileOf(n,index)).filter(Boolean));let cross=0;for(const e of edges){const a=index.get(e.source?.id||e.source),b=index.get(e.target?.id||e.target);if(a&&b&&e.origin==='llm'&&fileOf(a,index)!==fileOf(b,index))cross++;}const average=2*cross/Math.max(1,files.size);return .55+.3*average/(average+12);}
 function trace(nodes,edges,scope,rootId,edgeId){
  if(scope.trace)return scope.trace;
  const ids=new Set(scope.ids),hits=new Map(),children=new Map(),parents=new Map();
  const add=(a,b)=>{if(!ids.has(a)||!ids.has(b)||a===b)return;if(!children.has(a))children.set(a,new Set());children.get(a).add(b);parents.set(b,a);};
  for(const n of nodes)if(n.parent_id)add(n.parent_id,n.id);
  for(const e of edges)if(e.type==='contains'&&e.origin==='structure')add(e.source?.id||e.source,e.target?.id||e.target);
  const roots=rootId&&ids.has(rootId)?[rootId]:[...ids].filter(id=>!parents.has(id));
  const queue=[...roots];for(const id of roots)hits.set(id,{depth:0,parents:[]});
  for(let i=0;i<queue.length;i++)for(const child of children.get(queue[i])||[])if(!hits.has(child)){hits.set(child,{depth:hits.get(queue[i]).depth+1,parents:[queue[i]]});queue.push(child);}
  // An opinion group can have members without a structural edge. Do not invent one.
  for(const id of ids)if(!hits.has(id))hits.set(id,{depth:1,parents:[]});
  return {nodes:hits,edges:new Set(edges.filter(e=>edgeId?e.id===edgeId:ids.has(e.source?.id||e.source)&&ids.has(e.target?.id||e.target)).map(e=>e.id)),roots};
 }
 function attach({element,getGraph,getNodes,getEdges,getSelection,scopeFor,getGlow=()=>({}),isVisible,onSelect,onClear,baseNodeColor,baseEdgeColor}){
  let config=root.AtlasGlow.settings(getGlow());
  const motion=root.matchMedia?.('(prefers-reduced-motion: reduce)');let hover=null,confirmed=false,current={nodes:new Map(),edges:new Set(),roots:[]},interaction=null;
  const canvas=document.createElement('canvas');canvas.className='project-glow';canvas.setAttribute('aria-hidden','true');element.append(canvas);
  const nodeColor=n=>{const base=baseNodeColor(n);if(!confirmed)return base;const hit=current.nodes.get(n.id);return root.AtlasGlow.tint(base,hit?Math.max(.3,Math.pow(config.decay,hit.depth)):config.background);};
  const edgeColor=e=>confirmed&&!current.edges.has(e.id)?baseEdgeColor(e).slice(0,7)+'12':baseEdgeColor(e);
  function refresh(){
   config=root.AtlasGlow.settings(getGlow());
   if(hover&&!getNodes().some(n=>n.id===hover.id))hover=null;
   const selection=getSelection();confirmed=selection.scope.kind!=='project';
   const node=confirmed?selection.node:hover,scope=confirmed?selection.scope:node?scopeFor(node):null;
   current=scope?trace(getNodes(),getEdges(),scope,node?.id,confirmed?selection.edge?.id:null):{nodes:new Map(),edges:new Set(),roots:[]};
   element.dataset.focus=confirmed?'selected':hover?'preview':'none';element.dataset.focusNodes=String(current.nodes.size);
   glow?.refresh();
  }
  const glow=root.AtlasGlow?.attach(canvas,()=>({graph:getGraph(),trace:current,config:confirmed?config:{...config,brightness:config.brightness*.3,radius:config.radius*.7},colors:baseNodeColor,active:current.nodes.size>0,visible:isVisible(),reducedMotion:!!motion?.matches,nodeStyle:nodeColor,edgeStyle:e=>{const c=edgeColor(e);return {color:c.slice(0,7),opacity:parseInt(c.slice(7)||'ff',16)/255};},hitGuide:!confirmed&&hover?interaction?.guide(hover.id):null}));
  interaction=root.AtlasInteraction?.attach(element,{getGraph,enabled:isVisible,onHover:n=>{hover=n;refresh();},onSelect,onBackground:()=>{},strength:()=>65});
  if(interaction?.supported)getGraph().enableNodeDrag(false);
  const key=e=>{if(e.key==='Escape'&&isVisible()&&!document.querySelector('dialog[open]')&&!/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)){onClear();}};
  document.addEventListener('keydown',key);
  refresh();
  return {nodeColor,edgeColor,refresh,clear(){hover=null;interaction?.clear();refresh();},dispose(){interaction?.dispose();glow?.dispose();canvas.remove();document.removeEventListener('keydown',key);}};
 }
 root.AtlasProjectFocus={trace,attach,explore,settings,layout,fileOf};
})(globalThis);

/* Project data and display remain scoped to one stable identity across the shared shell. */
(() => {
 if(window.AtlasProjects)return;
 const NEW_PROJECT='__new__';
 const root=document.getElementById('projectWorkbench'),$=id=>root.querySelector('#'+id),make=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
 let selected='',state=null,catalog={projects:[],news_sources:[]},surface='documents',visible=true,ticket=0,graphRequest=0,runRequest=0,entry='create',folder=null,folderPage=null,createToken=null;
 let projectFocus=null,graphFailure=null;
 let renderer=null,nodes=new Map(),edges=new Map(),rendered=new Map(),generation=null,cursor=0,graphDraft=false,selectedNode=null,selectedEdge=null,polling=false,stateChecks=null,wikiStamp='',researchJob=null,researchRun=null,revision=0,researchRevision=0;
 const sourceNode=n=>surface!=='documents'||!(['news','news_source'].includes(n.kind)||(n.provider&&n.provider!=='document'));
 const relationName=type=>({contains:t('包含','Contains'),related:t('共同主題 · 探索線索','Shared topic · exploratory'),same_topic:t('共同主題 · 探索線索','Shared topic · exploratory'),supports:t('支持','Supports'),contradicts:t('矛盾','Contradicts'),explains:t('說明','Explains'),qualifies:t('條件／限制','Qualifies'),compares:t('比較','Compares'),same_entity:t('共同實體 · 探索線索','Shared entity · exploratory'),temporal:t('新聞發布時間接近','Publication proximity'),derived_from:t('依據觀點','Derived from')})[type]||type;
 let viewPreferences={exploration:AtlasProjectFocus.settings(),glow:{}};
 const sourceDrafts=new Map(),questionDrafts=new Map();let taxonomy=null,opinionGroups={},surfaceRequest=0;
 let pointerOnGraph=true;document.addEventListener('pointerdown',e=>{pointerOnGraph=$('projectGraph').contains(e.target);},true);
 const exploratory=e=>['related','same_topic','same_entity'].includes(e.type||e.relation_type);
 const tightness=()=>AtlasProjectFocus.layout([...nodes.values()],[...edges.values()]);
 let uploadDraft=[],creating=false,readingFiles=false,selectionError='',workerPreference='5',modelsLoading=false,modelError='';
 const uploadQueues=new Map(),uploading=new Set();
 const readers=new Map(),colors=['#79b4ed','#e6b16b','#b3a3e9','#83cbb7','#df8ea3','#a4c875','#90cbd5'];
 const t=(zh,en)=>window.AtlasI18n?.language()==='en'?en:zh;
 const docBusy=()=>['queued','running'].includes(state?.semantic_job?.status),wikiBusy=()=>['queued','running'].includes(state?.job?.status);
 const err=e=>{$('projectError').textContent=e.message||String(e);};
 async function api(path,body){const r=await fetch('/api/projects/'+path,body===undefined?{signal:AbortSignal.timeout(45000),priority:'low'}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const value=await r.json();if(!r.ok)throw Error(value.error||r.status);return value;}
 function localize(){root.querySelectorAll('[data-zh]').forEach(e=>e.textContent=t(e.dataset.zh,e.dataset.en));projectChoices();render();graphMessage();}
 function processingError(value){return /Semantic (edge quotes|citation validation)/.test(value||'')?t('關聯引用未通過原文核對。已完成內容保留，可重試未完成文件。','A relation citation did not match the source. Completed work is retained; retry unfinished files.'):value;}
 function statusName(value){return ({queued:t('排隊','Queued'),reading:t('整理原文','Reading source'),processing:t('語意整理','Semantic processing'),completed:t('完成','Complete'),partial:t('部分完成；可使用已完成內容','Partially complete; ready content is usable'),failed:t('失敗，可重試','Failed; retry available'),cancelled:t('已停止','Stopped'),interrupted:t('已中斷，可續作','Interrupted; resume available')})[value]||value;}
 function metadata(){return {id:selected,name:state?.name,surface};}
 function treeKey(n){return (n.file?'file:'+n.file:null)||n.sources?.[0]||n.provider||n.file||'wiki';}
 function color(key){return state?.colors?.[key]||colors[[...String(key)].reduce((v,c)=>v+c.charCodeAt(0),0)%colors.length];}
 function scopeSelected(){return [...$('newsSources').querySelectorAll('input:checked')].map(n=>({instrument:n.value,version:Number(n.closest('div').querySelector('select').value)}));}
 function sourceChoices(chosen=sourceDrafts.get(selected)||state?.news_l1||[]){
  $('newsSources').replaceChildren();const sources=new Map((catalog.news_l1||[]).map(s=>[s.instrument,s]));
  for(const pin of chosen)if(!sources.has(pin.instrument))sources.set(pin.instrument,{instrument:pin.instrument,versions:[]});
  for(const source of sources.values()){
   const pin=chosen.find(p=>p.instrument===source.instrument),row=make('div'),label=make('label'),box=make('input'),versions=make('select');box.type='checkbox';box.value=source.instrument;box.checked=!!pin;
   const entries=[...source.versions];if(pin&&!entries.some(v=>v.version===pin.version))entries.push(pin);
   for(const v of entries)versions.add(new Option((v.created_at||t('已保存成果','Saved publication'))+' · '+v.version,v.version));
   if(pin)versions.value=pin.version;versions.setAttribute('aria-label',source.instrument+' '+t('引用成果','Publication'));versions.disabled=!box.checked;
   label.append(box,document.createTextNode(source.instrument));row.append(label,versions);$('newsSources').append(row);
   box.onchange=versions.onchange=()=>{versions.disabled=!box.checked;sourceDrafts.set(selected,scopeSelected());render();};
  }
  if(!sources.size)$('newsSources').append(make('p',t('尚無完成的新聞 L1。可先只研究 Project。','No completed news L1. Project-only research is available.')));
 }
 function entryMode(){closeFileTip();$('createProject').hidden=entry!=='create';$('saveSources').hidden=entry==='create';$('projectSettings').hidden=surface!=='wiki'||entry==='create'||!state;uploadView();$('projectStart').hidden=false;$('wikiResearch').hidden=surface!=='wiki'||entry==='create'||!state;$('projectFileSection').hidden=entry==='create'||!state;
  $('settingsProjectName').textContent=entry==='create'?$('projectName').value.trim():state?.name||'';render();}
 function fileTreeIndicator(){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.classList.add('project-tree-growth');svg.setAttribute('viewBox','0 0 24 28');svg.setAttribute('aria-hidden','true');
  svg.innerHTML='<g class="tree-trunk"><path d="M12 26V14"/></g><g class="tree-branch"><path d="M12 20L5 13M12 17L19 10"/><circle cx="5" cy="13" r="2"/><circle cx="19" cy="10" r="2"/></g><g class="tree-crown"><path d="M12 15V5M12 10L7 5M12 8L17 3"/><circle cx="7" cy="5" r="2"/><circle cx="12" cy="4" r="2"/><circle cx="17" cy="3" r="2"/></g>';
  return svg;
 }
 // Keep per-file details and the compact overview on the same status calculation.
 function fileProgress(file){
  const work=state.semantic_job?.documents?.[file.path],known=!!work&&work.hash===file.hash;
  const calls=(state.worker_activity?.calls||[]).filter(c=>state.semantic_job?.model_calls?.[c.id]?.files?.includes(file.path)||state.semantic_job?.model_calls?.[c.id]?.file===file.path||c.id===work?.call_id),waiting=calls.length>0&&calls.every(c=>c.state==='queued');
  const phaseStatus=known&&!docBusy()&&['queued','reading','processing'].includes(work.status)&&['cancelled','interrupted','failed'].includes(state.semantic_job?.status)?state.semantic_job.status:work?.status;
  const relating=known&&docBusy()&&work.active_relations>0&&!waiting,active=!!(relating||known&&docBusy()&&(work.status==='reading'||work.status==='processing'&&(work.active_batches===undefined||work.active_batches>0)&&!waiting));
  const cached=!!file.hash&&state.available_file_hashes?.[file.path]===file.hash,ready=!!(file.supported&&!file.error&&(known&&work.status==='completed'||cached));
  const workPhase=docBusy()&&waiting?t('等待模型名額','Waiting for model slot'):phaseStatus==='processing'?(active?t('建立文件樹','Building document tree'):t('等待分析批次','Waiting for analysis slot')):phaseStatus==='reading'?t('讀取文件內容','Reading document content'):statusName(phaseStatus);
  const rebuilding=known&&work.status!=='completed';
  const phase=ready?(relating?t('核對語意關聯；文件樹已可用','Checking relations; document tree ready'):rebuilding?workPhase+' · '+t('既有文件樹可用','Existing document tree ready'):t('文件樹已可用','Document tree ready')):workPhase;
  let label=file.error||(!file.supported?t('格式不支援','Unsupported format'):ready||known?phase+(work?.duplicate_of?' · '+t('與同內容文件共用分析','Analysis shared with an identical document'):'')+(work?.error?'\n'+processingError(work.error):''):t('等待建立文件樹','Waiting to build document tree'));
  if(surface==='wiki')label+=' · '+((state.l1_files||[]).includes(file.path)?t('L1 已完成','L1 ready'):t('L1 待整理','L1 pending'));
  const value=ready&&!rebuilding?1:known&&work.total>0?Math.max(0,Math.min(1,(work.done||0)/work.total)):active?null:0;
  const category=ready?'ready':known||!file.supported||file.error||(state.available_files||[]).includes(file.path)?'unfinished':'new';
  return {work,known,phaseStatus,active,ready,label,value,category};
 }
 // Exact 500 ms dwell, with click/focus access and a manual fallback for browsers
 // without Popover. Fixed positioning keeps hints inside the viewport and sidebar.
 let fileTip=null,fileTipTimer=0,fileTipLeaveTimer=0,fileTipSequence=0;
 function closeFileTip(){clearTimeout(fileTipTimer);clearTimeout(fileTipLeaveTimer);fileTipTimer=0;fileTipLeaveTimer=0;if(!fileTip)return;const {button,tip}=fileTip;fileTip=null;button.setAttribute('aria-expanded','false');tip.hidden=true;if(tip.hidePopover&&tip.matches(':popover-open'))tip.hidePopover();}
 function positionFileTip(item){const a=item.button.getBoundingClientRect(),b=item.tip.getBoundingClientRect();item.tip.style.left=Math.max(8,Math.min(a.left,innerWidth-b.width-8))+'px';item.tip.style.top=Math.max(8,a.bottom+b.height+6<=innerHeight?a.bottom+6:a.top-b.height-6)+'px';}
 function openFileTip(item){closeFileTip();if(!visible||entry==='create'||!item.button.isConnected)return;fileTip=item;item.tip.hidden=false;if(item.tip.showPopover)item.tip.showPopover();item.button.setAttribute('aria-expanded','true');positionFileTip(item);}
 function scheduleFileTipClose(item){clearTimeout(fileTipTimer);fileTipTimer=0;clearTimeout(fileTipLeaveTimer);fileTipLeaveTimer=setTimeout(()=>{if(fileTip===item&&document.activeElement!==item.button&&!item.overTip&&!item.overButton)closeFileTip();},120);}
 function createFileSegment(file){
  const row=make('div'),button=make('button'),tip=make('div'),name=make('strong'),status=make('span');row.className='project-file-segment';row.dataset.path=file.path;row.dataset.hash=file.hash||'';button.type='button';tip.className='project-file-tip';tip.hidden=true;tip.id='project-file-tip-'+(++fileTipSequence);tip.setAttribute('popover','hint');tip.setAttribute('role','tooltip');tip.append(name,status);button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls',tip.id);row.append(button,tip);
  const item={row,button,tip,name,status,overTip:false,overButton:false};row.fileTip=item;
  button.addEventListener('pointerenter',()=>{item.overButton=true;clearTimeout(fileTipLeaveTimer);if(fileTip===item)return;closeFileTip();fileTipTimer=setTimeout(()=>openFileTip(item),500);});
  button.addEventListener('pointerleave',()=>{item.overButton=false;scheduleFileTipClose(item);});button.onfocus=()=>openFileTip(item);button.onblur=()=>scheduleFileTipClose(item);button.onclick=()=>openFileTip(item);
  tip.addEventListener('pointerenter',()=>{item.overTip=true;clearTimeout(fileTipLeaveTimer);});tip.addEventListener('pointerleave',()=>{item.overTip=false;scheduleFileTipClose(item);});
  tip.addEventListener('toggle',()=>{if(tip.hidden||tip.matches(':popover-open'))return;if(fileTip===item)closeFileTip();});return row;
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(fileTip||fileTipTimer)){closeFileTip();fileTipTimer=0;e.stopImmediatePropagation();}},true);
 document.addEventListener('pointerdown',e=>{if(fileTip&&!fileTip.row.contains(e.target))closeFileTip();},true);
 document.addEventListener('scroll',e=>{if(!fileTip||fileTip.tip.contains(e.target))return;const a=fileTip.button.getBoundingClientRect(),clip=$('projectLeft').getBoundingClientRect();if(a.bottom<=Math.max(0,clip.top)||a.top>=Math.min(innerHeight,clip.bottom))closeFileTip();else positionFileTip(fileTip);},true);window.addEventListener('resize',closeFileTip);
 function fileOverview(items){
  const box=$('projectFileOverview'),present=new Set(),counts={ready:0,unfinished:0,new:0};box.setAttribute('aria-label',t('文件圖狀態','Document graph status'));
  for(const {file,view,hue} of items){present.add(file.path);counts[view.category]++;let row=[...box.children].find(e=>e.dataset.path===file.path);if(row&&row.dataset.hash!==(file.hash||'')){closeFileTip();row.remove();row=null;}if(!row){row=createFileSegment(file);box.append(row);}const item=row.fileTip;
   const category={ready:t('DB 既有','In DB'),unfinished:t('尚未完工','Unfinished'),new:t('本次新增','New')}[view.category];
   const percent=view.value===null?t('正在處理','Processing'):Math.round(view.value*100)+'%';item.name.textContent=file.path;item.status.textContent=category+' · '+view.label+(!file.supported||file.error?'':' · '+t('文件圖 ','Document graph ')+percent);item.button.setAttribute('aria-label',file.path+' · '+item.status.textContent);item.button.dataset.state=view.category;row.style.setProperty('--file-color',hue);if(fileTip===item)positionFileTip(item);
  }
  for(const row of [...box.children])if(!present.has(row.dataset.path)){if(fileTip===row.fileTip)closeFileTip();row.remove();}
  for(const [id,kind] of [['projectReadyCount','ready'],['projectUnfinishedCount','unfinished'],['projectNewCount','new']])$(id).textContent=counts[kind];
  $('projectFileCount').textContent='('+items.length+')';$('projectFileBarHelp').textContent=items.length?t('每格一份文件 · 停留或點選查看進度','One segment per file · Hover or select for progress'):t('尚無文件','No files yet');
 }
 function fileList(){
  if(!state)return;const present=new Set(),overview=[];
  for(const file of state.files){present.add(file.path);let card=[...$('projectFiles').children].find(e=>e.dataset.path===file.path);
   if(!card){card=make('div');card.className='project-file';card.dataset.path=file.path;const hue=make('input'),link=make('a'),status=make('small'),progress=make('progress');hue.type='color';hue.setAttribute('aria-label',file.path+' '+t('樹的顏色','tree color'));hue.onchange=async()=>{const id=selected,version=ticket;try{const next={...(state.colors||{}),['file:'+(state.semantic_job?.documents?.[file.path]?.duplicate_of||file.path)]:hue.value};await api('configure',{project:id,colors:next});if(version===ticket){state.colors=next;fileList();draw();}}catch(e){err(e);}};card.append(hue,link,status,progress,fileTreeIndicator());$('projectFiles').append(card);}
   const [hue,link,label,progress]=card.children;if(document.activeElement!==hue)hue.value=color('file:'+(state.semantic_job?.documents?.[file.path]?.duplicate_of||file.path));link.textContent=file.path;link.href='/api/projects/original?'+new URLSearchParams({project:selected,hash:file.hash||'',name:file.path});link.target='_blank';link.rel='noopener';
   const view=fileProgress(file),{work,known,phaseStatus,active,ready}=view;overview.push({file,view,hue:hue.value});
   card.dataset.processing=String(active);card.dataset.ready=String(ready);card.style.setProperty('--file-color',hue.value);label.textContent=view.label;
   label.className=work?.status==='failed'?'failed':'';let retry=card.querySelector('button');if(!retry){retry=make('button');retry.type='button';retry.onclick=()=>$('updateProject').requestSubmit();card.append(retry);}retry.textContent=t('續作未完成文件','Resume unfinished files');retry.hidden=surface!=='documents'||!known||!['failed','interrupted','cancelled'].includes(phaseStatus);retry.disabled=docBusy()||wikiBusy()||!$('projectModel').value;progress.hidden=!file.supported||!!file.error;progress.setAttribute('aria-label',file.path+' · '+t('文件樹建立進度','Document tree progress'));progress.max=1;if(view.value===null)progress.removeAttribute('value');else progress.value=view.value;progress.setAttribute('aria-valuetext',label.textContent);
   let include=card.querySelector('.project-file-include');if(!include){const label=make('label');label.className='project-file-include';include=make('input');include.type='checkbox';include.onchange=async()=>{const excluded=new Set(state.excluded_files||[]);if(include.checked)excluded.delete(file.path);else excluded.add(file.path);await action('configure',{excluded_files:[...excluded]});};label.append(include,document.createTextNode(t('納入 L1','Include in L1')));card.append(label);}else include=include.querySelector('input');include.checked=!(state.excluded_files||[]).includes(file.path);include.disabled=wikiBusy();include.parentElement.hidden=surface!=='wiki';
   let remove=card.querySelector('.project-file-remove');if(!remove){remove=make('button');remove.type='button';remove.className='project-file-remove';remove.onclick=async()=>{const id=selected,version=ticket;if(!window.confirm(t('從此專案移除 '+file.path+'？原始電腦檔案與歷史引用會保留。','Remove '+file.path+' from this project? The file on your device and historical citations remain.')))return;remove.disabled=true;try{const next=await api('remove',{project:id,path:file.path});if(version===ticket){state=next;render();}}catch(error){if(version===ticket)err(error);}finally{if(version===ticket)remove.disabled=false;}};card.append(remove);}
   remove.textContent=t('從專案移除','Remove from project');remove.hidden=state.mode!=='upload'||surface!=='documents';remove.disabled=uploading.has(selected)||docBusy()||wikiBusy()||!!state.research_job;
  }
  for(const child of [...$('projectFiles').children])if(!present.has(child.dataset.path))child.remove();
  fileOverview(overview);
  const newsBox=$('projectNewsTrees');newsBox.hidden=surface!=='wiki'||$('wikiProjectLayer').value!=='l2';const stamp=JSON.stringify([state.news_l1,state.colors]);if(newsBox.dataset.stamp!==stamp){newsBox.dataset.stamp=stamp;newsBox.replaceChildren();for(const source of (state.news_l1||[]).map(p=>p.instrument)){const label=make('label',source),input=make('input');input.type='color';input.value=color(source);input.setAttribute('aria-label',source+' '+t('樹的顏色','tree color'));input.onchange=async()=>{await action('configure',{colors:{...state.colors,[source]:input.value}});draw();};label.prepend(input);newsBox.append(label);}}

 }
 function workerChoices(){ $('projectWorkers').value=workerPreference; }
 function render(){stateChecks?.changed();
  $('createProject').hidden=entry!=='create';uploadView();selectionLabel();$('projectExplorePanel').hidden=surface!=='documents'||entry==='create'||!state;$('projectTaxonomy').hidden=surface!=='wiki'||!taxonomy||$('wikiProjectLayer').value!=='l1';const draft=entry==='create'||!state,emptyWiki=state?.published&&state.wiki_opinion_count===0;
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
   workerChoices();if(!state)$('projectEmpty').textContent=t('尚無文件圖譜。','No document graph yet.');return;
  }
  $('projectEmpty').textContent=surface==='documents'?t('尚無文件圖譜。','No document graph yet.'):!state.semantic_published?t('請先在客製化文件完成文件圖，再開始整理 L1。','First complete the document graph, then start L1 here.'):$('wikiProjectLayer').value==='l2'?t('輸入研究問題並開始 L2，或開啟已保存的研究。','Enter a research question and start L2, or open saved research.'):t('文件圖已完成，L1 尚未建立。','Document graph ready; L1 has not been built.');
  const busy=surface==='documents'?docBusy():wikiBusy(),job=surface==='documents'?state.semantic_job:state.job;
  $('projectGraphState').hidden=surface!=='documents'||!state.semantic_published||!['queued','running','failed','interrupted','cancelled'].includes(state.semantic_job?.status);
  $('activeProject').textContent=state.name;$('projectSurfaceName').textContent=surface==='documents'?t('文件語意圖','Document graph'):'LLM Wiki';$('settingsProjectName').textContent=entry==='create'?$('projectName').value.trim():state.name;
  $('projectSettings').hidden=surface!=='wiki'||entry==='create'||$('wikiProjectLayer').value!=='l2';$('projectFileSection').hidden=entry==='create';
  $('sourceFolder').textContent=state.source||t('從裝置上傳的文件','Files uploaded from your device');$('settingsFields').disabled=!!state.research_job;$('saveSources').hidden=entry==='create';
  $('updateButton').textContent=surface==='documents'?(state.semantic_published?t('更新文件圖','Update document graph'):t('開始處理文件圖','Build document graph')):emptyWiki?t('重新整理 L1','Retry L1'):t('開始整理 L1','Build L1');
  $('updateButton').disabled=entry==='create'||uploading.has(selected)||busy||!$('projectModel').value||(surface==='wiki'?!state.semantic_published:!state.files.some(f=>f.supported)&&!state.semantic_published||['waiting','syncing','unavailable'].includes(state.scan_status));
  $('cancelUpdate').hidden=!busy;$('wikiResearch').hidden=surface!=='wiki'||entry==='create';const l2=surface==='wiki'&&$('wikiProjectLayer').value==='l2';$('projectStart').hidden=false;$('projectResearchResult').hidden=!l2;$('updateButton').hidden=l2;$('askProject').hidden=!l2;$('cancelResearch').hidden=!l2||!researchJob;
  const p=state.pending;$('updateScope').textContent=state.name+' · '+t('新增 ','Added ')+p.added+' · '+t('修改 ','Changed ')+p.modified+' · '+t('待移除 ','Removed ')+p.removed;
  if(surface==='documents'&&state.semantic_published&&(state.semantic_published.settings?.cross_document!==$('crossDocument').checked||Number(state.semantic_published.settings?.candidate_limit)!==Number($('candidateLimit').value)))$('updateScope').textContent+=' · '+t('關聯設定待套用','Relation settings pending');
  if(surface==='wiki')$('updateScope').textContent=state.name+' · '+(!state.semantic_published?t('尚無完成的文件圖；請先處理來源。','No completed document graph; prepare the sources first.'):!state.published?t('文件圖可用：請開始整理 L1。','Document graph ready: build L1 next.'):state.wiki_stale?t('文件有更新；目前已完成 L1 仍可研究。','Documents changed; completed L1 is available for research.'):t('L1 與完成的文件圖一致。','L1 matches the completed document graph.'));
  const sourceChanged=JSON.stringify(scopeSelected())!==JSON.stringify((state.news_l1||[]).map(({instrument,version})=>({instrument,version})));
  if(surface==='wiki'&&emptyWiki)$('updateScope').textContent=t('上次未產生可引用的觀點；請重新整理 L1，再開始 L2。','No cited viewpoints were produced. Retry L1 before starting L2.');
  if(l2&&sourceChanged)$('updateScope').textContent+=' · '+t('開始 L2 時固定所選新聞 L1','Selected news L1 will be pinned when L2 starts');
  if(surface==='documents'&&p.total)$('updateButton').textContent+=t(`（新增 ${p.added}／修改 ${p.modified}／待移除 ${p.removed}）`,` (add ${p.added} / change ${p.modified} / remove ${p.removed})`);
  if(surface==='wiki')$('updateScope').textContent+=' · '+t('已完成觀點：','Available viewpoints: ')+(state.wiki_opinion_count||0);
  if(busy&&state.pending_next)$('updateScope').textContent+=' · '+t('下次待處理 ','Next batch ')+(state.pending_next.total+(surface==='wiki'?state.pending_next.news:0));
  let message=state.scan_status==='unavailable'?t('來源資料夾暫時失聯；保留已保存內容。','Source folder unavailable; saved data is retained.'):state.scan_status==='syncing'?t('等待檔案寫入穩定。','Waiting for file writes to settle.'):surface==='documents'?(graphDraft?t('顯示尚未完成的建構圖。','Showing incomplete construction graph.'):state.semantic_published?t('顯示已完成文件圖。','Showing completed document graph.'):t('尚無完成的文件圖。','No completed document graph yet.')):(state.published?t('顯示上次完成的 Wiki。','Showing the last completed Wiki.'):t('文件圖完成後即可整理 L1。','L1 can be built after the document graph is complete.'));
  if(busy)message=job?.status==='queued'?t('工作已排隊，等待處理名額；可切換畫面。','Queued for a processing slot; you can switch views.'):t('背景處理中；已完成內容可立即使用。','Processing in background; completed content is ready to use.');
  if(job&&['partial','failed','interrupted','cancelled'].includes(job.status))message+=' '+statusName(job.status)+(job.error?' · '+processingError(job.error):'');
  if(job?.relation_error)message+=' · '+processingError(job.relation_error);
  if(graphDraft&&!busy)message+=' '+t('目前為未完成的建構圖。','The displayed construction graph is incomplete.');$('projectStatus').textContent=message;
  $('projectProgress').classList.toggle('pending',!busy);$('projectProgress').hidden=!busy;const relation=job?.stage==='relations',done=relation?job.relation_done:job?.done||0,total=relation?job.relation_total:job?.total||0;
  $('projectProgressLabel').textContent=busy?(surface==='documents'?(relation?t('整合段落與文件間關聯；已完成文件樹可先使用','Connecting passages and documents; ready trees are usable'):t('建立文件樹；各文件進度顯示於下方','Building document trees; individual progress is shown below')):t('L1 證據整理','L1 evidence')+' '+done+' / '+total):'';
  if(total){$('projectProgress').max=total;$('projectProgress').value=done;}else $('projectProgress').removeAttribute('value');
  if(!busy&&surface==='documents'&&p.total){$('projectProgress').hidden=false;$('projectProgress').max=Math.max(p.total,state.files.filter(f=>f.supported).length+p.removed);$('projectProgress').value=p.total;$('projectProgressLabel').textContent=t('待處理文件變動：','Pending file changes: ')+p.total;}
  const docs=Object.values(state.semantic_job?.documents||{}),running=docs.filter(d=>['reading','processing'].includes(d.status)).length,queued=docs.filter(d=>d.status==='queued').length;
  const queue=state.semantic_job?.work_queue,activity=state.worker_activity?.calls||[];
  $('workerStatus').textContent=surface==='documents'?(docBusy()?t('工作池：','Worker pool: ')+state.semantic_job.workers+' · '+t('執行工作：','Active tasks: ')+(queue?.active??running)+' · '+t('待處理工作：','Queued tasks: ')+(queue?.queued??queued)+' · '+t('模型排隊：','Waiting for model: ')+activity.filter(c=>c.state==='queued').length:t('下次工作池：','Next worker pool: ')+workerPreference+' · '+t('目前沒有執行中工作','No active work'))+(state.semantic_job?.candidates_truncated?' · '+t('候選達上限，未宣稱完整關聯','Candidate budget reached; not exhaustive'):''):'';
  $('sourceGaps').textContent=surface==='wiki'&&state.source_gaps?.length?t('新聞來源暫時無法使用：','News source unavailable: ')+state.source_gaps.join(', '):'';
  workerChoices();
  const omitted=(state.semantic_job?.omitted_relations||0)+docs.reduce((sum,d)=>sum+(d.omitted_relations||0),0);if(surface==='documents'&&omitted)$('workerStatus').textContent+=t(` · 已略過 ${omitted} 條未通過原文核對的候選關聯`,` · Skipped ${omitted} candidate relations whose quotes did not match the source`);
  researchJob=state.research_job?.id||researchJob;$('askProject').disabled=emptyWiki||!!researchJob||!state.published||!state.wiki_opinion_count||!$('projectModel').value;$('cancelResearch').hidden=surface!=='wiki'||$('wikiProjectLayer').value!=='l2'||!researchJob;
  fileList();
  if(surface==='wiki')$('sourceGaps').textContent=t('L1 已涵蓋：','L1 completed files: ')+(state.l1_files||[]).join(', ')+t('；其餘文件不會自動加入在途 L2。','; remaining files do not enter an in-flight L2 automatically.');
 }
 function projectChoices(){$('projectPicker').replaceChildren(new Option(t('＋新增專案','＋New project'),NEW_PROJECT));catalog.projects.forEach(p=>$('projectPicker').add(new Option(p.name,p.id)));$('projectPicker').value=entry==='create'?NEW_PROJECT:selected||NEW_PROJECT;}
 async function loadCatalog(){catalog=await api('catalog');window.AtlasProjectCatalog=catalog.projects;window.dispatchEvent(new Event('atlas-project-catalog'));projectChoices();}
 async function choose(id){if(id===NEW_PROJECT)id='';entry=id?'open':'create';closeFileTip();$('projectFileOverview').replaceChildren();$('projectFileDetails').open=false;if(selected)questionDrafts.set(selected,{question:$('projectResearchQuestion').value,layer:$('wikiProjectLayer').value});const draft=questionDrafts.get(id);$('projectResearchQuestion').value=draft?.question||'';$('wikiProjectLayer').value=draft?.layer||'l1';$('researchView').hidden=$('wikiProjectLayer').value!=='l2';taxonomy=null;const version=++ticket;selected=id;$('projectPicker').value=id||NEW_PROJECT;$('projectGraphState').value='live';state=null;researchJob=null;researchRun=null;generation=null;cursor=0;wikiStamp='';nodes.clear();edges.clear();rendered.clear();selectedNode=null;selectedEdge=null;draw();$('projectError').textContent='';$('projectFiles').replaceChildren();$('projectResearchResult').replaceChildren();
  for(const item of readers.values()){item.wrapper.hidden=true;item.chat?.setVisible?.(false);}
  entryMode();
  if(!id){const url=new URL(location.href);url.searchParams.delete('project');if(visible)history.replaceState(history.state,'',url);$('activeProject').textContent=t('新增專案','New project');$('projectSettings').hidden=true;$('projectFileSection').hidden=true;render();return;}
  try{const value=await api('status?'+new URLSearchParams({project:id}));if(version!==ticket)return;state=value;restoreViewPreferences();const settings=state.semantic_job?.settings||state.semantic_published?.settings;if(settings){$('crossDocument').checked=settings.cross_document;$('candidateLimit').value=settings.candidate_limit;}sourceChoices();mountReader();render();
   try{localStorage.setItem('stocknexus.activeProject',id);}catch{}const url=new URL(location.href);url.searchParams.set('project',id);if(visible)history.replaceState(history.state,'',url);
   await loadGraph();if(surface==='wiki'){await loadRuns();await loadTaxonomy();}
  }catch(e){if(version===ticket)err(e);}
 }
 async function action(path,body={}){const version=ticket;try{const value=await api(path,{...body,project:selected});if(version!==ticket)return;state=value;render();return value;}catch(e){if(version===ticket)err(e);}}
 async function loadGraph(){if(!state)return;const version=ticket,request=++graphRequest,layer=surface;
  try{let data;if(layer==='documents')data=await api('semantic?'+new URLSearchParams({project:selected,draft:$('projectGraphState').value==='complete'?'0':'1',generation:generation||'',after:cursor}));else{const stamp=state.published?.published_at||'';if(wikiStamp===stamp&&nodes.size)return;data=await api('graph?'+new URLSearchParams({project:selected}));if(version!==ticket||request!==graphRequest||layer!==surface)return;data={...data,generation:stamp,edges:(data.edges||[]).map(e=>({...e,id:e.id||e.revision_id,source:e.source.stable_id||e.source,target:e.target.stable_id||e.target,type:e.relation_type,origin:'llm'}))};wikiStamp=stamp;taxonomy=data.taxonomy||null;opinionGroups=data.opinion_groups||{};renderTaxonomy();if($('wikiProjectLayer').value==='l2'){if(researchRun){const run=researchRun,claims=run.result.claims||[],opinions=run.bundle.opinions||[];data.nodes=[...opinions.map(o=>({id:o.claim_id,kind:'Claim',layer:'L1',title:o.statement||o.text||o.claim_id,summary:o.statement||o.text,citations:o.evidence,provider:o.source_instrument?'news':'document',sources:[o.source_instrument||'Project']})),...claims.map(c=>({id:'l2:'+run.id+':'+c.id,kind:'ResearchClaim',layer:'L2',title:c.statement,summary:c.statement,derived_from:c.derived_from,run_id:run.id,citations:opinions.filter(o=>(c.derived_from||[]).includes(o.claim_id)).flatMap(o=>o.evidence||[])}))];data.edges=[];for(const c of claims)for(const o of opinions.filter(o=>(c.derived_from||[]).includes(o.claim_id)))data.edges.push({id:'derive:'+run.id+':'+c.id+':'+o.claim_id,source:'l2:'+run.id+':'+c.id,target:o.claim_id,type:'derived_from',origin:'structure'});}else{data.nodes=[];data.edges=[];}}}
   if(version!==ticket||request!==graphRequest||layer!==surface)return;
   if(!data.events){nodes=new Map((data.nodes||[]).map(n=>[n.id,n]));edges=new Map((data.edges||[]).map(e=>[e.id,e]));}else for(const event of data.events){for(const n of event.nodes)nodes.set(n.id,n);for(const e of event.edges)edges.set(e.id,e);}
   const changed=generation!==data.generation||cursor!==data.cursor||!data.events;generation=data.generation;cursor=data.cursor||0;graphDraft=!!data.draft;if(changed){if(selectedNode&&!nodes.has(selectedNode.id))currentReader().replaceChildren(make('h3',t('原文與關聯','Sources and relations')));selectedNode=nodes.get(selectedNode?.id)||null;if(selectedEdge&&!edges.has(selectedEdge.id))selectedEdge=null;revision++;draw();}render();
  }catch(e){if(version===ticket&&request===graphRequest&&layer===surface)err(e);}
 }
 function matches(n){const source=$('graphSource').value,q=$('graphSearch').value.toLowerCase(),news=['news','news_source'].includes(n.kind)||(n.provider&&n.provider!=='document');let match=(surface!=='documents'||!news)&&(source==='all'||(source==='news'?news:!news));
  const category=$('projectCategory').value;if(surface==='wiki'&&category&&taxonomy){const ids=new Set(taxonomy.terms.find(t=>t.id===category)?.node_ids||[]);match=match&&ids.has(n.id);}
  return match&&(!q||JSON.stringify(n).toLowerCase().includes(q));}
 function graphMessage(){
  $('projectGraphFailure').hidden=!graphFailure;
  if(!graphFailure)return;
  $('projectEmpty').hidden=true;
  $('projectGraphFailureText').textContent=t('3D 暫時無法顯示；文件、節點與引用仍可使用。請展開節點清單查看原文或選取 Agent 討論範圍。','3D is temporarily unavailable. Files, nodes and citations remain available. Open the node list to read sources or select the Agent discussion scope.');
  $('projectGraphFailureReason').textContent=graphFailure.message;
 }
 function releaseGraphFocus(){try{projectFocus?.dispose();}finally{projectFocus=null;}}
 function disposeRenderer(){
  const old=renderer;renderer=null;
  try{releaseGraphFocus();}catch(error){console.warn('[Project 3D cleanup]',error.message);}
  $('projectGraph').replaceChildren();
  // Detach the canvas first so deliberate context release cannot report a new failure.
  for(const release of [()=>old?.pauseAnimation(),()=>old?._destructor?.(),()=>old?.renderer?.()?.forceContextLoss?.()])try{release();}catch(error){console.warn('[Project 3D cleanup]',error.message);}
 }
 function graphFailed(error,kind='initialization'){
  graphFailure={kind,message:error.message||String(error)};
  if(kind==='context-lost'){renderer?.pauseAnimation();try{releaseGraphFocus();}catch{}}
  else disposeRenderer();
  console.warn('[Project 3D]',kind,graphFailure.message);graphMessage();
 }
 function syncGraphAnimation(){if(!renderer)return;if(visible&&!document.hidden&&!graphFailure)renderer.resumeAnimation();else renderer.pauseAnimation();}
 $('projectGraph').addEventListener('webglcontextlost',event=>{event.preventDefault();graphFailed(Error(event.statusMessage||'WebGL context lost'),'context-lost');},true);
 $('projectGraph').addEventListener('webglcontextrestored',()=>{if(graphFailure?.kind!=='context-lost')return;graphFailure=null;graphMessage();draw();},true);
 $('retryProjectGraph').onclick=()=>{disposeRenderer();graphFailure=null;graphMessage();draw();};
 let drawPending=false;
 document.addEventListener('visibilitychange',()=>{if(visible&&!document.hidden&&drawPending&&!graphFailure)draw();else syncGraphAnimation();});
 window.addEventListener('pagehide',disposeRenderer);
 window.addEventListener('pageshow',event=>{if(event.persisted)draw();});
 function draw(){selectionLabel();const all=[...nodes.values()],shown=all.filter(matches).slice(0,2400),ids=new Set(shown.map(n=>n.id)),type=$('edgeType').value;
  const links=[...edges.values()].filter(e=>ids.has(e.source)&&ids.has(e.target)&&(type==='all'||(type==='semantic'?e.origin==='llm':type==='exploratory'?exploratory(e):type==='evidence'?e.origin==='llm'&&!exploratory(e):e.origin==='structure')));
  $('projectEmpty').hidden=shown.length>0;$('graphCount').textContent=t('顯示 ','Showing ')+shown.length+' / '+all.length+t(' 節點 · ',' nodes · ')+links.length+t(' 關聯',' links')+(graphDraft?' · '+t('建構中','Draft'):'');
  $('projectNodes').replaceChildren();for(const n of shown.slice(0,120)){const li=make('li'),button=make('button',n.title||n.id);button.type='button';button.dataset.node=n.id;button.onclick=()=>details(n);li.append(button);$('projectNodes').append(li);}
  if(graphFailure){graphMessage();return;}
  drawPending=!visible||document.hidden;
  if(drawPending||(!renderer&&!shown.length))return;
  try{
  if(typeof ForceGraph3D!=='function')throw Error(t('3D 元件尚未載入，請重試。','The 3D component is not loaded. Please retry.'));
  if(!renderer){renderer=ForceGraph3D()($('projectGraph'));renderer.showNavInfo(false).backgroundColor(getComputedStyle(root).getPropertyValue('--bg').trim()||'#141617').nodeLabel(n=>String(n.title||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))).nodeColor(n=>projectFocus?.nodeColor(n)||color(treeKey(n))).nodeVal(n=>n.kind==='document'||n.kind==='news_source'?55:n.kind==='section'?6:2).linkColor(e=>projectFocus?.edgeColor(e)||baseEdgeColor(e)).linkWidth(e=>exploratory(e)?.35:e.origin==='llm'?1.6:.4).onNodeClick(details).onLinkClick(edgeDetails).onBackgroundClick(event=>{if(!pointerOnGraph||!event||!$('projectGraph').contains(event.target))return;clearGraphSelection();}).cooldownTicks(50);renderer.cameraPosition({x:0,y:0,z:1500});renderer.d3Force('charge').strength(-12).distanceMax(180);renderer.d3Force('link').distance(e=>e.origin==='llm'?140-60*tightness():35).strength(e=>e.origin==='llm'?(exploratory(e)?.045:.12)*(.5+tightness()):.25);let particles=[];const home=alpha=>{for(const n of particles)for(const k of ['x','y','z'])n['v'+k]+=(n['home'+k]-n[k])*.008*alpha;};home.initialize=ns=>{particles=ns;};renderer.d3Force('galaxy',home);renderer.d3Force('center',null);renderer.renderer?.()?.setPixelRatio?.(Math.min(window.devicePixelRatio||1,1.5));}
  if(!projectFocus&&window.AtlasProjectFocus&&window.AtlasGlow)projectFocus=AtlasProjectFocus.attach({element:$('projectGraph'),getGraph:()=>renderer,getNodes:()=>[...nodes.values()],getEdges:()=>[...edges.values()],getSelection:()=>({scope:conversationScope(),node:selectedNode,edge:selectedEdge}),scopeFor:node=>conversationScope(node,null),getGlow:()=>viewPreferences.glow,isVisible:()=>visible,onSelect:details,onClear:clearGraphSelection,baseNodeColor:n=>color(treeKey(n)),baseEdgeColor});
  const keys=[...new Set(all.map(treeKey))].sort(),columns=Math.ceil(Math.sqrt(keys.length)),rows=Math.ceil(keys.length/columns),centers=new Map(keys.map((key,i)=>[key,{x:(i%columns-(columns-1)/2)*(390-200*tightness()),y:(Math.floor(i/columns)-(rows-1)/2)*(350-180*tightness()),z:0}]));
  const physical=shown.map(n=>{let value=rendered.get(n.id);const center=centers.get(treeKey(n)),isRoot=['document','news_source'].includes(n.kind);if(!value){const seed=[...String(n.id)].reduce((v,c)=>Math.imul(v^c.charCodeAt(0),16777619)>>>0,2166136261),phase=(seed%6283)/1000,radius=isRoot?0:25+(seed%85);value={x:center.x+radius*Math.cos(phase),y:center.y+radius*Math.sin(phase),z:((seed>>>12)%121)-60};rendered.set(n.id,value);}Object.assign(value,n);for(const k of ['x','y','z']){value['home'+k]=center[k];delete value['f'+k];}return value;});
  renderer.width($('projectGraph').clientWidth).height(Math.max(180,$('projectGraph').clientHeight)).graphData({nodes:physical,links:links.map(e=>({...e}))});syncGraphAnimation();projectFocus?.refresh();
  }catch(error){graphFailed(error);}
 }
 function fitGraph(){
  if(!renderer)return;const points=renderer.graphData().nodes.filter(n=>['x','y','z'].every(k=>Number.isFinite(n[k])));if(!points.length)return;
  const bounds=Object.fromEntries(['x','y','z'].map(k=>[k,[Math.min(...points.map(n=>n[k])),Math.max(...points.map(n=>n[k]))]])),center=Object.fromEntries(Object.entries(bounds).map(([k,[a,b]])=>[k,(a+b)/2]));
  const aspect=$('projectGraph').clientWidth/Math.max(1,$('projectGraph').clientHeight),tan=Math.tan((renderer.camera().fov||50)*Math.PI/360),distance=Math.max(500,Math.max((bounds.y[1]-bounds.y[0])/(2*tan),(bounds.x[1]-bounds.x[0])/(2*tan*aspect))*1.2+(bounds.z[1]-bounds.z[0])/2+40);
  renderer.cameraPosition({...center,z:center.z+distance},center,400);
 }
 function conversationScope(node=selectedNode,edge=selectedEdge){
  const eligible=new Map([...nodes].filter(([,n])=>sourceNode(n)));
  if(edge){return {kind:'relation',label:relationName(edge.type||edge.relation_type),ids:[...new Set([edge.source,edge.target])].filter(id=>eligible.has(id))};}
  if(!node||!eligible.has(node.id))return {kind:'project',label:state?.name||'',ids:[...eligible.keys()]};
  if(surface==='documents'&&node.kind==='passage'&&viewPreferences.exploration.depth>0){
   const trace=AtlasProjectFocus.explore([...eligible.values()],[...edges.values()],node.id,viewPreferences.exploration),index=new Map(eligible),files=[...new Set([...trace.nodes.keys()].map(id=>AtlasProjectFocus.fileOf(index.get(id),index)).filter(Boolean))];
   return {kind:'exploration',label:node.title||node.id,ids:[...trace.nodes.keys()],trace,files,depth:viewPreferences.exploration.depth,truncated:trace.truncated};
  }
  const ids=new Set([node.id]),galaxy=surface==='documents'?['document','section'].includes(node.kind):!!opinionGroups[node.id];
  if(surface==='wiki'&&galaxy)for(const id of opinionGroups[node.id])if(eligible.has(id))ids.add(id);
  if(surface==='wiki')for(const c of node.citations||[])if(eligible.has(c.article_revision_id))ids.add(c.article_revision_id);
  if(galaxy&&surface==='documents'){
   const children=new Map(),add=(parent,child)=>{if(!eligible.has(child))return;if(!children.has(parent))children.set(parent,new Set());children.get(parent).add(child);};
   for(const node of eligible.values())if(node.parent_id)add(node.parent_id,node.id);
   for(const edge of edges.values())if(edge.type==='contains'&&edge.origin==='structure')add(edge.source,edge.target);
   const queue=[node.id];for(let i=0;i<queue.length;i++)for(const child of children.get(queue[i])||[])if(!ids.has(child)){ids.add(child);queue.push(child);}
  }
  return {kind:galaxy?'galaxy':'node',label:node.title||node.id,ids:[...ids]};
 }
 function selectionLabel(){projectFocus?.refresh();const scope=conversationScope();$('expandProjectScope').hidden=scope.kind==='project';$('projectSelection').hidden=!state;const exploration=scope.kind==='exploration'?t(` · 探索 ${scope.depth} 層 · ${scope.files.length} 份文件`,` · ${scope.depth} layers · ${scope.files.length} files`)+(scope.truncated?(scope.trace.limitedBy.includes('nodes')?t(' · 已達 150 節點上限',' · 150-node limit reached'):t(` · 每點最多 ${viewPreferences.exploration.branchLimit} 分支`,` · Up to ${viewPreferences.exploration.branchLimit} branches per node`)):''):'';$('projectSelection').textContent=t('對話範圍：','Conversation scope: ')+scope.label+' · '+scope.ids.length+t(' 個節點',' nodes')+exploration;$('projectExplorationStatus').textContent=scope.kind==='exploration'?t('Agent 已納入：','Agent includes: ')+scope.ids.length+t(' 個節點',' nodes')+exploration:'';readers.get(selected)?.chat?.refreshContext?.();}
 function syncViewPreferences(){
  const e=viewPreferences.exploration,g=window.AtlasGlow?.settings(viewPreferences.glow)||{enabled:true,brightness:1.55,radius:25,decay:.9,background:.18};viewPreferences.glow=g;
  for(const [id,value] of [['projectDepth',e.depth],['projectBranches',e.branchLimit],['projectGlowBrightness',g.brightness],['projectGlowRadius',g.radius],['projectGlowDecay',g.decay],['projectGlowBackground',g.background]]){$(id).value=value;$(id+'Value').value=String(value);}
  $('projectExploreType').value=e.type;$('projectExploreCross').checked=e.crossDocument;$('projectGlowEnabled').checked=g.enabled;
 }
 function restoreViewPreferences(){let saved={};try{saved=JSON.parse(localStorage.getItem('stocknexus.projectView.'+selected))||{};}catch{}viewPreferences={exploration:AtlasProjectFocus.settings(saved.exploration||{}),glow:saved.glow||{}};syncViewPreferences();}
 function changeViewPreferences(){
  viewPreferences={exploration:AtlasProjectFocus.settings({depth:$('projectDepth').value,branchLimit:$('projectBranches').value,type:$('projectExploreType').value,crossDocument:$('projectExploreCross').checked}),glow:{enabled:$('projectGlowEnabled').checked,brightness:Number($('projectGlowBrightness').value),radius:Number($('projectGlowRadius').value),decay:Number($('projectGlowDecay').value),background:Number($('projectGlowBackground').value)}};
  syncViewPreferences();try{localStorage.setItem('stocknexus.projectView.'+selected,JSON.stringify(viewPreferences));}catch{}revision++;selectionLabel();
 }
 for(const id of ['projectDepth','projectBranches','projectGlowBrightness','projectGlowRadius','projectGlowDecay','projectGlowBackground'])$(id).oninput=changeViewPreferences;
 for(const id of ['projectExploreType','projectExploreCross','projectGlowEnabled'])$(id).onchange=changeViewPreferences;
 $('projectResetView').onclick=()=>{viewPreferences={exploration:AtlasProjectFocus.settings(),glow:{}};syncViewPreferences();changeViewPreferences();};
 function baseEdgeColor(edge){return exploratory(edge)?'#a8b8c536':edge.type==='contradicts'?'#ef9c92dd':edge.origin==='llm'?'#8fbaaddd':'#69787d55';}
 function clearGraphSelection(){selectedNode=null;selectedEdge=null;revision++;projectFocus?.clear();currentReader().replaceChildren(make('h3',t('原文與關聯','Sources and relations')));selectionLabel();}
 function fileRoot(node){
  const seen=new Set();let current=node;
  while(current&&!seen.has(current.id)){if(current.kind==='document')return current;seen.add(current.id);const parent=current.parent_id||[...edges.values()].find(e=>e.type==='contains'&&e.origin==='structure'&&e.target===current.id)?.source;current=nodes.get(parent);}
  return [...nodes.values()].find(n=>n.kind==='document'&&node.file&&n.file===node.file);
 }
 function currentReader(){return readers.get(selected)?.article||$('projectDetails');}
 function citationPage(node,quote){
  const index=typeof quote==='string'?node.text?.indexOf(quote):-1;
  if(index===undefined||index<0)return null;
  // Python extraction records Unicode code points, not JavaScript UTF-16 units.
  const start=[...node.text.slice(0,index)].length,end=start+[...quote].length;let cursor=0;
  for(const origin of node.origins||[]){
   const spans=origin.locator?.spans||[],offset=origin.offset||0;
   if(!spans.length)return null;
   // Source pieces retain PDF span offsets, including slices of long records.
   const length=Math.min(12000,spans.reduce((last,span)=>Math.max(last,span.end),offset)-offset);
   const from=Math.max(0,start-cursor),to=Math.min(length,end-cursor);
   if(from<to){const span=spans.find(s=>s.end>offset+from&&s.start<offset+to);if(span?.page)return span.page;}
   cursor+=length+2; // Grouped original pieces are joined by two newlines.
  }
  return null;
 }
 function safeLink(url,label){if(!url)return make('span',label);const a=make('a',label);try{const parsed=new URL(url,location.origin);if(!['http:','https:'].includes(parsed.protocol))return make('span',label);a.href=parsed.href;}catch{return make('span',label);}a.target='_blank';a.rel='noopener';return a;}
 async function details(node){selectedNode=nodes.get(node.id)||node;selectedEdge=null;revision++;selectionLabel();const panel=currentReader();panel.replaceChildren(make('h3',node.title||node.id),make('p',node.text||node.summary||''),make('p',node.published_at||t('日期未知','Date unknown')));if(node.file)panel.append(make('p',node.file));if(node.url){const page=node.origins?.[0]?.locator?.page_start||node.origins?.[0]?.locator?.page;panel.append(safeLink(node.url+(page?'#page='+page:''),t('開啟原件','Open original')));}
  const documentRoot=surface==='documents'?fileRoot(node):null;if(documentRoot&&documentRoot.id!==node.id){const selectTree=make('button',t('選取整份文件樹','Select entire document tree'));selectTree.type='button';selectTree.className='project-select-tree';selectTree.onclick=()=>details(documentRoot);panel.prepend(selectTree);}
  const version=ticket,selectionRevision=revision;for(const cite of node.citations||[]){const quote=make('blockquote',cite.quote);panel.append(quote);if(cite.url)quote.append(safeLink(cite.url,t('開啟原件','Open original')));if(cite.article_revision_id&&!cite.source_instrument)try{const a=await api('article?'+new URLSearchParams({project:selected,id:cite.article_revision_id}));if(version!==ticket||selectionRevision!==revision)return;quote.append(safeLink(a.url,a.title));}catch(e){if(version===ticket)err(e);}}
  if(version!==ticket||selectionRevision!==revision)return;
  for(const edge of edges.values())if(edge.source===node.id||edge.target===node.id){const b=make('button',relationName(edge.type)+' · '+(nodes.get(edge.source===node.id?edge.target:edge.source)?.title||''));b.type='button';b.onclick=()=>edgeDetails(edge);panel.append(b);}
 }
 function edgeDetails(edge){selectedEdge={...edge,source:edge.source?.id||edge.source,target:edge.target?.id||edge.target};selectedNode=null;revision++;selectionLabel();const panel=currentReader();panel.replaceChildren(make('h3',relationName(edge.type||edge.relation_type)),make('p',edge.rationale||t('文件結構／已保存的關聯','Document structure / saved relation')));for(const c of edge.citations||[]){const q=make('blockquote',c.quote);const node=nodes.get(c.node||c.article_revision_id||c.revision_id);if(node?.url){const page=citationPage(node,c.quote);q.append(safeLink(node.url+(page?'#page='+page:''),node.title));}panel.append(q);}}
 function mountReader(){if(readers.has(selected)){const reader=readers.get(selected);reader.wrapper.hidden=false;reader.article.replaceChildren(make('h3',t('原文與關聯','Sources and relations')));return;}
  $('projectDetails').hidden=true;const wrapper=make('div'),article=make('article');article.append(make('h3',t('原文與關聯','Sources and relations')));wrapper.append(article);$('projectReaders').append(wrapper);const id=selected;
  const runtime={state:()=>{if(id!==selected)return {revision,dataset:id+':inactive',surface:'project',project:id,instrument:'PROJECT:'+id,project_name:catalog.projects.find(p=>p.id===id)?.name,layer:'documents',scope_ids:[],counts:{scope:0,loaded:0},controls:[]};const scope=conversationScope();return ({revision,dataset:id+':'+surface+':'+generation+':'+cursor,surface:'project',project:id,instrument:'PROJECT:'+id,project_name:catalog.projects.find(p=>p.id===id)?.name,layer:surface==='documents'?'documents':$('wikiProjectLayer').value.toUpperCase(),draft:graphDraft,research_run:researchRun?.id,research_question:researchRun?.bundle?.lens?.query,version:generation,language:window.AtlasI18n?.language(),selected_node:selectedNode,selected_edge:selectedEdge,scope_kind:scope.kind,scope_label:scope.label,scope_ids:scope.ids,scope_files:scope.files||[],exploration:scope.kind==='exploration'?{...viewPreferences.exploration,truncated:scope.truncated,limitedBy:scope.trace.limitedBy}:null,counts:{scope:scope.ids.length,loaded:nodes.size},view_mode:'network',controls:[]});},
   data:()=>{if(id!==selected)return {nodes:[],articles:[],edges:[],histories:{}};const source=[...nodes.values()].filter(sourceNode),ids=new Set(source.map(n=>n.id));return {nodes:source,articles:source.map(n=>({...n,summary:n.text||n.summary||''})),edges:[...edges.values()].filter(e=>ids.has(e.source)&&ids.has(e.target)),histories:{}};},
   act:async cmd=>{if(id!==selected)throw Error('Project selection changed');if(cmd.kind==='read')return runtime.state();if(cmd.kind==='select_article'){const n=nodes.get(cmd.id);if(!n)throw Error('Unknown node');details(n);return runtime.state();}if(cmd.kind==='read_research'&&cmd.run_id)return {...await api('research?'+new URLSearchParams({project:id,kind:'run',id:cmd.run_id})),run_id:cmd.run_id};if(cmd.kind==='read_database'){const p=cmd.params||{};if(p.instrument&&p.instrument!=='PROJECT:'+id)throw Error('Select this Project to read its data');if(p.resource==='catalog')return {instrument:'PROJECT:'+id,project:state};if(p.resource==='l1'||p.resource==='graph')return {instrument:'PROJECT:'+id,...await api((p.resource==='l1'?'graph':'semantic')+'?'+new URLSearchParams({project:id}))};if(p.resource==='l2')return {instrument:'PROJECT:'+id,...await api('research?'+new URLSearchParams({project:id,kind:'runs'}))};throw Error('This Project reader does not access another stock database');}throw Error('This action is unavailable in the Project view');}};
  const chat=window.AtlasChatPanel?.mount({runtime,detail:wrapper,prefix:'project'+id,title:'原文與關聯',surface:'project',project:id});readers.set(id,{wrapper,article,chat});
 }
 async function loadRuns(){if(!selected||!state?.published)return;const version=ticket,request=++runRequest;try{const data=await api('research?'+new URLSearchParams({project:selected,kind:'runs'}));if(version!==ticket||request!==runRequest)return;$('researchRuns').replaceChildren();const groups=data.studies||data.runs.map(run=>({latest:run,history:[run]}));for(const group of groups){const run=group.latest,b=make('button',run.lens.query);b.type='button';b.onclick=()=>readRun(run.id);const li=make('li');li.append(b);if(group.history.length>1){const past=make('details');past.append(make('summary',t('之前的結果','Previous results')));for(const old of group.history.slice(1)){const view=make('button',old.created_at||old.available_at||t('開啟先前結果','Open previous result'));view.type='button';view.onclick=()=>readRun(old.id);past.append(view);}li.append(past);}$('researchRuns').append(li);}}catch(e){if(version===ticket)err(e);}}
 async function readRun(id){const version=ticket,request=++runRequest;try{const run=await api('research?'+new URLSearchParams({project:selected,kind:'run',id}));if(version!==ticket||request!==runRequest)return;researchRun=run;wikiStamp='';await loadGraph();if(version!==ticket||request!==runRequest)return;revision++;const panel=$('projectResearchResult');panel.replaceChildren(make('h3',run.bundle.lens.query));panel.append(make('p',t('依研究開始時已完成的來源；再次執行會建立新的結果。','Uses sources available at research start. Run again to produce a new result.')));for(const claim of run.result.claims||[]){panel.append(make('p',claim.statement));if(claim.assumptions?.length||claim.invalidating_conditions?.length){const conditions=make('details');conditions.append(make('summary',t('成立與失效條件','Assumptions and limits')));for(const [label,values] of [[t('成立條件：','Assumptions: '),claim.assumptions],[t('失效條件：','Invalidating conditions: '),claim.invalidating_conditions]])for(const value of values||[])conditions.append(make('p',label+value));panel.append(conditions);}}if(run.result.gaps?.length){const gaps=make('details');gaps.className='project-research-gaps';gaps.append(make('summary',t('資料限制與未回答問題','Evidence gaps and unanswered questions')));for(const value of run.result.gaps)gaps.append(make('p',value));panel.append(gaps);}for(const opinion of run.bundle.opinions||[])for(const c of opinion.evidence){const q=make('blockquote',c.quote);q.append(safeLink(c.url,c.published_at||t('日期未知','Date unknown')));panel.append(q);}$('projectResearchQuestion').value=run.bundle.lens.query;}catch(e){if(version===ticket)err(e);}}
 function renderTaxonomy(){
  $('projectTaxonomy').hidden=surface!=='wiki'||!taxonomy||$('wikiProjectLayer').value!=='l1';
  const chosen=$('projectCategory').value,active=(taxonomy?.terms||[]).filter(t=>t.status==='active');
  $('projectCategory').replaceChildren(new Option(t('全部分類','All categories'),''),...active.map(t=>new Option(t.label,t.id)));
  $('projectCategory').value=active.some(t=>t.id===chosen)?chosen:'';
  const term=active.find(t=>t.id===$('projectCategory').value);$('projectCategoryName').value=term?.label||'';
  $('mergeProjectCategory').replaceChildren(new Option(t('選擇分類','Choose category'),''),...active.filter(t=>t.id!==term?.id).map(t=>new Option(t.label,t.id)));
  $('editProjectCategory').hidden=!term;for(const id of ['renameProjectCategory','mergeProjectCategoryButton'])$(id).disabled=wikiBusy();
 }
 async function loadTaxonomy(){renderTaxonomy();}
 async function editCategory(merge){const version=ticket;try{await api('taxonomy',{project:selected,expected_revision:taxonomy.revision_id,term:$('projectCategory').value,...(merge?{merge_into:$('mergeProjectCategory').value}:{label:$('projectCategoryName').value})});if(version!==ticket)return;wikiStamp='';await loadGraph();}catch(e){if(version===ticket)err(e);}}
 $('projectCategory').onchange=()=>{renderTaxonomy();draw();};$('editProjectCategory').onsubmit=e=>{e.preventDefault();editCategory(false);};$('mergeProjectCategoryButton').onclick=()=>{if($('mergeProjectCategory').value)editCategory(true);};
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
  for(const id of ['useHostFolder','projectName','chooseProjectFiles','chooseUploadFolder','chooseFolder','projectPicker'])$(id).disabled=creating||readingFiles;
  $('newFileSummary').textContent=uploadDraft.length?t(`${count} 份可上傳`,`${count} ready to upload`)+(uploadDraft.length>count?t(`，${uploadDraft.length-count} 份無法上傳，詳見清單。`,`; ${uploadDraft.length-count} cannot be uploaded; see the file list.`):''):t('尚未選擇檔案','No files selected');
  $('projectCreateStatus').textContent=readingFiles?t('正在讀取資料夾…','Reading folder…'):creating?t('正在建立專案…','Creating project…'):selectionError||(!$('projectName').value.trim()?t('請填寫專案名稱，或選擇資料夾自動帶入名稱。','Enter a project name, or choose a folder to use its name.'):(host&&!folder)?t('尚未選擇伺服器資料夾。','No server folder selected.'):!host&&!count?t('尚無可上傳的檔案；請選擇 PDF、TXT 或 Markdown。','No uploadable files. Choose PDF, TXT or Markdown.'):host?'':t(`已選擇 ${count} 份檔案，按下「建立並上傳」後才會上傳。`,`${count} files selected. Create and upload sends them to this project.`));
  uploadRows($('newFileList'),uploadDraft,item=>{uploadDraft=uploadDraft.filter(i=>i!==item);render();});
  const managing=!!state&&state.mode==='upload'&&surface==='documents'&&entry==='open',queue=uploadQueues.get(selected)||[],busy=uploading.has(selected),pending=queue.filter(uploadable).length,done=queue.filter(i=>i.phase==='done').length;
  $('projectUploadManager').hidden=!managing;
  $('reconnectProject').hidden=!managing||!state?.imported_project;
  $('reconnectProject').disabled=busy||pending>0||docBusy()||wikiBusy();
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
 let reconnecting=null;
 $('chooseFolder').onclick=()=>{reconnecting=null;$('projectFolderDialog').showModal();browseFolder(folder?.path);};
 $('reconnectProject').onclick=()=>{reconnecting=selected;$('projectFolderDialog').showModal();browseFolder();};
 $('closeFolder').onclick=()=>$('projectFolderDialog').close();
 $('folderUp').onclick=()=>browseFolder(folderPage?.parent);
 $('selectFolder').onclick=async()=>{
  const project=reconnecting,path=folderPage.path,version=ticket;
  try{
   if(project&&!confirm(t('將監測此資料夾，缺少的文件會列為待移除。已發佈的文件圖會保留到手動更新。','Monitor this folder? Missing files will be marked for removal. The published graph remains until a manual update.')+'\n'+path))return;
   const chosen=await api('choose-folder',{path});
   if(version!==ticket||project!==reconnecting)return;
   if(project){
    if(selected!==project)return;
    const result=await api('reconnect',{project,folder_grant:chosen.grant});
    if(version!==ticket)return;
    state=result;$('projectFolderDialog').close();render();return;
   }
   folder=chosen;
   if(!$('projectName').value.trim())$('projectName').value=folder.path.split('/').filter(Boolean).at(-1).slice(0,100);
   $('selectedFolder').textContent=folder.path;$('projectFolderDialog').close();entryMode();
  }catch(e){$('folderError').textContent=e.message;}
 };
 $('projectName').oninput=entryMode;$('projectPicker').onchange=()=>choose($('projectPicker').value);
 $('createProject').onsubmit=async event=>{
  event.preventDefault();if(creating||readingFiles)return;
  if(!$('projectName').value.trim()){uploadView();$('projectName').focus();return;}
  const host=$('useHostFolder').checked;
  if(host?!folder:!uploadDraft.some(uploadable)){err(Error(host?t('請先選擇伺服器資料夾。','Choose a server folder first.'):t('請先選擇可上傳的檔案。','Choose files to upload first.')));return;}
  const existing=host&&catalog.projects.find(p=>p.source===folder.path);
  if(existing){$('openMatching').hidden=false;$('openMatching').onclick=()=>choose(existing.id);err(Error(t('此資料夾已有專案，請開啟已有專案。','This folder already has a project. Open it instead.')));return;}
  const definition={name:$('projectName').value.trim(),mode:host?'host':'upload',...(host?{folder_grant:folder.grant}:{}),news_sources:[]},signature=JSON.stringify(definition);
  if(createToken?.signature!==signature)createToken={signature,id:crypto.randomUUID()};creating=true;uploadView();$('projectError').textContent='';
  let ident;
  try{const value=await api('create',{...definition,request_id:createToken.id});ident=value.id;createToken=null;
   if(!host){uploadQueues.set(ident,uploadDraft);uploadDraft=[];}
   await loadCatalog();await choose(ident);
  }catch(e){err(e);}finally{creating=false;uploadView();}
  if(ident&&!host)await sendUploads(ident);
 };
 $('configureProject').onsubmit=async event=>{event.preventDefault();await action('configure',{news_l1:scopeSelected()});};
 $('projectModel').onchange=render;$('projectWorkers').onchange=()=>{workerPreference=$('projectWorkers').value;render();};$('refreshProjectModels').onclick=loadModels;for(const id of ['crossDocument','candidateLimit'])$(id).onchange=render;$('updateProject').onsubmit=async event=>{event.preventDefault();if(!state||entry==='create'||uploading.has(selected)||!$('projectModel').value)return;$('updateButton').disabled=true;if(surface==='documents')$('projectGraphState').value='live';const value=$('projectWorkers').value;await action(surface==='documents'?'update':'wiki-start',{...(surface==='wiki'?{retry_empty:!!state.published&&state.wiki_opinion_count===0}:{}),model:$('projectModel').value,workers:value==='auto'?'auto':Number(value),cross_document:$('crossDocument').checked,candidate_limit:Number($('candidateLimit').value)});};
 $('cancelUpdate').onclick=()=>action(surface==='documents'?'cancel':'wiki-cancel');
 $('projectProcessingSettings').onclick=()=>$('projectRelationDialog').showModal();$('closeProjectSettings').onclick=()=>$('projectRelationDialog').close();for(const id of ['graphSource','edgeType'])$(id).onchange=draw;$('projectGraphState').onchange=()=>{generation=null;cursor=0;loadGraph();};$('graphSearch').oninput=draw;$('expandProjectScope').onclick=clearGraphSelection;$('graphReset').onclick=()=>fitGraph();
 $('wikiProjectLayer').onchange=()=>{$('researchView').hidden=$('wikiProjectLayer').value!=='l2';wikiStamp='';selectedNode=null;selectedEdge=null;render();loadGraph();loadRuns();};
 $('researchProject').onsubmit=async event=>{event.preventDefault();const version=ticket;try{const project=selected;await api('configure',{project,news_l1:scopeSelected()});if(version!==ticket)return;const job=await api('research',{project,query:$('projectResearchQuestion').value,model:$('projectModel').value,scope_mode:'project'});if(version!==ticket)return;researchJob=job.job_id;$('projectResearchStatus').textContent=t('L2 研究中…','Researching L2…');render();}catch(e){if(version===ticket)err(e);}};
 $('cancelResearch').onclick=async()=>{const version=ticket;try{await api('research-cancel',{project:selected});if(version===ticket){researchRevision++;researchJob=null;state.research_job=null;$('projectResearchStatus').textContent=t('研究已停止，已完成結果保留。','Research stopped; completed results are retained.');render();}}catch(e){err(e);}};
 async function poll(){if(!selected||!state||polling)return;polling=true;const version=ticket,researchVersion=researchRevision;try{const value=await api('status?'+new URLSearchParams({project:selected}));if(version!==ticket)return;if(researchVersion!==researchRevision)value.research_job=state.research_job;state=value;if(docBusy()){try{const activity=await api('progress?'+new URLSearchParams({project:selected}));if(version!==ticket)return;if(activity.job_id===state.semantic_job.id)state.worker_activity=activity;}catch{}}render();if(visible)await loadGraph();if(researchJob){const id=researchJob,job=await api('research?'+new URLSearchParams({project:selected,kind:'job',id}));if(version!==ticket||id!==researchJob)return;if(['completed','failed','cancelled'].includes(job.status)){researchJob=null;state.research_job=null;$('projectResearchStatus').textContent=job.error||statusName(job.status);render();await loadRuns();if(job.payload.run_id)await readRun(job.payload.run_id);}}}catch(e){if(version===ticket)err(e);return false;}finally{polling=false;}}
 for(const [id,side] of [['projectLeftSplit','left'],['projectRightSplit','right']]){let start=null;const bar=$(id);bar.onpointerdown=e=>{start={x:e.clientX,width:$(side==='left'?'projectLeft':'projectRight').getBoundingClientRect().width};bar.setPointerCapture(e.pointerId);};bar.onpointermove=e=>{if(!start)return;const width=Math.max(160,Math.min(480,start.width+(e.clientX-start.x)*(side==='left'?1:-1)));root.style.setProperty('--project-'+side,width+'px');renderer?.width($('projectGraph').clientWidth);};bar.onpointerup=bar.onpointercancel=()=>{start=null;};bar.onkeydown=e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();const width=$(side==='left'?'projectLeft':'projectRight').getBoundingClientRect().width;root.style.setProperty('--project-'+side,Math.max(160,Math.min(480,width+(e.key==='ArrowRight'?20:-20)))+'px');renderer?.width($('projectGraph').clientWidth);};}
 new ResizeObserver(()=>{if(renderer&&visible)renderer.width($('projectGraph').clientWidth).height(Math.max(180,$('projectGraph').clientHeight));}).observe($('projectGraph'));
 window.addEventListener('atlas-language',localize);
 window.AtlasProjects={
  context:metadata,select:choose,settings:()=>$('projectRelationDialog').showModal(),
  async show(mode='documents',id){
   const request=++surfaceRequest,switched=surface!==mode;
   const current=()=>visible&&request===surfaceRequest;
   visible=true;closeFileTip();
   // On the same layer, display the existing controls and renderer immediately.
   // poll() will reconcile the graph from the last generation and cursor.
   if(switched){
    selectedNode=null;selectedEdge=null;
    currentReader().replaceChildren(make('h3',t('原文與關聯','Sources and relations')));
    surface=mode;graphRequest++;generation=null;cursor=0;wikiStamp='';
    nodes.clear();edges.clear();rendered.clear();draw();render();
   }else if(!id||id===selected){
    if(drawPending)draw();else syncGraphAnimation();
   }
   await ready;
   if(!current())return;
   if(mode==='wiki'){
    await loadCatalog();
    if(!current())return;
   }
   if(id&&id!==selected){
    await choose(id);
    return;
   }
   if(mode==='wiki')sourceChoices();
   await stateChecks.refresh();
   if(!current())return;
   if(mode==='wiki'){loadRuns();loadTaxonomy();}
  },
  hide(){
   closeFileTip();surfaceRequest++;graphRequest++;visible=false;
   stateChecks?.changed();projectFocus?.clear();renderer?.pauseAnimation();
   for(const r of readers.values())r.chat?.setVisible?.(false);
  }
 };
 async function loadModels(){
  if(modelsLoading)return;modelsLoading=true;modelError='';render();const old=$('projectModel').value;let m={models:[]};
  try{const r=await fetch('/api/wiki/models');const value=await r.json();if(!r.ok)throw Error(value.error);m=value;}catch(error){modelError=error.message||String(error);}finally{
   $('projectModel').replaceChildren(new Option(t('選擇模型','Choose model'),''),...(m.models||[]).map(m=>new Option(m.name||m.id,m.id)));
   $('projectModel').value=(m.models||[]).some(m=>m.id===old)?old:m.default_model||m.models?.[0]?.id||'';modelsLoading=false;render();
  }
 }
 // Translate the shell before catalog/model reads; network latency must not
 // expose the template's Chinese labels inside an English workbench.
 localize();
 const ready=(async()=>{try{loadModels();await loadCatalog();let id=new URLSearchParams(location.search).get('project');try{id=id||localStorage.getItem('stocknexus.activeProject');}catch{}if(ticket===0)await choose(catalog.projects.some(p=>p.id===id)?id:NEW_PROJECT);localize();}catch(e){err(e);}})();stateChecks=window.AtlasPolling.create({poll,enabled:()=>!!selected&&!!state,foreground:()=>visible,active:()=>docBusy()||wikiBusy()||!!researchJob||['queued','running'].includes(state?.research_job?.status)});stateChecks.start();
})();
