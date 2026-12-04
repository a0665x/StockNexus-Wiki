const assert=require('node:assert/strict'),fs=require('node:fs');
const {JSDOM}=require('jsdom');
const dom=new JSDOM(fs.readFileSync('dist/projects.html','utf8'),{url:'http://localhost/#documents',runScripts:'outside-only'});
const w=dom.window,calls=[],pending=[];
const project=id=>({id,name:id,mode:'host',source:'/Documents/'+id,files:[{path:'report.pdf',hash:'1'.repeat(64),supported:true,size:100}],pending:{added:0,modified:0,removed:0,total:0,news:0},news_sources:id==='B'?['NASDAQ:TSLA']:[],source_gaps:[],published:null,job:null,scan_status:'ready'});
let language='zh-Hant';w.ResizeObserver=class{observe(){}};w.AtlasI18n={language:()=>language};
w.fetch=async(url,options)=>{
 calls.push([url,options]);let value;
 if(url.includes('/catalog'))value={projects:[project('A'),project('B')],news_sources:[{instrument:'NASDAQ:TSLA',articles:1}]};
 else if(url.includes('/models'))value={models:[{id:'fixture'}],default_model:'fixture'};
 else if(url.includes('/status'))return new Promise(resolve=>pending.push({url,resolve:id=>resolve({ok:true,json:async()=>project(id)})}));
 else if(url.includes('/configure'))value={...project('B'),colors:JSON.parse(options.body).colors};
 else if(url.includes('/semantic'))value={nodes:[],edges:[],cursor:0,generation:null};
 else throw Error('Unexpected request '+url);
 return {ok:true,json:async()=>value};
};
w.setInterval=()=>1;w.eval(fs.readFileSync('dist/projects.js','utf8'));const flush=()=>new Promise(r=>setImmediate(r));
(async()=>{
 await flush();await flush();const $=id=>w.document.getElementById(id),picker=$('projectPicker');assert.equal(picker.options.length,3);
 picker.value='A';picker.dispatchEvent(new w.Event('change'));await flush();picker.value='B';picker.dispatchEvent(new w.Event('change'));await flush();
 pending.find(p=>p.url.includes('project=B')).resolve('B');await flush();pending.find(p=>p.url.includes('project=A')).resolve('A');await flush();
 assert.equal($('activeProject').textContent,'B');assert.equal($('newsSources').querySelector('input').checked,true);
 $('createNew').checked=true;$('createNew').dispatchEvent(new w.Event('change'));assert.equal($('openProjectFields').hidden,true);assert.equal($('createProject').hidden,false);assert.equal($('updateButton').disabled,true);
 $('projectName').value='Draft';$('openExisting').checked=true;$('openExisting').dispatchEvent(new w.Event('change'));assert.equal($('newsSources').querySelector('input').checked,true);assert.equal($('projectName').value,'Draft');
 assert.equal(calls.filter(([,o])=>o?.method==='POST').length,0);assert.equal($('projectLanguage'),null);assert.equal($('legacyDocuments'),null);
 language='en';w.dispatchEvent(new w.Event('atlas-language'));assert.equal($('updateButton').textContent,'Build document graph');
 const hue=$('projectFiles').querySelector('input[type=color]');hue.value='#123456';hue.dispatchEvent(new w.Event('change'));await flush();assert.deepEqual(JSON.parse(calls.at(-1)[1].body).colors,{'file:report.pdf':'#123456'});
 console.log('PASS native Project selection race, radio drafts, source restoration, no implicit AI and global language');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>w.close());
