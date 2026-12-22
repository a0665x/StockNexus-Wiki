/* Only the external model boundary is synthetic. Actual Arena protocol, persistence and SSE. */
import {createServer} from 'node:http';
import {mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import {createArena} from '../chat/arena.mjs';
import {streamArena} from '../chat/arena-stream.mjs';
const directory=process.argv[2];if(!directory)throw Error('Provide an isolated fixture directory');
mkdirSync(directory,{recursive:true});
const catalog=async()=>[
 {id:'codex',name:'Codex fixture',available:true,models:['fixture-small','fixture-large'],connection:'Isolated deterministic adapter'},
 {id:'ollama',name:'Ollama fixture',available:true,models:['fixture-local-small','fixture-local-large'],connection:'Isolated deterministic adapter'},
 {id:'claude',name:'Claude Code fixture',available:false,models:[],manualModel:true,connection:'Not configured'}
];
const arena=createArena({directory:join(directory,'arena'),chooseFirst:()=>'pro',adapters:{catalog,async turn(profile,prompt,signal){
 const context=JSON.parse(prompt.split('\n').at(-1));
 await delay(context.topic?.includes('[SLOW]')?2500:350,undefined,{signal});
 if(context.question)return {text:'BDD fixture：此回覆僅描述已記錄的測試庭次。'};
 if(context.topic?.includes('[FAIL]'))throw Error('BDD fixture model unavailable');
 let value;
 if(context.task==='research')value={ids:context.index.map(n=>n.id).slice(0,4),note:'BDD fixture：核對原始資料。'};
 else if(context.task==='brief')value={note:'BDD fixture：整理時間與反證。'};
 else if(context.task==='ballot')value={reviews:context.prior_claims.map(c=>({claim:c.id,finding:'insufficient',citations:[],reason:'BDD fixture：單一觀察不構成充分結論。',scores:{credibility:2,logic:3,rebuttal:2,completeness:2}}))};
 else {const source=context.material.sources[0];value={statement:'BDD fixture '+context.seat+' 的公開觀點',reason:'BDD fixture：僅依本庭材料。',responds_to:context.reply_target,citations:source?[{id:source.id,quote:source.text.slice(0,40)}]:[]};}
 return {text:JSON.stringify(value),usage:{input_tokens:0,output_tokens:0}};
}}});
const server=createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://fixture'),action=url.pathname.split('/').at(-1);let body={};
  if(req.method==='POST'){let data='';for await(const chunk of req)data+=chunk;body=JSON.parse(data);}
  if(action==='events'){streamArena(req,res,arena,url.searchParams.get('id'));return;}
  const result=action==='catalog'?{adapters:await catalog()}:action==='runs'?{runs:arena.list()}:action==='run'?arena.get(url.searchParams.get('id')):action==='start'?await arena.start(body):action==='review'?await arena.review(body):action==='cancel'?arena.cancel(body.id):action==='observe'?await arena.observe(body):null;
  if(result===null){res.writeHead(404);res.end('{}');return;}
  res.writeHead(['start','review'].includes(action)?202:200,{'Content-Type':'application/json'});res.end(JSON.stringify(result));
 }catch(e){res.writeHead(e.status||500,{'Content-Type':'application/json'});res.end(JSON.stringify({error:e.message}));}
});
server.listen(join(directory,'chat.sock'),()=>console.log('FIXTURE_BRIDGE_READY'));
process.on('SIGTERM',()=>{arena.close();server.closeAllConnections();server.close(()=>process.exit(0));setTimeout(()=>process.exit(0),500).unref();});
