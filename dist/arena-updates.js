/* Incremental event stream with coalesced presentation and an explicit polling fallback. */
(function(root){
 'use strict';
 const pending=run=>['running','awaiting_review'].includes(run.status)||run.turns.some(t=>t.status==='running');
 function apply(run,message){
  if(message.type==='snapshot')return message.run;
  if(!run||message.id!==run.id)throw Error('Wrong hearing update');
  const next={...run,...message.set,turns:run.turns.slice(),events:run.events.slice()};
  for(const key of message.unset||[])delete next[key];
  for(const [index,turn] of message.turns||[])next.turns[index]=turn;
  for(const event of message.events||[])if(event.seq>(next.events.at(-1)?.seq||0))next.events.push(event);
  return next;
 }
 function watch(id,onRun,onError){
  if(!root.EventSource)return null;
  const source=new root.EventSource('/api/arena/events?id='+encodeURIComponent(id));let run=null,revision=-1,frame=0,closed=false;
  function close(){closed=true;source.close();root.cancelAnimationFrame(frame);frame=0;}
  function fail(){if(closed)return;close();onError();}
  source.onmessage=event=>{if(closed)return;try{
   const message=JSON.parse(event.data);if(message.revision!==revision+1)throw Error('Stream gap');
   const next=apply(run,message);if(next.id!==id)throw Error('Wrong hearing');run=next;revision=message.revision;
   if(!frame)frame=root.requestAnimationFrame(()=>{frame=0;if(closed)return;onRun(run);if(!pending(run))close();});
  }catch{fail();}};
  source.onerror=()=>{if(run&&!pending(run))return;fail();};
  return {close};
 }
 const signatures=new WeakMap();
 function reconcile(container,fragment){
  const old=new Map([...container.children].map((node,i)=>[node.dataset.key||'row:'+i,node]));let cursor=container.firstChild;
  for(const [i,next] of [...fragment.children].entries()){
   // Compare pre-localization markup, excluding the reader's disclosure state.
   const template=next.cloneNode(true);template.removeAttribute('open');for(const detail of template.querySelectorAll('details[open]'))detail.removeAttribute('open');
   const signature=template.outerHTML,prior=old.get(next.dataset.key||'row:'+i),node=prior&&signatures.get(prior)===signature?prior:next;
   signatures.set(node,signature);
   if(node===cursor)cursor=cursor.nextSibling;else container.insertBefore(node,cursor);
  }
  while(cursor){const next=cursor.nextSibling;cursor.remove();cursor=next;}
 }
 const api={apply,watch,reconcile,pending};if(typeof module==='object')module.exports=api;else root.ArenaUpdates=api;
})(globalThis);
