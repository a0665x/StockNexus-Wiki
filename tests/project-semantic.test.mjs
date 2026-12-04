import assert from 'node:assert/strict';
import test from 'node:test';
import {createModelGate,createProjectSemantic} from '../chat/project-semantic.mjs';
const tick=()=>new Promise(r=>setImmediate(r));
test('shared model capacity queues and cancellation rejects waiting work without running it',async()=>{
 const gate=createModelGate(2),releases=[];let entered=0;
 const run=id=>gate.run({job_id:id,parent_job_id:id},()=>new Promise(resolve=>{entered++;releases.push(resolve);}));
 const a=run('a'),b=run('b'),c=run('c');const rejected=assert.rejects(c,/cancelled/);await tick();assert.equal(entered,2);assert.equal(gate.snapshot().calls.filter(c=>c.state==='queued').length,1);
 gate.cancel('c');await rejected;releases.forEach(r=>r());await Promise.all([a,b]);assert.equal(entered,2);assert.deepEqual(gate.snapshot().calls,[]);
});
test('semantic input is bounded and model tool use is rejected',async()=>{
 const body={job_id:'a'.repeat(32),parent_job_id:'b'.repeat(32),model:'fixture',passages:[{index:0,text:'Original evidence here.'}]};
 const engine=createProjectSemantic(()=>({run:async()=>({items:[{type:'command_execution'}],finalResponse:'{}'})}),async()=>({models:[{id:'fixture'}]}));
 await assert.rejects(engine.run(body),/tool use/);await assert.rejects(engine.run({...body,passages:Array(41).fill(body.passages[0])}),/batch/);
});
