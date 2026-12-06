const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {JSDOM}=require('jsdom');
test('Graph clicks scope Chat to the uploaded file, chapter, passage or relation without crossing projects',async t=>{
 const dom=new JSDOM(fs.readFileSync('dist/projects.html','utf8'),{url:'http://localhost/#documents',runScripts:'outside-only'});
 t.after(()=>dom.window.close());const w=dom.window,$=id=>w.document.getElementById(id),runtimes=new Map(),handlers={},posts=[];
 const project=id=>({id,name:id,files:[{path:'report.txt',hash:'a',supported:true}],mode:'upload',pending:{added:0,modified:0,removed:0,total:0},news_sources:[],semantic_published:{generation:'g'},published:null});
 const nodes=[{id:'file',kind:'document',title:'Report',file:'report.txt'},{id:'chapter',kind:'section',title:'Chapter',parent_id:'file'},
  {id:'one',kind:'passage',title:'First evidence',text:'Undated source',parent_id:'chapter'},{id:'two',kind:'passage',title:'Second evidence',parent_id:'file'},
  {id:'other',kind:'passage',title:'Other file',file:'other.txt'},{id:'news',kind:'news',title:'Old news node'}];
 const edges=[{id:'related',type:'supports',origin:'llm',source:'one',target:'other'},
  {id:'bad',type:'contains',origin:'structure',source:'file',target:'news'}];
 let generation='g',graphNodes=nodes;
 w.AtlasI18n={language:()=> 'zh-Hant'};w.ResizeObserver=class{observe(){}};w.setInterval=()=>1;
 w.AtlasChatPanel={mount:({runtime,project})=>{runtimes.set(project,runtime);return {setVisible(){}};}};
 const graph=new Proxy({}, {get:(_,key)=>key==='d3Force'?()=>{const f={strength(){return f;},distance(){return f;},distanceMax(){return f;}};return f;}:(...args)=>{if(key.startsWith('on'))handlers[key]=args[0];return graph;}});
 w.ForceGraph3D=()=>()=>graph;
 w.fetch=async(url,options)=>{if(options?.method==='POST')posts.push(url);const id=new URL(url,'http://localhost').searchParams.get('project');let data;
  if(url.includes('/catalog'))data={projects:[project('A'),project('B')],news_sources:[]};
  else if(url.includes('/models'))data={models:[{id:'fixture'}]};
  else if(url.includes('/status'))data=project(id);
  else if(url.includes('/semantic'))data={nodes:graphNodes,edges,generation,cursor:1};
  else throw Error(url);
  return {ok:true,json:async()=>data};
 };
 w.eval(fs.readFileSync('dist/projects.js','utf8'));await new Promise(r=>setImmediate(r));await w.AtlasProjects.select('A');
 assert.ok($('projectLeft').contains($('projectModel'))&&$('projectLeft').contains($('updateButton')));
 assert.ok($('projectLeft').contains($('projectProgress'))&&$('projectLeft').contains($('projectProcessingSettings')));
 assert.ok(!$('projectRight').querySelector('#updateProject,#projectWorkers,#researchProject'));
 const runtime=runtimes.get('A');assert.equal(runtime.data().nodes.length,5);assert.equal(runtime.state().counts.scope,5,'a legacy news node is outside custom document scope');
 handlers.onNodeClick(nodes[0]);assert.equal(runtime.state().scope_kind,'galaxy');assert.deepEqual([...runtime.state().scope_ids],['file','chapter','two','one']);
 assert.equal(runtime.state().scope_label,'Report');assert.match($('projectSelection').textContent,/Report · 4/);
 $('graphSearch').value='First evidence';$('graphSearch').dispatchEvent(new w.Event('input'));assert.equal(runtime.state().counts.scope,4,'a display search cannot silently narrow the selected file');
 handlers.onNodeClick(nodes[1]);assert.deepEqual([...runtime.state().scope_ids],['chapter','one']);
 handlers.onNodeClick(nodes[2]);assert.deepEqual([...runtime.state().scope_ids],['one']);
 handlers.onLinkClick({...edges[0],source:nodes[2],target:nodes[4]});assert.deepEqual([...runtime.state().scope_ids],['one','other']);
 assert.equal(runtime.state().selected_node,null,'relation chat cannot keep the previously selected passage');
 handlers.onBackgroundClick({target:$('projectRight')});assert.equal(runtime.state().scope_kind,'relation','clicks in the reader must not clear graph context');handlers.onBackgroundClick({target:$('projectGraph')});assert.equal(runtime.state().counts.scope,5);assert.equal(runtime.state().scope_kind,'project');
 handlers.onNodeClick(nodes[2]);generation='next';graphNodes=[nodes[0]];await w.AtlasProjects.show('documents');
 assert.equal(runtime.state().selected_node,null,'removed evidence is not retained after a graph refresh');
 await w.AtlasProjects.select('B');assert.equal(runtime.state().counts.scope,0);assert.equal(runtime.data().nodes.length,0);await assert.rejects(runtime.act({kind:'read'}),/selection changed/);
 assert.equal(runtimes.get('B').state().project,'B');assert.deepEqual(posts,[],'clicks, filters and project switches do not start LLM work');
});
