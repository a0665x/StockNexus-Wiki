/* A read-only projection of a single persisted hearing. No inference or requests on replay. */
window.ArenaEdition=(()=>{
 'use strict';
 const $=id=>document.getElementById(id),path=$('flowPath'),dialog=$('edition'),paper=$('paper');
 const ui=(zh,en)=>window.AtlasI18n?.language()==='en'?en:zh;
 // Bound issues keep their typesetting and language on replay and export.
 const issueLanguage=()=>run?.language||window.AtlasI18n?.language()||document.documentElement.lang;
 const t=(zh,en)=>issueLanguage()==='en'?en:zh;
 const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
 const put=(parent,tag,text,cls)=>parent.appendChild(el(tag,text,cls));
 const rounds=['opening','rebuttal','deepen','closing'];
 const legacyPhase=id=>({scout:'opening',challenger:'rebuttal',planner:'deepen',lead:'closing'})[id.split('-')[1]]||'judge';
 const phase=turn=>turn.phase||legacyPhase(turn.seat);
 const phaseName=(k,t=ui)=>({
  packet:t('材料','Sources'),prepare:t('準備','Research'),opening:t('立論','Opening'),rebuttal:t('攻防','Rebuttal'),
  regroup:t('重整','Regroup'),deepen:t('深化','Inquiry'),closing:t('結辯','Closing'),judge:t('評審','Review'),report:t('終刊','Final report')
 })[k];
 const side=k=>({pro:t('支持方','For'),con:t('反對方','Against'),tie:t('平手','Tie'),abstain:t('棄權','Abstain')})[k];
 const finding=k=>({supported:t('有證據支持','Supported'),contradicted:t('有反證','Contradicted'),insufficient:t('材料不足','Insufficient'),unresolved:t('未達多數','Unresolved'),abstain:t('棄權','Abstain')})[k]||t('未評核','Not reviewed');
 const juryName=id=>t('評審 ','Reviewer ')+id.split('-').at(-1);
 const finished=r=>['completed','partial'].includes(r.status);
 const ballots=r=>r.turns.filter(x=>x.status==='done'&&x.seat.startsWith('judge-')&&x.reviews?.length);
 function publishable(r){
  return !!r&&finished(r)&&ballots(r).some(b=>b.reviews.some(x=>r.verdicts?.some(v=>v.claim===x.claim)&&r.turns.some(y=>y.claim?.id===x.claim)));
 }
 const result=(r,t=ui)=>({pro:t('支持方勝出','The case for prevails'),con:t('反對方勝出','The case against prevails'),
  tie:t('雙方平手','A tie on the bench'),undecided:t('未決出優勝方','No majority winner')})[r.decision?.winner]||t('逐項裁決 · 未記錄總勝負','Claim rulings · No overall vote recorded');
 let run=null,selected='',canPrint=false;
 function steps(r){
  const list=['packet'];
  if(r.protocol||r.turns.some(x=>x.phase)||r.phase==='prepare')list.push('prepare');
  list.push('opening','rebuttal');
  if(r.phase==='regroup'||r.turns.some(x=>x.phase==='regroup')||r.events?.some(e=>e.phase==='regroup'))list.push('regroup');
  return list.concat('deepen','closing','judge','report');
 }
 const current=r=>r.phase==='awaiting_review'||finished(r)?'judge':r.phase;
 function status(r,k){
  if(k==='packet')return 'done';
  if(k==='report')return canPrint?'printed':finished(r)?'missing':'pending';
  if(k===current(r)){
   if(r.status==='running')return 'active';
   if(r.status==='awaiting_review')return 'waiting';
   if(['cancelled','interrupted'].includes(r.status))return 'stopped';
  }
  const rows=r.turns.filter(x=>phase(x)===k);
  if(rows.some(x=>['failed','cancelled','interrupted'].includes(x.status)))return 'issue';
  if(rows.length&&rows.every(x=>x.status==='done'))return 'done';
  return finished(r)?'missing':'pending';
 }
 function statusName(s){
  return ({done:ui('完成','Done'),active:ui('執行中','Live'),waiting:ui('待啟動','Not started'),stopped:ui('已停止','Stopped'),
   issue:ui('有缺漏','Incomplete'),pending:ui('未開始','Pending'),printed:ui('閱讀報紙','Read issue'),missing:ui('無結果','No result')})[s];
 }
 function pulse(k){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const button=path.querySelector('[data-step="'+k+'"]');
  button?.animate([{transform:'translateY(0)'},{transform:'translate(-1px,-4px)'},{transform:'translate(1px,1px)'},{transform:'translateY(0)'}],340);
  const target=k==='report'?paper:$('record');
  target.animate([{boxShadow:'inset 0 0 0 2px #75e7ff, inset 0 0 38px #65ddff33'},{boxShadow:'none'}],800);
  if(k==='report')return;
  const seats=[...new Set(run.turns.filter(x=>phase(x)===k).map(x=>x.seat))];
  document.querySelector('.court').dispatchEvent(new CustomEvent('arena-highlight',{detail:{k,seats}}));
 }
 function select(k){
  if(k==='report'){open();return;}
  selected=k;filter(true);pulse(k||current(run));
 }
 function filter(expand=false){
  const k=selected||current(run),all=k==='all';
  for(const b of path.children)b.setAttribute('aria-pressed',String(k===b.dataset.step));
  $('flowAll').textContent=ui('全部紀錄','All records');$('flowAll').hidden=all;
  $('flowFollow').hidden=!selected;$('flowFollow').textContent=ui('回到目前階段','Current stage');
  let label=all?ui('完整紀錄','Full record'):phaseName(k)+' · '+statusName(status(run,k));
  if(!selected&&finished(run))label=canPrint?result(run):ui('沒有有效評核，未發行報紙','No valid review. No report issued.');
  $('flowLabel').textContent=label;
  const summary=$('roundSummary');
  summary.hidden=!all;
  for(const n of $('record').children){
   const key=n.dataset.key;
   n.hidden=!all&&(n.dataset.phase?n.dataset.phase!==k:key==='packet'?k!=='packet':key?k!=='judge':n.tagName==='H3'||k!=='judge');
   if(expand&&!all&&!n.hidden&&n.tagName==='DETAILS'&&(k!=='judge'||key==='award'))n.open=true;
  }
 }
 function render(next){
  const changed=next?.id!==run?.id;
  if(changed){selected='';path.replaceChildren();if(dialog.open)dialog.close();paper.replaceChildren();$('hearings').scrollTop=0;}
  const ready=publishable(next);
  if(ready!==canPrint||changed){
   canPrint=ready;
   document.querySelector('.court').dispatchEvent(new CustomEvent('arena-print',{detail:ready?next.id:null}));
  }
  run=next;$('hearingFlow').hidden=!run;
  $('paperHint').textContent=ui('點報紙閱讀及另存','Read & save paper');
  if(!run)return;
  const keys=steps(run);
  for(const [i,k] of keys.entries()){
   let b=path.querySelector('[data-step="'+k+'"]');
   if(!b){
    b=el('button');b.type='button';b.dataset.step=k;b.onclick=()=>select(k);
    b.append(el('i'),el('span'),el('small'));path.insertBefore(b,path.children[i]||null);
   }
   const state=status(run,k);
   b.dataset.state=state;
   b.setAttribute('aria-busy',String(state==='active'));
   b.disabled=state==='pending'||state==='missing';
   b.children[0].textContent=({done:'✓',printed:'▤',issue:'!',stopped:'Ⅱ',missing:'–',waiting:'…'})[state]||String(i+1);
   b.children[1].textContent=phaseName(k);b.children[2].textContent=statusName(state);
   if(state==='active'||state==='waiting')b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
  }
  if(finished(run)&&!canPrint)$('resultBanner').hidden=true;
  filter();
  if(dialog.open)compose(run);
 }
 $('flowAll').onclick=()=>select('all');$('flowFollow').onclick=()=>select('');
 $('paperHint').onclick=open;
 $('saveEdition').onclick=save;
 $('closeEdition').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 window.addEventListener('atlas-language',()=>queueMicrotask(()=>{if(run)render(run);}));
 function open(){
  if(!canPrint||!run)return;
  compose(run);dialog.showModal();dialog.scrollTop=0;pulse('report');
 }
 // Export only the composed article. No scripts, live UI, private profiles or raw packet.
 function save(){
  if(!run||!canPrint||!dialog.open)return;
  const doc=document.implementation.createHTMLDocument($('editionTitle').textContent+' · '+run.instrument);
  doc.documentElement.lang=paper.lang;
  const meta=doc.createElement('meta');meta.setAttribute('charset','utf-8');doc.head.prepend(meta);
  const viewport=doc.createElement('meta');viewport.name='viewport';viewport.content='width=device-width,initial-scale=1';doc.head.append(viewport);
  const style=doc.createElement('style');
  const rules=Array.from($('editionStyles').sheet.cssRules);
  style.textContent=rules.slice(rules.findIndex(r=>r.selectorText==='#edition')).map(r=>r.cssText).join('\n')+
   '\nbody{margin:0;background:#e7decb}#edition{box-sizing:border-box;margin:auto;max-height:none;box-shadow:none}summary{cursor:pointer}'+
   '@media print{#edition{width:100%;border:0}#paper{padding:0}.trail{display:block}blockquote,tr{break-inside:avoid}}';
  doc.head.append(style);
  const page=doc.createElement('main');page.id='edition';page.append(paper.cloneNode(true));doc.body.append(page);
  const file=new Blob(['<!doctype html>\n',doc.documentElement.outerHTML],{type:'text/html;charset=utf-8'});
  const link=el('a');link.href=URL.createObjectURL(file);
  link.download=['Arena',run.instrument||'issue',run.id.slice(0,8),doc.documentElement.lang].join('-').replace(/[^a-z0-9_-]/gi,'_')+'.html';
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
 }
 // Each valid reviewer gets one editorial preference, independent of voting weights.
 function editorial(r){
  const suggestions=ballots(r).map(b=>b.edition).filter(e=>e&&r.verdicts.some(v=>v.claim===e.focus));
  function favorite(key,fallback){
   const counts=new Map();
   for(const e of suggestions)counts.set(e[key],(counts.get(e[key])||0)+1);
   const sorted=[...counts].sort((a,b)=>b[1]-a[1]);
   return sorted.length&&sorted[0][1]!==sorted[1]?.[1]?sorted[0][0]:fallback;
  }
  const primary=r.verdicts.find(v=>v.reviews.some(j=>j.citations?.length))||r.verdicts[0];
  return {chart:favorite('chart',r.decision?'votes':'findings'),focus:favorite('focus',primary.claim)};
 }
 function chart(parent,r,kind){
  if(kind==='none')return;
  const votes=kind==='votes'&&r.decision?.weights;
  const fig=put(parent,'figure',null,'edition-chart');
  fig.dataset.chart=kind;
  if(kind==='rounds'){
   put(fig,'figcaption',t('四輪攻防 · 逐項結論','Four rounds · Findings'));
   for(const [i,k] of rounds.entries()){
    const row=put(fig,'div',null,'edition-round');put(row,'b','0'+(i+1)+' '+phaseName(k,t));
    for(const x of r.turns.filter(x=>phase(x)===k&&x.claim)){
     const v=r.verdicts.find(v=>v.claim===x.claim.id);
     put(row,'span',x.claim.id+' '+finding(v?.finding));
    }
   }
   return;
  }
  const keys=votes?['pro','con','tie','abstain']:['supported','contradicted','insufficient','unresolved'];
  const values=keys.map(k=>votes?votes[k]:r.verdicts.filter(v=>v.finding===k).length);
  const total=values.reduce((a,b)=>a+b,0);
  put(fig,'figcaption',(votes?t('加權票分布','Weighted votes'):t('逐項裁決分布','Claim findings'))+'  /  '+total);
  keys.forEach((key,i)=>{
   const row=put(fig,'div',null,'edition-bar');
   put(row,'span',votes?side(key):finding(key));
   const bar=put(put(row,'div'),'i');bar.style.width=100*values[i]/(total||1)+'%';
   put(row,'b',String(values[i]));
  });
 }
 function illustration(parent){
  // Engraved balance, decorative only. No model-generated markup is used.
  const ink=put(parent,'div',null,'etching');ink.setAttribute('aria-hidden','true');
  ink.innerHTML='<svg viewBox="0 0 310 143" fill="none" stroke="currentColor" stroke-width="1.6">'+
   '<circle cx="155" cy="74" r="57" fill="#dfbb78" stroke="none"/>'+
   Array.from({length:41},(_,i)=>'<path d="M155 11v-'+(i%2?5:11)+'" transform="rotate('+(i-20)*5+' 155 74)"/>').join('')+
   '<path d="M21 124H289M6 128H304M45 133H265M68 41Q108 59 155 37Q202 59 242 41M68 42Q108 42 155 26Q202 42 242 42" stroke-width="3"/>'+
   '<path d="M150 116L153 29L148 23L155 10L162 23L157 29L160 116L181 120V124H129V120Z" fill="currentColor"/>'+
   [68,242].map(x=>'<g transform="translate('+x+' 42)"><circle r="4" fill="#f7edda"/><path d="M-36 46L0 3L36 46M0 3V46"/><path d="M-38 46H38Q0 88 -38 46" fill="currentColor"/><path d="M-27 51H27M-19 55H19" stroke="#f7edda"/></g>').join('')+
   '<path d="M120 114H190M132 109H178" stroke-width="3"/></svg>';
 }
 function references(parent,r,refs){
  for(const ref of refs||[]){
   const s=r.packet.sources.find(s=>s.id===ref.id);
   if(!s||!ref.quote||!s.text?.includes(ref.quote))continue;
   const block=put(parent,'blockquote','“'+ref.quote+'”');
   const caption=put(block,'cite',ref.id+'  /  '+(s.title||r.instrument));
   if(s.url&&/^https?:\/\//i.test(s.url)){
    const link=put(caption,'a','  ↗');link.href=s.url;link.target='_blank';link.rel='noopener noreferrer';link.setAttribute('aria-label',t('開啟來源','Open source'));
   }
  }
 }
 function compose(r){
  const {chart:kind,focus}=editorial(r);
  const openClaims=new Set([...paper.querySelectorAll('details[open]')].map(n=>n.dataset.claim));
  const bound=r.language==='en'?ui('英語','English'):ui('繁體中文','Traditional Chinese');
  $('editionLabel').textContent=ui('最終報告','Final report')+'  /  '+(r.language?bound:ui('庭次封存','Hearing archive'));
  $('saveEdition').textContent=ui('↓ 另存 HTML','↓ Save HTML');
  $('closeEdition').textContent=ui('關閉  ×','Close  ×');
  paper.lang=issueLanguage();
  paper.replaceChildren();
  const mast=put(paper,'div',null,'mast');
  put(mast,'span','STOCKNEXUS   ✦   '+t('議庭特刊','SPECIAL EDITION'));
  put(mast,'h1',t('議庭公報','The Arena Ledger')).id='editionTitle';
  const issue=put(mast,'div');
  put(issue,'span',r.instrument||t('專題辯論','Open debate'));
  put(issue,'span',t('終刊','FINAL')+'   № '+r.id.slice(0,8).toUpperCase());
  put(issue,'span',(r.ended||r.created||'').slice(0,10)+' UTC');
  if(r.status==='partial')put(paper,'p',t('部分流程未完成。以下僅列已記錄的結果。','Incomplete hearing. Only recorded results are shown.'),'edition-warning');
  const lead=put(paper,'section',null,'edition-lead'),story=put(lead,'div');
  put(story,'strong',result(r,t),'ink-tag');
  if(r.topicLanguage&&r.topicLanguage!==r.language&&!r.boardTopic)
   put(story,'p',t('未取得譯題，以下保留原題。','Translation unavailable. Original question shown.'),'fine');
  put(story,'h2',r.boardTopic||r.topic);
  const reportCount=ballots(r).length;
  put(story,'p',t('有效評審 '+reportCount+' 位  /  逐項裁決 '+r.verdicts.length+' 項','Reviews submitted: '+reportCount+'  /  Claim rulings: '+r.verdicts.length));
  const hero=put(lead,'div',null,'edition-art');illustration(hero);
  chart(hero,r,kind);
  const spotlight=r.verdicts.find(v=>v.claim===focus);
  const turn=r.turns.find(x=>x.claim?.id===focus);
  if(spotlight&&turn){
   const j=spotlight.reviews.find(j=>j.finding===spotlight.finding)||spotlight.reviews[0];
   put(story,'h3',t('焦點命題','In focus')+'   /   '+focus+'   ·   '+side(turn.seat.split('-')[0])+'   ·   '+finding(spotlight.finding));
   put(story,'p',turn.claim.statement,'lead-claim');
   if(j){
    put(story,'h4',juryName(j.seat)+'   /   '+finding(j.finding));
    put(story,'p',j.reason);
    references(story,r,j.citations?.slice(0,1));
    const dissent=spotlight.reviews.find(other=>other.finding!==j.finding);
    if(dissent){
     put(story,'h4',t('不同意見','Another view')+'  /  '+juryName(dissent.seat)+'  ·  '+finding(dissent.finding));
     put(story,'p',dissent.reason);
    }
   }
  }
  if(r.decision?.ballots?.length){
   put(paper,'h3',t('評審席  /  加權表決','The bench  /  Weighted ballot'));
   const table=put(paper,'table'),head=put(put(table,'thead'),'tr'),rows=put(table,'tbody');
   for(const label of [t('席位','Seat'),t('權重','Weight'),t('支持方均分','For avg.'),t('反對方均分','Against avg.'),t('投票','Vote')])put(head,'th',label);
   for(const b of r.decision.ballots){
    const tr=put(rows,'tr'),submitted=ballots(r).some(x=>x.seat===b.seat);
    for(const value of [juryName(b.seat),r.seats[b.seat]?.weight,submitted?b.points.pro.toFixed(2):'—',submitted?b.points.con.toFixed(2):'—',submitted?side(b.choice):t('未交卷，計棄權','Missing · abstain')])put(tr,'td',String(value));
   }
   put(paper,'p',t('勝方須取得全部席位權重過半。平均論證分用於各席選票，並非投資報酬。','A majority of all seat weights is required. Mean argument scores inform each ballot.'),'fine');
  }
  put(paper,'h3',t('論證追蹤  /  點選命題查閱評核與引文','Claim trail  /  Select a claim for reviews and sources'));
  const trail=put(paper,'div',null,'trail');
  for(const v of r.verdicts){
   const x=r.turns.find(y=>y.claim?.id===v.claim);if(!x)continue;
   const article=put(trail,'details');article.dataset.claim=v.claim;article.open=openClaims.has(v.claim);
   const title=put(article,'summary');
   put(title,'b',[v.claim,phaseName(phase(x),t),side(x.seat.split('-')[0]),finding(v.finding)].join('  ·  '));
   put(title,'span',x.claim.statement);
   if(x.claim.responds_to)put(article,'h4',t('回應 ','Responds to ')+x.claim.responds_to+' → '+v.claim);
   put(article,'p',x.claim.reason);references(article,r,x.claim.citations);
   for(const j of v.reviews){
    put(article,'h4',juryName(j.seat)+'  /  '+finding(j.finding));
    put(article,'p',j.reason);references(article,r,j.citations);
   }
  }
  put(paper,'footer','STOCKNEXUS    ✦    '+t('材料截點 ','Evidence as of ')+(r.packet.as_of||'—'));
 }
 return {render,open,legacyPhase,publishable};
})();
