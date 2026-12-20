"""BDD: physical settings/continue/apply/retry actions, real HTTP and temporary SQLite.
No production data, credentials or model calls. Report each wait and visible state.
"""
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
    with tempfile.TemporaryDirectory(prefix='wiki-worker-settings-') as tmp:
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
        rows=[evidence('TSLA',str(i)) for i in range(12)]
        news.for_ticker('TSLA').save('massive',query_key('massive','TSLA'),rows,[])
        store=wiki.store('NASDAQ:TSLA')
        universe={'ticker':'TSLA','separate':False,'articles':[{'provider':'massive','id':a['id']} for a in rows]}
        store.configure({**store.config(),'workers':1,'strategy':'root','include_vix':True,'graph_universe':universe})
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
            page.js("window.workerRequests=[];const originalFetch=fetch;window.fetch=async(url,options)=>{if(String(url).startsWith('/api/wiki/')&&options?.method==='POST')workerRequests.push({path:String(url),body:JSON.parse(options.body)});return originalFetch(url,options)};void 0")
            page.js('pendingSearchMeta='+json.dumps({'instrument':'NASDAQ:TSLA','ticker':'TSLA'})+';acceptSearchGraph('+json.dumps(server.graph_payload(rows))+',true)')
            def click(ident):
                box=page.js("(()=>{const n=document.getElementById("+json.dumps(ident)+");n.scrollIntoView({block:'center'});const b=n.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}})()")
                for event in ('mousePressed','mouseReleased'):
                    page.call('Input.dispatchMouseEvent',dict(type=event,button='left',clickCount=1,**box))
            def choose(value,control='wikiWorkers',choices=(1,3,5,10)):
                click(control)
                for kind in ('keyDown','keyUp'):page.call('Input.dispatchKeyEvent',{'type':kind,'key':'Home','code':'Home','windowsVirtualKeyCode':36})
                for _ in range(choices.index(value)):
                    for kind in ('keyDown','keyUp'):page.call('Input.dispatchKeyEvent',{'type':kind,'key':'ArrowDown','code':'ArrowDown','windowsVirtualKeyCode':40})
                for kind in ('keyDown','keyUp'):page.call('Input.dispatchKeyEvent',{'type':kind,'key':'Enter','code':'Enter','windowsVirtualKeyCode':13})
                page.wait("document.getElementById("+json.dumps(control)+").value==="+json.dumps(str(value)))
            def checkpoint(name,started,**extra):
                state=page.js("({selected:$('wikiWorkers').value,status:$('wikiStatus').textContent,settings_status:$('wikiApplyStatus').textContent,dialog_open:$('wikiSettings').open,start_disabled:$('wikiStart').disabled,vix_visible:!!$('wikiVix')})")
                result={'checkpoint':name,'wait_ms':round((time.perf_counter()-started)*1000),**state,**extra}
                checkpoints.append(result);print(json.dumps(result,ensure_ascii=False),flush=True)
                if args.report_dir:
                    (args.report_dir/'worker-settings.json').write_text(json.dumps(checkpoints,ensure_ascii=False,indent=2)+'\n')
                    shot=page.call('Page.captureScreenshot',{'format':'png'})
                    (args.report_dir/(str(len(checkpoints)).zfill(2)+'.png')).write_bytes(base64.b64decode(shot['data']))
            started=time.perf_counter()
            click('modeWiki');page.wait("!$('wikiStart').disabled")
            click('relationOpen');page.wait("$('wikiSettings').open&&!$('wikiWorkers').disabled")
            assert page.js("$('wikiWorkers').value==='1'")
            before=len(store.jobs());choose(10)
            assert page.js("$('wikiCoverageLevel').value==='high'")
            choose('low','wikiCoverageLevel',('low','medium','high'))
            page.wait("$('wikiSelectedCoverage').textContent.includes('Low')")
            checkpoint('preview Low with legacy settings without starting a job',started)
            assert not page.js("$('wikiVix')"),'VIX control must be removed even for legacy include_vix=true'
            click('wikiSettingsClose');click('relationOpen')
            page.wait("$('wikiSettings').open&&$('wikiWorkers').value==='10'")
            assert len(store.jobs())==before,'Changing settings must not start a model job'
            checkpoint('select 10, close and reopen: draft retained, no job started',started)
            click('wikiSettingsClose')
            started=time.perf_counter();click('wikiStart')
            page.wait("workerRequests.some(r=>r.path==='/api/wiki/jobs')&&!!$('wikiStop')")
            page.wait("$('wikiStatus').textContent.includes('工作已排入')")
            submitted=page.js("workerRequests.filter(r=>r.path==='/api/wiki/plan').at(-1).body")
            checkpoint('continue uses 10 workers and retires legacy VIX',started,submitted_workers=submitted['workers'],submitted_vix=submitted.get('include_vix'))
            assert submitted['coverage_level']=='low' and store.jobs()[0]['payload']['coverage_level']=='low'
            assert submitted['workers']==10,'Continue submitted the previous worker count'
            assert submitted['include_vix'] is False
            assert store.jobs()[0]['payload']['workers']==10
            assert store.config()['include_vix'] is False
            assert len(store.jobs())==before+1

            # A queued single/parallel job must be replaced explicitly, not mutated
            # under its frozen evidence. Already-published source coverage survives.
            old=store.jobs()[0]['id'];before_done=wiki.coverage(store)['scope_done']
            click('relationOpen');choose(3)
            page.wait("!$('wikiApply').hidden&&!$('wikiApply').disabled")
            started=time.perf_counter();click('wikiApply')
            page.wait("!$('wikiSettings').open&&$('wikiStatus').textContent.includes('依新設定接續')")
            checkpoint('apply 3 replaces active job and retains saved coverage',started)
            jobs=store.jobs()
            assert next(job for job in jobs if job['id']==old)['status']=='cancelled'
            active=next(job for job in jobs if job['status']=='queued')
            assert active['payload']['workers']==3 and active['id']!=old
            assert wiki.coverage(store)['scope_done']==before_done

            started=time.perf_counter();click('wikiStop');page.wait("!$('wikiStart').disabled")
            checkpoint('stop releases controls',started)
            click('relationOpen');choose(5);click('wikiSettingsClose')
            # Deterministic server rejection: the UI must retain the selection for retry.
            normal_plan=wiki.plan
            def reject(body,*args,**kwargs):
                if not kwargs.get('counts_only'):
                    raise ValueError('Fixture temporary plan failure')
                return normal_plan(body,*args,**kwargs)
            wiki.plan=reject;before=len(store.jobs())
            started=time.perf_counter();click('wikiStart')
            page.wait("!$('wikiStart').disabled&&$('wikiStatus').textContent.includes('Fixture temporary plan failure')")
            checkpoint('failed submission preserves 5 workers and enables retry',started)
            assert len(store.jobs())==before
            click('relationOpen')
            assert page.js("$('wikiWorkers').value==='5'&&!$('wikiApply').hidden")
            click('wikiSettingsClose');wiki.plan=normal_plan
            started=time.perf_counter();click('wikiStart')
            page.wait("!!$('wikiStop')&&$('wikiStatus').textContent.includes('工作已排入')")
            checkpoint('retry submits 5 workers once',started)
            assert store.jobs()[0]['payload']['workers']==5
            assert len(store.jobs())==before+1
            assert not page.js('languageErrors'),page.js('languageErrors')
        except Exception:
            print('FAILURE',page.js("({requests:workerRequests.map(r=>({path:r.path,workers:r.body.workers})),errors:languageErrors,status:$('wikiStatus').textContent,active:$('wikiLiveStatus')?.innerText,open:$('wikiSettings').open,disabled:$('wikiStart').disabled})"),flush=True)
            checkpoint('failure diagnostics',time.perf_counter())
            raise
        finally:
            browser.close();http.shutdown();http.server_close();wiki.close()


if __name__=='__main__': main()
