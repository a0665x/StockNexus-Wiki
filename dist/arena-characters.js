/* Visual review uses the same atlas cells as Arena, without API or model calls. */
(()=>{
 'use strict';
 const i18n=window.AtlasI18n;
 i18n.extend({'← 返回議庭':'← Back to forum','語言':'Language','布偶研究員':'Plush researchers','原圖服裝、小短腳與毛絨輪廓。選一個動作，看看六位角色怎麼動。':'Original outfits, tiny feet and fluffy silhouettes. Choose a motion to watch all six characters.',
 '動作預覽':'Motion preview','動作':'Action','待機':'Idle','行走方向':'Walking direction','行走':'Walk','閱讀':'Read','說話':'Talk','提起':'Lift','正面':'Front','向右':'Right','背面':'Back','向左':'Left','暫停':'Pause','播放':'Play','下載切片索引':'Download frame index','正在載入角色…':'Loading characters…','六位角色':'Six characters','六位角色已就緒':'All six characters ready','部分角色載入失敗，請重新整理。':'Some characters failed to load. Please reload.','下載 PNG 圖集':'Download PNG atlas',
 'P01 胖圓':'P01 Round','P02 橢圓':'P02 Oval','P03 弧邊三角':'P03 Rounded triangle','P04A 圓角方枕':'P04A Pillow','P04B 雲朵':'P04B Cloud','P04C 胖梨':'P04C Pear','薄荷領巾 · 米色小包':'Mint kerchief · Cream pouch','薰衣草披肩':'Lavender cape','藏青圍裙 · 筆記口袋':'Navy apron · Notebook pocket','奶油背心 · 蝴蝶結':'Cream vest · Bow tie','星星披肩 · 奶油領子':'Star cape · Cream collar','奶油圍巾 · 玫瑰小包':'Cream scarf · Rose pouch',
 '這些是從指定造型生成的透明動畫切片；議庭使用它們在 3D 場景中移動。':'Transparent animated frames generated from the chosen cast; the forum moves them through its 3D scene.','每位 32 格 · 四方向行走 · 閱讀、說話、提起與待機':'32 frames each · Four walking directions · Read, talk, lift and idle'});
 const cast=[['round','P01 胖圓','薄荷領巾 · 米色小包'],['egg','P02 橢圓','薰衣草披肩'],['triangle','P03 弧邊三角','藏青圍裙 · 筆記口袋'],['pillow','P04A 圓角方枕','奶油背心 · 蝴蝶結'],['cloud','P04B 雲朵','星星披肩 · 奶油領子'],['pear','P04C 胖梨','奶油圍巾 · 玫瑰小包']];
 const action=document.getElementById('action'),direction=document.getElementById('direction'),play=document.getElementById('play'),mq=matchMedia('(prefers-reduced-motion: reduce)');
 let paused=mq.matches,request=0,last=0,elapsed=0,visible=true;
 const actors=cast.map(([id,name,outfit])=>{
  const article=document.createElement('article');article.className='character';article.dataset.form=id;
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;canvas.setAttribute('role','img');canvas.setAttribute('aria-label',name);
  const title=document.createElement('h2');title.textContent=name;const desc=document.createElement('p');desc.textContent=outfit;
  const link=document.createElement('a');link.href='/arena-models/plush-'+id+'-atlas.png';link.download='plush-'+id+'-atlas.png';link.textContent='下載 PNG 圖集';
  article.append(canvas,title,desc,link);document.getElementById('cast').append(article);
  const image=new Image();image.src=link.href;return {image,canvas,ctx:canvas.getContext('2d'),loaded:false};
 });
 function draw(){const row=action.value==='Walk'?Number(direction.value):({Idle:0,Read:5,Talk:6,Drag:7})[action.value],frame=Math.floor(elapsed*(action.value==='Walk'?7:action.value==='Idle'?2:4))%4;
  for(const a of actors){const key=row+':'+frame;if(!a.loaded||a.painted===key)continue;a.painted=key;a.ctx.clearRect(0,0,256,256);a.ctx.drawImage(a.image,frame*256,row*256,256,256,0,0,256,256);a.canvas.dataset.frame=String(frame);a.canvas.dataset.row=String(row);}
 }
 function stop(){cancelAnimationFrame(request);request=0;last=0;}
 function wake(){if(!paused&&!document.hidden&&visible&&!request)request=requestAnimationFrame(tick);}
 function tick(time){request=0;if(paused||document.hidden||!visible){last=0;return;}elapsed+=last?Math.min(.1,(time-last)/1000):0;last=time;draw();wake();}
 function update(){elapsed=0;direction.disabled=action.value!=='Walk';draw();wake();}
 play.onclick=()=>{paused=!paused;play.textContent=paused?'播放':'暫停';if(paused)stop();else wake();};
 if(paused)play.textContent='播放';action.onchange=direction.onchange=update;
 document.addEventListener('visibilitychange',()=>document.hidden?stop():wake());
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visible?wake():stop();}).observe(document.getElementById('cast'));
 mq.addEventListener('change',()=>{if(mq.matches){paused=true;play.textContent='播放';stop();elapsed=0;draw();}});
 const language=document.getElementById('language');language.value=i18n.language();language.onchange=()=>i18n.setLanguage(language.value);i18n.start();
 Promise.all(actors.map(async a=>{await a.image.decode();a.loaded=true;draw();})).then(()=>{document.getElementById('status').textContent='六位角色已就緒';update();}).catch(()=>{document.getElementById('status').textContent='部分角色載入失敗，請重新整理。';});
})();
