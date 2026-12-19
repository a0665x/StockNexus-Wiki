const assert=require('node:assert/strict'),fs=require('node:fs');
const {JSDOM}=require('jsdom');
const source=fs.readFileSync('dist/wiki-view.js','utf8');
const snippet=source.slice(source.indexOf(' function evidenceChainDetails('),source.indexOf(' async function openViewpoint('));
for(const language of ['zh-Hant','en']){
 const {window:w}=new JSDOM('<main></main>',{runScripts:'outside-only'}),selected=[];
 Object.assign(w,{data:{nodes:[]},copy:n=>n,t:(zh,en)=>language==='en'?en:zh,openViewpoint:(n,follow)=>selected.push([n.id,follow]),
 el:(tag,text,cls)=>{const e=w.document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;}});
 w.eval(snippet);
 const box=w.document.querySelector('main');
 w.evidenceChainDetails(box,{evidence_chain:{status:'needs_review',debate_use:'historical_only',verified_quotes:2,total_quotes:2,applicable_period:'Q1',published_at:['2026-01-01'],available_at:'2026-01-02',support_reason:'Quoted reporting only',missing_evidence:['Audited result'],conditions:['Demand persists'],dependencies:['premise'],conflicts:['counter'],superseded_by:['new'],review_causes:['premise'],outdated_sources:['old']}});
 assert.match(box.textContent,language==='en'?/Evidence changed; review needed/:/證據已變動，待重評/);
 assert.match(box.textContent,language==='en'?/Quote fidelity does not establish source truth/:/核對引用不等於證實/);
 assert.ok(box.querySelector('details summary'));
 const legacy=w.document.createElement('section');
 w.evidenceChainDetails(legacy,{evidence_chain:{status:'current',debate_use:'conditional_argument',total_quotes:2,verified_quotes:2,sources:{articles:2,publishers:['Zacks'],unknown:0}}});
 assert.match(legacy.querySelector('.wiki-legacy-evidence').textContent,language==='en'?/predates/:/舊版未分開/);
 assert.match(legacy.querySelector('.wiki-citation-sources').textContent,language==='en'?/2 articles · 1 publishers? \(Zacks\)/:/2 篇報導 · 1 家媒體 \(Zacks\)/);
 assert.equal(legacy.querySelector('details').open,false);
 assert.ok(box.textContent.includes('Audited result'));
 box.querySelector('button').click();assert.deepEqual(selected,[['premise',true]]);
}
console.log('PASS: bilingual evidence chain, explicit scope/quote distinction, linked premises');
