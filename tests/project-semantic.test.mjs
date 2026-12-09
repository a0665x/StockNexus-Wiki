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
test('a real-shaped misquoted group receives one correction and still requires exact source evidence',async()=>{
 const body={job_id:'a'.repeat(32),parent_job_id:'b'.repeat(32),model:'fixture',passages:[{index:0,text:'Factory investment increases.'},{index:1,text:'Demand remains uncertain.'}]};
 const output={groups:[{end:0,title:'Investment',topics:[]},{end:1,title:'Demand',topics:[]}],relations:[{source:0,target:1,type:'qualifies',rationale:'Demand limits investment assumptions',source_quote:'Factory spending increases.',target_quote:'Demand remains uncertain.'}]};
 const prompts=[];const engine=createProjectSemantic(()=>({run:async prompt=>{prompts.push(prompt);return {items:[],finalResponse:JSON.stringify({...output,relations:output.relations.map(e=>({...e,source_quote:prompts.length>1?body.passages[0].text:e.source_quote}))})};}}));
 const result=await engine.run(body);assert.equal(result.validation_retries,1);assert.equal(prompts.length,2);assert.match(prompts[1],/source_quote/);assert.equal(result.relations[0].source_quote,body.passages[0].text);
 let calls=0;const bad=createProjectSemantic(()=>({run:async()=>{calls++;return {items:[],finalResponse:JSON.stringify(output)};}}));
 const rejected=await bad.run(body);assert.deepEqual(rejected.relations,[]);assert.equal(rejected.omitted_relations,1);assert.equal(calls,2,'never retry indefinitely or accept unsupported evidence');
 const incomplete=createProjectSemantic(()=>({run:async()=>({items:[],finalResponse:JSON.stringify({groups:[output.groups[0]],relations:[]})})}));
 await assert.rejects(incomplete.run(body),/coverage validation failed/);
});
test('candidate relation correction can omit an unsupported edge and cancellation prevents a repair turn',async()=>{
 const a={id:'left',text:'Original left proposition.'},b={id:'right',text:'Original right proposition.'};
 const body={job_id:'a'.repeat(32),parent_job_id:'b'.repeat(32),model:'fixture',pairs:[{source:a,target:b}]};
 let calls=0;const engine=createProjectSemantic(()=>({run:async()=>({items:[],finalResponse:JSON.stringify({relations:++calls===1?[{source:a.id,target:b.id,source_quote:'invented quote',target_quote:b.text}]:[]})})}));
 assert.deepEqual((await engine.run(body,true)).relations,[]);assert.equal(calls,2);
 let cancelledCalls=0;const cancelled=createProjectSemantic(()=>({run:async()=>{cancelledCalls++;cancelled.cancel(body.parent_job_id);return {items:[],finalResponse:'{}'};}}));
 await assert.rejects(cancelled.run(body,true),/cancelled/);assert.equal(cancelledCalls,1);
});
test('oversized aliases are repaired before publication, without dropping group coverage or weakening evidence',async()=>{
 const body={job_id:'a'.repeat(32),parent_job_id:'b'.repeat(32),model:'fixture',passages:[{index:0,text:'Cash and short-term investments are reported in millions.'}]};
 const group={end:0,title:'Cash classification',topics:['Cash'],aliases:['x'.repeat(13475)]};let calls=0;const prompts=[];
 const engine=createProjectSemantic(()=>({run:async prompt=>{prompts.push(prompt);return {items:[],finalResponse:JSON.stringify({groups:[{...group,aliases:++calls===1?group.aliases:['cash equivalents']}],relations:[]})};}}));
 const result=await engine.run(body);assert.equal(calls,2);assert.equal(result.validation_retries,1);assert.deepEqual(result.groups[0].aliases,['cash equivalents']);assert.match(prompts[1],/aliases.*120/i);
 const bad=createProjectSemantic(()=>({run:async()=>({items:[],finalResponse:JSON.stringify({groups:[group],relations:[]})})}));
 await assert.rejects(bad.run(body),/validation failed after correction/);
 const unicode=createProjectSemantic(()=>({run:async()=>({items:[],finalResponse:JSON.stringify({groups:[{...group,aliases:['🚀'.repeat(120)]}],relations:[]})})}));
 assert.equal((await unicode.run(body)).validation_retries,0,'character limits agree with the backend Unicode code points');
});
