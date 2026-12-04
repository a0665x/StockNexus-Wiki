/* Document sources are read from SQLite independently of market feeds. */
(() => {
  const byId = id => document.getElementById(id);
  const picker = byId('documentCollection');
  if (!picker) return;
  const launcher = byId('documentLauncher');
  const choices = byId('documentChoices');
  const params = new URLSearchParams(location.search);
  const stockField = byId('documentInstrument');
  // A link from News suggests a symbol; navigation never opts into L1 maintenance.
  if (stockField && params.get('instrument')) stockField.placeholder=params.get('instrument');
  const stock=()=>stockField?.value.trim().toUpperCase() || '';
  const importLink=document.querySelector('a[href="/documents#importDocuments"]');
  function updateImportLink(){
    const instrument=window.AtlasWikiContext?.confirmedSearch?.().instrument;
    if(importLink) importLink.href='/documents'+(instrument?'?'+new URLSearchParams({instrument}):'')+'#importDocuments';
  }
  for(const event of ['focus','pointerdown','click','contextmenu'])importLink?.addEventListener(event,updateImportLink);
  const nodeKey = (source,id) => source + '/' + id;
  const key = node => nodeKey(node.source,node.id);
  const make = (tag,text) => {
    const elem = document.createElement(tag);
    if (text !== undefined) elem.textContent = text;
    return elem;
  };
  async function read(parameters) {
    const response = await fetch('/api/documents?' + new URLSearchParams(parameters));
    const payload = await response.json();
    if (!response.ok) throw Error(payload.error || String(response.status));
    return payload;
  }
  let collections = [], nodes = [], graph, selected, reading = 0, loadTicket = 0;
  let catalogTicket = 0, catalogSignature;
  let focusedDocumentNodes = null;
  function notifyWiki(){
    try{localStorage.setItem('stocknexus.documentImport',String(Date.now()));}catch{/* Storage may be disabled. */}
  }
  function fail(error) {
    (byId('counts') || choices).textContent = error.message;
  }
  function listChoices(enabled) {
    choices.replaceChildren();
    const collection = collections.find(item => item.id === picker.value);
    for (const [source,count] of Object.entries(collection?.sources || {})) {
      const box = make('input'), label = make('label');
      box.type = 'checkbox'; box.value = source; box.checked = enabled.has(source);
      box.onchange = () => {
        if (launcher) {
          if (box.checked) {
            box.checked = false;
            const instrument=window.AtlasWikiContext?.confirmedSearch?.().instrument;
            location.assign('/documents?' + new URLSearchParams({collection:picker.value,source,...(instrument?{instrument}:{})}));
          }
        } else render();
      };
      label.append(box,document.createTextNode(' '+source+' ('+count+')'));
      choices.append(label);
      if (!launcher) {
        const bindings=collection.bindings?.[source] || [];
        if(bindings.length)choices.append(make('small','股票 L1 · '+bindings.join('、')));
        const bind=make('button','將 '+source+' 納入指定股票 L1');
        bind.type='button';
        bind.onclick=async()=>{
          const instrument=stock(), status=byId('importStatus');
          if(!instrument){status.textContent='請先填寫股票代號，例如 NASDAQ:NVDA。';stockField.focus();return;}
          bind.disabled=true;
          try{
            const response=await fetch('/api/documents/bind?'+new URLSearchParams({collection:picker.value,source,instrument}),{method:'POST'});
            const result=await response.json();
            if(!response.ok)throw Error(result.error || String(response.status));
            notifyWiki();
            status.textContent=source+' 已納入 '+instrument+' 的全局增量更新。';
            await refresh(true);
          }catch(error){status.textContent=error.message;}
          finally{bind.disabled=false;}
        };
        choices.append(bind);
      }
    }
  }
  function clearDetails() {
    selected = null; ++reading;
    byId('details').replaceChildren(make('h2','節點詳情'),make('p','點選目錄或圖上的節點。'));
  }
  function show(node, highlight, historical=false) {
    selected = key(node);
    const ticket = ++reading, panel = byId('details');
    let current = node;
    const index = new Map(nodes.map(n => [key(n),n]));
    while (!historical && !current.path && current.parent_id && index.has(nodeKey(current.source,current.parent_id))) {
      current = index.get(nodeKey(current.source,current.parent_id));
    }
    panel.replaceChildren(make('h2',node.title), make('p',[node.source,node.kind,node.layer,'v'+node.revision].filter(Boolean).join(' · ')));
    panel.append(make('p', [current.path,node.locator?.heading,node.locator?.page && 'p. '+node.locator.page,
      node.locator?.line && 'L'+node.locator.line].filter(Boolean).join(' · ')),
      make('p',node.published_at || '日期未知'));
    const digest=node.original_sha256 || current.original_sha256;
    if(digest){
      const original=make('a','開啟原 PDF · p. '+(node.locator?.page||1));
      original.href='/api/documents/original?'+new URLSearchParams({collection:picker.value,sha256:digest})+'#page='+(node.locator?.page||1);
      original.target='_blank';original.rel='noopener';panel.append(original);
    }
    if(node.instruments?.length)panel.append(make('p',node.instruments.join('、')));
    if(node.topics?.length)panel.append(make('p',node.topics.join('、')));
    if(!historical&&nodes.some(child=>child.source===node.source&&child.parent_id===node.id)){
      const expand=make('button','展開此章節與段落');expand.onclick=()=>{
        focusedDocumentNodes=new Set([key(node)]);let changed=true;
        while(changed){changed=false;for(const child of nodes)if(focusedDocumentNodes.has(nodeKey(child.source,child.parent_id))&&!focusedDocumentNodes.has(key(child))){focusedDocumentNodes.add(key(child));changed=true;}}
        byId('documentGranularity').value='all';byId('documentSearch').value='';byId('documentOverview').hidden=false;render();
      };panel.append(expand);
    }
    if (node.question) panel.append(make('p',node.question));
    if (node.text) {
      const body=make('pre',node.text);
      if(highlight){
        const chars=Array.from(node.text), {start,end}=highlight;
        if(Number.isInteger(start)&&Number.isInteger(end)&&start>=0&&start<end&&end<=chars.length){
          body.replaceChildren(chars.slice(0,start).join(''),make('mark',chars.slice(start,end).join('')),chars.slice(end).join(''));
        }
      }
      panel.append(body);
    }
    for (const link of node.links || []) {
      const source = link.source || node.source;
      const target = index.get(nodeKey(source,link.id));
      const button = make('button', link.type+' → '+(target?.title || link.id)+(link.revision?' · v'+link.revision:''));
      button.onclick = async () => {
        if (!link.revision) { if (target) show(target); return; }
        try {
          const result = await read({collection:picker.value,source,id:link.id,revision:link.revision});
          if (ticket===reading) show({...result.record,source,revision:result.revision},null,true);
        } catch(error) { if(ticket===reading) fail(error); }
      };
      panel.append(button);
      if (link.rationale) panel.append(make('p', '關聯依據：' + link.rationale));
    }
    if(node.kind==='passage'&&node.topics?.length&&!historical){
      const rootOf=record=>{
        let current=record;
        while(current.parent_id&&index.has(nodeKey(current.source,current.parent_id)))current=index.get(nodeKey(current.source,current.parent_id));
        return key(current);
      };
      const root=rootOf(node);
      const candidates=nodes.filter(other=>other.kind==='passage'&&rootOf(other)!==root&&
        other.topics?.some(topic=>node.topics.includes(topic))&&
        !(node.links||[]).some(link=>link.id===other.id&&(link.source||node.source)===other.source)).slice(0,8);
      if(candidates.length)panel.append(make('h3','其他文件的相同議題'));
      for(const other of candidates){
        const topics=other.topics.filter(topic=>node.topics.includes(topic));
        const view=make('button',other.title);view.onclick=()=>show(other);panel.append(view);
        panel.append(make('p','共同議題 · '+topics.join('、')));
        const connect=make('button','建立議題關聯');connect.onclick=async()=>{
          connect.disabled=true;
          const {source,revision,...record}=node;
          record.links=[...(record.links||[]),{type:'related',source:other.source,id:other.id,
            rationale:'兩段原文的共同議題標記為 '+topics.join('、')+'。來源頁碼分別為 '+(node.locator?.page||'未知')+' 與 '+(other.locator?.page||'未知')+'。'}];
          try{
            const response=await fetch('/api/documents/import?'+new URLSearchParams({collection:picker.value,source,mode:'apply'}),
              {method:'POST',headers:{'Content-Type':'application/x-ndjson'},body:JSON.stringify(record)});
            const result=await response.json();if(!response.ok)throw Error(result.error);
            await refresh(true);const updated=nodes.find(item=>key(item)===key(node));if(updated)show(updated);notifyWiki();
          }catch(error){connect.disabled=false;panel.append(make('p',error.message));}
        };panel.append(connect);
      }
    }
  }
  function render() {
    const enabled = new Set([...choices.querySelectorAll('input:checked')].map(el => el.value));
    const layer = byId('layers').value;
    const granularity=byId('documentGranularity')?.value || 'all';
    const search=(byId('documentSearch')?.value || '').trim().toLowerCase();
    const visible = nodes.filter(n => enabled.has(n.source) && (!layer || (layer==='documents'?!n.layer:n.layer===layer))
      && (!focusedDocumentNodes||focusedDocumentNodes.has(key(n)))
      && (granularity==='all'||(granularity==='sections'?n.kind!=='passage':n.kind==='passage'))
      && (!search||[n.title,n.text,...(n.topics||[]),...(n.instruments||[])].join(' ').toLowerCase().includes(search)));
    const ids = new Set(visible.map(key)), children = new Map(), edges = [];
    if (!ids.has(selected)) clearDetails();
    for (const n of visible) {
      const parent = nodeKey(n.source,n.parent_id);
      const group = n.parent_id && ids.has(parent) ? parent : '';
      if (!children.has(group)) children.set(group,[]);
      children.get(group).push(n);
      if (group) edges.push({source:group,target:key(n),type:'contains'});
      for (const l of n.links || []) {
        const target = nodeKey(l.source || n.source,l.id);
        if (ids.has(target)) edges.push({source:key(n),target,type:l.type});
      }
    }
    const outline = byId('outline');
    outline.replaceChildren();
    function entries(parent,container) {
      for (const n of children.get(parent) || []) {
        const button = make('button',n.title); button.type='button'; button.className='entry';
        button.onclick=() => show(n);
        if (!children.has(key(n))) { container.append(button); continue; }
        const branch=make('details'), summary=make('summary'), content=make('div');
        summary.append(button); branch.append(summary,content); container.append(branch);
        // Build a subtree on first expansion so large manuals can open immediately.
        branch.ontoggle=() => { if(branch.open&&!content.childElementCount) entries(key(n),content); };
        button.onclick=e => { e.preventDefault(); show(n); branch.open=!branch.open; };
      }
    }
    entries('',outline);
    byId('counts').textContent=visible.length+' 節點 · '+edges.length+' 關係'+(graph?'':' · 3D 無法使用，可從目錄瀏覽');
    if (graph) graph.graphData({nodes:visible.map(n=>({id:key(n),record:n})),links:edges});
  }
  let initialCitation=params.has('id')&&params.has('revision');
  async function load(requested) {
    const ticket=++loadTicket;
    const sources=Object.keys(collections.find(c=>c.id===picker.value)?.sources || {});
    listChoices(new Set(launcher ? [] : requested ?? sources));
    if (launcher) return;
    clearDetails(); nodes=[]; focusedDocumentNodes=null; if(byId('documentOverview'))byId('documentOverview').hidden=true; render();
    if (!picker.value) return;
    const result = await read({collection:picker.value});
    if(ticket!==loadTicket) return;
    nodes=result.nodes; render();
    if(initialCitation && params.get('collection')===picker.value){
      initialCitation=false;
      const source=params.get('source'), revision=params.get('revision'), selectionTicket=reading;
      const saved=await read({collection:picker.value,source,id:params.get('id'),revision});
      if(ticket===loadTicket&&selectionTicket===reading){
        show({...saved.record,source,revision:saved.revision},{start:Number(params.get('start')),end:Number(params.get('end'))},true);
        byId('details').querySelector('mark')?.scrollIntoView?.({block:'nearest'});
      }
    }
  }
  async function refresh(force=false, imported=null) {
    const ticket=++catalogTicket;
    const result=await read({});
    if(ticket!==catalogTicket) return;
    const next=JSON.stringify(result.collections);
    if(next===catalogSignature && !force) return;
    const old=picker.value;
    const previous=[...choices.querySelectorAll('input:checked')].map(box=>box.value);
    catalogSignature=next; collections=result.collections;
    picker.replaceChildren(...collections.map(c=>new Option(c.id,c.id)));
    const desired = imported?.collection || old || params.get('collection');
    if (collections.some(c=>c.id===desired)) picker.value=desired;
    if (launcher) launcher.hidden=!collections.length;
    await load(imported ? [imported.source] : old===picker.value && old ? previous : params.has('source')?[params.get('source')]:undefined);
  }
  picker.onchange=()=>load().catch(fail);
  if (!launcher) {
    const form = byId('importDocuments');
    const status = byId('importStatus');
    window.AtlasDocumentImport=async(records,collection,source)=>{
      const query=new URLSearchParams({collection,source,mode:'apply',...(stock()?{instrument:stock()}:{})});
      const response=await fetch('/api/documents/import?'+query,{method:'POST',headers:{'Content-Type':'application/x-ndjson'},body:records.map(row=>JSON.stringify(row)).join('\n')});
      const result=await response.json();if(!response.ok)throw Error(result.error);
      notifyWiki();status.textContent='已匯入 · 新增 '+result.added+' · 更新 '+result.updated+' · 未變更 '+result.unchanged;
      if(records.some(row=>row.kind==='passage'))byId('documentGranularity').value='sections';
      await refresh(true,{collection,source});
      history.replaceState(null,'','/documents?'+new URLSearchParams({collection,source,...(stock()?{instrument:stock()}:{})}));
    };
    form.onsubmit = async event => {
      event.preventDefault();
      if (form.ariaBusy === 'true') return;
      const file = form.elements.records.files[0];
      if (!file) return;
      const mode = event.submitter?.value || 'apply';
      const collection = form.elements.collection.value;
      const source = form.elements.source.value;
      const buttons = form.querySelectorAll('button');
      form.ariaBusy = 'true';
      buttons.forEach(button => { button.disabled = true; });
      status.textContent = mode === 'preview' ? '預覽中…' : '匯入中…';
      try {
        const files=[...form.elements.records.files];
        if(files.some(item=>item.name.toLowerCase().endsWith('.pdf'))){
          if(files.some(item=>!item.name.toLowerCase().endsWith('.pdf')))throw Error('請將 PDF 與 JSONL 分批匯入。');
          await window.AtlasDocumentPreview.prepare(files,collection,source,status,mode!=='preview');
          return;
        }
        if(files.length>1)throw Error('JSONL 請每次選擇一個檔案。');
        const query = new URLSearchParams({collection, source, mode,...(stock()?{instrument:stock()}:{})});
        const response = await fetch('/api/documents/import?' + query, {
          method:'POST', headers:{'Content-Type':'application/x-ndjson'}, body:file
        });
        const result = await response.json();
        if (!response.ok) throw Error(result.error || String(response.status));
        const action = result.dry_run ? '預覽（未寫入）' : '已匯入';
        status.textContent = action + ' · 新增 ' + result.added + ' · 更新 ' + result.updated +
          ' · 未變更 ' + result.unchanged + ' · 重複列 ' + result.duplicate_lines + (result.instrument?' · 股票 L1 '+result.instrument:'');
        if (!result.dry_run) {
          notifyWiki();
          try {
            await refresh(true, {collection, source});
            history.replaceState(null, '', '/documents?' + new URLSearchParams({collection,source,...(stock()?{instrument:stock()}:{})}));
          } catch (error) {
            status.textContent += '。讀取圖譜失敗，請重新讀取 DB。' + error.message;
          }
        }
      } catch (error) {
        status.textContent = error.message;
      } finally {
        form.ariaBusy = 'false';
        buttons.forEach(button => { button.disabled = false; });
      }
    };
    byId('layers').onchange=render;
    byId('documentGranularity').onchange=render;
    byId('documentSearch').oninput=render;
    byId('documentOverview').onclick=()=>{focusedDocumentNodes=null;byId('documentOverview').hidden=true;render();};
    byId('refreshDocuments').onclick=()=>refresh(true).catch(fail);
    const canvas=byId('docGraph');
    try {
      graph=ForceGraph3D()(canvas).backgroundColor('#141617').nodeLabel(n=>n.record.title.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'))
        .nodeAutoColorBy(n=>n.record.layer || n.record.source).linkDirectionalArrowLength(3)
        .linkColor(l=>l.type==='contains'?'#5d8498':l.type==='contradicts'?'#fa8292':'#6ddbc2')
        .linkLabel('type').onNodeClick(n=>show(n.record));
      const resize=()=>graph.width(canvas.clientWidth).height(canvas.clientHeight);
      new ResizeObserver(resize).observe(canvas); resize();
    } catch { graph=null; }
  }
  window.addEventListener('message',event=>{
    if(event.origin!==location.origin||event.source!==window.parent||!event.data?.documentSurface)return;
    const state=event.data.documentSurface;
    window.AtlasI18n?.setLanguage(state.language,{persist:false});
    if(state.visible){graph?.resumeAnimation();refresh().catch(fail);}else graph?.pauseAnimation();
  });
  refresh().catch(fail);
  if (launcher) {
    window.addEventListener('pageshow',()=>refresh().catch(fail));
    document.addEventListener('visibilitychange',()=>{if(!document.hidden) refresh().catch(fail);});
    window.setInterval(()=>{if(!document.hidden) refresh().catch(fail);},10000);
  }
})();
