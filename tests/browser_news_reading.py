"""Black-box reading paths with real pointer/keyboard input, isolated HTTP + SQLite.

Run with PYTHONPATH=tests:. python tests/browser_news_reading.py [--report-dir DIR].
No remote markets, saved user data or model invocations. Only fixture data and
response order are controlled. Check visible UI plus canvas/context health on startup.
"""
import argparse
import base64
import json
import os
from pathlib import Path
import tempfile
import threading
import time

from browser_chat_language import Browser
from news_atlas.graph_storage import GraphRepository
from news_atlas.model import article, enrich
from news_atlas.price_lens import measurements
from news_atlas.wiki.compiler import WikiService
import server


def snapshot(symbol):
    rows = []
    for i in range(130):
        provider = 'google' if i < 80 else 'yahoo'
        publisher = {0:'Reuters', 1:'Bloomberg', 2:'CBS'}.get(i, 'Market Daily')
        title = {0:'Tesla Cybertruck refund claims grow', 1:'Tesla robotaxi availability',
                 2:'Cybertruck refunds grow at Tesla'}.get(i, ('SpaceX ' if i % 2 else '') + symbol + ' story ' + str(i))
        stamp = '2026-11-06T14:06:25Z' if i < 3 else '2026-11-06T15:00:00Z'
        if i == 4:
            stamp = '2026-11-05'
        elif i == 5:
            stamp = '2026-11-12T15:15:00Z'
        if symbol=='TSM' and i in (6,7,8):
            title,publisher,stamp={
                6:('台積電(TSM.US)盤前升超7%','Market Wire','2026-11-06T14:06:25Z'),
                7:('台積電考慮生產先進記憶體','Markets','2026-11-06T14:06:11Z'),
                8:('台積電(TSM.N)盤前漲7.5%。','Business Brief','2026-11-06T14:05:43Z')
            }[i]
        row = article(provider, title, f'https://example.test/report/{i}', stamp, publisher,
                      title+' – '+publisher if not i else 'A distinct summary of this report.', [symbol])
        if symbol=='TSM' and i in (6,7,8):
            # RSS rows receive their issuer from the headline, not provider tags.
            row=enrich({**row,'symbols':[]})
        if i == 80:
            row['source']['via'] = 'google_news_rss'
        rows.append(row)
    edges = [{'source':rows[0]['id'], 'target':rows[i]['id'], 'type':'shared_entity',
              'id':'pair'+str(i), 'weight':.89, 'days_apart':0, 'evidence':[]} for i in [1,2]]
    if symbol=='TSM':
        edges.extend({'source':rows[6]['id'],'target':rows[i]['id'],'type':'shared_entity',
                      'id':'pair'+str(i),'weight':.79,'days_apart':0,'evidence':[]} for i in (7,8))
    days = ['2026-11-'+str(i).zfill(2) for i in (6,9,10,11,12)]
    closes = [100,90,80,70,60] if symbol=='NVDA' else [100,110,120,130,140]
    bars = [dict(date=d,close=c) for d,c in zip(days,closes)]
    return {'name':symbol, 'id':symbol, 'created_at':'2026-11-14T12:00:00Z',
            'search':dict(ticker=symbol,instrument=('NYSE:' if symbol=='TSM' else 'NASDAQ:')+symbol,
                          query=symbol,start='2026-11-01',end='2026-11-12'),
            'source_graphs':{'google':{'articles':rows[:80],'relations':edges},
                             'yahoo':{'articles':rows[80:],'relations':[]}},'cross_relations':[],
            'view':{'sources':['google','yahoo'],'separate':False,
                    'channel_definitions':[{'id':'other','name':'Other','keywords':[]}],
                    'price_focus':{'mix':.78,'horizon':3,'ticker':symbol,'as_of':days[-1],
                                   'observations':measurements(rows,bars),'bars':bars}}}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--report-dir',type=Path)
    output = parser.parse_args().report_dir
    if output:
        output.mkdir(exist_ok=True,parents=True)
    fixtures = {x:snapshot(x) for x in ('TSLA','NVDA','TSM')}
    # This saved intraday selection has a different baseline from a manual
    # calendar focus on the same day. No extra click should be necessary.
    nvda=fixtures['NVDA']
    nvda['view'].update(selected_id=nvda['source_graphs']['google']['articles'][3]['id'],
                        time_focus={'enabled':True,'date':'2026-11-06'})
    pending = threading.Event()
    mount_wiki = threading.Event()
    calls = []
    class Handler(server.Handler):
        def log_message(self,*args):
            pass

        def do_GET(self):
            # Workspace may resolve while the later Wiki bundle is still in flight.
            if self.path.split('?')[0]=='/wiki-view.js':
                mount_wiki.wait(30)
            if self.path=='/api/workspace':
                saved=dict(fixtures['TSLA'])
                saved['search']={**saved['search'],'snapshot_created_at':saved.pop('created_at')}
                return self.json_response(200,{'news':{'snapshot':saved}})
            if self.path=='/api/snapshots':
                return self.json_response(200,{'snapshots':[{k:s[k] for k in ('id','name','created_at')} for s in fixtures.values()]})
            if self.path.startswith('/api/snapshots/'):
                symbol=self.path.rsplit('/',1)[-1]
                if symbol=='TSM':
                    pending.wait(12)
                return self.json_response(200,fixtures[symbol])
            if self.path=='/api/arena/runs':
                return self.json_response(503,{'error':'status unavailable'})
            return super().do_GET()

        def do_POST(self):
            calls.append(self.path)
            if self.path in ('/api/prices/lens','/api/search','/api/wiki/jobs'):
                return self.json_response(409,{'error':'unexpected external work'})
            return super().do_POST()

    with tempfile.TemporaryDirectory(prefix='stock-reader-') as tmp:
        root=Path(tmp)
        news=GraphRepository(root/'data/news.sqlite3')
        wiki=WikiService(news,start_worker=False)
        wiki.bridge_request=lambda *a,**kw:{'wiki_ready':True,'models':[]}
        http=server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
        http.store=news
        http.wiki=wiki
        url='http://127.0.0.1:'+str(http.server_port)
        os.environ['NEWS_ATLAS_WIKI_ORIGINS']=url
        threading.Thread(target=http.serve_forever,daemon=True).start()
        browser=Browser(root/'browser')
        records=[]
        try:
            page=browser.page(url,'zh-Hant')
            js=page.js
            page.wait("document.querySelectorAll('#list [data-article-id]').length===100 && !!document.querySelector('#snapshots button')")
            def click(selector):
                point=js("""(s=>{const e=document.querySelector(s);if(!e)throw Error('No control '+s);
                   e.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
                   const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,top=document.elementFromPoint(x,y);
                   if(!r.width||!r.height||!e.contains(top))throw Error(s+' covered by '+top?.outerHTML.slice(0,90));
                   return {x,y}})("""+json.dumps(selector)+")")
                for kind in ('mouseMoved','mousePressed','mouseReleased'):
                    page.call('Input.dispatchMouseEvent',dict(type=kind,button='left',clickCount=1,**point))

            def fill(selector,value):
                click(selector)
                for kind in ('keyDown','keyUp'):
                    page.call('Input.dispatchKeyEvent',dict(type=kind,key='a',code='KeyA',modifiers=2,windowsVirtualKeyCode=65))
                page.call('Input.insertText',{'text':value})

            def search(term):
                fill('#rootQuery',term)
                click('#rootSearchSubmit')

            def observe():
                return js("""(()=>{const q=s=>document.querySelector(s),text=s=>q(s)?.innerText;
                 return {view:text('#newsContext'),query:text('#rootSearchStatus'),page:text('#list nav span'),
                   rows:document.querySelectorAll('#list [data-article-id]').length,
                   graphError:q('#graphFallback')?.hidden?null:q('#graphFailureReason')?.textContent,
                   title:text('.selected-news h3'),chart:q('#priceChartSummary')?.textContent,price:text('.price-detail'),errors:languageErrors}})()""")

            def check(label,action,expected):
                started=time.perf_counter()
                passed=False
                try:
                    action()
                    page.wait(expected)
                    passed=True
                finally:
                    ms=round(1000*(time.perf_counter()-started))
                    record=dict(check=label,wait_ms=ms,expected=expected,ui=observe(),passed=passed)
                    records.append(record)
                    print('PASS' if passed else 'FAIL',label,ms,flush=True)
                    if not passed:
                        print(record,flush=True)
                    if output:
                        (output/'reading.json').write_text(json.dumps(records,ensure_ascii=False,indent=2)+'\n')
                        if not passed or label in ('event','scope','ticker','missing','retained-article','session-match'):
                            data=page.call('Page.captureScreenshot',{'format':'png'})['data']
                            (output/(label+'.png')).write_bytes(base64.b64decode(data))

            check('startup-3d',lambda:None,"""!$('wikiPanel')&&$('graphFallback').hidden&&document.querySelector('#graph canvas')&&
                graph.graphData().nodes.length===130&&graph.graphData().links.length===2&&!graph.renderer().getContext().isContextLost()""")
            mount_wiki.set()
            page.wait("!!$('wikiPanel')")
            check('restored-date',lambda:None,"!$('saveStatus').textContent.includes('日期未知')&&$('saveStatus').textContent.includes('2026')&&$('newsContext').textContent.includes($('saveStatus').textContent.split('· ').at(-1))")
            check('unavailable',lambda:None,"document.querySelector('.task-badge').textContent==='!'&&document.querySelector('.task-rail').innerText.includes('無法讀取')")
            check('scope',lambda:search('SpaceX'),"$('rootSearchStatus').innerText.includes('已掃描 130 · 命中 64')")
            check('hide-feed',lambda:click('#view-google'),"$('rootSearchStatus').innerText.includes('已掃描 50 · 命中 25')")
            auto=js("$('rootSearchStatus').innerText")
            check('manual-agrees',lambda:click('#rootSearchSubmit'),"!$('rootSearchSubmit').disabled&&$('rootSearchStatus').innerText.includes('已掃描 50 · 命中 25')")
            assert auto.split('高亮節點')[0]==js("$('rootSearchStatus').innerText").split('高亮節點')[0]
            check('show-feed',lambda:click('#view-google'),"$('rootSearchStatus').innerText.includes('已掃描 130 · 命中 64')")
            check('hide-everything',lambda:(click('#view-google'),click('#view-yahoo')),"$('rootSearchStatus').innerText.includes('已掃描 0 · 命中 0')&&!document.querySelector('#rootResults button')")
            check('restore-feeds',lambda:(click('#view-yahoo'),click('#view-google')),"$('rootSearchStatus').innerText.includes('已掃描 130 · 命中 64')")
            check('hits',lambda:click('#rootHitToggle'),"document.querySelectorAll('#list [data-article-id]').length===64&&[...document.querySelectorAll('#list button')].every(b=>b.innerText.includes('SpaceX'))")
            check('missing',lambda:search('2330.TW'),"$('rootSearchStatus').innerText.includes('命中 0')&&$('rootSearchStatus').innerText.includes('保留「SpaceX」')")
            check('all',lambda:click('#hitToggle'),"document.querySelectorAll('#list [data-article-id]').length===100")
            check('page-two',lambda:click('#list nav button:last-child'),"document.querySelector('#list nav span').innerText.startsWith('101')")
            check('roots',lambda:search('Cybertruck'),"$('rootSearchStatus').innerText.includes('命中 2')")
            # Identify Reuters from the visible headline, not the match ordering.
            nth=js("[...document.querySelectorAll('#rootResults button')].findIndex(b=>b.innerText.includes('claims'))+1")
            check('event',lambda:click(f'#rootResults button:nth-of-type({nth})'),"""
              $('newsPage').scrollTop<2&&document.querySelector('.selected-news h3')?.innerText.includes('claims')&&
              document.querySelector('.selected-news a').getBoundingClientRect().bottom<$('newsPage').getBoundingClientRect().bottom&&
              document.querySelector('.related-news button')?.innerText.includes('refunds')&&
              !$('article').querySelector('.news-relation-evidence').open &&
              ['Reuters','僅標題','收錄管道','09:06:25 ET','UTC','+20.00%','2026-11-11'].every(t=>$('article').innerText.includes(t))""")
            check('candidate-reason',lambda:click('.news-relation-evidence summary'),"""
                ['7 天','2 個共同關鍵詞','圖譜關聯強度','獨立採訪'].every(t=>document.querySelector('.news-relation-evidence').innerText.includes(t))""")
            check('related',lambda:click('.related-news button'),"document.querySelector('.selected-news h3').innerText.includes('refunds')")
            check('back',lambda:click('.news-reading-nav button:first-child'),"document.querySelector('.selected-news h3').innerText.includes('claims')")
            check('browser-forward',lambda:js('history.forward()'),"document.querySelector('.selected-news h3').innerText.includes('refunds')")
            check('browser-back',lambda:js('history.back()'),"document.querySelector('.selected-news h3').innerText.includes('claims')")
            check('list',lambda:click('.news-reading-nav button:last-child'),"document.querySelector('#list nav input').value==='2'&&$('newsPage').scrollTop>0")
            click('.saved-views summary')
            check('switch',lambda:click('#snapshots button:nth-child(2)'),"""
                $('newsContext').innerText.includes('NVDA')&&document.querySelector('#list nav input').value==='1'&&
                !$('rootSearchStatus').textContent&&document.querySelector('.price-detail')?.innerText.includes('-22.22%')&&
                $('priceChartSummary').textContent.includes('-22.22%')&&$('priceChartSummary').textContent.includes('2026-11-09')""")
            check('negative',lambda:click('#list [data-article-id]'),"document.querySelector('.price-detail')?.innerText.includes('-20.00%')")
            fill('#ticker','NASDAQ:NVDA')
            check('pending',lambda:click('#snapshots button:nth-child(3)'),"$('newsContext').innerText.includes('正在載入 TSM')&&$('newsContext').innerText.includes('NVDA')&&$('backgroundTasks').innerText.includes('載入快照')&&$('activityStateValue').innerText.includes('TSM')")
            pending.set()
            page.wait("$('newsContext').innerText.includes('NYSE:TSM')&&!$('newsContext').innerText.includes('正在載入')")
            check('ticker',lambda:click('#list [data-article-id]'),"""
                $('ticker').value==='NASDAQ:NVDA'&&document.querySelector('.price-detail')?.innerText.includes('TSM')&&
                document.querySelector('.price-detail').innerText.includes('+20.00%')&&!$('article').innerText.includes('NVDA')&&!$('backgroundTasks').innerText.includes('載入快照')&&$('newsListHeading').innerText.includes('TSM')""")
            check('precision',lambda:click('#list button[data-article-id]:nth-of-type(4)'),"document.querySelector('.selected-news').innerText.includes('整點')&&document.querySelector('.selected-news').innerText.includes('distinct summary')")
            check('date-only',lambda:click('#list button[data-article-id]:nth-of-type(5)'),"document.querySelector('.selected-news').innerText.includes('僅日期')&&!document.querySelector('.price-detail').innerText.includes('%')")
            check('precision-chart',lambda:None,"$('priceChartSummary').textContent.includes('僅有日期')&&!$('priceChart').querySelector('[data-mean]')&&!$('priceChartSummary').textContent.includes('%')")
            check('missing-base',lambda:click('#list button[data-article-id]:nth-of-type(6)'),"""
                ['TSM','資料不足','2026-11-12'].every(t=>$('priceChartSummary').textContent.includes(t))&&
                !$('priceChartSummary').textContent.includes('載入股價後')&&!$('priceChart').querySelector('[data-mean]')""")
            check('rss-time',lambda:click('#list button[data-article-id]:nth-of-type(81)'),"""
                ['整點','Yahoo','經 Google 新聞 RSS'].every(t=>document.querySelector('.selected-news').innerText.includes(t))""")
            check('session-match',lambda:click('#list button[data-article-id]:nth-of-type(7)'),"""
                document.querySelector('.related-news button')?.innerText.includes('盤前漲7.5%')&&
                document.querySelector('.related-news').innerText.includes('可能同一事件')&&
                document.querySelector('.news-relation-evidence').textContent.includes('60 分鐘')&&
                document.querySelector('.price-detail').innerText.includes('+20.00%')""")
            check('retained-article',lambda:(search('Cybertruck'),page.wait("$('rootSearchStatus').innerText.includes('命中 2')"),click('#rootHitToggle')),
                  """document.querySelector('.selected-news-label').textContent.includes('未命中「Cybertruck」')&&
                     document.querySelectorAll('#list [data-article-id]').length===2""")
            check('open-match',lambda:click('#list [data-article-id]'),"document.querySelector('.selected-news-label').textContent==='目前選取新聞'")
            assert js("$('graphFallback').hidden"), js("$('graphFailureReason').textContent")
            assert not js('languageErrors'), js('languageErrors')
            assert not set(calls).intersection({'/api/prices/lens','/api/search','/api/wiki/jobs'}),calls
        except Exception:
            print(js("({errors:languageErrors,status:document.querySelector('#saveStatus')?.innerText,rows:document.querySelectorAll('#list button').length,loaded:document.querySelector('#newsContext')?.innerText})"))
            raise
        finally:
            pending.set()
            mount_wiki.set()
            browser.close()
            http.shutdown()
            http.server_close()
            if hasattr(http,'projects'):
                http.projects.close()


if __name__=='__main__':
    main()
