/* Projects occupy the shared workbench; the global header and language remain unique. */
(() => {
 const $=id=>document.getElementById(id),modes=$('workbenchModes');if(!modes)return;
 const shell=document.createElement('section');shell.id='documentsPanel';shell.hidden=true;document.body.append(shell);
 let active=false,mode='documents',loading=null,request=0;
 const fit=()=>{shell.style.top=modes.getBoundingClientRect().bottom+'px';shell.style.bottom='0';};
 function mark(){for(const button of modes.querySelectorAll('button')){const on=active&&button.id===(mode==='wiki'?'modeWiki':'modeDocuments');if(active){button.classList.toggle('active',on);button.setAttribute('aria-pressed',String(on));}}}
 async function mount(){if(window.AtlasProjects)return;if(loading)return loading;loading=(async()=>{const response=await fetch('/projects');if(!response.ok)throw Error('Project workbench unavailable');const html=new DOMParser().parseFromString(await response.text(),'text/html');shell.replaceChildren(document.importNode(html.querySelector('#projectWorkbench'),true));const css=document.createElement('link');css.rel='stylesheet';css.href='/projects.css?v=20261204-workbench';document.head.append(css);await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='/projects.js?v=20261204-workbench';script.onload=resolve;script.onerror=reject;document.body.append(script);});})().catch(error=>{loading=null;throw error;});return loading;}
 async function show(push=true,next='documents',id){const token=++request;window.AtlasArenaShell?.leave();if(!$('wikiPanel').hidden)window.AtlasWiki.hide();active=true;mode=next;shell.hidden=false;document.body.classList.add('documents-open');fit();mark();if(push)history.pushState({},'',next==='wiki'?'#project-wiki':'#documents');try{await mount();if(!active||token!==request)return;await window.AtlasProjects.show(next,id);mark();}catch(error){shell.textContent=error.message;}}
 function hide(){request++;active=false;shell.hidden=true;document.body.classList.remove('documents-open');window.AtlasProjects?.hide();$('modeDocuments').classList.remove('active');$('modeDocuments').setAttribute('aria-pressed','false');}
 $('modeDocuments').onclick=()=>show();
 document.addEventListener('click',event=>{if(event.target.closest('#modeWiki')&&active&&window.AtlasProjects?.context().id){event.preventDefault();event.stopImmediatePropagation();show(true,'wiki');return;}if(event.target.closest('#relationOpen')&&active){event.preventDefault();event.stopImmediatePropagation();window.AtlasProjects?.settings();return;}if(event.target.closest('#modeNetwork,#modeWiki,#modeArena')&&active)hide();},true);
 window.addEventListener('atlas-wiki-visibility',()=>{if(!$('wikiPanel').hidden&&active)hide();});
 window.addEventListener('popstate',()=>{if(location.hash==='#documents'||location.hash==='#project-wiki')show(false,location.hash==='#project-wiki'?'wiki':'documents');else hide();});
 new ResizeObserver(fit).observe(modes);window.addEventListener('resize',fit);
 window.AtlasDocuments={show,hide,active:()=>active,openProject:(id,layer='documents')=>show(true,layer,id),openJob:()=>{location.href='/documents';}};
 // A catalog read permits the Wiki picker to find Projects before custom documents opens.
 fetch('/api/projects/catalog').then(r=>r.ok?r.json():{projects:[]}).then(c=>{window.AtlasProjectCatalog=c.projects;window.dispatchEvent(new Event('atlas-project-catalog'));}).catch(()=>{});
 if(location.hash==='#documents'||location.hash==='#project-wiki')show(false,location.hash==='#project-wiki'?'wiki':'documents');
})();
