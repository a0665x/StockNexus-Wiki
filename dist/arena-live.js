'use strict';
window.ArenaLive = (() => {
  const phases={prepare:'資料準備',opening:'立論',rebuttal:'攻防',regroup:'隊內重整',deepen:'深化',closing:'總答辯',awaiting_review:'等待評審',judge:'裁決'};
  const winners={pro:'支持方優勝',con:'反對方優勝',tie:'雙方平手',undecided:'未決出優勝方'};
  const NS='http://www.w3.org/2000/svg';
  const $=id=>document.getElementById(id);
  const t=text=>window.AtlasI18n?.t(text)||text;
  const el=(tag,text)=>{const node=document.createElement(tag);if(text!=null)node.textContent=text;return node;};
  const svg=(tag,attrs)=>{const n=document.createElementNS(NS,tag);for(const [key,v] of Object.entries(attrs))n.setAttribute(key,v);return n;};
  function figure(role,appearance,seat){
    const person=el('span');person.className='figure '+role;person.setAttribute('aria-hidden','true');
    const body=el('img');body.src='/arena-models/atelier-'+window.ArenaModels.appearance(role,appearance,seat)+'.png';body.alt='';
    person.append(body);return person;
  }
  const bookGraphs=new WeakMap();
  function graph(packet,book){
    if(packet.library?.[book]){
      if(!bookGraphs.has(packet))bookGraphs.set(packet,{});
      const cache=bookGraphs.get(packet),g=packet.library[book];
      return cache[book]??={nodes:g.nodes.map(n=>({...n,keys:new Set([n.layer||(n.kind==='news'?'News':'L1')])})),links:g.links};
    }
    const nodes=new Map(),links=[];
    function add(id,label,text,keys,kind){if(!nodes.has(id))nodes.set(id,{id,label,text,keys:new Set(),kind});for(const k of keys)nodes.get(id).keys.add(k);}
    function link(a,b){if(a!==b && nodes.has(a)&&nodes.has(b)&&!links.some(l=>l[0]===a&&l[1]===b))links.push([a,b]);}
    const docs=new Map(packet.sources.map(s=>[s.id,s]));
    function addSource(s){const id=s.revision||s.id;add(id,s.title||s.id,s.text,[s.id],s.layer);return id;}
    if(book==='news')for(const s of docs.values())addSource(s);
    packet.context.forEach((c,i)=>{
      const key='K'+(i+1);
      const refs=(c.sources||[]).map(id=>docs.get(id)).filter(Boolean);
      if(c.layer==='News Graph'&&book==='news'&&refs.length===2){
        for(const s of refs)nodes.get(s.revision||s.id).keys.add(key);
        link(refs[0].revision||refs[0].id,refs[1].revision||refs[1].id);
      }else if(book==='wiki'&&['L1','L2'].includes(c.layer)){
        add(c.id,c.title||c.statement,c.statement,[key],c.layer);
        if(c.layer==='L1')for(const source of refs)link(c.id,addSource(source));
      }
    });
    if(book==='wiki'){
      for(const edge of packet.wiki_edges||[])link(edge.source,edge.target);
      for(const c of packet.context.filter(c=>c.layer==='L2')){
        for(const id of c.parents||(c.derived_from||[]).map(k=>k.replace(/:claim$/,'')))link(c.id,id);
      }
    }
    return {nodes:[...nodes.values()],links};
  }
  function layout(nodes,links){
    // Cheap deterministic fallback; the volumetric view computes its refinement off-thread.
    const point=new Map(nodes.map((n,i)=>[n.id,{x:Math.cos(i*2.399)*Math.sqrt(i+1),y:Math.sin(i*2.399)*Math.sqrt(i+1)*.7}])),radius=Math.max(1,...[...point.values()].map(p=>Math.hypot(p.x,p.y)));
    return new Map([...point].map(([id,p])=>[id,{x:230+p.x/radius*205,y:120+p.y/radius*100}]));
  }

  function mount({api,seatName,materials=()=>[],toggleMaterial}){
    let run=null,currentBook='news',pinned=null,chosen=null,seen=0,lastRun='',previewPacket=null,previewEpoch=0,previewStock='',previewLoading=false,previewError='';
    const phaseName=key=>phases[key]||({scout:'立論',challenger:'駁論',planner:'深化',lead:'總答辯'})[key]||key;
    const chat=new Map(),asking=new Set(),timers=new Map(),agreed=new Set();
    const room=window.ArenaScene?.mount();let graphView=null,graphKey='',graphPacket=null;
    if(!room){const host=document.querySelector('.court');host.dataset.renderer='fallback';host.setAttribute('aria-busy','false');}
    window.addEventListener('pagehide',()=>{room?.dispose();graphView?.dispose();});
    const events=()=>run?.events||[];
    let page=0;
    const pageSize=60;
    const readEvents=book=>events().filter(e=>e.book===book);
    const eventText=e=>{
      const who=e.seat?seatName(e.seat)+' · ':'';
      if(e.kind==='read'||e.kind==='verify')return who+(e.kind==='read'?'調閱':'核對引文')+' '+(e.book==='wiki'?'LLM Wiki':'新聞節點')+' '+e.ids.join('、');
      if(e.kind==='brief')return who+'交付簡報給'+(e.recipient?seatName(e.recipient):'隊友');
      if(e.kind==='speech')return who+e.claim+(e.target?' 回應 '+e.target:' 立論');
      if(e.kind==='stage')return '進入'+phaseName(e.phase);
      if(e.kind==='decision')return winners[e.winner];
      if(e.kind==='turn_end')return who+({done:'完成',failed:'失敗',cancelled:'停止',interrupted:'中斷'}[e.status]||e.status);
      return who+'開始'+phaseName(e.phase);
    };
    function switchTab(which){
      for(const key of ['source','observer']){
        $(key+'Tab').setAttribute('aria-selected',String(which===key));$(key+'Tab').tabIndex=which===key?0:-1;$(key+'Pane').hidden=which!==key;
      }
    }
    function openBook(book,event=null,node=null){
      currentBook=book;pinned=event;chosen=node;page=0;
      $('bookSearch').value='';
      $('bookScope').value=event||(!previewStock&&!run?.instrument&&run)?'hearing':'library';
      if(!$('galaxy').open)$('galaxy').showModal();
      drawGalaxy(true);
    }
    function drawGalaxy(locate=false){
      if(!run)$('bookScope').value='library';
      const sealed=$('bookScope').value==='hearing';
      $('bookScope').options[1].disabled=!run;
      const packet=(sealed?run.packet:previewPacket)||{sources:[],context:[]};
      const {nodes,links}=graph(packet,currentBook);
      const recent=(sealed&&pinned)||readEvents(currentBook).at(-1),keys=new Set(recent?.ids||[]);
      if(!sealed&&recent&&run?.packet){
        const frozen=graph(run.packet,currentBook);
        for(const n of frozen.nodes)if([...n.keys].some(k=>keys.has(k)))keys.add(n.id);
      }
      const matches=n=>keys.has(n.id)||[...n.keys].some(k=>keys.has(k));
      $('galaxyTitle').textContent=currentBook==='wiki'?'LLM Wiki 星圖':'新聞節點星圖';
      const meta=packet.library?.[currentBook],counts=nodes.length+' '+t('節點')+' · '+links.length+' '+t('關聯');
      let basis='';
      if(meta)basis=currentBook==='news'?t('已儲存快照')+' × '+(meta.snapshot_count??0):'L1 v'+(packet.wiki_version??0)+' · L2 × '+nodes.filter(n=>n.layer==='L2').length;
      $('galaxyScope').textContent=[packet.instrument,sealed?t('本庭封存'):t('標的資料庫'),basis,counts,recent&&eventText(recent)].filter(Boolean).join(' · ');
      const plot=$('constellation'),signature=[packet.instrument||previewStock,sealed?run.id:'library',packet.wiki_version,packet.graph_snapshot,currentBook].join('|');
      const contentChanged=!sealed&&graphPacket!==packet;graphPacket=packet;
      const changed=signature!==graphKey||contentChanged;
      if(changed){graphView?.dispose();graphView=null;graphKey=signature;plot.replaceChildren();}
      $('graphNodes').replaceChildren();
      const query=$('bookSearch').value.trim().toLowerCase();
      const match=(n,q)=>[n.label,n.text,n.id,n.kind,n.layer,n.question].some(v=>v?.toLowerCase().includes(q));
      const results=query?nodes.filter(n=>match(n,query)):nodes;
      if(!nodes.some(n=>n.id===chosen))chosen=(nodes.find(matches)||results[0])?.id;
      if(locate&&chosen){const i=results.findIndex(n=>n.id===chosen);if(i>=0)page=Math.floor(i/pageSize);}
      const pages=Math.ceil(results.length/pageSize);
      page=Math.min(page,Math.max(0,pages-1));
      $('bookPage').value=(pages?page+1:0)+' / '+pages+' · '+results.length;
      $('bookPrev').disabled=!page;$('bookNext').disabled=page+1>=pages;
      if(!nodes.length){
        plot.textContent=!sealed&&previewLoading?t('讀取已保存的圖譜…'):!sealed&&previewError?t('圖譜預覽暫時無法讀取：')+previewError:t(sealed?'本庭尚無此類索引節點。':'此標的尚無此類材料。');
        if(!sealed&&previewError){const retry=el('button',t('重試讀取'));retry.onclick=()=>preview(previewStock);plot.append(retry);}
        $('nodeDetail').replaceChildren();return;
      }
      const focus=id=>{chosen=id;const q=$('bookSearch').value.trim().toLowerCase();if(q&&!nodes.some(n=>n.id===id&&match(n,q)))$('bookSearch').value='';drawGalaxy(true);[...$('graphNodes').children].find(n=>n.dataset.node===id)?.focus({preventScroll:true});};
      if(changed||!graphView)graphView=window.ArenaScene?.galaxy(plot,{nodes,links},{selected:chosen,keys,onSelect:focus,scope:signature});
      else graphView.select(chosen,keys);
      for(const n of results.slice(page*pageSize,(page+1)*pageSize)){const button=el('button',[...n.keys].join('、')+' · '+n.label);button.classList.add('raw');button.type='button';button.dataset.node=n.id;button.classList.toggle('hit',matches(n));button.setAttribute('aria-pressed',String(n.id===chosen));button.onclick=()=>focus(n.id);$('graphNodes').append(button);}
      if(!graphView&&nodes.length>300){
        // Draw the full catalog in one canvas when WebGL is unavailable.
        plot.replaceChildren();const canvas=el('canvas');canvas.width=920;canvas.height=480;canvas.className='book-overview';
        const pen=canvas.getContext('2d');if(pen){
          pen.scale(2,2);const points=layout(nodes,links);pen.strokeStyle='#405756';pen.lineWidth=.3;pen.beginPath();
          for(const [a,b] of links){const p=points.get(a),q=points.get(b);pen.moveTo(p.x,p.y);pen.lineTo(q.x,q.y);}pen.stroke();
          for(const n of nodes){const p=points.get(n.id);pen.fillStyle=n.layer==='L2'?'#ccb3df':'#87bdc4';pen.fillRect(p.x,p.y,.9,.9);}
          const point=points.get(chosen);if(point){pen.fillStyle='#ffd591';pen.fillRect(point.x-2,point.y-2,4,4);}
          canvas.onclick=e=>{const rect=canvas.getBoundingClientRect(),x=460*(e.clientX-rect.left)/rect.width,y=240*(e.clientY-rect.top)/rect.height;
            let best=36,id;for(const [key,p] of points){const d=(x-p.x)**2+(y-p.y)**2;if(d<best){id=key;best=d;}}if(id)focus(id);};
        }
        plot.append(canvas);
      }else if(!graphView){plot.replaceChildren();
      const canvas=svg('svg',{viewBox:'0 0 460 240','aria-label':$('galaxyTitle').textContent});
      const positions=layout(nodes,links);
      for(const [a,b] of links){const p=positions.get(a),q=positions.get(b);canvas.append(svg('line',{x1:p.x,y1:p.y,x2:q.x,y2:q.y}));}
      for(const n of nodes){
        const p=positions.get(n.id),g=svg('g',{transform:'translate('+p.x+' '+p.y+')',tabindex:0,role:'button','aria-label':[...n.keys].join(', ')+' '+n.label,class:(matches(n)?'hit ':'')+(n.id===chosen?'selected':'')});
        const key=[...n.keys][0],title=svg('title',{});title.textContent=key+' '+n.label;
        const label=svg('text',{x:8,y:-5});label.textContent=key;g.append(title,svg('circle',{r:matches(n)?6:4}),label);
        const focus=()=>{chosen=n.id;drawGalaxy();};
        g.onclick=focus;g.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();focus();}};canvas.append(g);
      }
      plot.append(canvas);}
      const n=nodes.find(n=>n.id===chosen)||nodes[0];
      const related=packet.sources.filter(s=>(s.revision||s.id)===n.id);
      const excerpts=related.filter(s=>keys.has(s.id));
      const displayed=excerpts.length?excerpts:related;
      const source=displayed[0]||n;
      $('nodeDetail').replaceChildren(el('strong',[...n.keys].join('、')+' · '+n.label));
      if(displayed.length){
        for(const s of displayed)$('nodeDetail').append(el('p',s.id+' · '+s.text));
      }else $('nodeDetail').append(el('p',n.text));
      $('nodeDetail').append(el('small',n.id));
      if(meta&&!run&&toggleMaterial){
        const checked=materials().some(p=>p.book===currentBook&&p.id===n.id);
        const button=el('button',t(checked?'移出開庭材料':'加入開庭材料'));
        button.setAttribute('aria-pressed',String(checked));button.disabled=!checked&&materials().length>=8;
        button.onclick=()=>{toggleMaterial(currentBook,n.id);drawGalaxy();};$('nodeDetail').append(button);
      }
      if(n.published_at)$('nodeDetail').append(el('small',n.published_at));
      for(const cite of n.citations||[])if(cite.quote)$('nodeDetail').append(el('blockquote',cite.quote));
      if(source?.url && (/^https?:\/\//i.test(source.url)||source.url.startsWith('/documents?'))){
        const a=el('a',window.AtlasI18n?.t('開啟來源原文 ↗')||'開啟來源原文 ↗');a.href=source.url;a.target='_blank';a.rel='noopener noreferrer';$('nodeDetail').append(a);
      }
    }
    function flash(node,kind){
      if(!node)return;
      clearTimeout(timers.get(node));node.dataset.action=kind;
      timers.set(node,setTimeout(()=>{delete node.dataset.action;timers.delete(node);},1800));
    }
    function visit(evt){
      const from=document.querySelector('[data-seat="'+evt.seat+'"]');
      const to=evt.book?$(evt.book+'Book'):document.querySelector('[data-seat="'+evt.recipient+'"]');
      if(!from||!to)return;
      flash(from,evt.kind);flash(to,evt.kind);
      room?.visit(evt);
    }
    let chatKey=null;
    function drawChat(){
      const key=[run?.id,(chat.get(run?.id)||[]).length,asking.has(run?.id)].join('|');
      if(key===chatKey)return;
      chatKey=key;
      $('observerMessages').replaceChildren(...(chat.get(run?.id)||[]).map(m=>{
        const p=el('p',m.text);p.className='utterance raw '+m.role;return p;
      }));
      const narrator=run&&(run.seats['pro-lead']||Object.entries(run.seats).find(([id])=>id.startsWith('pro-'))?.[1]);
      $('observerInfo').textContent=run?'讀取本庭事件與公開發言 · '+narrator.runtime+' / '+narrator.model:'選取庭次後可詢問法庭進度。';
      $('observerSend').disabled=!run||asking.has(run.id);
      for(const id of ['observerSend','observerTab'])$(id).setAttribute('aria-busy',String(asking.has(run?.id)));
      $('observerSend').textContent=asking.has(run?.id)?'觀察員查閱中…':'送出';
    }
    $('observerForm').onsubmit=async e=>{
      e.preventDefault();
      const id=run?.id,question=$('observerQuestion').value.trim();if(!id||!question||asking.has(id))return;
      const messages=chat.get(id)||[],history=messages.slice(-6).map(m=>({...m,text:m.text.slice(0,2400)}));
      chat.set(id,messages);asking.add(id);messages.push({role:'user',text:question});$('observerQuestion').value='';drawChat();
      try{const r=await api('/api/arena/observe',{id,question,history});messages.push({role:'assistant',text:r.answer});}
      catch(e){messages.push({role:'assistant',text:'觀察員無法作答：'+e.message});}
      finally{asking.delete(id);if(run?.id===id)drawChat();}
    };
    $('sourceTab').onclick=()=>switchTab('source');$('observerTab').onclick=()=>switchTab('observer');
    for(const key of ['source','observer'])$(key+'Tab').onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const next=e.key==='Home'?'source':e.key==='End'?'observer':key==='source'?'observer':'source';switchTab(next);$(next+'Tab').focus();};
    switchTab('source');
    $('newsBook').onclick=()=>openBook('news');$('wikiBook').onclick=()=>openBook('wiki');
    $('bookSearch').oninput=()=>{page=0;drawGalaxy();};
    $('bookPrev').onclick=()=>{page--;drawGalaxy();};$('bookNext').onclick=()=>{page++;drawGalaxy();};
    $('bookScope').onchange=()=>{pinned=null;chosen=null;page=0;$('bookSearch').value='';drawGalaxy();};
    $('fitBook').onclick=()=>graphView?.reset();
    $('closeGalaxy').onclick=()=>$('galaxy').close();
    $('galaxy').addEventListener('close',()=>{graphView?.dispose();graphView=null;graphKey='';});
    $('constellation').addEventListener('graph-unavailable',()=>{graphView?.dispose();graphView=null;window.ArenaScene.galaxy=()=>null;drawGalaxy();});
    $('galaxy').addEventListener('keydown',e=>{if(e.key==='Escape')$('galaxy').close();});
    let phaseKey='';
    function render(r){
      const changed=(r?.id||'')!==lastRun;
      if(changed){agreed.clear();pinned=null;chosen=null;seen=0;lastRun=r?.id||'';room?.reset();}
      for(const agreement of (window.ArenaMotion?.agreements(r)||[])){if(!changed&&!agreed.has(agreement.key))room?.agree(agreement.seats);agreed.add(agreement.key);}
      run=r;
      if(run)for(const id of ['sourceTab','newsBook','wikiBook'])$(id).removeAttribute('aria-busy');
      if(r?.instrument&&r.instrument!==previewStock)preview(r.instrument);
      room?.packet(previewPacket,graph);
      if($('researchBrief'))$('researchBrief').hidden=!!r;
      const list=events(),log=$('eventLog'),now=r?.phase;
      const nextPhase=JSON.stringify([r?.id,r?.status,now,list.filter(e=>e.kind==='stage').map(e=>e.phase)]);
      if(nextPhase!==phaseKey)$('phaseTrack').replaceChildren(...Object.entries(phases).map(([k,label])=>{
        const n=el('span',label);if(r?.status==='running'&&now===k)n.setAttribute('aria-current','step');
        else if(list.some(ev=>ev.kind==='stage'&&ev.phase===k))n.classList.add('visited');return n;
      }));
      phaseKey=nextPhase;
      const start=r?.status==='running';
      for(const seat of document.querySelectorAll('.seat')){
        const turn=start&&r.turns.findLast(t=>t.seat===seat.dataset.seat&&t.status==='running');
        seat.dataset.state=turn?(turn.task==='brief'?'discuss':turn.task==='research'?'search':'speak'):'idle';
        const note=seat.querySelector('.action-state');if(note){note.dataset.phase=turn?.phase||'';note.textContent=turn?t(phaseName(turn.phase)):'';}
      }
      for(const book of ['news','wiki']){
        const recent=readEvents(book).at(-1),button=$(book+'Book');
        button.title=recent?eventText(recent):'標的資料庫';

      }
      if(!changed || start){
        const fresh=list.filter(e=>e.seq>seen && (e.book||e.recipient) && (!changed || Date.now()-Date.parse(e.at)<2500));
        for(const evt of fresh)visit(evt);
      }
      if(changed||seen!==list.length||!r||!log.childElementCount){
        if(changed||!r||seen>list.length||!seen)log.replaceChildren();
        log.prepend(...list.filter(evt=>changed||!seen||evt.seq>seen).reverse().map(evt=>{
          const li=el('li'),time=el('time',new Date(evt.at).toLocaleTimeString('zh-TW',{hour12:false}));
          li.append(time);
          if(evt.book){const b=el('button',eventText(evt));b.onclick=()=>openBook(evt.book,evt);li.append(b);}
          else li.append(el('span',eventText(evt)));return li;
        }));
        $('sourceIndex').replaceChildren();
        if(!r)previewSummary();
        else {
          for(const book of ['news','wiki']){
            const nodes=graph(r.packet,book).nodes,b=el('button',(book==='news'?'新聞節點':'LLM Wiki')+' · 本庭封存 · '+nodes.length+' 節點');
            b.onclick=()=>{openBook(book);$('bookScope').value='hearing';drawGalaxy();};$('sourceIndex').append(b);
          }
          if(!list.length)log.append(el('li','這個庭次沒有逐事件紀錄。'));
        }
        if($('galaxy').open){if(!pinned && readEvents(currentBook).at(-1)?.seq>seen)chosen=null;drawGalaxy();}
      }
      seen=list.length;
      $('resultBanner').hidden=!r?.decision;
      if(r?.decision)$('resultBanner').textContent=winners[r.decision.winner]+' · 加權票　支持 '+r.decision.weights.pro+' ／ 反對 '+r.decision.weights.con+' ／ 平手 '+r.decision.weights.tie+' ／ 棄權 '+r.decision.weights.abstain;
      drawChat();
    }
    function pane(key){document.body.dataset.mobilePane=document.body.dataset.mobilePane===key?'':key;}
    $('showLibrary').onclick=()=>pane('library');$('showInspector').onclick=()=>pane('sources');
    window.addEventListener('message',e=>{
      if(e.origin!==location.origin||e.source!==parent||!['library','sources'].includes(e.data?.arenaPane))return;
      pane(e.data.arenaPane);
    });
    window.ArenaDiagnostics=()=>room?.state()||{renderer:'fallback'};
    function previewSummary(){
      for(const id of ['sourceTab','newsBook','wikiBook'])$(id).setAttribute('aria-busy',String(previewLoading));
      const box=$('sourceIndex');box.replaceChildren();box.setAttribute('aria-busy',String(previewLoading));$('researchBrief')?.replaceChildren();
      if(previewLoading){box.append(el('p','讀取已保存的圖譜…'),el('progress'));return;}
      if(previewError){box.append(el('p','圖譜預覽暫時無法讀取：'+previewError));const retry=el('button','重試讀取');retry.onclick=()=>preview(previewStock);box.append(retry);return;}
      if(!previewPacket){box.textContent='選取研究標的可預覽現有圖譜；開庭後顯示封存來源。';return;}
      box.append(el('strong',previewStock));
      for(const book of ['news','wiki']){
        const g=graph(previewPacket,book),meta=previewPacket.library?.[book];
        $(book+'BookCount').textContent=g.nodes.length+' 節點 · '+g.links.length+' 關聯';
        const b=el('button',(book==='news'?'新聞節點':'LLM Wiki')+' · '+g.nodes.length+(meta?' / '+meta.total:'')+' 節點 · '+g.links.length+' 關聯');b.onclick=()=>openBook(book);box.append(b);
      }
      box.append(el('p','書堆包含此標的的新聞、已儲存的關聯與 L1／L2。開庭時依題目選材，也可自行指定八筆。'));
      const brief=$('researchBrief');if(!brief)return;
      brief.append(el('h3','最新儲存版本'),el('small','L1 v'+(previewPacket.wiki_version??0)+' · '+new Date(previewPacket.as_of).toLocaleString()));
      const opinions=graph(previewPacket,'wiki').nodes.filter(n=>!['ArticleRevision','news','document'].includes(n.kind)).slice(0,3);
      if(!opinions.length)brief.append(el('p','此股票尚無已保存的觀點。'));
      for(const n of opinions){const b=el('button',n.label);b.className='opinion-preview raw';b.onclick=()=>openBook('wiki',null,n.id);brief.append(b);}
    }
    async function preview(stock){
      const epoch=++previewEpoch;previewPacket=null;previewStock=stock;previewError='';previewLoading=!!stock;
      room?.packet(null,graph);if($('galaxy').open)drawGalaxy();
      if(!run)previewSummary();if(!stock)return;
      try{const packet=await api('/api/arena/library?'+new URLSearchParams({instrument:stock}));if(epoch!==previewEpoch)return;if(!Array.isArray(packet.sources)||!Array.isArray(packet.context))throw Error('資料格式不完整');previewPacket=packet;previewLoading=false;room?.packet(packet,graph);if(!run)previewSummary();if($('galaxy').open)drawGalaxy();}
      catch(error){if(epoch!==previewEpoch)return;previewLoading=false;previewError=error.message;if(!run)previewSummary();if($('galaxy').open)drawGalaxy();}
    }
    return {render,preview,phaseName,arrive:(id,p)=>room?.arrive(id,p),dropPoint:(x,y)=>room?.dropPoint(x,y),seats:()=>room?.seats(),resetSeats:()=>room?.reset()};
  }
  return {figure,graph,mount};
})();
