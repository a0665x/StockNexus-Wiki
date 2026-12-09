const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
const flush=()=>new Promise(r=>setImmediate(r));
function fixture(t){
 const w=new JSDOM('',{runScripts:'outside-only'}).window;t.after(()=>w.close());
 let clock=0,serial=0,hidden=false,online=true;const timers=new Map();
 w.Date.now=()=>clock;Object.defineProperty(w.document,'hidden',{get:()=>hidden});Object.defineProperty(w.navigator,'onLine',{get:()=>online});
 w.setTimeout=(fn,ms)=>{timers.set(++serial,{fn,at:clock+ms});return serial;};w.clearTimeout=id=>timers.delete(id);
 w.eval(fs.readFileSync('dist/adaptive-poll.js','utf8'));
 async function advance(ms){await flush();const end=clock+ms;for(;;){const next=[...timers].filter(([,v])=>v.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;const[id,v]=next;clock=v.at;timers.delete(id);v.fn();await flush();}clock=end;await flush();}
 return {w,advance,now:()=>clock,create:o=>w.AtlasPolling.create(o),hide(value){hidden=value;w.document.dispatchEvent(new w.Event('visibilitychange'));},network(value){online=value;w.dispatchEvent(new w.Event(value?'online':'offline'));},input(){w.document.dispatchEvent(new w.Event('keydown',{bubbles:true}));}};
}
test('activity bands slow idle reads, wake once and pause hidden idle tabs',async t=>{
 const f=fixture(t),calls=[],p=f.create({poll:()=>calls.push(f.now())});p.start({immediate:true});await f.advance(300000);
 assert.deepEqual(calls,[0,15000,30000,45000,60000,120000,180000,240000,300000]);await f.advance(180000);assert.equal(calls.at(-1),480000);
 f.hide(true);const n=calls.length;await f.advance(600000);assert.equal(calls.length,n);
 f.hide(false);await f.advance(0);assert.equal(calls.length,n+1);for(let i=0;i<100;i++)f.input();await f.advance(14999);assert.equal(calls.length,n+1);await f.advance(1);assert.equal(calls.length,n+2);
});
test('real work stays fast while idle, uses 15 seconds hidden, stops on completion and wakes when started',async t=>{
 const f=fixture(t),calls=[];let active=true;const p=f.create({poll:()=>calls.push(f.now()),active:()=>active});p.start({immediate:true});await f.advance(10000);assert.equal(calls.length,6);
 f.hide(true);await f.advance(30000);assert.deepEqual(calls.slice(-2),[25000,40000]);active=false;await f.advance(15000);const n=calls.length;await f.advance(60000);assert.equal(calls.length,n);
 active=true;p.changed();await f.advance(15000);assert.equal(calls.length,n+1);f.hide(false);await f.advance(0);const resumed=calls.length;await f.advance(2000);assert.equal(calls.length,resumed+1);
});
test('failures back off, offline pauses, successful recovery restores work cadence',async t=>{
 const f=fixture(t),calls=[];let ok=false;const p=f.create({poll:()=>{calls.push(f.now());return ok;},active:()=>true});p.start({immediate:true});await f.advance(35000);assert.deepEqual(calls,[0,5000,15000,35000]);
 f.input();await f.advance(10000);assert.equal(calls.length,4,'input cannot defeat outage backoff');f.network(false);await f.advance(400000);assert.equal(calls.length,4);
 ok=true;f.network(true);await f.advance(0);assert.equal(calls.length,5);await f.advance(2000);assert.equal(calls.length,6);
});
test('slow requests cannot overlap and bursts of explicit refresh coalesce into one follow-up',async t=>{
 const f=fixture(t),calls=[];let release;const p=f.create({poll:()=>{calls.push(f.now());return new Promise(r=>{release=r;});},active:()=>true});p.start({immediate:true});await f.advance(30000);assert.equal(calls.length,1);
 for(let i=0;i<20;i++)p.refresh();release(true);await f.advance(0);assert.equal(calls.length,2);await f.advance(5000);release(true);await f.advance(0);await f.advance(9999);assert.equal(calls.length,2);await f.advance(1);assert.equal(calls.length,3,'latency increases the pause before another read');p.stop();release(true);await f.advance(600000);assert.equal(calls.length,3);
});
