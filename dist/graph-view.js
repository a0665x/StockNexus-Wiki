/* Pure view selection: no network calls, no relation inference in the browser. */
(function (root) {
  const providers = ['google', 'yahoo', 'massive'];
  const pair = edge => [edge.source, edge.target].sort().join(':');
  function groups(payload) {
    if (payload.source_graphs) return payload.source_graphs;
    const out = {};
    for (const p of providers) {
      const articles = (payload.articles || []).filter(a => a.source.provider === p);
      const ids = new Set(articles.map(a => a.id));
      out[p] = { articles, relations: (payload.relations || []).filter(r => ids.has(r.source) && ids.has(r.target)), total_articles: articles.length };
    }
    return out;
  }
  function select(payload, selected, separate = false) {
    const sourceGraphs = groups(payload), available = selected.filter(p => sourceGraphs[p]);
    const picked = Object.fromEntries(available.map(p => [p,sourceGraphs[p].articles]));
    const nodes = new Map(), edges = new Map();
    for (const p of available) {
      const ids = new Set(picked[p].map(a => a.id));
      for (const a of picked[p]) {
        const id = separate ? `${p}::${a.id}` : a.id;
        if (!nodes.has(id)) nodes.set(id, { ...a, id, article_id: a.id, display_provider: p, display_sources: [p] });
        else {
          const existing=nodes.get(id);existing.display_sources.push(p);
          if(a.source_tags!==undefined)existing.source_tags=mergeTags(existing.source_tags||[],a.source_tags);
          existing.symbols=[...new Set([...(existing.symbols||[]),...(a.symbols||[])])];
          const entities=new Map((existing.entities||[]).map(e=>[e.id,e]));
          for(const e of a.entities||[])if(!entities.has(e.id)||e.method==='provider_ticker')entities.set(e.id,e);
          existing.entities=[...entities.values()];
          const channels=new Map((existing.channels||[]).map(c=>[c.id,c]));
          for(const c of a.channels||[])if(!channels.has(c.id)||c.score>channels.get(c.id).score)channels.set(c.id,c);
          existing.channels=[...channels.values()].sort((a,b)=>b.score-a.score);
          existing.primary_channel=existing.channels[0]?.id || 'other';
          existing.origins=[...new Map([...(existing.origins||[existing.source]),...(a.origins||[a.source])].map(origin=>[JSON.stringify(origin),origin])).values()];
        }
      }
      for (const r of sourceGraphs[p].relations || []) {
        if (!ids.has(r.source) || !ids.has(r.target)) continue;
        const key = separate ? `${p}:${pair(r)}` : pair(r);
        if (!edges.has(key)) edges.set(key, { ...r, id: key, raw_relation: r, scope: p, source_relations:[{provider:p,relation:r}],
          source: separate ? `${p}::${r.source}` : r.source, target: separate ? `${p}::${r.target}` : r.target });
        else edges.get(key).source_relations.push({provider:p,relation:r});
      }
    }
    if (!separate) {
      for (const r of payload.cross_relations || payload.relations || []) {
        if (r.cross_sources && !r.cross_sources.every(p=>selected.includes(p))) continue;
        if (!nodes.has(r.source) || !nodes.has(r.target) || edges.has(pair(r))) continue;
        edges.set(pair(r), { ...r, id: pair(r), raw_relation: r, scope: 'cross' });
      }
    }
    return { articles: [...nodes.values()], relations: [...edges.values()], counts: Object.fromEntries(available.map(p => [p, picked[p].length])) };
  }
  function snapshot(payload, view, selected, separate, search, positions = []) {
    const sourceGraphs = groups(payload), out = {};
    for (const p of selected) {
      const visible = new Set(view.articles.filter(a => a.display_sources.includes(p)).map(a => a.article_id));
      out[p] = { articles: (sourceGraphs[p]?.articles || []).filter(a => visible.has(a.id)),
        relations: (sourceGraphs[p]?.relations || []).filter(r=>visible.has(r.source)&&visible.has(r.target)) };
    }
    const savedIds=new Set(Object.values(out).flatMap(g=>g.articles.map(a=>a.id)));
    return { search, view: { sources: selected, separate, positions }, source_graphs: out,
      cross_relations: separate?[]:(payload.cross_relations || payload.relations || []).filter(r=>(!r.cross_sources||r.cross_sources.every(p=>selected.includes(p)))&&savedIds.has(r.source)&&savedIds.has(r.target)) };
  }
  function linkStyle(edge, measuredLength) {
    const cross=edge.scope==='cross';
    const fallback=edge.type==='shared_entity'?45:80;
    return {distance:cross?Math.max(120,fallback*2):Number.isFinite(measuredLength)?Math.max(10,Math.min(1000,measuredLength)):fallback,strength:cross?.025:.14};
  }
  function mergeTags(...groups){return [...new Map(groups.flat().map(t=>[JSON.stringify([t.id,t.provider,t.field,t.domain||'']),t])).values()];}
  function sourceTagGroups(rows){
    const tags=new Map();for(const row of rows)for(const tag of new Map((row.source_tags||[]).map(t=>[t.id,t])).values()){
      if(!tags.has(tag.id))tags.set(tag.id,{...tag,count:0});tags.get(tag.id).count++;
    }
    return [...tags.values()].sort((a,b)=>a.label.localeCompare(b.label)||a.id.localeCompare(b.id));
  }
  const DEFAULT_SETTINGS={internalMin:.5,crossMin:.5,depth:2,branchLimit:6,pathMin:.4,maxNodes:150};
  function settings(value={}) {
    const out={};for(const [k,min,max,integer] of [['internalMin',0,1],['crossMin',0,1],['depth',1,6,true],['branchLimit',1,12,true],['pathMin',0,1],['maxNodes',1,150,true]]){
      const n=Number(value[k]);out[k]=Number.isFinite(n)&&value[k]!==undefined?Math.max(min,Math.min(max,integer?Math.round(n):n)):DEFAULT_SETTINGS[k];
    }return out;
  }
  const endpoint=value=>typeof value==='object'?value.id:value;
  const identity=e=>e.id||[endpoint(e.source),endpoint(e.target)].sort().join(':');
  function filterEdges(edges,options={}) {const cfg=settings(options);return edges.filter(e=>(Number(e.weight)||0)>=(e.scope==='cross'?cfg.crossMin:cfg.internalMin));}
  // Breadth-first expansion, deterministic strongest branches first. Scores multiply along a path;
  // these are heuristic display scores, not probabilities or causal attribution.
  function traceIndex(edges) {
    const adj=new Map();
    for(const edge of edges){const a=endpoint(edge.source),b=endpoint(edge.target);for(const [from,to] of [[a,b],[b,a]]){if(!adj.has(from))adj.set(from,[]);adj.get(from).push({to,edge});}}
    for(const list of adj.values())list.sort((a,b)=>(b.edge.weight||0)-(a.edge.weight||0)||identity(a.edge).localeCompare(identity(b.edge)));
    return adj;
  }
  function trace(edges,rootId,options={},barriers=new Set(),index=null) {
    const cfg=settings(options),nodes=new Map(),chosen=new Set();
    if(rootId==null)return {nodes,edges:chosen,truncated:false};
    const adj=index||traceIndex(edges);
    nodes.set(rootId,{depth:0,strength:1,parent:null});let frontier=[rootId],truncated=false;
    for(let depth=1;depth<=cfg.depth&&frontier.length;depth++){
      const next=[];
      frontier.sort((a,b)=>nodes.get(b).strength-nodes.get(a).strength||String(a).localeCompare(String(b)));
      for(const id of frontier){let branches=0;for(const {to,edge} of adj.get(id)||[]){
        const strength=nodes.get(id).strength*Math.max(0,Math.min(1,Number(edge.weight)||0));
        if(strength<cfg.pathMin||nodes.has(to)||barriers.has(to))continue;
        if(branches>=cfg.branchLimit){truncated=true;break;}
        if(nodes.size>=cfg.maxNodes){truncated=true;break;}
        nodes.set(to,{depth,strength,parent:id,edge:identity(edge)});chosen.add(identity(edge));next.push(to);branches++;
      }}frontier=next;
    }return {nodes,edges:chosen,truncated};
  }
  function traceMany(edges,roots,options={},index=null) {
    roots=[...new Set(roots)].slice(0,10);const nodes=new Map(),chosen=new Set(),trees=[];
    const adj=roots.length?(index||traceIndex(edges)):null;
    for(const root of roots){const tree=trace(edges,root,options,new Set(roots.filter(id=>id!==root)),adj);trees.push({root,...tree});
      for(const [id,hit] of tree.nodes){const old=nodes.get(id),memberships=[...(old?.memberships||[]),root],parents=[...(old?.parents||[]),...(hit.parent==null?[]:[hit.parent])];nodes.set(id,{...(!old||hit.depth<old.depth?hit:old),memberships,parents:[...new Set(parents)]});}
      for(const id of tree.edges)chosen.add(id);
    }return {nodes,edges:chosen,roots,trees,truncated:trees.some(t=>t.truncated)};
  }
  // One immutable view revision per cache; at most 16 bounded forests, never all queries.
  // Callers replace the edge array whenever edges/weights change. Results are read-only.
  function createTraceCache() {
    let current=null,configKey='',index=null;const results=new Map();
    return (edges,roots,options={})=>{
      const cfg=settings(options),nextConfig=JSON.stringify(cfg);
      if(current!==edges){current=edges;index=null;results.clear();}
      if(configKey!==nextConfig){configKey=nextConfig;results.clear();}
      const ids=[...new Set(roots)].slice(0,10),key=JSON.stringify(ids);
      if(results.has(key)){const hit=results.get(key);results.delete(key);results.set(key,hit);return hit;}
      if(ids.length&&!index)index=traceIndex(edges);
      const result=traceMany(edges,ids,cfg,index);results.set(key,result);
      if(results.size>16)results.delete(results.keys().next().value);
      return result;
    };
  }
  // Pure runtime lookup: never fetch, navigate, filter nodes, or mutate the graph.
  // This orders the evidence drawer only. It never adds or changes graph edges.
  function distinctSummary(row){
    const normalize=text=>String(text||'').normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]/gu,'');
    const title=normalize(row.title),publisher=normalize(row.source?.publisher),summary=normalize(row.summary);
    if(!summary||summary===title||summary===title+publisher||title===summary+publisher)return '';
    return row.summary;
  }
  const genericTerms=new Set('the about after against all and are amid billion before can could company companies corp ets for from has have how inc into its market million more new news now off over price report reports says share shares stock stocks that their this today what when why will with yahoo finance group'.split(' '));
  // Older feeds sometimes supply only the ticker as the entity label.
  const issuerTerms={TSLA:['tesla','特斯拉'],TSM:['tsmc','台積電','台积电'],NVDA:['nvidia','輝達','英偉達','英伟达']};
  function headlineTerms(row,omit){
    let raw=String(row.title||'').normalize('NFKC').toLowerCase();
    const terms=new Map();
    for(const alias of omit)if(/[\p{Script=Han}]/u.test(alias))raw=raw.replaceAll(alias,' ');
    for(const word of raw.match(/[\p{Script=Han}]+|[a-z0-9]{3,}/gu)||[]){
      if(omit.has(word)||genericTerms.has(word))continue;
      if(/^[a-z0-9]/.test(word)){
        const key=word.length>4?word.replace(/s$/,''):word;
        if(!omit.has(key))terms.set(key,word);
      }else for(let i=0;i<word.length-1;i++){
        const key=word.slice(i,i+2);if(!omit.has(key))terms.set(key,key);
      }
    }
    return terms;
  }
  // Chinese market headlines often use different verbs for the same move.
  // Compare only reported values on existing edges. Never use them as prices.
  function sessionMove(row,company){
    const title=String(row.title||'').normalize('NFKC').replaceAll('盘','盤').replaceAll('后','後');
    const m=title.match(/盤([前後])\s*(上漲|上涨|漲|涨|升|下跌|跌|降)\s*(?:逾|超過|超过|超|約|约|近)?\s*(\d+(?:\.\d+)?)\s*%/u);
    if(!m)return null;
    const issuers=new Set((row.entities||[]).filter(e=>e.field==='title').map(e=>e.id));
    const time=Date.parse(row.published_at);
    const identified=issuers.size===1&&issuers.has(company);
    const timed=row.source?.published_precision!=='date'&&/T\d\d:\d\d/.test(row.published_at)&&Number.isFinite(time);
    return {valid:identified&&timed,time,session:m[1],down:/跌|降/.test(m[2]),percent:Number(m[3])};
  }
  function relatedNews(row,edges,byId,company){
    const omit=new Set([company,...(issuerTerms[company]||[]),...(row.symbols||[]),...(row.entities||[]).flatMap(x=>[x.id,x.label]),row.source?.publisher]
      .filter(Boolean).flatMap(x=>String(x).toLowerCase().split(/[^\p{L}\p{N}]+/u)));
    const terms=headlineTerms(row,omit),move=sessionMove(row,company),result=[];
    for(const edge of edges){
      if(edge.source!==row.id&&edge.target!==row.id)continue;
      const target=byId.get(edge.source===row.id?edge.target:edge.source);if(!target)continue;
      const other=headlineTerms(target,omit);
      const overlap=[...terms.keys()].filter(w=>other.has(w));
      const difference=Date.parse(target.published_at)-Date.parse(row.published_at);
      const days=Number.isFinite(difference)?Math.abs(difference)/86400000:edge.days_apart??Infinity;
      const similarity=2*overlap.length/Math.max(1,other.size+terms.size);
      // A shared ticker or company alone never qualifies as an event.
      const quote=move&&sessionMove(target,company);
      const sameMove=!!(quote&&move.valid&&quote.valid&&move.session===quote.session&&
        move.down===quote.down&&Math.abs(difference)<=3600000&&
        Math.floor(move.time/86400000)===Math.floor(quote.time/86400000)&&Math.abs(move.percent-quote.percent)<=1);
      const candidate=quote?sameMove:overlap.length>=2&&days<=7;
      const differentPublisher=!!target.source?.publisher&&!!row.source?.publisher&&target.source.publisher!==row.source.publisher;
      result.push({edge,target,overlap:overlap.map(w=>terms.get(w)),candidate,sameMove,differentPublisher,similarity,days});
    }
    return result.sort((a,b)=>Number(b.candidate)-Number(a.candidate)||
      Number(b.sameMove)-Number(a.sameMove)||b.similarity-a.similarity||Number(b.differentPublisher)-Number(a.differentPublisher)||a.days-b.days);
  }
  function rankRoots(rows,query,limit=3,hitIds=null){
    const terms=[...new Set(String(query).normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}_.^-]+/gu)||[])].slice(0,20);
    const matchers=terms.map(term=>{
      const escaped=term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),ascii=/^[\x00-\x7f]+$/.test(term);
      const pattern=prefix=>ascii?'(?<![A-Za-z0-9_])'+escaped+(prefix?'[A-Za-z]*':'')+'(?![A-Za-z0-9_])':escaped;
      const exact=new RegExp(pattern(false),'i');
      return {term,exact,expanded:/^[a-z]{4,}$/i.test(term)?new RegExp(pattern(true),'i'):exact};
    });
    const count=Math.max(1,Math.min(10,Math.floor(Number(limit)||3))),matches=[];
    const compare=(a,b)=>b.score-a.score||(a.id<b.id?-1:a.id>b.id?1:0);let matched=0;
    for(const row of rows){
      const fields={title:row.title||'',summary:row.summary||'',symbols:(row.symbols||[]).join(' '),entities:(row.entities||[]).map(x=>(x.id||'')+' '+(x.label||'')).join(' '),topics:(row.topics||[]).map(x=>x.label||'').join(' '),channels:(row.channels||[]).map(x=>x.name||'').join(' ')};
      let score=0;const evidence=[];
      for(const [field,value]of Object.entries(fields)){
        const text=String(value).normalize('NFKC');
        for(const matcher of matchers){
          const hit=text.match(['symbols','entities'].includes(field)?matcher.exact:matcher.expanded);if(!hit)continue;
          const weight={title:8,summary:2,symbols:10,entities:6,topics:3,channels:3}[field];score+=weight;evidence.push({field,term:matcher.term,match:hit[0],score:weight});
        }
      }
      if(score){matched++;hitIds?.add(row.id);const hit={id:row.id,title:row.title,score,evidence};
        if(matches.length<count||compare(hit,matches[matches.length-1])<0){matches.push(hit);matches.sort(compare);if(matches.length>count)matches.pop();}
      }
    }
    return {roots:matches,matched_articles:matched,scanned_articles:rows.length};
  }
  function renderLimit(value=800){const n=Number(value);return Number.isFinite(n)&&n>0?Math.max(100,Math.min(2400,Math.floor(n))):800;}
  // GPU budget only: never mutate the complete search/export payload.
  function renderSlice(view, limit=800, priority=[]) {
    limit=renderLimit(limit);
    const rank=new Map();for(const id of priority)if(!rank.has(id))rank.set(id,rank.size);
    const ordered=view.articles.slice().sort((a,b)=>
      (rank.get(a.id)??Infinity)-(rank.get(b.id)??Infinity)||
      String(b.published_at||'').localeCompare(String(a.published_at||''))||String(a.id).localeCompare(String(b.id)));
    const articles=ordered.slice(0,limit),ids=new Set(articles.map(a=>a.id));
    const relations=[];for(const edge of view.relations){if(ids.has(endpoint(edge.source))&&ids.has(endpoint(edge.target)))relations.push(edge);if(relations.length>=limit*3)break;}
    return {articles,relations};
  }
  const api = { select, snapshot, groups, linkStyle, settings, filterEdges, trace, traceMany, rankRoots, relatedNews, distinctSummary, identity, endpoint, renderSlice, renderLimit, createTraceCache, mergeTags, sourceTagGroups };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AtlasView = api;
})(globalThis);
