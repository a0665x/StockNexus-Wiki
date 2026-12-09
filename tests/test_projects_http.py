"""Project HTTP boundaries: origin, traversal, immutable citations and frozen inputs."""
import json
import os
from pathlib import Path
import tempfile
import threading
import unittest
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from unittest.mock import patch

import server
from news_atlas.projects import Projects
from news_atlas.graph_storage import GraphRepository
from news_atlas.wiki.compiler import WikiService
from test_wiki import proposal


class ProjectHTTP(unittest.TestCase):
    def setUp(self):
        temp=tempfile.TemporaryDirectory();self.addCleanup(temp.cleanup)
        self.root=Path(temp.name);self.news=GraphRepository(self.root/'data/news-atlas.sqlite3');self.calls=[]
        def runner(store,job,article,context):
            self.calls.append(article)
            result=proposal(article)
            result['nodes'][0]['citations']=[{'revision_id':article['revision_id'],'field':'summary','quote':article['summary']}]
            return {'proposal':result}
        self.wiki=WikiService(self.news,runner=runner,start_worker=False);self.addCleanup(self.wiki.close)
        self.wiki.bridge_request=lambda path,body=None,**kw: {'groups':[{'end':len(body['passages'])-1,'title':'Evidence','topics':[]}],'relations':[]} if path=='/projects/semantic' else {'relations':[]}
        self.projects=Projects(self.news.data_root,roots=[self.root/'allowed'],wiki=self.wiki,start_worker=False)
        self.addCleanup(self.projects.close)
        class Handler(server.Handler):
            def log_message(self,*args):pass
        self.http=server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
        self.http.store=self.news;self.http.wiki=self.wiki;self.http.projects=self.projects
        self.url=f'http://127.0.0.1:{self.http.server_port}'
        env=patch.dict(os.environ,{'NEWS_ATLAS_WIKI_ORIGINS':self.url});env.start();self.addCleanup(env.stop)
        threading.Thread(target=self.http.serve_forever,daemon=True).start()
        self.addCleanup(self.http.server_close);self.addCleanup(self.http.shutdown)

    def request(self,path,body=None,origin=None,raw=False):
        data=None if body is None else body if isinstance(body,bytes) else json.dumps(body).encode()
        request=Request(self.url+'/api/projects/'+path,data=data,headers={'Origin':origin or self.url,'Content-Type':'application/octet-stream' if isinstance(body,bytes) else 'application/json'})
        try:response=urlopen(request,timeout=8)
        except HTTPError as error:response=error
        with response:
            content=response.read()
            return response.status,content if raw else json.loads(content)

    def test_origin_and_folder_boundaries_reject_without_mutation(self):
        status,_=self.request('create',{'name':'No','mode':'upload'},origin='https://example.com')
        self.assertEqual(status,403)
        status,_=self.request('create',{'name':'Outside','folder':str(self.root)})
        self.assertEqual(status,400)
        self.assertEqual(self.projects.list(),[])
        status,p=self.request('create',{'name':'Safe','mode':'upload','request_id':'same-request'})
        self.assertEqual(status,200)
        self.assertEqual(self.request('create',{'name':'Safe','mode':'upload','request_id':'same-request'})[1]['id'],p['id'])
        self.assertEqual(self.request('upload?project='+p['id']+'&path=../outside.txt',b'bad')[0],400)
        self.assertEqual(self.projects.get(p['id'])['files'],[])
        self.assertEqual(self.calls,[])

    def test_available_l1_can_start_frozen_l2_through_http(self):
        _,p=self.request('create',{'name':'Freshness','mode':'upload'})
        ident=p['id']
        self.request('upload?project='+ident+'&path=report.txt',b'Original exact evidence')
        self.request('update',{'project':ident,'model':'fixture'})
        self.projects.semantic_process(ident)
        self.request('wiki-start',{'project':ident,'model':'fixture'})
        self.projects.process(ident)
        before=self.projects.graph(ident)
        self.request('upload?project='+ident+'&path=report.txt',b'Changed exact evidence')
        self.request('update',{'project':ident,'model':'fixture'})
        self.projects.semantic_process(ident)
        for action in ('research-preview','research'):
            status,result=self.request(action,{'project':ident,'model':'fixture','query':'overview','scope_mode':'project'})
            self.assertEqual(status,200,result)
            if action=='research-preview':self.assertEqual(len(result['opinions']),1)
            else:self.assertEqual(result['status'],'queued')
        self.assertEqual(self.projects.graph(ident),before)
        with self.projects.research_store(ident).connection() as db:
            self.assertEqual(db.execute('SELECT COUNT(*) FROM research_jobs').fetchone()[0],1)
        self.request('wiki-start',{'project':ident,'model':'fixture'})
        self.projects.process(ident)
        status,result=self.request('research',{'project':ident,'model':'fixture','query':'overview','scope_mode':'project'})
        self.assertEqual(status,200,result)

    def test_frozen_input_and_original_citations_survive_replacement(self):
        _,p=self.request('create',{'name':'Pool','mode':'upload'})
        ident=p['id']
        _,uploaded=self.request('upload?project='+ident+'&path=report.txt',b'Original exact evidence')
        fingerprint=uploaded['files'][0]['hash']
        status,_=self.request('update',{'project':ident,'model':'fixture','files':{'fake':'ignored'},'news_sources':['NASDAQ:NVDA']})
        self.assertEqual(status,200)
        self.request('upload?project='+ident+'&path=report.txt',b'Replacement after update began')
        self.projects.semantic_process(ident)
        self.assertEqual(self.calls,[])
        self.assertEqual(self.request('wiki-start',{'project':ident,'model':'fixture'})[0],200)
        self.projects.process(ident)
        self.assertEqual(self.projects.get(ident)['pending']['modified'],1)
        self.assertEqual(self.calls[0]['summary'],'Original exact evidence')
        status,original=self.request('original?project='+ident+'&hash='+fingerprint,raw=True)
        self.assertEqual((status,original),(200,b'Original exact evidence'))
        self.assertEqual(self.projects.get(ident)['news_sources'],[])


if __name__=='__main__':unittest.main()
