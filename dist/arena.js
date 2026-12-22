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
  const statuses = { running:'進行中', awaiting_review:'等待開始評審', done:'完成', completed:'已結束', partial:'部分完成', interrupted:'服務中斷', cancelled:'已停止', failed:'失敗' };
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
  // Keep canonical names in drafts and requests. Localize only generated labels.
  const roleEnglish={scout:'Researcher',challenger:'Challenger',planner:'Planner',lead:'Lead',judge:'Reviewer'};
  const englishSeat=seat=>seat.startsWith('judge-')?'Reviewer '+seat.slice(-1):
    (seat.startsWith('pro-')?'For':'Against')+' · '+roleEnglish[roleOf(seat)];
  window.AtlasI18n?.extend?.(Object.fromEntries(slots.map(id=>[seatName(id),englishSeat(id)])));
  const legacySeat=new Map(slots.flatMap(id=>[[seatName(id),id],[englishSeat(id),id]]));
  function defaultName(p){
    if(p.nameOrigin)return p.nameOrigin==='seat';
    return !p.name||legacySeat.has(p.name)||p.name===roles[p.avatar]?.[0]||p.name===roleEnglish[p.avatar];
  }
  function profileLabel(p,seat){
    if(!defaultName(p))return p.name;
    const id=seat||legacySeat.get(p.name);
    if(id)return language()==='en'?englishSeat(id):seatName(id);
    return language()==='en'?roleEnglish[p.avatar]:roles[p.avatar][0];
  }
  const translate=text=>window.AtlasI18n?.t(text)||text;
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
  const languageName=lang=>language()==='en'?(lang==='en'?'English':'Traditional Chinese'):(lang==='en'?'英文':'繁體中文');
  // A ticker alone is not evidence that a question is in English.
  function topicLanguage(text){
    const han=text.match(/\p{Script=Han}/gu)?.length||0;
    const words=text.match(/[A-Za-z]*[a-z][A-Za-z]*/g)?.length||0;
    if(han&&han*2>=words)return 'zh-Hant';
    return words||/\b[A-Z]{2,}\s+[A-Z]{2,}\s+[A-Z]{2,}\b/.test(text)?'en':null;
  }
  function boardTitle(run){
    if(run.boardTopic)return run.boardTopic;
    if(!run.topicLanguage||run.topicLanguage===run.language)return run.topic;
    if(run.phase==='prepare'&&run.status==='running')return run.language==='en'?'Preparing question…':'正在整理命題…';
    return (run.language==='en'?'Original question · ':'原始命題 · ')+run.topic;
  }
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
  let checking=false,loadingRun=!!stock,cancelling='',submitPhase='',draftRevision=0;
  let lastActivity='';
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
  function markChanged() {
    draftRevision++;delete draft.requestId;remember();
    if(!observed&&stock)write(prefix+'lastRun.'+stock,'');
  }
  function able(profile) {
    const adapter=adapters.find(a=>a.id===profile.runtime);
    return adapter?.available && /^[a-zA-Z0-9][a-zA-Z0-9_./:-]{0,127}$/.test(profile.model||'') &&
      (adapter.manualModel || adapter.models.includes(profile.model));
  }
  let reviewDraft=null;
  const reviewing=()=>observed?.status==='awaiting_review'&&
    (!observed.phase||observed.phase==='awaiting_review')&&!observed.turns.some(t=>t.status==='running');
  const editable=seat=>!seat||!observed||(reviewing()&&seat.startsWith('judge-'));
  const currentSeats=()=>reviewing()?{...Object.fromEntries(Object.entries(observed.seats).filter(([id])=>!id.startsWith('judge-'))),...(reviewDraft?.seats||{})}:observed?.seats||draft.seats;
  function saveReview(){delete reviewDraft.requestId;write(prefix+'review.'+observed.id,reviewDraft);}
  const remaining=()=>slots.filter(id=>editable(id)&&!currentSeats()[id]);
  const setupProfile=()=>({runtime:$('setupRuntime').value,model:chosenModel('setupModel','setupManualModel')});
  function activity(id,working){
    const b=$(id);
    if(working)b.setAttribute('aria-busy','true');else b.removeAttribute('aria-busy');
  }
  function readiness() {
    const data=currentSeats(),count=side=>Object.keys(data).filter(id=>id.startsWith(side+'-')).length;
    const pro=count('pro'),con=count('con'),jury=count('judge'),review=reviewing();
    const t=(zh,en)=>language()==='en'?en:zh;
    const gavel=$('gavel'),cost=$('modelCost'),seatAll=$('seatAll'),reviewButton=$('startReview');
    const missing=remaining().length,setup=setupProfile(),readyModel=able(setup);
    const running=observed?.status==='running'||observed?.turns.some(x=>x.status==='running');
    const reading=loadingRun||!!(selectedRun&&observed?.id!==selectedRun);
    const locked=busy||reading||!!cancelling||running||!!(observed&&!review);
    seatAll.hidden=!!(observed&&!review)||reading;
    seatAll.disabled=!!(locked||checking||!missing);
    seatAll.textContent=review?(missing?t('補齊三位評審','Seat all reviewers'):t('評審已到齊','Reviewers seated')):
      !missing?t('全員已入席','All seated'):!pro&&!con&&!jury?t('全員入席','Seat everyone'):t('補齊空席','Fill empty seats');
    seatAll.title=t('只補空席，保留現有設定。','Keeps occupied seats. ')+(readyModel?setup.runtime+' / '+setup.model:t('請先設定模型','Choose a model first'));
    seatAll.classList.toggle('next-action',!seatAll.disabled&&(!pro||!con||review&&!jury));
    $('fillSeats').disabled=!!(locked||checking||!missing||!readyModel);
    const judging=running&&observed.phase==='judge';
    reviewButton.hidden=!review&&submitPhase!=='review'&&!judging;
    reviewButton.textContent=judging?t('評審進行中','Review in progress'):
      submitPhase==='review'?t('正在啟動評審…','Starting review…'):t('開始評審','Start review');
    activity('openConnections',checking);
    activity('seatAll',checking&&!!missing);
    activity('gavel',submitPhase==='debate');
    activity('startReview',submitPhase==='review'||judging);
    activity('openEvents',!!(running||busy||loadingRun||cancelling));
    const status={run:observed?.id||'',status:observed?.status||'',busy:!!(checking||loadingRun||busy||cancelling||running)};
    if(parent!==window&&JSON.stringify(status)!==lastActivity){
      lastActivity=JSON.stringify(status);parent.postMessage({arenaActivity:status},location.origin);
    }
    $('count').textContent=t('支持 ','Pro ')+pro+' · '+t('反對 ','Con ')+con+' · '+t('評審 ','Jury ')+jury;
    $('phaseTrack').hidden=!observed;
    const action=t('開始辯論','Start debate');
    gavel.textContent=action;gavel.title=action;
    let cue='',hint='';
    if(cancelling)hint=t('正在停止本庭…','Stopping this hearing…');
    else if(busy)hint=t('正在送出…','Submitting…');
    else if(reading)hint=loadingRun?t('正在讀取庭次…','Loading hearing…'):t('讀取失敗，正在等待重試','Could not load this hearing. Retrying soon.');
    else if(running)hint=observed.phase==='judge'?t('評審正在逐項核對證據。','Reviewers are checking each claim.'):
      t('本庭進行中，請等候本階段完成。','Hearing in progress. Wait for this stage to finish.');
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
      cue='judge';hint=t('按「補齊三位評審」，或拖曳加入一至三位評審。','Choose “Seat all reviewers” or drag one to three reviewers to the bench.');
    }else if(!review&&(!pro||!con)){
      cue=!pro&&!con?'both':!pro?'pro':'con';
      hint=cue==='both'?t('按「'+seatAll.textContent+'」安排雙方各 4 位和 3 位評審，也可各拖一位開始。','Choose “'+seatAll.textContent+'” for 4 per side and 3 reviewers. Drag one character to each side for a smaller debate.'):
       !pro?t('還缺一位支持方，拖曳角色到左側','Drag one more character to the left for the supporting side'):
            t('還缺一位反對方，拖曳角色到右側','Drag one more character to the right for the opposing side');
    }else if(checking){
      hint=t('正在確認模型連線…','Checking model connections…');
    }else if(!bridge||Object.entries(data).some(([id,p])=>(!review||id.startsWith('judge-'))&&!able(p))){
      cue='model';hint=t('請檢查模型連線與席位設定','Check model connections and seat settings');
    }else if(review){
      cue='review';hint=t(jury+' 位評審已入席。確認名單後按「開始評審」。',jury+(jury===1?' reviewer seated.':' reviewers seated.')+' Check the bench, then choose “Start review”.');
    }else{
      cue='gavel';hint=t('點法槌確認黑板與報告語言，再開始辯論。','Click the gavel to confirm the board and report language before starting.');
    }
    court.dataset.cue=writing?'':cue;
    gavel.disabled=cue!=='gavel'||!!writing;
    reviewButton.disabled=cue!=='review'||!!writing;
    if(gavel.disabled)gavel.title=hint;
    $('reuseRun').classList.toggle('next-action',cue==='reuse');
    reviewButton.classList.toggle('next-action',cue==='review');
    $('ready').textContent=observed?.language?t('本庭語言 · ','Hearing language · ')+languageName(observed.language)+'  ·  '+hint:hint;
    cost.textContent=cue==='review'?t('開始後最多呼叫模型 '+(jury*2)+' 次','Up to '+(jury*2)+' model calls after starting'):
      cue==='gavel'?t('將傳送材料至所選模型，最多 30 次呼叫','Evidence goes to the selected models · up to 30 calls'):
      !seatAll.hidden&&missing&&!checking?(readyModel?t('空席使用 ','New seats use ')+setup.model+t(' · 入席不會呼叫模型',' · Seating uses no model calls'):
        t('先在「模型連線」選擇可用模型','Select a model under Model connections')):'';
    $('openConnections').classList.toggle('needs-model',cue==='model');
    for(const id of ['pro','con','judge'])$(id+'Target').disabled=!!(busy||reading||cancelling);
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
    $('saved').replaceChildren(...profiles.map(p=>card(p,profileLabel(p),p.runtime+' · '+p.model,true)));
  }
  function seatLabel(button,p){
    const seat=button.dataset.seat,role=roleOf(seat);
    const title=language()==='en'?englishSeat(seat):seatName(seat);
    const duty=language()==='en'?roleEnglish[role]:roles[role][0];
    const name=p?profileLabel(p,seat):role==='judge'?title:duty;
    const empty=language()==='en'?'Vacant':'空席';
    button.dataset.ownI18n='true';
    button.setAttribute('aria-label',p?(name===title?title:title+' · '+name)+' · '+p.model:title+' · '+empty);
    button.title=button.getAttribute('aria-label');
    button.querySelector('strong').textContent=name;
    button.querySelector('small').textContent=p?duty+' · '+p.model:empty;
    const action=button.querySelector('.action-state');
    if(action.dataset.phase)action.textContent=translate(live.phaseName(action.dataset.phase));
  }
  function refreshNames(){
    const seats=currentSeats();
    for(const button of document.querySelectorAll('button.seat'))seatLabel(button,seats[button.dataset.seat]);
    document.querySelectorAll('#saved .avatar-card strong').forEach((el,i)=>el.textContent=profileLabel(profiles[i]));
    for(const el of $('record').querySelectorAll('[data-debater]')){
      const id=el.dataset.debater,p=observed?.seats[id];
      if(p)el.textContent=profileLabel(p,id);
    }
    if(editing&&$('soul').open&&editing.generated&&$('agentName').value===editing.initial){
      editing.initial=profileLabel(editing.profile,editing.seat);
      $('agentName').value=editing.initial;
    }
  }
  function drawSeats() {
    for(const key of ['pro','con','jury']) $(key).replaceChildren();
    for(const seat of slots) {
      const p=currentSeats()[seat], button=el('button'),label=el('span'),role=roleOf(seat);
      button.type='button';button.className='seat';button.dataset.seat=seat;
      button.dataset.avatar=p?.avatar||role;button.dataset.occupied=String(!!p);
      button.dataset.appearance=window.ArenaModels.appearance(p?.avatar||role,p?.appearance,seat);
      label.append(el('strong'),el('small'));
      const icon=p?portrait(p.avatar,button.dataset.appearance):el('span','＋');icon.classList.add(p?'occupant':'vacant');const action=el('small');action.className='action-state';label.append(action);button.append(icon,label);
      seatLabel(button,p);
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
  let codexNames=new Map(),codexRequest=0;
  async function refreshCodex(runtime){
    // Reopening the editor should see the same catalog as Chat without
    // probing every local runtime or changing an existing seat assignment.
    const codex=adapters.find(a=>a.id==='codex');
    if(runtime!=='codex'||checking||!codex?.available)return;
    const request=++codexRequest;
    let models;
    try{({models}=await api('/api/chat/models'));}
    catch{return;} // Keep the last working Arena catalog on a transient failure.
    if(request!==codexRequest||!Array.isArray(models)||!models.length||models.some(m=>!m?.id))return;
    const names=new Map(models.map(m=>[m.id,m.name||m.id]));
    const unchanged=codex.models.length===models.length&&codex.models.every((id,i)=>
      id===models[i].id&&codexNames.get(id)===names.get(id));
    if(unchanged)return;
    codexNames=names;
    codex.models=[...names.keys()];
    if($('soul').open&&$('runtime').value==='codex')modelOptions('model','manualModel',codex,$('model').value);
    if($('setupRuntime').value==='codex')setupModels($('setupModel').value);
    else readiness();
  }
  function modelOptions(id,manualId,adapter,value){
    const values=[...adapter.models];if(adapter.manualModel)values.push('__manual');
    if(value&&value!=='__manual'&&!values.includes(value)&&!adapter.manualModel)values.push(value);
    const names=adapter.id==='codex'?codexNames:null;
    $(id).replaceChildren(...values.map(m=>option(m,m==='__manual'?'自訂模型 ID':names?.get(m)||m)));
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
    $('duty').textContent=roles[role][1];
    Object.assign(editing,{profile:p,generated:defaultName(p),initial:profileLabel(p,seat)});
    $('agentName').value=editing.initial;
    $('runtime').replaceChildren(...adapters.map(a=>option(a.id,a.name)));
    $('runtime').value=p.runtime||'codex';const adapter=adapters.find(a=>a.id===$('runtime').value)||fallback[0];adapterMenu();modelOptions('model','manualModel',adapter,p.model);$('manualModel').value=adapter.manualModel?p.model||'':'';
    $('persona').value=p.persona||'';$('weight').value=String(p.weight||1);$('weightRow').hidden=role!=='judge';
    for(const input of $('binding').querySelectorAll('input,select,textarea'))input.disabled=!editable(seat);
    $('binding').querySelector('[type=submit]').disabled=!editable(seat);
    $('sealedProfile').hidden=editable(seat);$('copyProfile').hidden=!observed?.seats?.[seat];
    $('remove').hidden=!seat||!editable(seat)||!currentSeats()[seat];$('profileHint').hidden=!!seat;$('binding').querySelector('[type=submit]').textContent=seat?'確認入席':'儲存代理人';$('soul').showModal();readiness();
    if(editable(seat))refreshCodex($('runtime').value);
  }
  async function checkAdapters() {
    const buttons=[$('refresh'),$('recheckConnections')];
    if(buttons[0].disabled)return;
    ++codexRequest;
    checking=true;readiness();
    for(const button of buttons){button.disabled=true;button.setAttribute('aria-busy','true');}
    try{adapters=(await api('/api/arena/catalog')).adapters;bridge=true;}
    catch{adapters=fallback;bridge=false;}
    finally{checking=false;for(const button of buttons){button.disabled=false;button.removeAttribute('aria-busy');}}
    if($('soul').open)adapterMenu();
    drawConnections();
    if($('soul').open)refreshCodex($('runtime').value);
    else if($('connections').open)refreshCodex($('setupRuntime').value);
  }
  function setupModels(preferred){
    const a=adapters.find(a=>a.id===$('setupRuntime').value)||fallback[0];
    const model=[preferred,'gpt-6.1-sol'].find(id=>a.models.includes(id))||a.models[0];
    modelOptions('setupModel','setupManualModel',a,model);
    $('setupManualModelRow').hidden=!a.manualModel;
    readiness();
  }
  function drawConnections(){
    $('connectionSummary').textContent=adapters.filter(a=>a.available).map(a=>a.name).join(' · ')||(bridge?'未就緒':'橋接離線');
    const old=$('setupRuntime').value,model=$('setupModel').value;
    $('setupRuntime').replaceChildren(...adapters.map(a=>option(a.id,a.name+(a.available?' · 已連線':' · 未就緒'))));
    $('setupRuntime').value=adapters.find(a=>a.available&&a.id===old)?.id||
      adapters.find(a=>a.available&&a.models.length&&!a.manualModel)?.id||adapters.find(a=>a.available)?.id||'codex';
    setupModels($('setupRuntime').value===old?model:undefined);
    $('runtimeCards').replaceChildren(...adapters.map(a=>{
      const row=el('section'),head=el('header'),state=el('span',a.available?'已連線':'未就緒');row.dataset.runtime=a.id;state.className=a.available?'runtime-ready':'runtime-offline';
      head.append(el('h3',a.name),state);row.append(head,el('small',auth[a.id]?.kind),el('p',auth[a.id]?.hint),el('p',a.connection));
      if(!auth[a.id])return row;const link=el('a',auth[a.id].link);link.href=auth[a.id].url;link.target='_blank';link.rel='noopener noreferrer';row.append(link);return row;
    }));
  }
  function paintBoard(edit=false){
    const value=observed?boardTitle(observed):$('topic').value;
    $('topicInk').lang=observed?.language||topicLanguage(value)||language();
    $('topicInk').textContent=value||(language()==='en'?'Write a research question for both sides to debate…':'寫下雙方可以辯論的研究命題…');
    $('editTopic').textContent=observed?'閱讀封存命題':'編輯命題';
  }
  function openBoard(){
    if(writing)return;writing={value:$('topic').value,stock};$('boardEditor').hidden=false;readiness();
    $('topic').readOnly=!!observed;$('finishTopic').hidden=!!observed;
    document.querySelector('.court').dispatchEvent(new CustomEvent('arena-board-editor',{detail:true}));$('topic').focus({preventScroll:true});
  }
  function closeBoard(commit,focus=true){
    if(!writing)return;
    if(commit&&!observed&&writing.stock===stock){draft.topic=$('topic').value;draft.topicOrigin='custom';markChanged();readiness();}
    else $('topic').value=writing.value;
    writing=null;$('boardEditor').hidden=true;syncDefaultTopic();paintBoard();readiness();
    document.querySelector('.court').dispatchEvent(new CustomEvent('arena-board-editor',{detail:false}));if(focus)(document.querySelector('.court>canvas:not([hidden])')||$('editTopic')).focus({preventScroll:true});
  }
  function selectStock(ident,initial=false){
    closeLanguageCheck();
    closeBoard(false,false);
    ++generation;stopUpdates();selectedRun='';loadingRun=initial;
    activity('syncRetry',false);$('syncRetry').disabled=false;$('syncRetry').hidden=true;
    stock=ident;write(prefix+'stock',stock);$('instrument').value=stock;
    if(parent!==window){$('syncStatus').textContent='正在讀取本機股票資料…';parent.postMessage({arenaStock:stock},location.origin);}
    restore();
    if(initial)resumeHearing();else history().catch(()=>{});
  }
  function historyLabel(r){
    return (r.instrument?r.instrument+' · ':'')+r.topic+' · '+translate(statuses[r.status]);
  }
  async function history() {
    const scope=stock;
    const response=await api('/api/arena/runs');
    if(scope!==stock)return [];
    const matching=response.runs.filter(r=>r.instrument===stock);
    $('history').replaceChildren(option('','選擇庭次'),...matching.map(r=>{
      const item=option(r.id,historyLabel(r.id===selectedRun&&observed?.id===r.id?observed:r));
      item.className='raw';return item;
    }));
    $('history').value=selectedRun;
    if(!selectedRun&&matching.length){const latest=matching[0];const open=el('button','開啟討論');open.onclick=()=>view(latest.id);$('record').replaceChildren(rawEl('h3',latest.topic),el('p',latest.instrument+' · '+statuses[latest.status]),open);}
    else if(!selectedRun)$('record').textContent='尚未選取庭次。';
    return response.runs;
  }
  // An explicit draft choice belongs to this instrument. Never restart a model
  // from navigation, even when the saved draft has all eleven seats filled.
  async function resumeHearing(){
    const epoch=generation,version=draftRevision,requested=new URLSearchParams(location.search).get('run');
    const scoped=read(prefix+'lastRun.'+stock,null);
    const saved=scoped??read(prefix+'lastRun',null);
    try{
      const runs=(await history()).filter(r=>r.instrument===stock);
      if(epoch!==generation||version!==draftRevision||writing||$('soul').open||busy)return;
      const active=r=>['running','awaiting_review'].includes(r?.status);
      const previous=runs.find(r=>r.id===saved);
      let resume;
      if(requested)resume=runs.find(r=>r.id===requested);
      else if(scoped!==''){
        if(active(previous))resume=previous;
        else if(active(runs[0]))resume=runs[0];
        else if(scoped&&['completed','partial'].includes(previous?.status))resume=previous;
      }
      if(resume){$('history').value=resume.id;return view(resume.id);}
      if(requested)$('notice').textContent=language()==='en'?'Hearing not found for this stock. Showing your draft.':'此股票查無指定庭次，目前顯示草稿。';
    }catch{
      if(epoch===generation){
        const retry=el('button',language()==='en'?'Retry hearing history':'重新讀取庭次');
        retry.onclick=()=>{loadingRun=true;readiness();resumeHearing();};
        $('record').replaceChildren(retry);
      }
    }finally{
      if(epoch===generation){loadingRun=false;readiness();}
    }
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
    // A polling fallback or an older list response may lag behind the actual hearing.
    if(switched||statusChanged){
      const item=Array.from($('history').options).find(o=>o.value===r.id);
      if(item){ item.textContent=historyLabel(r);$('history').value=r.id; }
    }
    observed=r;if(reviewing()&&(switched||!reviewDraft))reviewDraft=read(prefix+'review.'+r.id,{seats:Object.fromEntries(Object.entries(r.seats).filter(([id])=>id.startsWith('judge-')))});else if(!reviewing())reviewDraft=null;
    if(switched&&r.instrument){stock=r.instrument;write(prefix+'stock',stock);if(parent!==window)parent.postMessage({arenaStock:stock,arenaRun:r.id},location.origin);}
    $('draftMode').hidden=false;$('reuseRun').hidden=false;$('editTopic').textContent='閱讀封存命題';$('topic').readOnly=true;
    if($('topic').value!==r.topic)$('topic').value=r.topic;
    if(switched||$('topicInk').textContent!==boardTitle(r))paintBoard();
    $('instrument').disabled=true;
    if(r.instrument && ![...$('instrument').options].some(o=>o.value===r.instrument))$('instrument').append(option(r.instrument,r.instrument));
    $('instrument').value=r.instrument||'';
    if(switched||statusChanged)drawSeats();live.render(r);window.ArenaProgress?.render(r,seatName,live.phaseName,profileLabel);
    const stage=['running','cancelled','interrupted'].includes(r.status)&&r.phase?' · '+live.phaseName(r.phase):'';
    box.replaceChildren(rawEl('h3',r.topic),el('p',(r.instrument||'無指定標的')+' · '+statuses[r.status]+stage+' · '+r.turns.filter(t=>t.status==='done').length+(r.phase==='prepare'?' 項工作完成':' 回合完成')));
    if(['running','awaiting_review'].includes(r.status)){
      const stop=el('button','停止本庭');
      stop.disabled=cancelling===r.id;
      if(stop.disabled)stop.setAttribute('aria-busy','true');
      stop.onclick=async()=>{
        if(cancelling||busy)return;
        cancelling=r.id;stop.disabled=true;stop.setAttribute('aria-busy','true');readiness();
        try{await api('/api/arena/cancel',{id:r.id});if(selectedRun===r.id)await view(r.id);}
        catch(e){if(selectedRun===r.id)$('notice').textContent=e.message;}
        finally{cancelling='';stop.disabled=false;stop.removeAttribute('aria-busy');readiness();}
      };box.append(stop);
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
      const profile=r.seats[turn.seat],name=rawEl('span',profileLabel(profile,turn.seat)),byline=rawEl('p');
      name.dataset.debater=turn.seat;byline.append(name,' · '+profile.runtime+' / '+profile.model);details.append(byline);
      if(turn.lookupAdjustment){
        const a=turn.lookupAdjustment;
        details.append(el('small','調閱校正 · 有效 '+a.accepted+' · 無效 '+a.invalid+' · 重複 '+a.duplicate+' · 超額 '+a.overLimit+' · 格式修正 '+a.normalized));
      }
      if(turn.note)details.append(el('small',turn.task==='research'?'研究筆記':'隊內簡報'),rawEl('p',turn.note));
      if(turn.claim?.responds_to)details.append(el('small','回應 '+turn.claim.responds_to));
      if(turn.error){
        details.append(el('p',turn.error));
        if(turn.error==='查閱的索引超出本庭資料範圍')details.append(el('p','這次查閱含無效編號或超過 8 筆。可沿用本庭配置重新辯論，原紀錄會保留。'));
      }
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
    closeLanguageCheck();
    if(!id||id!==selectedRun){window.ArenaProgress?.render(null);window.ArenaEdition?.render(null);}
    if(id!==selectedRun||!id){$('notice').textContent='';closeBoard(false,false);}
    const epoch=++generation;stopUpdates();selectedRun=id;
    write(prefix+'lastRun.'+stock,id);
    loadingRun=!!id&&observed?.id!==id;
    if(loadingRun)readiness();
    if(!id){observed=null;reviewDraft=null;$('record').textContent='尚未選取庭次。';$('draftMode').hidden=true;$('reuseRun').hidden=true;
      $('instrument').disabled=false;$('instrument').value=stock;$('topic').readOnly=false;live.render(null);restore();if(parent!==window)parent.postMessage({arenaStock:stock},location.origin);history().catch(()=>{});return;}
    try{
      const run=await api('/api/arena/run?id='+encodeURIComponent(id));if(epoch!==generation)return;
      loadingRun=false;showRun(run);
      if((['running','awaiting_review'].includes(run.status)||run.turns.some(t=>t.status==='running'))&&!document.hidden){
        const retry=()=>{if(epoch===generation&&!document.hidden)poll=setTimeout(()=>view(id),950);};
        updates=window.ArenaUpdates?.watch(id,next=>{if(epoch!==generation)return;const changed=observed?.status!==next.status;showRun(next);if(changed)history().catch(()=>{});},retry);
        if(!updates)retry();
      }else await history();
    }catch(e){if(epoch!==generation)return;loadingRun=false;readiness();$('record').textContent='讀取庭次失敗：'+e.message;poll=setTimeout(()=>view(id),6000);}
  }
  window.addEventListener('pagehide',stopUpdates);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopUpdates();else if(observed&&(['running','awaiting_review'].includes(observed.status)||observed.turns.some(t=>t.status==='running')))view(observed.id);});
  $('agentName').oninput=()=>{if(editing)editing.generated=false;};
  $('binding').onsubmit=e=>{
    e.preventDefault();
    const {seat,avatar,from,entry}=editing;if(busy||!editable(seat))return;
    const p={avatar,appearance:$('appearance').value,runtime:$('runtime').value,model:chosenModel('model','manualModel'),name:$('agentName').value.trim(),persona:$('persona').value.trim(),weight:(seat?roleOf(seat):avatar)==='judge'?Number($('weight').value):1};
    if(!p.name||!(/^[a-zA-Z0-9][a-zA-Z0-9_./:-]{0,127}$/).test(p.model)){ $('connection').textContent='請填寫代理人名稱及有效的模型 ID。';return;}
    p.nameOrigin=editing.generated&&p.name===editing.initial?'seat':'custom';
    if(p.nameOrigin==='seat')p.name=seat?seatName(seat):editing.profile.name||roles[avatar][0];
    if(!seat){profiles=[p,...profiles.filter(other=>other.name!==editing.profileName&&other.name!==p.name)].slice(0,32);write(prefix+'profiles',profiles);selected=p;drawPalette();$('soul').close();$('notice').textContent='代理人已儲存，可拖曳入席。';return;}
    const target=reviewing()?reviewDraft.seats:draft.seats;if(from&&from!==seat)delete target[from];target[seat]=p;
    profiles=[p,...profiles.filter(other=>other.name!==p.name)].slice(0,32);write(prefix+'profiles',profiles);
    selected=null;reviewing()?saveReview():markChanged();drawPalette();drawSeats();$('soul').close();live.arrive?.(seat,entry);const seated=document.querySelector('[data-seat="'+seat+'"]');seated.classList.add('just-seated');setTimeout(()=>seated.classList.remove('just-seated'),650);$('notice').textContent='';
  };
  $('dismiss').onclick=()=>$('soul').close();
  $('appearance').onchange=()=>$('portrait').replaceChildren(portrait(editing.avatar,$('appearance').value));
  $('remove').onclick=()=>{removeSeat(editing.seat);$('soul').close();};
  $('runtime').onchange=()=>{$('model').value='';$('manualModel').value='';adapterMenu();refreshCodex($('runtime').value);};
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
  $('openConnections').onclick=()=>{$('setupStatus').textContent='';$('connections').showModal();drawConnections();refreshCodex($('setupRuntime').value);};
  for(const id of ['connections','soul'])$(id).addEventListener('close',readiness);
  $('closeConnections').onclick=()=>$('connections').close();
  $('recheckConnections').onclick=checkAdapters;
  $('setupRuntime').onchange=()=>{$('setupManualModel').value='';$('setupStatus').textContent='';setupModels();refreshCodex($('setupRuntime').value);};
  $('setupModel').onchange=$('setupManualModel').oninput=()=>{$('setupStatus').textContent='';readiness();};
  function seatEveryone(){
    if(busy||checking||loadingRun||cancelling||observed&&!reviewing())return;
    const vacancies=remaining();
    if(!vacancies.length)return;
    const setup=setupProfile();
    if(!able(setup)){
      if(!$('connections').open)$('openConnections').click();
      $('setupStatus').textContent='請選擇已連線的環境和有效模型，再套用到空席。';
      ($('setupManualModelRow').hidden?$('setupRuntime'):$('setupManualModel')).focus();
      return;
    }
    const target=reviewing()?reviewDraft.seats:draft.seats;
    for(const seat of vacancies){
      const avatar=roleOf(seat);
      target[seat]={avatar,appearance:window.ArenaModels.appearance(avatar,null,seat),
        name:seatName(seat),nameOrigin:'seat',...setup,weight:1};
    }
    selected=null;
    reviewing()?saveReview():markChanged();
    if($('connections').open)$('connections').close();
    $('notice').textContent='';drawPalette();drawSeats();
    if(reviewing())$('startReview').focus({preventScroll:true});
  }
  $('seatAll').onclick=$('fillSeats').onclick=seatEveryone;
  $('syncRetry').onclick=()=>{if(parent!==window){activity('syncRetry',true);$('syncRetry').disabled=true;parent.postMessage({arenaStock:stock,arenaRun:selectedRun||undefined,arenaRetry:true},location.origin);}};
  window.addEventListener('message',e=>{if(e.source!==parent||e.origin!==location.origin||e.data?.arenaSync?.instrument!==stock)return;activity('syncRetry',false);$('syncRetry').disabled=false;const failed=[e.data.arenaSync.news,e.data.arenaSync.wiki].includes('rejected');$('syncStatus').textContent=failed?'背景資料讀取失敗，請重試':'背景資料已同步';$('syncRetry').hidden=!failed;$('syncStatus').dataset.error=e.data.arenaSync.error||'';});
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
  const check=$('languageCheck'),choices=[...check.querySelectorAll('input')];
  let press,confirmation=null;
  function closeLanguageCheck(){
    confirmation=null;
    if(check.open)check.close();
  }
  function describeLanguage(){
    const t=(zh,en)=>language()==='en'?en:zh;
    const source=confirmation.source,output=choices.find(c=>c.checked).value;
    const translate=source&&source!==output&&draft.topicOrigin!=='default';
    $('languageTitle').textContent=t('確認本庭語言','Confirm hearing language');
    $('languageTopic').lang=draft.topicOrigin==='default'?output:source||language();
    $('languageTopic').textContent=draft.topicOrigin==='default'?defaultTopic(output):draft.topic;
    $('languageMatch').hidden=draft.topicOrigin==='default';
    $('languageMatch').textContent=source?
      t('偵測到命題使用','Question appears to be in ')+languageName(source)+(source!==language()?t('，與介面語言不同。',' · Different from the interface.'):''):
      t('無法判斷命題語言，請選擇。','Question language unclear. Choose a language.');
    $('languageLegend').textContent=t('黑板、辯論、評審與報告','Board, debate, review and report');
    $('languagePolicy').textContent=(translate?t('準備時會翻譯題目，保留原題。','The question will be translated during preparation. The original is kept. '):'')+
      t('敲槌後本庭只使用所選語言。切換介面不會改寫內容或引文。','This choice is final. Switching the interface will not change this hearing or its sources.');
    $('languageCost').textContent=$('modelCost').textContent;
    $('cancelLanguage').textContent=t('取消','Cancel');
    $('confirmLanguage').textContent=t('確認並敲槌','Confirm and start');
  }
  check.onchange=describeLanguage;
  $('cancelLanguage').onclick=closeLanguageCheck;
  check.oncancel=()=>{confirmation=null;};
  $('confirmLanguage').onclick=()=>{
    const pending=confirmation;
    if(!check.open||!pending)return;
    closeLanguageCheck();
    if(observed||$('gavel').disabled||pending.draft!==draft||pending.revision!==draftRevision)return;
    const output=choices.find(c=>c.checked).value;
    return submitHearing('debate',output,pending.source);
  };
  $('gavel').onpointerdown=e=>{press={x:e.clientX,y:e.clientY};};
  $('gavel').onclick=e=>{
    if(e?.detail&&press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>6)return;
    if(observed||$('gavel').disabled||check.open)return;
    const source=topicLanguage(draft.topic);
    confirmation={draft,revision:draftRevision,source};
    const selected=choices.find(c=>c.value===(source||language()));
    selected.checked=true;describeLanguage();check.showModal();selected.focus();
  };
  $('startReview').onclick=()=>{
    if(reviewing()&&!$('startReview').disabled)return submitHearing('review',observed.language||language());
  };
  async function submitHearing(mode,output,source){
    if(busy||writing||$('soul').open||$('connections').open||cancelling||loadingRun)return;
    const scope={generation,stock,draft,run:observed?.id};
    const stillHere=()=>generation===scope.generation&&stock===scope.stock&&draft===scope.draft;
    busy=true;submitPhase=mode;
    if(mode==='debate')court.dispatchEvent(new CustomEvent('arena-strike'));
    readiness();
    try{
      if(mode==='review'){const requestId=reviewDraft.requestId||crypto.randomUUID();reviewDraft.requestId=requestId;write(prefix+'review.'+observed.id,reviewDraft);const r=await api('/api/arena/review',{id:observed.id,requestId,seats:reviewDraft.seats,language:output});if(stillHere()&&observed?.id===scope.run)await view(r.id);else history().catch(()=>{});return;}
      const requestId=draft.requestId||crypto.randomUUID();draft.requestId=requestId;remember();
      const generated=draft.topicOrigin==='default';
      const r=await api('/api/arena/start',{id:requestId,protocol:3,instrument:stock,seats:draft.seats,
        topic:generated?defaultTopic(output):draft.topic,materials:draft.materials||[],language:output,
        ...(!generated&&source&&source!==output&&{topicLanguage:source})});
      const sameRequest=scope.draft.requestId===requestId,stored=read(prefix+scope.stock,null);
      if(stored?.requestId===requestId){delete stored.requestId;write(prefix+scope.stock,stored);}
      if(sameRequest)delete scope.draft.requestId;
      if(stillHere()&&sameRequest&&!observed)await view(r.id);
      history().catch(()=>{});

    }catch(e){if(stillHere())$('notice').textContent=(mode==='review'?(language()==='en'?'Review could not start. ':'無法啟動評審。'):'開庭請求：')+e.message;}
    finally{
      busy=false;submitPhase='';
      if(stillHere()&&!observed&&!writing){syncDefaultTopic();paintBoard();}
      readiness();
    }
  }
  if(stock)$('instrument').append(option(stock,stock));
  $('instrument').value=stock;live.render(null);restore();checkAdapters();
  if(stock)resumeHearing();
  api('/api/context/catalog').then(data=>{
    for(const item of data.instruments||[])if(item.instrument!==stock)$('instrument').append(option(item.instrument,item.instrument));
    if(!stock){const saved=read(prefix+'stock','');const chosen=data.instruments.find(i=>i.instrument===saved)||data.instruments.find(i=>i.instrument==='NASDAQ:NVDA')||data.instruments.find(i=>i.articles)||data.instruments[0];if(chosen)selectStock(chosen.instrument,true);}
    else if(parent!==window)parent.postMessage({arenaStock:stock,arenaRun:selectedRun||(loadingRun&&new URLSearchParams(location.search).get('run'))||undefined},location.origin);
    if(stock)$('instrument').querySelector('option[value=""]').disabled=true;
  }).catch(()=>{});
  window.addEventListener('atlas-language',()=>{
    closeLanguageCheck();
    if(submitPhase!=='debate')syncDefaultTopic();
    if(!writing)paintBoard();
    refreshNames();readiness();history().catch(()=>{});
  });
})();
