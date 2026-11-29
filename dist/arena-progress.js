/* Counts persisted turns, never estimates token speed or invents intermediate winners. */
window.ArenaProgress=(()=>{
 const $=id=>document.getElementById(id),rounds=['opening','rebuttal','deepen','closing'];
 const t=(zh,en)=>window.AtlasI18n?.language()==='en'?en:zh;
 const node=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
 let latest=null;
 function render(run,seatName,phaseName){
  latest=run?{run,seatName,phaseName}:null;$('hearingStatus').hidden=!run;$('roundSummary').hidden=!run;if(!run)return;
  const phase=run.phase,turns=run.turns||[],rows=turns.filter(x=>x.phase===phase),ended=rows.filter(x=>['done','failed','cancelled','interrupted'].includes(x.status));
  const terminal=['completed','partial','cancelled','interrupted'].includes(run.status),waiting=run.status==='awaiting_review',debated=phase==='awaiting_review';
  const total=phase==='prepare'?4:phase==='judge'?Object.keys(run.seats).filter(k=>k.startsWith('judge-')).length:phase==='regroup'?new Set(turns.filter(x=>x.regroup).map(x=>x.seat.split('-')[0])).size:2;
  const label=debated?t('四輪攻防已結束','Four rounds finished')+(waiting?t(' · 等待評審',' · Awaiting reviewers'):''):phase==='judge'?t('獨立評審','Independent review'):rounds.includes(phase)?t('第 '+(rounds.indexOf(phase)+1)+' / 4 輪 · ','Round '+(rounds.indexOf(phase)+1)+' / 4 · ')+t(phaseName(phase),({opening:'Opening',rebuttal:'Rebuttal',deepen:'Investigation',closing:'Closing'})[phase]):t(phaseName(phase),phase==='prepare'?'Preparation':'Regroup');
  $('progressLabel').textContent=label;
  const progress=$('hearingProgress');progress.max=debated?4:Math.max(1,total,rows.length);progress.value=debated?4:ended.length;
  const failed=ended.filter(x=>x.status!=='done').length,running=rows.filter(x=>x.status==='running').map(x=>x.seat);
  const who=id=>t(seatName(id),(id.startsWith('judge-')?'Reviewer '+id.slice(-1):(id.startsWith('pro-')?'For':'Against')+' · '+({scout:'Researcher',challenger:'Challenger',planner:'Planner',lead:'Lead'})[id.split('-')[1]]));
  const state=waiting?t('可加入一至三位評審','Add one to three reviewers'):terminal?t(({completed:'已結束',partial:'部分完成',cancelled:'已停止',interrupted:'服務中斷'})[run.status],run.status):running.length?t('執行中：','Running: ')+running.map(who).join(' · '):t('正在安排下一項工作','Scheduling next turn');
  const text=(debated?'4 / 4':ended.length+' / '+progress.max)+(debated?t(' 輪已結束',' rounds finished'):t(' 項已結束',' turns finished'))+(failed?t(' · 失敗／中止 ',' · Failed or stopped ')+failed:'')+' · '+state;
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
 window.addEventListener('atlas-language',()=>{if(latest)render(latest.run,latest.seatName,latest.phaseName);});
 return {render};
})();
