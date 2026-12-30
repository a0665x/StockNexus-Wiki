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
from news_atlas.wiki.store import capture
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
            stock=wiki.store(ident)
            stock.ingest([capture(row('google',title=ident+' capital demand',suffix=ident))]);stock.enqueue('fixture');wiki.process(stock)
            news.for_ticker(ident.split(':')[1]).save('google',ident,[row('google',title=ident+' capital demand',suffix=ident)],[])
        calls.clear()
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
                # Capture the renderer before the empty new-project view mounts it.
                page.call('Page.addScriptToEvaluateOnNewDocument', {'source': """
                    window.__projectRuntimes=new Map();
                    for(const key of ['ForceGraph3D','AtlasChatPanel']){let value;Object.defineProperty(window,key,{configurable:true,get:()=>value,set(v){
                        if(key==='ForceGraph3D'&&typeof v==='function')value=(...a)=>{const mount=v(...a);return(...b)=>{const graph=mount(...b);if(b[0]?.id==='projectGraph')window.__projectGraph=graph;return graph;};};
                        else if(key==='AtlasChatPanel'&&v?.mount){const original=v.mount;v.mount=function(o){if(o.project)__projectRuntimes.set(o.project,o.runtime);return original(o);};value=v;}else value=v;
                    }});}
                """})
                page.call('Page.reload');wait(page,"document.querySelector('#projectModel')?.value==='fixture'")
                choose(page,'#projectPicker','__new__');assert page.js("!document.querySelector('#openProjectFields').hidden && !document.querySelector('#createProject').hidden && !document.querySelector('[name=projectEntry]')")
                fill(page,'#projectName','Capital pool');click(page,'#chooseFolder')
                wait(page,"!!document.querySelector('#folderEntries button')")
                click(page,'#folderEntries button');wait(page,"!document.querySelector('#selectFolder').disabled")
                click(page,'#selectFolder');click(page,'#createProject button[type=submit]')
                wait(page,"document.querySelector('#updateScope').textContent.includes('新增 7') && !document.querySelector('#updateButton').disabled")
                assert not calls and not semantic_calls
                ident=projects.list()[0]['id'];stock_before=wiki.store('NASDAQ:TSLA').graph()
                def open_project_wiki():
                    click(page,'#modeWiki')
                    wait(page,"!document.querySelector('#wikiPanel').hidden")
                    if page.js("!document.querySelector('#wikiPanel').classList.contains('project-wiki')"):
                        click(page,'[name=newsWikiSource][value=project]')
                    wait(page,"document.querySelector('#wikiPanel').contains(document.querySelector('#projectWorkbench')) && !document.querySelector('#documentsPanel').contains(document.querySelector('#projectWorkbench'))")
                assert page.js("document.querySelector('#projectFiles').children.length===7 && !document.querySelector('#projectFileSection').hidden")
                assert page.js("!document.querySelector('#projectFileDetails').open && document.querySelectorAll('#projectFileOverview button[data-state=new]').length===7")
                checkpoint(page,'native-shell-project-dropdown-folder-picker-seven-pdfs-no-ai')
                open_project_wiki();wait(page,"document.querySelector('#updateScope').textContent.includes('尚無完成的文件圖') && document.querySelector('#updateButton').disabled")
                assert not calls and not semantic_calls
                click(page,'#modeDocuments');wait(page,"document.querySelector('#updateButton').textContent.includes('開始處理文件圖')")
                click(page,'#relationOpen');wait(page,"document.querySelector('#projectWorkers').options.length===10 && document.querySelector('#projectWorkers').value==='5' && !document.querySelector('#graphTightness')")
                click(page,'#closeProjectSettings');gate[0]=True;click(page,'#updateButton');assert entered.wait(15)
                click(page,'#projectFileDetails summary')
                wait(page,"!!document.querySelector('.project-file[data-processing=true] .project-tree-growth')")
                assert page.js("document.querySelectorAll('#projectFileOverview button[data-state=unfinished]').length===7")
                assert page.js("getComputedStyle(document.querySelector('.project-file[data-processing=true] .tree-branch')).animationName")== 'project-tree-grow'
                page.call('Emulation.setEmulatedMedia',{'features':[{'name':'prefers-reduced-motion','value':'reduce'}]})
                assert page.js("getComputedStyle(document.querySelector('.project-file[data-processing=true] .tree-branch')).animationName")== 'none'
                page.call('Emulation.setEmulatedMedia',{'features':[{'name':'prefers-reduced-motion','value':'no-preference'}]})
                checkpoint(page,'document-tree-growth-active-and-reduced-motion')
                release.set();gate[0]=False
                wait(page,"document.querySelector('#projectStatus').textContent==='顯示已完成文件圖。'")
                assert not calls and len(semantic_calls)>=7
                assert page.js("document.querySelectorAll('#projectFileOverview button[data-state=ready]').length===7")
                assert '關聯設定待套用' not in page.js("document.querySelector('#updateScope').textContent")
                click(page,'#relationOpen');click(page,'#crossDocument');click(page,'#closeProjectSettings')
                wait(page,"document.querySelector('#updateScope').textContent.includes('關聯設定待套用')")
                click(page,'#relationOpen');click(page,'#crossDocument');click(page,'#closeProjectSettings')
                wait(page,"!document.querySelector('#updateScope').textContent.includes('關聯設定待套用')")
                assert page.js("document.querySelector('#projectGraph canvas') && document.querySelector('#projectNodes').children.length>7")
                assert page.js("[...document.querySelectorAll('#projectFiles .project-file')].every(row=>row.textContent.includes('文件樹已可用')&&!/\\d+\\s*\\/\\s*\\d+/.test(row.querySelector('small').textContent)&&row.querySelector('progress').value===1&&!row.querySelector('progress').hidden&&row.dataset.processing==='false')")
                click(page,'.project-node-list summary');click(page,'#projectNodes button')
                wait(page,"document.querySelector('#projectReaders').textContent.includes('開啟原件')")
                assert page.js("['projectModel','updateButton','projectProgress','projectProcessingSettings'].every(id=>document.querySelector('#projectLeft').contains(document.getElementById(id)))")
                assert not page.js("document.querySelector('#projectRight #updateProject,#projectRight #researchProject')")
                wait(page,"__projectGraph.graphData().nodes.some(n=>n.kind==='document'&&Number.isFinite(n.x))")
                # Completion state can arrive before the final graph response is applied.
                # Scope assertions require the complete published graph, not a previous streaming frame.
                published_count=len(projects.semantic_graph(ident)['nodes'])
                wait(page,"__projectRuntimes.get("+json.dumps(ident)+").data().nodes.length==="+str(published_count))
                # Clear the earlier list selection so only a fresh canvas hit can pass.
                click(page,'#expandProjectScope')
                # The graph is live WebGL; diagnostics read positions, then CDP sends a real mouse click.
                page.js("document.querySelector('#projectGraph').scrollIntoView({block:'center'})")
                time.sleep(1)
                picked=page.js("""(()=>{const g=__projectGraph,b=document.querySelector('#projectGraph canvas').getBoundingClientRect();return g.graphData().nodes.filter(n=>n.kind==='document').map(n=>({id:n.id,title:n.title,file:n.file,...g.graph2ScreenCoords(n.x,n.y,n.z)})).filter(n=>n.x>10&&n.y>10&&n.x<b.width-10&&n.y<b.height-10).map(n=>({...n,x:n.x+b.x,y:n.y+b.y}))[0];})()""")
                assert picked,'A document galaxy must be in the visible graph'
                assert page.js("(()=>{const host=document.querySelector('#projectGraph').getBoundingClientRect(),canvas=document.querySelector('#projectGraph canvas').getBoundingClientRect();return Math.abs(host.height-canvas.height)<2&&Math.abs(host.width-canvas.width)<2;})()"),'Canvas geometry must track the actual graph area after the node list opens'
                # Raycasting updates on pointer movement before button events.
                page.call('Input.dispatchMouseEvent',{'type':'mouseMoved','x':picked['x'],'y':picked['y']})
                wait(page,"document.querySelector('#projectGraph').dataset.focus==='preview'")
                assert page.js("__projectRuntimes.get("+json.dumps(ident)+").state().scope_kind")== 'project'
                page.js('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))')
                for kind in ('mousePressed','mouseReleased'):
                    page.call('Input.dispatchMouseEvent',{'type':kind,'x':picked['x'],'y':picked['y'],'button':'left','clickCount':1})
                wait(page,"__projectRuntimes.get("+json.dumps(ident)+").state().selected_node?.id==="+json.dumps(picked['id']))
                scope=page.js("__projectRuntimes.get("+json.dumps(ident)+").state()")
                expected=[n['id'] for n in projects.semantic_graph(ident)['nodes'] if n.get('file')==picked['file']]
                assert scope['scope_kind']=='galaxy' and set(scope['scope_ids'])==set(expected),{'picked':picked,'kind':scope['scope_kind'],'missing':sorted(set(expected)-set(scope['scope_ids'])),'extra':sorted(set(scope['scope_ids'])-set(expected))}
                assert len(expected)>1
                assert page.js("document.querySelector('#projectGraph').dataset.focus")== 'selected'
                assert int(page.js("document.querySelector('#projectGraph').dataset.focusNodes"))==len(expected)
                wait(page,"(()=>{const c=document.querySelector('#projectGraph .project-glow'),ctx=c?.getContext('2d');return ctx&&ctx.getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0);})()")
                checkpoint(page,'document-tree-visible-glow-and-readable-pdf-progress')
                before=len(semantic_calls),len(calls)
                click(page,'#project'+ident+'chatTab')
                assert picked['title'] in page.js("document.querySelector('#projectReaders .context-selection').textContent")
                assert '文件、章節或段落' in page.js("document.querySelector('#projectReaders .chat-compose textarea').placeholder")
                wait(page,"(()=>{const p=document.querySelector('#projectRight').getBoundingClientRect(),r=document.querySelector('#projectReaders .chat-compose textarea').getBoundingClientRect();return r.width>100&&r.left>=p.left&&r.right<=p.right&&r.top>=p.top&&r.bottom<=p.bottom;})()")
                assert before==(len(semantic_calls),len(calls))
                checkpoint(page,'document-galaxy-click-scopes-chat-and-left-processing')
                click(page,'#project'+ident+'newsTab')
                checkpoint(page,'parallel-document-trees-sources-and-shared-chat')
                # A cross-file exploratory line exposes both exact quotes and changes Chat only to its endpoints.
                document_graph=projects.semantic_graph(ident)
                relation=next(e for e in document_graph['edges'] if e['type']=='related')
                click(page,'#projectNodes button[data-node="'+relation['source']+'"]')
                wait(page,"__projectRuntimes.get("+json.dumps(ident)+").state().scope_kind==='exploration'")
                scope=page.js("__projectRuntimes.get("+json.dumps(ident)+").state()")
                assert len(scope['scope_ids'])>1 and scope['exploration']['depth']==2
                assert '探索 2 層' in page.js("document.querySelector('#projectSelection').textContent")
                before=len(semantic_calls),len(calls)
                click(page,'#projectExplorationSettings summary')
                page.js("document.querySelector('#projectDepth').value='0';document.querySelector('#projectDepth').dispatchEvent(new Event('input'))")
                assert page.js("__projectRuntimes.get("+json.dumps(ident)+").state().counts.scope")==1
                page.js("document.querySelector('#projectDepth').value='2';document.querySelector('#projectDepth').dispatchEvent(new Event('input'))")
                assert page.js("__projectRuntimes.get("+json.dumps(ident)+").state().counts.scope")>1
                click(page,'#projectGlowSettings summary')
                page.js("document.querySelector('#projectGlowBrightness').value='0.5';document.querySelector('#projectGlowBrightness').dispatchEvent(new Event('input'))")
                assert page.js("__projectRuntimes.get("+json.dumps(ident)+").state().scope_ids")==scope['scope_ids']
                assert before==(len(semantic_calls),len(calls))
                checkpoint(page,'passage-multilevel-exploration-agent-scope-and-glow-controls')
                buttons=page.js("[...document.querySelectorAll('#projectReaders article button')].map(b=>b.textContent)")
                edge_index=next(i for i,text in enumerate(buttons) if '探索線索' in text)
                click(page,'#projectReaders article button:nth-of-type('+str(edge_index+1)+')')
                assert page.js("__projectRuntimes.get("+json.dumps(ident)+").state().counts.scope")==2
                assert page.js("document.querySelectorAll('#projectReaders article blockquote').length")==2
                before=len(semantic_calls),len(calls)
                click(page,'#relationOpen');choose(page,'#edgeType','evidence')
                click(page,'#closeProjectSettings');click(page,'#expandProjectScope')
                assert before==(len(semantic_calls),len(calls))
                assert page.js("__projectRuntimes.get("+json.dumps(ident)+").state().scope_kind")== 'project'
                checkpoint(page,'pale-edge-exact-sources-and-explicit-chat-expansion')

                # A round trip should keep the live renderer and ask only for changes.
                page.js('''window.documentGraph=__projectGraph;
                    window.documentNodes=__projectGraph.graphData().nodes;
                    window.semanticURLs=[];
                    const realFetch=window.fetch;
                    window.fetch=(url,...args)=>{
                      if(String(url).includes('/semantic?'))semanticURLs.push(new URL(url,location.href));
                      return realFetch(url,...args);
                    };true''')
                click(page,'#modeNetwork')
                wait(page,"document.querySelector('#documentsPanel').hidden")
                page.js("semanticURLs.length=0")
                click(page,'#modeDocuments')
                wait(page,"semanticURLs.length>0")
                assert page.js("!!semanticURLs[0].searchParams.get('generation') && +semanticURLs[0].searchParams.get('after')>0")
                wait(page,"performance.getEntriesByType('resource').some(entry=>entry.name===semanticURLs[0].href)")
                assert page.js("__projectGraph===documentGraph && __projectGraph.graphData().nodes===documentNodes && documentNodes.length>0")
                assert page.js("document.querySelector('#edgeType').value==='evidence'")
                assert before==(len(semantic_calls),len(calls))
                checkpoint(page,'return-to-documents-reuses-graph-and-cursor')

                open_project_wiki();wait(page,"document.querySelector('#updateButton').textContent==='開始整理 L1'")
                assert '文件圖可用' in page.js("document.querySelector('#updateScope').textContent")
                assert not calls
                click(page,'#updateButton');wait(page,"document.querySelector('#projectStatus').textContent==='顯示上次完成的 Wiki。'")
                assert len(calls)>=7
                choose(page,'#wikiProjectLayer','l2');fill(page,'#projectResearchQuestion','overview');click(page,'#askProject')
                wait(page,"document.querySelector('#projectResearchResult h3')?.textContent==='overview'")
                checkpoint(page,'explicit-top-wiki-l1-then-l2-isolated-to-project')
                assert page.js("!document.querySelector('#projectSettings').hidden && !document.querySelector('#settingsFields').disabled")
                click(page,'#newsSources input[value="NASDAQ:TSLA"]');click(page,'#newsSources input[value="COMPANY:SPACE"]');click(page,'#saveSources')
                wait(page,"!document.querySelector('#askProject').disabled")
                previous=len(semantic_calls)
                assert wiki.store('NASDAQ:TSLA').graph()==stock_before
                assert not any(n['kind'] in ('news','news_source') for n in projects.semantic_graph(ident)['nodes'])
                assert len(semantic_calls)==previous
                checkpoint(page,'pinned-news-l1-leaves-project-l1-and-document-graph-independent')
                click(page,'#askProject');wait(page,"!!document.querySelector('#researchRuns details')")
                wait(page,"!document.querySelector('#askProject').disabled")
                runs=projects.research_read(ident,'runs')
                assert len(runs['studies'])==1 and len(runs['studies'][0]['history'])==2
                latest=projects.research_read(ident,'run',runs['studies'][0]['latest']['id'])
                assert len(latest['bundle']['manifest']['news_l1'])==2
                assert page.js("document.querySelector('#researchRuns').children.length===1")
                checkpoint(page,'latest-research-and-expandable-history')
                click(page,'#modeDocuments')
                (source/'added.txt').write_text('Capital spending increases with production demand.')
                (source/'report-0.pdf').unlink()
                wait(page,"document.querySelector('#updateScope').textContent.includes('新增 1') && document.querySelector('#updateScope').textContent.includes('待移除 1')")
                gate[0]=True;entered.clear();release.clear();click(page,'#updateButton');assert entered.wait(15)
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
                choose(page,'#projectPicker','__new__');assert page.js("document.querySelector('#updateButton').disabled")
                release.set();gate[0]=False;time.sleep(.3)
                assert projects.semantic_graph(ident)==before
                choose(page,'#projectPicker',ident);wait(page,"!document.querySelector('#updateButton').disabled");click(page,'#updateButton')
                wait(page,"document.querySelector('#projectStatus').textContent==='顯示已完成文件圖。' && document.querySelector('#updateScope').textContent.includes('新增 0')")
                checkpoint(page,'cancel-late-result-preserves-completed-graph-and-retry')
                page.call('Page.reload');wait(page,"document.querySelector('#activeProject')?.textContent==='Capital pool'")
                assert page.js("document.querySelector('#projectSettings').hidden")
                assert page.js("document.querySelector('#projectPicker').value")==ident
                page.language('en');wait(page,"document.querySelector('#updateButton').textContent==='Update document graph'")
                viewport(page,420,900)
                wait(page,'document.documentElement.scrollWidth<=innerWidth+1',seconds=10)
                assert not page.js('window.languageErrors'),page.js('window.languageErrors')
                checkpoint(page,'reopen-restores-sources-global-language-responsive')
        except Exception:
            (output/'report.json').write_text(json.dumps({'boundary':'real HTTP/SQLite/Chromium, fixture external models','status':'failed','steps':steps,'waits':WAIT_LOG},ensure_ascii=False,indent=2))
            if browser:
                (output/'overflow.json').write_text(json.dumps(page.js("({width:innerWidth,scroll:document.documentElement.scrollWidth,elements:[...document.querySelectorAll('body *')].filter(n=>n.getClientRects().length&&n.getBoundingClientRect().right>innerWidth+1).slice(0,30).map(n=>({tag:n.tagName,id:n.id,cls:n.className,width:n.getBoundingClientRect().width,right:n.getBoundingClientRect().right}))})"),ensure_ascii=False,indent=2))
                (output/'failure.png').write_bytes(base64.b64decode(page.call('Page.captureScreenshot',{'format':'png'})['data']))
            raise
        finally:
            release.set()
            if browser:browser.close()
            projects.close();wiki.close();http.shutdown();http.server_close()


if __name__=='__main__':main()
