import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createService} from '../chat/service.mjs';
test('Project sessions restrict context, tools and history to their selected Project',async()=>{
 let tool;const server=createService({makeThread:t=>{tool=t;return {async runStreamed(_,{signal}){return {events:(async function*(){while(!signal.aborted)await new Promise(r=>setTimeout(r,10));})()};}};}});
 server.listen(0,'127.0.0.1');await once(server,'listening');const base='http://127.0.0.1:'+server.address().port;
 const post=async(path,body={},token)=>{const r=await fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body)});return {status:r.status,value:await r.json()};};
 try{
  const project='A'.repeat(20),s=(await post('/session',{surface:'project',project})).value;
  assert.equal((await post('/sync',{context:{instrument:'NASDAQ:NVDA'}},s.token)).status,409);
  assert.equal((await post('/sync',{context:{revision:1,surface:'project',project,instrument:'PROJECT:'+project,layer:'documents',draft:true,scope_kind:'exploration',exploration:{depth:2},scope_files:['one.pdf','two.pdf'],scope_ids:['passage','related']},graph:{nodes:[{id:'passage',text:'Original evidence'},{id:'related',text:'Related evidence from another PDF'},{id:'outside',text:'Not selected'}],articles:[],edges:[]}},s.token)).status,200);
  const stream=await fetch(base+'/turn',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+s.token},body:JSON.stringify({message:'Read this project'})});
  const result=await post('/tool',{name:'read_wiki',args:{}},tool);assert.equal(result.value.instrument,'PROJECT:'+project);assert.equal(result.value.nodes[0].text,'Original evidence');
  assert.deepEqual(result.value.nodes.map(n=>n.id),['passage','related'],'Agent reads the confirmed cross-file exploration, without unrelated nodes');
  assert.equal((await post('/tool',{name:'read_database',args:{instrument:'NASDAQ:NVDA',resource:'news'}},tool)).status,409);
  await post('/cancel',{},s.token);await stream.text();
  const b=(await post('/session',{surface:'project',project:'B'.repeat(20),owner:s.owner})).value;
  assert.deepEqual((await post('/history',{},b.token)).value.conversations,[]);
 }finally{server.shutdown();server.closeAllConnections();}
});
