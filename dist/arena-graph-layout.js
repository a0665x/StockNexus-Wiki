/* Bounded, version-scoped position cache. Closing the last view cancels unfinished work. */
(function(root){
 'use strict';
 async function yieldLayout(){
  if(root.scheduler?.yield)await root.scheduler.yield();
  // Scheduler continuations are boosted; also let ordinary tasks and paints run.
  await new Promise(r=>setTimeout(r,0));
 }
 function create({motion=root.ArenaMotion,worker=()=>new Worker('/arena-layout-worker.js'),yieldTask=yieldLayout}={}){
  const cache=new Map(),stats={jobs:0,hits:0,cancelled:0,workerJobs:0,fallbackJobs:0};
  function acquire(data,scope){
   const nodes=data.nodes.map(n=>({id:n.id})),links=data.links;
   const key=JSON.stringify([scope,nodes.map(n=>n.id),links]);let item=cache.get(key);
   if(item){stats.hits++;cache.delete(key);cache.set(key,item);}
   else{
    stats.jobs++;item={refs:0,done:false,cancelled:false,worker:null};cache.set(key,item);
    let resolve;item.promise=new Promise(r=>{resolve=r;});
    const finish=positions=>{if(item.cancelled)return;item.done=true;item.worker?.terminate();item.worker=null;item.positions=positions;resolve(positions);trim();};
    item.cancel=()=>{item.cancelled=true;stats.cancelled++;item.worker?.terminate();resolve(null);cache.delete(key);};
    let falling=false;
    async function fallback(){
     if(falling||item.cancelled)return;falling=true;stats.fallbackJobs++;item.worker?.terminate();item.worker=null;
     await yieldTask();let positions=motion.initialLayout(nodes);
     for(const next of motion.layoutSteps(nodes,links)){if(item.cancelled)return;positions=next;await yieldTask();}
     finish(positions);
    }
    try{item.worker=worker();stats.workerJobs++;item.worker.onmessage=({data:reply})=>{if(reply.error)fallback();else finish(new Map(reply.positions));};item.worker.onerror=fallback;item.worker.postMessage({nodes,links});}
    catch{fallback();}
   }
   item.refs++;let released=false;
   return {positions:item.positions||motion.initialLayout(nodes),ready:item.promise,release(){if(released)return;released=true;item.refs--;if(!item.refs&&!item.done)item.cancel();else trim();}};
  }
  function trim(){for(const [key,item] of cache){if(cache.size<=8)break;if(item.done&&!item.refs)cache.delete(key);}}
  return {acquire,stats,clear(){for(const item of [...cache.values()])if(!item.done)item.cancel();cache.clear();}};
 }
 if(typeof module==='object')module.exports={create};else root.ArenaGraphLayout=create();
})(globalThis);
