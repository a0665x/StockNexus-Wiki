import assert from 'node:assert/strict';
import test from 'node:test';
import { randomUUID } from 'node:crypto';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { setTimeout as delay } from 'node:timers/promises';
import { createArena } from '../chat/arena.mjs';
import { readPacket } from '../chat/arena-protocol.mjs';

const duties=['scout','challenger','planner','lead'];
const catalog=async()=>[{id:'codex',available:true,models:['test-model']}];
function hearing(n=2) {
  const seats={};
  for(const side of ['pro','con'])for(const role of duties)seats[side+'-'+role]={avatar:role,name:side+'-'+role};
  for(let j=1;j<=n;j++)seats['judge-'+j]={avatar:'judge',name:'judge-'+j,weight:1};
  for(const p of Object.values(seats))Object.assign(p,{runtime:'codex',model:'test-model'});
  return {id:randomUUID(),instrument:'NASDAQ:NVDA',topic:'Did orders increase?',seats,
    packet:{instrument:'NASDAQ:NVDA',sources:[{id:'E1',text:'Orders grew in the quarter.'}],context:[]}};
}
const citation={id:'E1',quote:'Orders grew'};
test('A remote cancellation streams the final settled turns and turn_end events before EOF',async t=>{
 const {createServer}=await import('node:http'),{streamArena}=await import('../chat/arena-stream.mjs');
 const {default:updates}=await import('../dist/arena-updates.js');
 const arena=createArena({adapters:{catalog,turn:()=>new Promise(()=>{})}}),run=await arena.start(hearing(1));
 const server=createServer((req,res)=>streamArena(req,res,arena,run.id));await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>{arena.close();server.closeAllConnections();server.close();});
 const res=await fetch('http://127.0.0.1:'+server.address().port);let restored=null,buffer='',cancelled=false;
 for await(const chunk of res.body){buffer+=new TextDecoder().decode(chunk);let end;while((end=buffer.indexOf('\n\n'))>=0){const event=buffer.slice(0,end);buffer=buffer.slice(end+2);if(!event.startsWith('data: '))continue;
  restored=updates.apply(restored,JSON.parse(event.slice(6)));if(!cancelled){cancelled=true;arena.cancel(run.id);}
 }}
 assert.ok(restored.turns.every(t=>t.status==='cancelled'));assert.equal(restored.events.filter(e=>e.kind==='turn_end').length,2);assert.equal(updates.pending(restored),false);assert.deepEqual(restored,arena.get(run.id));
});
test('SSE publishes durable incremental turns immediately; reconnect resyncs and disconnect never cancels work',async t=>{
 const {createServer}=await import('node:http'),{streamArena}=await import('../chat/arena-stream.mjs');
 const {default:updates}=await import('../dist/arena-updates.js');
 let release;const gate=new Promise(r=>release=r),req=hearing(0);req.protocol=3;
 const arena=createArena({adapters:{catalog,async turn(p,prompt){await gate;return response(p,prompt);}}});
 const run=await arena.start(req),server=createServer((req,res)=>streamArena(req,res,arena,run.id));
 await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>{arena.close();server.closeAllConnections();server.close();});
 const url='http://127.0.0.1:'+server.address().port;
 const first=await fetch(url),reader=first.body.getReader();assert.match(new TextDecoder().decode((await reader.read()).value),/"type":"snapshot"/);await reader.cancel();assert.equal(run.status,'running');
 const controller=new AbortController(),res=await fetch(url,{signal:controller.signal});let restored=null,buffer='',patches=0,snapshots=0;
 const read=(async()=>{for await(const chunk of res.body){buffer+=new TextDecoder().decode(chunk);let end;while((end=buffer.indexOf('\n\n'))>=0){const event=buffer.slice(0,end);buffer=buffer.slice(end+2);if(!event.startsWith('data: '))continue;const message=JSON.parse(event.slice(6));
  if(message.type==='snapshot')snapshots++;else{patches++;assert.equal(message.set.packet,undefined);}
  restored=updates.apply(restored,message);if(restored.status==='awaiting_review')return;
 }}})();release();await Promise.race([read,delay(3000).then(()=>{throw Error('Live updates stalled');})]);controller.abort();
 assert.equal(snapshots,1);assert.ok(patches>1);assert.deepEqual(restored,arena.get(run.id));assert.equal(run.status,'awaiting_review');
});
test('A chosen plush appearance survives a saved hearing and does not change model duties',async()=>{
 const req=hearing(1);req.seats['pro-scout'].appearance='pear';
 const arena=createArena({adapters:{catalog,turn:async(p,prompt)=>response(p,prompt)}});
 const run=await arena.start(req);await finish(run);
 assert.equal(arena.get(run.id).seats['pro-scout'].appearance,'pear');
 assert.equal(run.seats['pro-scout'].avatar,'scout');assert.equal(run.seats['pro-scout'].model,'test-model');
 const invalid=hearing(1);invalid.seats['pro-scout'].appearance='../../unknown';
 await assert.rejects(arena.start(invalid),/未知角色外觀/);arena.close();
});
test('Given local embedding and chat models, only a completion-capable model is offered for a seat',async t=>{
 const {createArenaAdapters}=await import('../chat/arena-adapters.mjs');
 const previous=globalThis.fetch;t.after(()=>{globalThis.fetch=previous;});
 globalThis.fetch=async(url,options)=>({ok:true,json:async()=>String(url).endsWith('/tags')?{models:[{name:'chat'},{name:'vectors'}]}:{capabilities:JSON.parse(options.body).model==='chat'?['completion']:['embedding']}});
 const adapter=createArenaAdapters({makeWikiThread:()=>{},listModels:async()=>({models:[]})});
 const local=(await adapter.catalog()).find(a=>a.id==='ollama');
 assert.deepEqual(local.models,['chat']);assert.equal(local.available,true);
});
test('Given a response with too many citations, one correction may publish only after exact quote validation',async()=>{
 let corrected=0;
 const arena=createArena({adapters:{catalog,turn(p,prompt){
  const context=JSON.parse(prompt.split('\n').at(-1)),out=response(p,prompt);
  if(context.task==='speech'&&context.seat==='pro-scout'){
   if(!context.correction){const d=JSON.parse(out.text);d.citations=Array(4).fill(citation);out.text=JSON.stringify(d);}
   else {corrected++;assert.match(context.correction.error,/0–3/);assert.ok(context.material.sources.some(s=>s.id==='E1'));}
  }
  return out;
 }}});
 const run=await finish(await arena.start(hearing(1)));
 assert.equal(run.status,'completed');assert.equal(corrected,1);
 const turn=run.turns.find(t=>t.seat==='pro-scout'&&t.task==='speech');
 assert.equal(turn.validation_errors.length,1);assert.deepEqual(turn.claim.citations,[citation]);
});
test('Given repeated invented citations, correction is bounded and neither response becomes evidence',async()=>{
 let calls=0;
 const arena=createArena({adapters:{catalog,turn(p,prompt){
  const context=JSON.parse(prompt.split('\n').at(-1)),out=response(p,prompt);
  if(context.task==='speech'&&context.seat==='pro-scout'){calls++;const d=JSON.parse(out.text);d.citations=[{id:'E1',quote:'Invented words'}];out.text=JSON.stringify(d);}
  return out;
 }}});
 const run=await finish(await arena.start(hearing(1)));
 assert.equal(calls,2);assert.equal(run.status,'partial');
 assert.equal(run.turns.find(t=>t.seat==='pro-scout'&&t.task==='speech').claim,undefined);
});
function response(seat,prompt) {
  const {prior_claims,task,reply_target,index}=JSON.parse(prompt.split('\n').at(-1));
  if(task==='research')return {text:JSON.stringify({ids:index.map(i=>i.id).slice(0,4),note:'Investigate filings.'})};
  if(task==='brief')return {text:JSON.stringify({note:'Check the competing demand hypothesis.'})};
  const data=seat.avatar==='judge'?{reviews:prior_claims.map(c=>({claim:c.id,finding:'insufficient',citations:[],
    reason:'The sample covers only one quarter.',scores:{credibility:2,logic:3,rebuttal:1,completeness:2}}))}
    :{statement:'Claim of '+seat.name,reason:'A quarterly observation',responds_to:reply_target,citations:[citation]};
  return {text:JSON.stringify(data),usage:{input_tokens:12,output_tokens:5}};
}
async function finish(run) {
  for(let n=0;run.status==='running'&&n<300;n++)await delay(5);
  assert.notEqual(run.status,'running');return run;
}
test('Gavel binds a single language through review, with one display title in an existing research call',async t=>{
 const prompts=[],req={...hearing(0),protocol:3,topic:'訂單成長嗎？',language:'en',topicLanguage:'zh-Hant'};
 const arena=createArena({adapters:{catalog,async turn(p,prompt){
  prompts.push(prompt);
  const data=JSON.parse(response(p,prompt).text);
  return {text:JSON.stringify({...data,boardTopic:prompt.includes('boardTopic')?'Did orders grow?':'Do not use this',caption:'顯示用短句'})};
 }}});t.after(()=>arena.close());
 await assert.rejects(arena.start({...req,language:'arbitrary'}),/語言/);
 const run=await finish(await arena.start(req));
 assert.equal(run.status,'awaiting_review');assert.equal(prompts.length,12);
 assert.ok(prompts.every(p=>p.includes('一律使用英文')&&!p.includes('顯示用短句')));
 assert.equal(run.boardTopic,'Did orders grow?');
 assert.equal(run.topic,req.topic);
 assert.equal(prompts.filter(p=>p.includes('boardTopic')).length,1);
 assert.ok(prompts.every(p=>!p.includes('Did orders grow?')&&!p.includes('caption')));
 await assert.rejects(arena.start({...req,language:'zh-Hant'}),/配置/);
 assert.equal(run.turns.find(t=>t.claim).claim.citations[0].quote,citation.quote);
 const review={id:run.id,requestId:randomUUID(),language:'zh-Hant',seats:{'judge-1':hearing(1).seats['judge-1']}};
 await finish(await arena.review(review));
 assert.equal(prompts.length,13);assert.match(prompts.at(-1),/一律使用英文/);
 assert.equal(run.reviewRequest.language,'en');
 assert.doesNotMatch(prompts.at(-1),/顯示用短句|caption|Did orders grow/);
 assert.ok(run.turns.every(t=>!t.caption));
});
test('Chinese language persists across re-entry, without translation calls or dual output',async t=>{
 const directory=await mkdtemp(join(tmpdir(),'arena-lang-'));
 t.after(()=>rm(directory,{recursive:true,force:true}));
 const prompts=[],adapters={catalog,turn:async(p,prompt)=>{prompts.push(prompt);return response(p,prompt);}};
 const req={...hearing(0),protocol:3,topic:'NVDA 訂單成長嗎？',language:'zh-Hant'};
 const arena=createArena({directory,adapters});
 const run=await finish(await arena.start(req));arena.close();
 const reopened=createArena({directory,adapters});t.after(()=>reopened.close());
 const result=await finish(await reopened.review({id:run.id,requestId:randomUUID(),language:'en',seats:{'judge-1':hearing(1).seats['judge-1']}}));
 assert.equal(result.language,'zh-Hant');assert.equal(result.reviewRequest.language,'zh-Hant');
 assert.equal(prompts.length,13);
 assert.ok(prompts.every(p=>p.includes('一律使用繁體中文')&&!/caption|boardTopic/.test(p)));
});
test('Reviewers can suggest one existing claim and chart without changing votes or adding calls',async t=>{
 const req=hearing(2),calls=[];
 const arena=createArena({adapters:{catalog,async turn(p,prompt){
  calls.push(prompt);
  const data=JSON.parse(response(p,prompt).text);
  if(p.avatar==='judge')data.edition={focus:p.name==='judge-1'?'C1':'not-a-claim',chart:'rounds',votes:500};
  return {text:JSON.stringify(data)};
 }}});t.after(()=>arena.close());
 const run=await finish(await arena.start(req));
 assert.equal(calls.length,14);assert.equal(run.status,'completed');
 assert.equal(calls.filter(p=>p.includes('edition')).length,2);
 assert.deepEqual(run.turns.find(t=>t.seat==='judge-1').edition,{focus:'C1',chart:'rounds'});
 assert.equal(run.turns.find(t=>t.seat==='judge-2').edition,undefined);
 assert.equal(run.decision.winner,'undecided');assert.equal(run.decision.weights.abstain,2);
});
test('team preparation precedes alternating exchanges, the second speaker targets the first and jurors vote independently',async()=>{
  const seen=[], req=hearing(3);
  const arena=createArena({chooseFirst:()=>'con',adapters:{catalog,async turn(p,prompt){
    seen.push(JSON.parse(prompt.split('\n').at(-1)));
    const res=response(p,prompt),c=seen.at(-1);
    if(c.phase==='rebuttal'&&c.seat==='pro-challenger'){
      res.text=JSON.stringify({...JSON.parse(res.text),regroup:true});
    }
    return res;
  }}});
  const r=await arena.start(req);assert.equal(await arena.start(req),r);
  await finish(r);assert.equal(r.status,'completed');assert.equal(r.turns.length,16);
  const speech=seen.filter(c=>c.task==='speech');
  assert.equal(speech.length,8);
  speech.forEach((c,i)=>{
    assert.equal(c.prior_claims.length,i);assert.equal(c.reply_target,i?'C'+i:null);
    assert.equal(c.seat.split('-')[0],i%2?'pro':'con');
    assert.ok(c.team_notes.length>=2);
  });
  const jurors=seen.filter(c=>c.task==='ballot');
  assert.equal(jurors.length,3);assert.deepEqual(jurors[0].prior_claims,jurors[2].prior_claims);
  assert.equal(jurors[0].prior_claims.length,8);
  assert.deepEqual(r.events.filter(e=>e.kind==='stage').map(e=>e.phase),['prepare','opening','rebuttal','regroup','deepen','closing','judge']);
  assert.equal(r.verdicts.every(v=>v.finding==='insufficient'),true);assert.equal(r.decision.winner,'undecided');
  await assert.rejects(arena.start({...req,topic:'Different'}),/識別碼/);
});
test('a stuck opening seat expires independently and the other side and later rounds finish',async()=>{
  const arena=createArena({timeout:35,adapters:{catalog,turn(p,prompt){
    if(p.name==='pro-scout')return new Promise(()=>{});
    return response(p,prompt);
  }}});
  const r=await arena.start(hearing(1));await finish(r);
  assert.equal(r.status,'partial');assert.equal(r.turns.find(t=>t.seat==='con-scout').status,'done');
  assert.match(r.turns.find(t=>t.seat==='pro-scout').error,/超過/);assert.ok(r.verdicts.length>=4 && r.verdicts.length<8);
});
test('a fabricated quote invalidates that ballot, missing votes retain their denominator',async()=>{
  const req=hearing();req.seats['judge-2'].weight=3;
  const arena=createArena({adapters:{catalog,turn(p,prompt){
    const out=response(p,prompt);
    if(p.name==='judge-2'){
      const data=JSON.parse(out.text);data.reviews[0].finding='supported';
      data.reviews[0].citations=[{id:'E1',quote:'Orders collapsed'}];out.text=JSON.stringify(data);
    }
    return out;
  }}});
  const r=await finish(await arena.start(req));assert.equal(r.status,'partial');
  assert.deepEqual(r.verdicts[0].votes,{supported:0,contradicted:0,insufficient:1,abstain:3});
  assert.equal(r.verdicts[0].finding,'unresolved');
});
test('admission requires complete seats and a discoverable model, only one hearing may run',async()=>{
  const arena=createArena({adapters:{catalog,turn:()=>new Promise(()=>{})}});
  const incomplete=hearing();delete incomplete.seats['con-lead'];
  await assert.rejects(arena.start(incomplete),/席位/);
  const invalid=hearing();invalid.seats['pro-lead'].model='missing';
  await assert.rejects(arena.start(invalid),/連線與模型/);
  const r=await arena.start(hearing());await assert.rejects(arena.start(hearing()),/進行中/);
  arena.cancel(r.id);await delay(5);assert.equal(r.status,'cancelled');assert.equal(r.turns.length,2);
  assert.ok(r.turns.every(t=>t.status==='cancelled'));
});
test('persisted hearing is replayable and a process interruption never relaunches agents',async t=>{
  const directory=await mkdtemp(join(tmpdir(),'debate-history-'));t.after(()=>rm(directory,{recursive:true,force:true}));
  const adapters={catalog,turn:response},arena=createArena({adapters,directory});
  const req=hearing(1),r=await finish(await arena.start(req)),file=join(directory,r.id+'.json');
  let saved=JSON.parse(await readFile(file));assert.equal(saved.verdicts.length,8);
  assert.equal(createArena({adapters,directory}).get(r.id).turns.length,13);
  saved.status='running';saved.turns.at(-1).status='running';await writeFile(file,JSON.stringify(saved));
  const recovered=createArena({adapters,directory});assert.equal(recovered.get(r.id).status,'interrupted');
  assert.equal((await recovered.start(req)).turns.at(-1).status,'interrupted');
});

test('runtime contracts route the selected model, sandbox options, credentials, stdin and usage',async t=>{
  const {createArenaAdapters}=await import('../chat/arena-adapters.mjs');
  const dir=await mkdtemp(join(tmpdir(),'debate-cli-fixtures-'));t.after(()=>rm(dir,{recursive:true,force:true}));
  const beforePath=process.env.PATH,oldKey=process.env.GEMINI_API_KEY,oldFetch=globalThis.fetch;
  t.after(()=>{process.env.PATH=beforePath;if(oldKey===undefined)delete process.env.GEMINI_API_KEY;else process.env.GEMINI_API_KEY=oldKey;globalThis.fetch=oldFetch;});
  process.env.PATH=dir+':'+beforePath;process.env.GEMINI_API_KEY='arena-fixture';
  const script=(name)=>`#!${process.execPath}
const fs=require('node:fs'),assert=require('node:assert/strict'),args=process.argv.slice(2);
assert.equal(process.env.GEMINI_API_KEY,undefined);
if(args[0]==='models'){console.log('demo');process.exit(0);}
if(args[0]==='auth'){assert.equal(args[1],'status');console.log(JSON.stringify({loggedIn:true}));process.exit(0);}
assert.equal(args[args.indexOf('--model')+1],'demo');const input=fs.readFileSync(0,'utf8');
if('${name}'==='claude'){
  assert.equal(input,'packet');
  assert.equal(args[args.indexOf('--tools')+1],'');assert.ok(args.includes('--strict-mcp-config'));
  assert.equal(process.env.GEMINI_API_KEY,undefined);console.log(JSON.stringify({result:'reply',usage:{input_tokens:8}}));
}else{
  assert.equal(JSON.parse(input).message.content,'packet');
  assert.equal(args[args.indexOf('--agent')+1],'arena-reader');
  assert.ok(fs.readFileSync('.agents/agents/arena-reader.md','utf8').includes('tools: []'));
  console.log(JSON.stringify({event:'result',result:{status:'SUCCESS',response:'reply',usage:{input_tokens:8,output_tokens:4}}}));
}`;
  for(const name of ['agy','claude'])await writeFile(join(dir,name),script(name),{mode:0o700});
  const signal=new AbortController().signal;
  globalThis.fetch=async(url,opts)=>{
    if(url.endsWith('/api/tags'))return {ok:true,json:async()=>({models:[{name:'demo'}]})};
    assert.equal(url,'http://127.0.0.1:11434/api/chat');assert.equal(opts.signal,signal);assert.equal(JSON.parse(opts.body).model,'demo');
    return {ok:true,json:async()=>({message:{content:'reply'},prompt_eval_count:8,eval_count:4})};
  };
  const adapters=createArenaAdapters({listModels:async()=>({models:[{id:'demo'}]}),makeWikiThread(model){
    assert.equal(model,'demo');return {run:async(prompt,opt)=>{assert.equal(opt.signal,signal);assert.equal(prompt,'packet');return {finalResponse:'reply',usage:{input_tokens:8}};}};
  }});
  const runtimes=await adapters.catalog();assert.equal(runtimes.length,4);assert.ok(runtimes.every(a=>a.available));
  for(const runtime of runtimes){
    const result=await adapters.turn({runtime:runtime.id,model:'demo'},'packet',signal);
    assert.equal(result.text,'reply');assert.equal(result.usage.input_tokens,8);
  }
});

test('host bridge accepts start and exposes the complete frozen hearing through its HTTP routes',async t=>{
  const {createService}=await import('../chat/service.mjs');
  const req=hearing(1);
  const server=createService({listModels:async()=>({models:[{id:'test-model'}]}),makeWikiThread:()=>({
    async run(prompt){const profile=prompt.includes('獨立評審。逐一')?{avatar:'judge'}:{avatar:'scout',name:'fixture'};
      return {finalResponse:response(profile,prompt).text,usage:{input_tokens:12}};}
  })});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>server.shutdown());
  const url='http://127.0.0.1:'+server.address().port+'/arena/';
  const started=await fetch(url+'start',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(req)});
  assert.equal(started.status,202);
  let r=await started.json();
  for(let i=0;i<40&&r.status==='running';i++){await delay(5);r=await (await fetch(url+'run?id='+req.id)).json();}
  assert.equal(r.status,'completed');assert.equal(r.verdicts.length,8);assert.equal(r.packet.sources[0].text,req.packet.sources[0].text);
  assert.equal((await (await fetch(url+'runs')).json()).runs[0].id,req.id);
});

test('agent-requested reads resolve exact packet nodes; checked citations, winner and observer share the same log',async()=>{
  const req=hearing(2);
  req.packet.context=[{layer:'L1',id:'wiki-order',statement:'Orders increased.',sources:['E1']}];
  let asked=false, captured=null;
  const arena=createArena({chooseFirst:()=>'pro',adapters:{catalog,turn(p,prompt){
    const c=JSON.parse(prompt.split('\n').at(-1));
    if(c.question){captured=c;return {text:'C2 responds to C1.'};}
    if(c.seat==='con-challenger'&&!asked){asked=true;return {text:JSON.stringify({lookup:['K1']})};}
    const out=response(p,prompt);
    if(c.task==='ballot'){
      const body=JSON.parse(out.text);
      body.reviews.forEach((review,i)=>{
        review.finding=i%2===0?'supported':'insufficient';
        review.citations=i%2===0?[citation]:[];
      });out.text=JSON.stringify(body);
    }
    return out;
  }}});
  const r=await finish(await arena.start(req));assert.equal(r.status,'completed');
  assert.equal(r.decision.winner,'pro');assert.equal(r.decision.weights.pro,2);
  assert.ok(r.events.some(e=>e.kind==='read'&&e.seat==='con-challenger'&&e.book==='wiki'&&e.ids.includes('K1')));
  assert.ok(r.events.some(e=>e.kind==='verify'&&e.book==='news'&&e.ids.includes('E1')));
  const before=structuredClone(r);
  assert.equal((await arena.observe({id:req.id,question:'Who replied?',history:[]})).answer,'C2 responds to C1.');
  assert.equal(captured.snapshot.turns.filter(t=>t.claim).length,8);assert.equal(captured.snapshot.events.length,r.events.length);
  assert.deepEqual(r,before);
});

test('Given mixed opening lookups, only eight distinct in-scope IDs reach the reader and the same speaker can finish',async()=>{
  const req=hearing(1),attempts=[];
  for(let i=2;i<=12;i++)req.packet.sources.push({id:'E'+i,text:'Filing '+i});
  req.packet.context=[{layer:'L1',statement:'Read the filing',sources:['E12']}];
  const arena=createArena({adapters:{catalog,turn(p,prompt){
    const c=JSON.parse(prompt.split('\n').at(-1));
    if(c.phase==='opening'&&c.seat==='pro-scout'){
      attempts.push(c);
      if(attempts.length===1)return {text:JSON.stringify({lookup:['K99',' k1 ','E1','E1','E2','E3','E4','E5','E6','E7','E8',{id:'E9'}]})};
    }
    return response(p,prompt);
  }}});
  const run=await finish(await arena.start(req)),turn=run.turns.find(t=>t.phase==='opening'&&t.seat==='pro-scout');
  assert.equal(run.status,'completed');assert.equal(attempts.length,2);
  assert.equal(turn.status,'done');assert.deepEqual(turn.claim.citations,[citation]);
  assert.deepEqual(turn.lookupAdjustment,{invalid:2,duplicate:1,overLimit:1,normalized:1,accepted:8});
  assert.deepEqual(turn.readIds,['K1','E1','E2','E3','E4','E5','E6','E7','E12']);
  assert.deepEqual(attempts[1].material.context.map(x=>x.key),['K1']);
  assert.ok(attempts[1].material.sources.some(x=>x.id==='E12'));
  assert.ok(!run.events.some(e=>e.ids?.includes('K99')));
  assert.ok(!JSON.stringify(turn).includes('K99'));
});

test('Given only out-of-range lookup IDs, continue once with verified material without creating read events',async()=>{
  let calls=0;
  const arena=createArena({adapters:{catalog,turn(p,prompt){
    const c=JSON.parse(prompt.split('\n').at(-1));
    if(c.seat==='pro-scout'&&c.task==='speech'&&++calls===1)return {text:'{"lookup":["K404","E999"]}'};
    return response(p,prompt);
  }}});
  const r=await finish(await arena.start(hearing(1))),turn=r.turns.find(t=>t.phase==='opening'&&t.seat==='pro-scout');
  assert.equal(calls,2);assert.equal(turn.status,'done');assert.equal(turn.lookupAdjustment.accepted,0);
  assert.equal(r.events.some(e=>e.kind==='read'&&e.phase==='opening'&&e.seat==='pro-scout'),false);
  assert.equal(r.status,'completed');
});

test('Out-of-scope research cannot invent evidence or pass on a false brief, and empty optional lookups cost no extra calls',async()=>{
  const req=hearing(1);let openings=0;
  assert.throws(()=>readPacket(req.packet,['E99']),/超出本庭/);
  assert.throws(()=>readPacket(req.packet,Array(9).fill('E1')),/超出本庭/);
  const arena=createArena({chooseFirst:()=>'pro',adapters:{catalog,turn(p,prompt){
    const c=JSON.parse(prompt.split('\n').at(-1));
    if(c.seat==='pro-scout'&&c.task==='research')return {text:'{"ids":["K999"],"note":"Imaginary evidence"}'};
    if(c.seat==='pro-scout'&&c.phase==='opening'){
      openings++;assert.deepEqual(c.material.sources,[]);
      assert.ok(!JSON.stringify(c.team_notes).includes('Imaginary evidence'));
      return {text:JSON.stringify({...JSON.parse(response(p,prompt).text),lookup:[],citations:[]})};
    }
    return response(p,prompt);
  }}});
  const r=await finish(await arena.start(req));
  const research=r.turns.find(t=>t.seat==='pro-scout'&&t.task==='research');
  assert.equal(research.status,'done');assert.equal(research.lookupAdjustment.invalid,1);
  assert.deepEqual(research.readIds,[]);assert.equal(openings,1);
  assert.equal(r.turns.find(t=>t.seat==='pro-scout'&&t.phase==='opening').status,'done');
});

test('a speaker cannot attach a made-up reply target or log imaginary source lookups',async()=>{
  const req=hearing(1),arena=createArena({chooseFirst:()=>'pro',adapters:{catalog,turn(p,prompt){
    const c=JSON.parse(prompt.split('\n').at(-1));
    if(c.seat==='con-scout'&&c.task==='speech')return {text:JSON.stringify({lookup:['K404']})};
    if(c.seat==='con-challenger'&&c.task==='speech'){
      const result=JSON.parse(response(p,prompt).text);result.responds_to='C404';return {text:JSON.stringify(result)};
    }
    return response(p,prompt);
  }}});
  const r=await finish(await arena.start(req));
  assert.equal(r.status,'partial');assert.ok(!r.events.some(e=>e.ids?.includes('K404')));
  assert.match(r.turns.find(t=>t.seat==='con-challenger'&&t.task==='speech').error,/對方命題/);
});

test('observer answers while team members are waiting, without taking a seat or advancing the hearing',async()=>{
  let unblock, notify;
  const started=new Promise(resolve=>notify=resolve),blocked=new Promise(resolve=>unblock=resolve);
  const arena=createArena({adapters:{catalog, async turn(p,prompt){
    const context=JSON.parse(prompt.split('\n').at(-1));
    if(context.question){
      assert.equal(context.snapshot.phase,'prepare');
      assert.ok(context.snapshot.turns.some(t=>t.status==='running'));
      return {text:'兩隊正在準備來源。'};
    }
    if(context.task==='research'){notify();await blocked;}
    return response(p,prompt);
  }}});
  const r=await arena.start(hearing(1));await started;
  const previous=r.turns.length, seq=r.events.length;
  const answer=await arena.observe({id:r.id,question:'現在在做什麼？'});
  assert.equal(answer.seq,seq);assert.equal(r.turns.length,previous);assert.equal(r.phase,'prepare');
  unblock();await finish(r);assert.equal(r.status,'completed');
});

test('Given one actor on each side, all duties run, then reviewers join in a separate idempotent stage',async()=>{
 const req=hearing(0);req.protocol=3;req.seats=Object.fromEntries(Object.entries(req.seats).filter(([id])=>['pro-challenger','con-lead'].includes(id)));
 const calls=[];const arena=createArena({chooseFirst:()=>'pro',adapters:{catalog,turn(p,prompt){calls.push({profile:p.name,...JSON.parse(prompt.split('\n').at(-1))});return response(p,prompt);}}});
 const run=await finish(await arena.start(req));assert.equal(run.status,'awaiting_review');assert.equal(run.phase,'awaiting_review');assert.equal(run.decision,undefined);
 assert.equal(run.turns.length,12);assert.deepEqual(new Set(run.turns.map(t=>t.seat)),new Set(['pro-challenger','con-lead']));
 for(const side of ['pro','con'])assert.deepEqual(run.turns.filter(t=>t.task==='speech'&&t.seat.startsWith(side)).map(t=>t.duty),duties);
 assert.ok(run.events.filter(e=>e.recipient).every(e=>run.seats[e.recipient]));assert.equal(calls.filter(c=>c.task==='ballot').length,0);
 const review={id:run.id,requestId:randomUUID(),seats:{'judge-2':{avatar:'judge',name:'Late reviewer',runtime:'codex',model:'test-model',weight:1}}};
 assert.equal(await arena.review(review),run);assert.equal(await arena.review(review),run);await finish(run);assert.equal(run.status,'completed');
 assert.equal(calls.filter(c=>c.task==='ballot').length,1);assert.equal(run.turns.at(-1).seat,'judge-2');assert.equal(await arena.review(review),run);
 await assert.rejects(arena.review({...review,requestId:randomUUID()}),/已封存/);arena.close();
});
test('Given a pending review after restart, invalid admission or cancellation cannot launch an extra model call',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'arena-review-')),req=hearing(0);req.protocol=3;
 const first=createArena({directory:dir,adapters:{catalog,turn:response}});const run=await finish(await first.start(req));first.close();
 let releaseCatalog,calls=0;const second=createArena({directory:dir,adapters:{catalog:()=>new Promise(r=>releaseCatalog=r),turn:()=>{calls++;throw Error('must not launch');}}});
 assert.equal(second.get(run.id).status,'awaiting_review');const request={id:run.id,requestId:randomUUID(),seats:{'judge-1':{avatar:'judge',name:'Judge',runtime:'codex',model:'test-model'}}};
 await assert.rejects(second.review({...request,seats:{'pro-scout':req.seats['pro-scout']}}),/只能配置評審/);
 const pending=second.review(request);second.cancel(run.id);releaseCatalog(await catalog());await assert.rejects(pending,/狀態已改變/);assert.equal(calls,0);assert.equal(second.get(run.id).status,'cancelled');await rm(dir,{recursive:true,force:true});
});

test('Given a failed review save, retrying the same request persists before making exactly one model call',async()=>{
 const directory=await mkdtemp(join(tmpdir(),'arena-save-')),req=hearing(0);req.protocol=3;let ballots=0;
 const arena=createArena({directory,adapters:{catalog,turn(p,prompt){if(JSON.parse(prompt.split('\n').at(-1)).task==='ballot')ballots++;return response(p,prompt);}}});
 const run=await finish(await arena.start(req)),before=JSON.stringify(run.seats),temporary=join(directory,run.id+'.json.tmp');
 const request={id:run.id,requestId:randomUUID(),seats:{'judge-1':{avatar:'judge',name:'Reviewer',runtime:'codex',model:'test-model'}}};
 await mkdir(temporary);await assert.rejects(arena.review(request));assert.equal(run.status,'awaiting_review');assert.equal(run.reviewRequest,undefined);assert.equal(JSON.stringify(run.seats),before);assert.equal(ballots,0);
 await rm(temporary,{recursive:true});await finish(await arena.review(request));await arena.review(request);assert.equal(ballots,1);assert.equal(run.status,'completed');await rm(directory,{recursive:true,force:true});
});
