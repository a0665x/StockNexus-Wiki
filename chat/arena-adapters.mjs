import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';
import { constants } from 'node:fs';
import { access, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { delimiter, join } from 'node:path';
import { tmpdir } from 'node:os';

const exec = promisify(execFile);
const ollama = 'http://127.0.0.1:11434';
async function executable(name) {
  for (const dir of (process.env.PATH || '').split(delimiter).filter(Boolean)) {
    const path = join(dir, name);
    try { await access(path, constants.X_OK); return path; } catch {}
  }
  return null;
}

function accountEnv(claude=false) {
  const keys=['PATH','LANG','USER','HOME','HTTPS_PROXY','HTTP_PROXY','NO_PROXY','SSL_CERT_FILE','XDG_CONFIG_HOME','XDG_DATA_HOME','XDG_RUNTIME_DIR','DBUS_SESSION_BUS_ADDRESS'];
  if(claude)keys.push('CLAUDE_CONFIG_DIR','CLAUDE_CODE_OAUTH_TOKEN');
  return Object.fromEntries(keys.filter(key=>process.env[key]).map(key=>[key,process.env[key]]));
}

async function googleAccess() {
  const path=await executable('agy');
  if(!path)return {available:false,connection:'未找到 Antigravity CLI。請在橋接主機安裝 agy。'};
  try {
    // List account models without starting an inference turn.
    const {stdout}=await exec(path,['models'],{env:accountEnv(),timeout:6500,maxBuffer:65536});
    if(stdout.trim())return {available:true,connection:'已取得 Google 帳號模型清單。'};
  }catch{}
  return {available:false,connection:'無法取得模型清單。請在橋接主機執行 agy 登入，再執行 agy models。'};
}

async function claudeAccess() {
  const path = await executable('claude');
  if (!path) return {available:false, connection:'請在橋接主機安裝 Claude Code'};
  try {
    const {stdout} = await exec(path, ['auth','status','--json'], {env:accountEnv(true), timeout:3500, maxBuffer:32768});
    const status=JSON.parse(stdout);
    if (status.loggedIn === true && status.authMethod!=='api_key') {
      return {available:true, connection:'主機 Claude Code 已登入 · 模型權限於呼叫時確認'};
    }
  } catch {}
  return {available:false, connection:'請在主機執行 claude auth login，再重新檢查連線'};
}

async function cliReply(profile, prompt, signal) {
  const claude = profile.runtime === 'claude';
  const name = claude ? 'Claude Code' : 'Google Antigravity CLI';
  const path = await executable(claude?'claude':'agy');
  if (!path) throw Error('找不到主機執行檔 '+name);
  const cwd = await mkdtemp(join(tmpdir(), 'stocknexus-arena-'));
  try {
    const env=accountEnv(claude);
    let args;
    if (claude) {
      env.CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC='1';
      args=['-p','--model',profile.model,'--output-format','json','--tools','','--strict-mcp-config',
        '--mcp-config','{"mcpServers":{}}','--setting-sources','','--disable-slash-commands','--no-session-persistence'];
    } else {
      const agents=join(cwd,'.agents','agents');
      await mkdir(agents,{recursive:true});
      await writeFile(join(agents,'arena-reader.md'),[
        '---','name: arena-reader','description: Read the supplied hearing packet.',
        'mainAgent: true','subagent: false','tools: []','commandExecutionPolicy: "off"','---',
        'Use only the supplied material and return the requested JSON.'
      ].join('\n'));
      args=['--agent','arena-reader','--mode','plan','--model',profile.model,'--sandbox','--disable-slash-commands',
        '--input-format','stream-json','--output-format','stream-json'];
    }
    const raw=await new Promise((resolve,reject)=>{
      const child=spawn(path,args,{cwd,env,signal,killSignal:'SIGKILL',stdio:['pipe','pipe','ignore']});
      let output='', size=0;
      child.stdout.setEncoding('utf8');
      child.stdout.on('data',chunk=>{
        size+=Buffer.byteLength(chunk);
        if(size>512000)child.kill('SIGKILL');else output+=chunk;
      });
      child.on('error',reject);
      child.stdin.on('error',()=>{});child.stdin.end(claude?prompt:JSON.stringify({event:'user',message:{content:prompt}})+'\n');
      child.on('close',code=>{
        if(code!==0)reject(Error(name+' 回合失敗（exit '+code+'），請檢查主機認證、模型與配額'));
        else resolve(output);
      });
    });
    const reply=claude?JSON.parse(raw):raw.trim().split('\n').map(line=>JSON.parse(line)).findLast(e=>e.event==='result')?.result;
    if(!reply||reply.is_error||reply.error||(!claude&&reply.status!=='SUCCESS'))throw Error(name+' 未完成回合，請檢查主機登入與配額');
    return {text:claude?reply.result:reply.response,usage:reply.usage||{}};
  } finally {await rm(cwd,{recursive:true,force:true});}
}

export function createArenaAdapters({makeWikiThread,listModels}){
  async function catalog(){
    const [codex,local,claude,gemini]=await Promise.allSettled([
      (async()=>{if(!makeWikiThread||!listModels)throw Error();return (await listModels()).models.map(m=>m.id);})(),
      (async()=>{const r=await fetch(ollama+'/api/tags',{signal:AbortSignal.timeout(2500),redirect:'error'});
        if(!r.ok)throw Error();const names=(await r.json()).models.map(m=>m.name);
        const supported=await Promise.all(names.map(async name=>{
          try{const show=await fetch(ollama+'/api/show',{method:'POST',redirect:'error',signal:AbortSignal.timeout(2500),headers:{'Content-Type':'application/json'},body:JSON.stringify({model:name})});
            if(show.ok){const info=await show.json();if(Array.isArray(info.capabilities)&&!info.capabilities.includes('completion'))return null;}
          }catch{} // Older Ollama versions may not expose capabilities.
          return name;
        }));return supported.filter(Boolean);})(),
      claudeAccess(),googleAccess()
    ]);
    return [
      {id:'codex',name:'Codex',available:codex.status==='fulfilled'&&codex.value.length>0,models:codex.value||[],
        connection:'主機 Codex 登入 · npx --no-install codex login'},
      {id:'ollama',name:'Ollama',available:local.status==='fulfilled'&&local.value.length>0,models:local.value||[],
        connection:'主機本地模型 · ollama serve，再以 ollama pull 下載模型'},
      {id:'claude',name:'Claude Code',models:[],manualModel:true,
        ...(claude.value||{available:false,connection:'請在主機檢查 claude auth status'})},
      {id:'gemini',name:'Google Antigravity CLI',models:[],manualModel:true,
        ...(gemini.value||{available:false,connection:'未找到 Antigravity CLI。請在橋接主機安裝 agy。'})}
    ];
  }
  async function turn(profile,prompt,signal){
    if(profile.runtime==='codex'){
      const result=await makeWikiThread(profile.model,'low').run(prompt,{signal});
      return {text:result.finalResponse,usage:result.usage||{}};
    }
    if(['claude','gemini'].includes(profile.runtime))return cliReply(profile,prompt,signal);
    if(profile.runtime!=='ollama')throw Error('未知執行環境');
    const r=await fetch(ollama+'/api/chat',{method:'POST',signal,redirect:'error',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({model:profile.model,stream:false,format:'json',options:{num_predict:6144},
        messages:[{role:'user',content:prompt}]})});
    if(!r.ok)throw Error('Ollama HTTP '+r.status);
    const result=await r.json();
    return {text:result.message.content,usage:{input_tokens:result.prompt_eval_count,output_tokens:result.eval_count}};
  }
  return {catalog,turn};
}
