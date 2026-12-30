const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
const tick=()=>new Promise(r=>setImmediate(r));
test('slow model discovery cannot restore an old project over an explicit New selection',async t=>{
 const w=new JSDOM(fs.readFileSync('dist/projects.html','utf8'),{url:'http://localhost/?project=A#documents',runScripts:'outside-only'}).window;t.after(()=>w.close());
 const $=id=>w.document.getElementById(id),calls=[];let releaseModels;
 const state={id:'A',name:'Stored project',mode:'host',files:[],pending:{added:0,modified:0,removed:0,total:0},news_sources:[],semantic_published:null};
 w.ResizeObserver=class{observe(){}};w.setInterval=()=>1;
 w.fetch=async(url,opts)=>{calls.push({url,method:opts?.method||'GET'});let value;
  if(url.includes('/catalog'))value={projects:[state],news_sources:[]};else if(url.includes('/models'))return new Promise(resolve=>releaseModels=()=>resolve({ok:true,json:async()=>({models:[{id:'fixture'}]})}));else if(url.includes('/status'))value=state;else if(url.includes('/semantic'))value={nodes:[],edges:[]};else throw Error(url);
  return {ok:true,json:async()=>value};};
 w.eval(fs.readFileSync('dist/adaptive-poll.js','utf8'));w.eval(fs.readFileSync('dist/projects.js','utf8'));await tick();assert.equal(typeof releaseModels,'function');
 // The saved project is readable before model discovery finishes.
 assert.equal(w.AtlasProjects.context().id,'A');
 assert.equal($('updateButton').disabled,true);
 const statusReads=()=>calls.filter(c=>c.url.includes('/status')).length;
 const before=statusReads();assert.ok(before>0);
 $('projectPicker').value='__new__';$('projectPicker').dispatchEvent(new w.Event('change'));$('projectName').value='Unsent draft';
 releaseModels();await tick();await tick();assert.equal($('projectPicker').value,'__new__');assert.equal($('projectName').value,'Unsent draft');assert.equal($('createProject').hidden,false);assert.equal(w.AtlasProjects.context().id,'');assert.equal(statusReads(),before,'late catalog must not fetch the old project again');
 await w.AtlasProjects.select('A');assert.equal($('projectPicker').value,'A');assert.equal($('createProject').hidden,true);assert.equal($('activeProject').textContent,'Stored project');assert.ok(calls.every(c=>c.method==='GET'));
});
