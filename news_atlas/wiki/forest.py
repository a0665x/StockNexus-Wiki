"""Deterministic roots covering a date-selected subset of the full News graph.

Rendering budgets/clicked roots are not inputs. Tree members outside the target
interval are frozen context, not completed target evidence.
"""
import datetime as dt
import json
from ..graph_storage import select
from ..graph_cache import build_cached
from ..graph_payload import graph_payload
from ..exploration import trace,settings,adjacency_index
from .store import capture, digest
from .evidence import bounded_groups
from .workbench import news_day

PROVIDERS=('google','yahoo','massive')
# Bound graph construction independently of the number of articles per model call.
MAX_UNIVERSE_ARTICLES=50_000
def universe_rows(news,ident,universe):
    if not isinstance(universe,dict) or set(universe)-{'ticker','articles','separate'} or str(universe.get('ticker','')).upper()!=ident.split(':')[1]:raise ValueError('請先載入同一股票的新聞圖譜')
    refs=universe.get('articles');separate=universe.get('separate',False)
    if not isinstance(refs,list) or not 1<=len(refs)<=MAX_UNIVERSE_ARTICLES or not isinstance(separate,bool):raise ValueError(f'完整新聞圖譜需包含 1–{MAX_UNIVERSE_ARTICLES} 篇')
    wanted=set()
    for a in refs:
        if not isinstance(a,dict) or set(a)!={'id','provider'} or a['provider'] not in PROVIDERS or not isinstance(a['id'],str) or not 1<=len(a['id'])<=100:raise ValueError('無效新聞圖譜成員')
        wanted.add((a['provider'],a['id']))
    store=select(news,ident.split(':')[1]);rows=[]
    with store.connection() as db:
        for provider in sorted(PROVIDERS):
            ids=[key for source,key in wanted if source==provider]
            if not ids:
                continue
            found=db.execute('SELECT payload FROM articles WHERE provider=? AND id IN (SELECT value FROM json_each(?)) ORDER BY id',
                             (provider,json.dumps(ids)))
            rows.extend(json.loads(row[0]) for row in found)
        if len(rows)!=len(wanted):
            raise ValueError('完整圖譜有新聞不在此股票 DB；請重新載入新聞圖譜')
    return rows

def in_range(a,dates):
    return not dates or dates['start'] <= news_day(a.get('published_at')) <= dates['end']

from .trace import span

def prepare(news,ident,universe,graph_settings,dates,*,cached=None):
    with span(news,'prepare_forest',instrument=ident) as metrics:
        result=_prepare(news,ident,universe,graph_settings,dates,cached=cached)
        metrics.update(cache_hit=result[2] is cached,trees=len(result[2]['trees']),target_articles=len(result[0]))
        return result

def _prepare(news,ident,universe,graph_settings,dates,*,cached=None):
    raw=universe_rows(news,ident,universe);store=select(news,ident.split(':')[1])
    channels=store.list_channels()
    from ..graph_cache import VERSION
    from ..source_tags import without_tags
    fingerprint=digest(['forest-v1',VERSION,ident,without_tags(raw),channels,graph_settings,dates,universe.get('separate',False)])
    rows=[capture(a) for a in raw];targets=[a for a in rows if in_range(a,dates)]
    if cached and cached.get('fingerprint')==fingerprint and cached.get('target_revisions')==[a['revision_id'] for a in targets]:
        context_keys={(a['provider'],a['id']) for tree in cached['trees'] for a in tree['articles']}
        return targets,[a for a in rows if (a['provider'],a['id']) in context_keys],cached
    graph=build_cached(store,graph_payload,raw,channels,graph_settings['relation_settings'])
    cfg=settings(graph_settings['exploration']);separate=universe.get('separate',False)
    key=lambda p,i:p+'::'+i if separate else i
    refs={};titles={};edges={}
    for provider in PROVIDERS:
        for a in graph['source_graphs'][provider]['articles']:
            node=key(provider,a['id']);refs.setdefault(node,[]).append({'provider':provider,'id':a['id']});titles[node]=a['title']
        for e in graph['source_graphs'][provider]['relations']:
            a,b=key(provider,e['source']),key(provider,e['target']);pair=tuple(sorted((a,b)))
            if pair not in edges:edges[pair]={**e,'id':(provider+':' if separate else '')+':'.join(sorted((e['source'],e['target']))),'source':a,'target':b,'scope':provider}
    if not separate:
        for e in graph['cross_relations']:
            pair=tuple(sorted((e['source'],e['target'])))
            if pair not in edges:edges[pair]={**e,'id':':'.join(pair),'scope':'cross'}
    edges=[e for e in edges.values() if e['weight']>=cfg['crossMin' if e['scope']=='cross' else 'internalMin']]
    target_keys={(a['provider'],a['id']) for a in targets};uncovered=set(target_keys)
    degree={n:0 for n in refs}
    for e in edges:degree[e['source']]+=e['weight'];degree[e['target']]+=e['weight']
    roots=sorted((n for n,items in refs.items() if any((a['provider'],a['id']) in target_keys for a in items)),key=lambda n:(-degree[n],n))
    trees=[];context_keys=set();adjacency=adjacency_index(edges)
    for root in roots:
        if not any((a['provider'],a['id']) in uncovered for a in refs[root]):continue
        tree=trace(edges,root,cfg,adjacency=adjacency)
        members=[a for n in tree['nodes'] for a in refs[n['id']]]
        covered=[a for a in members if (a['provider'],a['id']) in uncovered]
        if not covered:continue
        trees.append({'root_id':root,'title':titles[root],'articles':members,'targets':covered})
        uncovered.difference_update((a['provider'],a['id']) for a in covered)
        context_keys.update((a['provider'],a['id']) for a in members)
    if uncovered:raise ValueError('完整圖譜覆蓋未完成，請重新預覽')
    context=[a for a in rows if (a['provider'],a['id']) in context_keys]
    forest={'mode':'coverage','fingerprint':fingerprint,'ticker':ident.split(':')[1],'trees':trees,'universe_articles':len(rows),'target_articles':len(targets),'context_articles':len(context),'target_revisions':[a['revision_id'] for a in targets]}
    return targets,context,forest

def representatives(targets, level):
    """Choose from the full, ordered targets before subtracting earlier work.

    trace starts at the root. Keep it and the most recent distinct targets,
    with stable provider/id tie breaks. Never promote a context-only member.
    """
    if level == 'high' or not targets:
        return targets
    cap = {'low': 2, 'medium': 5}[level]
    def newest(a):
        stamp = a.get('published_at')
        instant = dt.datetime.fromisoformat(stamp.replace('Z','+00:00')).timestamp() if stamp else float('-inf')
        return (-instant, a['provider'], a['id'])
    return [targets[0], *sorted(targets[1:], key=newest)[:cap-1]]


def maintenance_rows(rows, config):
    level = config.get('coverage_level', 'high')
    forest = config.get('graph_selection') or {}
    if level == 'high' or forest.get('mode') != 'coverage':
        return rows
    by_key = {(a['provider'],a['id']):a for a in rows}
    chosen = []
    for tree in forest['trees']:
        targets = [by_key[key] for a in tree['targets'] if (key := (a['provider'],a['id'])) in by_key]
        chosen.extend(representatives(targets, level))
    return chosen


def workload(rows, missing, config):
    if (config.get('graph_selection') or {}).get('mode') != 'coverage':
        return None
    chosen = maintenance_rows(rows, config)
    unseen = {a['revision_id'] for a in missing}
    pending = sum(a['revision_id'] in unseen for a in chosen)
    return {'level':config.get('coverage_level','high'), 'total':len(chosen),
            'done':len(chosen)-pending, 'pending':pending, 'omitted':len(rows)-len(chosen)}


def groups(pending,context,forest,level='high'):
    remaining={a['revision_id']:a for a in pending};by_key={(a['provider'],a['id']):a for a in context}
    for index,tree in enumerate(forest['trees']):
        targets=[by_key[(a['provider'],a['id'])] for a in tree['targets'] if (a['provider'],a['id']) in by_key]
        selected=representatives(targets,level)
        targets=[a for a in selected if a['revision_id'] in remaining]
        if not targets:continue
        anchor=targets[0]
        members=selected if level!='high' else [by_key[(a['provider'],a['id'])] for a in tree['articles']]
        # Keep the entire tree, including already processed/older context. For large
        # trees retain a pending anchor in each segment and credit coverage only when
        # every segment of that tree has published successfully.
        chunks=list(bounded_groups([members],max_articles=12,anchor=anchor))
        for part,(chunk,meta) in enumerate(chunks):
            evidence=[anchor,*[a for a in chunk if a['revision_id']!=anchor['revision_id']]]
            covered=targets if part==len(chunks)-1 else []
            yield evidence,{**meta,'group':index+1,'groups':len(forest['trees']),'targets':len(targets),'context_articles':len(members),'root_id':tree['root_id']},covered
        for a in targets:remaining.pop(a['revision_id'],None)
    if remaining:raise ValueError('有新聞尚未納入 root 覆蓋，請重新套用 Graph 設定')
