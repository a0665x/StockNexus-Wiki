'use strict';
(() => {

 // Build safe DOM, never interpret model-provided HTML. Tables stay inside the chat pane.
 function renderMarkdown(parent,text){
  const make=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
  function inline(target,text){
   const re=/`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]\n]+)\]\(((?:https?:\/\/|\/(?![\/\\]))[^\s<>]+?)\)|https?:\/\/[^\s<>\])]+/g;let last=0;
   for(const m of text.matchAll(re)){
    target.append(document.createTextNode(text.slice(last,m.index)));
    if(m[1])target.append(make('code',m[1]));
    else if(m[2])target.append(make('strong',m[2]));
    else{
     const raw=m[4]||m[0];let url;
     try{url=new URL(raw,location.href);}catch{}
     if(url&&['http:','https:'].includes(url.protocol)&&(!raw.startsWith('/')||url.origin===location.origin)){
      const a=make('a',m[3]||m[0]);a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';target.append(a);
     }else target.append(document.createTextNode(m[0]));
    }
    last=m.index+m[0].length;
   }
   target.append(document.createTextNode(text.slice(last)));
  }
  function cells(line){return line.trim().replace(/^\|/,'').replace(/(?<!\\)\|$/,'').split(/(?<!\\)\|/).map(v=>v.trim().replace(/\\\|/g,'|'));}
  const lines=String(text).replace(/\r\n/g,'\n').split('\n');
  for(let i=0;i<lines.length;i++){
   if(/^\s*```/.test(lines[i])){const code=[];while(++i<lines.length&&!/^\s*```/.test(lines[i]))code.push(lines[i]);const pre=make('pre');pre.append(make('code',code.join('\n')));parent.append(pre);continue;}
   const divider=i+1<lines.length?cells(lines[i+1]):[];
   if(lines[i].includes('|')&&divider.length>1&&divider.every(c=>/^:?-{3,}:?$/.test(c))&&cells(lines[i]).length===divider.length){
    const wrap=make('div');wrap.className='chat-table-scroll';wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label',globalThis.AtlasI18n?.language()==='en'?'Response table':'回覆表格');const table=make('table'),head=make('thead'),body=make('tbody');
    const row=(values,tag)=>{const tr=make('tr');values.forEach((v,k)=>{const td=make(tag);if(tag==='th')td.scope='col';td.style.textAlign=divider[k]?.startsWith(':')&&divider[k]?.endsWith(':')?'center':divider[k]?.endsWith(':')?'right':'left';inline(td,v);tr.append(td);});return tr;};
    head.append(row(cells(lines[i]),'th'));i++;while(i+1<lines.length&&lines[i+1].includes('|')&&cells(lines[i+1]).length===divider.length)body.append(row(cells(lines[++i]),'td'));table.append(head,body);wrap.append(table);parent.append(wrap);continue;
   }
   if(!lines[i].trim())continue;const heading=lines[i].match(/^(#{1,4})\s+(.+)$/),bullet=lines[i].match(/^\s*[-*]\s+(.+)$/);const node=make(heading?'h'+Math.min(heading[1].length+2,6):bullet?'li':'p');inline(node,heading?heading[2]:bullet?bullet[1]:lines[i]);if(bullet){let ul=parent.lastElementChild;if(ul?.tagName!=='UL'){ul=make('ul');parent.append(ul);}ul.append(node);}else parent.append(node);
  }
 }

 function mount({runtime,detail,prefix='',title='新聞詳情',surface=null,project=null}){if(!runtime||!detail)return null;
 const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
 const tr=text=>AtlasI18n.t(text),format=(text,values)=>AtlasI18n.format(text,values);
 const tabs=make('div',null,'detail-tabs');tabs.dataset.ownI18n='';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','右側內容');
 const newsTab=make('button',title),chatTab=make('button','Chat Agent');
 for(const [b,id] of [[newsTab,'news'],[chatTab,'chat']]){b.type='button';b.id=prefix+id+'Tab';b.setAttribute('role','tab');b.setAttribute('aria-controls',prefix+id+'Page');tabs.append(b);}
 const deck=make('div',null,'detail-deck'),news=make('section',null,'detail-page'),chat=make('section',null,'detail-page');news.id=prefix+'newsPage';chat.id=prefix+'chatPage';chat.dataset.ownI18n='';
 for(const [p,id] of [[news,'news'],[chat,'chat']]){p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby',prefix+id+'Tab');}
 while(detail.firstChild)news.append(detail.firstChild);deck.append(news,chat);detail.append(tabs,deck);detail.classList.add('chat-ready');
 const toolbar=make('div',null,'chat-toolbar'),fresh=make('button','新對話'),stop=make('button','停止'),context=make('div',null,'chat-context'),messages=make('div',null,'chat-messages'),status=make('div','開啟 Chat 後連線。','chat-status'),form=make('form',null,'chat-compose'),input=make('textarea'),send=make('button',null,'chat-send');
 input.placeholder='整理我選取的新聞，或幫我調整畫面…';input.setAttribute('aria-label','向新聞助理提問');input.maxLength=24000;send.type='submit';send.disabled=true;send.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m21 3-6.5 18-4-7.5L3 9.5 21 3Z M10.5 13.5 21 3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';fresh.type=stop.type='button';stop.disabled=true;toolbar.append(fresh,stop);form.append(input,send);status.setAttribute('role','status');status.setAttribute('aria-live','polite');chat.append(toolbar,context,messages,status,form);
 const historyToggle=make('button',null,'chat-history-toggle'),historyPanel=make('section',null,'chat-history'),historyHeading=make('div',null,'chat-history-heading'),historyList=make('div',null,'chat-history-list');
 historyToggle.type='button';historyToggle.id=prefix+'chatHistoryToggle';historyToggle.setAttribute('aria-expanded','false');historyPanel.id=prefix+'chatHistory';historyToggle.setAttribute('aria-controls',historyPanel.id);historyPanel.hidden=true;historyPanel.append(historyHeading,historyList);toolbar.append(historyToggle);toolbar.after(historyPanel);
 const selection=make('span',null,'context-selection'),contextHelp=make('button',null,'help-trigger'),contextNote=make('span',null,'help-tip');
 context.classList.add('help-heading');contextNote.id=prefix+'chatContextHelp';contextNote.hidden=true;
 contextNote.setAttribute('role','tooltip');contextHelp.type='button';contextHelp.setAttribute('aria-describedby',contextNote.id);
 context.append(selection,contextHelp,contextNote);
 const ownerKey='stocknexus.chatOwner',activeKey='stocknexus.chatActive.'+(prefix||'news');
 const localRead=key=>{try{return localStorage.getItem(key);}catch{return null;}},localWrite=(key,value)=>{try{value?localStorage.setItem(key,value):localStorage.removeItem(key);}catch{}};
 let conversation=null,historyRows=[],changingConversation=false;
 const words=(zh,en)=>AtlasI18n.language()==='en'?en:zh;
 const trash='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7M14 10v7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 function renderHistory(){
  historyToggle.textContent=words('歷史對話','History');historyHeading.textContent=words('歷史對話','Conversations');historyList.replaceChildren();
  if(!historyRows.length)historyList.append(make('p',words('尚無對話，開始提問後會自動保存','Your conversations will appear here'),'chat-history-empty'));
  for(const item of historyRows){
   const row=make('div',null,'chat-history-row'),open=make('button',null,'chat-history-open'),remove=make('button',null,'chat-history-delete');open.type=remove.type='button';
   open.append(make('span',item.title||words('新對話','New chat')),make('small',[item.instrument,new Date(item.updated_at).toLocaleDateString(AtlasI18n.language())].filter(Boolean).join(' · ')));
   open.setAttribute('aria-current',String(item.id===conversation));open.disabled=remove.disabled=busy||changingConversation;open.onclick=()=>switchConversation(item.id);
   remove.innerHTML=trash;remove.title=remove.ariaLabel=words('刪除對話：','Delete conversation: ')+(item.title||words('新對話','New chat'));
   remove.onclick=async()=>{if(busy||changingConversation||!confirm(words('刪除這筆對話？本應用中的紀錄將無法復原。','Delete this conversation? Its app history cannot be recovered.')))return;
    changingConversation=true;renderHistory();try{await request('conversation',{action:'delete',id:item.id});if(conversation===item.id){conversation=null;localWrite(activeKey,null);messages.replaceChildren();setStatus(words('對話已刪除','Conversation deleted'));}await refreshHistory();}catch(error){showError(error);}finally{changingConversation=false;renderHistory();}};
   row.append(open,remove);historyList.append(row);
  }
 }
 async function refreshHistory(){if(!session)return;historyRows=(await(await request('history',{})).json()).conversations||[];renderHistory();}
 async function switchConversation(id){if(busy||changingConversation)return;changingConversation=true;fresh.disabled=true;renderHistory();try{
  const result=await(await request('conversation',{action:'open',id})).json();conversation=result.conversation.id;localWrite(activeKey,conversation);messages.replaceChildren();for(const entry of result.conversation.messages)message(entry.text,entry.role);
  if([...model.options].some(o=>o.value===result.conversation.model))model.value=result.conversation.model;lastData=null;await sync();setStatus(words('已開啟歷史對話 · 提問會使用目前畫面','Conversation restored · New turns use the current view'));
 }catch(error){showError(error);}finally{changingConversation=false;fresh.disabled=false;renderHistory();}}
 historyToggle.onclick=async()=>{historyPanel.hidden=!historyPanel.hidden;historyToggle.setAttribute('aria-expanded',String(!historyPanel.hidden));if(!historyPanel.hidden)try{await connect();await refreshHistory();}catch(error){showError(error);}};
 const model=make('select'),defaultOption=new Option('Codex default','');
 model.id=prefix+'chatModel';model.append(defaultOption);toolbar.prepend(model);
 let loadingModels=false;
 async function refreshModels(){
  if(loadingModels || busy)return;
  loadingModels=true;
  try{
   const response=await fetch('/api/chat/models');
   if(!response.ok)throw Error('Model catalog unavailable');
   const catalog=await response.json(),old=model.value;
   if(!Array.isArray(catalog.models))throw Error('Model catalog unavailable');
   model.replaceChildren(defaultOption,...catalog.models.map(m=>new Option(m.name||m.id,m.id)));
   if([...model.options].some(o=>o.value===old))model.value=old;
   model.title='';
  }catch(error){model.title=error.message;}finally{loadingModels=false;}
 }
 let statusState={source:'開啟 Chat 後連線。',values:{}},sourceLinks=[];
 function renderStatus(){status.textContent=format(statusState.source,statusState.values);}
 function setStatus(source,values={}){statusState={source,values};renderStatus();}
 function showError(error){const source=String(error.message||error);if(source==='Session expired; start a new chat.')setStatus('對話連線已失效，請重新開啟 Chat。');else if(source.startsWith('回覆失敗：'))setStatus('回覆失敗：{detail}',{detail:source.slice(5)});else if(/^Chat 連線失敗 \(\d+\)$/.test(source))setStatus('Chat 連線失敗 ({code})',{code:source.match(/\d+/)[0]});else setStatus(source==='已停止回覆。'?'已停止回覆':source);}
 function renderContext(state=runtime.state()){
  const wiki=state.surface==='wiki';
  const text=state.project?('Project · '+(state.project_name||state.project)+' · '+state.layer+' · '+state.counts.scope+(state.draft?' · '+words('建構中','Draft'):'')+(state.scope_label?'\n'+state.scope_label:'')):wiki?format('Wiki {instrument} · v{version} · {count} 個節點',{instrument:state.instrument+' · '+(state.layer||'L1'),version:state.version,count:state.counts.scope})+
   (state.selected_node?'\n'+(state.selected_node.layer||'L1')+' · '+state.selected_node.title:'')+(state.research_question?'\n'+state.research_question:''):
   format('目前範圍：{scope} · {count} 篇 · {view}',{scope:tr(state.scope_kind==='category'?'分類':state.scope_kind==='roots_and_relations'?'Roots 與關聯':state.scope_kind==='article'?'選定新聞':'目前結果'),count:state.counts.scope,view:tr(state.view_mode==='network'?'3D':'時間軸')});
  selection.textContent=text+(state.project&&state.scope_kind==='exploration'?'\n'+words('關聯探索','Relation exploration')+' · '+(state.exploration?.depth||0)+words(' 層',' layers')+' · '+(state.scope_files||[]).length+words(' 份文件',' files')+(state.exploration?.truncated?' · '+(state.exploration.limitedBy?.includes('nodes')?words('已達 150 節點上限','150-node limit reached'):words('依每點分支上限展開','Per-node branch limit applied')):''):'');
  contextHelp.setAttribute('aria-label',tr('對話範圍說明'));
  contextNote.textContent=tr(wiki?'依目前選取與日期討論觀點；論述與引用可由工具讀取。':'每次提問跟隨目前選取；回答期間可繼續操作。');
 }
 let visible=false,busy=false,session=null,connecting=null,lastData=null,syncing=false,timer=null,stopping=false;
 const api={active:()=>visible||busy};
 const background=status=>globalThis.AtlasBackgroundTasks?.set({id:'chat:'+(prefix||'news'),kind:'chat',label:prefix?'LLM Wiki':'3D news',status,view:prefix?'wiki':'news'});
 function setTab(show){if(show)renderContext();visible=show;deck.classList.toggle('chat-visible',show);news.inert=show;chat.inert=!show;news.setAttribute('aria-hidden',String(show));chat.setAttribute('aria-hidden',String(!show));newsTab.setAttribute('aria-selected',String(!show));chatTab.setAttribute('aria-selected',String(show));newsTab.tabIndex=show?-1:0;chatTab.tabIndex=show?0:-1;if(show){refreshModels();detail.classList.add('open');connect().then(()=>sync()).catch(showError);}}
 newsTab.onclick=()=>setTab(false);chatTab.onclick=()=>setTab(true);tabs.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();setTab(!visible);(visible?chatTab:newsTab).focus();}};setTab(false);
 async function request(path,payload){const r=await fetch('/api/chat/'+path,{method:'POST',headers:{'Content-Type':'application/json',...(session?{Authorization:'Bearer '+session}:{})},body:JSON.stringify(payload)});if(!r.ok){let b={};try{b=await r.json();}catch{}if(r.status===401){session=null;lastData=null;}throw Error(b.error||'Chat 連線失敗 ('+r.status+')');}return r;}
 async function connect(){if(session)return;if(connecting)return connecting;connecting=(async()=>{
  const create=async()=>{const result=await(await request('session',{owner:localRead(ownerKey)||undefined,surface:surface||(prefix?'wiki':'news'),project})).json();if(result.owner)localWrite(ownerKey,result.owner);return result;};
  const result=await (navigator.locks?navigator.locks.request(ownerKey,create):create());session=result.token;setStatus('已連線 · 使用本機登入');lastData=null;
  await refreshHistory();const active=localRead(activeKey);if(active&&historyRows.some(x=>x.id===active))await switchConversation(active);
 })();try{await connecting;}finally{connecting=null;}}
 function payload(ack){const state=runtime.state();renderContext(state);const p={context:state};if(lastData!==state.dataset){p.graph=runtime.data();}if(ack)p.ack=ack;return p;}
 async function sync(){if(!session||syncing)return;syncing=true;try{
  let p=payload(),result=await(await request('sync',p)).json();if(p.graph)lastData=p.context.dataset;
  let commands=result.commands;
  while(commands?.length){const next=[];for(const cmd of commands){let ack={id:cmd.commandId};try{if(stopping)throw Error('已停止操作');let value;if(cmd.kind==='read_database'&&runtime.state().project){value=await runtime.act(cmd);}else if(cmd.kind==='read_database'){const {resource,...params}=cmd.params||{};if(!['catalog','news','related','prices','l1','l2','graph'].includes(resource))throw Error('Unknown database resource');const response=await fetch('/api/context/'+resource+'?'+new URLSearchParams(params),{signal:AbortSignal.timeout(18000)});value=await response.json();if(!response.ok)throw Error(value.error||'Database read failed');}else value=await runtime.act(cmd);if(['read_research','read_database'].includes(cmd.kind))ack.result=value;}catch(e){ack.error=e.message;}p=payload(ack);result=await(await request('sync',p)).json();if(p.graph)lastData=p.context.dataset;next.push(...result.commands);}commands=next;}
 }catch(e){showError(e);}finally{syncing=false;}}
 timer=setInterval(()=>{if(visible||busy)sync();},700);
 function message(text,role){const node=make('div',null,'chat-message raw '+role),content=make('div');renderMarkdown(content,text);node.append(content);messages.append(node);messages.scrollTop=messages.scrollHeight;return node;}

 form.onsubmit=async e=>{e.preventDefault();if(busy||changingConversation||!input.value.trim())return;if(!session){try{await connect();}catch(error){showError(error);const failed=message(input.value.trim(),'user');failed.classList.add('failed');const failure=make('div',status.textContent,'chat-send-error');failure.setAttribute('role','alert');failed.append(failure);form.setAttribute('aria-busy','false');return;}}if(busy||changingConversation)return;const text=input.value.trim();busy=true;background('running');model.disabled=true;stopping=false;send.disabled=true;stop.disabled=false;fresh.disabled=true;input.value='';const submitted=message(text,'user');renderHistory();form.setAttribute('aria-busy','true');setStatus('正在連線…');
  try{await connect();while(syncing)await new Promise(r=>setTimeout(r,30));await sync();if(stopping)throw Error('已停止回覆。');const response=await request('turn',{message:text,model:model.value||undefined}),reader=response.body.getReader(),decoder=new TextDecoder();let buffer='',ended=false;
   while(true){const {done,value}=await reader.read();buffer+=decoder.decode(value||new Uint8Array(),{stream:!done});let i;while((i=buffer.indexOf('\n'))>=0){const line=buffer.slice(0,i);buffer=buffer.slice(i+1);if(!line.trim())continue;const event=JSON.parse(line);if(event.type==='conversation'){conversation=event.id;localWrite(activeKey,conversation);}if(event.type==='message')message(event.text,'assistant');if(event.type==='status')setStatus(event.message);if(event.type==='error'){ended=true;throw Error(event.message);}if(event.type==='done'){ended=true;setStatus(event.cancelled?'已停止回覆':'回覆完成');}}if(done)break;}
   if(!ended)throw Error('連線中斷，回覆可能未完成。');
  }catch(e){showError(e);submitted.classList.add('failed');const failure=make('div',status.textContent,'chat-send-error');failure.setAttribute('role','alert');submitted.append(failure);if(!input.value)input.value=text;}finally{globalThis.AtlasBackgroundTasks?.remove('chat:'+(prefix||'news'));form.setAttribute('aria-busy','false');busy=false;model.disabled=false;send.disabled=!input.value.trim();stop.disabled=true;fresh.disabled=false;refreshHistory().catch(showError);}
 };
 input.oninput=()=>{send.disabled=busy||!input.value.trim();};
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();form.requestSubmit();}e.stopPropagation();};
 stop.onclick=async()=>{stopping=true;background('stopping');stop.disabled=true;setStatus('正在停止…');try{if(session)await request('cancel',{});}catch(e){if(busy&&stopping)showError(e);}};
 fresh.onclick=async()=>{if(busy||changingConversation)return;try{await connect();await request('reset',{});conversation=null;localWrite(activeKey,null);messages.replaceChildren();renderHistory();sourceLinks=[];setStatus('已開始新對話');}catch(e){showError(e);}};
 function refreshLanguage(){renderHistory();model.setAttribute('aria-label',AtlasI18n.language()==='en'?'Chat model':'對話模型');defaultOption.textContent=AtlasI18n.language()==='en'?'Codex default':'Codex 預設模型';for(const table of messages.querySelectorAll('.chat-table-scroll'))table.setAttribute('aria-label',AtlasI18n.language()==='en'?'Response table':'回覆表格');newsTab.textContent=tr(title);tabs.setAttribute('aria-label',tr('右側內容'));renderStatus();renderContext();for(const link of sourceLinks)link.textContent=tr('來源原文 ↗');fresh.textContent=AtlasI18n.t('新對話');stop.textContent=AtlasI18n.t('停止');send.setAttribute('aria-label',AtlasI18n.t('傳送'));send.title=AtlasI18n.t('傳送');input.placeholder=project?words('討論所選文件、章節或段落…','Discuss the selected file, chapter or passage…'):AtlasI18n.t(prefix?'分析目前觀點、引用與關聯…':'整理我選取的新聞，或幫我調整畫面…');input.setAttribute('aria-label',project?words('向專案助理提問','Ask the project assistant'):AtlasI18n.t(prefix?'向 Wiki 助理提問':'向新聞助理提問'));}
 globalThis.addEventListener('atlas-language',refreshLanguage);refreshLanguage();
api.setVisible=value=>setTab(!!value);api.refreshContext=renderContext;
return api;
 }
 globalThis.AtlasChatPanel={mount};
 globalThis.AtlasChat=mount({runtime:globalThis.AtlasRuntime,detail:document.getElementById('detail')});
 globalThis.AtlasDock?.init();
})();
