const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const AtlasView=require('../dist/graph-view.js');
const code=fs.readFileSync('dist/app.js','utf8');
const rows=Array.from({length:2601},(_,i)=>({id:String(i),published_at:'2026-01-01',source:{provider:'google'},title:'News '+i}));
const calls=[];
const context={AtlasView,viewRelationJob:{schedule:s=>calls.push(s),seed(){}},restoringRelations:false,
 basePayload:{relation_scope:'view',source_graphs:{google:{articles:rows,relations:[]}}},
 currentView:{articles:rows,relations:[]},viewMode:'network',timelineRelationAnchor:null,viewPriority:()=>['2600'],
 readingRenderBudget:()=>100,viewRequestedSettings:null,AtlasRelations:{defaults:{}},isSeparate:()=>false,
 viewRevision:1,exportMeta:{ticker:'NVDA'},restoredRelationViews:[],restoredRelationSeed:null};
vm.createContext(context);
vm.runInContext(code.slice(code.indexOf('function scheduleViewRelations()'),code.indexOf('function updateViewCounters()')),context);
vm.runInContext('scheduleViewRelations()',context);
assert.equal(calls[0].groups.google.articles.length,2601,'global relation scope must retain news outside the GPU budget');
assert.equal(calls[0].ids.length,2601);
const firstKey=calls[0].key;
context.readingRenderBudget=()=>1200;
vm.runInContext('scheduleViewRelations()',context);
assert.equal(calls[1].key,firstKey,'GPU changes must not restart global computation');
assert.ok(calls[0].previewGroups.google.articles.some(a=>a.id==='2600'),'preview prioritizes the selected article');
assert.ok(calls[0].previewGroups.google.articles.length<=160,'early results have a separate small budget');
console.log('PASS: global scope independent of GPU, selected-first bounded preview');
