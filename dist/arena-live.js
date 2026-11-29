'use strict';
window.ArenaLive = (() => {
  const phases={prepare:'資料準備',opening:'立論',rebuttal:'攻防',regroup:'隊內重整',deepen:'深化',closing:'總答辯',awaiting_review:'等待評審',judge:'裁決'};
  const winners={pro:'支持方優勝',con:'反對方優勝',tie:'雙方平手',undecided:'未決出優勝方'};
  const NS='http://www.w3.org/2000/svg';
  const $=id=>document.getElementById(id);
  const el=(tag,text)=>{const node=document.createElement(tag);if(text!=null)node.textContent=text;return node;};
  const svg=(tag,attrs)=>{const n=document.createElementNS(NS,tag);for(const [key,v] of Object.entries(attrs))n.setAttribute(key,v);return n;};
  function figure(role,appearance,seat){
    const person=el('span');person.className='figure '+role;person.setAttribute('aria-hidden','true');
    const body=el('img');body.src='/arena-models/atelier-'+window.ArenaModels.appearance(role,appearance,seat)+'.png';body.alt='';
    person.append(body);return person;
  }
  // Nodes and links are drawn only when the sealed hearing records them.
  function graph(packet,book){
    if(packet.library?.[book]){const g=packet.library[book];return {nodes:g.nodes.map(n=>({...n,keys:new Set([n.kind==='news'?'News':'L1'])})),links:g.links};}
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
    // Deterministic force layout holds positions when another read arrives.
    const point=new Map(nodes.map((n,i)=>[n.id,{x:230+Math.cos(i*2.4)*Math.sqrt(i+1)*19,y:120+Math.sin(i*2.4)*Math.sqrt(i+1)*12}]));
    for(let step=0;step<85;step++){
      const forces=new Map(nodes.map(n=>[n.id,{x:0,y:0}]));
      function force(a,b,k){const p=point.get(a),q=point.get(b),x=p.x-q.x,y=p.y-q.y,d=Math.max(1,Math.hypot(x,y));
        const f=k(d);forces.get(a).x+=x/d*f;forces.get(a).y+=y/d*f;forces.get(b).x-=x/d*f;forces.get(b).y-=y/d*f;}
      for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++)force(nodes[i].id,nodes[j].id,d=>330/(d*d+1));
      for(const [a,b] of links)force(a,b,d=>(57-d)*.045);
      for(const [id,p] of point){const f=forces.get(id);p.x=Math.max(15,Math.min(445,p.x+f.x+(230-p.x)*.002));p.y=Math.max(15,Math.min(225,p.y+f.y+(120-p.y)*.004));}
    }
    return point;
  }
  function mount({api,seatName}){
    let run=null,currentBook='news',pinned=null,chosen=null,seen=0,lastRun='',previewPacket=null,previewEpoch=0,previewStock='',previewLoading=false,previewError='';
    const phaseName=key=>phases[key]||({scout:'立論',challenger:'駁論',planner:'深化',lead:'總答辯'})[key]||key;
    const chat=new Map(),asking=new Set(),timers=new Map(),agreed=new Set();
    const room=window.ArenaScene?.mount();let graphView=null,graphKey='';
    window.addEventListener('pagehide',()=>{room?.dispose();graphView?.dispose();});
    const events=()=>run?.events||[];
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
      currentBook=book;pinned=event;chosen=node;
      if(!$('galaxy').open)$('galaxy').showModal();
      drawGalaxy();
    }
    function drawGalaxy(){
      const packet=run?.packet||previewPacket||{sources:[],context:[]};
      const {nodes,links}=graph(packet,currentBook);
      const recent=pinned||readEvents(currentBook).at(-1),keys=new Set(recent?.ids||[]);
      const matches=n=>[...n.keys].some(k=>keys.has(k));
      $('galaxyTitle').textContent=currentBook==='wiki'?'LLM Wiki 星圖':'新聞節點星圖';
      $('galaxyScope').textContent=(currentBook==='wiki'?'L1 v'+(packet.wiki_version??'—'):'圖譜快照 '+(packet.graph_snapshot?.slice(0,8)||'—'))+(run?' · 本庭封存 ':' · 開庭前預覽（開庭時重新封存） ')+nodes.length+' 節點 / '+links.length+' 關聯'+(recent?' · '+eventText(recent):'');
      if(packet.library){const g=packet.library[currentBook];$('galaxyScope').textContent=packet.instrument+' · '+(currentBook==='wiki'?'L1 v'+(packet.wiki_version??0):'本機資料')+' · '+nodes.length+' / '+g.total+' 節點 · '+links.length+' 關聯';}
      const plot=$('constellation');const signature=JSON.stringify([packet.instrument,packet.as_of,currentBook,nodes.map(n=>n.id),links]);
      if(signature!==graphKey){graphView?.dispose();graphView=null;graphKey=signature;plot.replaceChildren();}
      $('graphNodes')?.replaceChildren();
      if(!nodes.length){plot.textContent=previewLoading&&!run?'讀取已保存的圖譜…':previewError&&!run?'圖譜預覽暫時無法讀取：'+previewError:'本庭尚無此類索引節點。';if(previewLoading&&!run)plot.append(el('progress'));if(previewError&&!run){const retry=el('button','重試讀取');retry.onclick=()=>preview(previewStock);plot.append(retry);}$('nodeDetail').replaceChildren();return;}
      if(!nodes.some(n=>n.id===chosen))chosen=(nodes.find(matches)||nodes[0]).id;
      const focus=id=>{chosen=id;drawGalaxy();[...($('graphNodes')?.children||[])].find(n=>n.dataset.node===id)?.focus({preventScroll:true});};
      if(!graphView)graphView=window.ArenaScene?.galaxy(plot,{nodes,links},{selected:chosen,keys,onSelect:focus});
      else graphView.select(chosen,keys);
      for(const n of nodes){const button=el('button',[...n.keys].join('、')+' · '+n.label);button.classList.add('raw');button.type='button';button.dataset.node=n.id;button.classList.toggle('hit',matches(n));button.setAttribute('aria-pressed',String(n.id===chosen));button.onclick=()=>focus(n.id);$('graphNodes')?.append(button);}
      if(!graphView){plot.replaceChildren();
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
      const n=nodes.find(n=>n.id===chosen);
      const related=packet.sources.filter(s=>(s.revision||s.id)===n.id);
      const excerpts=related.filter(s=>keys.has(s.id));
      const displayed=excerpts.length?excerpts:related;
      const source=displayed[0]||n;
      $('nodeDetail').replaceChildren(el('strong',[...n.keys].join('、')+' · '+n.label));
      if(displayed.length){
        for(const s of displayed)$('nodeDetail').append(el('p',s.id+' · '+s.text));
      }else $('nodeDetail').append(el('p',n.text));
      $('nodeDetail').append(el('small',n.id));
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
    $('closeGalaxy').onclick=()=>$('galaxy').close();
    $('galaxy').addEventListener('close',()=>{graphView?.dispose();graphView=null;graphKey='';});
    $('constellation').addEventListener('graph-unavailable',()=>{graphView?.dispose();graphView=null;window.ArenaScene.galaxy=()=>null;drawGalaxy();});
    $('galaxy').addEventListener('keydown',e=>{if(e.key==='Escape')$('galaxy').close();});
    function render(r){
      const changed=(r?.id||'')!==lastRun;
      if(changed){agreed.clear();pinned=null;chosen=null;seen=0;lastRun=r?.id||'';room?.reset();}
      for(const agreement of (window.ArenaMotion?.agreements(r)||[])){if(!changed&&!agreed.has(agreement.key))room?.agree(agreement.seats);agreed.add(agreement.key);}
      room?.packet(r?.packet||previewPacket,graph);
      run=r;
      if($('researchBrief'))$('researchBrief').hidden=!!r;
      const list=events(),log=$('eventLog'),now=r?.phase;
      $('phaseTrack').replaceChildren(...Object.entries(phases).map(([k,label])=>{
        const n=el('span',label);if(r?.status==='running'&&now===k)n.setAttribute('aria-current','step');
        else if(list.some(ev=>ev.kind==='stage'&&ev.phase===k))n.classList.add('visited');return n;
      }));
      const start=r?.status==='running';
      for(const seat of document.querySelectorAll('.seat')){
        const turn=start&&r.turns.findLast(t=>t.seat===seat.dataset.seat&&t.status==='running');
        seat.dataset.state=turn?(turn.task==='brief'?'discuss':turn.task==='research'?'search':'speak'):'idle';
        const note=seat.querySelector('.action-state');if(note)note.textContent=turn?phaseName(turn.phase):'';
      }
      for(const book of ['news','wiki']){
        const recent=readEvents(book).at(-1),button=$(book+'Book');
        button.title=recent?eventText(recent):'開啟本庭封存的來源星圖';

      }
      if(!changed || start){
        const fresh=list.filter(e=>e.seq>seen && (e.book||e.recipient) && (!changed || Date.now()-Date.parse(e.at)<2500));
        for(const evt of fresh)visit(evt);
      }
      if(changed||seen!==list.length||!r||!log.childElementCount){
        log.replaceChildren(...list.slice().reverse().map(evt=>{
          const li=el('li'),time=el('time',new Date(evt.at).toLocaleTimeString('zh-TW',{hour12:false}));
          li.append(time);
          if(evt.book){const b=el('button',eventText(evt));b.onclick=()=>openBook(evt.book,evt);li.append(b);}
          else li.append(el('span',eventText(evt)));return li;
        }));
        $('sourceIndex').replaceChildren();
        if(!r)previewSummary();
        else {
          for(const book of ['news','wiki']){
            const nodes=graph(r.packet,book).nodes,b=el('button',(book==='news'?'新聞節點':'LLM Wiki')+' · '+nodes.length+' 節點');
            b.onclick=()=>openBook(book);$('sourceIndex').append(b);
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
      box.append(el('p','顯示最近新聞與近期觀點的相鄰節點；完整資料可至 News / LLM Wiki。'),el('p','新聞關聯僅來自最新保存的快照。'));
      const brief=$('researchBrief');if(!brief)return;
      brief.append(el('h3','最新儲存版本'),el('small','L1 v'+(previewPacket.wiki_version??0)+' · '+new Date(previewPacket.as_of).toLocaleString()));
      const opinions=graph(previewPacket,'wiki').nodes.filter(n=>!['ArticleRevision','news','document'].includes(n.kind)).slice(0,3);
      if(!opinions.length)brief.append(el('p','此股票尚無已保存的觀點。'));
      for(const n of opinions){const b=el('button',n.label);b.className='opinion-preview raw';b.onclick=()=>openBook('wiki',null,n.id);brief.append(b);}
    }
    async function preview(stock){
      const epoch=++previewEpoch;previewPacket=null;previewStock=stock;previewError='';previewLoading=!!stock;
      if(!run){room?.packet(null,graph);if($('galaxy').open)drawGalaxy();}
      if(!run)previewSummary();if(!stock)return;
      try{const packet=await api('/api/arena/library?'+new URLSearchParams({instrument:stock}));if(epoch!==previewEpoch)return;if(!Array.isArray(packet.sources)||!Array.isArray(packet.context))throw Error('資料格式不完整');previewPacket=packet;previewLoading=false;if(!run){room?.packet(packet,graph);previewSummary();if($('galaxy').open)drawGalaxy();}}
      catch(error){if(epoch!==previewEpoch)return;previewLoading=false;previewError=error.message;if(!run){previewSummary();if($('galaxy').open)drawGalaxy();}}
    }
    return {render,preview,phaseName,arrive:(id,p)=>room?.arrive(id,p),dropPoint:(x,y)=>room?.dropPoint(x,y),seats:()=>room?.seats(),positions:p=>room?.placements(p),move:(id,dx,dz)=>room?.move(id,dx,dz)};
  }
  return {figure,graph,mount};
})();
