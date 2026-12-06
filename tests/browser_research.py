"""Exercise the connected L2 research workflow in real HTTP and Chrome; isolated fixtures only."""
import json,os,signal,shutil,tempfile,subprocess,time,urllib.request,threading,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import websocket
import server
from test_research import fusion
from news_atlas.wiki.store import now
import datetime as dt
from news_atlas.graph_storage import GraphRepository
from news_atlas.wiki.compiler import WikiService
from news_atlas.search import query_key
from test_server import row
from test_wiki import proposal

def main():
 with tempfile.TemporaryDirectory(prefix='wiki-workspace-browser-') as tmp:
  folder=Path(tmp);store=GraphRepository(folder/'data/news.sqlite3')
  rows=[row('massive',title='Tesla earnings '+str(i),day=(dt.date.fromisoformat(now()[:10])-dt.timedelta(days=1)).isoformat(),suffix=str(i),symbols=['TSLA']) for i in range(3)]
  store.for_ticker('TSLA').save('massive',query_key('massive','TSLA'),rows,[])
  wiki=WikiService(store,runner=lambda s,j,a,c:{'proposal':fusion(a['research_bundle']) if j['payload'].get('operation')=='research_fusion' else proposal(a),'usage':{}},start_worker=False)
  p=wiki.plan({'instrument':'NASDAQ:TSLA','model':'fixture','articles':rows[:1]});wiki.start({'plan_id':p['plan_id']});wiki.tick();wiki.tick()
  paused=wiki.store('NASDAQ:TSLA');paused.configure({**paused.config(),'enabled':False,'catch_up':False})
  wiki.bridge_request=lambda *a,**k:{'models':[{'id':'fixture','name':'Fixture','reasoning':[{'reasoningEffort':'low'},{'reasoningEffort':'high'}]}],'default_model':'fixture','wiki_ready':True}
  http=server.ThreadingHTTPServer(('127.0.0.1',0),server.Handler);http.store=store;http.wiki=wiki
  url='http://127.0.0.1:'+str(http.server_port);os.environ['NEWS_ATLAS_WIKI_ORIGINS']=url
  thread=threading.Thread(target=http.serve_forever,daemon=True);thread.start()
  try:
   for run in range(1):
    profile=folder/f'profile{run}';log=(folder/f'chrome{run}.log').open('w')
    chrome=subprocess.Popen([shutil.which('google-chrome') or shutil.which('chromium'),'--headless=new','--no-sandbox','--disable-dev-shm-usage','--window-size=1393,1131','--remote-debugging-port=0','--remote-allow-origins=*','--user-data-dir='+str(profile),url],stdout=log,stderr=log,start_new_session=True)
    try:
     for _ in range(100):
      if (profile/'DevToolsActivePort').exists():break
      time.sleep(.05)
     port=int((profile/'DevToolsActivePort').read_text().splitlines()[0]);tabs=json.load(urllib.request.urlopen(f'http://127.0.0.1:{port}/json'))
     ws=websocket.create_connection(next(t['webSocketDebuggerUrl'] for t in tabs if t['type']=='page'),timeout=30,suppress_origin=True);serial=0
     def js(code):
      nonlocal serial
      serial+=1;ws.send(json.dumps({'id':serial,'method':'Runtime.evaluate','params':{'expression':code,'returnByValue':True,'awaitPromise':True}}))
      while True:
       out=json.loads(ws.recv())
       if out.get('id')==serial:
        if 'exceptionDetails' in out.get('result',{}):raise RuntimeError(out)
        return out['result']['result'].get('value')
     def input_event(method,params):
      nonlocal serial
      serial+=1;ws.send(json.dumps({'id':serial,'method':method,'params':params}))
      while json.loads(ws.recv()).get('id')!=serial:pass
     def click(ident):
      js("document.getElementById("+json.dumps(ident)+").scrollIntoView({block:'center'})")
      point=js("(()=>{const r=document.getElementById("+json.dumps(ident)+").getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()")
      for event in ['mouseMoved','mousePressed','mouseReleased']:input_event('Input.dispatchMouseEvent',{'type':event,**point,'button':'left','clickCount':1})
     def choose(ident,index):
      click(ident)
      for key in ['Home']+['ArrowDown']*index+['Enter']:
       for event in ['keyDown','keyUp']:input_event('Input.dispatchKeyEvent',{'type':event,'key':key,'windowsVirtualKeyCode':{'Home':36,'ArrowDown':40,'Enter':13}[key],'nativeVirtualKeyCode':{'Home':36,'ArrowDown':40,'Enter':13}[key]})
     def measure(ident):
      js("""(()=>{const b=document.getElementById("""+json.dumps(ident)+""");b.scrollIntoView({block:'center'});window.feedbackMs=null;b.addEventListener('click',()=>{const start=performance.now();const frame=()=>{if(b.disabled&&b.getAttribute('aria-busy')==='true'){requestAnimationFrame(()=>{feedbackMs=performance.now()-start});return;}if(performance.now()-start>2000){feedbackMs=-1;return;}requestAnimationFrame(frame)};requestAnimationFrame(frame)},{once:true,capture:true});})()""")
      point=js("(()=>{const r=document.getElementById("+json.dumps(ident)+").getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()")
      for kind in ['mouseMoved','mousePressed','mouseReleased']:
       nonlocal serial
       serial+=1;ws.send(json.dumps({'id':serial,'method':'Input.dispatchMouseEvent','params':{'type':kind,**point,'button':'left','clickCount':1}}))
       while json.loads(ws.recv()).get('id')!=serial:pass
      wait('feedbackMs!==null');elapsed=js('feedbackMs');print(json.dumps({'button':ident,'feedback_ms':elapsed}),flush=True);assert 0<=elapsed<2000
     def wait(code):
      for _ in range(150):
       if js(code):return
       time.sleep(.1)
      raise AssertionError(code+' '+str(js("document.body.innerText.slice(-800)")))
     wait("typeof AtlasWiki!=='undefined'")
     js("AtlasWiki.show()")
     wait("$('wikiInstrument').value==='NASDAQ:TSLA'&&$('wikiModel').options.length>0")
     wait("AtlasWiki.graph()&&AtlasWiki.graph().graphData().nodes.length>0")
     js("relationUI.restore(relationUI.applied())")
     assert js("$('relationOpen').textContent.includes('Wiki')"), 'background News settings paint must not rename the active Wiki settings button'
     js("window.sharedWikiGraph=AtlasWiki.graph();window.originalWikiNodes=sharedWikiGraph.graphData().nodes.slice();true;")
     before_height=js("$('wikiLive').getBoundingClientRect().height")
     bar=js("(()=>{const r=$('wikiResizeLive').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()")
     for event,dy in [('mousePressed',0),('mouseMoved',55),('mouseReleased',55)]:
      serial+=1;ws.send(json.dumps({'id':serial,'method':'Input.dispatchMouseEvent','params':{'type':event,'x':bar['x'],'y':bar['y']+dy,'button':'left','buttons':0 if event=='mouseReleased' else 1,'clickCount':1}}))
      while json.loads(ws.recv()).get('id')!=serial:pass
     time.sleep(.2)
     assert js("$('wikiLive').getBoundingClientRect().height")>before_height+35
     assert js("AtlasWiki.graph()===sharedWikiGraph&&sharedWikiGraph.graphData().nodes[0]===originalWikiNodes[0]")
     click('wikiTimelineFold')
     # Delay the real runs route; assert visible state even while research sidebar is closed.
     js("window.layerFetch=fetch;window.holdRuns=true;window.failRuns=false;window.releaseRuns=null;window.fetch=async(u,o)=>{if(String(u).includes('/research/runs?')){if(holdRuns)await new Promise(r=>releaseRuns=r);if(failRuns)return new Response(JSON.stringify({error:'Controlled runs outage'}),{status:503});}return layerFetch(u,o)}")
     choose('wikiLayer',1)
     wait('releaseRuns!==null')
     assert js("!$('wikiResearchStatus')?.hidden&&$('wikiResearchStatus')?.getAttribute('aria-busy')==='true'"), 'L2 lookup needs visible loading outside hidden research panel'
     js('holdRuns=false;releaseRuns()')
     wait("$('wikiResearchStatus').textContent.includes('尚未建立')")
     assert js("$('wikiEmpty').textContent.includes('研究問題')&&!$('wikiEmpty').textContent.includes('開始整理')"), 'empty L2 must lead to research, not L1 processing'
     choose('wikiLayer',0);js('failRuns=true');choose('wikiLayer',1)
     wait("$('wikiResearchStatus').textContent.includes('Controlled runs outage')")
     assert js("!$('wikiResearchRetry').hidden&&!$('wikiResearchStatus').hidden"), 'failed L2 lookup needs visible retry'
     js('failRuns=false');click('wikiResearchRetry')
     wait("$('wikiResearchStatus').textContent.includes('尚未建立')")
     choose('wikiLayer',0)
     js('holdRuns=true;releaseRuns=null');choose('wikiLayer',1);wait('releaseRuns!==null')
     js('holdRuns=false')  # Keep the old layer response pending; allow the new catalog read.
     click('researchOpen');wait("!$('researchStatus').classList.contains('research-working')")
     assert js("$('wikiResearchStatus').hidden"), 'entering research must clear superseded layer loading state'
     js('holdRuns=false;releaseRuns()');choose('wikiLayer',0);click('researchBack')
     print('PASS L2 slow, empty, error and retry states through real dropdown input',flush=True)
     js("$('researchOpen').click()")
     wait("!$('researchPanel').hidden&&$('researchTaxonomy').children.length>0")
     assert js("!$('researchInclude')&&!$('researchExclude')&&!$('researchTaxonomy').querySelector('input')")
     wait("!$('researchSubmit').disabled")
     # Another stock owns the global model slot while this stock is idle.
     blocker=wiki.store('NASDAQ:GOOGL')
     with blocker.connection() as db:db.execute("INSERT INTO jobs(id,created_at,updated_at,status,payload) VALUES ('blocker',?,?,'running','{}')",(now(),now()))
     wait("$('researchSubmit').disabled")
     assert js("!!$('researchAvailability')&&!$('researchAvailability').hidden&&$('researchAvailability').textContent.includes('NASDAQ:GOOGL')"), 'idle current stock must visibly name the other stock blocking L2 without hover'
     assert js("!$('researchBlockers').hidden&&$('researchBlockers').textContent.includes('NASDAQ:GOOGL')"), 'provide navigation to the blocking stock'
     js("$('researchQuestion').value='AI 需求與風險';$('researchWindow').value='90';$('researchBlockers').querySelector('button').id='fixtureBlocker'")
     wait("[...$('wikiInstrument').options].some(o=>o.value==='NASDAQ:GOOGL')")
     click('fixtureBlocker')
     wait("$('wikiInstrument').value==='NASDAQ:GOOGL'&&$('researchPanel').hidden")
     choose('wikiInstrument',js("[...$('wikiInstrument').options].findIndex(o=>o.value==='NASDAQ:TSLA')"))
     wait("$('wikiInstrument').value==='NASDAQ:TSLA'")
     click('researchOpen');wait("!$('researchPanel').hidden&&!$('researchSubmit').classList.contains('research-working')")
     assert js("$('researchQuestion').value==='AI 需求與風險'&&$('researchWindow').value==='90'"), 'viewing blocking work preserves the original research draft'
     with blocker.connection() as db:db.execute("UPDATE jobs SET status='completed'")
     wait("!$('researchSubmit').disabled")
     assert js("$('researchAvailability').hidden&&$('researchBlockers').hidden"), 'finished work must release research without reloading'
     # Availability failure is not an active L1 job, and recovery clears it.
     js("window.availabilityFetch=fetch;window.availabilityOutage=true;window.fetch=(u,o)=>availabilityOutage&&String(u).includes('/research/availability?')?Promise.resolve(new Response(JSON.stringify({error:'Controlled availability outage'}),{status:503})):availabilityFetch(u,o)")
     wait("$('researchSubmit').disabled")
     assert js("$('researchAvailability').textContent.includes('無法確認')&&!$('researchAvailability').textContent.includes('整理中')&&$('researchBlockers').textContent.includes('重新確認')"), 'network failure must not pretend L1 is busy'
     js('availabilityOutage=false')
     wait("!$('researchSubmit').disabled")
     assert js("$('researchAvailability').hidden"), 'availability recovery clears stale error'
     print('PASS cross-stock busy visibility, release, availability outage and recovery',flush=True)
     with paused.connection() as db:db.execute("UPDATE jobs SET status='queued'")
     wait("$('researchSubmit').disabled")
     js("$('researchSubmitWrap').focus()")
     time.sleep(.25);assert js("$('researchBusyTip').hidden")
     time.sleep(.4);assert js("!$('researchBusyTip').hidden&&$('researchBusyTip').textContent.includes('停止 L1')")
     assert js("fetch('/api/wiki/research/query',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({instrument:'NASDAQ:TSLA',query:'動能'})}).then(r=>r.status)")==400
     with paused.connection() as db:db.execute("UPDATE jobs SET status='completed'")
     wait("!$('researchSubmit').disabled")
     js("$('researchQuestion').value='動能';const fast=fetch;window.fetch=async(u,o)=>{if(o?.method==='POST'&&String(u).startsWith('/api/wiki/research/'))await new Promise(r=>setTimeout(r,2500));return fast(u,o)}")
     measure('researchSubmit')
     wait("$('researchStatus').textContent.includes('等待')")
     assert js("!$('wikiResearchStatus').hidden&&$('wikiResearchStatus').getAttribute('aria-busy')==='true'&&$('wikiResearchStatus').textContent.includes('L2')"), 'running L2 must show progress in the main graph, not an empty-state invitation'
     # A completed model job must survive a transient result-read failure even after leaving the sidebar.
     js("window.runReadFetch=fetch;window.runReadOutage=true;window.fetch=(u,o)=>runReadOutage&&String(u).includes('/research/run?')?Promise.resolve(new Response(JSON.stringify({error:'Controlled result outage'}),{status:503})):runReadFetch(u,o)")
     click('researchBack')
     wiki.tick()
     wait("$('wikiResearchStatus').textContent.includes('Controlled result outage')")
     with paused.connection() as db:completed_count=db.execute('SELECT count(*) FROM research_jobs').fetchone()[0]
     js('runReadOutage=false')
     wait("$('researchStatus').textContent.startsWith('研究完成')")
     with paused.connection() as db:assert db.execute('SELECT count(*) FROM research_jobs').fetchone()[0]==completed_count
     click('researchOpen');wait("!$('researchSubmit').disabled")
     print('PASS graph progress and completed-result read recovery without new model jobs',flush=True)
     assert js("$('researchResult').textContent.includes('價格動能')&&$('researchResult').textContent.includes('來源陳述')")
     assert js("$('researchResult').getBoundingClientRect().height>80&&!$('wikiTimelineLauncher').getClientRects().length"), 'L2 report stays readable with the L1 chart minimized'
     js("[...$('researchResult').querySelectorAll('summary')].find(n=>n.textContent==='查看依據與條件').click()")
     assert js("!!$('researchResult').querySelector('blockquote')&&!!$('researchResult').querySelector('a[href^=\"https://\"]')")
     js("[...$('researchResult').querySelectorAll('button')].find(n=>n.textContent==='持續追蹤').id='fixtureSave'")
     measure('fixtureSave')
     wait("[...$('researchSaved').querySelectorAll('button')].some(n=>n.textContent==='更新')")
     js("[...$('researchSaved').querySelectorAll('button')].find(n=>n.textContent==='更新').id='fixtureRefresh'")
     measure('fixtureRefresh')
     wait("$('researchStatus').textContent.includes('證據未變')")
     before=len(wiki.store('NASDAQ:TSLA').jobs())
     js("$('researchBack').click();$('wikiBudget').value='1600';$('wikiBudget').dispatchEvent(new Event('change'));$('researchOpen').click()")
     assert len(wiki.store('NASDAQ:TSLA').jobs())==before
     # Real HTTP requests: a forged owner cannot read or create another result.
     assert js("fetch('/api/wiki/research/lenses?instrument=NASDAQ:TSLA&owner=other').then(r=>r.status)")==400
     wait("AtlasWiki.graph().graphData().nodes.some(n=>n.layer==='L2')")
     assert js("AtlasWiki.graph()===sharedWikiGraph")
     assert js("document.querySelector('.wiki-research-question').textContent.includes('動能')")
     assert js("!!document.querySelector('#researchFacets [data-facet=momentum]')")
     js("window.l2Node=sharedWikiGraph.graphData().nodes.find(n=>n.layer==='L2');AtlasWiki.selectNode(l2Node.id)")
     assert js("AtlasWiki.runtime.state().selected_node.layer==='L2'&&AtlasWiki.runtime.data().edges.some(e=>e.relation_type==='DERIVED_FROM')")
     assert js("sharedWikiGraph.nodeLabel()({title:'<img src=x onerror=alert(1)>',layer:'L2'}).includes('&lt;img')")
     js("$('wikiLayer').value='L2';$('wikiLayer').dispatchEvent(new Event('change'))")
     assert js("sharedWikiGraph.graphData().nodes.every(n=>n.layer==='L2')")
     js("$('wikiLayer').value='both';$('wikiLayer').dispatchEvent(new Event('change'))")
     assert js("sharedWikiGraph.graphData().nodes.some(n=>n.layer==='L1')&&sharedWikiGraph.graphData().nodes.some(n=>n.layer==='L2')")
     js("$('wikiLayer').value='L1';$('wikiLayer').dispatchEvent(new Event('change'))")
     assert js("$('wikiTimelineLauncher').getBoundingClientRect().width>0"), 'returning to L1 restores its minimized timeline control'
     assert js("AtlasWiki.runtime.state().selected_node===null&&AtlasWiki.runtime.state().scope_ids.every(id=>sharedWikiGraph.graphData().nodes.some(n=>n.id===id&&n.layer!=='L2'))")
     js("$('wikiVersion').value='1';$('wikiVersion').dispatchEvent(new Event('change'))")
     wait("AtlasWiki.runtime.state().research_run===null")
     js('holdRuns=true;releaseRuns=null')
     choose('wikiLayer',1);wait('releaseRuns!==null');choose('wikiLayer',0)
     js('holdRuns=false;releaseRuns()');time.sleep(.6)
     assert js("$('wikiLayer').value==='L1'&&AtlasWiki.runtime.state().research_run===null&&$('researchResult').hidden"), 'late L2 lookup must not replace newer L1 selection'
     print('PASS late L2 lookup preserves newer L1 selection',flush=True)
     old_ids={n['id'] for n in paused.graph(version=1)['nodes']}
     p=wiki.plan({'instrument':'NASDAQ:TSLA','model':'fixture','articles':rows[1:2]});wiki.start({'plan_id':p['plan_id']});wiki.tick()
     paused.configure({**paused.config(),'enabled':False,'catch_up':False})
     # Re-entering a queued query resumes the same paid work, including a stock switch.
     js("$('researchQuestion').value='風險';$('researchForm').requestSubmit()")
     wait("$('researchStatus').textContent.includes('等待')")
     with paused.connection() as db:jobs_before=db.execute('SELECT count(*) FROM research_jobs').fetchone()[0]
     js("$('researchBack').click();$('researchOpen').click()")
     wait("$('researchSubmit').disabled&&$('researchStatus').textContent.includes('等待')")
     wiki.store('NASDAQ:AMD')
     js("$('researchBack').click();$('wikiInstrument').focus()")
     wait("[...$('wikiInstrument').options].some(o=>o.value==='NASDAQ:AMD')")
     choose('wikiInstrument',js("[...$('wikiInstrument').options].findIndex(o=>o.value==='NASDAQ:AMD')"))
     wait("$('wikiInstrument').value==='NASDAQ:AMD'")
     js("$('researchOpen').click()")
     wait("$('researchStock').textContent==='NASDAQ:AMD'")
     assert js("!$('researchResult').textContent.includes('Tesla earnings')&&!$('researchResult').textContent.includes('來源陳述')")
     js("$('researchBack').click();$('wikiInstrument').focus()")
     wait("[...$('wikiInstrument').options].some(o=>o.value==='NASDAQ:TSLA')")
     choose('wikiInstrument',js("[...$('wikiInstrument').options].findIndex(o=>o.value==='NASDAQ:TSLA')"))
     wait("$('wikiInstrument').value==='NASDAQ:TSLA'")
     js("$('researchOpen').click()")
     wait("$('researchSaved').textContent.includes('動能')&&$('researchSubmit').disabled")
     from news_atlas.wiki.research import Research
     Research(paused).process(wiki)
     wait("$('researchStatus').textContent.startsWith('研究完成')")
     with paused.connection() as db:assert db.execute('SELECT count(*) FROM research_jobs').fetchone()[0]==jobs_before
     assert js("sharedWikiGraph.graphData().nodes.some(n=>n.layer==='L2')")
     js("$('wikiVersion').value='1';$('wikiVersion').dispatchEvent(new Event('change'))")
     wait("AtlasWiki.runtime.state().version===1&&$('wikiLayer').value==='L1'&&AtlasWiki.runtime.data().nodes.every(n=>n.layer!=='L2')")
     assert set(js("AtlasWiki.runtime.data().nodes.map(n=>n.id)"))<=old_ids
     assert js("AtlasWiki.runtime.state().research_run===null")
     js("document.querySelector('#researchSaved button').click()")
     wait("$('researchResult').textContent.includes('來源陳述')")
     wait("AtlasWiki.runtime.state().research_run!==null&&!$('researchResult').hidden")
     assert js("$('wikiVersion').value==='1'&&AtlasWiki.runtime.state().version===1&&$('wikiCounts').textContent.includes('固定快照')")
     for width in (1393,390):
      serial+=1;ws.send(json.dumps({'id':serial,'method':'Emulation.setDeviceMetricsOverride','params':{'width':width,'height':1000,'deviceScaleFactor':1,'mobile':False}}))
      while json.loads(ws.recv()).get('id')!=serial:pass
      time.sleep(.2)
      assert js("$('researchPanel').scrollWidth<=$('researchPanel').clientWidth+2"),width
      serial+=1;ws.send(json.dumps({'id':serial,'method':'Page.captureScreenshot','params':{'format':'png'}}))
      while True:
       result=json.loads(ws.recv())
       if result.get('id')==serial:
        import base64
        Path(f'/tmp/research-{width}.png').write_bytes(base64.b64decode(result['result']['data']));break
     print('PASS research real HTTP/Chrome: query, model fixture, sources, save live, navigation, owner rejection, desktop/mobile overflow',flush=True)
    finally:
     os.killpg(chrome.pid,signal.SIGTERM);chrome.wait(timeout=10);log.close()
  finally:http.shutdown();http.server_close();wiki.close()
if __name__=='__main__':main()
