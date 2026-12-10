const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const events=new Map(),calls=[],painted=[];
let release;
const gate=new Promise(r=>release=r);
const ctx={setTimeout,clearTimeout,Date,AbortController,TextDecoder,Uint8Array,
 document:{hidden:false,addEventListener:(k,fn)=>{if(!events.has(k))events.set(k,[]);events.get(k).push(fn);}},
 addEventListener(){},requestIdleCallback:fn=>setTimeout(fn,0),
 fetch:async(url,options)=>{
   const body=JSON.parse(options.body);calls.push(body);
   if(body.scope==='collection')await gate;
   return new Response([JSON.stringify({type:'result',stage:body.stage,source_graphs:{google:{relations:[]}},cross_relations:[],relation_settings:{},pairs_checked:body.stage==='strict'?3:99}),JSON.stringify({type:'done'}),''].join('\n'));
 }};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('dist/view-relations.js','utf8'),ctx);
const emit=k=>events.get(k)?.forEach(fn=>fn());
const job=ctx.AtlasViewRelations.create({status(){},put:(r,s)=>painted.push({r,s}),retry(){}});
const scope={key:'one',scope:'collection',ids:Array.from({length:2601},(_,i)=>String(i)),cfg:{adaptive:false},groups:{google:{articles:[{id:'hidden'}]}},previewGroups:{google:{articles:[{id:'focus'}]}}};
(async()=>{
 emit('pointerdown');job.schedule(scope);
 await wait(120);
 assert.equal(calls.length,2,'full computation starts even during a drag');
 assert.equal(calls[0].source_graphs.google.articles[0].id,'focus');
 assert.equal(calls[1].source_graphs.google.articles[0].id,'hidden');
 assert.equal(painted.length,0,'never repaint during an active drag');
 emit('pointerup');await wait(800);
 assert.equal(painted.length,1,'priority preview is usable before global completion');
 assert.equal(painted[0].r.stage,'strict');
 job.cancel();release();await wait(80);
 assert.equal(painted.length,1,'late global response cannot revive a cancelled job');
 assert.equal(job.state().phase,'stopped');
 console.log('PASS: early usable result, compute during interaction, paint after drag, reject late cancelled result');
})().catch(e=>{console.error(e);process.exitCode=1;});
