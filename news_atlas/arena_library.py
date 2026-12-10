"""Read-only stock material catalog, independent of the workbench render budget."""
import datetime as dt
import json
import re

from .context_api import catalog, connect
from .wiki.document_evidence import snapshot as bound_documents
from .wiki.research import OWNER
from .wiki.store import instrument


def news_book(root, ticker, cutoff, available):
    nodes = {}
    links = {}
    snapshots = []
    if available:
        with connect(root / 'graph' / ticker / 'news-atlas.sqlite3') as db:
            for row in db.execute('SELECT payload FROM articles WHERE julianday(published_at)<=julianday(?) ORDER BY published_at DESC,id,provider', (cutoff,)):
                a = json.loads(row[0])
                nodes.setdefault(a['id'], dict(id=a['id'], label=a['title'], text=a.get('summary') or a['title'],
                    url=a.get('url'), published_at=a['published_at'], kind='news', layer='News'))
            # A saved search can have zero edges. Keep the union of actual saved pairs.
            for (snapshot_id,) in db.execute('SELECT id FROM snapshots WHERE julianday(created_at)<=julianday(?) ORDER BY created_at DESC,id', (cutoff,)):
                snapshots.append(snapshot_id)
                for a, b in db.execute("""SELECT json_extract(payload,'$.source'),json_extract(payload,'$.target')
                                          FROM snapshot_relations WHERE snapshot_id=?""", (snapshot_id,)):
                    if a in nodes and b in nodes and a != b:
                        links.setdefault(tuple(sorted((a, b))), snapshot_id)
    return nodes, links, snapshots


def wiki_book(db, version, cutoff):
    nodes = {}
    for row in db.execute('SELECT payload FROM nodes WHERE created_version<=? ORDER BY created_version DESC,id', (version,)):
        n = json.loads(row[0])
        nodes[n['id']] = dict(id=n['id'], label=n.get('title') or n.get('summary') or n['id'],
            text=n.get('summary') or n.get('rationale') or '', kind=n['kind'], layer='L1',
            published_at=n.get('published_at'), url=n.get('url'), citations=n.get('citations', []))
    links = {tuple(row) for row in db.execute('SELECT source,target FROM edges WHERE created_version<=?', (version,))}
    if db.execute("SELECT 1 FROM sqlite_master WHERE name='research_objects'").fetchone():
        runs = db.execute("""SELECT r.id,r.payload,s.payload FROM research_objects r
            JOIN research_objects s ON s.id=json_extract(r.payload,'$.snapshot') AND s.owner=r.owner AND s.kind='snapshot'
            WHERE r.kind='run' AND r.owner=? AND julianday(r.created_at)<=julianday(?) ORDER BY r.created_at DESC,r.id""", (OWNER, cutoff))
        for run_id, payload, snapshot in runs:
            bundle = json.loads(snapshot)
            opinions = {op['claim_id']: op for op in bundle.get('opinions', [])}
            for number, claim in enumerate(json.loads(payload)['result']['claims'], 1):
                key = run_id + '/' + claim.get('id', 'c'+str(number))
                parents = []
                for ref in claim['derived_from']:
                    op = opinions.get(ref)
                    if op:
                        parent = op['revision_id']
                        parents.append(parent)
                        nodes.setdefault(parent, dict(id=parent, label=op.get('title') or op['statement'],
                            text=op['statement'], layer='L1', kind='L1', citations=op.get('evidence', [])))
                        links.add((key, parent))
                nodes[key] = dict(id=key, label=claim['statement'], text=claim['statement'],
                    kind='L2', layer='L2', parents=parents, question=bundle.get('lens', {}).get('query', ''),
                    claim_type=claim.get('type'),assumptions=claim.get('assumptions',[]),
                    invalidating_conditions=claim.get('invalidating_conditions',[]))
    for n in nodes.values():
        for citation in n.get('citations', []):
            ref = citation.get('article_revision_id')
            if ref in nodes:
                links.add((n['id'], ref))
    return nodes, {pair for pair in links if all(key in nodes for key in pair)}


def library(root, stock, as_of=None):
    instrument(stock)
    cutoff = (as_of or dt.datetime.now(dt.timezone.utc)).isoformat()
    ticker = stock.split(':')[1]
    entry = next((r for r in catalog(root, ticker)['instruments'] if r['instrument'] == stock), None)
    if entry is None:
        raise ValueError('股票不在本機資料庫')
    news, news_links, snapshots = news_book(root, ticker, cutoff, entry['news_available'])
    for a in bound_documents(root, stock)[0]:
        if a['document']['available_at'] <= cutoff and (a.get('published_at') or '')[:10] <= cutoff[:10]:
            key = a['revision_id']
            news[key] = dict(id=key, label=a['title'], text=a['summary'], url=a['url'], document=a['document'],
                             published_at=a.get('published_at'), layer='Document', kind='document')
    wiki, wiki_links, version = {}, set(), None
    if entry['wiki_available']:
        with connect(root / 'llm_wiki' / ticker / 'wiki.sqlite3') as db:
            version = db.execute('SELECT coalesce(max(version),0) FROM versions WHERE julianday(created_at)<=julianday(?)', (cutoff,)).fetchone()[0]
            wiki, wiki_links = wiki_book(db, version, cutoff)
    pairs = sorted(news_links)
    snapshot_index = {key: i for i, key in enumerate(snapshots)}
    return dict(instrument=stock, as_of=cutoff, wiki_version=version, sources=[], context=[], model_calls=0,
                network_requests=0, graph_snapshot=next(iter(snapshots), None), library={
                    'news': dict(nodes=list(news.values()), links=pairs, total=len(news), snapshot_count=len(snapshots),
                                 snapshots=snapshots, link_snapshot=[snapshot_index[news_links[p]] for p in pairs]),
                    'wiki': dict(nodes=list(wiki.values()), links=sorted(wiki_links), total=len(wiki))})


def topic_clues(nodes, topic, count):
    """Rank the entire book before bounding the model's reading list."""
    terms = set(re.findall(r'[a-z0-9][a-z0-9.-]+', topic.casefold()))
    terms -= {'does','the','and','with','this','that','for','wiki','news','stored','evidence','support'}
    for phrase in re.findall(r'[\u3400-\u9fff]+', topic):
        terms.update(phrase[i:i+2] for i in range(len(phrase)-1))
    def score(n):
        title = (n['label']+' '+n.get('question','')).casefold()
        body = n['text'].casefold()
        return sum(3*(t in title)+(t in body) for t in terms)
    scored = ((score(n), n) for n in nodes)
    return [n for hits,n in sorted(scored,key=lambda pair:-pair[0])[:count] if hits]
