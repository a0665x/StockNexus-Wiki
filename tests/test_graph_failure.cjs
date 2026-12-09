// Exercise real app initialization + rebuild after a failed 3D constructor.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
class Element {
  constructor(){this.value='';this.children=[];this.handlers={};this.style={};this.classList={add(){},remove(){},toggle(){}};}
  set textContent(v){this.children=[];this.text=String(v)} get textContent(){return (this.text||'')+this.children.map(c=>c.textContent||'').join('')}
  setCustomValidity(){} reportValidity(){}
  closest(){return null}
  setAttribute(k,v){this[k]=v} append(...e){this.children.push(...e)} replaceChildren(...e){this.text='';this.children=e}
  addEventListener(k,fn){this.handlers[k]=fn} getBoundingClientRect(){return {width:900,height:600,left:0,top:0}} click(){}
}
const elements=new Map(),get=id=>{if(!elements.has(id))elements.set(id,new Element());return elements.get(id)};
const logs=[];
const context={ResizeObserver:class{observe(){}},document:{documentElement:{},getElementById:get,createElement:()=>new Element(),createElementNS:()=>new Element(),querySelectorAll:()=>[],body:new Element()},ForceGraph3D(){throw Error('Error creating WebGL context.');},console:{...console,error:(...args)=>logs.push(args.join(' '))},Date,URL,Blob,TextDecoder,TextEncoder,Uint8Array,AbortController,setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},fetch:async()=>({ok:true,json:async()=>({db:{articles:1},channels:[],snapshots:[]})})};
context.addEventListener=()=>{};context.document.addEventListener=()=>{};context.AtlasWorkspace={ready:new Promise(()=>{}),save(){}};
// These VMs render without a browser layout engine.
Element.prototype.ownerDocument=context.document;
Element.prototype.getClientRects=()=>[];
Element.prototype.querySelector=()=>new Element();
context.document.querySelector=()=>new Element();
vm.createContext(context);
for(const file of ['i18n','explorer-ui','graph-view','timeline','glow','date-range','interaction','time-lens','app'])vm.runInContext(fs.readFileSync('dist/'+file+'.js','utf8'),context);
vm.runInContext(`rebuild({articles:[{id:'one',title:'Test article',source:{provider:'google'},published_at:'2026-10-28',summary:'',symbols:[]}],relations:[]})`,context);
(async()=>{
  const read=code=>vm.runInContext(code,context);
  function stays3D(label){
    assert.equal(read('viewMode'),'network',label+': keep selected 3D view');
    assert.equal(get('timeline').hidden,true,label+': no timeline table');
    assert.equal(get('timelineControls').hidden,true,label+': no timeline controls');
    assert.equal(get('graph').hidden,false,label+': retain graph workspace');
    assert.equal(get('modeNetwork').disabled,false,label+': retry remains available');
    assert.equal(read('articles.length'),1,label+': news retained');
    assert.equal(get('empty').hidden,false,label+': show rendering failure rather than an empty dataset');
    assert.match(get('empty').textContent,/WebGL/);
  }
  stays3D('WebGL constructor fails');
  assert.match(get('activityText').textContent,/Error creating WebGL context/);
  assert(logs.some(s=>s.includes('[GraphNews 3D]')&&s.includes('Error creating WebGL context')));
  read('showArticle(articles[0]);AtlasI18n.setLanguage("en");rebuild()');
  stays3D('news selection and language change');
  assert.doesNotMatch(get('empty').textContent,/switch to Timeline|已切換時間軸/);
  // Exercise the actual asynchronous retry path, including repeated failure.
  context.setTimeout=(fn,ms)=>ms===30?setTimeout(fn,0):0;
  await read('retryGraph()');
  stays3D('failed retry');
  assert.equal(read('selected'),'one','retry preserves the selected article');
  assert.equal(read('focusRoot()'),'one','retry preserves the selected tree');
  const saved=JSON.parse(read('JSON.stringify(savedPayload())'));
  saved.view.mode='timeline';saved.id='legacy';saved.name='Legacy snapshot';
  const original=JSON.stringify(saved);
  context.fetch=async()=>({ok:true,json:async()=>saved});
  await read('restoreSnapshot("legacy")');
  stays3D('restore legacy timeline snapshot');
  assert.equal(JSON.stringify(saved),original,'opening an old snapshot does not rewrite it');
  assert.equal(read('savedPayload().view.mode'),'network','newly saved view uses 3D');
  const state=read('AtlasRuntime.state()');
  for(const id of ['modeTimeline','timelineZoom','timelineCutoff','timelineZoomIn','timelineZoomOut','channelFilter']){
    assert(!state.controls.some(c=>c.id===id),'retired timeline controls are not exposed to Agent: '+id);
  }
  await assert.rejects(read('AtlasRuntime.act({kind:"click",id:"modeTimeline",revision:AtlasRuntime.state().revision})'),/未開放/);
  let graphData={nodes:[],links:[]},pauses=0,resumes=0;
  const recovered=new Proxy(function(){},{get(t,key){
    if(key==='graphData')return value=>{if(value){graphData=value;return recovered;}return graphData;};
    if(key==='d3Force')return ()=>({strength(){return this},distance(){return this}});
    if(key==='pauseAnimation')return ()=>{pauses++;return recovered;};
    if(key==='resumeAnimation')return ()=>{resumes++;return recovered;};
    return ()=>recovered;
  },apply(){return recovered;}});
  context.document.body.classList.contains=()=>false;
  get('wikiPanel').hidden=true;
  context.ForceGraph3D=()=>()=>recovered;
  await read('retryGraph()');
  assert.equal(read('graphFailure'),null);
  assert.equal(get('empty').hidden,true);
  assert.equal(get('timelineControls').hidden,true);
  assert.equal(graphData.nodes[0].id,'one');
  assert.equal(read('selected'),'one');
  let prevented=false;
  get('graph').handlers.webglcontextlost({preventDefault(){prevented=true},statusMessage:'Lost context fixture'});
  assert(prevented);assert(pauses>0);
  stays3D('context lost after a working graph');
  assert.equal(read('selected'),'one');assert.equal(read('focusRoot()'),'one');
  const beforeRestore=resumes;
  get('graph').handlers.webglcontextrestored();
  assert.equal(read('graphFailure'),null);assert.equal(get('empty').hidden,true);
  assert(resumes>beforeRestore,'restored visible context resumes its paused animation');
  assert.equal(get('timeline').hidden,true);
  get('graph').handlers.webglcontextlost({preventDefault(){},statusMessage:'Hidden News fixture'});
  get('wikiPanel').hidden=false;
  const hiddenResumes=resumes;
  get('graph').handlers.webglcontextrestored();
  assert.equal(resumes,hiddenResumes,'restoration does not resume a News graph hidden behind Wiki');
  get('wikiPanel').hidden=true;read('resumeNews()');
  assert(resumes>hiddenResumes,'returning to News resumes the recovered graph');
  const beforeFit={pauses,resumes,nodes:graphData.nodes};get('fit').onclick();
  assert(pauses>beforeFit.pauses&&resumes>beforeFit.resumes,'Reset view must restart a stalled animation request before fitting the camera');
  assert.equal(graphData.nodes,beforeFit.nodes,'Reset view does not replace news data');assert.equal(read('focusRoot()'),'one');
  console.log('PASS startup failure, failed retry, selection/language, legacy snapshot and Agent keep the 3D workspace without a timeline');
  console.log('PASS successful retry and context loss/restoration preserve the selected tree and resume 3D');
})().catch(e=>{console.error(e);process.exitCode=1});
