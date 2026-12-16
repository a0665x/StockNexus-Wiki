// Actual Project handlers: native picker, staged uploads, partial failure and scope races.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
const tick=()=>new Promise(r=>setTimeout(r,10));
async function until(check){for(let i=0;i<200;i++){if(check())return;await tick();}assert.fail('UI did not reach expected state');}
async function fixture(t,offline=false){
 const w=new JSDOM(fs.readFileSync('dist/projects.html','utf8'),{url:'http://fixture.local/',runScripts:'outside-only'}).window;
 t.after(()=>w.close());w.ResizeObserver=class{observe(){}};w.setInterval=()=>1;w.confirm=()=>true;
 let lang='zh-Hant';w.AtlasI18n={language:()=>lang};const $=id=>w.document.getElementById(id),calls=[],records=new Map(),fail=new Set(),holds=new Map();let count=0;
 const record=(id,name)=>({id,name,mode:'upload',source:null,files:[],pending:{added:0,modified:0,removed:0,total:0,news:0},news_sources:[],source_gaps:[],job:null,published:null,scan_status:'upload'});
 records.set('B',record('B','Other project'));
 w.fetch=async(url,options)=>{const u=new URL(url,w.location),action=u.pathname.split('/').at(-1),body=options?.body;calls.push({action,body,url});let value,ok=true;
  if(action==='catalog')value={projects:[...records.values()],news_sources:[]};
  else if(action==='models'){ok=!offline;value=offline?{error:'Bridge unavailable'}:{models:[{id:'fixture'}],default_model:'fixture'};}
  else if(action==='folders')value={entries:[],path:'/new',selectable:true};
  else if(action==='choose-folder')value={path:'/new',grant:'new-grant'};
  else if(action==='reconnect'){const def=JSON.parse(body);value=records.get(def.project);value.mode='host';value.source='/new';}
  else if(action==='create'){const def=JSON.parse(body);value=record('A'+ ++count,def.name);records.set(value.id,value);}
  else if(action==='status')value=records.get(u.searchParams.get('project'));
  else if(action==='semantic'||action==='graph')value={nodes:[],edges:[],cursor:0,generation:null};
  else if(action==='upload'){const id=u.searchParams.get('project'),path=u.searchParams.get('path');if(holds.has(path))await holds.get(path);value=records.get(id);
   if(fail.delete(path)){ok=false;value={error:'Temporary upload failure'};}else{value.files=value.files.filter(f=>f.path!==path);value.files.push({path,hash:'1'.repeat(64),size:body.size,supported:true});value.pending.added=value.pending.total=value.files.length;}
  }else if(action==='remove'){const def=JSON.parse(body);value=records.get(def.project);value.files=value.files.filter(f=>f.path!==def.path);}
  else throw Error('Unexpected '+url);
  return {ok,json:async()=>JSON.parse(JSON.stringify(value))};
 };
 w.eval(fs.readFileSync('dist/adaptive-poll.js','utf8'));w.eval(fs.readFileSync('dist/projects.js','utf8'));await w.AtlasProjects.show('documents');
 function select(input,files){Object.defineProperty($(input),'files',{value:files,configurable:true});$(input).dispatchEvent(new w.Event('change'));}
 function start(){ $('projectPicker').value='__new__';$('projectPicker').dispatchEvent(new w.Event('change'));$('projectName').value='My files';$('projectName').dispatchEvent(new w.Event('input'));}
 const file=(name,text='source')=>new w.File([text],name,{type:'text/plain'});
 return {w,$,calls,records,fail,holds,select,start,file,modelOnline(value){offline=!value;},language(value){lang=value;w.dispatchEvent(new w.Event('atlas-language'));}};
}
test('native selection stages multiple files; cancellation and invalid files create no project or model job',async t=>{
 const f=await fixture(t),{w,$,calls,select,start,file}=f;start();let opened=0;$('newProjectFiles').click=()=>opened++;
 $('chooseProjectFiles').click();assert.equal(opened,1);assert.equal($('newProjectFiles').type,'file');assert.ok($('newProjectFiles').multiple);assert.equal($('projectFolderDialog').open,false);
 select('newProjectFiles',[]);assert.ok($('createProjectButton').disabled);
 select('newProjectFiles',[file('a.txt'),file('bad.exe'),file('empty.txt','')]);assert.equal($('newFileList').children.length,3);assert.equal($('createProjectButton').disabled,false);
 select('newProjectFiles',[]);assert.equal($('newFileList').children.length,3,'cancel keeps staged files');
 assert.equal(calls.filter(c=>c.body).length,0);assert.equal($('hostFolderFields').hidden,true);
 $('newFileList').querySelector('button').click();assert.ok($('createProjectButton').disabled,'only invalid files remain');
});
test('partial upload preserves successful files and retries only failed files without duplicate creation or inference',async t=>{
 const {w,$,calls,records,fail,select,start,file}=await fixture(t);start();select('newProjectFiles',[file('a.txt'),file('b.md'),file('no.exe')]);fail.add('b.md');
 $('createProjectButton').click();await until(()=>$('uploadQueue').textContent.includes('Temporary upload failure'));
 assert.equal(calls.filter(c=>c.action==='create').length,1);assert.equal(records.get('A1').files.length,1);assert.equal($('projectUploadManager').hidden,false);
 assert.equal($('sendProjectUploads').textContent,'重試未成功檔案');$('sendProjectUploads').click();await until(()=>records.get('A1').files.length===2&& !$('sendProjectUploads').disabled);
 assert.equal(calls.filter(c=>c.action==='upload'&&c.url.includes('a.txt')).length,1);assert.equal(calls.filter(c=>c.action==='upload'&&c.url.includes('b.md')).length,2);
 assert.ok(calls.every(c=>!['update','wiki-start','research','choose-folder','folders'].includes(c.action)));
 $('projectFiles').querySelector('.project-file-remove').click();await until(()=>records.get('A1').files.length===1);assert.equal(calls.filter(c=>c.action==='remove').length,1);
});
test('upload response and native picker remain bound to the original project across a view switch',async t=>{
 const {w,$,calls,records,holds,select,start,file,language}=await fixture(t);start();let release;holds.set('slow.txt',new Promise(r=>release=r));select('newProjectFiles',[file('slow.txt')]);$('createProjectButton').click();
 await until(()=>calls.some(c=>c.action==='upload'));assert.ok($('updateButton').disabled,'cannot start on a partial upload batch');
 await w.AtlasProjects.select('B');release();await until(()=>records.get('A1').files.length===1);assert.equal($('activeProject').textContent,'Other project');assert.equal(records.get('B').files.length,0);
 await w.AtlasProjects.select('A1');$('moreProjectFiles').click=()=>{};$('addProjectFiles').click();await w.AtlasProjects.select('B');select('moreProjectFiles',[file('later.md')]);assert.equal($('uploadQueue').textContent,'');
 await w.AtlasProjects.select('A1');assert.match($('uploadQueue').textContent,/later.md/);language('en');assert.equal($('addProjectFiles').textContent,'Add files…');assert.equal($('sendProjectUploads').textContent,'Upload 1 files');
});

test('a missing model bridge does not block reopening a project or adding files',async t=>{
 const {w,$,records,select,file}=await fixture(t,true);await w.AtlasProjects.select('B');
 assert.equal($('activeProject').textContent,'Other project');assert.ok($('updateButton').disabled);
 $('moreProjectFiles').click=()=>{};$('addProjectFiles').click();select('moreProjectFiles',[file('offline.txt')]);$('sendProjectUploads').click();
 await until(()=>records.get('B').files.length===1&&$('projectFiles').children.length===1);assert.ok($('updateButton').disabled);
});

test('folder-first creation supplies a name, exposes LLM settings, and uploads without a model bridge',async t=>{
 const {w,$,calls,records,select,file,modelOnline}=await fixture(t,true);
 $('projectPicker').value='__new__';$('projectPicker').dispatchEvent(new w.Event('change'));
 assert.equal($('projectName').value,'');assert.equal($('projectStart').hidden,false);
 assert.equal($('projectModel').disabled,true);assert.match($('projectModelStatus').textContent,/未連線/);
 assert.equal($('projectModelHelp').hidden,false);assert.match($('projectModelHelp').textContent,/\.\/run\.sh chat setup/);assert.match($('projectModelError').textContent,/Bridge unavailable/);
 assert.match($('projectCreateStatus').textContent,/專案名稱/);
 const a=file('one.txt'),b=file('two.md');Object.defineProperty(a,'webkitRelativePath',{value:'我的研究/one.txt'});Object.defineProperty(b,'webkitRelativePath',{value:'我的研究/nested/two.md'});
 select('newProjectFolder',[a,b]);assert.equal($('projectName').value,'我的研究');assert.equal($('createProjectButton').disabled,false);
 assert.equal($('updateButton').disabled,true);assert.equal($('projectStart').hidden,false);
 assert.equal($('newsDays'),null);assert.doesNotMatch($('projectRelationDialog').textContent,/新聞/);
 $('projectWorkers').value='2';$('projectWorkers').dispatchEvent(new w.Event('change'));
 $('projectName').value=' ';$('projectName').dispatchEvent(new w.Event('input'));assert.equal($('createProjectButton').disabled,true);assert.match($('projectCreateStatus').textContent,/專案名稱/);
 $('projectName').value='Personal archive';$('projectName').dispatchEvent(new w.Event('input'));
 select('newProjectFolder',[a,b]);assert.equal($('projectName').value,'Personal archive','do not overwrite an explicit name');
 $('createProjectButton').click();await until(()=>records.get('A1')?.files.length===2&&$('projectWorkers').value==='2');
 assert.equal(records.get('A1').name,'Personal archive');assert.equal($('projectStart').hidden,false);
 assert.equal($('updateButton').disabled,true,'unavailable model blocks only processing');
 modelOnline(true);$('refreshProjectModels').click();await until(()=>$('projectModel').value==='fixture');
 assert.equal($('updateButton').disabled,false);assert.equal($('projectWorkers').value,'2');
 assert.equal($('projectModelHelp').hidden,true);assert.equal($('projectModelError').textContent,'');
 assert.ok(calls.every(c=>!['update','wiki-start','research'].includes(c.action)));
});
test('dropped folders read every directory batch and keep nested paths without auto uploading',async t=>{
 const {w,$,calls,file}=await fixture(t);$('projectPicker').value='__new__';$('projectPicker').dispatchEvent(new w.Event('change'));
 const leaf=name=>({name,isFile:true,file(resolve){resolve(file(name));}});
 const directory=(name,batches)=>({name,isDirectory:true,createReader(){let index=0;return {readEntries(resolve){setTimeout(()=>resolve(batches[index++]||[]),5);}};}});
 const entry=directory('Research',[[leaf('first.txt')],[directory('nested',[[leaf('second.md')]])]]);
 const drop=$('projectDropzone').ondrop({preventDefault(){},dataTransfer:{files:[],items:[{kind:'file',webkitGetAsEntry:()=>entry}]}});
 assert.equal($('createProjectButton').disabled,true);assert.match($('projectCreateStatus').textContent,/讀取資料夾/);
 await drop;assert.equal($('projectName').value,'Research');assert.equal($('createProjectButton').disabled,false);
 assert.match($('newFileList').textContent,/Research\/nested\/second.md/);assert.equal($('newFileList').children.length,2);
 assert.equal(calls.filter(c=>c.body).length,0);
});
test('only detached imports offer host reconnection and require explicit confirmation',async t=>{
 const {w,$,records,calls,start}=await fixture(t);
 assert.ok($('reconnectProject').hidden);
 start();records.get('B').imported_project=true;
 $('projectPicker').value='B';$('projectPicker').dispatchEvent(new w.Event('change'));
 await until(()=>!$('reconnectProject').hidden);
 const dialog=$('projectFolderDialog');
 dialog.showModal??=()=>{dialog.open=true;};dialog.close??=()=>{dialog.open=false;};
 $('reconnectProject').click();await until(()=>$('folderPath').textContent==='/new');
 w.confirm=()=>false;$('selectFolder').click();await tick();
 assert.ok(!calls.some(c=>c.action==='choose-folder'));
 w.confirm=()=>true;$('selectFolder').click();await until(()=>$('sourceFolder').textContent==='/new');
 assert.deepEqual(JSON.parse(calls.find(c=>c.action==='reconnect').body),{project:'B',folder_grant:'new-grant'});
 assert.ok($('reconnectProject').hidden);
 assert.ok(!calls.some(c=>['update','wiki-start','research'].includes(c.action)));
});
