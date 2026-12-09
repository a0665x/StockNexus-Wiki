// Real workbench handlers; deterministic time proves the dwell boundary and races.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
async function fixture(t){
 const w=new JSDOM(fs.readFileSync('dist/projects.html','utf8'),{url:'http://localhost/?project=A#documents',runScripts:'outside-only'}).window;t.after(()=>w.close());
 const $=id=>w.document.getElementById(id),posts=[],jobs=new Map();let clock=0,serial=0,poll,language='zh-Hant';
 w.setTimeout=(fn,ms)=>{jobs.set(++serial,{at:clock+ms,fn});return serial;};w.clearTimeout=id=>jobs.delete(id);w.setInterval=fn=>{poll=fn;return 1;};w.ResizeObserver=class{observe(){}};w.AtlasI18n={language:()=>language};
 const state={id:'A',name:'Research',mode:'upload',files:['ready','modified','working','new','failed','unsupported'].map(p=>({path:p+'.pdf',hash:p,supported:p!=='unsupported'})),colors:{'file:ready.pdf':'#a4c875','file:working.pdf':'#90cbd5'},available_files:['ready.pdf','modified.pdf'],available_file_hashes:{'ready.pdf':'ready','modified.pdf':'old'},pending:{added:3,modified:1,removed:0,total:4},news_sources:[],semantic_published:{generation:'g'},semantic_job:{id:'j',status:'running',documents:{'working.pdf':{hash:'working',status:'processing',done:12,total:60},'failed.pdf':{hash:'failed',status:'failed',done:1,total:3,error:'Retry'}}}};
 const other={...state,id:'B',files:[],available_files:[],available_file_hashes:{},semantic_job:null};
 w.fetch=async(url,options)=>{if(options?.method==='POST')posts.push(url);let data;
  if(url.includes('/catalog'))data={projects:[state,other],news_sources:[]};else if(url.includes('/models'))data={models:[{id:'fixture'}]};else if(url.includes('/status'))data=url.includes('project=B')?other:state;else if(url.includes('/semantic'))data={nodes:[],edges:[],generation:'g',cursor:1};else if(url.includes('/progress'))data={job_id:'j',calls:[]};else if(url.includes('/configure'))data=state;else throw Error(url);
  return {ok:true,json:async()=>data};};
 w.eval(fs.readFileSync('dist/adaptive-poll.js','utf8'));const createChecks=w.AtlasPolling.create;w.AtlasPolling.create=options=>{poll=options.poll;return createChecks(options);};w.eval(fs.readFileSync('dist/projects.js','utf8'));await w.AtlasProjects.show('documents');
 const segment=name=>[...$('projectFileOverview').children].find(e=>e.dataset.path===name+'.pdf'),button=name=>segment(name).querySelector('button'),tip=name=>segment(name).querySelector('[role=tooltip]');
 const pointer=(node,event)=>node.dispatchEvent(new w.Event(event));
 const advance=ms=>{const end=clock+ms;for(;;){const next=[...jobs].filter(([,j])=>j.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;clock=next[1].at;jobs.delete(next[0]);next[1].fn();}clock=end;};
 return {w,$,state,posts,poll:()=>poll(),segment,button,tip,pointer,advance,language(value){language=value;w.dispatchEvent(new w.Event('atlas-language'));}};
}
test('overview distinguishes ready content, modified/unfinished content and unstarted additions',async t=>{
 const {w,$,state,poll,button,segment,tip,posts}=await fixture(t);
 assert.equal($('projectFileDetails').open,false);assert.equal($('projectFileOverview').children.length,6);
 assert.deepEqual(['ready','modified','working','new','failed','unsupported'].map(n=>button(n).dataset.state),['ready','unfinished','unfinished','new','unfinished','unfinished']);
 assert.deepEqual(['projectReadyCount','projectUnfinishedCount','projectNewCount'].map(id=>$(id).textContent),['1','4','1']);
 assert.equal(segment('ready').style.getPropertyValue('--file-color'),'#a4c875');assert.match(tip('working').textContent,/20%/);assert.doesNotMatch(tip('working').textContent,/12\s*\/\s*60/);
 $('projectFileDetails').open=true;state.semantic_job.documents['new.pdf']={hash:'new',status:'queued',done:0,total:0};await poll();assert.equal(button('new').dataset.state,'unfinished');assert.ok($('projectFileDetails').open,'polling preserves expanded details');
 state.semantic_job.documents['new.pdf']={hash:'new',status:'completed',done:1,total:1};await poll();assert.equal(button('new').dataset.state,'ready');assert.match(tip('new').textContent,/100%/);
 const hue=$('projectFiles').querySelector('input[type=color]');hue.value='#123456';await hue.onchange();assert.equal(segment('ready').style.getPropertyValue('--file-color'),'#123456');
 state.semantic_job.documents['ready.pdf']={hash:'ready',status:'processing',done:2,total:10};await poll();assert.equal(button('ready').dataset.state,'ready','available graph stays marked in DB during a rebuild');assert.match(tip('ready').textContent,/既有文件樹可用/);assert.match(tip('ready').textContent,/20%/,'rebuild progress must not masquerade as 100%');
 assert.equal(posts.length,1);assert.ok(posts[0].endsWith('/configure'),'overview never starts work');
 await w.AtlasProjects.select('B');assert.equal($('projectFileOverview').children.length,0);assert.equal($('projectFileDetails').open,false);assert.match($('projectFileBarHelp').textContent,/尚無文件/);
});
test('500ms hover cancels when leaving early; popup is hoverable and Escape does not clear graph scope',async t=>{
 const {w,button,tip,pointer,advance}=await fixture(t);const b=button('working'),hint=tip('working');let graphEscapes=0;w.document.addEventListener('keydown',()=>graphEscapes++);
 pointer(b,'pointerenter');advance(499);assert.ok(hint.hidden);pointer(b,'pointerleave');advance(1000);assert.ok(hint.hidden);
 pointer(b,'pointerenter');advance(499);assert.ok(hint.hidden);advance(1);assert.equal(hint.hidden,false);assert.equal(b.getAttribute('aria-expanded'),'true');
 pointer(b,'pointerleave');pointer(hint,'pointerenter');advance(1000);assert.equal(hint.hidden,false,'can move into popup to read');
 w.document.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));assert.ok(hint.hidden);assert.equal(graphEscapes,0);assert.equal(b.getAttribute('aria-expanded'),'false');
 w.document.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));assert.equal(graphEscapes,1,'normal graph Escape works after dismissal');
});
test('keyboard/click access, live progress updates and stale-tip cleanup across project/surface changes',async t=>{
 const {w,$,state,poll,button,tip,pointer,advance,language,posts}=await fixture(t);
 button('working').focus();assert.equal(tip('working').hidden,false);assert.equal(w.document.activeElement,button('working'));
 state.semantic_job.documents['working.pdf'].done=30;await poll();assert.match(tip('working').textContent,/50%/);assert.equal(tip('working').hidden,false);
 language('en');assert.match(tip('working').textContent,/Building document tree/);assert.equal($('projectFileOverview').getAttribute('aria-label'),'Document graph status');
 button('working').blur();pointer(button('working'),'pointerleave');advance(120);assert.ok(tip('working').hidden);
 button('ready').click();assert.equal(tip('ready').hidden,false);w.AtlasProjects.hide();assert.ok(tip('ready').hidden);
 await w.AtlasProjects.show('documents');pointer(button('new'),'pointerenter');await w.AtlasProjects.select('B');advance(1000);assert.equal(w.document.querySelectorAll('.project-file-tip:not([hidden])').length,0);
 await w.AtlasProjects.select('A');button('modified').click();state.files=state.files.filter(f=>f.path!=='modified.pdf');await poll();assert.equal(w.document.querySelectorAll('.project-file-tip:not([hidden])').length,0);
 pointer(button('new'),'pointerenter');state.files.find(f=>f.path==='new.pdf').hash='updated';await poll();advance(1000);assert.ok(tip('new').hidden,'a pending hint cannot display stale file content');
 assert.deepEqual(posts,[]);
});
