"""Real workbench assets and isolated SQLite; delayed reads exercise language ownership.

No production data or external provider/model calls.
"""
import json
import os
from pathlib import Path
import subprocess
import tempfile
import threading
from unittest.mock import patch

import server
from browser_chat_language import Browser
from news_atlas.graph_storage import GraphRepository
from news_atlas.search import query_key
from news_atlas.projects import Projects
from news_atlas.wiki.compiler import WikiService
from test_server import row
from test_wiki import proposal


def main():
    with tempfile.TemporaryDirectory(prefix='workbench-language-') as tmp:
        root = Path(tmp)
        news = GraphRepository(root/'data/news.sqlite3')
        rows = [row('massive', title='Tesla fixture evidence', day='2026-11-04',
                    suffix='language', symbols=['TSLA'])]
        news.for_ticker('TSLA').save('massive', query_key('massive', 'TSLA'), rows, [])
        wiki = WikiService(news, runner=lambda s,j,a,c: {'proposal':proposal(a),'usage':{}}, start_worker=False)
        plan = wiki.plan({'instrument':'NASDAQ:TSLA','model':'fixture','articles':rows})
        wiki.start({'plan_id':plan['plan_id']}); wiki.tick(); wiki.tick()
        wiki.bridge_request = lambda *a,**kw: {'wiki_ready':True,'models':[{'id':'fixture','name':'Fixture'}],'default_model':'fixture'}
        class Handler(server.Handler):
            def log_message(self, *args): pass
            def do_POST(self):
                if self.path == '/api/prices/lens':
                    self.rfile.read(int(self.headers.get('Content-Length','0')))
                    return self.json_response(200, {'ticker':'TSLA','observations':{}})
                return super().do_POST()
        http = server.ThreadingHTTPServer(('127.0.0.1', 0), Handler)
        source=root/'documents';source.mkdir()
        projects=Projects(news.data_root,roots=[source],wiki=wiki,start_worker=False)
        http.store = news; http.wiki = wiki; http.projects = projects
        url = 'http://127.0.0.1:'+str(http.server_port)
        threading.Thread(target=http.serve_forever, daemon=True).start()
        browser = None
        bridge = subprocess.Popen(['node', str(Path(__file__).with_name('arena_journey_bridge.mjs')),
                                   str(news.data_root/'private')],stdout=subprocess.PIPE,text=True)
        try:
            assert bridge.stdout.readline().strip() == 'FIXTURE_BRIDGE_READY'
            with patch.dict(os.environ, {'NEWS_ATLAS_WIKI_ORIGINS':url}):
                browser = Browser(root/'chrome')
                page = browser.page(url, lang='zh-Hant', init_script="""if(window===top){window.holdJobs=true;window.jobWaiters=[];window.apiReads=[];
                  window.apiGate=null;window.apiWaiters=[];window.apiFixture=null;window.apiTimeout=null;
                  const languageFetch=fetch;
                  window.fetch=async(u,o)=>{
                    const path=new URL(u,location.href).pathname,method=o?.method||'GET',key=method+' '+path;
                    const entry={url:String(u),method};if(path.startsWith('/api/'))apiReads.push(entry);
                    if(holdJobs&&String(u).includes('/api/wiki/jobs?'))await new Promise(r=>jobWaiters.push(r));
                    if(apiGate===key)await new Promise(r=>apiWaiters.push(r));
                    if(apiTimeout===key)throw new DOMException('Fixture timeout','TimeoutError');
                    const r=apiFixture?.[key]?new Response(JSON.stringify(apiFixture[key])):await languageFetch(u,o);
                    entry.status=r.status;return r;
                  };void 0}""")
                page.wait("typeof AtlasWiki!=='undefined'&&!workspaceRestoring")
                page.js('pendingSearchMeta={instrument:"NASDAQ:TSLA",ticker:"TSLA"};acceptSearchGraph('+json.dumps(server.graph_payload(rows))+',true)')
                page.wait("AtlasRuntime.state().counts.loaded>0")
                page.js("document.getElementById('modeWiki').click()")
                page.wait("jobWaiters.length>0")
                page.language('en')
                check_english(page, 'English Wiki while status read is pending')
                page.js("holdJobs=false;jobWaiters.splice(0).forEach(r=>r())")
                page.wait("!document.getElementById('wikiStart').disabled")
                check_english(page, 'English Wiki after status response')
                page.js("""window.languageJob={id:'language-worker',status:'running',done:0,usage:{},payload:{
                  workers:3,strategy:'root',revisions:['fixture'],model:'fixture',
                  graph_selection:{mode:'coverage',trees:[{root_id:'fixture',title:'Fixture tree',articles:[],targets:[]}]},
                  workers_state:{1:{status:'running',stage:'compiling',sdk_stage:'awaiting_model',sdk_quiet_minutes:2,
                    model:'fixture',root_id:'fixture',tree:1,total_trees:1,parts:4,completed_parts:1,targets:3,context_articles:4}}}};
                  languageJob.payload.workers_state[2]={...languageJob.payload.workers_state[1]};languageJob.payload.workers_state[3]={...languageJob.payload.workers_state[1]};
                  const jobFetch=fetch;window.fetch=async(u,o)=>{
                    const r=await jobFetch(u,o);
                    if(languageJob&&String(u).includes('/api/wiki/jobs?')){
                      const v=await r.json();v.jobs=[languageJob];v.coverage={...v.coverage,trees:{total:1,done:0,pending:1}};v.config={...v.config,workers:3,strategy:'root'};
                      return new Response(JSON.stringify(v),{status:r.status,headers:r.headers});
                    }return r;
                  };AtlasWiki.refresh();void 0""")
                page.wait("!!document.getElementById('wikiWorkerProgress')")
                page.js("document.getElementById('wikiWorkerProgress').open=true")
                check_english(page, 'English Wiki with a worker waiting for model output')
                previous='modeWiki'
                for mode in ('modeNetwork','modeDocuments','modeWiki','modeArena','modeWiki'):
                    if mode == 'modeDocuments': page.js("apiGate='GET /api/projects/catalog'")
                    page.js('document.getElementById('+json.dumps(mode)+').click()')
                    page.wait("document.getElementById("+json.dumps(mode)+").classList.contains('active')")
                    if mode == 'modeWiki':
                        page.wait("!!document.getElementById('wikiWorkerProgress')")
                        check_english(page, 'Reenter running Wiki from '+previous)
                    elif mode == 'modeDocuments':
                        page.wait("apiWaiters.length>0&&!document.getElementById('projectWorkbench').hidden")
                        assert page.js("document.getElementById('projectPicker').options[0].text") == '＋New project'
                        check_english(page, 'Project controls before catalog response', ['projectLeft'])
                        release_api(page)
                    elif mode == 'modeArena':
                        page.wait("document.querySelector('#arenaPanel iframe')?.contentWindow?.AtlasI18n?.language()==='en'")
                        page.wait("document.querySelector('#arenaPanel iframe').contentDocument.getElementById('openConnections')?.textContent==='Model connections'")
                        assert not page.js("document.querySelector('#arenaPanel iframe').contentWindow.languageErrors")
                    previous=mode
                page.js("languageJob=null;AtlasWiki.refresh();void 0")
                page.wait("!document.getElementById('wikiStart').disabled")
                # Export keeps the requested document language, but its UI follows
                # the current locale while pending and when the response arrives.
                page.language('zh-Hant')
                page.js("apiGate='GET /api/wiki/markdown';document.getElementById('wikiExport').click()")
                page.wait("apiWaiters.length>0")
                page.language('en')
                page.wait("document.getElementById('wikiExport').textContent==='Exporting…'")
                check_english(page, 'Export pending after language switch')
                release_api(page)
                page.wait("!document.getElementById('wikiExport').disabled")
                assert page.js("document.getElementById('wikiExport').textContent") == 'Export Markdown'
                assert page.js("document.getElementById('wikiStatus').textContent").startswith('Markdown generated;')
                page.language('zh-Hant');page.language('en')
                check_english(page, 'Export completion and restored button')
                # Known errors retain a language-independent message. No real
                # network timeout or model execution is needed for this ordering.
                page.language('zh-Hant')
                page.js("apiTimeout='GET /api/wiki/markdown';document.getElementById('wikiExport').click()")
                page.wait("document.getElementById('wikiStatus').classList.contains('error')")
                page.language('en')
                assert page.js("document.getElementById('wikiStatus').textContent").startswith('Read timed out.')
                check_english(page, 'Known asynchronous error after language switch')
                page.js("apiTimeout=null")
                # A delayed planning response used to mix a Chinese phase with an
                # English elapsed-time suffix; noop used raw Chinese server text.
                page.language('zh-Hant')
                page.js("""apiFixture={'POST /api/wiki/plan':{plan_id:'language-noop'},'POST /api/wiki/jobs':{
                    status:'noop',message:'此範圍沒有待辦；未啟動模型，原設定保留。'}};
                    apiGate='POST /api/wiki/plan';document.getElementById('wikiStart').click()""")
                page.wait("apiWaiters.length>0")
                page.wait("document.getElementById('wikiStatus').textContent.includes(' 秒')")
                page.language('en')
                check_english(page, 'Planning timer after language switch')
                release_api(page)
                page.wait("document.getElementById('wikiStatus').textContent.startsWith('No pending work')")
                page.language('zh-Hant');page.language('en')
                check_english(page, 'No pending work completion')
                assert page.js("document.getElementById('wikiStatus').getAttribute('aria-busy')") == 'false'
                page.language('zh-Hant')
                page.js("""apiFixture={'POST /api/wiki/apply':{status:'noop'}};apiGate='POST /api/wiki/apply';
                    document.getElementById('relationOpen').click();
                    document.getElementById('wikiWorkers').value='5';
                    document.getElementById('wikiWorkers').dispatchEvent(new Event('input'));
                    document.getElementById('wikiApply').click()""")
                page.wait("apiWaiters.length>0")
                page.language('en')
                assert page.js("document.getElementById('wikiApplyStatus').textContent") == 'Applying settings…'
                check_english(page, 'Apply settings pending after language switch')
                release_api(page)
                page.wait("document.getElementById('wikiStatus').textContent==='Settings applied. Nothing left in this target. Model remains idle.'")
                check_english(page, 'Apply settings completed')
                page.js("apiFixture=null;document.getElementById('researchOpen').click()")
                page.wait("!document.getElementById('researchPanel').hidden&&!document.getElementById('researchSubmit').disabled")
                check_english(page, 'L2 availability and saved research routes')
                failures=page.js("apiReads.filter(r=>r.status>=400)")
                assert not failures, failures
                assert not page.js('languageErrors'), page.js('languageErrors')
                print(json.dumps({'api_routes':page.js("[...new Set(apiReads.filter(r=>r.status<400).map(r=>r.method+' '+new URL(r.url,location.href).pathname))].sort()")}),flush=True)
        finally:
            if browser: browser.close()
            bridge.terminate()
            try: bridge.wait(timeout=5)
            except subprocess.TimeoutExpired: bridge.kill();bridge.wait()
            http.shutdown(); http.server_close(); projects.close(); wiki.close()


def release_api(page):
    page.js("apiGate=null;apiWaiters.splice(0).forEach(r=>r())")


def check_english(page, label, roots=None):
    roots=roots or ['wikiControls','wikiStatus','wikiSettings','backgroundTasks','wikiLive','researchPanel']
    remaining = page.js("(()=>{const roots="+json.dumps(roots)+";"+"""
      return roots.flatMap(id=>{
        const root=document.getElementById(id);if(!root)return [];
        const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),found=[];
        while(walker.nextNode()){
          const e=walker.currentNode.parentElement,text=walker.currentNode.textContent.trim();
          if(e.getClientRects().length&&!e.closest('option,script,style,.raw')&&/[\\u3400-\\u9fff]/.test(text))
            found.push({root:id,id:e.id,tag:e.tagName,text});
        }return found;
      });
    })()""")
    print(json.dumps({'checkpoint':label,'untranslated':remaining},ensure_ascii=False),flush=True)
    assert not remaining, label


if __name__ == '__main__': main()
