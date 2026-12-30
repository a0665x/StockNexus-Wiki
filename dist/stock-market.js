/* Keep the full instrument for storage and API calls, and the short symbol for editing. */
(function(root){
 'use strict';
 const $=id=>document.getElementById(id);
 const t=(zh,en)=>root.AtlasI18n?.language()==='en'?en:zh;
 const market=id=>/^(TWSE|TPEX):/.test(id)?'TW':'US';
 const normalize=value=>value.normalize('NFKC').trim().toUpperCase().replaceAll('臺','台').replaceAll('积','積').replaceAll('电','電');
 const symbol=id=>id.split(':').at(-1);
 const directories={US:new Map(),TW:new Map()};
 const ready=Promise.all(['TW','US'].map(async mode=>{
   try{
     const response=await fetch('/'+mode.toLowerCase()+'-stocks.json');
     const {stocks}=await response.json();
     for(const [code,value] of Object.entries(stocks)){
       const [venue,title]=mode==='TW'?value:[value,''];
       directories[mode].set(code,{id:venue+':'+code,code,title,key:normalize(title)});
     }
   }catch{} // The other directory and explicit identifiers remain usable offline.
 }));
 function name(id){
   const record=directories.TW.get(symbol(id));
   return record?.id===id?record.title:'';
 }
 function keyword(id){return name(id)||symbol(id);}
 function resolve(value,mode='TW'){
   const raw=normalize(value);
   if(!raw)return '';
   if(mode==='US'){
     if(/^[A-Z][A-Z0-9_-]{1,15}:[A-Z0-9][A-Z0-9.-]{0,19}$/.test(raw)&&market(raw)==='US')return raw;
     return directories.US.get(raw)?.id||'';
   }
   const match=raw.match(/^(?:(TWSE|TPEX):)?([0-9]{4,6}[A-Z]?)(?:\.(TW|TWO))?$/);
   if(!match){
     const exact=[...directories.TW.values()].filter(row=>row.key===raw);
     return exact.length===1?exact[0].id:'';
   }
   const [,prefix,code,suffix]=match,venue=suffix&&(suffix==='TW'?'TWSE':'TPEX');
   if(prefix&&venue&&prefix!==venue)return '';
   const known=directories.TW.get(code)?.id;
   if(!prefix&&!venue)return known||'';
   const id=(prefix||venue)+':'+code;
   return !known||known===id?id:'';
 }
 function matches(text,mode,scope){
   const term=normalize(text);
   const bands=[[],[],[]];
   const rows=scope?scope.map(id=>({id,code:symbol(id),key:normalize(name(id))})):directories[mode].values();
   for(const {id,code,key} of rows){
     const rank=term===code||term===key||term===id?0:code.startsWith(term)||key.startsWith(term)?1:
       code.includes(term)||key.includes(term)||id.startsWith(term)?2:-1;
     if(rank>=0&&bands[rank].length<8)bands[rank].push(id);
     if(bands[1].length>=8&&(!term||bands[0].length))break;
   }
   return bands.flat().slice(0,8);
 }
 function autocomplete(input,lookup,choose){
   const box=document.createElement('div'),list=document.createElement('div');
   box.className='stock-lookup';box.dataset.ownI18n='true';
   input.before(box);box.append(input,list);
   list.className='stock-options';list.id=input.id+'Options';list.hidden=true;
   list.setAttribute('role','listbox');list.setAttribute('aria-labelledby',input.id+'Label');
   input.setAttribute('role','combobox');input.setAttribute('aria-autocomplete','list');
   input.setAttribute('aria-controls',list.id);input.setAttribute('aria-expanded','false');
   let active=-1,ids=[];
   function close(){
     list.hidden=true;active=-1;input.setAttribute('aria-expanded','false');
     input.removeAttribute('aria-activedescendant');
   }
   function select(index){const id=ids[index];close();if(id)choose(id);}
   function show(){
     close();ids=lookup(input.value);list.replaceChildren();
     if(!ids.length)return;
     ids.forEach((id,index)=>{
       const option=document.createElement('div');
       option.id=list.id+'-'+index;option.setAttribute('role','option');option.setAttribute('aria-selected','false');
       const [venue,code]=id.split(':');
       for(const text of [code,name(id),venue]){
         const cell=document.createElement('span');cell.textContent=text;option.append(cell);
       }
       option.addEventListener('mousedown',e=>e.preventDefault());
       option.addEventListener('click',()=>select(index));list.append(option);
     });
     list.hidden=false;input.setAttribute('aria-expanded','true');
   }
   input.addEventListener('input',e=>{if(!e.isComposing)show();});
   input.addEventListener('compositionstart',close);
   input.addEventListener('compositionend',show);
   input.addEventListener('blur',close);
   input.addEventListener('click',()=>{if(input.value)show();});
   input.addEventListener('keydown',e=>{
     if(e.isComposing||e.keyCode===229)return;
     if(e.key==='Escape'&&!list.hidden){e.preventDefault();e.stopPropagation();close();return;}
     if(e.key==='Enter'&&!list.hidden){
       if(active>=0){e.preventDefault();select(active);return;}
       if(ids.length===1&&/[\u3400-\u9fff]/.test(input.value)){
         e.preventDefault();select(0);return;
       }
     }
     if(!['ArrowDown','ArrowUp'].includes(e.key))return;
     e.preventDefault();if(list.hidden)show();if(!ids.length)return;
     if(active>=0)list.children[active].setAttribute('aria-selected','false');
     active=e.key==='ArrowDown'?(active+1)%ids.length:(active<=0?ids.length:active)-1;
     const row=list.children[active];row.setAttribute('aria-selected','true');
     input.setAttribute('aria-activedescendant',row.id);row.scrollIntoView({block:'nearest'});
   });
   return {close,show};
 }
 function picker(prefix,before,onchange){
   const field=document.createElement('fieldset'),legend=document.createElement('legend');
   field.className='stock-market';field.dataset.ownI18n='true';field.append(legend);
   const items=['US','TW'].map(value=>{
     const radio=document.createElement('input'),label=document.createElement('label');
     radio.type='radio';radio.name=prefix+'Market';radio.id=radio.name+value;radio.value=value;
     label.htmlFor=radio.id;field.append(radio,label);
     radio.addEventListener('change',()=>onchange(value));
     return {radio,label};
   });
   function render(){
     legend.textContent=t('股票市場','Stock market');
     items[0].label.textContent=t('美股','US');
     items[1].label.textContent=t('台股','Taiwan');
   }
   before.before(field);render();root.addEventListener('atlas-language',render);
   function set(value){for(const {radio} of items)radio.checked=radio.value===value;}
   set('US');
   return {set,get:()=>items.find(i=>i.radio.checked)?.radio.value||'US'};
 }
 function initNews(save){
   const input=$('ticker'),query=$('query'),region=$('rssRegion'),massive=$('source-massive');
   const label=document.querySelector('label[for="ticker"]'),hint=document.createElement('small');
   label.id='tickerLabel';hint.id='stockMarketHint';hint.className='muted';hint.dataset.ownI18n='true';
   input.setAttribute('aria-describedby',hint.id);input.after(hint);
   const venue=document.createElement('select');
   venue.id='stockVenue';venue.hidden=true;venue.dataset.ownI18n='true';hint.after(venue);
   let mode='US',automatic='',drafts={};
   const controls=picker('news',label,switchMarket);
   const menu=autocomplete(input,value=>matches(value,mode),id=>{input.value=id;sync();});
   function current(){
     const value=normalize(input.value),saved=input.dataset.instrument;
     if(saved&&symbol(saved)===value&&market(saved)===mode)return resolve(saved,mode);
     return resolve(value,market(value)==='TW'?'TW':mode);
   }
   function display(id){
     input.dataset.instrument=id;
     if(id)input.value=symbol(id);
   }
   function showVenue(){
     const raw=normalize(input.value);
     const valid=mode==='TW'?/^[0-9]{4,6}[A-Z]?$/.test(raw):/^[A-Z][A-Z0-9.-]{0,19}$/.test(raw);
     venue.hidden=!valid||!!current();
     if(venue.hidden)return;
     const prompt=t('請選擇交易所','Select exchange');
     venue.setAttribute('aria-label',prompt);
     venue.replaceChildren(new Option(prompt,''));
     const venues=mode==='TW'?['TWSE','TPEX']:['NASDAQ','NYSE','AMEX','ARCA','BATS','IEX','TXSE'];
     for(const code of venues)venue.add(new Option(code,code));
   }
   venue.addEventListener('change',()=>{
     if(!venue.value)return;
     input.value=venue.value+':'+normalize(input.value);sync();
   });
   function paint(){
     const tw=mode==='TW';
     if(!input.validity.customError)venue.hidden=true;
     $('form').dataset.market=mode;
     root.AtlasUI.write('stockMarket',mode);
     controls.set(mode);massive.disabled=tw;if(tw)massive.checked=false;
     label.textContent=tw?t('股票代號或簡稱（必填）','Stock code or name (required)'):t('股票代號（必填）','Stock symbol (required)');
     input.placeholder=tw?t('例如 2330 或台積','2330 or 台積'):'NVDA';
     hint.textContent=input.validationMessage&&input.validity.customError?input.validationMessage:
       [name(input.dataset.instrument||''),tw?t('僅支援新聞與 Wiki。','News and Wiki only.'):''].filter(Boolean).join(' · ');
     hint.hidden=!hint.textContent;
   }
   function snapshot(){
     return {ticker:input.dataset.instrument||input.value,query:query.value,region:region.value,
       sources:['google','yahoo','massive'].filter(p=>$('source-'+p).checked),automatic};
   }
   function switchMarket(next){
     if(next===mode)return;
     menu.close();drafts[mode]=snapshot();root.AtlasUI.write('marketDrafts',drafts);
     const draft=drafts[next];mode=next;
     input.value=draft?.ticker||'';query.value=draft?.query||'';automatic=draft?.automatic||'';
     display(resolve(input.value,mode));
     region.value=draft?.region||next;region.dispatchEvent(new Event('change'));
     for(const p of ['google','yahoo','massive'])$('source-'+p).checked=draft?.sources?.includes(p)??(next==='US'||p!=='massive');
     input.setCustomValidity('');paint();save();
   }
   function restore(){
     drafts=root.AtlasUI.read('marketDrafts',{})||{};
     mode=input.value.includes(':')?market(normalize(input.value)):root.AtlasUI.read('stockMarket','US');
     if(mode!=='TW')mode='US';
     const id=current();display(id);
     automatic=id?keyword(id):'';input.setCustomValidity('');paint();
   }
   function sync(){
     const id=current();menu.close();
     if(!id){
       showVenue();
       input.setCustomValidity(!input.value?'':!venue.hidden?
         t('名單中沒有此代號，請確認代號或選擇交易所。','Symbol not listed. Check the code or select the exchange.'):mode==='TW'?
         t('請從清單選擇股票或輸入代號，例如 2330。','Select a match or enter a code such as 2330.'):
         t('請確認股票代號，例如 NVDA。','Check the symbol, e.g. NVDA.'));
       paint();return '';
     }
     if(market(id)==='TW'&&mode!=='TW'){
       mode='TW';region.value='TW';region.dispatchEvent(new Event('change'));
       if(!$('source-google').checked&&!$('source-yahoo').checked)$('source-google').checked=true;
     }
     const changed=input.dataset.instrument!==id;
     input.setCustomValidity('');display(id);
     const word=keyword(id);
     if(changed||!query.value.trim()){
       const parts=query.value.split(/[,，]/).map(x=>x.trim()).filter(Boolean);
       if(automatic&&normalize(parts[0]||'')===normalize(automatic))parts.shift();
       if(normalize(word)!==normalize(parts[0]||''))parts.unshift(word);
       query.value=parts.join(', ');
     }
     automatic=word;paint();save();return id;
   }
   input.addEventListener('input',()=>{
     display('');input.setCustomValidity('');hint.hidden=true;venue.hidden=true;
   },true);
   input.addEventListener('change',sync);
   root.addEventListener('atlas-language',paint);
   restore();
   ready.then(()=>{
     if(input.dataset.instrument)automatic=keyword(input.dataset.instrument);
     if(input.validity.customError&&current())input.setCustomValidity('');
     paint();if(document.activeElement===input&&input.value)menu.show();
   });
   return {restore,sync,current};
 }
 // Wiki can only switch to existing databases. Typing never changes the active workspace.
 function wikiSearch(select){
   const input=document.createElement('input'),label=document.createElement('label');
   input.id='wikiStockSearch';input.type='search';input.autocomplete='off';
   label.id=input.id+'Label';label.htmlFor=input.id;label.className='stock-search-label';
   select.parentElement.before(label,input);
   const ids=()=>[...select.options].map(option=>option.value).filter(Boolean);
   const notice=document.createElement('small');notice.hidden=true;notice.setAttribute('role','status');
   const lookup=value=>{
     const results=matches(value,'',ids());
     notice.hidden=!!results.length||!value.trim();
     notice.textContent=t('找不到已收錄的股票，請先到新聞圖譜搜尋。','No saved match. Search in News Graph first.');
     return results;
   };
   function choose(id){
     if(!ids().includes(id))return;
     input.value='';select.value=id;select.dispatchEvent(new Event('change',{bubbles:true}));
   }
   const menu=autocomplete(input,lookup,choose);
   input.parentElement.append(notice);
   input.addEventListener('keydown',e=>{
     if(e.key!=='Enter'||e.defaultPrevented||e.isComposing||e.keyCode===229)return;
     e.preventDefault();const hits=lookup(input.value);
     if(input.value.trim()&&hits.length&&symbol(hits[0])===normalize(input.value)){
       menu.close();choose(hits[0]);
     }
   });
   return function refresh(mode){
     const hidden=ids().length<2;
     label.hidden=input.parentElement.hidden=hidden;
     label.textContent=t('搜尋已收錄股票','Find a saved stock');
     input.placeholder=mode==='TW'?t('輸入代號或簡稱','Code or company name'):t('輸入股票代號','Stock symbol');
     if(hidden||input.dataset.market!==mode){input.value='';menu.close();notice.hidden=true;}
     input.dataset.market=mode;
   };
 }
 root.AtlasMarkets={market,picker,ready,name,keyword,resolve,initNews,wikiSearch};
})(globalThis);
