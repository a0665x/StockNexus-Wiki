const {test} = require('node:test');
const assert = require('node:assert/strict');
const price = require('../dist/price-lens.js');

const a = {id:'same-article',published_at:'2026-11-06T14:06:25Z'};
const evidence = (ticker,delta) => ({
  ticker, mix:.78, horizon:3, as_of:'2026-11-13',
  bars:['06','09','10','11'].map((day,i)=>({date:'2026-11-'+day,close:i?100*(1+delta):100})),
  observations:{[a.id]:{published_at:a.published_at,baseline_date:'2026-11-06',baseline_close:100,returns:{3:delta}}}
});
function open() {
  const inputs = {};
  global.AtlasUI={read:()=>({mix:.78}),write(){}};
  global.AtlasI18n={t:k=>k};
  const $ = id=>inputs[id]??={addEventListener(k,fn){this[k]=fn;}};
  const lens=price.init($,{articles:()=>[a],ticker:()=> 'NVDA',onChange(){}});
  return {lens,$};
}
test('Given an NVDA search draft, a frozen TSM snapshot keeps TSM prices and trading window', async t=>{
  const {lens,$}=open();
  let calls=0;
  t.mock.method(global,'fetch',async()=>({ok:true,json:()=>{calls++;return evidence('NVDA',-.1);}}));
  lens.restore(evidence('TSM',.10),'TSM');
  $('ticker').input?.();
  await new Promise(r=>setTimeout(r,740));
  assert.equal(calls,0,'editing the search draft must not reprice the loaded graph');
  assert.equal(lens.snapshot().ticker,'TSM');
  assert.ok(lens.scale(a,1)>1);
  assert.match(lens.describe(a),/TSM.*10\.00%.*2026-11-06.*2026-11-11/);
});
test('When a legacy snapshot contains NVDA evidence, it cannot change TSM returns, sizes or the saved topic',async t=>{
  const {lens}=open();
  const requests=[];
  t.mock.method(global,'fetch',async(url,options)=>{
    requests.push(JSON.parse(options.body).ticker);
    return {ok:true,json:()=>evidence('TSM',.1)};
  });
  lens.restore(evidence('NVDA',-.10),'TSM');
  assert.equal(lens.scale(a,1),1);
  assert.equal(lens.snapshot().observations[a.id],undefined);
  await lens.load();
  assert.deepEqual(requests,['TSM']);
  assert.equal(lens.snapshot().observations[a.id].returns[3],.10);
});
test('A delayed response from the previous graph and a mismatched provider response cannot become evidence', async t=>{
  let release;
  const {lens}=open();
  t.mock.method(global,'fetch',()=>new Promise(r=>{release=r;}));
  lens.restore(null,'NVDA');
  const old=lens.load();
  lens.restore(evidence('TSM',.1),'TSM');
  release({ok:true,json:()=>evidence('NVDA',-.1)});
  await old;
  assert.equal(lens.snapshot().ticker,'TSM');
  const broken=lens.load();
  release({ok:true,json:()=>evidence('NVDA',-.1)});
  await broken;
  assert.equal(lens.state().ticker,'TSM');
  assert.equal(lens.state().complete,0);
  assert.ok(lens.state().error);
});
test('Selected reports with unknown session or a stale timestamp never inherit calendar returns',()=>{
  const {lens}=open();
  lens.restore(evidence('TSM',.10),'TSM');
  for(const row of [{...a,source:{published_precision:'date'}},{...a,published_at:'2026-11-06T16:15:00Z'}]){
    lens.select(row);
    assert.equal(lens.components('2026-11-06',1).delta,null);
    assert.equal(lens.components('2026-11-06',1).priceShare,0);
    assert.equal(lens.scale(row,1),1);
  }
  lens.select(a);
  assert.equal(lens.components('2026-11-06',1).delta,.10);
});
