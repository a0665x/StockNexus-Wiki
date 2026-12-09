'use strict';
const english=document.documentElement.lang==='en';
const steps=window.GUIDE_STEPS;
const guidePage=english?'en.html':'index.html';
const diagramPage=english?'dataflow-en.html':'dataflow.html';
const $=id=>document.getElementById(id);
const captures=new Map((window.GUIDE_CAPTURES?.shots||[]).map(s=>[s.id,s]));
let current=0, scale=1.6;
function rectangle(el,rect,w,h){el.style.left=100*rect.x/w+'%';el.style.top=100*rect.y/h+'%';el.style.width=100*rect.width/w+'%';el.style.height=100*rect.height/h+'%';}
function zoom(center=true){const shot=captures.get(steps[current].id);if(!shot)return;const {width:w,height:h}=shot.viewport;
 $('zoomCanvas').style.width=w*scale+'px';$('zoomCanvas').style.height=h*scale+'px';rectangle($('zoomFocus'),shot.focus,w,h);$('zoomValue').textContent=Math.round(scale*100)+'%';$('zoomOut').disabled=scale<=.8;$('zoomIn').disabled=scale>=3;
 if(center)requestAnimationFrame(()=>{const v=$('zoomWindow'),r=shot.focus;v.scrollTo({left:r.width*scale>v.clientWidth-32?r.x*scale-16:(r.x+r.width/2)*scale-v.clientWidth/2,top:r.y*scale-22,behavior:'instant'});});
}
function render(focus=false){const step=steps[current],shot=captures.get(step.id);$('tourView').hidden=false;$('flowView').hidden=true;$('tourTab').setAttribute('aria-pressed','true');$('flowTab').setAttribute('aria-pressed','false');
 $('breadcrumb').textContent=step.group;$('stepTitle').textContent=step.title;$('stepSummary').textContent=step.summary;$('location').textContent=step.location;$('effect').textContent=step.effect;$('effect').dataset.model=String(!!step.model);
 $('actions').replaceChildren(...step.actions.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));$('result').textContent=step.result;$('boundary').textContent=step.boundary;
 document.querySelectorAll('.step-link').forEach(a=>{if(a.hash==='#'+step.id)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current');});
 $('previous').disabled=current===0;$('next').disabled=current===steps.length-1;$('stepCount').textContent=`${current+1} / ${steps.length}`;
 if(shot){for(const id of ['screenImage','zoomImage','fullImage']){$(id).src=shot.image;$(id).alt=`${step.title}: ${step.location}${english?'. Real interface with teaching data.':'。實際介面、教學資料。'}`;}rectangle($('hotspot'),shot.focus,shot.viewport.width,shot.viewport.height);scale=1.6;zoom();}
 if(focus){$('stepTitle').focus({preventScroll:true});$('stepTitle').scrollIntoView({block:'start',behavior:'instant'});}document.title=step.title+(english?' · StockNexus operation guide':' · StockNexus 操作導覽');languageLinks();
}
function languageLinks(){for(const a of document.querySelectorAll('[data-guide-language]'))a.href=(a.dataset.guideLanguage==='en'?'en.html':'index.html')+location.hash;}
function flow(){ languageLinks(); $('tourView').hidden=true;$('flowView').hidden=false;$('tourTab').setAttribute('aria-pressed','false');$('flowTab').setAttribute('aria-pressed','true');const offline=location.protocol==='file:';$('offlineFlow').hidden=!offline;$('flowFrame').hidden=offline;if(!offline&&!$('flowFrame').src)$('flowFrame').src=diagramPage; }
function route(focus=false){if(location.hash==='#dataflow'){flow();return;}const index=steps.findIndex(s=>'#'+s.id===location.hash);current=index<0?0:index;render(focus);}
let lastGroup='';for(const s of steps){if(s.group!==lastGroup){const h=document.createElement('h2');h.textContent=s.group;$('stepNav').append(h);lastGroup=s.group;}const a=document.createElement('a');a.className='step-link';a.href='#'+s.id;a.textContent=s.title;$('stepNav').append(a);}
$('previous').onclick=()=>location.hash=steps[Math.max(0,current-1)].id;$('next').onclick=()=>location.hash=steps[Math.min(steps.length-1,current+1)].id;
$('zoomIn').onclick=()=>{scale=Math.min(3,+(scale+.2).toFixed(1));zoom();};$('zoomOut').onclick=()=>{scale=Math.max(.8,+(scale-.2).toFixed(1));zoom();};$('recenter').onclick=()=>zoom();$('hotspot').onclick=()=>{zoom();$('zoomWindow').focus({preventScroll:true});};
$('openFull').onclick=()=>$('fullDialog').showModal();$('closeFull').onclick=()=>$('fullDialog').close();$('tourTab').onclick=()=>{location.hash=steps[current].id;render();};$('flowTab').onclick=()=>location.hash='dataflow';
// Diagram links point to the same-language guide page and step. Lift only our known
// local destinations out of the iframe so the guide never nests inside itself.
function guideDestination(url){const base=new URL(guidePage,location.href);if(url.origin!==base.origin||url.pathname!==base.pathname)return null;if(!url.hash)return '#'+steps[current].id;return steps.some(s=>'#'+s.id===url.hash)?url.hash:null;}
$('flowFrame').addEventListener('load',()=>{try{const f=$('flowFrame'),target=guideDestination(new URL(f.contentWindow.location.href));if(target){location.hash=target;render();f.src=diagramPage;return;}f.contentDocument.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a)return;const destination=guideDestination(new URL(a.getAttribute('href'),f.src));if(destination){e.preventDefault();location.hash=destination;}});}catch{/* Offline mode provides a standalone link instead of an iframe. */}});
window.addEventListener('hashchange',()=>route(true));window.addEventListener('resize',()=>zoom());route();
