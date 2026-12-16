"""Same-origin Project API. Folder roots are explicitly configured by the host."""
import json
import os
import re
import sqlite3
import threading
from urllib.parse import parse_qs, quote, urlsplit

from .projects import Projects
from .wiki.http import writable

LOCK = threading.Lock()


def service(handler):
    with LOCK:
        if not hasattr(handler.server,'projects'):
            from .wiki.compiler import WikiService
            if not hasattr(handler.server,'wiki'):
                handler.server.wiki = WikiService(handler.store)
            handler.server.projects = Projects(handler.store.data_root,wiki=handler.server.wiki)
    return handler.server.projects


def handle(handler):
    if not writable(handler):
        handler.json_response(403,{'error':'Project access requires an allowed local origin'})
        return
    url = urlsplit(handler.path)
    action = url.path.removeprefix('/api/projects').strip('/')
    params = {k:v[0] for k,v in parse_qs(url.query).items()}
    try:
        projects = service(handler)
        if handler.command == 'GET':
            ident = params.get('project')
            if action in ('','catalog'):
                from .project_research import news_catalog
                result = {'projects':projects.list(),'roots':[str(r) for r in projects.roots],
                          'source_label':os.environ.get('NEWS_ATLAS_PROJECT_SOURCE_LABEL',''),
                          'news_sources':projects.wiki.news_catalog(), 'news_l1':news_catalog(projects)}
            elif action=='folders':
                result=projects.wiki.bridge_request('/projects/folders',{'action':'browse','path':params.get('path')})
            elif action=='semantic':
                result=projects.semantic_graph(ident,draft=params.get('draft')=='1',generation=params.get('generation'),after=int(params.get('after','0')))
            elif action=='status':
                result = projects.get(ident)
            elif action=='progress':
                job=projects.state(ident).get('semantic_job') or {}
                result={'job_id':job.get('id'),'calls':[],'limit':10}
                if job.get('status') in ('queued','running'):
                    result.update(projects.wiki.bridge_request('/projects/progress',{'job_id':job['id']},timeout=5))
            elif action=='graph':
                result = projects.graph(ident)
            elif action=='documents':
                result = projects.document_graph(ident)
            elif action=='research':
                if params.get('kind') not in ('runs','run','job'):
                    raise ValueError('Unknown research read operation')
                result = projects.research_read(ident,params['kind'],params.get('id'))
            elif action=='article':
                with projects.wiki_store(ident).connection() as db:
                    row = db.execute('SELECT payload FROM articles WHERE id=?',(params.get('id'),)).fetchone()
                if not row:
                    raise ValueError('Citation is unavailable')
                result = json.loads(row[0])
            elif action=='original':
                fingerprint = params.get('hash','')
                if not re.fullmatch('[a-f0-9]{64}',fingerprint):
                    raise ValueError('Invalid original file')
                path = projects.folder(ident)/'artifacts'/'originals'/fingerprint
                if not path.is_file():
                    raise ValueError('Original file is unavailable')
                data = path.read_bytes()
                handler.send_response(200)
                handler.send_header('Content-Type','application/pdf' if data.startswith(b'%PDF-') else 'text/plain; charset=utf-8')
                handler.send_header('X-Content-Type-Options','nosniff')
                handler.send_header('Content-Disposition',"inline; filename*=UTF-8''"+quote(params.get('name','original'),safe=''))
                handler.send_header('Content-Length',str(len(data)))
                handler.end_headers()
                handler.wfile.write(data)
                return
            else:
                raise ValueError('Unknown Project endpoint')
        else:
            length = int(handler.headers.get('Content-Length','0'))
            if action=='upload':
                if not 0<length<=64*1024*1024:
                    raise ValueError('Upload a file up to 64 MiB')
                result = projects.upload(params.get('project'),params.get('path'),handler.rfile.read(length))
            else:
                if not 0<length<=200000 or handler.headers.get_content_type()!='application/json':
                    raise ValueError('Expected a JSON Project request')
                body = json.loads(handler.rfile.read(length))
                if not isinstance(body,dict):
                    raise ValueError('Expected a JSON object')
                ident = body.get('project')
                if action=='choose-folder':result=projects.wiki.bridge_request('/projects/folders',{'action':'choose','path':body.get('path')})
                elif action=='create': result=projects.create(body)
                elif action=='reconnect': result=projects.reconnect(ident,body.get('folder_grant'))
                elif action=='configure': result=projects.configure(ident,body)
                elif action=='taxonomy': result=projects.edit_taxonomy(ident,body)
                elif action=='scan': result=projects.scan(ident)
                elif action=='remove': result=projects.remove_upload(ident,body.get('path'))
                elif action=='update':
                    projects.semantic_start(ident,body)
                    result=projects.get(ident)
                elif action=='cancel': result=projects.semantic_cancel(ident)
                elif action=='wiki-start':
                    projects.wiki_start(ident,body);result=projects.get(ident)
                elif action=='wiki-cancel':result=projects.cancel(ident)
                elif action=='research-preview': result=projects.research_preview(ident,body)
                elif action=='research': result=projects.ask(ident,body)
                elif action=='research-cancel': result=projects.cancel_research(ident)
                else: raise ValueError('Unknown Project action')
        handler.json_response(200,result)
    except (ValueError,TypeError,KeyError) as error:
        handler.json_response(400,{'error':str(error)})
    except (OSError,RuntimeError,sqlite3.Error) as error:
        handler.json_response(503,{'error':str(error)})
