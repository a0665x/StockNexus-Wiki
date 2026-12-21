/* Counts persisted turns, never estimates token speed or invents intermediate winners. */
window.ArenaProgress=(()=>{
 const $=id=>document.getElementById(id),rounds=['opening','rebuttal','deepen','closing'];
 const t=(zh,en)=>window.AtlasI18n?.language()==='en'?en:zh;
 const node=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
 const layer=$('speechLayer'),board=$('roundBoard'),clouds=new Map();
 let pinned=null,active=null,hearing='';
 function closeCloud(){
  if(active){active.button.setAttribute('aria-expanded','false');active.detail.hidden=true;}
  active=pinned=null;
 }
 function expand(c,lock=false){
  if(pinned&&!lock&&pinned!==c)return;
  if(active!==c)closeCloud();
  active=c;if(lock)pinned=c;
  c.button.setAttribute('aria-expanded','true');c.detail.hidden=false;
  const bounds=layer.getBoundingClientRect(),b=c.button.getBoundingClientRect();
  const left=Math.max(5,Math.min(bounds.width-c.detail.offsetWidth-5,b.left+b.width/2-bounds.left-c.detail.offsetWidth/2));
  c.detail.style.left=left+'px';
  const above=b.top-bounds.top,below=bounds.bottom-b.bottom;
  c.detail.style.maxHeight=Math.min(230,Math.max(above,below)-10)+'px';
  c.detail.style.top=(above>below?above-c.detail.offsetHeight+1:b.bottom-bounds.top-1)+'px';
 }
 function makeCloud(id){
  const button=node('button'),detail=node('div'),title=node('strong'),body=node('p');
  const preview=node('span');button.append(preview);
  button.type='button';button.className='speech-cloud';button.dataset.speaker=id;
  button.dataset.side=id.split('-')[0];button.setAttribute('aria-expanded','false');
  detail.className='speech-detail';detail.id='speech-'+id;detail.hidden=true;
  const original=node('details'),summary=node('summary'),source=node('p');
  original.hidden=true;original.append(summary,source);
  button.setAttribute('aria-controls',detail.id);detail.append(title,body,original);layer.append(button,detail);
  const c={button,detail,title,body,preview,original,summary,source};
  original.addEventListener('toggle',()=>{if(active===c)expand(c);});
  button.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')expand(c);});
  button.addEventListener('focus',()=>expand(c));
  button.addEventListener('click',()=>pinned===c?closeCloud():expand(c,true));
  function leave(e){
   if(active===c&&!pinned&&e.relatedTarget!==button&&!detail.contains(e.relatedTarget))closeCloud();
  }
  button.addEventListener('pointerleave',leave);detail.addEventListener('pointerleave',leave);
  button.addEventListener('blur',e=>{if(!pinned&&active===c&&!detail.contains(e.relatedTarget))closeCloud();});
  detail.addEventListener('focusout',leave);
  clouds.set(id,c);return c;
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active)closeCloud();});
 document.addEventListener('pointerdown',e=>{if(active&&!layer.contains(e.target))closeCloud();},true);
 window.addEventListener('resize',closeCloud);
 // Older hearings have only the original text. Prefer a task label over a fabricated translation.
 function cloudText(turn,text,waiting){
  const lang=window.AtlasI18n?.language();
  if(waiting||!lang)return {text};
  // Mixed sources can contain tickers or quoted names in another script.
  const different=s=>{
   const han=s.match(/\p{Script=Han}/gu)?.length||0,words=s.match(/[a-z]{2,}/g)?.length||0;
   return lang==='en'?han>0&&han*2>=words:!han&&words>0;
  };
  const caption=turn.caption?.[lang];
  if(typeof caption==='string'&&caption.trim()&&!different(caption))return {text:caption,original:text,summary:true};
  if(!different(text))return {text};
  const task=turn.task==='research'?t('研究筆記','Research notes'):turn.note?t('隊內簡報','Team brief'):
   turn.claim?t('公開發言','Statement'):t('評核理由','Review notes');
  return {text:task+(turn.readIds?.length?' · '+turn.readIds.slice(0,4).join(', '):''),original:text};
 }
 function speech(run,phaseName,who,seatName,profileLabel){
  if(!run||hearing!==run.id){closeCloud();layer.replaceChildren();clouds.clear();hearing=run?.id;}
  if(!run)return;
  const messages=new Map();
  for(const turn of run.turns||[]){
   const id=turn.seat;
   if(!run.seats?.[id]||!/^(pro|con|judge)-/.test(id))continue;
   const waiting=turn.status==='running'&&run.status==='running';
   if(!waiting&&turn.status!=='done')continue;
   const text=waiting?t('正在整理發言…','Preparing a response…'):
    [turn.note,turn.claim?.statement,turn.claim?.reason,...(turn.reviews||[]).map(r=>r.reason&&[r.claim,r.reason].filter(Boolean).join(' · '))].filter(Boolean).join('\n\n').trim();
   if(!text)continue;
   messages.delete(id);messages.set(id,{...(run.language&&!turn.caption?{text}:cloudText(turn,text,waiting)),waiting,phase:turn.phase});
  }
  for(const [id,c] of clouds)if(!messages.has(id)){
   if(active===c)closeCloud();c.button.remove();c.detail.remove();clouds.delete(id);
  }
  const recent=[...messages.keys()].slice(-2);
  for(const [id,{text,waiting,phase,original,summary}] of messages){
   const c=clouds.get(id)||makeCloud(id);
   const saved=run.seats[id].name,standard=seatName(id);
   const name=profileLabel?profileLabel(run.seats[id],id):(!saved||saved===standard||saved===standard.split('・').at(-1)?who(id):saved);
   const label=[name,phase&&t(phaseName(phase),window.AtlasI18n?.t(phaseName(phase))||phase),summary&&t('摘要','Summary')].filter(Boolean).join(' · ');
   const chars=Array.from(text.replace(/\s+/g,' '));
   const short=waiting||!recent.includes(id)?'…':chars.slice(0,12).join('')+(chars.length>12?'…':'');
   if(c.preview.textContent!==short)c.preview.textContent=short;
   c.button.dataset.waiting=String(waiting);
   c.button.setAttribute('aria-label',label+' · '+text.slice(0,100));
   if(c.source.textContent!==(original||'')){
    c.original.open=false;c.source.textContent=original||'';
    c.original.hidden=!original;
    c.summary.textContent=original?t('查看發言原文','View original text'):'';
   }
   if(c.body.textContent!==text){c.body.textContent=text;c.detail.scrollTop=0;}
   c.title.textContent=label;
  }
  if(active)expand(active);
  layer.dispatchEvent(new CustomEvent('arena-speech',{bubbles:true}));
 }
 let latest=null;
 function render(run,seatName,phaseName,profileLabel){
  latest=run?{run,seatName,phaseName,profileLabel}:null;$('hearingStatus').hidden=!run;$('roundSummary').hidden=!run;
  board.hidden=!run;if(!run){board.textContent='';speech(null);return;}
  const phase=run.phase,turns=(run.turns||[]).map(x=>x.phase||!window.ArenaEdition?x:{...x,phase:window.ArenaEdition.legacyPhase(x.seat)}),rows=turns.filter(x=>x.phase===phase),ended=rows.filter(x=>['done','failed','cancelled','interrupted'].includes(x.status));
  const terminal=['completed','partial','cancelled','interrupted'].includes(run.status),waiting=run.status==='awaiting_review',debated=phase==='awaiting_review';
  const total=phase==='prepare'?4:phase==='judge'?Object.keys(run.seats).filter(k=>k.startsWith('judge-')).length:phase==='regroup'?new Set(turns.filter(x=>x.regroup).map(x=>x.seat.split('-')[0])).size:2;
  const boardText=run.language?(zh,en)=>run.language==='en'?en:zh:t;
  const phaseLabel=t=>debated?t('四輪攻防已結束','Four rounds finished')+(waiting?t(' · 評審尚未開始',' · Review not started'):''):phase==='judge'?t('獨立評審','Independent review'):rounds.includes(phase)?t('第 '+(rounds.indexOf(phase)+1)+' / 4 輪 · ','Round '+(rounds.indexOf(phase)+1)+' / 4 · ')+t(phaseName(phase),({opening:'Opening',rebuttal:'Rebuttal',deepen:'Investigation',closing:'Closing'})[phase]):t(phaseName(phase),phase==='prepare'?'Preparation':'Regroup');
  $('progressLabel').textContent=phaseLabel(t);
  const progress=$('hearingProgress');progress.hidden=waiting;progress.max=debated?4:Math.max(1,total,rows.length);progress.value=debated?4:ended.length;
  const failed=ended.filter(x=>x.status!=='done').length,running=rows.filter(x=>x.status==='running').map(x=>x.seat);
  const who=id=>t(seatName(id),(id.startsWith('judge-')?'Reviewer '+id.slice(-1):(id.startsWith('pro-')?'For':'Against')+' · '+({scout:'Researcher',challenger:'Challenger',planner:'Planner',lead:'Lead'})[id.split('-')[1]]));
  const finalState=t=>terminal&&t(({completed:'已結束',partial:'部分完成',cancelled:'已停止',interrupted:'服務中斷'})[run.status],
    ({completed:'Completed',partial:'Partially completed',cancelled:'Stopped',interrupted:'Interrupted'})[run.status]);
  const stopped=['cancelled','interrupted'].includes(run.status);
  const priorFailures=turns.filter(x=>x.phase!=='judge'&&x.status==='failed');
  const completeBench=run.status==='partial'&&phase==='judge'&&ended.length===progress.max&&!failed&&priorFailures.length>0;
  const sign=completeBench?boardText('評審完成','Review complete'):terminal?(stopped&&phase?phaseLabel(boardText)+' · ':'')+finalState(boardText):
   waiting?boardText('4 / 4 · 評審尚未開始','4 / 4 · Review not started'):
   phase==='regroup'?boardText('第 2 輪後 · 隊內重整','After round 2 · Regroup'):
   phase==='judge'?boardText('評審','Review')+' · '+ended.length+' / '+progress.max:phaseLabel(boardText);
  board.lang=run.language||document.documentElement.lang;
  if(board.textContent!==sign)board.textContent=sign;
  speech(run,phaseName,who,seatName,profileLabel);
  const state=completeBench?t('評審完成 · '+(priorFailures.length===1?phaseName(priorFailures[0].phase):'先前階段')+'有 '+priorFailures.length+' 項失敗',
   'Review complete · '+priorFailures.length+(priorFailures.length===1?' earlier turn failed':' earlier turns failed')):
   waiting?t('評審尚未開始','Review not started'):terminal?finalState(t):running.length?t('執行中：','Running: ')+running.map(who).join(' · '):t('正在安排下一項工作','Scheduling next turn');
  if(stopped&&!debated)progress.value=ended.length-failed;
  const stoppedOnly=stopped&&ended.every(x=>x.status==='done'||x.status==='cancelled');
  const failures=stoppedOnly?t(' · 已取消 ',' · Cancelled '):t(' · 失敗／中止 ',' · Failed or stopped ');
  const text=progress.value+' / '+progress.max+(debated?t(' 輪已結束',' rounds finished'):stopped?t(' 項已完成',' tasks completed'):t(' 項已結束',' turns finished'))+(failed?failures+failed:'')+' · '+state;
  if($('progressText').textContent!==text)$('progressText').textContent=text;
  const summary=$('roundSummary'),expanded=new Set([...summary.querySelectorAll('details[open]')].map(d=>d.dataset.round)),fragment=document.createDocumentFragment();
  fragment.append(node('p',t('各輪保留雙方觀點；優勝由最後評審依引用與論證裁定。','Each round records both sides. The final review decides the winner from evidence and arguments.')));
  for(const [i,key] of rounds.entries()){
   const speeches=turns.filter(x=>x.phase===key),details=node('details');details.dataset.round=key;details.dataset.key='round-'+key;details.open=expanded.has(key);
   details.append(node('summary',t('第 '+(i+1)+' 輪 · '+phaseName(key),'Round '+(i+1)+' · '+({opening:'Opening',rebuttal:'Rebuttal',deepen:'Investigation',closing:'Closing'})[key])+' · '+speeches.filter(x=>x.status==='done').length+' / 2'));
   if(!speeches.length)details.append(node('p',t('尚無本輪發言','No statements in this round yet')));
   for(const turn of speeches){
    const entry=node('article'),claim=turn.claim,verdict=(run.verdicts||[]).find(v=>v.claim===claim?.id);
    entry.append(node('strong',who(turn.seat)+' · '+(claim?.id||turn.status)));
    if(claim){const p=node('p',claim.statement);p.className='raw';entry.append(p,node('small',verdict?t(({supported:'有證據支持',contradicted:'有證據反駁',insufficient:'目前材料不足',unresolved:'未取得多數'})[verdict.finding]||'棄權',verdict.finding):t('尚未裁決','Not yet reviewed')));
     for(const citation of claim.citations||[]){const quote=node('blockquote',citation.id+' · '+citation.quote);quote.className='raw';entry.append(quote);}
    }else entry.append(node('p',turn.error||t('等待公開發言','Waiting for the public statement')));
    details.append(entry);
   }
   fragment.append(details);
  }
  if(window.ArenaUpdates)window.ArenaUpdates.reconcile(summary,fragment);else summary.replaceChildren(fragment);
 }
 window.addEventListener('atlas-language',()=>{if(latest)render(latest.run,latest.seatName,latest.phaseName,latest.profileLabel);});
 return {render};
})();
