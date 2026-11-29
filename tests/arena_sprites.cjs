/* BDD current cast viewer: same eight-direction plush assets as the court, real WebGL and HTTP. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),{spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
let server,browser;
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'arena-sprites-'));
 server=spawn('python3',['server.py'],{env:{...process.env,PORT:'0',PYTHONUNBUFFERED:'1',NEWS_ATLAS_DB:path.join(tmp,'news-atlas.sqlite3'),NEWS_ATLAS_CACHE_ONLY:'1'},stdio:['ignore','pipe','pipe']});
 const base=await new Promise((resolve,reject)=>{let out='';server.stdout.on('data',chunk=>{out+=chunk;const m=out.match(/http:\/\/127\.0\.0\.1:\d+/);if(m)resolve(m[0]);});server.on('exit',code=>reject(Error('server exit '+code)));setTimeout(()=>reject(Error('server timeout')),15000).unref();});
 browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 await require('./arena_characters.cjs')(browser,base);
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{await browser?.close();server?.kill('SIGTERM');});
