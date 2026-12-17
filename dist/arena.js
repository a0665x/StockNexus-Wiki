'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const roles = {
    scout: ['立論員', '蒐集原始證據，提出可以查核的命題。'],
    challenger: ['駁論員', '檢驗對方假設，提出反例並核對引用。'],
    planner: ['推論規劃員', '盤點分歧，深化推論並提出驗證路徑。'],
    lead: ['總答辯員', '梳理己方論證，回應最強反例並選定結辯主張。'],
    judge: ['評審', '獨立檢查每一條命題及其引文，記錄分數、理由與保留意見。']
  };
  const sides = { pro: '支持方', con: '反對方', judge: '評審席' };
  const findings = { supported:'有證據支持', contradicted:'有證據反駁', insufficient:'目前材料不足', abstain:'棄權', unresolved:'未取得多數' };
  const statuses = { running:'進行中', awaiting_review:'等待評審入席', done:'完成', completed:'已結束', partial:'部分完成', interrupted:'服務中斷', cancelled:'已停止', failed:'失敗' };
  const fallback = [
    ['codex','Codex','在橋接主機執行 codex login。'],
    ['claude','Claude Code','在橋接主機執行 claude auth login。'],
    ['ollama','Ollama','在橋接主機執行 ollama serve，再下載模型。'],
    ['gemini','Google Antigravity CLI','未找到 Antigravity CLI。請在橋接主機安裝 agy。']
  ].map(([id,name,connection])=>({id,name,connection,available:false,manualModel:['claude','gemini'].includes(id),models:[]}));
  const slots = ['pro','con'].flatMap(side=>Object.keys(roles).slice(0,4).map(role=>side+'-'+role))
    .concat(['judge-1','judge-2','judge-3']);
  const roleOf = seat => seat.startsWith('judge-') ? 'judge' : seat.split('-')[1];
  const seatName = seat => seat.startsWith('judge-') ? '評審 '+seat.slice(-1) : sides[seat.split('-')[0]]+'・'+roles[roleOf(seat)][0];
  const el = (tag,text) => { const n=document.createElement(tag); if(text!=null)n.textContent=text; return n; };
  const rawEl=(tag,text)=>{const n=el(tag,text);n.className='raw';return n;};
  const option = (value,label) => { const n=el('option',label); n.value=value; return n; };
  const portrait = window.ArenaLive.figure;
  const live = window.ArenaLive.mount({api,seatName,materials:()=>draft.materials||[],toggleMaterial(book,id){
    const old=draft.materials||[],picked=old.some(p=>p.book===book&&p.id===id);
    draft.materials=picked?old.filter(p=>p.book!==book||p.id!==id):[...old,{book,id}];markChanged();
  }});
  const read = (key,def) => { try {return JSON.parse(localStorage.getItem(key)) ?? def;} catch {return def;} };
  const write = (key,data) => { try {localStorage.setItem(key,JSON.stringify(data));} catch { $('notice').textContent='瀏覽器無法儲存本機草稿。';} };
  const prefix='stocknexus.arena.v1.';
  const language=()=>window.AtlasI18n?.language()||'zh-Hant';
  const defaultTopic=(lang=language())=>lang==='en'?`Does the stored evidence support ${stock.split(':')[1]}'s growth thesis?`:`現有新聞與 Wiki 觀點，是否支持 ${stock.split(':')[1]} 的成長論點？`;
  function syncDefaultTopic(){
    if(observed||writing||!stock)return;
    if(draft.topicOrigin==='default'||(!draft.topicOrigin&&(!draft.topic||['en','zh-Hant'].some(lang=>draft.topic===defaultTopic(lang))))){
      const next=defaultTopic();if(draft.topic!==next)delete draft.requestId;
      draft.topic=next;draft.topicOrigin='default';remember();
      $('topic').value=next;
    }
  }
  const auth={
    codex:{kind:'ChatGPT 帳號登入',hint:'在執行橋接服務的主機上，從專案目錄執行下列指令，在瀏覽器完成帳號授權後回來檢查連線。',command:'npx --no-install codex login',missing:'目前無法取得 Codex 模型清單。請檢查橋接主機上的登入狀態。',ready:'已取得 Codex 模型清單。',link:'Codex 登入文件 ↗',url:'https://developers.openai.com/codex/auth/'},
    claude:{kind:'Claude 帳號登入',hint:'在橋接主機以執行服務的使用者登入 Claude Code，依終端機提示完成瀏覽器授權。',command:'claude auth login',ready:'已偵測到 Claude Code 登入狀態。請填入要指派的模型 ID。',link:'Claude Code 登入文件 ↗',url:'https://code.claude.com/docs/en/authentication'},
    ollama:{kind:'本機模型服務',hint:'在橋接主機啟動 Ollama，再於另一個終端機下載模型。下列指令以 llama3.2 為例。',command:'ollama serve\nollama pull llama3.2',missing:'目前找不到可用的本機模型。請檢查 Ollama 服務及已下載的模型。',ready:'已找到可用的本機模型。',link:'Ollama 連線文件 ↗',url:'https://docs.ollama.com/api/authentication'},
    gemini:{kind:'Google 帳號登入',hint:'在橋接主機執行 agy，以瀏覽器登入 Google 帳號。回到終端執行 agy models，將可用的模型 ID 填入席位。',command:'agy\nagy models',ready:'已取得 Google 帳號模型清單。',link:'Antigravity 登入文件 ↗',url:'https://antigravity.google/docs/install?tab=cli'}
  };
  let stock=new URLSearchParams(location.search).get('instrument')||'';
  let profiles=read(prefix+'profiles',[]), draft, selected=null, editing=null, adapters=fallback;
  let bridge=false, busy=false, observed=null, poll=null, selectedRun='', generation=0, writing=null;
  async function api(path,body) {
    const res=await fetch(path,body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    const data=await res.json().catch(()=>({}));
    if(!res.ok) throw Error(data.error || 'HTTP '+res.status);
    return data;
  }
  function restore() {
    draft=read(prefix+stock,{seats:{},topic:''});
    syncDefaultTopic();
    $('topic').value=draft.topic;
    paintBoard();
    selected=null;
    drawPalette(); drawSeats();live.resetSeats?.();live.preview(stock);
  }
  function remember() {write(prefix+stock,draft);}
  function markChanged() {delete draft.requestId; remember();}
  function able(profile) {
    const adapter=adapters.find(a=>a.id===profile.runtime);
    return adapter?.available && (adapter.manualModel || adapter.models.includes(profile.model));
  }
  let reviewDraft=null;
  const reviewing=()=>observed?.status==='awaiting_review';
  const editable=seat=>!seat||!observed||(reviewing()&&seat.startsWith('judge-'));
  const currentSeats=()=>reviewing()?{...Object.fromEntries(Object.entries(observed.seats).filter(([id])=>!id.startsWith('judge-'))),...(reviewDraft?.seats||{})}:observed?.seats||draft.seats;
  function saveReview(){delete reviewDraft.requestId;write(prefix+'review.'+observed.id,reviewDraft);}
  function readiness() {
    const data=currentSeats(),count=side=>Object.keys(data).filter(id=>id.startsWith(side+'-')).length;
    const pro=count('pro'),con=count('con'),jury=count('judge'),review=reviewing();
    const t=(zh,en)=>language()==='en'?en:zh;
    const gavel=$('gavel'),cost=$('modelCost');
    $('count').textContent=t('支持 ','Pro ')+pro+' · '+t('反對 ','Con ')+con+' · '+t('評審 ','Jury ')+jury;
    $('phaseTrack').hidden=!observed;
    const action=review?t('開始評審','Start review'):t('開始辯論','Start debate');
    gavel.textContent=action;gavel.title=action;
    let cue='',hint='';
    if(busy)hint=t('正在送出…','Submitting…');
    else if(observed?.status==='running')hint=t('本庭進行中，請等候本階段完成。','Hearing in progress. Wait for this stage to finish.');
    else if(observed&&window.ArenaEdition?.publishable(observed)){
      cue='report';
      hint=t('評審已結束。點出紙處的報紙或「終刊」，即可閱讀及另存報告。','Review complete. Click the paper or Final report to read and save the issue.');
    }
    else if(observed&&!review){
      cue='reuse';
      const state=({cancelled:t('本庭已停止','Hearing stopped'),interrupted:t('本庭已中斷','Hearing interrupted'),
        partial:t('本庭部分完成','Hearing partially completed')})[observed.status]||t('本庭已結束','Hearing closed');
      hint=state+t('，法槌已鎖定。按「沿用本庭配置」建立草稿，再敲槌開新庭。',
        '. Gavel locked. Choose “Reuse this hearing’s setup” to draft a new hearing, then click the gavel.');
    }
    else if(!review&&!draft.topic.trim()){
      cue='board';hint=t('點黑板寫下辯題','Click the board to write the question');
    }else if(review&&!jury){
      cue='judge';hint=t('請拖曳加入一至三位評審','Drag one to three reviewers to the bench');
    }else if(!review&&(!pro||!con)){
      cue=!pro&&!con?'both':!pro?'pro':'con';
      hint=cue==='both'?t('拖曳角色到兩側，各一位即可開始','Drag one character to each side to begin'):
       !pro?t('還缺一位支持方，拖曳角色到左側','Drag one more character to the left for the supporting side'):
            t('還缺一位反對方，拖曳角色到右側','Drag one more character to the right for the opposing side');
    }else if(!bridge||Object.entries(data).some(([id,p])=>(!review||id.startsWith('judge-'))&&!able(p))){
      cue='model';hint=t('請檢查模型連線與席位設定','Check model connections and seat settings');
    }else{
      cue='gavel';hint=t('點法槌'+action,'Click the gavel to '+action.toLowerCase());
    }
    court.dataset.cue=cue;
    gavel.disabled=cue!=='gavel';
    if(gavel.disabled)gavel.title=hint;
    $('reuseRun').classList.toggle('next-action',cue==='reuse');
    $('ready').textContent=hint;
    cost.textContent=cue!=='gavel'?'':review?t('每位評審最多 2 次模型呼叫','Up to 2 model calls per reviewer'):
      t('將傳送材料至所選模型，最多 30 次呼叫','Evidence goes to the selected models · up to 30 calls');
    $('openConnections').classList.toggle('needs-model',cue==='model');
    for(const id of ['pro','con','judge'])$(id+'Target').disabled=busy;
  }
  function drag(node,payload) {
    node.draggable=true;
    node.addEventListener('dragstart',event=>{
      event.dataTransfer.setData('application/x-arena-profile',JSON.stringify(payload));event.dataTransfer.effectAllowed=payload.from?'move':'copy';
      document.body.classList.add('dragging-agent');node.classList.add('drag-origin');
      const ghost=node.querySelector('.figure')?.cloneNode(true);
      if(ghost){ghost.className='figure drag-scholar';Object.assign(ghost.style,{position:'fixed',left:event.clientX-28+'px',top:event.clientY-36+'px',width:'56px',height:'72px',zIndex:'9999',pointerEvents:'none'});document.body.append(ghost);event.dataTransfer.setDragImage(ghost,28,36);requestAnimationFrame(()=>ghost.remove());}
    });
  }
  document.addEventListener('dragend',()=>{document.body.classList.remove('dragging-agent');document.querySelectorAll('.drag-origin,.drop-on').forEach(n=>n.classList.remove('drag-origin','drop-on'));});
  function drop(node,accept) {
    node.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('application/x-arena-profile')){e.preventDefault();node.classList.add('drop-on');}});
    node.addEventListener('dragleave',()=>node.classList.remove('drop-on'));
    node.addEventListener('drop',e=>{
      e.preventDefault();e.stopPropagation?.();node.classList.remove('drop-on');document.body.classList.remove('dragging-agent');document.querySelectorAll('.drag-origin').forEach(n=>n.classList.remove('drag-origin'));
      let payload;
      try {payload=JSON.parse(e.dataTransfer.getData('application/x-arena-profile'));}catch {return;}
      if(payload && Object.hasOwn(roles,payload.avatar))accept(payload,e);
    });
  }
  function card(profile,caption,detail,saved=false) {
    const button=el('button'), label=el('span');
    button.className='avatar-card';button.type='button';button.dataset.avatar=profile.avatar;
    button.setAttribute('aria-pressed',String(selected?.avatar===profile.avatar && selected?.name===profile.name));
    label.append(profile.name?rawEl('strong',caption):el('strong',caption),el('small',detail));button.append(portrait(profile.avatar,profile.appearance),label);
    button.onclick=()=>{if(saved){openSeat(null,profile);return;}selected=profile;drawPalette();$('notice').textContent='已選 '+caption+'，請點選支持方、反對方或評審入席。';};
    drag(button,profile);return button;
  }
  function drawPalette() {
    $('palette').replaceChildren(...Object.entries(roles).map(([avatar,[name]],i)=>card({avatar,appearance:window.ArenaModels.appearance(avatar)},name,['立論與蒐證','驗證與反駁','盤點與深化','統整與答辯','逐項裁決'][i])));
    $('savedSection').hidden=!profiles.length;
    $('saved').replaceChildren(...profiles.map(p=>card(p,p.name,p.runtime+' · '+p.model,true)));
  }
  function drawSeats() {
    for(const key of ['pro','con','jury']) $(key).replaceChildren();
    for(const seat of slots) {
      const p=currentSeats()[seat], button=el('button'),label=el('span'),role=roleOf(seat);
      button.type='button';button.className='seat';button.dataset.seat=seat;
      button.dataset.avatar=p?.avatar||role;button.dataset.occupied=String(!!p);
      button.dataset.appearance=window.ArenaModels.appearance(p?.avatar||role,p?.appearance,seat);
      button.setAttribute('aria-label',seatName(seat)+' · '+(p?.name||'空席'));
      label.append(p?rawEl('strong',p.name):el('strong',role==='judge'?seatName(seat):roles[role][0]),
        el('small',p?roles[role][0]+' · '+p.model:'空席'));
      const icon=p?portrait(p.avatar,button.dataset.appearance):el('span','＋');icon.classList.add(p?'occupant':'vacant');const action=el('small');action.className='action-state';label.append(action);button.append(icon,label);
      button.onclick=()=>openSeat(seat,p||selected||{avatar:role});
      button.dataset.sealed=String(!editable(seat));
      if(p&&editable(seat))drag(button,{...p,from:seat});
      drop(button,payload=>{
        if(!editable(seat)){sealedNotice();return;}if(payload.from===seat)return;
        if(currentSeats()[seat]){ $('notice').textContent='請先將原席位的代理人移出，再放入另一位。';return; }
        openSeat(seat,payload);
      });
      $(role==='judge'?'jury':seat.split('-')[0]).append(button);
    }

    live.seats();readiness();
  }
  function removeSeat(seat) {
    if(busy)return;if(!editable(seat)){sealedNotice();return;}const target=reviewing()?reviewDraft.seats:draft.seats,p=target[seat];if(!p)return;profiles=[p,...profiles.filter(other=>other.name!==p.name)].slice(0,32);write(prefix+'profiles',profiles);delete target[seat];reviewing()?saveReview():markChanged();drawPalette();drawSeats();$('notice').textContent='';
  }
  function modelOptions(id,manualId,adapter,value){
    const values=[...adapter.models];if(adapter.manualModel)values.push('__manual');
    if(value&&value!=='__manual'&&!values.includes(value)&&!adapter.manualModel)values.push(value);
    $(id).replaceChildren(...values.map(m=>option(m,m==='__manual'?'自訂模型 ID':m)));
    $(id).value=adapter.manualModel?'__manual':values.includes(value)?value:values[0]||'';
    $(manualId).required=!!adapter.manualModel;
  }
  const chosenModel=(id,manual)=>$(id).value==='__manual'?$(manual).value.trim():$(id).value.trim();
  function adapterMenu() {
    const adapter=adapters.find(a=>a.id===$('runtime').value)||fallback[0];
    modelOptions('model','manualModel',adapter,$('model').value);
    $('manualModelRow').hidden=!adapter.manualModel;
    const method=auth[adapter.id];
    $('authMethod').textContent=method?.kind||adapter.name;
    $('connection').textContent=!bridge?'請先在專案目錄執行 ./run.sh chat start，再檢查主機連線。':adapter.available?method?.ready||adapter.connection:method?.missing||adapter.connection;
    $('authSetup').open=!adapter.available;
    $('authHint').textContent=method?.hint||'';
    $('authCommand').textContent=method?.command||'';
    $('authLink').hidden=!method;
    if(method){$('authLink').href=method.url;$('authLink').textContent=method.link;}

  }
  function openSeat(seat,p) {
    if(busy){$('notice').textContent='請等待本次請求完成。';return;}
    const role=seat?roleOf(seat):p.avatar;editing={seat,from:p.from,avatar:p.avatar,entry:p.entry,profileName:seat?null:p.name};
    $('sideName').textContent=seat?sides[seat.split('-')[0]]:'我的代理人';
    $('soulTitle').textContent='配置'+roles[role][0];
    $('appearance').replaceChildren(...Object.entries(window.ArenaModels.forms).map(([id,label])=>option(id,label)));
    $('appearance').value=window.ArenaModels.appearance(p.avatar,p.appearance,seat);
    $('portrait').replaceChildren(portrait(p.avatar,$('appearance').value));
    $('duty').textContent=roles[role][1];$('agentName').value=p.name||(seat?seatName(seat):roles[role][0]);
    $('runtime').replaceChildren(...adapters.map(a=>option(a.id,a.name)));
    $('runtime').value=p.runtime||'codex';const adapter=adapters.find(a=>a.id===$('runtime').value)||fallback[0];adapterMenu();modelOptions('model','manualModel',adapter,p.model);$('manualModel').value=adapter.manualModel?p.model||'':'';
    $('persona').value=p.persona||'';$('weight').value=String(p.weight||1);$('weightRow').hidden=role!=='judge';
    for(const input of $('binding').querySelectorAll('input,select,textarea'))input.disabled=!editable(seat);
    $('binding').querySelector('[type=submit]').disabled=!editable(seat);
    $('sealedProfile').hidden=editable(seat);$('copyProfile').hidden=!observed?.seats?.[seat];
    $('remove').hidden=!seat||!editable(seat)||!currentSeats()[seat];$('profileHint').hidden=!!seat;$('binding').querySelector('[type=submit]').textContent=seat?'確認入席':'儲存代理人';$('soul').showModal();
  }
  async function checkAdapters() {
    const buttons=[$('refresh'),$('recheckConnections')];
    if(buttons[0].disabled)return;
    for(const button of buttons){button.disabled=true;button.setAttribute('aria-busy','true');}
    try{adapters=(await api('/api/arena/catalog')).adapters;bridge=true;}
    catch{adapters=fallback;bridge=false;}
    finally{for(const button of buttons){button.disabled=false;button.removeAttribute('aria-busy');}}
    if($('soul').open)adapterMenu();drawConnections();readiness();
  }
  function setupModels(){
    const a=adapters.find(a=>a.id===$('setupRuntime').value)||fallback[0];
    modelOptions('setupModel','setupManualModel',a,a.models.includes('gpt-6.1-sol')?'gpt-6.1-sol':a.models[0]);
    $('setupManualModelRow').hidden=!a.manualModel;
    $('fillSeats').disabled=!a.available||!!observed;
  }
  function drawConnections(){
    $('connectionSummary').textContent=adapters.filter(a=>a.available).map(a=>a.name).join(' · ')||(bridge?'未就緒':'橋接離線');
    const old=$('setupRuntime').value;
    $('setupRuntime').replaceChildren(...adapters.map(a=>option(a.id,a.name+(a.available?' · 已連線':' · 未就緒'))));
    $('setupRuntime').value=old||adapters.find(a=>a.available)?.id||'codex';setupModels();
    $('runtimeCards').replaceChildren(...adapters.map(a=>{
      const row=el('section'),head=el('header'),state=el('span',a.available?'已連線':'未就緒');row.dataset.runtime=a.id;state.className=a.available?'runtime-ready':'runtime-offline';
      head.append(el('h3',a.name),state);row.append(head,el('small',auth[a.id]?.kind),el('p',auth[a.id]?.hint),el('p',a.connection));
      if(!auth[a.id])return row;const link=el('a',auth[a.id].link);link.href=auth[a.id].url;link.target='_blank';link.rel='noopener noreferrer';row.append(link);return row;
    }));
  }
  function paintBoard(edit=false){
    const value=$('topic').value;$('topicInk').textContent=value||(language()==='en'?'Write a research question for both sides to debate…':'寫下雙方可以辯論的研究命題…');
    $('editTopic').textContent=observed?'閱讀封存命題':'編輯命題';
  }
  function openBoard(){
    if(writing)return;writing={value:$('topic').value,stock};$('boardEditor').hidden=false;
    $('topic').readOnly=!!observed;$('finishTopic').hidden=!!observed;
    document.querySelector('.court').dispatchEvent(new CustomEvent('arena-board-editor',{detail:true}));$('topic').focus({preventScroll:true});
  }
  function closeBoard(commit,focus=true){
    if(!writing)return;
    if(commit&&!observed&&writing.stock===stock){draft.topic=$('topic').value;draft.topicOrigin='custom';markChanged();readiness();}
    else $('topic').value=writing.value;
    writing=null;$('boardEditor').hidden=true;syncDefaultTopic();paintBoard();
    document.querySelector('.court').dispatchEvent(new CustomEvent('arena-board-editor',{detail:false}));if(focus)(document.querySelector('.court>canvas:not([hidden])')||$('editTopic')).focus({preventScroll:true});
  }
  function selectStock(ident){
    closeBoard(false,false);
    stock=ident;write(prefix+'stock',stock);$('instrument').value=stock;
    if(parent!==window){$('syncStatus').textContent='正在讀取本機股票資料…';parent.postMessage({arenaStock:stock},location.origin);}
    restore();
    history().catch(()=>{});
  }
  async function history() {
    const response=await api('/api/arena/runs');
    const matching=response.runs.filter(r=>r.instrument===stock);
    $('history').replaceChildren(option('','選擇庭次'),...matching.map(r=>{const item=option(r.id,(r.instrument?r.instrument+' · ':'')+r.topic+' · '+(window.AtlasI18n?.t(statuses[r.status])||statuses[r.status]));item.className='raw';return item;}));
    $('history').value=selectedRun;
    if(!selectedRun&&matching.length){const latest=matching.find(r=>r.status==='running')||matching.find(r=>r.status==='completed')||matching[0];const open=el('button','開啟討論');open.onclick=()=>view(latest.id);$('record').replaceChildren(rawEl('h3',latest.topic),el('p',latest.instrument+' · '+statuses[latest.status]),open);}
    else if(!selectedRun)$('record').textContent='尚未選取庭次。';
    return response.runs;
  }
  function safeLink(url) {
    if(!url)return null;
    try{const u=new URL(url,location.origin);return ['http:','https:'].includes(u.protocol)?u.href:null;}catch{return null;}
  }
  function citations(parent,refs,run) {
    for(const ref of refs||[]) {
      const source=run.packet.sources.find(s=>s.id===ref.id);if(!source)continue;
      const line=el('blockquote'),href=safeLink(source.url),label=source.id+' · '+source.title;
      if(href){const a=el('a',label);a.href=href;a.target='_blank';a.rel='noopener noreferrer';line.append(a);}else line.append(el('strong',label));
      line.className='raw';line.append(el('p',ref.quote));parent.append(line);
    }
  }
  function showRun(r) {
    if(observed?.id!==r.id)closeBoard(false,false);
    const recordBox=$('record'),box=document.createDocumentFragment();
    const expanded=new Set(observed?.id===r.id ? [...recordBox.querySelectorAll('details[open]')].map(d=>d.dataset.key) : []);
    const section=key=>{const details=el('details');details.dataset.key=key;details.open=expanded.has(key);return details;};
    const switched=observed?.id!==r.id,statusChanged=observed?.status!==r.status;
    observed=r;if(reviewing()&&(switched||!reviewDraft))reviewDraft=read(prefix+'review.'+r.id,{seats:Object.fromEntries(Object.entries(r.seats).filter(([id])=>id.startsWith('judge-')))});else if(!reviewing())reviewDraft=null;
    if(switched&&r.instrument){stock=r.instrument;write(prefix+'stock',stock);if(parent!==window)parent.postMessage({arenaStock:stock,arenaRun:r.id},location.origin);}
    $('draftMode').hidden=false;$('reuseRun').hidden=false;$('editTopic').textContent='閱讀封存命題';$('topic').readOnly=true;if($('topic').value!==r.topic){$('topic').value=r.topic;paintBoard();}$('instrument').disabled=true;
    if(r.instrument && ![...$('instrument').options].some(o=>o.value===r.instrument))$('instrument').append(option(r.instrument,r.instrument));
    $('instrument').value=r.instrument||'';
    if(switched||statusChanged)drawSeats();live.render(r);window.ArenaProgress?.render(r,seatName,live.phaseName);
    const stage=['running','cancelled','interrupted'].includes(r.status)&&r.phase?' · '+live.phaseName(r.phase):'';
    box.replaceChildren(rawEl('h3',r.topic),el('p',(r.instrument||'無指定標的')+' · '+statuses[r.status]+stage+' · '+r.turns.filter(t=>t.status==='done').length+(r.phase==='prepare'?' 項工作完成':' 回合完成')));
    if(['running','awaiting_review'].includes(r.status)){
      const stop=el('button','停止本庭');stop.onclick=async()=>{try{await api('/api/arena/cancel',{id:r.id});await view(r.id);}catch(e){$('notice').textContent=e.message;}};box.append(stop);
    }
    const packet=section('packet');packet.append(el('summary','本庭封存材料 · '+r.packet.sources.length+' 份原文 · L1 v'+(r.packet.wiki_version??'—')));
    packet.append(el('p','截點 '+r.packet.as_of));
    for(const s of r.packet.sources)citations(packet,[{id:s.id,quote:s.text}],r);
    for(const c of r.packet.context||[])packet.append(rawEl('p',c.layer+' · '+c.statement+' '+(c.sources||[]).join(', ')));
    box.append(packet);
    const jury=Object.entries(r.seats).filter(([k])=>k.startsWith('judge'));
    if(new Set(jury.map(([,p])=>p.runtime+'/'+p.model)).size<jury.length)box.append(el('p','有評審使用相同模型，票數可能反映共同偏誤。'));
    for(const turn of r.turns) {
      const details=section((turn.phase||'')+turn.seat+turn.task);
      details.dataset.phase=turn.phase||window.ArenaEdition?.legacyPhase(turn.seat)||'';
      details.append(el('summary',(turn.phase?live.phaseName(turn.phase)+' · ':'')+seatName(turn.seat)+' · '+statuses[turn.status]));if(turn.claim)details.firstElementChild.append(rawEl('span',' · '+turn.claim.statement));
      details.append(el('p',r.seats[turn.seat].name+' · '+r.seats[turn.seat].runtime+' / '+r.seats[turn.seat].model));
      if(turn.note)details.append(el('small',turn.task==='research'?'研究筆記':'隊內簡報'),rawEl('p',turn.note));
      if(turn.claim?.responds_to)details.append(el('small','回應 '+turn.claim.responds_to));
      if(turn.error)details.append(el('p',turn.error));
      if(turn.claim){details.append(rawEl('p',turn.claim.reason));citations(details,turn.claim.citations,r);}
      if(turn.reviews)details.append(el('p','已提交 '+turn.reviews.length+' 項獨立評核'));
      if(turn.usage?.input_tokens!=null||turn.usage?.output_tokens!=null)details.append(el('small','Token 輸入 '+(turn.usage.input_tokens??'—')+' / 輸出 '+(turn.usage.output_tokens??'—')));
      box.append(details);
    }
    if(r.decision){
      const result=section('award');result.append(el('summary','優勝裁決 · 各評審票與依據'));
      for(const b of r.decision.ballots){
        result.append(el('p',seatName(b.seat)+'（權重 '+r.seats[b.seat].weight+'） · '+
          ({pro:'支持方',con:'反對方',tie:'平手',abstain:'棄權'}[b.choice])+' · 平均論證分　支持 '+b.points.pro.toFixed(2)+' ／ 反對 '+b.points.con.toFixed(2)));
      }
      box.append(result);
    }
    if(r.verdicts?.length){
      box.append(el('h3','逐項裁決'));
      const represented=new Set(r.turns.filter(turn=>turn.claim).map(turn=>turn.seat.split('-')[0]));
      if(represented.size===2 && r.verdicts.every(v=>v.finding==='insufficient')){
        box.append(el('p','雙方本庭提出的命題，依目前材料均不足以成立。'));
      }
    }
    for(const v of r.verdicts||[]){
      const claim=r.turns.find(t=>t.claim?.id===v.claim)?.claim,detail=section(v.claim);
      const summary=el('summary',v.claim+' · '+findings[v.finding]+' · ');summary.append(rawEl('span',claim?.statement||''));detail.append(summary,el('p','加權票數　'+Object.entries(v.votes).map(([k,n])=>findings[k]+' '+n).join('　')));
      for(const j of v.reviews){
        const review=el('div');review.className='review';
        review.append(el('strong',seatName(j.seat)+' · '+findings[j.finding]),rawEl('p',j.reason),
          el('small','可信度 '+j.scores.credibility+'　邏輯 '+j.scores.logic+'　反駁 '+j.scores.rebuttal+'　完整性 '+j.scores.completeness+'（各 0–4）'));
        citations(review,j.citations,r);detail.append(review);
      }
      box.append(detail);
    }
    if(window.ArenaUpdates)window.ArenaUpdates.reconcile(recordBox,box);else recordBox.replaceChildren(box);
    window.ArenaEdition?.render(r);
    readiness();
  }
  let updates=null;
  function stopUpdates(){updates?.close();updates=null;clearTimeout(poll);}
  async function view(id) {
    if(!id||id!==selectedRun){window.ArenaProgress?.render(null);window.ArenaEdition?.render(null);}
    if(id!==selectedRun||!id){$('notice').textContent='';closeBoard(false,false);}
    const epoch=++generation;stopUpdates();selectedRun=id;write(prefix+'lastRun',id);
    if(!id){observed=null;reviewDraft=null;$('record').textContent='尚未選取庭次。';$('draftMode').hidden=true;$('reuseRun').hidden=true;
      $('instrument').disabled=false;$('instrument').value=stock;$('topic').readOnly=false;live.render(null);restore();if(parent!==window)parent.postMessage({arenaStock:stock},location.origin);history().catch(()=>{});return;}
    try{
      const run=await api('/api/arena/run?id='+encodeURIComponent(id));if(epoch!==generation)return;
      showRun(run);
      if((['running','awaiting_review'].includes(run.status)||run.turns.some(t=>t.status==='running'))&&!document.hidden){
        const retry=()=>{if(epoch===generation&&!document.hidden)poll=setTimeout(()=>view(id),950);};
        updates=window.ArenaUpdates?.watch(id,next=>{if(epoch!==generation)return;const changed=observed?.status!==next.status;showRun(next);if(changed)history().catch(()=>{});},retry);
        if(!updates)retry();
      }else await history();
    }catch(e){if(epoch!==generation)return;$('record').textContent='讀取庭次失敗：'+e.message;poll=setTimeout(()=>view(id),6000);}
  }
  window.addEventListener('pagehide',stopUpdates);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopUpdates();else if(observed&&(['running','awaiting_review'].includes(observed.status)||observed.turns.some(t=>t.status==='running')))view(observed.id);});
  $('binding').onsubmit=e=>{
    e.preventDefault();
    const {seat,avatar,from,entry}=editing;if(busy||!editable(seat))return;
    const p={avatar,appearance:$('appearance').value,runtime:$('runtime').value,model:chosenModel('model','manualModel'),name:$('agentName').value.trim(),persona:$('persona').value.trim(),weight:(seat?roleOf(seat):avatar)==='judge'?Number($('weight').value):1};
    if(!p.name||!(/^[a-zA-Z0-9][a-zA-Z0-9_./:-]{0,127}$/).test(p.model)){ $('connection').textContent='請填寫代理人名稱及有效的模型 ID。';return;}
    if(!seat){profiles=[p,...profiles.filter(other=>other.name!==editing.profileName&&other.name!==p.name)].slice(0,32);write(prefix+'profiles',profiles);selected=p;drawPalette();$('soul').close();$('notice').textContent='代理人已儲存，可拖曳入席。';return;}
    const target=reviewing()?reviewDraft.seats:draft.seats;if(from&&from!==seat)delete target[from];target[seat]=p;
    profiles=[p,...profiles.filter(other=>other.name!==p.name)].slice(0,32);write(prefix+'profiles',profiles);
    selected=null;reviewing()?saveReview():markChanged();drawPalette();drawSeats();$('soul').close();live.arrive?.(seat,entry);const seated=document.querySelector('[data-seat="'+seat+'"]');seated.classList.add('just-seated');setTimeout(()=>seated.classList.remove('just-seated'),650);$('notice').textContent='';
  };
  $('dismiss').onclick=()=>$('soul').close();
  $('appearance').onchange=()=>$('portrait').replaceChildren(portrait(editing.avatar,$('appearance').value));
  $('remove').onclick=()=>{removeSeat(editing.seat);$('soul').close();};
  $('runtime').onchange=()=>{$('model').value='';$('manualModel').value='';adapterMenu();};
  $('refresh').onclick=checkAdapters;

  $('editTopic').onclick=openBoard;
  $('boardEditor').onsubmit=e=>{e.preventDefault();closeBoard(true);};
  $('cancelTopic').onclick=()=>closeBoard(false);
  $('topic').onkeydown=e=>{if(e.isComposing)return;if(e.key==='Escape'){e.preventDefault();closeBoard(false);}else if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();closeBoard(true);}};
  const court=document.querySelector('.court');
  court.addEventListener('arena-edit-board',openBoard);
  court.addEventListener('arena-select-seat',e=>{const seat=e.detail.seat,p=currentSeats()[seat];if(p){document.querySelector('[data-seat="'+seat+'"]').focus({preventScroll:true});openSeat(seat,p);}});
  court.addEventListener('arena-position',()=>{$('notice').textContent='角色已放下，正在返回原任務或自己的位置。';});
  court.addEventListener('arena-move-result',e=>$('notice').textContent=e.detail.ok?'角色已放下，正在返回原任務或自己的位置。':'這裡太靠近家具或其他角色，請換個方向。');
  $('copyProfile').onclick=async()=>{const seat=editing.seat;if(!observed?.seats?.[seat])return;const p={...observed.seats[seat]};$('soul').close();await view('');openSeat(seat,p);};
  $('instrument').onchange=()=>selectStock($('instrument').value);
  $('openConnections').onclick=()=>{$('connections').showModal();drawConnections();};
  $('closeConnections').onclick=()=>$('connections').close();
  $('recheckConnections').onclick=checkAdapters;$('setupRuntime').onchange=setupModels;
  $('fillSeats').onclick=()=>{
    const runtime=$('setupRuntime').value,model=chosenModel('setupModel','setupManualModel');
    if(observed||!model||!able({runtime,model})){$('setupStatus').textContent='部分席位的執行環境或模型無法使用';return;}
    for(const seat of slots.filter(s=>!s.startsWith('judge-')||s==='judge-1'))if(!draft.seats[seat])draft.seats[seat]={avatar:roleOf(seat),appearance:window.ArenaModels.appearance(roleOf(seat),null,seat),name:seatName(seat),runtime,model,weight:1};
    markChanged();drawSeats();$('connections').close();
  };
  $('syncRetry').onclick=()=>{if(parent!==window)parent.postMessage({arenaStock:stock,arenaRun:selectedRun||undefined,arenaRetry:true},location.origin);};
  window.addEventListener('message',e=>{if(e.source!==parent||e.origin!==location.origin||e.data?.arenaSync?.instrument!==stock)return;const failed=[e.data.arenaSync.news,e.data.arenaSync.wiki].includes('rejected');$('syncStatus').textContent=failed?'背景資料讀取失敗，請重試':'背景資料已同步';$('syncRetry').hidden=!failed;$('syncStatus').dataset.error=e.data.arenaSync.error||'';});
  function sealedNotice(){$('notice').textContent='這是封存庭次，請先沿用本庭配置。';$('reuseRun').focus({preventScroll:true});}
  function admit(zone,payload,entry=null){
    if(busy){$('notice').textContent='請等待本次請求完成。';return;}
    if(observed&&!(reviewing()&&(zone==='judge'||zone==='reserve'&&payload?.from?.startsWith('judge-')))){sealedNotice();return;}
    if(zone==='reserve'){if(payload?.from)removeSeat(payload.from);else $('notice').textContent='將場景角色提到這裡，或在角色設定選「移出席位」。';return;}
    const p=payload||selected||{avatar:zone==='judge'?'judge':'scout'};
    const empty=slots.filter(id=>id.startsWith(zone+'-')&&!currentSeats()[id]);
    const seat=empty.find(id=>roleOf(id)===p.avatar)||empty[0];
    if(!seat){$('notice').textContent='席位已滿，請先移出一位角色。';return;}
    if(p.from&&currentSeats()[p.from]){const target=reviewing()?reviewDraft.seats:draft.seats,profile=target[p.from];if(!profile){sealedNotice();return;}delete target[p.from];target[seat]=profile;reviewing()?saveReview():markChanged();drawSeats();live.arrive?.(seat,entry);$('notice').textContent=profile.name+' 已換席，正在前往自己的位置。';}
    else openSeat(seat,{...p,entry});
  }
  for(const target of document.querySelectorAll('[data-drop-zone]')){
    drop(target,p=>admit(target.dataset.dropZone,p));
    if(target.tagName==='BUTTON')target.onclick=()=>admit(target.dataset.dropZone,selected);
  }
  drop(court,(p,e)=>{
    const point=live.dropPoint?.(e.clientX,e.clientY),rect=court.getBoundingClientRect();
    const left=point?point.x<0:e.clientX<rect.left+rect.width/2;
    const zone=reviewing()||p.avatar==='judge'||point&&point.z < -4.5&&Math.abs(point.x)<5?'judge':left?'pro':'con';
    if(p.from?.startsWith(zone+'-')&&currentSeats()[p.from]){
      live.arrive?.(p.from,point);return;
    }
    admit(zone,p,point);
  });
  court.addEventListener('arena-transfer',e=>{const {seat,zone}=e.detail,p=currentSeats()[seat];if(p)admit(zone,{...p,from:seat});});
  $('reuseRun').onclick=async()=>{if(!observed)return;const clone={topic:observed.topic,topicOrigin:'custom',seats:JSON.parse(JSON.stringify(observed.seats))};await view('');draft=clone;markChanged();$('topic').value=draft.topic;paintBoard();drawSeats();$('notice').textContent='';};
  $('draftMode').onclick=()=>{ $('history').value='';view(''); };
  $('history').onchange=()=>view($('history').value);
  let press;
  $('gavel').onpointerdown=e=>{press={x:e.clientX,y:e.clientY};};
  $('gavel').onclick=async e=>{
    if(e?.detail&&press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>6)return;
    if($('gavel').disabled)return;
    if(writing||$('soul').open)return;
    const scope={generation,stock,draft,run:observed?.id};
    const stillHere=()=>generation===scope.generation&&stock===scope.stock&&draft===scope.draft;
    busy=true;court.dispatchEvent(new CustomEvent('arena-strike'));readiness();
    try{
      if(reviewing()){const requestId=reviewDraft.requestId||crypto.randomUUID();reviewDraft.requestId=requestId;write(prefix+'review.'+observed.id,reviewDraft);const r=await api('/api/arena/review',{id:observed.id,requestId,seats:reviewDraft.seats,language:language()});if(stillHere()&&observed?.id===scope.run)await view(r.id);else history().catch(()=>{});return;}
      const requestId=draft.requestId||crypto.randomUUID();draft.requestId=requestId;remember();
      const r=await api('/api/arena/start',{id:requestId,protocol:3,instrument:stock,seats:draft.seats,topic:draft.topic,materials:draft.materials||[],language:language()});
      const sameRequest=scope.draft.requestId===requestId,stored=read(prefix+scope.stock,null);
      if(stored?.requestId===requestId){delete stored.requestId;write(prefix+scope.stock,stored);}
      if(sameRequest)delete scope.draft.requestId;
      if(stillHere()&&sameRequest&&!observed)await view(r.id);
      history().catch(()=>{});

    }catch(e){$('notice').textContent='開庭請求：'+e.message;}
    finally{busy=false;readiness();}
  };
  if(stock)$('instrument').append(option(stock,stock));
  $('instrument').value=stock;live.render(null);restore();checkAdapters();
  api('/api/context/catalog').then(data=>{
    for(const item of data.instruments||[])if(item.instrument!==stock)$('instrument').append(option(item.instrument,item.instrument));
    if(!stock){const saved=read(prefix+'stock','');const chosen=data.instruments.find(i=>i.instrument===saved)||data.instruments.find(i=>i.instrument==='NASDAQ:NVDA')||data.instruments.find(i=>i.articles)||data.instruments[0];if(chosen)selectStock(chosen.instrument);}
    else if(parent!==window)parent.postMessage({arenaStock:stock,arenaRun:new URLSearchParams(location.search).get('run')||undefined},location.origin);
    if(stock)$('instrument').querySelector('option[value=""]').disabled=true;
  }).catch(()=>{});
  window.addEventListener('atlas-language',()=>{syncDefaultTopic();if(!writing)paintBoard();readiness();history().catch(()=>{});});
  history().then(runs=>{const requested=new URLSearchParams(location.search).get('run');if(requested&&runs.some(r=>r.id===requested&&r.instrument===stock)){ $('history').value=requested;view(requested); }}).catch(()=>{$('record').textContent='連上主機橋接後即可讀取庭次紀錄。';});
})();
