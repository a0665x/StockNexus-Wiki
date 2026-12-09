/* Read-only UI checks follow activity, visibility and work, never wall-clock business hours. */
(function(root){
 'use strict';
 const clients=new Set();let lastActivity=Date.now();
 const online=()=>root.navigator.onLine!==false;
 function wake(){lastActivity=Date.now();for(const client of clients)client.wake();}
 for(const type of ['pointerdown','keydown','wheel','touchstart'])document.addEventListener(type,wake,{passive:true,capture:true});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)lastActivity=Date.now();for(const client of clients)client.visibility();});
 root.addEventListener('online',()=>{lastActivity=Date.now();for(const client of clients)client.visibility();});
 root.addEventListener('offline',()=>{for(const client of clients)client.visibility();});
 function create({poll,enabled=()=>true,active=()=>false,foreground=()=>true,activeInterval=2000}){
  let started=false,timer=null,due=Infinity,flight=null,again=false,lastEnd=null,failures=0,duration=0;
  function interval(){
   if(!started||!enabled()||!online())return Infinity;
   const working=active(),visible=!document.hidden&&foreground(),idle=Date.now()-lastActivity;
   if(!visible&&!working)return Infinity;
   const base=working?(visible?activeInterval:15000):idle<60000?15000:idle<300000?60000:180000;
   return Math.max(base,Math.min(180000,duration*2),failures?Math.min(180000,5000*2**(failures-1)):0);
  }
  function clear(){clearTimeout(timer);timer=null;due=Infinity;}
  function schedule(delay=interval(),earlierOnly=false){
   if(!started||flight)return;
   const next=Date.now()+delay;if(earlierOnly&&next>=due)return;
   clear();if(!Number.isFinite(delay))return;
   due=next;timer=setTimeout(()=>{timer=null;due=Infinity;run();},Math.max(0,delay));
  }
  function run(){
   if(flight)return flight;
   if(!started||!enabled()||!online())return Promise.resolve();
   clear();const begin=Date.now();
   // Catch asynchronous failures here only after the caller has kept its error state visible.
   flight=Promise.resolve().then(poll).then(ok=>{failures=ok===false?failures+1:0;},()=>{failures++;}).finally(()=>{
    duration=Date.now()-begin;lastEnd=Date.now();flight=null;
    const repeat=again;again=false;schedule(repeat&&Number.isFinite(interval())?0:interval());
   });return flight;
  }
  const client={
   start({immediate=false}={}){started=true;clients.add(client);if(immediate&&Number.isFinite(interval()))return run();schedule();},
   stop(){started=false;again=false;clients.delete(client);clear();},
   refresh(){if(flight){again=true;return flight;}return run();},
   changed(){schedule(interval(),true);},
   wake(){if(!Number.isFinite(interval())){schedule();return;}if(failures){schedule(interval(),true);return;}
    // A burst of input coalesces; ordinary typing never triggers one fetch per keystroke.
    const age=lastEnd===null?Infinity:Date.now()-lastEnd;schedule(Math.max(0,Math.min(interval(),15000)-age),true);},
   visibility(){if(!online()||!Number.isFinite(interval())){clear();return;}if(!document.hidden){if(flight)return;schedule(0);}else schedule();}
  };return client;
 }
 root.AtlasPolling={create};
})(globalThis);
