"""Exercise the served UI in Chromium, with real SQLite and no external model or provider."""
import base64
import datetime as dt
import os
from pathlib import Path
import tempfile
import threading
import time

from browser_chat_language import Browser
import server
from news_atlas.graph_storage import GraphRepository
from news_atlas.search import query_key
from news_atlas.wiki.compiler import WikiService
from test_server import row
from test_wiki import proposal


def run():
    os.environ['NEWS_ATLAS_CACHE_ONLY']='1'
    with tempfile.TemporaryDirectory(prefix='stock-market-') as folder:
        root=Path(folder)
        store=GraphRepository(root/'data/news.sqlite3')
        wiki=WikiService(store,runner=lambda s,j,a,c:{'proposal':proposal(a),'usage':{}},start_worker=False)
        wiki.bridge_request=lambda *a,**k:{'wiki_ready':True,'models':[{'id':'fixture','name':'Fixture'}],'default_model':'fixture'}
        def seed(ident,title):
            symbol=ident.split(':')[1]
            day=(dt.datetime.now(dt.timezone.utc).date()-dt.timedelta(days=1)).isoformat()
            article=row('google',title+' 財報',day,symbol)
            news=store.for_query({'ticker':symbol,'instrument':ident})
            news.save('google',query_key('google',title,'TW'),[article],[])
            return article
        seed('NYSE:TSM','TSM')
        requests=[]
        class Handler(server.Handler):
            def log_message(self,*args):pass
            def do_POST(self):
                requests.append(self.path)
                if self.path=='/api/prices/lens':
                    self.rfile.read(int(self.headers.get('Content-Length','0')))
                    return self.json_response(503,{'error':'No quote provider in browser test'})
                super().do_POST()
        http=server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
        http.store=store;http.wiki=wiki
        url='http://127.0.0.1:'+str(http.server_port)
        os.environ['NEWS_ATLAS_WIKI_ORIGINS']=url
        threading.Thread(target=http.serve_forever,daemon=True).start()
        browser=Browser(root/'chrome')
        try:
            page=browser.page(url,'zh-Hant')
            started=time.monotonic()
            def expect(label,condition):
                nonlocal started
                page.wait(condition)
                print(f'{label} · {(time.monotonic()-started)*1000:.0f} ms',flush=True)
                started=time.monotonic()
            def click(id):
                x,y=page.js(f"""(()=>{{const el=$('{id}');el.scrollIntoView({{block:'center'}});const r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}})()""")
                for event in ('mousePressed','mouseReleased'):
                    page.call('Input.dispatchMouseEvent',dict(type=event,x=x,y=y,button='left',clickCount=1))
            def key(name,code):
                for event in ('keyDown','keyUp'):
                    page.call('Input.dispatchKeyEvent',dict(type=event,key=name,code=name,windowsVirtualKeyCode=code))
            def enter(text,field='ticker'):
                click(field)
                page.js(f"$('{field}').select()")
                page.call('Input.insertText',{'text':text})
            def fill(text):
                enter(text)
                key('Tab',9)
            def capture(name):
                if os.environ.get('MARKET_OUTPUT'):
                    target=Path(os.environ['MARKET_OUTPUT']);target.mkdir(exist_ok=True,parents=True)
                    (target/(name+'.png')).write_bytes(base64.b64decode(page.call('Page.captureScreenshot')['data']))
            expect('News ready',"window.AtlasWiki&&window.AtlasMarkets&&!workspaceRestoring&&AtlasMarkets.resolve('2330')==='TWSE:2330'")
            fill('nvda')
            expect('Bare NVDA', "$('ticker').value==='NVDA'&&$('ticker').dataset.instrument==='NASDAQ:NVDA'&&$('query').value==='NVDA'")
            fill('TSM')
            expect('NYSE lookup', "$('ticker').value==='TSM'&&$('ticker').dataset.instrument==='NYSE:TSM'")
            fill('NYSE:TSM')
            click('modeWiki')
            expect('Wiki ready',"!$('wikiPanel').hidden&&!$('wikiMarketTW').disabled&&$('wikiInstrument').options.length>1")
            click('wikiMarketTW')
            expect('Empty Taiwan catalog links to News',"!$('marketFindNews').hidden&&!$('wikiInstrument').value")
            click('marketFindNews')
            expect('Taiwan draft without implicit search',"""$('wikiPanel').hidden&&$('newsMarketTW').checked&&$('source-massive').disabled&&!$('source-massive').checked&&!$('ticker').value""")
            assert '/api/search' not in requests
            seed('TWSE:2330','台積電')
            seed('TPEX:6488','環球晶')
            plan=wiki.plan({'instrument':'TWSE:2330','model':'fixture','news_db':True,'strategy':'root'})
            wiki.start({'plan_id':plan['plan_id']});wiki.process(wiki.store('TWSE:2330'))
            enter('台積')
            expect('Partial name', "$('tickerOptions-0')?.innerText.includes('2330')&&!$('tickerOptions').hidden")
            capture('short-name')
            click('tickerOptions-0')
            expect('Choose by mouse', "$('ticker').value==='2330'&&$('tickerOptions').hidden&&$('query').value==='台積電'")
            enter('台')
            expect('Multiple candidates', "$('tickerOptions').children.length>1")
            key('Escape',27)
            key('Tab',9)
            expect('Ambiguous input stays unselected', "!$('ticker').checkValidity()&&!$('ticker').dataset.instrument")
            enter('台積')
            key('Enter',13)
            expect('Enter selects unique partial name', "$('ticker').value==='2330'&&$('tickerOptions').hidden")
            enter('台积')
            key('ArrowDown',40)
            key('Enter',13)
            expect('Keyboard selection', "$('ticker').value==='2330'&&$('ticker').dataset.instrument==='TWSE:2330'")
            assert '/api/search' not in requests
            fill('0050')
            expect('Unlisted code offers exchange', "!$('stockVenue').hidden&&!$('ticker').checkValidity()")
            page.js("$('stockVenue').focus()")
            key('ArrowDown',40)
            expect('Manual exchange, no colon', "$('stockVenue').hidden&&$('ticker').value==='0050'&&$('ticker').dataset.instrument==='TWSE:0050'")
            fill('2330')
            expect('TWSE code to issuer',"""$('ticker').value==='2330'&&$('ticker').dataset.instrument==='TWSE:2330'&&$('query').value==='台積電'""")
            click('newsMarketUS')
            expect('US draft restored',"""$('ticker').value==='TSM'&&$('query').value==='TSM'&&!$('source-massive').disabled""")
            click('newsMarketTW')
            fill('環球晶')
            expect('TPEx name to code',"""$('ticker').value==='6488'&&$('ticker').dataset.instrument==='TPEX:6488'&&$('query').value==='環球晶'""")
            page.js("$('query').value='環球晶, 財報'")
            fill('2330.TW')
            expect('Custom terms retained',"$('query').value==='台積電, 財報'")
            page.js("$('query').value='台積電'")
            fill('TPEX:2330')
            expect('Mismatched exchange rejected',"!$('ticker').checkValidity()")
            fill('2330.TW')
            click('submit')
            expect('News loaded from Taiwan DB',"""!controller&&exportMeta.instrument==='TWSE:2330'&&AtlasRuntime.state().counts.loaded===1&&$('priceLoad').disabled""")
            page.js("$('searchPanel').scrollTop=0")
            page.wait("!saving")
            assert store.load_snapshot(store.list_snapshots()[0]['id'])['search']['instrument']=='TWSE:2330'
            capture('news-tw')
            click('modeWiki')
            expect('News → correct Wiki L1',"""$('wikiMarketTW').checked&&!$('wikiMarketTW').disabled&&$('wikiInstrument').value==='TWSE:2330'&&AtlasWiki.runtime.data().nodes.length>0""")
            page.js("$('wikiInstrument').focus()")
            expect('Catalog refreshed without US rows',"""[...$('wikiInstrument').options].map(o=>o.value).sort().join(',')===',TPEX:6488,TWSE:2330'""")
            page.js("AtlasWorkspace.flush()")
            expect('Wiki stock and depth persisted',"fetch('/api/workspace').then(r=>r.json()).then(d=>d.wiki?.instrument==='TWSE:2330'&&d.wiki.controls?.wikiCoverageLevel===$('wikiCoverageLevel').value)")
            capture('wiki-tw')
            enter('環球','wikiStockSearch')
            expect('Wiki local suggestions', "$('wikiStockSearchOptions-0')?.innerText.includes('6488')&&$('wikiInstrument').value==='TWSE:2330'")
            click('wikiStockSearchOptions-0')
            expect('Wiki chooses matching DB', "$('wikiInstrument').value==='TPEX:6488'&&!AtlasWiki.runtime.data().nodes.length")
            enter('臺積','wikiStockSearch')
            key('Enter',13)
            expect('Wiki name search', "$('wikiInstrument').value==='TWSE:2330'&&AtlasWiki.runtime.data().nodes.length>0")
            page.language('en')
            expect('Locale independent',"""document.querySelector('[for=wikiMarketTW]').textContent==='Taiwan'&&$('wikiInstrument').value==='TWSE:2330'""")
            page.js("$('wikiInstrument').focus()")
            for event in ('keyDown','keyUp'):
                page.call('Input.dispatchKeyEvent',dict(type=event,key='End',code='End',windowsVirtualKeyCode=35))
            expect('TPEx without existing Wiki',"$('wikiInstrument').value==='TPEX:6488'&&!AtlasWiki.runtime.data().nodes.length")
            click('wikiMarketUS')
            expect('No stale Taiwan scope',"""!$('wikiInstrument').value&&$('wikiInstrument').options[1].value==='NYSE:TSM'&&!AtlasWiki.runtime.data().nodes.length""")
            click('modeNetwork')
            expect('Draft and graph remain independent',"""$('newsMarketTW').checked&&exportMeta.instrument==='TWSE:2330'""")
            page.js("rememberNews()")
            page.wait("fetch('/api/workspace').then(r=>r.json()).then(d=>d.news?.snapshot?.search?.instrument==='TWSE:2330')")
            page.call('Page.reload')
            expect('Reload rebinds Taiwan graph',"""window.AtlasMarkets&&!workspaceRestoring&&$('newsMarketTW').checked&&exportMeta.instrument==='TWSE:2330'&&AtlasRuntime.state().counts.loaded===1""")
            page.js("AtlasWorkspace.flush()")
            expect('Reload keeps short code', "$('ticker').value==='2330'&&$('ticker').dataset.instrument==='TWSE:2330'")
            click('newsMarketUS')
            assert '/api/prices/lens' not in requests,requests
            seed('NASDAQ:NVDA','NVDA')
            fill('NVDA')
            click('submit')
            expect('Short code submitted with canonical ID', "!controller&&exportMeta.instrument==='NASDAQ:NVDA'&&exportMeta.ticker==='NVDA'&&$('ticker').value==='NVDA'")
            page.wait("!saving")
            assert not page.js('languageErrors')
            assert not set(requests)&{'/api/wiki/jobs','/api/wiki/plan'},requests
        except Exception:
            print(page.js("""[languageErrors, ...['ticker','query','wikiInstrument','priceStatus','wikiStatus','status','saveStatus'].map(id=>document.getElementById(id)?.value??document.getElementById(id)?.textContent)]"""))
            capture('failure')
            raise
        finally:
            browser.close();http.shutdown();http.server_close()


if __name__=='__main__':
    run()
