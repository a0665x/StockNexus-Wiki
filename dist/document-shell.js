/* One Wiki entry owns the News/Project switch. Both use the global workbench shell. */
(() => {
 const $=id=>document.getElementById(id),modes=$('workbenchModes');if(!modes)return;
 const shell=document.createElement('section');shell.id='documentsPanel';shell.hidden=true;document.body.append(shell);
 const wiki=$('wikiPanel'),nativeLayout=wiki.querySelector('.wiki-layout'),nativeHeader=wiki.querySelector('.wiki-header');
 let active=false,mode='documents',wikiMode='news',loading=null,request=0,mountMessage=null,mountError=null;
 const t=(zh,en)=>window.AtlasI18n?.language()==='en'?en:zh;
 const fit=()=>{shell.style.top=modes.getBoundingClientRect().bottom+'px';shell.style.bottom='0';};
 const selectedMode=()=>mode==='wiki'?'modeWiki':'modeDocuments';
 function mark(){
  if(window.AtlasArenaShell)return window.AtlasArenaShell.markMode();
  // A standalone project workbench can also run without the Arena shell.
  for(const button of modes.querySelectorAll('button:not([hidden])')){
   const current=button.id===(active?selectedMode():wiki.hidden?'modeNetwork':'modeWiki');
   button.classList.toggle('active',current);
   button.setAttribute('aria-pressed',String(current));
  }
 }
 function selector(parent,name){if(parent.querySelector('.wiki-source-toggle'))return;const field=document.createElement('fieldset');field.className='wiki-source-toggle';const legend=document.createElement('legend');field.append(legend);
  for(const value of ['news','project']){const label=document.createElement('label'),radio=document.createElement('input'),text=document.createElement('span');radio.type='radio';radio.name=name;radio.value=value;radio.onchange=()=>{wikiMode=value;sync();if(value==='project')show(true,'wiki');else{hide();history.pushState({wikiSource:'news'},'','/#wiki');window.AtlasWiki.show();}};label.append(radio,text);field.append(label);}parent.prepend(field);sync();}
 function sync(){if(mountMessage)mountMessage.textContent=t('正在載入專案…','Loading projects…');for(const field of document.querySelectorAll('.wiki-source-toggle')){field.querySelector('legend').textContent=t('Wiki 來源','Wiki source');for(const input of field.querySelectorAll('input')){input.checked=input.value===wikiMode;input.nextElementSibling.textContent=input.value==='news'?t('新聞','News'):'Project';}}}
 async function mount(){
  if(loading)return loading;
  if(window.AtlasProjects){selector($('projectLeft'),'projectWikiSource');return;}
  loading=(async()=>{
   const response=await fetch('/projects');
   if(!response.ok)throw Error(t('無法載入專案','Project workbench unavailable'));
   const html=new DOMParser().parseFromString(await response.text(),'text/html');
   const workbench=document.importNode(html.querySelector('#projectWorkbench'),true);
   workbench.hidden=true;workbench.style.display='none';shell.append(workbench);
   const css=document.createElement('link');css.rel='stylesheet';css.href='/projects.css?v=20261208-project-picker';
   const script=document.createElement('script');script.src='/projects.js?v=20261209-graph-recovery';
   try{
    document.head.append(css);
    await new Promise((resolve,reject)=>{
     script.onload=resolve;script.onerror=reject;document.body.append(script);
    });
    selector($('projectLeft'),'projectWikiSource');
    workbench.hidden=false;workbench.style.removeProperty('display');
    mountMessage?.remove();mountMessage=null;
   }catch(error){
    script.remove();css.remove();workbench.remove();throw error;
   }
  })().finally(()=>{loading=null;});
  return loading;
 }
 async function show(push=true,next='documents',id){
  if(active&&next===mode&&!id&&push&&window.AtlasProjects&&!mountError)return;
  mountError?.remove();mountError=null;
  window.AtlasArenaShell?.leave();
  if(active)hide();
  if(!wiki.hidden)window.AtlasWiki.hide(undefined,{keepCovered:true});
  const token=++request,isWiki=next==='wiki',target=isWiki?wiki:shell;
  active=true;mode=next;
  if(isWiki)wikiMode='project';
  shell.hidden=isWiki;
  if(isWiki){
   wiki.hidden=false;wiki.inert=false;
   wiki.classList.add('project-wiki');
   nativeLayout.hidden=true;
   if(nativeHeader)nativeHeader.hidden=true;
  }
  document.body.classList.toggle('documents-open',!isWiki);
  window.AtlasWikiContext?.visible(true);
  if(!window.AtlasProjects){
   mountMessage??=document.createElement('p');
   mountMessage.setAttribute('role','status');
   target.append(mountMessage);
  }
  sync();mark();
  if(push)history.pushState({wikiSource:wikiMode},'',isWiki?'/#wiki':'/#documents');
  try{
   await mount();
   if(!active||token!==request)return;
   const workbench=$('projectWorkbench');
   if(workbench.parentElement!==target)target.append(workbench);
   workbench.querySelector('.wiki-source-toggle').hidden=!isWiki;
   await window.AtlasProjects.show(next,id);
  }catch(error){
   if(!active||token!==request)return;
   const alert=document.createElement('p');alert.setAttribute('role','alert');
   alert.textContent=error.message||t('無法載入專案','Unable to load projects');
   mountError=alert;target.append(alert);mountMessage?.remove();mountMessage=null;
  }
 }
 function hide(){
  if(!active)return;
  request++;active=false;shell.hidden=true;
  document.body.classList.remove('documents-open');
  window.AtlasProjects?.hide();
  mountMessage?.remove();mountError?.remove();mountError=null;
  if(mode==='wiki'){
   const workbench=$('projectWorkbench');if(workbench)shell.append(workbench);
   wiki.classList.remove('project-wiki');nativeLayout.hidden=false;if(nativeHeader)nativeHeader.hidden=false;
   wiki.inert=true;wiki.hidden=true;
  }
  window.AtlasWikiContext?.visible(false);mark();
 }
 function restoreRoute(){
  const hash=location.pathname==='/arena'?'':location.hash;
  if(hash==='#documents'){wikiMode=history.state?.wikiSource||'news';show(false);return true;}
  if(hash==='#project-wiki'||hash==='#wiki'&&history.state?.wikiSource==='project'){
   show(false,'wiki');return true;
  }
  hide();
  if(hash==='#wiki'){wikiMode='news';sync();}
  return false;
 }
 selector($('wikiControls'),'newsWikiSource');
 $('modeDocuments').disabled=false;
 $('modeDocuments').onclick=()=>show();
 document.addEventListener('click',event=>{if(event.target.closest('#relationOpen')&&active){event.preventDefault();event.stopImmediatePropagation();window.AtlasProjects?.settings();return;}if(event.target.closest('#modeWiki')&&wikiMode==='project'){event.preventDefault();event.stopImmediatePropagation();show(true,'wiki');return;}if(event.target.closest('#modeNetwork,#modeWiki,#modeArena')&&active)hide();},true);
 window.addEventListener('atlas-wiki-visibility',()=>{if(!wiki.hidden&&active&&mode!=='wiki')hide();});
 new ResizeObserver(fit).observe(modes);window.addEventListener('resize',fit);window.addEventListener('atlas-language',sync);
 window.AtlasDocuments={show,hide,selectedMode,restoreRoute,active:()=>active,openProject:(id,layer='documents')=>show(true,layer,id),openJob:()=>{location.href='/documents';}};
 fetch('/api/projects/catalog').then(r=>r.ok?r.json():{projects:[]}).then(c=>{window.AtlasProjectCatalog=c.projects;window.dispatchEvent(new Event('atlas-project-catalog'));}).catch(()=>{});
 restoreRoute();
})();
