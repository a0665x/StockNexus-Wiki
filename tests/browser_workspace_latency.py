"""Time a saved graph from a trusted click through WebGL and camera motion.

Reuse browser_mode_switch's temporary SQLite copy and deny write endpoints.
NAV_COPY_2330=1 selects the local Taiwan dataset. NAV_OUT saves timings and a screenshot.
"""
import base64
import json
import os
import time

from browser_mode_switch import main, viewport


PROBE = """
window.visits=[];
// Observe the first visible camera fit independently of the first GL submission.
const factory=window.ForceGraph3D;
window.ForceGraph3D=(...args)=>{
 const g=factory(...args),fit=g.zoomToFit;
 g.zoomToFit=function(...options){
   const result=fit.apply(this,options);
   if(!window.wikiFit && g===AtlasWiki.graph() && g.getGraphBbox()){
     requestAnimationFrame(()=>{window.wikiFit=Math.round(performance.now()-wikiClicked);});
   }
   return result;
 };
 return g;
};
document.addEventListener('click', e=>{
 const id=e.target.closest('#workbenchModes button')?.id;
 if(!['modeWiki','modeNetwork'].includes(id))return;
 const target=()=>id==='modeWiki'?AtlasWiki.graph():graph;
 const previous=target()?.renderer().info.render.frame;
 const t=e.timeStamp,sample={id};
 visits.push(sample);
 if(visits.length===1){
   window.wikiClicked=t;
   const chart=()=>{
     if(document.querySelector('#wikiTimeline rect'))window.chartReady=Math.round(performance.now()-t);
     else requestAnimationFrame(chart);
   };
   requestAnimationFrame(chart);
 }
 function check(){
   if(visits.at(-1)!==sample)return;
   const g=target(),nodes=g?.graphData().nodes,render=g?.renderer().info.render;
   if(nodes?.length && render.calls>0 && render.frame!==previous && nodes.every(n=>n.__threeObj)){
     sample.draw=Math.round(performance.now()-t);
     sample.nodes=nodes.length;
     sample.calls=render.calls;
     sample.triangles=render.triangles;
     sample.links=g.graphData().links.length;
     sample.pixelRatio=g.renderer().getPixelRatio();
     sample.size=[g.renderer().domElement.width,g.renderer().domElement.height];
     return;
   }
   requestAnimationFrame(check);
 }
 requestAnimationFrame(check);
},true);
"""


def exercise(page, output, gate, release):
    release.set()
    page.wait('!!window.AtlasDocuments && !workspaceRestoring')
    viewport(page,1366,880)
    page.js("AtlasWikiContext.selectInstrument('TWSE:2330')")
    page.wait("AtlasRuntime.state().counts.loaded>0")
    page.js(PROBE)

    def center(selector):
        return page.js(f"""(()=>{{const b=document.querySelector({json.dumps(selector)}),r=b.getBoundingClientRect();
          const x=r.left+r.width/2,y=r.top+r.height/2;
          if(!b.contains(document.elementFromPoint(x,y)))throw Error('Obscured: '+b.id);
          return {{x,y}};}})()""")
    def click(selector):
        pos=center(selector)
        for event in ['mousePressed','mouseReleased']:
            page.call('Input.dispatchMouseEvent',dict(type=event,**pos,button='left',clickCount=1))

    def visit(mode):
        n=page.js('navSamples.length')
        click('#'+mode)
        page.wait(f"navSamples[{n}]?.state && visits.at(-1)?.draw")
        v=page.js("({...visits.at(-1),...navSamples.at(-1)})")
        s=v['state']
        assert s['panel']==mode and s['active']==s['pressed']==[mode] and s['visible']==4,v
        print('VISIT',v,flush=True)
        return v

    time.sleep(float(os.environ.get('NAV_DWELL', '3')))
    first=visit('modeWiki')
    page.wait("window.chartReady && window.wikiFit")
    assert page.js("""(()=>{const g=AtlasWiki.graph(),c=g.renderer().domElement;
        const rect=c.getBoundingClientRect();
        return g.linkDirectionalArrowLength()===3 && g.linkOpacity()===.65 &&
            rect.height>=139 && c.width>=Math.floor(rect.width)-1 &&
            c.height>=Math.floor(rect.height)-1 && !!document.querySelector('.wiki-focus-glow');
    })()"""),"Rendering quality or arrow configuration changed"
    if output:
        (output/'fitted.png').write_bytes(base64.b64decode(page.call('Page.captureScreenshot')['data']))
    pos=page.js("""(()=>{
      const g=AtlasWiki.graph(), r=$('wikiCanvas').getBoundingClientRect();
      window.wikiGraphAtStart=g;
      window.direction=()=>g.camera().position.clone().sub(g.controls().target).normalize();
      window.initialDirection=direction();
      $('wikiCanvas').addEventListener('pointerdown',event=>{
        function check(){
          if(direction().distanceTo(initialDirection)>.03){
            window.rotated=Math.round(performance.now()-event.timeStamp);
          }else requestAnimationFrame(check);
        }
        requestAnimationFrame(check);
      },{once:true});
      return {x:r.x+r.width*.34,y:r.y+r.height*.55};
    })()""")
    for event,dx in [('mousePressed',0),('mouseMoved',29),('mouseMoved',62),('mouseReleased',62)]:
        page.call('Input.dispatchMouseEvent',dict(type=event,x=pos['x']+dx,y=pos['y'],
                  button='left',buttons=int(event!='mouseReleased'),clickCount=1))
    page.wait('window.rotated>0')
    # Trackball controls keep moving after pointerup. Compare the settled direction.
    page.js("""new Promise(resolve=>{
      let last=direction(), count=0;
      function settle(){
        const next=direction();
        if(next.distanceTo(last)<.003 || ++count>=55){
          window.retainedDirection=next;window.newsAtStart=graph;resolve();return;
        }
        last=next;requestAnimationFrame(settle);
      }
      requestAnimationFrame(settle);
    })""")
    warm=[]
    for _ in range(int(os.environ.get('NAV_LOOPS','3'))):
        for mode in ['modeNetwork','modeWiki']:
            warm.append(visit(mode))
            time.sleep(.22)
    assert page.js("graph===newsAtStart && AtlasWiki.graph()===wikiGraphAtStart")
    assert page.js("direction().distanceTo(retainedDirection)<.15"),'Camera reset'
    assert page.js("$('wikiInstrument').value==='TWSE:2330'")
    for sample in warm:
        if sample['id']=='modeWiki':
            for key in ('nodes','links','pixelRatio','size'):
                assert sample[key]==first[key],(key,first,sample)
            assert sample['triangles']>0 and sample['calls']>0
    if not page.js("$('wikiInsights').open"):
        page.js("$('wikiInsights').querySelector('summary').scrollIntoView({block:'nearest'})")
        click('#wikiInsights summary')
    page.wait("!!$('wikiInsights').querySelector('.wiki-category')")
    stats=page.js("""({drag:rotated,chart:chartReady,fit:wikiFit,version:AtlasWiki.runtime.state().version,
       categories:$('wikiInsights').querySelectorAll('.wiki-category').length,
       bars:$('wikiTimeline').querySelectorAll('rect').length,errors:languageErrors})""")
    assert not stats['errors'],stats
    # Pressing another tab and releasing away from the button cancels navigation.
    # A paused canvas must start producing frames again, with no route change.
    for source,target,g in [('modeWiki','modeNetwork','AtlasWiki.graph()'),
                            ('modeNetwork','modeWiki','graph')]:
        pos=center('#'+target)
        n=page.js('navSamples.length')
        page.call('Input.dispatchMouseEvent',dict(type='mousePressed',**pos,button='left',buttons=1,clickCount=1))
        page.call('Input.dispatchMouseEvent',dict(type='mouseMoved',x=15,y=510,button='left',buttons=1))
        page.call('Input.dispatchMouseEvent',dict(type='mouseReleased',x=15,y=510,button='left',clickCount=1))
        counter=g+'.renderer().info.render.frame'
        last=page.js(counter)
        page.wait(f'{counter}>{last+1}')
        assert page.js(f"navSamples.length==={n} && navState().panel==='{source}'"),source
        if source=='modeWiki':
            visit('modeNetwork')
    report=dict(first=first,warm=warm,**stats)
    print('PROFILE',json.dumps(report),flush=True)
    if output:
        (output/'latency.json').write_text(json.dumps(report,indent=2))


if __name__=='__main__':
    main(exercise)
