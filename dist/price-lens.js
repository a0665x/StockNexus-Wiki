/* Price evidence is an optional display lens; never changes graph edges or physics. */
(function(root){
 const horizons=[1,3,5,7],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function settings(value={}){return {mix:typeof value.mix==='number'&&Number.isFinite(value.mix)?clamp(value.mix,0,1):0,horizon:horizons.includes(value.horizon)?value.horizon:3};}
 function priceScale(value,reference=.05){return typeof value==='number'&&Number.isFinite(value)?2**(2*clamp(reference>0?value/reference:0,-1,1)):null;}
 function parts(time,value,mix,reference){const price=priceScale(value,reference),w=clamp(mix,0,1),a=price===null?time:(1-w)*time,b=price===null?0:w*price;return {time:a,price:b,total:a+b,priceShare:b/(a+b),delta:value,normalized:price===null?null:clamp(reference>0?value/reference:0,-1,1),reference};}
 function blend(time,value,mix,reference){return parts(time,value,mix,reference).total;}
 const scales=new WeakMap();
 function reference(data,horizon){if(!data)return 0;let cache=scales.get(data);if(!cache){cache={};scales.set(data,cache);}if(horizon in cache)return cache[horizon];const values=[],bars=data.bars||[];
  for(let i=0;i+horizon<bars.length;i++){let sum=0;for(let j=1;j<=horizon;j++)sum+=bars[i+j].close/bars[i].close-1;values.push(Math.abs(sum/horizon));}
  // Old snapshots may only have article observations: deduplicate their baseline sessions.
  if(!values.length){const seen=new Set();for(const row of Object.values(data.observations||{})){const v=row.returns?.[horizon],key=row.baseline_date||row.published_at;if(!seen.has(key)&&typeof v==='number'&&Number.isFinite(v)){seen.add(key);values.push(Math.abs(v));}}}
  values.sort((a,b)=>a-b);return cache[horizon]=values.length?values[Math.ceil(values.length*.95)-1]:0;
 }
 function init($,{articles,ticker,onChange,isTaiwan=()=>false,focus=()=>({}),onDate=()=>{}}){
  let cfg=settings(root.AtlasUI.read('priceFocus',{})),data=null,loading=false,error='',epoch=0,abort=null,selected=null,chart=null,autoTimer=null,attempted='',symbol=ticker(),frozen=false,viewport=null;
  const t=x=>root.AtlasI18n.t(x),chosen=()=>symbol;
  const label=(zh,en)=>root.AtlasI18n.language?.()==='en'?en:zh;
  // Bind evidence to the loaded collection, never to the form for the next search.
  function bind(next,value=null,fromSnapshot=false){
   clearTimeout(autoTimer);abort?.abort();epoch++;selected=viewport=null;
   attempted=error='';loading=false;symbol=String(next||'').trim().toUpperCase();
   frozen=fromSnapshot;
   data=!isTaiwan()&&symbol&&value?.ticker===symbol&&value.observations?value:null;
   if(value?.ticker&&value.ticker!==symbol)error=label('已略過其他股票的行情','Ignored prices from another stock');
  }
  function describe(a){
   if(isTaiwan()||!cfg.mix)return '';
   const row=data?.observations?.[a.id],value=metric(a),bars=data?.bars||[];
   const i=row?.baseline_date?bars.findIndex(b=>b.date===row.baseline_date):-1;
   const end=i>=0?bars[i+cfg.horizon]?.date:null;
   const parts=[chosen()||t('未指定股票'),cfg.horizon+' '+t('交易日平均報酬')];
   if(a.source?.published_precision==='date')parts.push(label('僅有日期，無法判定開盤前後','Date only. Session unknown.'));
   else if(value===null)parts.push(loading?t('讀取股價中…'):error||t('資料不足；僅時間大小'));
   else{
    parts.push((value>=0?'+':'')+(value*100).toFixed(2)+'%');
    if(row.baseline_date)parts.push(label('基準收盤 ','Base close ')+row.baseline_date+' → '+(end||label('末日未知','end unknown'))+' ET');
    parts.push(t('股價權重')+' '+Math.round(cfg.mix*100)+'%');
   }
   if(data?.as_of)parts.push((frozen?label('快照行情截至 ','Snapshot through '):label('行情截至 ','Prices through '))+data.as_of);
   return parts.join(' · ');
  }
  function observation(article){
   if(article.source?.published_precision==='date')return null;
   const row=data?.observations?.[article.id];
   return row&&row.published_at===article.published_at?row:null;
  }
  const metric=a=>observation(a)?.returns?.[cfg.horizon]??null;
  function selectionOn(date){
   if(!selected||selected.published_at?.slice(0,10)!==date)return null;
   // A selected report without a known session cannot borrow a calendar-day baseline.
   return {dateOnly:selected.source?.published_precision==='date',baseline_date:observation(selected)?.baseline_date,delta:metric(selected)};
  }
  function paint(){
   $('priceMix').value=Math.round(cfg.mix*100);$('priceHorizon').value=horizons.indexOf(cfg.horizon);
   $('priceMixValue').textContent=t('時間')+' '+Math.round((1-cfg.mix)*100)+'% · '+t('股價')+' '+Math.round(cfg.mix*100)+'%';
   $('priceHorizonValue').textContent=cfg.horizon+' '+t('交易日');
   const count=articles().filter(a=>metric(a)!==null).length;
   $('priceStatus').textContent=(data?.ticker||chosen()||t('未指定股票'))+' · '+(loading?t('讀取股價中…'):error?t(error):data?`${count}/${articles().length} ${t('篇有完整股價')} · ${t('截至')} ${data.as_of}`:t('尚未載入股價'));
   if(isTaiwan())$('priceStatus').textContent=label('台股尚未提供行情，圖譜依新聞時間顯示。','Taiwan prices unavailable. Graph uses news dates.');
   $('priceLoad').disabled=isTaiwan()||loading||!articles().length||!chosen();
   $('priceMissing').textContent=t('資料不足或尚未滿 N 日：僅使用時間大小；不視為零報酬。');chart?.paint();schedule();
  }
  function fingerprint(){return chosen()+':'+articles().map(a=>a.id+'@'+a.published_at).join('|');}
  function schedule(){
   clearTimeout(autoTimer);if(isTaiwan()||frozen||loading||!articles().length||!chosen())return;
   const signature=fingerprint(),complete=data?.bars?.length&&data.ticker===chosen()&&articles().every(a=>data.observations?.[a.id]?.published_at===a.published_at);
   if(complete||signature===attempted)return;
   autoTimer=setTimeout(()=>{if(signature===fingerprint()&&!loading){attempted=signature;load();}},650);
  }
  function changed(){root.AtlasUI.write('priceFocus',cfg);paint();onChange();}
  async function load(){
   if(isTaiwan())return;
   clearTimeout(autoTimer);attempted=fingerprint();const symbol=chosen(),rows=articles().map(a=>({id:a.id,published_at:a.published_at,...(a.source?.published_precision==='date'?{published_precision:'date'}:{})}));
   viewport=null;abort?.abort();const ticket=++epoch;error='';loading=false;
   if(!/^[A-Z][A-Z0-9.\-]{0,14}$/.test(symbol)){error='請先填入 Massive 股票代碼';changed();return;}
   if(!rows.length){changed();return;}
   abort=new AbortController();loading=true;changed();
   try{
    const res=await fetch('/api/prices/lens',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ticker:symbol,graph_ticker:symbol,articles:rows,massive_key:$('key')?.value||undefined}),signal:abort.signal});
    const payload=await res.json();if(ticket!==epoch)return;if(!res.ok)throw Error(payload.error||'股價讀取失敗');
    if(!payload||payload.ticker!==symbol){data=null;throw Error(label('行情標的不符','Price ticker mismatch'));}
    data=payload;frozen=false;
   }catch(e){if(ticket!==epoch)return;if(e.name!=='AbortError')error=e.message;}
   finally{if(ticket===epoch){loading=false;changed();}}
  }
  $('priceMix').oninput=()=>{cfg.mix=Number($('priceMix').value)/100;changed();};
  $('priceMix').onchange=()=>{if(cfg.mix>0&&!data&&!loading)load();};
  $('priceHorizon').oninput=()=>{cfg.horizon=horizons[Number($('priceHorizon').value)]||3;changed();};
  $('priceLoad').onclick=load;
  $('key')?.addEventListener('change',()=>{attempted='';schedule();});
  const displayBounds=base=>viewport&&base&&viewport.start>=base.start&&viewport.end<=base.end?viewport:base;
  const api={paint,load,displayBounds,select:a=>{selected=a;viewport=null;},clearSelection:()=>{selected=null;},
   bounds:base=>{const endDate=data?.bars?.at(-1)?.date;if(!base||!endDate||endDate<=base.endDate)return base;const end=Date.parse(endDate+'T00:00:00Z');return {...base,end,endDate,days:Math.round((end-base.start)/86400000)};},scale:(article,time,enabled=true)=>enabled?blend(time,metric(article),cfg.mix,reference(data,cfg.horizon)):time,
   components:(date,time)=>{
    const row=selectionOn(date);
    if(row)return parts(time,row.delta,cfg.mix,reference(data,cfg.horizon));
    const m=root.AtlasPriceChart?.model(data?.bars||[],date,cfg.horizon);
    return parts(time,m?.complete?m.means.at(-1).return:null,cfg.mix,reference(data,cfg.horizon));
   },
   state:()=>({...cfg,viewport:viewport?{start:viewport.startDate,end:viewport.endDate}:null,normalization:{method:"absolute-return-p95",reference:reference(data,cfg.horizon)},market:isTaiwan()?'TW':data?.market||'US',ticker:data?.ticker||chosen(),loading,error,as_of:data?.as_of||null,complete:articles().filter(a=>metric(a)!==null).length}),
   bind,describe,
   canRefresh:a=>!isTaiwan()&&a.source?.published_precision!=='date'&&!!symbol&&!loading&&!!cfg.mix&&metric(a)===null,
   snapshot:()=>isTaiwan()?null:({...cfg,ticker:data?.ticker||chosen(),as_of:data?.as_of||null,market:data?.market||'US',currency:data?.currency||'USD',bars:data?.bars||[],observations:Object.fromEntries(articles().filter(a=>data?.observations?.[a.id]).map(a=>[a.id,data.observations[a.id]]))}),
   restore:(value,explicitTicker='',article=null)=>{
    bind(explicitTicker,value,true);
    selected=article;
    cfg=settings(value||{});
    paint();onChange();
   }
  };
  chart=root.AtlasPriceChart?.init($,{getState:()=>({...focus(),fullBounds:focus().bounds,bounds:displayBounds(focus().bounds),bars:data?.bars||[],horizon:cfg.horizon,market:isTaiwan()?'TW':data?.market||'US',currency:isTaiwan()?'TWD':data?.currency||'USD',loading,error,ticker:data?.ticker||chosen(),as_of:data?.as_of,selected:selectionOn(focus().date)}),onDate:date=>{selected=null;onDate(date);},onZoom:value=>{viewport=value;onChange();}});
  root.addEventListener?.('atlas-language',()=>{paint();onChange();});paint();return api;
 }
 const api={settings,priceScale,blend,parts,reference,init};root.AtlasPrice=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
