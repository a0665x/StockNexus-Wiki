import {spawn} from 'node:child_process';
export function hostFolders(data,body,root){
 return new Promise((resolve,reject)=>{
  const child=spawn('python3',['-m','news_atlas.project_host',data],{cwd:root,stdio:['pipe','pipe','pipe']});let output='',error='';
  const timer=setTimeout(()=>{child.kill();reject(Error('Folder synchronization timed out'));},120000);
  child.on('error',e=>{clearTimeout(timer);reject(e);});child.stdout.on('data',chunk=>{output+=chunk;if(output.length>8*1024*1024)child.kill();});child.stderr.on('data',chunk=>{error+=chunk;});
  child.on('exit',code=>{clearTimeout(timer);try{const result=JSON.parse(output);if(code||result.error)reject(Error(result.error||'Folder operation failed'));else resolve(result);}catch{reject(Error('Host folder service unavailable'));}});
  child.stdin.end(JSON.stringify(body));
 });
}
