const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context={};vm.runInNewContext(fs.readFileSync('dist/projects.js','utf8').split('/* Project data')[0],context);
const nodes=[{id:'a',kind:'passage',file:'a.pdf'},{id:'b',kind:'passage',file:'a.pdf'},{id:'c',kind:'passage',file:'b.pdf'},{id:'d',kind:'passage',file:'c.pdf'}];
const edge=(id,a,b,type='supports')=>({id,source:a,target:b,type,origin:'llm'});
const edges=[edge('ab','a','b'),edge('bc','b','c','same_topic'),edge('cd','c','d','contradicts')];
test('passage exploration follows real links by depth, preserves parents and bounds',()=>{
 const f=context.AtlasProjectFocus.explore;
 assert.equal(typeof f,'function','Project needs semantic exploration rather than a single passage highlight');
 for(const [depth,ids] of [[0,['a']],[1,['a','b']],[2,['a','b','c']]])assert.deepEqual([...f(nodes,edges,'a',{depth}).nodes.keys()],ids);
 const trace=f(nodes,edges,'a',{depth:2});assert.deepEqual([...trace.nodes.get('c').parents],['b']);assert.deepEqual([...trace.edges],['ab','bc']);
 assert.deepEqual([...f(nodes,edges,'a',{depth:6,crossDocument:false}).nodes.keys()],['a','b']);
 assert.deepEqual([...f(nodes,edges,'a',{depth:6,type:'evidence'}).nodes.keys()],['a','b']);
 const capped=f(nodes,edges,'a',{depth:6,maxNodes:2});assert.equal(capped.nodes.size,2);assert.equal(capped.truncated,true);
 assert.deepEqual([...f(nodes,[...edges,{id:'fake',source:'a',target:'d',origin:'structure',type:'contains'}],'a',{depth:1}).nodes.keys()],['a','b']);
});
test('cycles, branching and input order cannot fabricate or multiply the chosen scope',()=>{
 const all=[...edges,edge('ac','a','c'),edge('ca','c','a')];
 const a=context.AtlasProjectFocus.explore(nodes,all,'a',{depth:6,branchLimit:1});
 const b=context.AtlasProjectFocus.explore([...nodes].reverse(),[...all].reverse(),'a',{depth:6,branchLimit:1});
 assert.deepEqual([...a.nodes.keys()],[...b.nodes.keys()]);assert.equal(new Set(a.nodes.keys()).size,a.nodes.size);
 assert.ok([...a.edges].every(id=>all.some(e=>e.id===id)));
});
