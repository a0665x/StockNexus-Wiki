/* Keep the document surface mounted while readers switch to another workbench. */
(() => {
  const $=id=>document.getElementById(id), modes=$('workbenchModes');
  const trigger=$('modeDocuments');
  if(!trigger||!modes)return;
  const shell=document.createElement('section');shell.id='documentsPanel';shell.hidden=true;
  const frame=document.createElement('iframe');frame.title='3D custom documents';
  shell.append(frame);document.body.append(shell);
  let active=false,loaded=false,ready=false,pendingJob=null;
  function fit(){shell.style.top=modes.getBoundingClientRect().bottom+'px';}
  function message(){if(!ready)return;frame.contentWindow?.postMessage({documentSurface:{visible:active,language:window.AtlasI18n.language()}},location.origin);if(pendingJob){frame.contentWindow?.postMessage({documentJob:pendingJob},location.origin);pendingJob=null;}}
  function mark(){
    if(!active)return;
    for(const button of modes.querySelectorAll('button')){
      button.classList.toggle('active',button===trigger);button.setAttribute('aria-pressed',String(button===trigger));
    }
  }
  function hide(){
    if(!active)return;
    active=false;shell.hidden=true;document.body.classList.remove('documents-open');
    window.AtlasWikiContext?.visible(false);message();
  }
  function show(push=true){
    window.AtlasArenaShell?.leave();
    if(!$('wikiPanel').hidden)window.AtlasWiki.hide();
    active=true;shell.hidden=false;document.body.classList.add('documents-open');
    window.AtlasWikiContext?.visible(true);
    if(!loaded){loaded=true;ready=false;frame.src='/documents?embedded=1';}
    if(push&&location.hash!=='#documents')history.pushState({},'','/#documents');
    fit();mark();message();
  }
  trigger.onclick=()=>show();
  document.addEventListener('click',event=>{
    if(event.target.closest('#modeNetwork,#modeWiki,#modeArena')&&active)hide();
  },true);
  window.addEventListener('atlas-wiki-visibility',()=>{if(!$('wikiPanel').hidden)hide();mark();});
  window.addEventListener('atlas-language',message);
  window.addEventListener('popstate',()=>{if(location.hash==='#documents')show(false);else hide();});
  frame.addEventListener('load',()=>{ready=frame.contentDocument?.location.pathname==='/documents';message();});
  new ResizeObserver(fit).observe(modes);window.addEventListener('resize',fit);
  window.AtlasDocuments={show,hide,active:()=>active,openJob:id=>{pendingJob=id;show();message();}};
  if(location.hash==='#documents')show(false);
})();
