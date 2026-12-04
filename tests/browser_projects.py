"""Four Project journeys against real HTTP/SQLite/Chromium; only models are fixtures."""
import base64
import json
import os
from pathlib import Path
import tempfile
import threading
import time
from unittest.mock import patch

import server
from browser_chat_language import Browser
from browser_wiki_timeline import click, key, viewport
from browser_research_workbench import choose
from news_atlas.project_host import HostFolders
from news_atlas.graph_storage import GraphRepository
from news_atlas.wiki.compiler import WikiService
from news_atlas.projects import Projects
from test_document_pdf import pdf_fixture
from test_wiki import proposal
from test_research import fusion
from test_server import row

WAIT_LOG=[]

def view(page):
    return page.js("Object.fromEntries(['activeProject','projectStatus','updateScope','projectError'].map(id=>[id,document.getElementById(id)?.textContent||'']))")

def fill(page, selector, value):
    click(page,selector)
    page.call('Input.dispatchKeyEvent',{'type':'keyDown','key':'a','code':'KeyA','windowsVirtualKeyCode':65,'nativeVirtualKeyCode':65,'modifiers':2})
    page.call('Input.dispatchKeyEvent',{'type':'keyUp','key':'a','code':'KeyA','windowsVirtualKeyCode':65,'nativeVirtualKeyCode':65,'modifiers':2})
    page.call('Input.insertText',{'text':value})
    assert page.js(f'document.querySelector({json.dumps(selector)}).value')==value


def wait(page, expression, seconds=45):
    started=time.monotonic();deadline=started+seconds
    while time.monotonic()<deadline:
        if page.js(expression):
            WAIT_LOG.append({'expected':expression,'status':'passed','wait_ms':round((time.monotonic()-started)*1000),'view':view(page)})
            return
        time.sleep(.15)
    WAIT_LOG.append({'expected':expression,'status':'failed','wait_ms':round((time.monotonic()-started)*1000),'view':view(page)})
    raise AssertionError(expression+'\n'+str(page.js('document.body.innerText')))


def main():
    output=Path(os.environ.get('PROJECT_BDD_OUTPUT','/tmp/stocknexus-project-bdd/browser'))
    output.mkdir(parents=True,exist_ok=True)
    steps=[];started=time.monotonic()
    def checkpoint(page,name):
        steps.append({'scenario':name,'status':'passed','elapsed_seconds':round(time.monotonic()-started,3)})
        (output/f'{len(steps):02}-{name}.png').write_bytes(base64.b64decode(page.call('Page.captureScreenshot',{'format':'png'})['data']))
        (output/'report.json').write_text(json.dumps({'boundary':'real HTTP/SQLite/Chromium, fixture external models','steps':steps,'waits':WAIT_LOG},ensure_ascii=False,indent=2))
        print('PASS '+name,flush=True)
    with tempfile.TemporaryDirectory(prefix='project-bdd-') as tmp:
        root=Path(tmp);source=root/'linked';source.mkdir()
        for i in range(7):(source/f'report-{i}.pdf').write_bytes(pdf_fixture()+f'\n% file {i}\n'.encode())
        news=GraphRepository(root/'data/news-atlas.sqlite3');calls=[];semantic_calls=[];entered=threading.Event();release=threading.Event();gate=[False]
        def runner(store,job,article,context):
            calls.append(article)
            if gate[0]:
                entered.set()
                if not release.wait(30):raise RuntimeError('Fixture timeout')
            if 'research_bundle' in article:return {'proposal':fusion(article['research_bundle']),'usage':{}}
            result=proposal(article)
            if article.get('document'):result['nodes'][0]['citations']=[{'revision_id':article['revision_id'],'field':'summary','quote':article['summary']}]
            return {'proposal':result,'usage':{}}
        wiki=WikiService(news,runner=runner,start_worker=False)
        models={'models':[{'id':'fixture','name':'Fixture model'}],'default_model':'fixture'}
        host=HostFolders(news.data_root,roots=[source])
        def bridge(path,body=None,**kw):
            if path.endswith('models'):return models
            if path=='/projects/folders':return host.handle(body)
            if path=='/projects/semantic':
                semantic_calls.append(body)
                if gate[0]:
                    entered.set()
                    if not release.wait(30):raise RuntimeError('Fixture timeout')
                return {'groups':[{'end':len(body['passages'])-1,'title':'Factory investment','topics':['investment']}],'relations':[]}
            if path=='/projects/relations':
                a,b=body['pairs'][0]['source'],body['pairs'][0]['target']
                return {'relations':[{'source':a['id'],'target':b['id'],'type':'related','rationale':'The passages discuss shared investment context.','source_quote':a['text'][:80],'target_quote':b['text'][:80]}]}
            return {'wiki_ready':True,'wiki_model':'fixture','wiki_worker_limit':10}
        wiki.bridge_request=bridge
        for ident in ('NASDAQ:TSLA','COMPANY:SPACE'):
            wiki.store(ident)
            news.for_ticker(ident.split(':')[1]).save('google',ident,[row('google',title=ident+' capital demand',suffix=ident)],[])
        projects=Projects(news.data_root,roots=[source],wiki=wiki,stable_seconds=.1)
        class Handler(server.Handler):
            def log_message(self,*args):pass
        http=server.ThreadingHTTPServer(('127.0.0.1',0),Handler);http.store=news;http.wiki=wiki;http.projects=projects
        url=f'http://127.0.0.1:{http.server_port}';threading.Thread(target=http.serve_forever,daemon=True).start()
        browser=None
        try:
            with patch.dict(os.environ,{'NEWS_ATLAS_WIKI_ORIGINS':url}):
                browser=Browser(root/'browser');page=browser.page(url+'/#documents');viewport(page,1393,1000)
                wait(page,"document.querySelector('#projectModel')?.value==='fixture'")
                assert page.js("!document.querySelector('#documentsPanel iframe') && !document.querySelector('#projectLanguage') && !document.querySelector('#legacyDocuments')")
                click(page,'#createNew');assert page.js("document.querySelector('#openProjectFields').hidden && !document.querySelector('#createProject').hidden")
                fill(page,'#projectName','Capital pool');click(page,'#chooseFolder')
                wait(page,"!!document.querySelector('#folderEntries button')")
                click(page,'#folderEntries button');wait(page,"!document.querySelector('#selectFolder').disabled")
                click(page,'#selectFolder');click(page,'#createProject button[type=submit]')
                wait(page,"document.querySelector('#updateScope').textContent.includes('新增 7') && !document.querySelector('#updateButton').disabled")
                assert not calls and not semantic_calls
                ident=projects.list()[0]['id'];stock_before=wiki.store('NASDAQ:TSLA').graph()
                assert page.js("document.querySelector('#projectFiles').children.length===7 && !document.querySelector('#projectFileSection').hidden")
                checkpoint(page,'native-shell-radio-folder-picker-seven-pdfs-no-ai')
                click(page,'#modeWiki');wait(page,"document.querySelector('#updateScope').textContent.includes('尚無完成的文件圖') && document.querySelector('#updateButton').disabled")
                assert not calls and not semantic_calls
                click(page,'#modeDocuments');wait(page,"document.querySelector('#updateButton').textContent==='開始處理文件圖'")
                click(page,'#relationOpen');wait(page,"document.querySelector('#projectWorkers').options.length===8")
                click(page,'#closeProjectSettings');click(page,'#updateButton')
                wait(page,"document.querySelector('#projectStatus').textContent==='顯示已完成文件圖。'")
                assert not calls and len(semantic_calls)>=7
                assert '關聯設定待套用' not in page.js("document.querySelector('#updateScope').textContent")
                click(page,'#relationOpen');click(page,'#crossDocument');click(page,'#closeProjectSettings')
                wait(page,"document.querySelector('#updateScope').textContent.includes('關聯設定待套用')")
                click(page,'#relationOpen');click(page,'#crossDocument');click(page,'#closeProjectSettings')
                wait(page,"!document.querySelector('#updateScope').textContent.includes('關聯設定待套用')")
                assert page.js("document.querySelector('#projectGraph canvas') && document.querySelector('#projectNodes').children.length>7")
                click(page,'.project-node-list summary');click(page,'#projectNodes button')
                wait(page,"document.querySelector('#projectReaders').textContent.includes('開啟原件')")
                checkpoint(page,'parallel-document-trees-sources-and-shared-chat')
                click(page,'#modeWiki');wait(page,"document.querySelector('#updateButton').textContent==='開始整理 L1'")
                assert '文件圖可用' in page.js("document.querySelector('#updateScope').textContent")
                assert not calls
                click(page,'#updateButton');wait(page,"document.querySelector('#projectStatus').textContent==='顯示上次完成的 Wiki。'")
                assert len(calls)>=7
                choose(page,'#wikiProjectLayer','l2');fill(page,'#projectResearchQuestion','overview');click(page,'#askProject')
                wait(page,"document.querySelector('#projectResearchResult h3')?.textContent==='overview'")
                checkpoint(page,'explicit-top-wiki-l1-then-l2-isolated-to-project')
                click(page,'#modeDocuments');wait(page,"document.querySelector('#updateButton').textContent==='開始處理文件圖'")
                click(page,'#newsSources input[value="NASDAQ:TSLA"]');click(page,'#newsSources input[value="COMPANY:SPACE"]');click(page,'#saveSources')
                wait(page,"document.querySelector('#updateScope').textContent.includes('新聞變動 2')")
                previous=len(semantic_calls);click(page,'#updateButton');wait(page,"document.querySelector('#projectStatus').textContent==='顯示已完成文件圖。' && document.querySelector('#updateScope').textContent.includes('新聞變動 0')")
                choose(page,'#graphSource','news');wait(page,"document.querySelector('#projectNodes').textContent.includes('NASDAQ:TSLA')")
                assert wiki.store('NASDAQ:TSLA').graph()==stock_before and len(semantic_calls)==previous
                choose(page,'#graphSource','document');choose(page,'#graphSource','all')
                checkpoint(page,'latest-news-mixed-graph-restores-scope-without-stock-writes')
                click(page,'#modeWiki');choose(page,'#wikiProjectLayer','l2')
                wait(page,"document.querySelector('#askProject').disabled && document.querySelector('#updateScope').textContent.includes('L1 已過期')")
                click(page,'#researchRuns button')
                wait(page,"document.querySelector('#projectResearchResult h3')?.textContent==='overview'")
                checkpoint(page,'stale-l1-blocks-new-l2-and-explains-next-step')
                click(page,'#modeDocuments')
                (source/'added.txt').write_text('Capital spending increases with production demand.')
                (source/'report-0.pdf').unlink()
                wait(page,"document.querySelector('#updateScope').textContent.includes('新增 1') && document.querySelector('#updateScope').textContent.includes('待移除 1')")
                gate[0]=True;click(page,'#updateButton');assert entered.wait(15)
                (source/'later.txt').write_text('Later evidence arrives after the frozen update starts.')
                click(page,'#modeWiki');click(page,'#modeDocuments');release.set();gate[0]=False
                wait(page,"document.querySelector('#cancelUpdate').hidden && document.querySelector('#updateScope').textContent.includes('新增 1')")
                assert projects.get(ident)['pending']['added']==1
                click(page,'#updateButton');wait(page,"document.querySelector('#projectStatus').textContent==='顯示已完成文件圖。' && document.querySelector('#updateScope').textContent.includes('新增 0')")
                checkpoint(page,'incremental-changes-frozen-snapshot-and-next-batch')
                before=projects.semantic_graph(ident);(source/'retry.txt').write_text('Cancelled update evidence.')
                wait(page,"document.querySelector('#updateScope').textContent.includes('新增 1')")
                gate[0]=True;entered.clear();release.clear();click(page,'#updateButton');assert entered.wait(15)
                click(page,'#cancelUpdate');wait(page,"document.querySelector('#cancelUpdate').hidden")
                choose(page,'#projectGraphState','complete');wait(page,"!document.querySelector('#graphCount').textContent.includes('建構中')")
                click(page,'#createNew');assert page.js("document.querySelector('#updateButton').disabled")
                release.set();gate[0]=False;time.sleep(.3)
                assert projects.semantic_graph(ident)==before
                click(page,'#openExisting');click(page,'#updateButton')
                wait(page,"document.querySelector('#projectStatus').textContent==='顯示已完成文件圖。' && document.querySelector('#updateScope').textContent.includes('新增 0')")
                checkpoint(page,'cancel-late-result-preserves-completed-graph-and-retry')
                page.call('Page.reload');wait(page,"document.querySelector('#activeProject')?.textContent==='Capital pool'")
                assert page.js("[...document.querySelectorAll('#newsSources input')].every(x=>x.checked)")
                assert page.js("document.querySelector('#projectPicker').value")==ident
                page.language('en');wait(page,"document.querySelector('#updateButton').textContent==='Build document graph'")
                viewport(page,420,900)
                assert page.js('document.documentElement.scrollWidth<=innerWidth+1')
                assert not page.js('window.languageErrors'),page.js('window.languageErrors')
                checkpoint(page,'reopen-restores-sources-global-language-responsive')
        except Exception:
            (output/'report.json').write_text(json.dumps({'boundary':'real HTTP/SQLite/Chromium, fixture external models','status':'failed','steps':steps,'waits':WAIT_LOG},ensure_ascii=False,indent=2))
            if browser:
                (output/'failure.png').write_bytes(base64.b64decode(page.call('Page.captureScreenshot',{'format':'png'})['data']))
            raise
        finally:
            release.set()
            if browser:browser.close()
            projects.close();wiki.close();http.shutdown();http.server_close()


if __name__=='__main__':main()
