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
  const statuses = { running:'進行中', done:'完成', completed:'已結束', partial:'部分完成', interrupted:'服務中斷', cancelled:'已停止', failed:'失敗' };
  const fallback = [
    ['codex','Codex','在橋接主機執行 codex login。'],
    ['claude','Claude Code','在橋接主機執行 claude auth login。'],
    ['ollama','Ollama','在橋接主機執行 ollama serve，再下載模型。'],
    ['gemini','Gemini CLI','在橋接主機配置 GEMINI_API_KEY 與 Gemini CLI。']
  ].map(([id,name,connection])=>({id,name,connection,available:false,models:[]}));
  const slots = ['pro','con'].flatMap(side=>Object.keys(roles).slice(0,4).map(role=>side+'-'+role))
    .concat(['judge-1','judge-2','judge-3']);
  const roleOf = seat => seat.startsWith('judge-') ? 'judge' : seat.split('-')[1];
  const seatName = seat => seat.startsWith('judge-') ? '評審 '+seat.slice(-1) : sides[seat.split('-')[0]]+'・'+roles[roleOf(seat)][0];
  const el = (tag,text) => { const n=document.createElement(tag); if(text!=null)n.textContent=text; return n; };
  const rawEl=(tag,text)=>{const n=el(tag,text);n.className='raw';return n;};
  const option = (value,label) => { const n=el('option',label); n.value=value; return n; };
  const portrait = window.ArenaLive.figure;
  const live = window.ArenaLive.mount({api,seatName});
  const read = (key,def) => { try {return JSON.parse(localStorage.getItem(key)) ?? def;} catch {return def;} };
  const write = (key,data) => { try {localStorage.setItem(key,JSON.stringify(data));} catch { $('notice').textContent='瀏覽器無法儲存本機草稿。';} };
  const prefix='stocknexus.arena.v1.';
  const language=()=>window.AtlasI18n?.language()||'zh-Hant';
  const auth={
    codex:{kind:'需要主機登入',hint:'沿用橋接主機的 Codex 登入。未登入時，在主機終端機執行 codex login。',url:'https://developers.openai.com/codex/auth/'},
    ollama:{kind:'本機不需登入',hint:'本機模型不需登入。啟動 Ollama 並下載模型；雲端模型另需 ollama signin。',url:'https://docs.ollama.com/api/authentication'},
    claude:{kind:'需要主機登入',hint:'在橋接主機執行 claude auth login，完成瀏覽器登入後回來重新檢查。',url:'https://code.claude.com/docs/en/authentication'},
    gemini:{kind:'需要主機 API key',hint:'目前轉接器使用 GEMINI_API_KEY；Gemini CLI 的瀏覽器 OAuth 登入不會沿用。設定主機金鑰後重啟橋接。',url:'https://geminicli.com/docs/get-started/authentication/'}
  };
  let stock=new URLSearchParams(location.search).get('instrument')||'';
  let profiles=read(prefix+'profiles',[]), draft, selected=null, editing=null, adapters=fallback;
  let bridge=false, busy=false, observed=null, poll=null, selectedRun='', generation=0;
  async function api(path,body) {
    const res=await fetch(path,body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    const data=await res.json().catch(()=>({}));
    if(!res.ok) throw Error(data.error || 'HTTP '+res.status);
    return data;
  }
  function restore() {
    draft=read(prefix+stock,{seats:{},topic:''});
    if(!draft.topic&&stock){draft.topic=language()==='en'?`Does the stored evidence support ${stock.split(':')[1]}'s growth thesis?`:`現有新聞與 Wiki 觀點，是否支持 ${stock.split(':')[1]} 的成長論點？`;remember();}
    $('topic').value=draft.topic;
    paintBoard();
    selected=null;
    drawPalette(); drawSeats();live.preview(stock);
  }
  function remember() {write(prefix+stock,draft);}
  function markChanged() {delete draft.requestId; remember();}
  function able(profile) {
    const adapter=adapters.find(a=>a.id===profile.runtime);
    return adapter?.available && (adapter.manualModel || adapter.models.includes(profile.model));
  }
  function readiness() {
    const seats=Object.entries(observed?.seats||draft.seats), team=seats.filter(([key])=>!key.startsWith('judge')).length;
    const jury=seats.length-team;
    $('count').textContent='辯方 '+team+'/8　評審 '+jury+'/3';
    const message=observed?'正在檢視庭次，可返回排席配置下一庭':busy?'正在送出開庭請求':
      !draft.topic.trim()?'請先填寫辯論主題':team<8||!jury?'雙方各需四席，並至少配置一位評審':
      !bridge?'請啟動主機橋接並檢查連線':seats.some(([,p])=>!able(p))?'部分席位的執行環境或模型無法使用':'';
    $('gavel').disabled=Boolean(message);
    $('ready').textContent=message||'本庭含準備、攻防與評審，最多 '+(30+2*jury)+' 次席位呼叫。封存材料將送至所選模型。';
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
      e.preventDefault();node.classList.remove('drop-on');document.body.classList.remove('dragging-agent');document.querySelectorAll('.drag-origin').forEach(n=>n.classList.remove('drag-origin'));
      let payload;
      try {payload=JSON.parse(e.dataTransfer.getData('application/x-arena-profile'));}catch {return;}
      if(payload && Object.hasOwn(roles,payload.avatar))accept(payload);
    });
  }
  function card(profile,caption,detail) {
    const button=el('button'), label=el('span');
    button.className='avatar-card';button.type='button';button.dataset.avatar=profile.avatar;
    button.setAttribute('aria-pressed',String(selected?.avatar===profile.avatar && selected?.name===profile.name));
    label.append(profile.name?rawEl('strong',caption):el('strong',caption),el('small',detail));button.append(portrait(profile.avatar,profile.appearance),label);
    button.onclick=()=>{selected=profile;drawPalette();$('notice').textContent='已選 '+caption+'，請點選空席。';};
    drag(button,profile);return button;
  }
  function drawPalette() {
    $('palette').replaceChildren(...Object.entries(roles).map(([avatar,[name]],i)=>card({avatar,appearance:window.ArenaModels.appearance(avatar)},name,['立論與蒐證','驗證與反駁','盤點與深化','統整與答辯','逐項裁決'][i])));
    $('savedSection').hidden=!profiles.length;
    $('saved').replaceChildren(...profiles.map(p=>card(p,p.name,p.runtime+' · '+p.model)));
  }
  function drawSeats() {
    for(const key of ['pro','con','jury']) $(key).replaceChildren();
    for(const seat of slots) {
      const p=(observed?.seats||draft.seats)[seat], button=el('button'),label=el('span'),role=roleOf(seat);
      button.type='button';button.className='seat';button.dataset.seat=seat;
      button.dataset.avatar=p?.avatar||role;button.dataset.occupied=String(!!p);
      button.dataset.appearance=window.ArenaModels.appearance(p?.avatar||role,p?.appearance,seat);
      button.setAttribute('aria-label',seatName(seat)+' · '+(p?.name||'空席'));
      label.append(p?rawEl('strong',p.name):el('strong',role==='judge'?seatName(seat):roles[role][0]),
        el('small',p?roles[role][0]+' · '+p.model:'空席'));
      const icon=p?portrait(p.avatar,button.dataset.appearance):el('span','＋');icon.classList.add(p?'occupant':'vacant');const action=el('small');action.className='action-state';label.append(action);button.append(icon,label);
      button.onclick=()=>openSeat(seat,p||selected||{avatar:role});
      button.disabled=!!observed;
      if(p&&!observed)drag(button,{...p,from:seat});
      drop(button,payload=>{
        if(observed||payload.from===seat)return;
        if(draft.seats[seat]){ $('notice').textContent='請先將原席位的代理人移出，再放入另一位。';return; }
        openSeat(seat,payload);
      });
      $(role==='judge'?'jury':seat.split('-')[0]).append(button);
    }
    live.seats();readiness();
  }
  function removeSeat(seat) {
    delete draft.seats[seat];markChanged();drawSeats();$('notice').textContent=seatName(seat)+' 已空出。';
  }
  function adapterMenu() {
    const adapter=adapters.find(a=>a.id===$('runtime').value)||fallback[0];
    $('models').replaceChildren(...adapter.models.map(m=>option(m,m)));
    $('model').placeholder=adapter.models[0]||({claude:'sonnet',gemini:'模型 ID',ollama:'模型名稱:標籤',codex:'模型 ID'})[adapter.id];
    $('connection').textContent=(adapter.planned?'規劃中':adapter.available?'已偵測執行環境':bridge?'尚未偵測到':'橋接離線')+' · '+adapter.connection;
    $('authHint').textContent=auth[adapter.id]?.hint||'';
    $('authLink').href=auth[adapter.id]?.url||'#';
  }
  function openSeat(seat,p) {
    editing={seat,from:p.from,avatar:p.avatar};
    $('sideName').textContent=sides[seat.split('-')[0]];
    $('soulTitle').textContent='配置'+roles[roleOf(seat)][0];
    $('appearance').replaceChildren(...Object.entries(window.ArenaModels.forms).map(([id,label])=>option(id,label)));
    $('appearance').value=window.ArenaModels.appearance(p.avatar,p.appearance,seat);
    $('portrait').replaceChildren(portrait(p.avatar,$('appearance').value));
    $('duty').textContent=roles[roleOf(seat)][1];$('agentName').value=p.name||seatName(seat);
    $('runtime').replaceChildren(...adapters.map(a=>option(a.id,a.name)));
    $('runtime').value=p.runtime||'codex';adapterMenu();$('model').value=p.model||adapters.find(a=>a.id===$('runtime').value)?.models[0]||'';
    $('persona').value=p.persona||'';$('weight').value=String(p.weight||1);$('weightRow').hidden=roleOf(seat)!=='judge';
    $('remove').hidden=!draft.seats[seat];$('soul').showModal();
  }
  async function checkAdapters() {
    try{adapters=(await api('/api/arena/catalog')).adapters;bridge=true;}
    catch{adapters=fallback;bridge=false;}
    if($('soul').open)adapterMenu();drawConnections();readiness();
  }
  function setupModels(){
    const a=adapters.find(a=>a.id===$('setupRuntime').value)||fallback[0];
    $('setupModels').replaceChildren(...a.models.map(m=>option(m,m)));
    $('setupModel').value=a.models.includes('gpt-6.1-sol')?'gpt-6.1-sol':a.models[0]||'';
    $('setupModel').placeholder=a.id==='claude'?'sonnet':'模型 ID';
    $('fillSeats').disabled=!a.available||!!observed;
  }
  function drawConnections(){
    $('connectionSummary').textContent=adapters.filter(a=>a.available).map(a=>a.name).join(' · ')||'橋接離線';
    const old=$('setupRuntime').value;
    $('setupRuntime').replaceChildren(...adapters.map(a=>option(a.id,a.name+(a.available?' · 已連線':' · 未就緒'))));
    $('setupRuntime').value=old||adapters.find(a=>a.available)?.id||'codex';setupModels();
    $('runtimeCards').replaceChildren(...adapters.map(a=>{
      const row=el('section'),head=el('header'),state=el('span',a.available?'已連線':'未就緒');row.dataset.runtime=a.id;state.className=a.available?'runtime-ready':'runtime-offline';
      head.append(el('h3',a.name),state);row.append(head,el('small',auth[a.id]?.kind),el('p',auth[a.id]?.hint),el('p',a.connection));
      const link=el('a','登入說明 ↗');link.href=auth[a.id]?.url;link.target='_blank';link.rel='noopener noreferrer';row.append(link);return row;
    }));
  }
  function paintBoard(edit=false){
    const value=$('topic').value;$('topicInk').textContent=value||'寫下雙方可以辯論的研究命題…';
    document.querySelector('.board').classList.toggle('is-writing',edit);$('topic').hidden=!edit;$('topicInk').hidden=edit;$('finishTopic').hidden=!edit;
    $('topicInk').disabled=!!observed;
  }
  function selectStock(ident){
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
    const box=$('record');
    const expanded=new Set(observed?.id===r.id ? [...box.querySelectorAll('details[open]')].map(d=>d.dataset.key) : []);
    const section=key=>{const details=el('details');details.dataset.key=key;details.open=expanded.has(key);return details;};
    const switched=observed?.id!==r.id;
    observed=r;
    if(switched&&r.instrument){stock=r.instrument;write(prefix+'stock',stock);if(parent!==window)parent.postMessage({arenaStock:stock,arenaRun:r.id},location.origin);}
    $('draftMode').hidden=false;$('topic').readOnly=true;$('topic').value=r.topic;paintBoard();$('instrument').disabled=true;
    if(r.instrument && ![...$('instrument').options].some(o=>o.value===r.instrument))$('instrument').append(option(r.instrument,r.instrument));
    $('instrument').value=r.instrument||'';
    if(switched)drawSeats();live.render(r);
    box.replaceChildren(rawEl('h3',r.topic),el('p',(r.instrument||'無指定標的')+' · '+statuses[r.status]+(r.status==='running'?' · '+live.phaseName(r.phase):'')+' · '+r.turns.filter(t=>t.status==='done').length+' 回合完成'));
    if(r.status==='running'){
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
      const details=section((turn.phase||'')+turn.seat+turn.task);details.append(el('summary',(turn.phase?live.phaseName(turn.phase)+' · ':'')+seatName(turn.seat)+' · '+statuses[turn.status]));if(turn.claim)details.firstElementChild.append(rawEl('span',' · '+turn.claim.statement));
      details.append(el('p',r.seats[turn.seat].name+' · '+r.seats[turn.seat].runtime+' / '+r.seats[turn.seat].model));
      if(turn.note)details.append(el('small','隊內簡報'),rawEl('p',turn.note));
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
    readiness();
  }
  async function view(id) {
    const epoch=++generation;clearTimeout(poll);selectedRun=id;write(prefix+'lastRun',id);
    if(!id){observed=null;$('record').textContent='尚未選取庭次。';$('draftMode').hidden=true;
      $('instrument').disabled=false;$('instrument').value=stock;$('topic').readOnly=false;restore();live.render(null);if(parent!==window)parent.postMessage({arenaStock:stock},location.origin);history().catch(()=>{});return;}
    try{
      const run=await api('/api/arena/run?id='+encodeURIComponent(id));if(epoch!==generation)return;
      showRun(run);if(run.status==='running')poll=setTimeout(()=>view(id),950);else await history();
    }catch(e){if(epoch!==generation)return;$('record').textContent='讀取庭次失敗：'+e.message;poll=setTimeout(()=>view(id),6000);}
  }
  $('binding').onsubmit=e=>{
    e.preventDefault();
    const {seat,avatar,from}=editing;
    const p={avatar,appearance:$('appearance').value,runtime:$('runtime').value,model:$('model').value.trim(),name:$('agentName').value.trim(),persona:$('persona').value.trim(),weight:roleOf(seat)==='judge'?Number($('weight').value):1};
    if(!p.name||!(/^[a-zA-Z0-9][a-zA-Z0-9_./:-]{0,127}$/).test(p.model)){ $('connection').textContent='請填寫代理人名稱及有效的模型 ID。';return;}
    if(from&&from!==seat)delete draft.seats[from];draft.seats[seat]=p;
    profiles=[p,...profiles.filter(other=>other.name!==p.name)].slice(0,32);write(prefix+'profiles',profiles);
    selected=null;markChanged();drawPalette();drawSeats();$('soul').close();const seated=document.querySelector('[data-seat="'+seat+'"]');seated.classList.add('just-seated');setTimeout(()=>seated.classList.remove('just-seated'),650);$('notice').textContent=p.name+' 已入席。';
  };
  $('dismiss').onclick=()=>$('soul').close();
  $('appearance').onchange=()=>$('portrait').replaceChildren(portrait(editing.avatar,$('appearance').value));
  $('remove').onclick=()=>{removeSeat(editing.seat);$('soul').close();};
  $('runtime').onchange=()=>{adapterMenu();$('model').value=adapters.find(a=>a.id===$('runtime').value)?.models[0]||'';};
  $('refresh').onclick=checkAdapters;
  drop($('library'),p=>{if(slots.includes(p.from))removeSeat(p.from);});
  $('topic').oninput=()=>{draft.topic=$('topic').value;markChanged();readiness();};
  $('topicInk').onclick=()=>{paintBoard(true);$('topic').focus();};
  $('finishTopic').onclick=()=>{paintBoard();$('topicInk').focus();};
  $('topic').onblur=()=>paintBoard();
  $('topic').onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();paintBoard();$('topicInk').focus();}};
  $('instrument').onchange=()=>selectStock($('instrument').value);
  $('openConnections').onclick=()=>{$('connections').showModal();drawConnections();};
  $('closeConnections').onclick=()=>$('connections').close();
  $('recheckConnections').onclick=checkAdapters;$('setupRuntime').onchange=setupModels;
  $('fillSeats').onclick=()=>{
    const runtime=$('setupRuntime').value,model=$('setupModel').value.trim();
    if(observed||!model||!able({runtime,model})){$('setupStatus').textContent='部分席位的執行環境或模型無法使用';return;}
    for(const seat of slots.filter(s=>!s.startsWith('judge-')||s==='judge-1'))if(!draft.seats[seat])draft.seats[seat]={avatar:roleOf(seat),appearance:window.ArenaModels.appearance(roleOf(seat),null,seat),name:seatName(seat),runtime,model,weight:1};
    markChanged();drawSeats();$('connections').close();
  };
  $('syncRetry').onclick=()=>{if(parent!==window)parent.postMessage({arenaStock:stock,arenaRun:selectedRun||undefined,arenaRetry:true},location.origin);};
  window.addEventListener('message',e=>{if(e.source!==parent||e.origin!==location.origin||e.data?.arenaSync?.instrument!==stock)return;const failed=[e.data.arenaSync.news,e.data.arenaSync.wiki].includes('rejected');$('syncStatus').textContent=failed?'背景資料讀取失敗，請重試':'背景資料已同步';$('syncRetry').hidden=!failed;$('syncStatus').dataset.error=e.data.arenaSync.error||'';});
  $('draftMode').onclick=()=>{ $('history').value='';view(''); };
  $('history').onchange=()=>view($('history').value);
  $('gavel').onclick=async()=>{
    if($('gavel').disabled)return;
    busy=true;readiness();
    try{
      const requestId=draft.requestId||crypto.randomUUID();draft.requestId=requestId;remember();
      const r=await api('/api/arena/start',{id:requestId,instrument:stock,seats:draft.seats,topic:draft.topic});
      delete draft.requestId;remember();showRun(r);
      await view(r.id);
      history().catch(()=>{});

    }catch(e){$('notice').textContent='開庭請求：'+e.message;}
    finally{busy=false;readiness();}
  };
  if(stock)$('instrument').append(option(stock,stock));
  $('instrument').value=stock;restore();live.render(null);checkAdapters();
  api('/api/context/catalog').then(data=>{
    for(const item of data.instruments||[])if(item.instrument!==stock)$('instrument').append(option(item.instrument,item.instrument));
    if(!stock){const saved=read(prefix+'stock','');const chosen=data.instruments.find(i=>i.instrument===saved)||data.instruments.find(i=>i.instrument==='NASDAQ:NVDA')||data.instruments.find(i=>i.articles)||data.instruments[0];if(chosen)selectStock(chosen.instrument);}
    else if(parent!==window)parent.postMessage({arenaStock:stock,arenaRun:new URLSearchParams(location.search).get('run')||undefined},location.origin);
    if(stock)$('instrument').querySelector('option[value=""]').disabled=true;
  }).catch(()=>{});
  window.addEventListener('atlas-language',()=>history().catch(()=>{}));
  history().then(runs=>{const requested=new URLSearchParams(location.search).get('run');if(requested&&runs.some(r=>r.id===requested&&r.instrument===stock)){ $('history').value=requested;view(requested); }}).catch(()=>{$('record').textContent='連上主機橋接後即可讀取庭次紀錄。';});
})();
