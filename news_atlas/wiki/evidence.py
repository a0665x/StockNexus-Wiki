"""Stock-scoped graph evidence and cached, observed market response. No network calls."""
import json
import sqlite3
from contextlib import closing
from pathlib import Path
from ..graph_storage import select
from ..exploration import settings as exploration_settings
from ..relation_settings import settings as relation_settings
from ..price_lens import measurements
from .workbench import news_day

OPTION_KEYS=('coverage_level','include_vix','workers','reasoning_effort','languages','evidence_size','strategy','graph_edges','graph_settings','price_horizon','settings_version','graph_selection','graph_universe','graph_context_revisions')
TOPICS=('revenue','operations','costs','market','trading','other')

def graph_options(value=None):
    value={} if value is None else value
    if not isinstance(value,dict) or set(value)-{'relation_settings','exploration'}:raise ValueError('無效 Graph 設定')
    return {'relation_settings':relation_settings(value.get('relation_settings')),'exploration':exploration_settings(value.get('exploration'))}

def selected_graph_rows(news,ident,selection,dates=None):
    if not isinstance(selection,dict) or not isinstance(selection.get('ticker'),str) or selection.get('ticker','').upper()!=ident.split(':',1)[1]:raise ValueError('請在新聞圖譜選取同一股票的 root 星河')
    trees=selection.get('trees',[])
    if not isinstance(trees,list) or not 1<=len(trees)<=10:raise ValueError('請先點選新聞圖譜的 node，展開 root 星河後再使用此方式')
    wanted=set()
    for tree in trees:
        if not isinstance(tree,dict) or not isinstance(tree.get('root_id'),str) or len(tree['root_id'])>150 or not isinstance(tree.get('title',''),str) or len(tree.get('title',''))>1000:raise ValueError('無效 root')
        articles=tree.get('articles',[])
        if not isinstance(articles,list) or not 1<=len(articles)<=150:raise ValueError('無效 root 文章範圍')
        for a in articles:
            if not isinstance(a,dict) or a.get('provider') not in ('google','yahoo','massive') or not isinstance(a.get('id'),str) or len(a['id'])>100:raise ValueError('無效 root 新聞識別')
            wanted.add((a['provider'],a['id']))
    store=select(news,ident.split(':',1)[1])
    rows=[]
    with store.connection() as db:
        for provider,ident in sorted(wanted):
            row=db.execute('SELECT payload FROM articles WHERE provider=? AND id=?',(provider,ident)).fetchone()
            if not row:raise ValueError('此 root 有新聞不在指定股票 DB；請重新搜尋並選取星河')
            a=json.loads(row[0])
            if dates and not dates['start']<=news_day(a.get('published_at'))<=dates['end']:continue
            rows.append(a)
    return rows

def root_groups(rows,config):
    selection=config.get('graph_selection')
    if selection:
        remaining={(a['provider'],a['id']):a for a in rows}
        for tree in selection['trees']:
            group=[]
            for key in tree['articles']:
                a=remaining.pop((key['provider'],key['id']),None)
                if a:group.append(a)
            if group:yield group
        if remaining:raise ValueError('工作證據超出已選取星河')
        return
    raise ValueError('請重新選取新聞圖譜的 root 星河；不再自動建立其他樹')

def bounded_groups(groups,*,max_articles=None,anchor=None):
    # Root segments bound output work as well as input bytes. A shared anchor
    # consumes capacity in every segment; no evidence is silently truncated.
    for tree_index,group in enumerate(groups):
        seed=[anchor] if anchor else []
        seed_size=sum(len(json.dumps(a,ensure_ascii=False)) for a in seed)
        chunks=[];part=list(seed);size=seed_size
        for a in group:
            if anchor and a['revision_id']==anchor['revision_id']:continue
            length=len(json.dumps(a,ensure_ascii=False))
            full=max_articles is not None and len(part)>=max_articles
            if len(part)>len(seed) and (size+length>65000 or full):
                chunks.append(part);part=list(seed);size=seed_size
            part.append(a);size+=length
        if part:chunks.append(part)
        for i,chunk in enumerate(chunks):yield chunk,{'group':tree_index+1,'articles':len(group),'part':i+1,'parts':len(chunks)}

def citation_sources(news, instrument, articles):
    """Count distinct cited articles and named publishers, never feed providers.

    Older immutable Wiki captures lack the publisher. Only accept a matching
    revision in this stock's index, and never create a store during a read.
    """
    from ..graph_storage import GraphRepository, ticker_name
    from .store import capture

    rows = [a for a in articles if a.get('provider') in ('google', 'yahoo', 'massive')]
    names = {a['revision_id']: a.get('publisher') for a in rows}
    missing = [a for a in rows if not names[a['revision_id']]]
    if missing and ':' in instrument and not instrument.startswith(('RESEARCH:', 'PROJECT:')):
        symbol = ticker_name(instrument.split(':', 1)[1])
        path = (news.data_root / 'graph' / symbol / 'news-atlas.sqlite3'
                if isinstance(news, GraphRepository) else Path(news.path))
        if path.is_file():
            try:
                with closing(sqlite3.connect(path.resolve().as_uri() + '?mode=ro', uri=True, timeout=.15)) as db:
                    for article in missing:
                        found = db.execute('SELECT payload FROM articles WHERE provider=? AND id=?',
                                           (article['provider'], article['id'])).fetchone()
                        if not found:
                            continue
                        original = capture(json.loads(found[0]))
                        if original['revision_id'] == article['revision_id']:
                            names[article['revision_id']] = original.get('publisher')
            except (sqlite3.Error, ValueError, TypeError):
                # Optional provenance must not make the citation itself unreadable.
                pass
    publishers = {name.strip().casefold(): name.strip() for name in names.values() if name and name.strip()}
    return {'articles': len({a['id'] for a in rows}), 'publishers': sorted(publishers.values()),
            'unknown': sum(not name for name in names.values())}


def cached_market(news,ident,rows,horizon=3):
    if ident.startswith('RESEARCH:'):
        from .workspaces import inputs
        definition=inputs(news.path.parent,ident)
        ident=definition['stock']
        if not ident:return {}
    store=select(news,ident.split(':',1)[1]);path=Path(str(store.path)+'.prices.sqlite3')
    result={a['revision_id']:{'ticker':ident.split(':',1)[1],'horizon':horizon,'mean_return':None,'status':'unavailable','available_sessions':0,'required_sessions':horizon,'method':'mean_forward_close_return_v1'} for a in rows}
    if not path.exists():return result
    with closing(sqlite3.connect(path.resolve().as_uri()+'?mode=ro',uri=True)) as db:
        try:series=db.execute('SELECT payload FROM series ORDER BY fetched ASC').fetchall()
        except sqlite3.OperationalError:return result
    for record in series:
        value=json.loads(record[0]);bars=value.get('bars',[])
        # Never reuse another symbol or an unidentifiable old cache payload.
        if value.get('ticker')!=ident.split(':',1)[1] or not bars:continue
        import datetime as dt,math
        if any(not isinstance(b.get('close'),(int,float)) or not math.isfinite(b['close']) or b['close']<=0 for b in bars):continue
        bars=sorted(bars,key=lambda b:b['date'])
        # Separate incomplete cache segments; do not count a gap as one trading day.
        segments=[];segment=[]
        for b in bars:
            if segment and (dt.date.fromisoformat(b['date'])-dt.date.fromisoformat(segment[-1]['date'])).days>5:segments.append(segment);segment=[]
            segment.append(b)
        if segment:segments.append(segment)
        for segment in segments:
            first=dt.date.fromisoformat(segment[0]['date'])
            eligible=[a for a in rows if a.get('published_precision')!='date' and a.get('published_at') and first<=dt.date.fromisoformat(a['published_at'][:10])<=dt.date.fromisoformat(segment[-1]['date'])]
            obs=measurements([dict(id=a['revision_id'],published_at=a['published_at']) for a in eligible],segment)
            for revision,o in obs.items():
                measured=o['returns'][str(horizon)]
                if measured is None and result[revision]['mean_return'] is not None:continue
                available=sum(b['date']>o['baseline_date'] for b in segment) if o['baseline_date'] else 0
                result[revision].update(mean_return=measured,status='observed' if measured is not None else 'pending',baseline_date=o['baseline_date'],baseline_close=o['baseline_close'],as_of=segment[-1]['date'],fetched_at=value.get('fetched_at'),available_sessions=min(horizon,available))
    return result

def topic(node):
    explicit=node.get('assessment',{}).get('topic')
    if explicit in TOPICS:return explicit
    text=(node.get('title','')+' '+node.get('summary','')).lower()
    import re
    for key,pattern in [('revenue',r'revenue|earnings|營收|業績|財報|獲利'),('costs',r'cost|expense|成本|支出|資本支出'),('operations',r'production|supply|cloud|product|生產|供應|營運|產品|雲端'),('trading',r'trading|buy|sell|交易|買進|賣出'),('market',r'stock|share price|股價|市場')]:
        if re.search(pattern,text):return key
    return 'other'
