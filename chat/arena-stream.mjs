/* Read-only transport. A disconnected viewer never owns/cancels model work. */
export function delta(before,after){
 if(!before||before.id!==after.id||after.events.length<before.events.length||after.turns.length<before.turns.length)return {type:'snapshot',run:after};
 const set={},unset=[],turns=[];
 for(const key of new Set([...Object.keys(before),...Object.keys(after)])){
  if(['packet','events','turns'].includes(key))continue;
  if(JSON.stringify(before[key])!==JSON.stringify(after[key])){if(key in after)set[key]=after[key];else unset.push(key);}
 }
 after.turns.forEach((turn,index)=>{if(JSON.stringify(turn)!==JSON.stringify(before.turns[index]))turns.push([index,turn]);});
 const events=after.events.slice(before.events.length);
 return Object.keys(set).length||unset.length||turns.length||events.length?{type:'patch',id:after.id,set,unset,turns,events}:null;
}
export function streamArena(req,res,arena,id){
 const initial=arena.get(id);let before=null,revision=0,closed=false;
 res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-store','X-Accel-Buffering':'no'});
 let unsubscribe=()=>{},heartbeat;
 const close=()=>{if(closed)return;closed=true;clearInterval(heartbeat);unsubscribe();};
 res.on('close',close);
 function send(run){
  if(closed)return;
  if(res.writableLength>1_000_000){res.destroy();close();return;}
  const message=delta(before,run);if(!message)return;
  before=structuredClone(run);res.write('data: '+JSON.stringify({...message,revision:revision++})+'\n\n');
  if(!['running','awaiting_review'].includes(run.status)&&!run.turns.some(t=>t.status==='running')){close();res.end();}
 }
 unsubscribe=arena.watch(id,send);
 heartbeat=setInterval(()=>{if(!closed)res.write(': heartbeat\n\n');},10000);
 send(initial);
}
