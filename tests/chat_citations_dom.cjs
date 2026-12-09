const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {JSDOM}=require('jsdom');
test('Agent PDF citations open same-origin originals while unsafe links stay text',async t=>{
 const dom=new JSDOM('<article id="detail"></article>',{url:'http://localhost:8765/?project=A#documents',runScripts:'outside-only'});
 t.after(()=>dom.window.close());const w=dom.window;w.TextDecoder=TextDecoder;
 w.AtlasI18n={t:x=>x,format:(x,v)=>x.replace(/\{(\w+)\}/g,(_,k)=>v[k]),language:()=> 'zh-Hant'};
 w.AtlasRuntime={state:()=>({revision:1,project:'A',surface:'project',layer:'documents',scope_kind:'galaxy',scope_label:'report.pdf',counts:{scope:3}}),data:()=>({})};
 const original='/api/projects/original?project=A&hash=abc&name=report.pdf#page=7';
 const answer='[原 PDF，第 7 頁]('+original+')\n[News](https://example.com/story)\n[Unsafe](javascript:alert%281%29)\n[Remote](//evil.test/path)\n[Backslash](/\\evil.test/path)\n<img src=x onerror="window.injected=true">';
 w.fetch=async url=>{
  if(url.endsWith('/turn'))return new Response([{type:'message',text:answer},{type:'done'}].map(x=>JSON.stringify(x)+'\n').join(''));
  const data=url.endsWith('/session')?{token:'fixture'}:url.endsWith('/models')?{models:[]}:url.endsWith('/history')?{conversations:[]}:{commands:[]};
  return {ok:true,json:async()=>data};
 };
 w.eval(fs.readFileSync('dist/chat-panel.js','utf8'));w.document.getElementById('chatTab').click();
 const input=w.document.querySelector('textarea');input.value='Discuss selected tree';input.dispatchEvent(new w.Event('input'));
 w.document.querySelector('form').requestSubmit();
 for(let i=0;i<200&&!w.document.querySelector('.chat-message.assistant');i++)await new Promise(r=>setTimeout(r,10));
 const reply=w.document.querySelector('.chat-message.assistant');assert.ok(reply);
 assert.deepEqual([...reply.querySelectorAll('a')].map(a=>a.href),['http://localhost:8765'+original,'https://example.com/story']);
 assert.ok([...reply.querySelectorAll('a')].every(a=>a.target==='_blank'&&a.rel.includes('noopener')));
 assert.equal(reply.querySelector('img,script'),null);assert.equal(w.injected,undefined);
 assert.match(reply.textContent,/javascript:alert/);
});
