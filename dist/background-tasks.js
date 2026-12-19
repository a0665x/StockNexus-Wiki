/* One global task readout. View changes never own or cancel server jobs. */
(() => {
  const header=document.getElementById('workbenchHeader');if(!header)return;
  const t=(zh,en)=>window.AtlasI18n.language()==='en'?en:zh;
  const box=document.createElement('details');box.id='backgroundTasks';box.dataset.ownI18n='true';
  const summary=document.createElement('summary'), badge=document.createElement('span'), viewport=document.createElement('span'), rail=document.createElement('span');
  badge.className='task-badge';viewport.className='task-viewport';rail.className='task-rail';viewport.append(rail);summary.append(badge,viewport);
  const list=document.createElement('ul');list.className='task-list';
  box.append(summary,list);header.insertBefore(box,document.getElementById('language'));
  let checked=false,remote=[],arena=[],local=new Map(),unavailable=[],index=0,items=[],paused=false,polling=false,painted='';
  const active=new Set(['queued','running','preparing','debating','judging','reviewing','observing','stopping']);
  const modes={wiki:'modeWiki',research:'modeWiki',documents:'modeDocuments',project:'modeDocuments',
    arena:'modeArena',news:'modeNetwork',snapshot:'modeNetwork',graph:'modeNetwork',saving:'modeNetwork'};
  let courtBusy=false;
  function markButtons(tasks){
    const working=new Set(tasks.filter(x=>active.has(x.status)).map(x=>
      x.kind==='chat'?(x.view==='wiki'?'modeWiki':'modeNetwork'):modes[x.kind]));
    if(courtBusy)working.add('modeArena');
    for(const id of new Set(Object.values(modes))){
      const b=document.getElementById(id);
      if(!b)continue;
      const busy=working.has(id);
      if(busy)b.setAttribute('aria-busy','true');else b.removeAttribute('aria-busy');
      if(busy)b.setAttribute('aria-description',t('背景工作進行中','Background work in progress'));
      else b.removeAttribute('aria-description');
    }
  }
  const names=()=>({snapshot:t('載入快照','Loading snapshot'),project:t('Project 研究','Project research'),chat:t('對話回覆','Chat reply'),saving:t('儲存圖譜','Saving graph'),news:t('搜尋新聞','Fetching news'),graph:t('生成關聯圖譜','Building graph'),wiki:'LLM Wiki',research:t('Wiki 研究','Wiki research'),documents:t('整理文件','Preparing documents'),arena:t('資訊辯論場','Information Debate Arena')});
  const states=()=>({queued:t('排隊中','Queued'),running:t('進行中','Running'),failed:t('失敗，可重試','Failed · retry available'),interrupted:t('已中斷，可續作','Interrupted · resumable'),stopping:t('停止中','Stopping')});
  function line(item){return [names()[item.kind]||item.kind,item.labels?t(...item.labels):item.label,states()[item.status]||states().running,item.total?`${item.done||0}/${item.total}`:'',item.started_at?Math.max(0,Math.floor((Date.now()-item.started_at)/1000))+t(' 秒',' s'):''].filter(Boolean).join(' · ');}
  function open(item){
    if(item.kind==='project'){window.AtlasDocuments?.openProject(item.project);return;}
    if(item.kind==='chat'){document.getElementById(item.view==='wiki'?'modeWiki':'modeNetwork').click();const ready=item.view==='wiki'?window.AtlasWiki.show():Promise.resolve();ready.then(()=>document.getElementById(item.view==='wiki'?'wikichatTab':'chatTab')?.click());}
    else if(item.kind==='documents'){if(item.id.startsWith('documents:'))window.AtlasDocuments?.openJob(item.id.slice(10));else window.AtlasDocuments?.show();}
    else if(item.kind==='arena')document.getElementById('modeArena').click();
    else if(item.instrument){
      document.getElementById('modeWiki').click();
      window.AtlasWiki.show().then(()=>window.AtlasWiki.selectInstrument(item.instrument));
    }else document.getElementById('modeNetwork').click();
  }
  function draw(){
    items=[...local.values(),...remote,...arena];
    const runtime=window.AtlasRuntime?.activity?.();
    if(runtime?.search)items.push({id:'news',kind:'news',label:runtime.search_ticker||runtime.ticker,status:'running'});
    if(runtime?.relations||runtime?.root_search)items.push({id:'graph',kind:'graph',label:runtime.ticker,status:'running'});
    if(runtime?.saving)items.push({id:'saving',kind:'saving',label:runtime.ticker,status:'running'});
    markButtons(items);
    const signature=JSON.stringify([window.AtlasI18n.language(),checked,items,unavailable,items.some(x=>x.started_at)?Math.floor(Date.now()/1000):0]);
    if(signature===painted)return;painted=signature;
    const running=items.filter(x=>active.has(x.status)).length;
    const incomplete=!!unavailable.length,checking=!checked&&!items.length;
    badge.textContent=running?String(running):incomplete||items.length?'!':checking?'…':'✓';
    badge.classList.toggle('is-unknown',incomplete);
    const warning=incomplete?t('部分工作狀態暫時無法讀取','Some task statuses are unavailable'):checking?t('正在確認背景工作…','Checking background tasks…'):'';
    badge.title=warning;badge.classList.toggle('is-running',running>0);
    summary.setAttribute('aria-label',(warning?warning+' · ':'')+t(`背景工作 ${running} 項執行中，展開查看`,`Background tasks: ${running} running. Expand to inspect`));
    rail.replaceChildren();list.replaceChildren();
    for(const item of items){
      const row=document.createElement('span');row.className='task-ticker-row';row.textContent='• '+line(item);rail.append(row);
      const li=document.createElement('li'),button=document.createElement('button');button.type='button';button.textContent=line(item);button.title=item.detail||'';
      button.onclick=()=>{box.open=false;open(item);};li.append(button);list.append(li);
    }
    if(!items.length){const row=document.createElement('span');row.className='task-ticker-row';row.textContent=warning||t('目前沒有背景工作','No background tasks');rail.append(row);const li=document.createElement('li');li.textContent=row.textContent;list.append(li);}
    if(unavailable.length&&items.length){const li=document.createElement('li');li.textContent=t('狀態暫時無法更新：','Status temporarily unavailable: ')+unavailable.join(', ');list.append(li);}
    index%=Math.max(items.length,1);rail.style.transform=`translateY(${-index*24}px)`;checks.changed();
  }
  async function poll(){
    if(polling)return;polling=true;
    const read=async url=>{
      const response=await fetch(url,{signal:AbortSignal.timeout(8000),priority:'low'});
      if(!response.ok)throw Error(response.status);
      if(url==='/api/arena/runs')window.AtlasArenaShell?.checkRevision?.(response.headers?.get?.('X-Arena-Revision'));
      return response.json();
    };
    const results=await Promise.allSettled([read('/api/tasks'),read('/api/arena/runs')]);
    unavailable=[];
    checked=true;
    if(results[0].status==='fulfilled'&&Array.isArray(results[0].value?.tasks))remote=results[0].value.tasks;
    else{remote=[];unavailable.push(t('Wiki／文件','Wiki / documents'));}
    if(results[1].status==='fulfilled'&&Array.isArray(results[1].value?.runs??results[1].value)){
      const value=results[1].value;
      arena=(Array.isArray(value)?value:value.runs||[]).filter(r=>active.has(r.status)).map(r=>({id:'arena:'+r.id,kind:'arena',status:r.status,label:r.topic||r.instrument}));
    }else{arena=[];unavailable.push('Arena');}
    polling=false;draw();return unavailable.length===0;
  }
  const checks=window.AtlasPolling.create({poll,active:()=>items.some(x=>active.has(x.status)),activeInterval:6000});
  window.AtlasBackgroundTasks={set(task){local.set(task.id,task);draw();},remove(id){local.delete(id);draw();},refresh:()=>checks.refresh(),draw};
  window.addEventListener('message',event=>{
    const activity=event.data?.arenaActivity;
    if(activity&&event.origin===location.origin&&event.source===document.querySelector('#arenaPanel iframe')?.contentWindow){
      courtBusy=activity.busy===true;
      if(activity.run&&!active.has(activity.status))arena=arena.filter(x=>x.id!=='arena:'+activity.run);
      draw();return;
    }
    const frame=document.querySelector('#documentsPanel iframe');
    if(event.origin!==location.origin||event.source!==frame?.contentWindow)return;
    if(event.data?.documentTasksChanged){checks.refresh();return;}
    if(!event.data?.documentTask)return;
    const task=event.data.documentTask;
    if(task.remove)local.delete(task.id);else local.set(task.id,{...task,kind:'documents'});draw();
  });
  for(const type of ['mouseenter','focusin'])box.addEventListener(type,()=>paused=true);
  for(const type of ['mouseleave','focusout'])box.addEventListener(type,()=>paused=false);
  window.addEventListener('atlas-language',draw);
  setInterval(()=>{if(!document.hidden&&!paused&&!box.open&&items.length>1&&!matchMedia('(prefers-reduced-motion: reduce)').matches){index=(index+1)%items.length;rail.style.transform=`translateY(${-index*24}px)`;}},3500);
  setInterval(()=>{if(!document.hidden)draw();},2500);checks.start({immediate:true});draw();
})();
