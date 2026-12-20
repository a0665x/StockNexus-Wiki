"""Real WebGL and mouse input on a running Wiki fixture. No model or production writes."""
import json
from pathlib import Path
import tempfile
import time

from browser_chat_language import Browser
from browser_relations import generate


FIXTURE = """(()=>{
  rebuild(initialGraph);
  exportMeta.ticker='TSLA';exportMeta.instrument='NASDAQ:TSLA';
  window.published=101;window.requests=[];
  const makeGraph=ForceGraph3D;
  window.firstFits=[];
  window.ForceGraph3D=(...args)=>{
    const g=makeGraph(...args),fit=g.zoomToFit;
    g.zoomToFit=(...params)=>{
      firstFits.push({bounds:g.getGraphBbox(),height:g.height(),padding:params[1]});
      return fit(...params);
    };
    return g;
  };
  const base=fetch;
  window.fetch=async(url,options)=>{
    if(!url.startsWith('/api/wiki/'))return base(url,options);
    const path=url.split('?')[0].split('/').at(-1);
    if(options?.method==='POST'&&path!=='range-counts')throw Error('Unexpected write');
    requests.push(path);
    const instrument=exportMeta.instrument,version=published;
    const coverage={trees:{done:3,total:53,pending:50},scope_done:101,scope_total:3000,scope_pending:2899};
    const config={enabled:true,strategy:'root',workers:3,model:'fixture'};
    const jobs=[{id:'run',done:101,status:'running',usage:{},payload:{...config,total:200,saved_segments:version-95}}];
    let value;
    if(path==='status')value={bridge_ready:true,writable:true,instruments:[{instrument,version}],news_databases:[{instrument,articles:3000}]};
    else if(path==='models')value={models:[{id:'fixture',reasoning:[{reasoningEffort:'low'}]}]};
    else if(path==='jobs')value={version,config,jobs,coverage,epoch:'e'+version};
    else if(path==='range-counts')value={selected:3000,pending:2899,reused:101,trees:coverage.trees};
    else if(path==='graph'){
      const nodes=Array.from({length:version},(_,i)=>({id:'n'+i,kind:'ArticleRevision',title:'Source '+i,summary:'News'}));
      const edges=nodes.slice(1).map((n,i)=>({source:{stable_id:n.id},target:{stable_id:'n'+Math.floor(i/3)},relation_type:'SUPPORTS'}));
      value={instrument,kind:'full',token:String(version),epoch:'e'+version,graph:{instrument,version,versions:[{version}],nodes,edges,total_nodes:nodes.length}};
    }else throw Error('Unexpected '+url);
    return {ok:true,json:async()=>value};
  };
})()"""


def verify(page):
    js = page.js
    page.wait("!!window.AtlasWiki")
    js(FIXTURE)
    js("AtlasWiki.show()")
    page.wait("AtlasWiki.graph()?.graphData()?.nodes?.length===101")
    page.wait("firstFits.length>0")
    page.check('initial fit uses mounted meshes and proportional padding',
               "firstFits[0].bounds?.y[1]>firstFits[0].bounds.y[0]&&firstFits[0].padding<=firstFits[0].height*.07")
    js("""window.g=AtlasWiki.graph();window.settled=false;
          const stop=g.onEngineStop();g.onEngineStop(()=>{stop();settled=true;});
          g.cooldownTicks(2).d3ReheatSimulation()""")
    page.wait("settled")
    js("""window.point=()=>{
        const r=document.querySelector('#wikiCanvas canvas').getBoundingClientRect();
        const p=g.graphData().nodes.map(n=>g.graph2ScreenCoords(n.x,n.y,n.z))
          .find(v=>v.x>r.width*.3&&v.x<r.width*.7&&v.y>30&&v.y<r.height-40);
        return {x:r.left+p.x,y:r.top+p.y};
    }""")

    def mouse(event, pos, held=False):
        page.call('Input.dispatchMouseEvent', dict(type=event, **pos, buttons=int(held),
                  button='left' if held or event=='mouseReleased' else 'none',
                  clickCount=0 if event=='mouseMoved' else 1))

    def on_node():
        pos=js("point()")
        mouse('mouseMoved',pos)
        page.wait("!!document.querySelector('#wikiCanvas .wiki-node-tooltip')")
        return pos

    pose = 'g.camera().quaternion.toArray()'
    start = on_node()
    before = js(pose)
    t0 = time.monotonic()
    mouse('mousePressed',start,True)
    for i in range(1,11):
        end={'x':start['x']+7*i,'y':start['y']+2*i}
        mouse('mouseMoved',end,True)
    mouse('mouseReleased',end)
    js("new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))")
    change=max(abs(x-y) for x,y in zip(before,js(pose)))
    print(json.dumps({'action':'drag from mesh','rotation_delta':change,
                      'elapsed_ms':round((time.monotonic()-t0)*1000)}),flush=True)
    assert change > .04, 'Dragging a node must rotate the camera'
    page.check('drag never opens a citation', 'AtlasWiki.runtime.state().root_ids.length===0')
    t0=time.monotonic()
    js('published++')
    page.wait("AtlasWiki.runtime.state().version===102")
    print('poll to new graph ms', round((time.monotonic()-t0)*1000),flush=True)
    page.check('orientation survives fresh data', 'Math.abs(g.camera().quaternion.y)>.04')
    page.check('a new segment leaves incomplete trees pending',
               "$('wikiCoverage').innerText.includes('3/53')&&$('wikiLive').innerText.includes('本次已保存 7 段')")
    start=on_node()
    mouse('mousePressed',start,True)
    mouse('mouseReleased',start)
    page.wait('AtlasWiki.runtime.state().root_ids.length===1')
    page.check('a real click still selects the source', "$('wikiDetail').innerText.includes('Source ')")
    page.check('no script errors or duplicate graph reads',
               "languageErrors.length===0&&errors.length===0&&requests.filter(k=>k==='graph').length===2")


def main():
    with tempfile.TemporaryDirectory(prefix='wiki-orbit-') as temp:
        root=Path(temp)
        doc=root/'fixture.html'
        generate(doc)
        source=doc.read_text()
        doc.write_text(source[:source.rindex('<script>\n(async()=>{try{')]+'</body></html>')
        browser=Browser(root/'profile')
        try:
            verify(browser.page(doc.as_uri()))
        finally:
            browser.close()


if __name__=='__main__':
    main()
