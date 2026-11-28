/* Concept selection only. No application, model or 3D-generation writes. */
(async()=>{
 'use strict';
 const $=id=>document.getElementById(id),key='stocknexus.arena.assets.v1';
 const copy={
  back:['回到議庭','Back to forum'],language:['語言','Language'],title:['銀河議庭資產選樣','Galaxy forum asset selection'],
  intro:['12 組主資產、6 種風格。逐項混選，再依你的清單製作 3D 模型。','12 asset groups, 6 styles. Mix individual choices before creating the 3D models.'],
  concept:['這些是概念圖。白板文字與新聞、Wiki 的真實 graph 會在實際場景中另外呈現。','These are concept images. Editable board text and actual News/Wiki graphs will be added in the runtime scene.'],
  directory:['資產目錄','Asset directory'],skip:['跳到風格選擇','Skip to style choices'],element:['目前資產','Current asset'],viewSelection:['查看我的清單','View my selection'],
  chooseHint:['點圖選取這件資產；每個選項都可以開啟完整資產表。','Select an image for this asset. Every option links to its complete concept sheet.'],
  clearOne:['此項先不選','Leave this undecided'],undo:['復原上次變更','Undo last change'],next:['下一件資產','Next asset'],selection:['我的資產清單','My asset selection'],
  savedHint:['選擇會暫存在此瀏覽器。完成後複製清單回覆我，也可以只指定幾件。','Choices are saved in this browser. Copy the list back to the chat when ready; partial selections are welcome.'],
  wholeStyle:['以整套風格為起點','Start from a complete style'],apply:['套用整套','Apply to all assets'],notes:['補充想法','Additional notes'],textList:['可複製的清單','Selection to copy'],copy:['複製清單','Copy selection'],download:['下載選擇 JSON','Download selection JSON'],inventory:['下載完整資產表 CSV','Download full inventory CSV'],
  footer:['參考 CLI_Pixelverse 的概念選樣、獨立模型與骨架流程。此頁只記錄選擇；既有議庭與討論資料保持原狀。','Inspired by CLI_Pixelverse’s concept selection, individual models and rigging workflow. This page records choices without changing the forum or discussions.'],
  noChoice:['尚未指定','Undecided'],copied:['已複製，可以貼回對話。','Copied. Paste the selection into the chat.'],copyFallback:['請從上方已選取的文字手動複製。','Copy the selected text above manually.'],downloaded:['已下載選擇清單。','Selection downloaded.'],storageError:['瀏覽器無法保存；請在離開前複製或下載清單。','Browser storage is unavailable. Copy or download the list before leaving.'],notesPlaceholder:['例如：樹桌選 B02，但希望星光更少；角色選 C10。','For example: B02 desk with fewer star lights; C10 character.']
 };
 let language='zh-Hant';try{language=JSON.parse(localStorage.getItem('graphnews.language'))==='en'?'en':'zh-Hant';}catch{}
 const t=id=>copy[id][language==='en'?1:0],name=item=>language==='en'?item.english:item.name;
 let catalog;try{const response=await fetch('/arena/assets/catalog.json');if(!response.ok)throw Error('HTTP '+response.status);catalog=await response.json();}catch(e){$('loadStatus').textContent='資產目錄讀取失敗 / Could not load catalog: '+e.message;return;}
 const styles=new Set(catalog.styles.map(s=>s.id)),groups=new Set(catalog.groups.map(g=>g.id));
 let state={choices:{},notes:''},current='01',history=[];
 try{const saved=JSON.parse(localStorage.getItem(key));if(saved&&typeof saved==='object'){state.notes=typeof saved.notes==='string'?saved.notes.slice(0,4000):'';for(const [id,style] of Object.entries(saved.choices||{}))if(groups.has(id)&&styles.has(style))state.choices[id]=style;}}catch{}
 function save(){try{localStorage.setItem(key,JSON.stringify(state));}catch{$('actionStatus').textContent=t('storageError');}}
 function change(next){history.push({...state.choices});if(history.length>30)history.shift();state.choices=next;save();updateSelection();}
 function summary(){return catalog.groups.map(g=>(state.choices[g.id]?state.choices[g.id]+g.id:'— '+g.id)+' '+name(g)+(state.choices[g.id]?'':' · '+t('noChoice'))).join('\n')+(state.notes?'\n\n'+t('notes')+': '+state.notes:'');}
 function updateSelection(){
  for(const g of catalog.groups){const button=$('asset-'+g.id);button.querySelector('.choice-code').textContent=state.choices[g.id]?state.choices[g.id]+g.id:'—';}
  for(const s of catalog.styles)$('choice-'+s.id).checked=state.choices[current]===s.id;
  const count=Object.keys(state.choices).length;$('progress').textContent=language==='en'?count+' / 12 selected':'已選 '+count+' / 12';
  $('selectionText').value=summary();$('undo').disabled=!history.length;
 }
 function renderGroup(){
  const g=catalog.groups.find(g=>g.id===current);$('assetTitle').textContent=g.id+' · '+name(g);$('assetDescription').textContent=language==='en'?g.enDescription:g.description;
  $('assetPicker').value=current;
  for(const item of catalog.groups)$('asset-'+item.id).setAttribute('aria-pressed',String(item.id===current));
  for(const s of catalog.styles){
   const card=$('candidate-'+s.id),input=$('choice-'+s.id),img=card.querySelector('img'),sheet=s.sheet;
   // Generated sheets have measured, unequal row heights. Preserve the complete object.
   const x=sheet.x[g.column],y=sheet.y[g.row],w=sheet.x[g.column+1]-x,h=sheet.y[g.row+1]-y;
   const viewport=card.querySelector('.sheet-window');viewport.style.width=Math.min(1,w/h)*100+'%';viewport.style.height=Math.min(1,h/w)*100+'%';
   Object.assign(img.style,{width:sheet.width/w*100+'%',height:sheet.height/h*100+'%',left:-x/w*100+'%',top:-y/h*100+'%'});
   input.name='asset-'+g.id;card.querySelector('.full-code').textContent=s.id+g.id;img.alt=s.id+g.id+' · '+name(s)+' · '+name(g);card.querySelector('.sheet-link').textContent=language==='en'?'Open '+s.id+' full sheet':'開啟 '+s.id+' 完整資產表';
  }
  updateSelection();
 }
 for(const g of catalog.groups){
  const li=document.createElement('li'),button=document.createElement('button');button.id='asset-'+g.id;button.type='button';button.innerHTML='<span class="asset-code"></span><span class="asset-name"></span><span class="choice-code"></span>';button.querySelector('.asset-code').textContent=g.id;button.onclick=()=>{current=g.id;renderGroup();};li.append(button);$('assetList').append(li);
  $('assetPicker').add(new Option(g.name,g.id));
 }
 for(const s of catalog.styles){
  const figure=document.createElement('figure');figure.id='candidate-'+s.id;figure.className='candidate';
  const label=document.createElement('label');label.htmlFor='choice-'+s.id;label.innerHTML='<div class="crop"><div class="sheet-window"><img alt="" decoding="async"></div></div><div class="choice-label"><input type="radio"><strong><span class="style-name"></span><span class="full-code"></span></strong></div>';
  const img=label.querySelector('img');img.src='/arena/assets/'+s.image;
  const input=label.querySelector('input');input.id='choice-'+s.id;input.value=s.id;input.onchange=()=>change({...state.choices,[current]:s.id});
  const link=document.createElement('a');link.className='sheet-link';link.href=img.src;link.target='_blank';link.rel='noopener';figure.append(label,link);$('styleChoices').append(figure);
  $('wholeStyle').add(new Option(s.name,s.id));
 }
 function translate(){
  document.documentElement.lang=language;document.title=t('title')+' · StockNexus';$('language').value=language;
  for(const node of document.querySelectorAll('[data-copy]'))node.textContent=t(node.dataset.copy);
  for(const g of catalog.groups){$('asset-'+g.id).querySelector('.asset-name').textContent=name(g);[...$('assetPicker').options].find(o=>o.value===g.id).textContent=g.id+' · '+name(g);}
  for(const s of catalog.styles){$('candidate-'+s.id).querySelector('.style-name').textContent=s.id+' · '+name(s);[...$('wholeStyle').options].find(o=>o.value===s.id).textContent=s.id+' · '+name(s);}
  $('notes').placeholder=t('notesPlaceholder');renderGroup();
 }
 $('language').onchange=()=>{language=$('language').value;try{localStorage.setItem('graphnews.language',JSON.stringify(language));}catch{}translate();};
 $('assetPicker').onchange=()=>{current=$('assetPicker').value;renderGroup();};
 $('choicesForm').onsubmit=e=>e.preventDefault();$('notes').value=state.notes;$('notes').oninput=()=>{state.notes=$('notes').value;save();$('selectionText').value=summary();};
 $('clearOne').onclick=()=>{const next={...state.choices};delete next[current];change(next);};
 $('undo').onclick=()=>{if(!history.length)return;state.choices=history.pop();save();updateSelection();};
 $('next').onclick=()=>{const index=catalog.groups.findIndex(g=>g.id===current);current=catalog.groups[(index+1)%catalog.groups.length].id;renderGroup();$('assetTitle').focus();};
 $('applyWhole').onclick=()=>change(Object.fromEntries(catalog.groups.map(g=>[g.id,$('wholeStyle').value])));
 $('copy').onclick=async()=>{try{await navigator.clipboard.writeText(summary());$('actionStatus').textContent=t('copied');}catch{$('selectionText').focus();$('selectionText').select();$('actionStatus').textContent=t('copyFallback');}};
 $('download').onclick=()=>{
  const selected=catalog.groups.map(g=>({group:g.id,name:g.name,style:state.choices[g.id]||null,concept_id:state.choices[g.id]?state.choices[g.id]+g.id:null}));
  const data={catalog_version:catalog.version,stage:'concept_selection',selected,notes:state.notes};
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='arena-asset-selection.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('actionStatus').textContent=t('downloaded');
 };
 translate();$('loadStatus').hidden=true;$('workspace').hidden=false;
})();
