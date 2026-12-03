"""Real UI/HTTP/SQLite journey; only external model calls use deterministic fixtures.

Run on a host permitting localhost sockets and Chromium. Never uses production data.
"""
import io
import json
import os
from pathlib import Path
import tempfile
import threading
from unittest.mock import patch

import server
from browser_chat_language import Browser
from browser_wiki_timeline import click, key, mouse, viewport
from news_atlas import documents
from news_atlas.document_jobs import DocumentJobs
from news_atlas.graph_storage import GraphRepository
from news_atlas.wiki.compiler import WikiService
from test_document_pdf import pdf_fixture
from test_server import row
from test_wiki import proposal


FRAME="document.querySelector('#documentsPanel iframe').contentDocument"


def frame_click(page,selector):
    selector=json.dumps(selector)
    pos=page.js(f"""(()=>{{
      const frame=document.querySelector('#documentsPanel iframe'),node=frame.contentDocument.querySelector({selector});
      node.scrollIntoView({{block:'center'}});
      const a=frame.getBoundingClientRect(),b=node.getBoundingClientRect();
      return {{x:a.x+b.x+b.width/2,y:a.y+b.y+b.height/2}};
    }})()""")
    mouse(page,'mousePressed',pos,button='left',buttons=1,clickCount=1)
    mouse(page,'mouseReleased',pos,button='left',clickCount=1)


def choose(page,selector,value):
    index=page.js(f"Array.from(document.querySelector({json.dumps(selector)}).options).findIndex(o=>o.value==={json.dumps(value)})")
    assert index>=0,(selector,value)
    click(page,selector);key(page,'Home',36)
    for _ in range(index):key(page,'ArrowDown',40)
    key(page,'Enter',13)


def main():
    with tempfile.TemporaryDirectory(prefix='atlas-research-workbench-') as tmp:
        root=Path(tmp);repo=GraphRepository(root/'data/news-atlas.sqlite3')
        catalog={'models':[{'id':'fixture','name':'Fixture','reasoning':[{'reasoningEffort':'low'}]}],'default_model':'fixture'}
        def runner(store,job,article,context):
            result=proposal(article)
            if article.get('document'):
                result['nodes'][0]['citations']=[{'revision_id':article['revision_id'],'field':'summary','quote':article['summary']}]
            return {'proposal':result,'usage':{'input_tokens':7}}
        wiki=WikiService(repo,runner=runner,start_worker=False)
        wiki.bridge_request=lambda path,*args,**kw:catalog if path.endswith('models') else {'wiki_ready':True,'wiki_model':'fixture'}
        news=row('google',title='NVDA revenue grew',suffix='workbench')
        repo.for_ticker('NVDA').save('google','nvda',[news],[])
        stock=wiki.store('NASDAQ:NVDA')
        plan=wiki.plan({'instrument':stock.instrument,'model':'fixture','articles':[news]})
        wiki.start({'plan_id':plan['plan_id']});wiki.process(stock)
        stock_version=stock.graph()['version']
        documents.import_stream(repo.data_root,'research','notes',io.StringIO(json.dumps({
            'id':'macro','kind':'section','title':'Financing costs','text':'Higher borrowing costs reduce capital investment.','instruments':[]
        })),False)
        release=threading.Event();entered=threading.Event()
        def semantic(root,path,body=None):
            if path.endswith('models'):return catalog
            if path.endswith('cancel'):release.set();return {}
            entered.set()
            if not release.wait(20):raise RuntimeError('Test did not release semantic fixture')
            return {'groups':[{'end':len(body['passages'])-1,'title':'Outlook','topics':['growth'],'instruments':[]}]}
        jobs=DocumentJobs(repo.data_root,segment=semantic)
        class Handler(server.Handler):
            def log_message(self,*args):pass
            def do_GET(self):
                if self.path in ('/api/wiki/models','/api/documents/models'):
                    self.json_response(200,catalog);return
                if self.path=='/api/arena/runs':
                    self.json_response(200,{'runs':[]});return
                super().do_GET()
        http=server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
        http.store=repo;http.wiki=wiki;http.document_jobs=jobs
        url=f'http://127.0.0.1:{http.server_port}'
        threading.Thread(target=http.serve_forever,daemon=True).start()
        browser=None
        try:
            with patch.dict(os.environ,{'NEWS_ATLAS_WIKI_ORIGINS':url}):
                browser=Browser(root/'browser');page=browser.page(url)
                viewport(page,1073,1004)
                page.wait("document.querySelector('#modeDocuments')?.onclick && window.AtlasWiki")
                assert page.js("!document.querySelector('#form #documentCollection')")
                click(page,'#modeDocuments')
                page.wait(FRAME+"?.querySelector('#importDocuments')?.onsubmit")
                frame_id=page.js("document.querySelector('#documentsPanel iframe').contentWindow.location.href")
                pdf=root/'report.pdf';pdf.write_bytes(pdf_fixture())
                doc=page.call('DOM.getDocument',{'depth':-1,'pierce':True})['root']['nodeId']
                frame_node=page.call('DOM.querySelector',{'nodeId':doc,'selector':'#documentsPanel iframe'})['nodeId']
                inner=page.call('DOM.describeNode',{'nodeId':frame_node,'depth':1,'pierce':True})['node']['contentDocument']['nodeId']
                file_node=page.call('DOM.querySelector',{'nodeId':inner,'selector':'input[name=records]'})['nodeId']
                page.call('DOM.setFileInputFiles',{'nodeId':file_node,'files':[str(pdf)]})
                frame_click(page,'button[value=apply]')
                page.wait(FRAME+".querySelector('#documentPreview').open")
                assert entered.wait(5)
                page.wait("document.querySelector('#backgroundTasks').textContent.includes('my_research')")
                click(page,'#modeWiki')
                page.wait("!document.querySelector('#wikiPanel').hidden && document.querySelector('#wikiSaved').value==='NASDAQ:NVDA'")
                page.wait("AtlasWiki.runtime.state().version>0")
                assert page.js("document.querySelector('#documentsPanel').hidden")
                assert jobs.list()[0]['status']=='running'
                assert page.js("document.querySelector('#documentsPanel iframe').contentWindow.location.href")==frame_id
                # Same two selectors support a document-only Wiki, then a separate mixed Wiki.
                choose(page,'#wikiInstrument','')
                choose(page,'#wikiDocuments','research')
                page.wait("document.querySelector('#wikiSaved').value.startsWith('RESEARCH:') && !document.querySelector('#wikiStart').disabled")
                only=page.js("document.querySelector('#wikiSaved').value")
                click(page,'#wikiStart')
                page.wait("document.querySelector('#wikiLive').textContent.includes('排') || document.querySelector('#wikiStart').textContent.includes('整理中')")
                wiki.process(wiki.store(only))
                page.wait("AtlasWiki.runtime.state().version>0")
                choose(page,'#wikiInstrument','NASDAQ:NVDA')
                page.wait(f"document.querySelector('#wikiSaved').value.startsWith('RESEARCH:') && document.querySelector('#wikiSaved').value!=={json.dumps(only)} && !document.querySelector('#wikiStart').disabled")
                mixed=page.js("document.querySelector('#wikiSaved').value")
                click(page,'#wikiStart')
                page.wait("document.querySelector('#wikiStart').textContent.includes('整理中')")
                wiki.process(wiki.store(mixed))
                page.wait("AtlasWiki.runtime.state().version>0")
                assert stock.graph()['version']==stock_version
                choose(page,'#language','en')
                page.wait("document.querySelector('#modeDocuments').textContent==='3D custom documents'")
                release.set()
                click(page,'#modeDocuments')
                page.wait(FRAME+".querySelector('#previewStatus').textContent.includes('Ready to review')")
                assert page.js(FRAME+".querySelector('#applyPreview').disabled===false")
                frame_click(page,'#applyPreview')
                page.wait(FRAME+".querySelector('#documentPreview').open===false")
                saved=documents.query(repo.data_root,'my_research')['nodes']
                assert any(r.get('extraction')=='model-grouped-original-text' for r in saved)
                print('PASS background PDF → saved Wiki → documents-only Wiki → mixed Wiki → English → reviewed import',flush=True)
        finally:
            release.set();jobs.close();wiki.close()
            if browser:browser.close()
            http.shutdown();http.server_close()


if __name__=='__main__':main()
