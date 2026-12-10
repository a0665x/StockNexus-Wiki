(() => {
  'use strict';
  const data = JSON.parse(document.getElementById('graph-data').textContent);
  const $ = id => document.getElementById(id);
  const groups = new Map(data.groups.map(g => [g.id, g]));
  const names = new Map(data.groups.flatMap(g => g.members.map(m => [m.id, m.label || m.id])));
  const home = data.groups.find(g => g.lane === 'spec' && g.source === 'spec/references/project-graph.md')?.id || data.groups[0]?.id;
  const colors = {requirement:'#edbe78',spec:'#87e2ca',code:'#88baff',test:'#c8a4f3'};
  let lang = 'zh', selected = home, limit = 8, evidenceLimit = 40, visibleEdges = [];
  const words = {
    title:['從需求追到驗證','Trace intent to verification'], intro:['同一份圖譜，四個閱讀角度。點選卡片查看關係與原始依據。','One graph, four reading lenses. Select a card to inspect relationships and sources.'],
    language:['語言','Language'],snapshot:['索引快照','INDEX SNAPSHOT'],direction:['方向與歷程','DIRECTION & HISTORY'],map:['專案方向','Project map'],current:['目前狀態','Current state'],history:['修改歷程','Change history'],full:['完整圖譜','Full graph'],handoff:['下一步與維護','HANDOFF & MAINTENANCE'],maintenance:['更新流程','Maintenance workflow'],
    caution:['這是產生當下的快照。開啟 HTML 不會掃描檔案；新 session 請先執行 resume。連線表示圖譜中的關係，不代表功能已完成或測試已通過。','This is a generated snapshot, not a live file scan. Run resume at session start. A connection does not establish implementation or passing tests.'],
    search:['搜尋需求、路徑或符號','Find intent, path or symbol'],depth:['探索層數','Traversal depth'],inferred:['包含推論關係','Include inferred relationships'],reset:['回到維護入口','Maintenance entry'],solid:['實線：EXTRACTED','Solid: EXTRACTED'],dashed:['虛線：INFERRED／AMBIGUOUS','Dashed: INFERRED / AMBIGUOUS'],
    evidence:['原始依據','Source evidence'],relations:['關係明細','Relationship details'],relationHint:['以下保留原始端點、關係種類、信心與來源位置；欄位排列不代表因果或執行順序。','Original endpoints, relation, confidence and source location are preserved. Column order does not imply causation or execution order.'],saved:['最近保存的維護狀態','Saved maintenance history'],
    requirement:['需求／決策線索','Intent / decisions'],spec:['規格／文件','Specs / documents'],code:['程式','Code'],test:['測試','Tests'],empty:['此範圍沒有索引關係，不能據此判定未實作。','No indexed relationship in this scope; this does not prove missing implementation.'],more:['顯示更多','Show more'],members:['個原始節點','original nodes'],fresh:['產生時已核對最新','Verified fresh when generated'],stale:['待更新／未完成','Pending / incomplete'],noNext:['尚未記錄後續事項；請先核對目前狀態。','No next action recorded; check current state first.'],noMatches:['沒有符合的節點；請換路徑或符號。','No matches. Try a source path or symbol.'],
    definition:['需求欄包含圖譜中的 concept／rationale，屬閱讀分類；不自動認定為有效需求。','Intent includes graph concept/rationale nodes: a reading category, not automatic approval.'],pending:['待處理檔案','pending files'],self:['同一檔案內的關係','Relationships within this file']
  };
  const t = key => words[key]?.[lang === 'en' ? 1 : 0] || key;
  function el(tag, text, className) { const e=document.createElement(tag); if(text!=null)e.textContent=text; if(className)e.className=className;return e; }
  function button(text, fn) { const e=el('button',text);e.type='button';e.addEventListener('click',fn);return e; }
  function sourceLink(path, location) {
    const p=String(path || '').replaceAll('\\','/');
    if(!p || p.startsWith('/') || p.includes(':') || p.split('/').includes('..'))return el('span',p);
    const a=el('a',p+(location?' · '+location:''));a.href='../'+p.split('/').map(encodeURIComponent).join('/')+(location?'#'+encodeURIComponent(location):'');return a;
  }
  function activeEdges() { return data.edges.filter(e => $('inferred').checked || e.confidence==='EXTRACTED'); }
  function select(id) { selected=id;limit=8;evidenceLimit=40;render();[...document.querySelectorAll('.card')].find(c=>c.dataset.id===selected)?.focus(); }
  function scope() {
    const edges=activeEdges(), found=new Set(selected?[selected]:[]);
    let frontier=new Set(found);
    for(let d=0;d<Number($('depth').value);d++){
      const next=new Set();
      for(const e of edges){if(frontier.has(e.a)&&!found.has(e.b))next.add(e.b);if(frontier.has(e.b)&&!found.has(e.a))next.add(e.a);}
      next.forEach(id=>found.add(id));frontier=next;
    }
    return {edges,found};
  }
  function evidence(){
    const group=groups.get(selected);$('selection').textContent=group?.source || ''; $('members').replaceChildren();$('evidence').replaceChildren();
    if(!group)return;
    $('members').append(sourceLink(group.source),el('p',t(group.lane)+' · '+group.members.length+' '+t('members')));
    const details=el('details'),summary=el('summary',t('members'));details.append(summary);
    group.members.forEach(m=>{const p=el('p',m.label+' · ');p.append(sourceLink(group.source,m.source_location));details.append(p);});$('members').append(details);
    const links=activeEdges().filter(e=>e.a===selected||e.b===selected).sort((a,b)=>Number(a.a===a.b)-Number(b.a===b.b));
    for(const edge of links.slice(0,evidenceLimit)){
      const d=el('details'),s=el('summary',(edge.confidence||'UNKNOWN')+' · '+edge.relation);d.append(s);
      d.append(el('p',(names.get(edge.source)||edge.source)+' ↔ '+(names.get(edge.target)||edge.target)));
      const target=edge.a===selected?edge.b:edge.a;
      if(target!==selected)d.append(button(groups.get(target).source,()=>select(target)));else d.append(el('p',t('self')));
      d.append(sourceLink(edge.source_file,edge.source_location),el('pre',JSON.stringify({source:edge.source,target:edge.target,confidence:edge.confidence,confidence_score:edge.confidence_score},null,2)));$('evidence').append(d);
    }
    if(links.length>evidenceLimit)$('evidence').append(button(t('more')+' ('+links.length+')',()=>{evidenceLimit+=40;evidence();}));
    if(!links.length)$('evidence').append(el('p',t('empty')));
  }
  function draw(){
    const svg=$('connections'),bounds=$('diagram').getBoundingClientRect();svg.replaceChildren();
    const cards=new Map([...document.querySelectorAll('.card')].map(c=>[c.dataset.id,c]));const seen=new Set();
    for(const e of visibleEdges){
      if(e.a===e.b||!cards.has(e.a)||!cards.has(e.b))continue;
      const key=[e.a,e.b].sort().join('|')+'|'+e.confidence;if(seen.has(key))continue;seen.add(key);
      const a=cards.get(e.a).getBoundingClientRect(),b=cards.get(e.b).getBoundingClientRect();
      const ax=a.left+a.width/2-bounds.left,ay=a.top+a.height/2-bounds.top,bx=b.left+b.width/2-bounds.left,by=b.top+b.height/2-bounds.top;
      const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',`M ${ax} ${ay} C ${ax} ${(ay+by)/2}, ${bx} ${(ay+by)/2}, ${bx} ${by}`);path.setAttribute('fill','none');path.setAttribute('stroke',e.a===selected||e.b===selected?'#87e2ca':'#50697d');path.setAttribute('stroke-width','1.5');path.setAttribute('opacity','.65');if(e.confidence!=='EXTRACTED')path.setAttribute('stroke-dasharray','4 5');svg.append(path);
    }
  }
  function search(){
    $('results').replaceChildren();const q=$('search').value.trim().toLowerCase();if(!q)return;
    const results=data.groups.filter(g=>(g.source+' '+g.members.map(m=>m.label).join(' ')).toLowerCase().includes(q));
    $('results').append(el('span',results.length+' '+(lang==='en'?'matches':'筆符合')));
    results.slice(0,20).forEach(g=>$('results').append(button(t(g.lane)+' · '+g.source,()=>select(g.id))));
    if(results.length>20)$('results').append(el('span',lang==='en'?'First 20 shown; narrow your search.':'顯示前 20 筆；請縮小搜尋。'));
    if(!results.length)$('results').append(el('p',t('noMatches')));
  }
  function render(){
    document.documentElement.lang=lang==='en'?'en':'zh-Hant';document.title='Spec Graph · '+t('title');
    document.querySelectorAll('[data-i18n]').forEach(e=>e.textContent=t(e.dataset.i18n));
    const state=data.maintenance,latest=state.latest || {},observation=latest.observation || {};
    const pending=Object.values(observation.pending || {}).reduce((n,arr)=>n+arr.length,0);
    $('status').textContent=t(observation.status==='fresh'?'fresh':'stale')+' · '+pending+' '+t('pending');
    $('stamp').textContent=(latest.at || '')+' · '+(latest.git?.branch || '')+' · '+(latest.git?.head || '').slice(0,8);
    $('next').textContent=state.notes?.next || t('noNext');
    const {edges,found}=scope();$('lanes').replaceChildren();const shown=new Set();
    for(const lane of ['requirement','spec','code','test']){
      const col=el('section',null,'lane');col.style.setProperty('--color',colors[lane]);
      const matches=[...found].map(id=>groups.get(id)).filter(g=>g?.lane===lane).sort((a,b)=>a.id===selected?-1:b.id===selected?1:a.source.localeCompare(b.source));
      col.append(el('h2',t(lane)+' · '+matches.length));
      for(const g of matches.slice(0,limit)){
        shown.add(g.id);const card=button('',()=>select(g.id));card.className='card';card.dataset.id=g.id;card.setAttribute('aria-pressed',String(g.id===selected));
        card.append(el('strong',g.source.split('/').at(-1)),el('small',g.source),el('div',g.members.length+' '+t('members')));col.append(card);
      }
      if(!matches.length)col.append(el('p',t('empty')));
      if(matches.length>limit)col.append(button(t('more')+' ('+(matches.length-limit)+')',()=>{limit+=8;render();}));$('lanes').append(col);
    }
    visibleEdges=edges.filter(e=>shown.has(e.a)&&shown.has(e.b));
    $('counts').textContent=(lang==='en'?'Visible files / groups: ':'顯示檔案／分組：')+shown.size+' / '+found.size+' · '+t('definition');
    $('history').replaceChildren();for(const h of [...(state.history || [])].reverse())$('history').append(el('p',h.at+' · '+h.action+' · '+h.phase+' · '+h.observation.status+(h.notes?.summary?' · '+h.notes.summary:'')));
    $('provenance').textContent='graph.json SHA-256: '+data.graph_sha256+' · '+data.original_nodes+' nodes · '+data.original_edges+' edges · '+data.skipped_edges+' edges outside source-backed view';
    evidence();search();requestAnimationFrame(draw);
  }
  $('language').addEventListener('change',()=>{lang=$('language').value;render();});$('search').addEventListener('input',search);
  $('depth').addEventListener('change',render);$('inferred').addEventListener('change',render);$('reset').addEventListener('click',()=>select(home));
  if(window.ResizeObserver)new ResizeObserver(draw).observe($('diagram'));else window.addEventListener('resize',draw);
  render();
})();
