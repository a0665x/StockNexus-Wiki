"""Read-only, bounded views of stored stock graphs. Never invokes a model or provider."""
import datetime as dt
import json

from .context_api import catalog, connect
from .wiki.store import instrument

LIMIT = 160


def library(root, stock):
    instrument(stock)
    entry = next((r for r in catalog(root, stock.split(':')[1])['instruments']
                  if r['instrument'] == stock), None)
    if entry is None:
        raise ValueError('股票不在本機資料庫')
    result = {'instrument': stock, 'as_of': dt.datetime.now(dt.timezone.utc).isoformat(),
              'sources': [], 'context': [], 'model_calls': 0, 'network_requests': 0,
              'library': {}, 'wiki_version': None}
    for book in ('news', 'wiki'):
        result['library'][book] = {'nodes': [], 'links': [], 'total': 0, 'limit': LIMIT}
    ticker = stock.split(':')[1]
    news = result['library']['news']
    if entry['news_available']:
        with connect(root / 'graph' / ticker / 'news-atlas.sqlite3') as db:
            news['total'] = db.execute('SELECT count(DISTINCT id) FROM articles').fetchone()[0]
            # One original identity across providers, newest stored news first.
            rows = db.execute('SELECT payload FROM articles GROUP BY id ORDER BY published_at DESC,id LIMIT ?', (LIMIT,))
            for row in rows:
                a = json.loads(row[0])
                news['nodes'].append({'id': a['id'], 'label': a['title'],
                    'text': a.get('summary') or a['title'], 'url': a.get('url'),
                    'published_at': a.get('published_at'), 'kind': 'news'})
            snapshot = db.execute('SELECT id,created_at FROM snapshots ORDER BY created_at DESC,id LIMIT 1').fetchone()
            if snapshot:
                result['graph_snapshot'] = snapshot['id']
                news['snapshot_at'] = snapshot['created_at']
                ids = {n['id'] for n in news['nodes']}
                seen = set()
                for row in db.execute('SELECT payload FROM snapshot_relations WHERE snapshot_id=?', (snapshot['id'],)):
                    e = json.loads(row[0]); pair = (e['source'], e['target'])
                    if all(i in ids for i in pair) and pair not in seen:
                        news['links'].append(list(pair)); seen.add(pair)
            news['edge_basis'] = 'latest_saved_snapshot'
    wiki = result['library']['wiki']
    if entry['wiki_available']:
        with connect(root / 'llm_wiki' / ticker / 'wiki.sqlite3') as db:
            version = db.execute('SELECT coalesce(max(version),0) FROM versions').fetchone()[0]
            result['wiki_version'] = version
            wiki['total'] = db.execute('SELECT count(*) FROM nodes WHERE created_version<=?', (version,)).fetchone()[0]
            # Start with current opinions; include their actual graph neighbours.
            rows = list(db.execute("SELECT id,payload FROM nodes WHERE created_version<=? AND kind!='ArticleRevision' ORDER BY created_version DESC,id LIMIT ?", (version, LIMIT // 2)))
            ids = [r['id'] for r in rows]
            if ids:
                rows += list(db.execute('''SELECT id,payload FROM nodes WHERE created_version<=?
                    AND id NOT IN (SELECT value FROM json_each(?)) AND id IN (
                      SELECT target FROM edges WHERE created_version<=? AND source IN (SELECT value FROM json_each(?))
                      UNION SELECT source FROM edges WHERE created_version<=? AND target IN (SELECT value FROM json_each(?)))
                    ORDER BY created_version DESC,id LIMIT ?''',
                    (version, json.dumps(ids), version, json.dumps(ids), version, json.dumps(ids), LIMIT - len(rows))))
            else:
                rows = list(db.execute('SELECT id,payload FROM nodes WHERE created_version<=? ORDER BY created_version DESC,id LIMIT ?', (version, LIMIT)))
            for row in rows:
                n = json.loads(row['payload'])
                wiki['nodes'].append({'id': n['id'], 'label': n.get('title') or n.get('summary') or n['id'],
                    'text': n.get('summary') or n.get('rationale') or '', 'kind': n.get('kind', 'L1'),
                    'url': n.get('url'), 'citations': n.get('citations', [])})
            ids = json.dumps([n['id'] for n in wiki['nodes']])
            wiki['links'] = [list(row) for row in db.execute('''SELECT DISTINCT source,target FROM edges
                WHERE created_version<=? AND source IN (SELECT value FROM json_each(?))
                AND target IN (SELECT value FROM json_each(?)) ORDER BY source,target''', (version, ids, ids))]
    return result
