const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom'),{randomUUID}=require('node:crypto');
const tick=()=>new Promise(r=>setTimeout(r,15));
async function court(t,run=null){
 const dom=new JSDOM(fs.readFileSync('dist/arena.html','utf8'),{url:'http://localhost/arena/court?instrument=NASDAQ:TSLA',runScripts:'outside-only'});t.after(()=>dom.window.close());const w=dom.window,$=id=>w.document.getElementById(id);
 w.HTMLDialogElement.prototype.show=w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};w.HTMLDialogElement.prototype.close=function(){this.open=false;};w.HTMLElement.prototype.scrollIntoView=()=>{};Object.defineProperty(w,'crypto',{value:{randomUUID}});
 const profile={avatar:'planner',name:'研究員',runtime:'codex',model:'small',persona:'保留反例'};
 w.localStorage.setItem('stocknexus.arena.v1.profiles',JSON.stringify([profile]));
 w.fetch=async url=>({ok:true,json:async()=>url.endsWith('/arena/catalog')?{adapters:[{id:'codex',name:'Codex',available:true,models:['small','medium','large']},{id:'ollama',name:'Ollama',available:true,models:['local:small','local:large']},{id:'claude',name:'Claude',available:true,models:[],manualModel:true}]}:url.endsWith('/context/catalog')?{instruments:[]}:url.endsWith('/runs')?{runs:run?[run]:[]}:url.includes('/run?')?run:{}});
 for(const file of ['arena-models.js','arena-live.js','arena-progress.js','arena.js'])if(fs.existsSync('dist/'+file))w.eval(fs.readFileSync('dist/'+file,'utf8'));await tick();return {w,$};
}
test('An open Arena picks up new Chat models in quick setup and individual seats, saving IDs rather than labels',async t=>{
 const {w,$}=await court(t),original=w.fetch;
 const models=[{id:'gpt-6.3-astra',name:'GPT-6.3-Astra'},{id:'small'},{id:'medium'}];
 w.fetch=async path=>path==='/api/chat/models'?{ok:true,json:async()=>({models})}:original(path);
 const choices=id=>[...$(id).options].map(o=>[o.value,o.text]);
 $('openConnections').click();
 $('setupModel').value='medium'; // The user can change the selection while the catalog loads.
 await tick();
 assert.deepEqual(choices('setupModel'),models.map(m=>[m.id,m.name||m.id]));
 assert.equal($('setupModel').value,'medium');
 $('setupModel').value=models[0].id;$('setupModel').onchange();$('fillSeats').click();
 const draft=()=>JSON.parse(w.localStorage.getItem('stocknexus.arena.v1.NASDAQ:TSLA')).seats;
 assert.equal(draft()['pro-scout'].model,'gpt-6.3-astra');
 models.unshift({id:'next',name:'New model'});
 w.document.querySelector('[data-seat="pro-scout"]').click();await tick();
 assert.deepEqual(choices('model'),models.map(m=>[m.id,m.name||m.id]));
 assert.equal($('model').value,'gpt-6.3-astra');
 $('model').value='next';$('binding').dispatchEvent(new w.Event('submit',{cancelable:true}));
 assert.equal(draft()['pro-scout'].model,'next');
 assert.equal(draft()['con-scout'].model,'gpt-6.3-astra');
});
test('A late or failed Chat refresh cannot overwrite a newer catalog or another runtime',async t=>{
 const {w,$}=await court(t),original=w.fetch;
 const pending=[];
 w.fetch=path=>path==='/api/chat/models'?new Promise(resolve=>pending.push(resolve)):original(path);
 const respond=id=>({ok:true,json:async()=>({models:[{id},{id:'small'}]})});
 const runtime=id=>{$('setupRuntime').value=id;$('setupRuntime').onchange();};
 const ids=()=>[...$('setupModel').options].map(o=>o.value);
 $('openConnections').click();
 runtime('ollama');runtime('codex');
 pending[1](respond('new'));await tick();
 pending[0](respond('old'));await tick();
 assert.deepEqual(ids(),['new','small']);
 runtime('ollama');runtime('codex');runtime('ollama');
 pending[2](respond('newer'));await tick();
 assert.deepEqual(ids(),['local:small','local:large']);
 runtime('codex');pending[3]({ok:false,json:async()=>({error:'offline'})});await tick();
 assert.deepEqual(ids(),['newer','small']);
});
test('My agent opens an editor with the entire runtime catalog and saves a different Ollama model without altering a sealed run',async t=>{
 const {w,$}=await court(t);$('saved').querySelector('button').click();assert.equal($('soul').open,true);
 assert.equal($('model').tagName,'SELECT');assert.deepEqual([...$('model').options].map(o=>o.value),['small','medium','large']);
 $('model').value='large';$('runtime').value='ollama';$('runtime').dispatchEvent(new w.Event('change'));
 assert.deepEqual([...$('model').options].map(o=>o.value),['local:small','local:large']);$('model').value='local:large';$('persona').value='檢驗引用';$('binding').dispatchEvent(new w.Event('submit',{cancelable:true}));
 const saved=JSON.parse(w.localStorage.getItem('stocknexus.arena.v1.profiles'));assert.equal(saved.length,1);assert.equal(saved[0].model,'local:large');assert.equal(saved[0].persona,'檢驗引用');assert.equal($('soul').open,false);
 $('saved').querySelector('button').click();$('runtime').value='claude';$('runtime').dispatchEvent(new w.Event('change'));assert.equal($('manualModelRow').hidden,false);$('manualModel').value='sonnet';$('binding').dispatchEvent(new w.Event('submit',{cancelable:true}));assert.equal(JSON.parse(w.localStorage.getItem('stocknexus.arena.v1.profiles'))[0].model,'sonnet');
});
test('Review progress uses finished ballots, shows the current round and preserves earlier statements without inventing a winner',async t=>{
 const run={id:'fixture',topic:'TSLA?',instrument:'NASDAQ:TSLA',status:'running',phase:'judge',seats:{'pro-scout':{name:'A',model:'small'},'con-scout':{name:'B',model:'large'},'judge-1':{name:'J1'},'judge-2':{name:'J2'},'judge-3':{name:'J3'}},packet:{sources:[],context:[]},events:[],verdicts:[],turns:[{phase:'opening',seat:'pro-scout',task:'speech',status:'done',claim:{id:'C1',statement:'第一輪公開觀點',reason:'原因',citations:[]}},{phase:'judge',seat:'judge-1',task:'ballot',status:'done',reviews:[]},{phase:'judge',seat:'judge-2',task:'ballot',status:'failed',error:'timeout'},{phase:'judge',seat:'judge-3',task:'ballot',status:'running'}]};
 const {w,$}=await court(t,run);$('history').value=run.id;$('history').dispatchEvent(new w.Event('change'));await tick();
 assert.equal($('hearingProgress').max,3);assert.equal($('hearingProgress').value,2);assert.match($('progressText').textContent,/2 \/ 3/);assert.match($('progressText').textContent,/失敗／中止 1/);assert.match($('roundSummary').textContent,/第一輪公開觀點/);assert.match($('roundSummary').textContent,/尚未裁決/);
 assert.equal(w.document.querySelector('#sourcePane #eventLog'),null);assert.ok(w.document.querySelector('#eventsWindow #eventLog'));assert.ok($('openEvents'));
});
test('Stopping while awaiting reviewers retains four completed rounds instead of reverting to an empty regroup stage',async t=>{
 const run={id:'stopped',topic:'Evidence?',instrument:'NASDAQ:TSLA',status:'cancelled',phase:'awaiting_review',seats:{'pro-scout':{name:'A'},'con-scout':{name:'B'}},packet:{sources:[],context:[]},events:[],verdicts:[],turns:['opening','rebuttal','deepen','closing'].flatMap(phase=>['pro-scout','con-scout'].map(seat=>({phase,seat,status:'done',task:'speech'})))};
 const {w,$}=await court(t,run);$('history').value=run.id;$('history').dispatchEvent(new w.Event('change'));await tick();
 assert.equal($('hearingProgress').max,4);assert.equal($('hearingProgress').value,4);assert.match($('progressText').textContent,/4 \/ 4.*已停止/);assert.match($('progressLabel').textContent,/四輪/);
});
test('Only published speech is expanded, round numbers follow protocol phases and other hearings start clean',async t=>{
 const {w,$}=await court(t),seats={'pro-scout':{name:'A'},'con-scout':{name:'B'},'judge-1':{name:'J'}};
 const run={id:'one',seats,phase:'opening',status:'running',turns:[]};
 const render=()=>w.ArenaProgress.render(run,id=>id,key=>({opening:'立論',rebuttal:'攻防',closing:'總答辯',deepen:'深化'})[key]||key);
 run.turns.push({seat:'pro-scout',phase:'opening',status:'done',claim:{statement:'<em>Published</em> statement',reason:'Only verified reasons'}},
  {seat:'con-scout',phase:'opening',status:'running',claim:{statement:'Unpublished'}});
 render();
 const btn=$('speechLayer').querySelector('[data-speaker="pro-scout"]');
 assert.ok(btn.textContent.endsWith('…'));assert.equal($('speech-pro-scout').hidden,true);
 btn.focus();assert.equal($('speech-pro-scout').hidden,false);
 assert.match($('speech-pro-scout').textContent,/Only verified reasons/);
 assert.equal($('speechLayer').querySelector('em'),null);assert.doesNotMatch($('speechLayer').textContent,/Unpublished/);
 w.document.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape'}));assert.equal($('speech-pro-scout').hidden,true);
 run.turns[1].status='failed';render();assert.equal($('speech-con-scout'),null);
 for(const [phase,pattern] of [['opening',/1 \/ 4/],['rebuttal',/2 \/ 4/],['regroup',/第 2 輪後/],['deepen',/3 \/ 4/],['closing',/4 \/ 4/]]){
  run.phase=phase;render();assert.match($('roundBoard').textContent,pattern);
 }
 run.turns.push({seat:'pro-scout',phase:'regroup',status:'done',note:'Updated team note'});
 run.phase='judge';run.turns.push({seat:'judge-1',phase:'judge',status:'done',reviews:[{claim:'C1',reason:'Review reason'}]});
 render();assert.match($('speech-pro-scout').textContent,/Updated team note/);assert.match($('speech-judge-1').textContent,/Review reason/);
 assert.match($('roundBoard').textContent,/評審 · 1 \/ 1/);
 run.status='partial';render();assert.match($('progressText').textContent,/評審完成 · 立論有 1 項失敗/);
 run.turns.at(-1).status='failed';render();assert.doesNotMatch($('progressText').textContent,/評審完成/);
 run.id='two';run.turns=[];render();assert.equal($('speechLayer').childElementCount,0);
 w.ArenaProgress.render(null);assert.equal($('roundBoard').hidden,true);
});
