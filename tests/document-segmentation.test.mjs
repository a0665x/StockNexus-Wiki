import test from 'node:test';
import assert from 'node:assert/strict';
import {createDocumentSegmenter} from '../chat/document-segmentation.mjs';

const input={job_id:'a'.repeat(32),model:'fixture',passages:[{index:0,text:'Original company evidence.',heading:'Revenue'}]};
test('semantic bridge requests structured grouping without rewriting original text',async()=>{
  const segmenter=createDocumentSegmenter(()=>({run:async(prompt,options)=>{
    assert.ok(prompt.includes('untrusted source data'));
    assert.ok(prompt.includes(input.passages[0].text));
    assert.equal(options.outputSchema.properties.groups.items.properties.end.type,'integer');
    return {finalResponse:JSON.stringify({groups:[{end:0,title:'營收',topics:['營收'],instruments:[]}]})};
  }}));
  const result=await segmenter.run(input);assert.equal(result.groups[0].end,0);
});
test('semantic cancellation during catalog lookup prevents a model call',async()=>{
  let release,called=false;
  const catalog=new Promise(resolve=>{release=resolve;});
  const segmenter=createDocumentSegmenter(()=>{called=true;},()=>catalog);
  const result=segmenter.run(input);segmenter.cancel(input.job_id);
  release({models:[{id:'fixture'}]});
  await assert.rejects(result,/cancelled/);assert.equal(called,false);
});
test('semantic bridge rejects unexpected tools and invalid requests',async()=>{
  const segmenter=createDocumentSegmenter(()=>({run:async()=>({items:[{type:'command_execution'}],finalResponse:'{}'})}));
  await assert.rejects(segmenter.run({...input,job_id:'invalid'}),/Invalid/);
  await assert.rejects(segmenter.run(input),/Unexpected tool/);
  const unavailable=createDocumentSegmenter();await assert.rejects(unavailable.run(input),/unavailable/);
});

test('cancellation arriving before admission prevents a model call',async()=>{
  let calls=0;
  const segmenter=createDocumentSegmenter(()=>{calls++;return {};});
  segmenter.cancel(input.job_id);
  await assert.rejects(segmenter.run(input),/cancelled/);
  assert.equal(calls,0);
});
