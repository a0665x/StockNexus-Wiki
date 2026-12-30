#!/usr/bin/env python3
"""Local News Atlas HTTP server; opt-in credentials stay outside news DBs."""
import concurrent.futures
import datetime as dt
import errno
import json
import os
import queue
import signal
import functools
import hashlib
import logging
import time
import urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from news_atlas.model import SCHEMA_VERSION, article, clean, timestamp, deduplicate
from news_atlas.search import normalize_request, query_key, search_source
from news_atlas.storage import Store
from news_atlas.graph_storage import GraphRepository, select as graph_store
from news_atlas import api, credentials, chat_proxy, price_lens
from news_atlas.graph_cache import build_cached, lookup_cached
from news_atlas.graph_payload import graph_payload
from news_atlas.openapi import specification
from news_atlas.api_reference import TEXT_PATH, plain_text
from news_atlas.channels import classify, version as channel_version

cache_logger=logging.getLogger('news_atlas.graph_cache')
cache_logger.setLevel(logging.INFO)
if not cache_logger.handlers:
    cache_logger.addHandler(logging.StreamHandler())

ROOT = Path(__file__).resolve().parent


@functools.lru_cache(maxsize=1)
def arena_ui_revision():
    """One content stamp per server deployment, shared by the existing status poll."""
    assets = ROOT / 'dist'
    digest = hashlib.sha256()
    for asset in sorted(assets.glob('arena*.js')) + [
        assets / 'arena.html', assets / 'arena.css', assets / 'background-tasks.js',
    ]:
        digest.update(asset.read_bytes())
    return digest.hexdigest()[:16]


def retain_known_edges(pending, previous):
    """Keep provisional evidence only for unchanged endpoints while fresh rules run."""
    def carry(new, old):
        before={a['id']:a for a in old.get('articles',[])}
        same={a['id'] for a in new.get('articles',[]) if before.get(a['id'])==a}
        new['relations']=[e for e in old.get('relations',[]) if e['source'] in same and e['target'] in same]
        return same
    unchanged=carry(pending,previous)
    for source, group in pending['source_graphs'].items():
        carry(group,previous.get('source_graphs',{}).get(source,{}))
    pending['cross_relations']=[e for e in previous.get('cross_relations',[]) if e['source'] in unchanged and e['target'] in unchanged]
    # These are previous valid pair evidences, not the final new degree-budget selection.
    pending['relations_pending']=True
    return pending


def search_events(request, key, store):
    store=store.for_query(request) if isinstance(store,GraphRepository) else store
    start_time = time.monotonic()
    by_source = {}
    cfg=request.get('relation_settings')
    channels=store.list_channels()
    for source in request['sources']:
        term = request['ticker'] if source == 'massive' else request['query']
        by_source[source] = deduplicate(store.read(source, query_key(source, term, request.get('rss_region')), request['start'], request['end']))
    cached_rows=[a for rows in by_source.values() for a in rows]
    displayed=lookup_cached(store,cached_rows,channels,cfg)
    if displayed is None:
        displayed=graph_payload(cached_rows,channels,cfg,False)
    yield {'type': 'cache', 'graph': displayed,
           'counts': {s: len(rows) for s, rows in by_source.items()},
           'message': '檢查日期覆蓋'}
    events = queue.Queue()
    def work(source):
        def progress(message):
            events.put({'type': 'status', 'source': source, **(message if isinstance(message, dict) else {'message': message})})
        try:
            if source == 'massive' and not request['ticker']:
                events.put({'type': 'source', 'source': source, 'articles': [], 'error': '未填股票代碼，已略過', 'error_code': 'missing_ticker'})
                return
            result = search_source(source, request['query'], request['ticker'], key, request['start'], request['end'], store, request['force_refresh'], progress, **({'rss_region':request['rss_region']} if request.get('rss_region') is not None else {}))
        except Exception:
            # Deliberately exclude exception text that might contain request URLs or keys.
            result = {'source': source, 'articles': by_source[source], 'error': '資料處理失敗；已保留本地結果，請稍後重試', 'error_code': 'internal'}
        events.put({'type': 'source', **result})
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        for source in request['sources']:
            pool.submit(work, source)
        completed = 0
        while completed < len(request['sources']):
            try:
                event = events.get(timeout=5)
            except queue.Empty:
                yield {'type': 'heartbeat', 'elapsed': round(time.monotonic() - start_time)}
                continue
            if event['type'] == 'source':
                completed += 1
                by_source[event['source']] = event['articles']
                current_rows=[a for rows in by_source.values() for a in rows]
                updated=lookup_cached(store,current_rows,channels,cfg)
                if updated is None:
                    updated=retain_known_edges(graph_payload(current_rows,channels,cfg,False),displayed)
                displayed=updated
                event.update(completed=completed, total=len(request['sources']),graph=displayed)
            yield event
    if request.get('defer_relations'):
        yield {'type':'done','elapsed':round(time.monotonic()-start_time),'db':store.stats()}
        return
    yield {'type':'phase','phase':'relations','message':'新聞已載入，正在計算關聯','elapsed':round(time.monotonic()-start_time)}
    # One final graph calculation; stream heartbeats while it runs, keeping news visible.
    with concurrent.futures.ThreadPoolExecutor(max_workers=1) as compute:
        future=compute.submit(functools.partial(build_cached,store,graph_payload),[a for rows in by_source.values() for a in rows],store.list_channels(),cfg)
        while True:
            try:
                graph=future.result(timeout=1)
                yield {'type':'graph','graph':graph}
                break
            except concurrent.futures.TimeoutError:
                yield {'type':'heartbeat','phase':'relations','elapsed':round(time.monotonic()-start_time)}
            except Exception:
                yield {'type':'graph_error','message':'關聯計算未完成；新聞已保留，可在關聯設定重試。'}
                break
    yield {'type': 'done', 'elapsed': round(time.monotonic() - start_time), 'db': store.stats()}

class Handler(BaseHTTPRequestHandler):
    @property
    def store(self):
        return self.server.store

    def json_response(self, code, payload):
        data = json.dumps(payload, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-store')
        if self.path.partition('?')[0] == '/api/arena/runs' and code == 200:
            self.send_header('X-Arena-Revision', arena_ui_revision())
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if urllib.parse.urlsplit(self.path).path in ('/api/projects',) or self.path.startswith('/api/projects/'):
            from news_atlas.project_http import handle
            return handle(self)
        if self.path.startswith('/api/arena/'):
            from news_atlas.arena import handle
            return handle(self)
        if self.path.startswith('/api/context/'):
            from news_atlas.context_api import handle
            handle(self);return
        if self.path=='/api/workspace':
            from news_atlas.workspace import handle
            handle(self);return
        if self.path.startswith('/api/wiki/'):
            from news_atlas.wiki.http import handle
            handle(self);return
        if self.path.startswith('/api/chat/'):
            chat_proxy.handle(self);return
        path = urllib.parse.urlsplit(self.path).path
        if path=='/api/tasks':
            from news_atlas.background_tasks import handle
            handle(self);return
        if path=='/api/documents/jobs':
            from news_atlas.document_jobs import handle
            handle(self);return
        if path in ('/api/documents/original','/api/documents/models'):
            from news_atlas.document_processing import handle
            handle(self);return
        if path == '/api/documents':
            from news_atlas.documents import handle
            handle(self);return
        if path == '/api/capabilities':
            self.json_response(200,api.capabilities());return
        if path == '/api/agent/workflows':
            from news_atlas.agent_workflows import catalog
            self.json_response(200,catalog(specification(getattr(self.server,'server_port',8765))));return
        if path == TEXT_PATH:
            spec = specification(getattr(self.server, 'server_port', 8765))
            data = plain_text(spec).encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'text/plain; charset=utf-8')
            self.send_header('Content-Length', str(len(data)))
            self.send_header('X-Content-Type-Options', 'nosniff')
            self.send_header('Cache-Control', 'no-cache')
            self.end_headers()
            self.wfile.write(data)
            return
        if path == '/openapi.json':
            self.json_response(200,specification(getattr(self.server,'server_port',8765)));return
        if path == '/api/schema':
            self.json_response(200,json.loads(api.SCHEMA_PATH.read_text()));return
        if path.startswith('/api/articles/'):
            import re
            ident=path.rsplit('/',1)[-1]
            if not re.fullmatch(r'[a-f0-9]{24}',ident):
                self.json_response(400,{'error':'文章 ID 必須是標準 24 字元 ID'});return
            if isinstance(self.store,GraphRepository):rows=self.store.article_rows(ident)
            else:
                with self.store.connection() as db:
                    rows=db.execute('SELECT payload FROM articles WHERE id=? ORDER BY provider',(ident,)).fetchall()
            self.json_response(200 if rows else 404,{'articles':[json.loads(r['payload']) for r in rows]} if rows else {'error':'文章不存在'});return
        if path == '/api/status':
            self.json_response(200, {'schema_version': SCHEMA_VERSION, 'db': self.store.stats(), 'massive_configured': bool(credentials.load_key(self.store.path) or os.environ.get('MASSIVE_API_KEY'))})
            return
        if path == '/api/channels':
            channels = self.store.list_channels()
            self.json_response(200, {'channels':channels,'version':channel_version(channels)})
            return
        if path == '/api/snapshots':
            self.json_response(200, {'snapshots': self.store.list_snapshots()})
            return
        if path.startswith('/api/snapshots/'):
            saved = self.store.load_snapshot(path.rsplit('/',1)[-1])
            self.json_response(200 if saved else 404, saved or {'error':'快照不存在'})
            return
        files = {'/workbench.css': ('dist/workbench.css','text/css; charset=utf-8'), '/wiki-comparison.js': ('dist/wiki-comparison.js','text/javascript; charset=utf-8'), '/research-view.js': ('dist/research-view.js','text/javascript; charset=utf-8'), '/floating-resize.js': ('dist/floating-resize.js','text/javascript; charset=utf-8'), '/knowledge-mining.svg': ('dist/knowledge-mining.svg','image/svg+xml'), '/wiki-layout.js': ('dist/wiki-layout.js','text/javascript; charset=utf-8'), '/workspace.js': ('dist/workspace.js','text/javascript; charset=utf-8'), '/stocknexus-wiki.png': ('dist/stocknexus-wiki.png','image/png'), '/wiki-view.js': ('dist/wiki-view.js','text/javascript; charset=utf-8'), '/wiki-view.css': ('dist/wiki-view.css','text/css; charset=utf-8'), '/view-relations.js': ('dist/view-relations.js','text/javascript; charset=utf-8'), '/price-chart.js': ('dist/price-chart.js','text/javascript; charset=utf-8'), '/docking.js': ('dist/docking.js','text/javascript; charset=utf-8'), '/price-lens.js': ('dist/price-lens.js','text/javascript; charset=utf-8'), '/chat-panel.js': ('dist/chat-panel.js','text/javascript; charset=utf-8'), '/chat-panel.css': ('dist/chat-panel.css','text/css; charset=utf-8'), '/relation-settings.js': ('dist/relation-settings.js','text/javascript; charset=utf-8'), '/time-lens.js': ('dist/time-lens.js','text/javascript; charset=utf-8'), '/docs': ('dist/docs.html','text/html; charset=utf-8'), '/docs/': ('dist/docs.html','text/html; charset=utf-8'), '/vendor/swagger-ui-bundle.js': ('dist/vendor/swagger-ui-bundle.js','text/javascript; charset=utf-8'), '/vendor/swagger-ui.css': ('dist/vendor/swagger-ui.css','text/css; charset=utf-8'), '/interaction.js': ('dist/interaction.js','text/javascript; charset=utf-8'), '/date-range.js': ('dist/date-range.js','text/javascript; charset=utf-8'), '/glow.js': ('dist/glow.js','text/javascript; charset=utf-8'), '/i18n.js': ('dist/i18n.js','text/javascript; charset=utf-8'), '/explorer-ui.js': ('dist/explorer-ui.js','text/javascript; charset=utf-8'), '/schema/news-atlas.schema.json': ('schema/news-atlas.schema.json','application/json; charset=utf-8'), '/': ('dist/index.html', 'text/html; charset=utf-8'), '/3d-force-graph.min.js': ('dist/3d-force-graph.min.js', 'text/javascript; charset=utf-8'), '/app.js': ('dist/app.js', 'text/javascript; charset=utf-8'), '/graph-view.js': ('dist/graph-view.js', 'text/javascript; charset=utf-8'), '/timeline.js': ('dist/timeline.js', 'text/javascript; charset=utf-8')}
        files['/us-stocks.json'] = ('news_atlas/us_stocks.json','application/json; charset=utf-8')
        files['/tw-stocks.json'] = ('news_atlas/tw_stocks.json','application/json; charset=utf-8')
        for name in ('adaptive-poll.js','document-shell.js','background-tasks.js','documents-i18n.js','stock-market.js'):
            files['/'+name]=('dist/'+name,'text/javascript; charset=utf-8')
        files['/news-layout.js'] = ('dist/news-layout.js', 'text/javascript; charset=utf-8')
        files['/vendor/news-force.min.js'] = ('dist/vendor/news-force.min.js', 'text/javascript; charset=utf-8')
        files['/news-batches.js'] = ('dist/news-batches.js', 'text/javascript; charset=utf-8')
        files['/vendor/news-three.min.js'] = ('dist/vendor/news-three.min.js', 'text/javascript; charset=utf-8')
        files['/wiki-timeline.js'] = ('dist/wiki-timeline.js', 'text/javascript; charset=utf-8')
        files['/workbench-help.js'] = ('dist/workbench-help.js', 'text/javascript; charset=utf-8')
        files['/workbench-help.css'] = ('dist/workbench-help.css', 'text/css; charset=utf-8')
        files['/wiki-cache.js'] = ('dist/wiki-cache.js', 'text/javascript; charset=utf-8')
        files.update({
            '/projects': ('dist/projects.html','text/html; charset=utf-8'),
            '/projects.js': ('dist/projects.js','text/javascript; charset=utf-8'),
            '/projects.css': ('dist/projects.css','text/css; charset=utf-8'),
            '/documents': ('dist/documents.html','text/html; charset=utf-8'),
            '/documents.js': ('dist/documents.js','text/javascript; charset=utf-8'),
            '/document-preview.js': ('dist/document-preview.js','text/javascript; charset=utf-8'),
            '/documents.css': ('dist/documents.css','text/css; charset=utf-8'),
        })
        files.update({'/arena':('dist/index.html','text/html; charset=utf-8'),
                      '/arena/court':('dist/arena.html','text/html; charset=utf-8'),
                      '/arena-characters/LICENSE.txt':('dist/arena-characters/LICENSE.txt','text/plain; charset=utf-8'),
                      '/arena-shell.js':('dist/arena-shell.js','text/javascript; charset=utf-8'),
                      '/arena-live.js':('dist/arena-live.js','text/javascript; charset=utf-8'),
                      '/arena-motion.js':('dist/arena-motion.js','text/javascript; charset=utf-8'),
                      '/arena-layout.js':('dist/arena-layout.js','text/javascript; charset=utf-8'),
                      '/arena-camera.js':('dist/arena-camera.js','text/javascript; charset=utf-8'),
                      '/arena-scene.js':('dist/arena-scene.js','text/javascript; charset=utf-8'),
                      '/vendor/arena-three.min.js':('dist/vendor/arena-three.min.js','text/javascript; charset=utf-8'),
                      '/arena.css':('dist/arena.css','text/css; charset=utf-8'),
                      '/arena-i18n.js':('dist/arena-i18n.js','text/javascript; charset=utf-8'),
                      '/arena-handwriting.woff2':('dist/arena-handwriting.woff2','font/woff2'),
                      '/arena-rounded.woff2':('dist/arena-rounded.woff2','font/woff2'),
                      '/arena-rounded.LICENSE':('dist/arena-rounded.LICENSE','text/plain; charset=utf-8'),
                      '/arena.js':('dist/arena.js','text/javascript; charset=utf-8')})
        files['/arena/characters'] = ('dist/arena-characters.html', 'text/html; charset=utf-8')
        files['/arena-characters.js'] = ('dist/arena-characters.js', 'text/javascript; charset=utf-8')
        files['/arena-characters.css'] = ('dist/arena-characters.css', 'text/css; charset=utf-8')
        files['/arena-performance.js'] = ('dist/arena-performance.js','text/javascript; charset=utf-8')
        files['/arena-graph-layout.js'] = ('dist/arena-graph-layout.js','text/javascript; charset=utf-8')
        files['/arena-layout-worker.js'] = ('dist/arena-layout-worker.js','text/javascript; charset=utf-8')
        files['/arena-press.js'] = ('dist/arena-press.js','text/javascript; charset=utf-8')
        files['/arena-edition.js'] = ('dist/arena-edition.js','text/javascript; charset=utf-8')
        files['/arena-edition.css'] = ('dist/arena-edition.css','text/css; charset=utf-8')
        files['/arena-progress.js'] = ('dist/arena-progress.js','text/javascript; charset=utf-8')
        files['/arena-panels.js'] = ('dist/arena-panels.js','text/javascript; charset=utf-8')
        files['/arena-updates.js'] = ('dist/arena-updates.js','text/javascript; charset=utf-8')
        files['/arena-models.js'] = ('dist/arena-models.js', 'text/javascript; charset=utf-8')
        files['/arena-models/atelier-galaxy.png'] = ('dist/arena-models/atelier-galaxy.png','image/png')
        files['/arena-models/atelier-motion.json'] = ('dist/arena-models/atelier-motion.json','application/json')
        files['/arena-spatial.js'] = ('dist/arena-spatial.js', 'text/javascript; charset=utf-8')
        # Only the court and character preview exports are public.
        files['/arena-models/cosmos-scene.glb'] = ('dist/arena-models/cosmos-scene.glb','model/gltf-binary')
        for form in ('round','egg','triangle','pillow','cloud','pear'):
            files['/arena-models/atelier-'+form+'-motions.png'] = ('dist/arena-models/atelier-'+form+'-motions.png','image/png')
            files['/arena-models/atelier-'+form+'.png'] = ('dist/arena-models/atelier-'+form+'.png','image/png')
        # Read-only teaching assets. Resolve before checking containment, including
        # encoded traversal and symlinks; never expose the repository or data root.
        if path == '/guide' or path.startswith('/guide/'):
            import mimetypes
            guide_root = (ROOT / 'docs/guide').resolve()
            relative = urllib.parse.unquote(path.removeprefix('/guide')).lstrip('/') or 'index.html'
            asset = (guide_root / relative).resolve()
            if not asset.is_relative_to(guide_root) or not asset.is_file():
                self.send_error(404)
                return
            if path == '/guide':
                self.send_response(302)
                self.send_header('Location', '/guide/')
                self.end_headers()
                return
            files[path] = (asset, mimetypes.guess_type(asset)[0] or 'application/octet-stream')
        if path not in files:
            self.send_error(404)
            return
        name, mime = files[path]
        data = (ROOT / name).read_bytes()
        self.send_response(200)
        for k, v in [('Content-Type', mime), ('Content-Length', str(len(data))), ('X-Content-Type-Options', 'nosniff'), ('Cache-Control', 'no-cache')]:
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(data)

    def do_DELETE(self):
        path=urllib.parse.urlsplit(self.path).path
        if path=='/api/settings/massive-key':
            try:
                credentials.forget_key(self.store.path)
                self.json_response(200,{'configured':bool(os.environ.get('MASSIVE_API_KEY'))})
            except OSError:self.json_response(500,{'error':'無法清除本機金鑰設定'})
            return
        if not path.startswith('/api/channels/custom-'):
            self.json_response(404, {'error':'自訂 channel 不存在'})
            return
        removed=self.store.delete_channel(path.rsplit('/',1)[-1])
        self.json_response(200 if removed else 404, {'channels':self.store.list_channels()} if removed else {'error':'自訂 channel 不存在'})

    def do_POST(self):
        if self.path.startswith('/api/projects/'):
            from news_atlas.project_http import handle
            return handle(self)
        if urllib.parse.urlsplit(self.path).path in ('/api/documents/jobs','/api/documents/job-cancel','/api/documents/job-archive'):
            from news_atlas.document_jobs import handle
            handle(self);return
        if urllib.parse.urlsplit(self.path).path in ('/api/documents/prepare','/api/documents/segment','/api/documents/cancel'):
            from news_atlas.document_processing import handle
            handle(self);return
        if self.path.startswith('/api/arena/'):
            from news_atlas.arena import handle
            return handle(self)
        if urllib.parse.urlsplit(self.path).path == '/api/documents/bind':
            from news_atlas.documents import handle_bind
            handle_bind(self)
            return
        if urllib.parse.urlsplit(self.path).path == '/api/documents/import':
            from news_atlas.documents import handle_import
            handle_import(self)
            return
        if self.path=='/api/workspace':
            from news_atlas.workspace import handle
            handle(self);return
        if self.path.startswith('/api/wiki/'):
            from news_atlas.wiki.http import handle
            handle(self);return
        if self.path=='/api/prices/lens':
            try:
                length=int(self.headers.get('Content-Length','0'))
                if self.headers.get('Content-Type','').split(';')[0]!='application/json' or not 0<length<=32*1024*1024:raise ValueError('Invalid price request')
                body=json.loads(self.rfile.read(length))
                if not isinstance(body,dict):raise ValueError('Invalid price request')
                key=body.get('massive_key') or credentials.load_key(self.store.path) or os.environ.get('MASSIVE_API_KEY','')
                if not isinstance(key,str) or len(key)>512 or any(ord(c)<32 or ord(c)>126 for c in key):raise ValueError('Invalid Massive key')
                self.json_response(200,price_lens.load(graph_store(self.store,body.get('ticker','')),body,key))
            except (ValueError,TypeError) as error:self.json_response(400,{'error':str(error)})
            except price_lens.SourceError as error:self.json_response(502,{'error':str(error),'code':error.code})
            return
        if self.path.startswith('/api/chat/'):
            chat_proxy.handle(self);return
        if self.path not in ('/api/graph/preview','/api/settings/massive-key','/api/search', '/api/search/result', '/api/snapshots', '/api/channels', '/api/classify', *api.POST_PATHS):
            self.send_error(404)
            return
        if self.headers.get('Content-Type', '').split(';')[0].strip() != 'application/json':
            self.json_response(415, {'error': '需要 application/json'})
            return
        try:
            length = int(self.headers.get('Content-Length', '0'))
            if not 0 < length <= (268435456 if self.path in ('/api/graph/preview','/api/snapshots','/api/classify',*api.POST_PATHS) else 16384):
                raise ValueError('搜尋內容大小錯誤')
            body = json.loads(self.rfile.read(length))
            if not isinstance(body,dict): raise ValueError('Request body 必須是 JSON object')
            if self.path=='/api/settings/massive-key':
                try:
                    credentials.save_key(self.store.path,body.get('key'))
                    self.json_response(200,{'configured':True})
                except OSError:self.json_response(500,{'error':'無法保存本機金鑰設定'})
                return
            if self.path == '/api/graph/preview':
                from news_atlas.preview import validate, stream
                scoped=graph_store(self.store,body.get('ticker',''))
                groups, cfg, stage = validate(body, scoped)
                include_cross=body.get('include_cross',True)
                if not isinstance(include_cross,bool): raise ValueError('無效跨來源計算設定')
                self.send_response(200)
                self.send_header('Content-Type','application/x-ndjson; charset=utf-8')
                self.send_header('Cache-Control','no-store')
                self.send_header('X-Accel-Buffering','no')
                self.end_headers()
                events = stream(groups, cfg, stage, scoped.path.with_name(scoped.path.name+'.pairs.sqlite3'), include_cross=include_cross, scope=body.get('scope','view'))
                try:
                    for event in events:
                        self.wfile.write((json.dumps(event,ensure_ascii=False)+'\n').encode())
                        self.wfile.flush()
                except (BrokenPipeError, ConnectionResetError):
                    pass
                finally:
                    events.close()
                return
            if self.path in api.POST_PATHS:
                scoped=self.store.for_query(normalize_request(body)) if self.path=='/api/cache/graph' and isinstance(self.store,GraphRepository) else graph_store(self.store,body.get('ticker',''))
                self.json_response(200,api.dispatch(self.path,body,scoped,functools.partial(build_cached,scoped,graph_payload)));return
            if self.path == '/api/channels':
                saved = self.store.save_channel(body)
                self.json_response(200, {'channel':saved,'channels':self.store.list_channels()})
                return
            if self.path == '/api/classify':
                rows = body.get('articles') if isinstance(body,dict) else None
                if not isinstance(rows,list) or any(not isinstance(r,dict) or not isinstance(r.get('id'),str) or len(r['id'])>100 or not isinstance(r.get('title'),str) or len(r['title'])>2000 or not isinstance(r.get('summary',''),str) or len(r.get('summary',''))>12000 for r in rows):
                    raise ValueError('重新分類的文章格式或數量不正確')
                channels=self.store.list_channels()
                self.json_response(200, {'annotations':[{"id":r['id'],**classify(r,channels)} for r in rows],'channels':channels,'version':channel_version(channels)})
                return
            if self.path == '/api/snapshots':
                saved = self.store.save_snapshot(body)
                self.json_response(201, {**saved, 'db': self.store.stats()})
                return
            request = normalize_request(body)
            key = str(body.get('massive_key', '')).strip() or credentials.load_key(self.store.path) or os.environ.get('MASSIVE_API_KEY', '')
            if len(key) > 512 or any(ord(c) < 32 or ord(c) > 126 for c in key):
                raise ValueError('API key 格式不正確')
            # Validate exchange ownership before starting the streaming response.
            scoped = self.store.for_query(request) if isinstance(self.store, GraphRepository) else self.store
        except (ValueError, TypeError, OverflowError) as exc:
            self.json_response(400, {'error': str(exc) if not isinstance(exc, json.JSONDecodeError) else '無效 JSON'})
            return
        if self.path=='/api/search/result':
            graph=None;sources=[];done={}
            for event in search_events(request,key,scoped):
                if 'graph' in event: graph=event['graph']
                if event['type']=='source': sources.append({k:v for k,v in event.items() if k not in ('graph','articles')})
                if event['type']=='done': done=event
            self.json_response(200,{'graph':graph,'sources':sources,'db':done.get('db',{}),'elapsed':done.get('elapsed',0),'partial':bool(graph and graph.get('relations_pending')) or any(s.get('error') or s.get('cache',{}).get('missing_ranges') for s in sources)})
            return
        self.send_response(200)
        self.send_header('Content-Type', 'application/x-ndjson; charset=utf-8')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Accel-Buffering', 'no')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.end_headers()
        try:
            for event in search_events(request, key, scoped):
                self.wfile.write((json.dumps(event, ensure_ascii=False) + '\n').encode())
                self.wfile.flush()
        except (BrokenPipeError, ConnectionResetError):
            pass

def create_server():
    port = int(os.environ.get('PORT', '8765'))
    try:
        return ThreadingHTTPServer(('0.0.0.0', port), Handler)
    except OSError as exc:
        if exc.errno != errno.EADDRINUSE:
            raise
        if 'PORT' in os.environ:
            raise SystemExit(f'連接埠 {port} 已被使用；請改用其他 PORT，例如 PORT=8888 python3 server.py。') from None
        # Bind port zero directly so the OS reserves the available port for us.
        fallback = ThreadingHTTPServer(('0.0.0.0', 0), Handler)
        print(f'預設連接埠 {port} 已被使用，改用 {fallback.server_port}。', flush=True)
        return fallback


if __name__ == '__main__':
    def stop_server(signum, frame):
        raise KeyboardInterrupt
    signal.signal(signal.SIGTERM, stop_server)
    server = create_server()
    try:
        store = GraphRepository()
        server.store = store
        from news_atlas.wiki.compiler import WikiService
        server.wiki = WikiService(store)
        from news_atlas.projects import Projects
        server.projects = Projects(store.data_root,wiki=server.wiki)
        from news_atlas.document_jobs import DocumentJobs
        server.document_jobs = DocumentJobs(store.path.parent)
        port = server.server_port
        if os.environ.get('NEWS_ATLAS_CACHE_ONLY') == '1':
            print('離線搜尋模式：只讀 DB，不向新聞來源發送請求。', flush=True)
        print(f'News Atlas: http://127.0.0.1:{port}\nListening: 0.0.0.0:{port} (LAN: http://<host-ip>:{port})\nGraph databases: {store.data_root}/graph/<ticker>/news-atlas.sqlite3', flush=True)
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        if hasattr(server,'projects'): server.projects.close()
        if hasattr(server,'document_jobs'): server.document_jobs.close()
        if hasattr(server,'wiki'): server.wiki.close()
        server.server_close()
