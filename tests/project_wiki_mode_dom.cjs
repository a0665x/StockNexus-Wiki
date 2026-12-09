const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
const tick=()=>new Promise(r=>setImmediate(r));
test('P10 one Wiki surface restores Project mode without changing News or Arena defaults',async t=>{
 const w=new JSDOM('<nav id="workbenchModes"><button id="modeNetwork">News</button><button id="modeWiki">Wiki</button><button id="modeDocuments">Documents</button><button id="modeArena">Arena</button><button id="relationOpen">Settings</button></nav><section id="wikiPanel" hidden><header class="wiki-header">LLM Wiki</header><div class="wiki-layout"><aside id="wikiControls"></aside></div></section><section id="projectWorkbench"><aside id="projectLeft"></aside></section>',{url:'http://localhost/',runScripts:'outside-only'}).window;
 t.after(()=>w.close());const $=id=>w.document.getElementById(id),calls=[];let newsShows=0;
 w.ResizeObserver=class{observe(){}};w.AtlasI18n={language:()=> 'zh-Hant'};
 w.AtlasWiki={show(){newsShows++;$('wikiPanel').hidden=false;w.dispatchEvent(new w.Event('atlas-wiki-visibility'));},hide(){$('wikiPanel').hidden=true;w.dispatchEvent(new w.Event('atlas-wiki-visibility'));}};
 $('modeWiki').onclick=()=>w.AtlasWiki.show();w.AtlasProjects={show:async mode=>calls.push(mode),hide(){},settings(){}};
 w.fetch=async()=>({ok:true,json:async()=>({projects:[]})});w.eval(fs.readFileSync('dist/document-shell.js','utf8'));
 $('modeWiki').click();assert.equal(newsShows,1);assert.equal(w.document.querySelector('[name=newsWikiSource]:checked').value,'news');
 w.document.querySelector('[name=newsWikiSource][value=project]').click();await tick();
 assert.equal($('wikiPanel').hidden,false);assert.ok($('wikiPanel').contains($('projectWorkbench')));assert.equal(w.location.hash,'#wiki');assert.equal($('documentsPanel').hidden,true);assert.equal(w.document.querySelector('.wiki-layout').hidden,true);
 $('modeDocuments').click();await tick();assert.ok($('documentsPanel').contains($('projectWorkbench')));
 $('modeWiki').click();await tick();assert.equal(newsShows,1,'return to Wiki restores Project');assert.equal(calls.at(-1),'wiki');
 $('modeArena').click();assert.equal($('wikiPanel').hidden,true,'Project must relinquish control to Arena');
 $('modeWiki').click();await tick();w.document.querySelector('[name=projectWikiSource][value=news]').click();await tick();assert.equal(newsShows,2);assert.equal(w.document.querySelector('.wiki-layout').hidden,false);assert.ok(!$('wikiPanel').contains($('projectWorkbench')));
 assert.equal(w.document.querySelectorAll('#wikiPanel').length,1);assert.equal(w.document.querySelectorAll('iframe').length,0);
});
