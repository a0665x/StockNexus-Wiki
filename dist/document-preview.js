/* PDF drafts stay separate from the saved collection until the user applies them. */
(() => {
  const dialog = document.getElementById('documentPreview');
  if (!dialog) return;
  const element = id => document.getElementById(id);
  const make = (tag,text) => {
    const node=document.createElement(tag);
    node.textContent=text;
    return node;
  };
  const form = document.getElementById('importDocuments');
  let draft = null, selected = null, history = [], running = false, job = null, monitor = 0, jobsSignature = '';
  const t=(zh,en)=>window.AtlasI18n?.language()==='en'?en:zh;
  const task=value=>{if(window.parent!==window)window.parent.postMessage({documentTask:value},location.origin);};
  const storageKey = () => form.elements.collection.value+'/'+form.elements.source.value;
  let draftKey = '';
  const database = new Promise((resolve,reject) => {
    const request=indexedDB.open('stocknexus-document-drafts',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('drafts');
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
  async function persist(remove=false) {
    const db=await database;
    await new Promise((resolve,reject) => {
      const transaction=db.transaction('drafts','readwrite');
      const store=transaction.objectStore('drafts');
      if(remove)store.delete(draftKey);else store.put(draft,draftKey);
      transaction.oncomplete=resolve;transaction.onerror=()=>reject(transaction.error);
    });
  }
  let statusMessage='';
  function notify(message) {statusMessage=message;element('previewStatus').textContent=typeof message==='function'?message():message;}
  function snapshot() {
    history.push(structuredClone(draft));
    if(history.length>10)history.shift();
  }
  function members() {
    for(const doc of draft.records.filter(row=>row.kind==='document')) {
      const descendants=new Set([doc.id]);
      let changed=true;
      while(changed){
        changed=false;
        for(const row of draft.records){
          if(descendants.has(row.parent_id)&&!descendants.has(row.id)){
            descendants.add(row.id);
            changed=true;
          }
        }
      }
      doc.members=draft.records.filter(row=>row.id!==doc.id&&descendants.has(row.id)).map(row=>row.id);
    }
  }
  async function changed() {
    draft.edited=true;
    members();
    render();
    try{
      await persist();
    }catch{
      notify('草稿儲存失敗，請下載 JSONL 備份。');
    }
  }
  function activeDocument(row) {
    const index=new Map(draft.records.map(item=>[item.id,item]));
    let current=row;
    while(current?.parent_id)current=index.get(current.parent_id);
    return current;
  }
  function original(row) {
    const doc=activeDocument(row);
    return '/api/documents/original?'+new URLSearchParams({collection:draft.collection,sha256:doc.original_sha256})+'#page='+(row.locator?.page||1);
  }
  function render() {
    element('applyPreview').disabled=running||!draft;
    element('downloadPreview').disabled=!draft;
    if(!draft)return;
    const chapters=element('previewChapter'), old=chapters.value;
    chapters.replaceChildren();
    const index=new Map(draft.records.map(row=>[row.id,row]));
    for(const row of draft.records.filter(row=>['document','section'].includes(row.kind))) {
      let depth=0, parent=index.get(row.parent_id);
      while(parent){depth++;parent=index.get(parent.parent_id);}
      chapters.add(new Option('　'.repeat(depth)+row.title,row.id));
    }
    if(index.has(old))chapters.value=old;
    const passages=draft.records.filter(row=>row.kind==='passage'&&row.parent_id===chapters.value);
    if(!passages.some(row=>row.id===selected))selected=passages[0]?.id;
    const list=element('previewPassages');list.replaceChildren();
    for(const row of passages){
      const button=make('button',row.title+' · p. '+row.locator.page+(row.locator.page_end!==row.locator.page?'–'+row.locator.page_end:''));
      button.type='button';button.className='preview-passage';button.setAttribute('aria-pressed',String(selected===row.id));
      button.onclick=()=>{selected=row.id;render();};list.append(button);
    }
    const row=index.get(selected), owner=activeDocument(index.get(chapters.value));
    element('previewEditor').hidden=!row;
    element('previewEmpty').hidden=!!row;
    element('previewCount').textContent=draft.records.filter(row=>row.kind==='document').length+' 份文件 · '+draft.records.filter(row=>row.kind==='section').length+' 章節 · '+draft.records.filter(row=>row.kind==='passage').length+' 段落';
    element('previewDate').value=owner?.published_at||'';
    element('previewPeriod').value=owner?.reporting_period||'';
    if(row){
      element('passageTitle').value=row.title;element('passageText').value=row.text;
      element('passageTopics').value=(row.topics||[]).join(', ');
      element('passageInstruments').value=(row.instruments||[]).join(', ');
      element('passageOriginal').href=original(row);
      element('passageMethod').textContent=row.extraction==='model-grouped-original-text'?'AI 語意整理':'原文段落／手動調整';
      element('mergePassage').disabled=running||passages.at(-1)?.id===row.id;
    }
    element('undoPassage').disabled=running||!history.length;
    element('semanticPassages').disabled=running;
    for(const id of ['splitPassage','savePassage','applyPreview','previewChapter','documentModel','previewDate','previewPeriod','passageTitle','passageTopics','passageInstruments'])element(id).disabled=running;
    element('stopDocumentProcessing').hidden=!running;
    element('closePreview').disabled=false;
    element('previewStatus').classList.toggle('document-working',running);
    element('documentProcessArt').hidden=!running;
    const warningList=element('previewWarnings');warningList.replaceChildren();
    for(const warning of draft.warnings||[])warningList.append(make('p',warning.filename+' · p. '+warning.page+' · '+warning.reason));
    element('previewWarningDetails').hidden=!(draft.warnings||[]).length;
  }
  function split() {
    const row=draft.records.find(item=>item.id===selected), field=element('passageText');
    const utf16=field.selectionStart, start=Array.from(field.value.slice(0,utf16)).length;
    const chars=Array.from(row.text);
    if(!start||start>=chars.length){notify('請在原文中點選拆分位置。');return;}
    snapshot();
    const pieces=[[0,start],[start,chars.length]].map(([from,to],i)=>{
      const spans=row.locator.spans.filter(span=>span.end>from&&span.start<to).map(span=>({...span,start:Math.max(span.start,from)-from,end:Math.min(span.end,to)-from}));
      const text=chars.slice(from,to).join('');
      return {...structuredClone(row),id:i?row.id+'-s'+start:row.id,text,title:i?text.trim().replace(/\s+/g,' ').slice(0,110):row.title,
        locator:{...row.locator,page:spans[0].page,page_end:spans.at(-1).page,spans},extraction:'manual-split'};
    });
    if(draft.records.some(item=>item.id===pieces[1].id)){history.pop();notify('此拆分位置已存在，請選擇另一處。');return;}
    draft.records.splice(draft.records.indexOf(row),1,...pieces);changed();notify('已依選取位置拆分。');
  }
  function merge() {
    const row=draft.records.find(item=>item.id===selected);
    const peers=draft.records.filter(item=>item.kind==='passage'&&item.parent_id===row.parent_id);
    const next=peers[peers.indexOf(row)+1];if(!next)return;
    if(Array.from(row.text+next.text).length+2>120000){notify('段落過長，請保留分段。');return;}
    snapshot();const offset=Array.from(row.text).length+2;
    row.text+='\n\n'+next.text;
    row.locator.spans.push(...next.locator.spans.map(span=>({...span,start:span.start+offset,end:span.end+offset})));
    row.locator.page_end=next.locator.page_end;row.extraction='manual-merge';
    row.topics=[...new Set([...(row.topics||[]),...(next.topics||[])])];
    if('instruments' in row||'instruments' in next)row.instruments=[...new Set([...(row.instruments||[]),...(next.instruments||[])])];
    draft.records=draft.records.filter(item=>item!==next);changed();notify('已與下一段合併。');
  }
  async function jobRequest(path,body) {
    const response=await fetch('/api/documents/'+path,body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    const result=await response.json();if(!response.ok)throw Error(result.error==='An overlapping document already has an active draft'?t('這份文件已有整理工作，請從背景清單查看。','This document already has a processing job. Open it in the background list.'):result.error||response.status);
    if(body&&window.parent!==window)window.parent.postMessage({documentTasksChanged:true},location.origin);
    return result;
  }
  async function follow(id) {
    const ticket=++monitor;job=id;running=true;render();notify(()=>t('正在讀取背景工作…','Loading background job…'));
    let since='',terminal=false;
    try{
      while(ticket===monitor){
        const value=await jobRequest('jobs?'+new URLSearchParams({id,since}));
        if(ticket!==monitor)return;
        if(!value.unchanged){
          draft={...value.draft,jobId:id};draftKey=draft.collection+'/'+draft.source;
          since=value.updated_at;members();render();
          try{await persist();}catch{element('modelStatus').textContent=t('瀏覽器無法保存草稿，背景進度仍保存在伺服器。','Browser draft storage is unavailable. Background checkpoints remain on the server.');}
        }
        const active=['queued','running'].includes(value.status);
        notify(()=>{
          const state={queued:t('等待背景整理','Waiting for background processing'),running:t('AI 語意整理','AI semantic grouping'),completed:t('整理完成，請核對後匯入圖譜','Ready to review and import'),cancelled:t('已停止，已完成段落保留','Stopped; completed passages retained'),failed:t('整理失敗，可續作','Processing failed; resumable'),interrupted:t('服務曾中斷，可續作','Service interrupted; resumable')};
          return (state[value.status]||value.status)+` · ${value.done}/${value.total}`+(value.error?' · '+value.error:'');
        });
        if(!active){terminal=true;break;}
        await new Promise(resolve=>setTimeout(resolve,1500));
      }
    }catch(error){if(ticket===monitor)notify(()=>error.message+' · '+t('背景工作可能仍在執行，請重新讀取工作','The background job may still be running. Reload its status.'));}
    finally{if(ticket===monitor){if(terminal){running=false;job=null;}render();refreshJobs();}}
  }
  async function semantic() {
    if(running)return;
    running=true;snapshot();render();
    try{
      members();
      const result=await jobRequest('jobs',{...draft,model:element('documentModel').value||undefined});
      draft.jobId=result.id;follow(result.id);refreshJobs();
    }catch(error){running=false;render();notify(error.message);}
  }
  async function refreshJobs(){
    try{
      const result=await jobRequest('jobs'),list=element('documentJobs');
      const signature=JSON.stringify([window.AtlasI18n?.language(),result.jobs]);if(signature===jobsSignature)return;jobsSignature=signature;list.replaceChildren();
      for(const item of result.jobs.filter(j=>j.status!=='archived').slice(0,20)){
        const row=make('div',''),button=make('button',item.collection+' / '+item.source+(item.label?' · '+item.label:'')+' · '+({queued:t('排隊中','Queued'),running:t('整理中','Processing'),completed:t('待核對','Ready to review'),cancelled:t('已停止','Stopped'),failed:t('失敗，可續作','Failed · resume'),interrupted:t('已中斷','Interrupted')}[item.status]||item.status)+` · ${item.done}/${item.total}`);
        button.type='button';button.classList.toggle('document-working',['queued','running'].includes(item.status));
        button.onclick=async()=>{history=[];dialog.showModal();await follow(item.id);};row.append(button);
        if(['failed','interrupted','cancelled'].includes(item.status)){
          const resume=make('button',t('續作','Resume'));resume.type='button';
          resume.onclick=async()=>{resume.disabled=true;try{await jobRequest('jobs',{job_id:item.id});dialog.showModal();follow(item.id);}catch(error){element('importStatus').textContent=error.message;}finally{resume.disabled=false;refreshJobs();}};row.append(resume);
        }
        if(!['queued','running'].includes(item.status)){
          const dismiss=make('button',t('封存','Archive'));dismiss.type='button';
          dismiss.onclick=async()=>{try{await jobRequest('job-archive',{id:item.id});refreshJobs();}catch(error){element('importStatus').textContent=error.message;}};row.append(dismiss);
        }
        list.append(row);
      }
    }catch(error){element('documentJobs').textContent=t('無法讀取背景工作：','Cannot read background jobs: ')+error.message;}
  }
  async function loadModels() {
    try{
      const response=await fetch('/api/documents/models'), result=await response.json();
      if(!response.ok)throw Error(result.error);
      const select=element('documentModel');select.replaceChildren();
      for(const model of result.models||[])select.add(new Option(model.name||model.id,model.id));
      if([...select.options].some(option=>option.value===result.default_model))select.value=result.default_model;
      if(draft)render();
    }catch(error){element('modelStatus').textContent=error.message;}
  }
  element('previewChapter').onchange=()=>{selected=null;render();};
  element('splitPassage').onclick=split;element('mergePassage').onclick=merge;
  element('undoPassage').onclick=()=>{draft=history.pop();changed();};
  element('savePassage').onclick=()=>{
    const row=draft.records.find(item=>item.id===selected), title=element('passageTitle').value.trim();
    const instruments=element('passageInstruments').value.split(/[,，\s]+/).filter(Boolean).map(value=>value.toUpperCase());
    if(!title||instruments.some(value=>!/^[A-Z][A-Z0-9_-]{1,15}:[A-Z0-9][A-Z0-9.\-]{0,19}$/.test(value))){notify('請填寫標題及完整股票代號，例如 NASDAQ:NVDA。');return;}
    snapshot();row.title=title;row.instruments=[...new Set(instruments)];row.topics=element('passageTopics').value.split(/[,，]/).map(value=>value.trim()).filter(Boolean);
    changed();notify('段落標記已儲存。');
  };
  for(const [id,field] of [['previewDate','published_at'],['previewPeriod','reporting_period']])element(id).onchange=()=>{
    snapshot();const doc=activeDocument(draft.records.find(row=>row.id===element('previewChapter').value));
    if(element(id).value)doc[field]=element(id).value;else delete doc[field];changed();
  };
  element('semanticPassages').onclick=semantic;
  element('stopDocumentProcessing').onclick=async()=>{
    if(!job)return;
    notify(()=>t('正在停止…','Stopping…'));
    try{await jobRequest('job-cancel',{id:job});}catch(error){notify(error.message);}
  };
  element('closePreview').onclick=()=>dialog.close();
  element('downloadPreview').onclick=()=>{
    members();const blob=new Blob([draft.records.map(row=>JSON.stringify(row)).join('\n')+'\n'],{type:'application/x-ndjson'});
    const url=URL.createObjectURL(blob), link=document.createElement('a');link.href=url;link.download='records.jsonl';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  element('applyPreview').onclick=async()=>{
    running=true;render();notify('正在驗證並匯入…');
    try{
      members();await window.AtlasDocumentImport(draft.records,draft.collection,draft.source);
      if(draft.jobId)await jobRequest('job-archive',{id:draft.jobId});
      await persist(true);refreshJobs();dialog.close();element('resumeDocumentDraft').hidden=true;
    }catch(error){notify(error.message);}finally{running=false;render();}
  };
  element('resumeDocumentDraft').onclick=async()=>{
    const db=await database;
    const request=db.transaction('drafts').objectStore('drafts').get(storageKey());
    request.onsuccess=()=>{if(request.result){draft=request.result;draftKey=storageKey();history=[];render();dialog.showModal();if(draft.jobId&&!draft.edited)follow(draft.jobId);}else element('resumeDocumentDraft').hidden=true;};
  };
  window.AtlasDocumentPreview={
    async prepare(files,collection,source,status,auto=true) {
      ++monitor;running=false;job=null;
      const records=[],warnings=[];draftKey=collection+'/'+source;
      const taskId='pdf-upload:'+collection+'/'+source;
      task({id:taskId,status:'running',label:collection+' / '+source});
      try{
      for(let i=0;i<files.length;i++){
        task({id:taskId,status:'running',label:files[i].name,done:i,total:files.length});
        status.textContent='解析 PDF '+(i+1)+' / '+files.length+' · '+files[i].name;
        const response=await fetch('/api/documents/prepare?'+new URLSearchParams({collection,filename:files[i].name}),{
          method:'POST',headers:{'Content-Type':'application/pdf'},body:files[i]});
        const result=await response.json();if(!response.ok)throw Error(result.error);
        records.push(...result.records);warnings.push(...result.warnings.map(item=>({...item,filename:files[i].name})));
      }
      if(new Set(records.map(row=>row.id)).size!==records.length)throw Error('本批次有重複檔名，請分開來源匯入。');
      draft={records,warnings,collection,source};history=[];selected=null;
      render();
      dialog.showModal();
      try{
        await persist();
        element('resumeDocumentDraft').hidden=false;
      }catch{
        notify('草稿儲存失敗，請下載 JSONL 備份。');
      }
      status.textContent=t('PDF 已解析，預設使用 AI 在背景整理語意節點。','PDF extracted. AI is organizing semantic nodes in the background.');
      if(auto)await semantic();else status.textContent=t('預覽已準備，尚未啟動 AI。','Preview ready. AI has not started.');
      }finally{task({id:taskId,remove:true});}
    }
  };
  window.addEventListener('message',event=>{
    if(event.origin!==location.origin||event.source!==window.parent||!/^[a-f0-9]{32}$/.test(event.data?.documentJob||''))return;
    history=[];dialog.showModal();follow(event.data.documentJob);
  });
  loadModels();refreshJobs();setInterval(refreshJobs,6000);
  window.addEventListener('atlas-language',()=>{if(typeof statusMessage==='function')notify(statusMessage);jobsSignature='';refreshJobs();});
  database.then(db=>{
    const request=db.transaction('drafts').objectStore('drafts').count();
    request.onsuccess=()=>{element('resumeDocumentDraft').hidden=!request.result;};
  }).catch(()=>{});
})();
