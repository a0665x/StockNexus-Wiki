// Mount the court below the live workbench header. Keep the actual mode buttons and the
// background graphs mounted so returning to a view restores its viewport and selection.
(() => {
  const $=id=>document.getElementById(id);
  const trigger=$('modeArena'), modes=trigger?.parentElement;
  if(!modes)return;
  const shell=document.createElement('section');
  shell.id='arenaPanel';shell.hidden=true;shell.setAttribute('aria-label','資訊辯論場');
  const frame=document.createElement('iframe');
  frame.title='資訊辯論場';
  shell.append(frame);document.body.append(shell);
  let active=false,fromWiki=false,sourceUrl='/',loadedStock=null,loadedRun='',syncTicket=0,syncedStock=null,syncingStock=null;
  function language(){const label=window.AtlasI18n?.language()==='en'?'Information Debate Arena':'資訊辯論場';trigger.textContent=label;frame.title=label;shell.setAttribute('aria-label',label);frame.contentWindow?.postMessage({arenaLanguage:window.AtlasI18n?.language()||'zh-Hant'},location.origin);}
  async function syncStock(ident){
    if(!ident)return;
    const ticket=++syncTicket;syncingStock=ident;
    const results=await Promise.allSettled([window.AtlasWikiContext?.selectInstrument?.(ident),window.AtlasWiki?.selectInstrument?.(ident)]);
    if(ticket!==syncTicket)return;
    syncingStock=null;syncedStock=results.every(r=>r.status==='fulfilled')?ident:null;
    frame.contentWindow?.postMessage({arenaSync:{instrument:ident,news:results[0].status,wiki:results[1].status,error:results.filter(r=>r.status==='rejected').map(r=>r.reason?.message||String(r.reason)).join(' / ')}},location.origin);
  }
  function returnFocus(){(fromWiki?$('modeWiki'):$('modeNetwork')).focus();}
  function markMode(){
    const id=active?'modeArena':window.AtlasDocuments?.active()?window.AtlasDocuments.selectedMode():
      $('wikiPanel').hidden?'modeNetwork':'modeWiki';
    for(const button of modes.querySelectorAll('button:not([hidden])')){
      const current=button.id===id;
      button.classList.toggle('active',current);
      button.setAttribute('aria-pressed',String(current));
    }
  }
  window.addEventListener('atlas-wiki-visibility',markMode);
  markMode();language();
  function fit(){
    if(!active)return;
    const root=document.documentElement;
    const wiki=$('wikiPanel');
    const style=getComputedStyle(fromWiki?wiki:root);
    const left=style.getPropertyValue(fromWiki?'--wiki-left':'--left-width').trim()||'280px';
    const right=style.getPropertyValue(fromWiki?'--wiki-right':'--right-width').trim()||'280px';
    const head=modes.getBoundingClientRect();
    shell.style.top=head.bottom+'px';
    for(const [name,v] of [['left',left],['right',right]]){
      shell.style.setProperty('--arena-'+name,v);
      frame.contentDocument?.documentElement?.style.setProperty('--arena-'+name,v);
    }
  }
  function activate(push=true){
    if(active&&push)return;
    if(!active){
      fromWiki=!$('wikiPanel').hidden;
      sourceUrl=location.pathname==='/arena'?(fromWiki?'/#wiki':'/'):location.pathname+location.search+location.hash;
    }
    const ident=new URLSearchParams(location.search).get('instrument')||(fromWiki?window.AtlasWiki?.sourceInstrument?.():'')||window.AtlasWikiContext?.confirmedSearch?.()?.instrument||'';
    const run=push?(loadedStock===ident?loadedRun:''):new URLSearchParams(location.search).get('run')||'';
    const query=new URLSearchParams(ident?{instrument:ident}:{});
    if(run)query.set('run',run);
    if(push){
      if(fromWiki && location.hash!=='#wiki'){sourceUrl='/#wiki';history.replaceState(history.state,'',sourceUrl);}
      history.pushState({arena:true},'', '/arena'+(query.toString()?'?'+query:''));
    }
    active=true;shell.hidden=false;document.body.classList.add('arena-open');window.AtlasWiki?.suspend?.();
    markMode();
    if(!fromWiki)window.AtlasWikiContext?.visible(true);
    if(loadedStock!==ident||run!==loadedRun){loadedStock=ident;loadedRun=run;frame.src='/arena/court?'+query;}
    fit();
  }
  function leave(dest){
    if(!active)return;
    active=false;shell.hidden=true;document.body.classList.remove('arena-open');
    markMode();
    if(!fromWiki)window.AtlasWikiContext?.visible(false);else window.AtlasWiki?.resume?.();
    if(dest)history.pushState({},'',dest);
  }
  trigger.disabled=false;
  trigger.onclick=()=>activate();
  function route(dest){
    if(location.pathname+location.search+location.hash!==dest)history.pushState({},'',dest);
  }
  $('modeWiki').addEventListener('click',()=>{
    if(active)leave();
    route('/#wiki');
  },true);
  $('modeNetwork').addEventListener('click',e=>{
    const returning=active||!$('wikiPanel').hidden;
    if(active)leave();
    if(!$('wikiPanel').hidden)window.AtlasWiki.hide();
    route('/');
    if(returning)e.stopImmediatePropagation();
  },true);
  for(const [id,pane] of [['openSearch','library'],['openResults','sources']]){
    $(id).addEventListener('click',e=>{
      if(!active)return;e.stopImmediatePropagation();frame.contentWindow?.postMessage({arenaPane:pane},location.origin);
    },true);
  }
  $('relationOpen').addEventListener('click',()=>{if(active)leave(sourceUrl);},true);
  window.addEventListener('message',e=>{
    if(e.origin!==location.origin||e.source!==frame.contentWindow||typeof e.data?.arenaStock!=='string')return;
    loadedStock=e.data.arenaStock;
    loadedRun=e.data.arenaRun||'';
    if(!active)return;
    const query=new URLSearchParams(loadedStock?{instrument:loadedStock}:{});
    if(loadedRun)query.set('run',loadedRun);
    const search=query.toString();
    history.replaceState({arena:true},'', '/arena'+(search?'?'+search:''));
    // Returning to the last completed stock must supersede a different in-flight choice.
    if((syncingStock??syncedStock)!==loadedStock||e.data.arenaRetry)syncStock(loadedStock);
  });
  frame.addEventListener('load',()=>{fit();language();});
  window.addEventListener('atlas-language',language);
  if(window.ResizeObserver){const observer=new ResizeObserver(fit);observer.observe($('workbenchHeader'));observer.observe(modes);}
  shell.addEventListener('keydown',e=>{if(e.key==='Escape' && e.target!==frame){leave(sourceUrl);returnFocus();}});
  window.addEventListener('resize',fit);
  window.addEventListener('popstate',()=>{
    if(window.AtlasDocuments?.restoreRoute())return;
    if(location.pathname==='/arena')activate(false);
    else{
      if(active)leave();
      if(location.hash==='#wiki'&&$('wikiPanel').hidden)window.AtlasWiki.show();
      else if(location.hash!=='#wiki'&&!$('wikiPanel').hidden)window.AtlasWiki.hide();
    }
  });
  // A long-lived workbench can outlive a deployment. Let the user decide when
  // to refresh, keeping the current hearing URL and never interrupting edits.
  let revision='';
  const update=document.createElement('button');
  update.id='arenaUpdate';update.type='button';update.hidden=true;update.dataset.ownI18n='true';
  function updateLabel(){
    update.textContent=window.AtlasI18n?.language()==='en'?'Arena updated · Reload this page':'Arena 已更新，重新載入此頁';
  }
  update.onclick=()=>{
    const editor=frame.contentDocument?.querySelector('dialog[open],#boardEditor:not([hidden])');
    if(editor){
      update.textContent=window.AtlasI18n?.language()==='en'?'Finish editing before reloading':'請先完成編輯，再按此重新載入';
      return;
    }
    location.reload();
  };
  shell.append(update);
  window.addEventListener('atlas-language',updateLabel);
  function checkRevision(next){
    if(!next)return;
    revision ||= next;
    const changed=revision!==next;
    if(changed&&update.hidden)updateLabel();
    update.hidden=!changed;
  }
  window.AtlasArenaShell={leave:()=>leave(),checkRevision,markMode};
  if(location.pathname==='/arena')activate(false);
})();
