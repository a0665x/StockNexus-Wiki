"""Pointer BDD for the served workbench. Never runs a model or writes the source DB.

NAV_COPY_2330=1 tests an isolated copy of the local Taiwan News & Wiki databases.
NAV_OUT sets the local directory for JSON timing samples and screenshots.
NAV_ASSET_ROOT points to a trusted local checkout containing the comparison dist/.
"""
import base64
import datetime as dt
import json
import os
import statistics
from pathlib import Path
import sqlite3
import subprocess
import tempfile
import threading
import time

from browser_chat_language import Browser
from browser_wiki_timeline import viewport
from news_atlas.graph_storage import GraphRepository
from news_atlas.projects import Projects
from news_atlas.search import query_key
from news_atlas.wiki.compiler import WikiService
import server
from test_server import row
from test_wiki import proposal


def seed(root):
    if os.environ.get('NAV_COPY_2330'):
        for rel in ('graph/2330/news-atlas.sqlite3', 'llm_wiki/2330/wiki.sqlite3'):
            dest = root / rel
            dest.parent.mkdir(parents=True)
            src = Path('data', rel).resolve().as_uri() + '?mode=ro'
            with sqlite3.connect(src, uri=True) as source, sqlite3.connect(dest) as copy:
                source.backup(copy)
    news = GraphRepository(root / 'news-atlas.sqlite3')
    wiki = WikiService(news, runner=lambda s,j,a,c: {'proposal':proposal(a)}, start_worker=False)
    if not os.environ.get('NAV_COPY_2330'):
        today = dt.datetime.now(dt.timezone.utc).date().isoformat()
        rows = [row('google', '台積電 earnings '+str(i), today, 'stock'+str(i)) for i in range(6)]
        stock = news.for_query({'instrument':'TWSE:2330', 'ticker':'2330'})
        stock.save('google', query_key('google','台積電','TW'), rows, [])
        plan = wiki.plan({'instrument':'TWSE:2330','model':'fixture','articles':rows[:1]})
        wiki.start({'plan_id':plan['plan_id']})
        wiki.process(wiki.store('TWSE:2330'))
    wiki.bridge_request = lambda *a,**k: {'wiki_ready':True,'models':[{'id':'fixture','name':'Fixture'}],'default_model':'fixture'}
    return news, wiki


PROBE = """
if (window===top) {
 const ids=['modeNetwork','modeDocuments','modeWiki','modeArena'];
 window.navState=()=>{
   const buttons=ids.map(id=>document.getElementById(id)).filter(Boolean);
   const visible=buttons.filter(b=>{
     const r=b.getBoundingClientRect();
     return r.width>0 && r.left>=0 && r.right<=innerWidth+.5 &&
       b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
   });
   const panel=document.querySelector('#arenaPanel')?.hidden===false?'modeArena':
     document.querySelector('#documentsPanel')?.hidden===false?'modeDocuments':
     document.querySelector('#wikiPanel')?.hidden===false?'modeWiki':'modeNetwork';
   return {panel,visible:visible.length,active:buttons.filter(b=>b.classList.contains('active')).map(b=>b.id),
     pressed:buttons.filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.id),
     url:location.pathname+location.hash};
 };
 window.navSamples=[];
 document.addEventListener('click',event=>{
   const id=event.target.closest('#workbenchModes button')?.id;
   if(!id)return;
   const t=event.timeStamp, sample={id,from:navState().panel};
   navSamples.push(sample);
   requestAnimationFrame(()=>setTimeout(()=>{
     sample.frame=Math.round(performance.now()-t);
     sample.state=navState();
   },0));
 },true);
}
"""


def exercise(page, output, gate, release):
    failures = []
    def check(name, passed, info):
        print(name, 'PASS' if passed else 'FAIL', info, flush=True)
        if not passed:
            failures.append(name)
    def state(name, expected):
        s = page.js('navState()')
        check(name, s['visible']==4 and s['pressed']==s['active']==[expected] and s['panel']==expected, s)
    def click(selector):
        pos = page.js(f"""(()=>{{const r=document.querySelector({json.dumps(selector)}).getBoundingClientRect();
          return {{x:r.x+r.width/2,y:r.y+r.height/2}}}})()""")
        for event in ['mousePressed','mouseReleased']:
            page.call('Input.dispatchMouseEvent',dict(type=event, **pos, button='left',clickCount=1))
    def shot(name):
        if output:
            (output / (name+'.png')).write_bytes(base64.b64decode(page.call('Page.captureScreenshot')['data']))
    def go(mode):
        n=page.js('navSamples.length')
        click('#'+mode)
        page.wait(f'navSamples[{n}]?.state')
        sample=page.js(f'navSamples[{n}]')
        s=sample['state']
        route={'modeNetwork':'/', 'modeDocuments':'/#documents', 'modeWiki':'/#wiki', 'modeArena':'/arena'}
        check('first frame', s['visible']==4 and s['panel']==mode and s['active']==s['pressed']==[mode]
              and s['url']==route[mode],sample)

    try:
        assert gate.wait(15)
        page.wait("!!document.querySelector('#workbenchModes')")
        check('all buttons before Wiki script',page.js('navState().visible')==4,page.js('navState()'))
    finally:
        release.set()
    page.wait('!!window.AtlasDocuments && !workspaceRestoring')
    viewport(page,1366,880)
    if not page.js("AtlasRuntime.state().counts.loaded"):
        page.js("AtlasWikiContext.selectInstrument('TWSE:2330')")
    page.wait('AtlasRuntime.state().counts.loaded>0')
    print('News rows',page.js('AtlasRuntime.state().counts.loaded'),flush=True)
    state('News ready','modeNetwork')
    page.js("new Promise(resolve=>setTimeout(resolve,1100))")
    shot('news')
    go('modeDocuments')
    page.wait("!!window.AtlasProjects && !$('projectWorkbench').hidden")
    shot('documents')
    go('modeNetwork')
    state('Documents to News','modeNetwork')
    start=time.monotonic()
    go('modeWiki')
    page.wait("AtlasWiki.runtime.data()?.nodes?.length>0")
    print('Wiki nodes',page.js("AtlasWiki.runtime.data().nodes.length"),flush=True)
    page.wait("!!document.querySelector('#wikiCanvas canvas')")
    graph=page.js("""(()=>{const el=$('wikiCanvas'),r=el.getBoundingClientRect();
      return {height:r.height,top:r.top,hit:el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),
        nodes:AtlasWiki.graph().graphData().nodes.length, legend:$('wikiShapeLegend').clientHeight};})()""")
    graph['elapsed_ms']=round(1000*(time.monotonic()-start))
    check('Wiki graph in viewport',graph['hit'] and graph['height']>=140 and graph['nodes']>0,graph)
    shot('wiki')
    go('modeArena')
    page.wait("!!document.querySelector('#arenaPanel iframe').contentWindow.ArenaDiagnostics")
    shot('arena-opening')
    go('modeNetwork')
    for _ in range(int(os.environ.get('NAV_LOOPS','2'))):
        for mode in ['modeWiki','modeDocuments','modeNetwork','modeArena','modeWiki','modeNetwork']:
            go(mode)
            time.sleep(.22)
    samples=page.js('navSamples')
    if output:
        (output/'samples.json').write_text(json.dumps(samples,indent=2))
    warm=sorted(s['frame'] for s in samples[5:])
    if warm:
        print('Warm switches (ms)',dict(count=len(warm),median=statistics.median(warm),
              p95=warm[(len(warm)*95-1)//100],maximum=max(warm)),flush=True)
    go('modeDocuments')
    page.js('history.back()')
    page.wait("!location.hash && $('documentsPanel').hidden")
    state('back to News','modeNetwork')
    page.js('history.forward()')
    page.wait("location.hash==='#documents' && !$('documentsPanel').hidden")
    state('forward to Documents','modeDocuments')
    go('modeWiki')
    click('[name=newsWikiSource][value=project]')
    page.wait("$('wikiPanel').classList.contains('project-wiki')")
    state('Project Wiki','modeWiki')
    go('modeDocuments')
    go('modeWiki')
    page.wait("$('wikiPanel').contains($('projectWorkbench'))")
    state('restore Project Wiki','modeWiki')
    click('[name=projectWikiSource][value=news]')
    page.wait("!$('wikiPanel').classList.contains('project-wiki')")
    state('News Wiki','modeWiki')
    page.js('history.back()')
    page.wait("$('wikiPanel').classList.contains('project-wiki')")
    state('back to Project Wiki','modeWiki')
    page.js('history.forward()')
    page.wait("!$('wikiPanel').classList.contains('project-wiki')")
    state('forward to News Wiki','modeWiki')
    go('modeArena')
    go('modeDocuments')
    page.js('history.back()')
    page.wait("!$('arenaPanel').hidden")
    state('back to Arena','modeArena')
    page.wait("""(()=>{const a=$('arenaPanel').querySelector('iframe').contentWindow.ArenaDiagnostics?.();
      return a?.renderer==='webgl' && a.frames>0 && a.drawCalls>0;})()""")
    check('Arena keeps the confirmed Taiwan stock',page.js("""$('arenaPanel').querySelector('iframe')
          .contentDocument.getElementById('instrument').value==='TWSE:2330'"""),page.js('location.search'))
    shot('arena')
    page.js('history.forward()')
    page.wait("!$('documentsPanel').hidden")
    state('forward from Arena','modeDocuments')
    # Do not wait for each destination to finish. A late resume must not animate
    # a hidden canvas or steal the active route from the last pointer click.
    for mode in ['modeWiki','modeNetwork','modeWiki','modeDocuments']:
        click('#'+mode)
    page.wait("!$('documentsPanel').hidden && location.hash==='#documents'")
    state('rapid switches end in Documents','modeDocuments')
    frames="([graph,AtlasWiki.graph()].map(g=>g.renderer().info.render.frame))"
    before=page.js(frames)
    page.js("new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(done,80))))")
    after=page.js(frames)
    check('hidden WebGL frames stop', before==after, [before,after])
    go('modeWiki')
    for width in [390,320,768]:
        viewport(page,width,844)
        for lang in ['en','zh-Hant']:
            page.language(lang)
            state(f'{width}px {lang}','modeWiki')
            if width==390:shot('mobile-'+lang)
    for mode in ['modeNetwork','modeDocuments','modeWiki','modeArena','modeNetwork']:
        go(mode)
    state('mobile returns to News','modeNetwork')
    check('runtime errors',not page.js('languageErrors'),page.js('languageErrors'))
    assert not failures,failures


def main(scenario=exercise):
    if os.environ.get('NAV_ASSET_ROOT'):
        assets=Path(os.environ['NAV_ASSET_ROOT']).resolve()
        assert (assets/'dist/index.html').is_file()
        # The server also resolves market catalogs relative to ROOT.
        for market in ('tw','us'):
            path=assets/'news_atlas'/f'{market}_stocks.json'
            if not path.is_file():
                raise ValueError(f'Comparison checkout missing {path}')
        server.ROOT=assets
    out = os.environ.get('NAV_OUT')
    output = Path(out) if out else None
    if output:output.mkdir(exist_ok=True,parents=True)
    os.environ['NEWS_ATLAS_CACHE_ONLY']='1'
    with tempfile.TemporaryDirectory(prefix='nav-bdd-') as tmp:
        root=Path(tmp)
        news,wiki=seed(root/'data')
        gate,release=threading.Event(),threading.Event()
        writes=[]
        class Handler(server.Handler):
            def log_message(self,*args):pass
            def do_GET(self):
                if self.path.startswith('/wiki-view.js'):
                    gate.set()
                    release.wait(20)
                super().do_GET()
            def do_POST(self):
                if self.path=='/api/prices/lens':
                    self.rfile.read(int(self.headers['Content-Length']))
                    return self.json_response(200,{'ticker':'2330','observations':{}})
                if self.path in ['/api/search','/api/wiki/jobs','/api/wiki/plan','/api/wiki/apply','/api/arena/start','/api/arena/review']:
                    writes.append(self.path)
                    return self.json_response(403,{'error':'Unexpected action'})
                super().do_POST()
        http=server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
        http.store=news
        http.wiki=wiki
        http.projects=Projects(news.data_root,roots=[],wiki=wiki,start_worker=False)
        url='http://127.0.0.1:'+str(http.server_port)
        os.environ['NEWS_ATLAS_WIKI_ORIGINS']=url
        threading.Thread(target=http.serve_forever,daemon=True).start()
        bridge=subprocess.Popen(['node',str(Path(__file__).with_name('arena_journey_bridge.mjs')),str(news.data_root/'private')],stdout=subprocess.PIPE,text=True)
        browser=None
        try:
            assert bridge.stdout.readline().strip()=='FIXTURE_BRIDGE_READY'
            browser=Browser(root/'browser')
            page=browser.page(url,'zh-Hant',PROBE)
            scenario(page,output,gate,release)
            assert not writes,writes
        finally:
            if browser:browser.close()
            bridge.terminate()
            bridge.wait(timeout=10)
            http.shutdown()
            http.server_close()


if __name__=='__main__':
    main()
