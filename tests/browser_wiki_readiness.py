"""Real SQLite, HTTP, browser and News→Wiki entry. Only publication uses a fixture model."""
import json
import os
from pathlib import Path
import tempfile
import threading
import time
import base64
import argparse

import server
from browser_chat_language import Browser
from news_atlas.graph_storage import GraphRepository
from news_atlas.search import query_key
from news_atlas.wiki.compiler import WikiService
from test_server import row
from test_wiki import proposal


def main():
    parser=argparse.ArgumentParser();parser.add_argument('--report-dir',type=Path);args=parser.parse_args()
    if args.report_dir:args.report_dir.mkdir(parents=True,exist_ok=True)
    checkpoints=[]
    with tempfile.TemporaryDirectory(prefix='wiki-readiness-') as tmp:
        folder = Path(tmp)
        news = GraphRepository(folder/'data/news.sqlite3')
        calls = []
        def runner(store, job, article, context):
            calls.append(store.instrument)
            return {'proposal':proposal(article),'usage':{}}
        wiki = WikiService(news, runner=runner, start_worker=False)
        wiki.bridge_request = lambda *args, **kw: {'wiki_ready':True,'models':[{'id':'fixture','name':'Fixture'}],'default_model':'fixture'}
        def evidence(symbol, suffix):
            return row('massive',title=symbol+' evidence '+suffix, day='2026-11-04', suffix=symbol+suffix, symbols=[symbol])
        def publish(symbol, suffix):
            article=evidence(symbol,suffix)
            plan=wiki.plan({'instrument':'NASDAQ:'+symbol,'model':'fixture','articles':[article]})
            wiki.start({'plan_id':plan['plan_id']})
            wiki.process(wiki.store('NASDAQ:'+symbol))
            store=wiki.store('NASDAQ:'+symbol);store.configure({**store.config(),'enabled':False,'catch_up':False})
        for symbol in ('TSLA','AAPL','MSFT'):
            news.for_ticker(symbol).save('massive',query_key('massive',symbol),[evidence(symbol,'one')],[])
        publish('TSLA','one');publish('AAPL','one')
        class Handler(server.Handler):
            def log_message(self, *args): pass
            def do_GET(self):
                baseline=os.environ.get('WIKI_BASELINE_JS')
                if baseline and self.path.split('?')[0]=='/wiki-view.js':
                    body=Path(baseline).read_bytes();self.send_response(200)
                    self.send_header('Content-Type','text/javascript');self.send_header('Content-Length',str(len(body)))
                    self.end_headers();self.wfile.write(body);return
                return super().do_GET()
        http = server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
        http.store=news;http.wiki=wiki
        url='http://127.0.0.1:'+str(http.server_port)
        os.environ['NEWS_ATLAS_WIKI_ORIGINS']=url
        threading.Thread(target=http.serve_forever,daemon=True).start()
        browser=Browser(folder/'chrome')
        try:
            page=browser.page(url)
            page.wait("typeof AtlasWiki!=='undefined'&&!workspaceRestoring")
            page.js("""window.reads=[];window.writes=[];window.holdState=false;window.holdGraph=false;window.failState=false;window.stateReads=0;
                const originalFetch=fetch;
                window.fetch=async(url,options)=>{
                 const path=String(url);if(!path.startsWith('/api/wiki/'))return originalFetch(url,options);
                 if(options?.method==='POST')writes.push(path);
                 if(path.includes('/jobs?')&&holdState)await new Promise(r=>window.releaseState=r);
                 if(path.includes('/jobs?')&&failState)return new Response(JSON.stringify({error:'Fixture state unavailable'}),{status:503});
                 const r=await originalFetch(url,options);
                 if(path.includes('/graph?')){
                  const v=await r.clone().json();
                  reads.push({path,kind:v.kind,stock:v.instrument,upserts:v.rows?.nodes?.upsert?.length,full:!!v.graph});
                  if(holdGraph)await new Promise(r=>window.releaseGraph=r);
                 }
                 if(path.includes('/jobs?'))stateReads++;
                 return r;
                };void 0""")
            # Fixture selection only; navigation and activation use trusted mouse events.
            page.js('pendingSearchMeta='+json.dumps({'instrument':'NASDAQ:TSLA','ticker':'TSLA'})+';acceptSearchGraph('+json.dumps(server.graph_payload([evidence('TSLA','one')]))+',true)')
            page.wait("reads.length===1")
            page.js("holdGraph=true;holdState=true;stateReads=0")
            def click(ident):
                box=page.js("(()=>{const n=document.getElementById("+json.dumps(ident)+");n.scrollIntoView({block:'center'});const b=n.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}})()")
                for event in ('mousePressed','mouseReleased'):
                    page.call('Input.dispatchMouseEvent',dict(type=event,button='left',clickCount=1,**box))
            def checkpoint(name, started, expectation, predicate):
                observation=page.js("({enabled:!$('wikiStart').disabled,label:$('wikiStart').textContent,global:$('backgroundTasks')?.textContent,status:$('wikiStatus').textContent,nodes:AtlasWiki.runtime.state().counts.loaded,stock:AtlasWiki.runtime.state().instrument,writes:[...writes]})")
                record={'checkpoint':name,'wait_ms':round((time.perf_counter()-started)*1000),'expected':expectation,'ui':observation,'passed':bool(page.js(predicate))}
                checkpoints.append(record);print(json.dumps(record,ensure_ascii=False),flush=True)
                if args.report_dir:
                    (args.report_dir/'browser-readiness.json').write_text(json.dumps(checkpoints,ensure_ascii=False,indent=2)+'\n')
                    shot=page.call('Page.captureScreenshot',{'format':'png'})['data']
                    (args.report_dir/(str(len(checkpoints))+'-readiness.png')).write_bytes(base64.b64decode(shot))
                assert record['passed'],expectation
            started=time.perf_counter();click('modeWiki')
            page.wait("typeof releaseState==='function'")
            checkpoint('warm content before authoritative status',started,'Show saved graph, block submission until current work is known',"$('wikiStart').disabled&&AtlasWiki.runtime.state().counts.loaded===2&&!writes.some(p=>p==='/api/wiki/plan')")
            page.check('Unconfirmed Wiki scope is not presented as empty',
                       "!$('wikiSelection').innerText.includes('已載入 0 篇')&&!$('wikiPublishedResult').innerText.includes('尚無已發布版本')")
            started=time.perf_counter();page.js('holdState=false;releaseState()')
            page.wait("typeof releaseGraph==='function'&&stateReads>0&&$('wikiModel').value")
            checkpoint('fresh controls while graph held',started,'Continue usable while graph is still pending; top header names the read',"!$('wikiStart').disabled&&$('backgroundTasks').textContent.includes('圖譜')")
            started=time.perf_counter()
            # No model work is running yet: the adaptive idle interval is 15 seconds.
            deadline=time.monotonic()+25
            while not page.js("stateReads>=2&&/[1-9][0-9]* 秒/.test($('backgroundTasks').textContent)"):
                assert time.monotonic()<deadline, 'Idle status did not refresh during the held graph read'
                time.sleep(.06)
            checkpoint('progress polling during held graph',started,'Elapsed seconds remain visible, state keeps polling, and graph fetch stays single-flight',"!$('wikiStart').disabled&&reads.length===2&&stateReads>=2&&!$('backgroundTasks').textContent.includes('確認 Wiki 工作狀態')")
            # The new article is in the database, beyond the currently rendered graph.
            news.for_ticker('TSLA').save('massive',query_key('massive','TSLA'),[evidence('TSLA','one'),evidence('TSLA','two')],[])
            started=time.perf_counter();click('wikiStart');click('wikiStart')
            page.wait("writes.filter(p=>p==='/api/wiki/jobs').length===1")
            checkpoint('activate once during graph loading',started,'A real click submits one plan/job; repeat click is blocked',"writes.filter(p=>p==='/api/wiki/plan').length===1&&writes.filter(p=>p==='/api/wiki/jobs').length===1&&$('wikiStart').disabled")
            started=time.perf_counter();page.js('holdGraph=false;releaseGraph()')
            page.wait("$('wikiStart').textContent==='整理中…'")
            checkpoint('queued work survives graph completion',started,'Old graph response cannot re-enable submission or reset active status',"$('wikiStart').disabled&&!$('wikiPause').hidden")
            assert calls==['NASDAQ:TSLA','NASDAQ:AAPL'],calls
            jobs=wiki.store('NASDAQ:TSLA').jobs()
            assert any(j['status']=='queued' and j['payload']['revisions'] for j in jobs),jobs
            # Stop only the isolated fixture queue, then verify outage and recovery.
            wiki.stop_maintenance({'instrument':'NASDAQ:TSLA'})
            started=time.perf_counter();click('modeNetwork');page.js('failState=true');click('modeWiki')
            page.wait("$('wikiStatus').textContent.includes('Fixture state unavailable')")
            checkpoint('fresh state failure',started,'Saved content stays readable, but unknown work status blocks starting',"$('wikiStart').disabled&&AtlasWiki.runtime.state().counts.loaded===2")
            started=time.perf_counter();click('modeNetwork');page.js('failState=false');click('modeWiki')
            page.wait("!$('wikiStart').disabled")
            checkpoint('revisit recovers controls',started,'Retry restores controls without another model submission',"writes.filter(p=>p==='/api/wiki/jobs').length===1&&!$('wikiStart').disabled")
            assert not page.js('languageErrors'),page.js('languageErrors')
        finally:
            browser.close();http.shutdown();http.server_close();wiki.close()


if __name__=='__main__': main()
