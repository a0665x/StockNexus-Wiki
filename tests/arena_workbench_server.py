"""Real HTTP/SQLite fixture for Arena → News → Wiki acceptance; no model process."""
import datetime as dt
import os
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server
from news_atlas.graph_storage import GraphRepository
from news_atlas.search import query_key
from news_atlas.wiki.compiler import WikiService
from test_server import row
from test_wiki import proposal

with tempfile.TemporaryDirectory(prefix='arena-workbench-') as tmp:
    store = GraphRepository(Path(tmp) / 'data/news-atlas.sqlite3')
    wiki = WikiService(store, runner=lambda s, j, a, c: {'proposal': proposal(a)}, start_worker=False)
    day = (dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=1)).date().isoformat()
    for ticker in ('NVDA', 'TSLA', 'AMD'):
        rows = [row('massive', title=ticker+' stored evidence '+str(i), day=day,
                    suffix=ticker+str(i), symbols=[ticker]) for i in range(3)]
        news = store.for_query({'instrument':'NASDAQ:'+ticker, 'ticker':ticker, 'sources':[]})
        news.save('massive', query_key('massive', ticker), rows, [])
        if ticker != 'AMD':
            plan = wiki.plan({'instrument':'NASDAQ:'+ticker, 'model':'fixture', 'articles':rows[:1]})
            wiki.start({'plan_id':plan['plan_id']})
            wiki.process(wiki.store('NASDAQ:'+ticker))
            saved = wiki.store('NASDAQ:'+ticker)
            saved.configure({**saved.config(), 'enabled':False, 'catch_up':False})
    wiki.bridge_request = lambda *a, **k: {'models':[{'id':'fixture','name':'Fixture',
        'reasoning':[{'reasoningEffort':'low'}]}], 'default_model':'fixture', 'wiki_ready':True}
    http = server.ThreadingHTTPServer(('127.0.0.1', 0), server.Handler)
    http.store = store
    http.wiki = wiki
    base = 'http://127.0.0.1:'+str(http.server_port)
    os.environ['NEWS_ATLAS_WIKI_ORIGINS'] = base
    print(base, flush=True)
    http.serve_forever()
