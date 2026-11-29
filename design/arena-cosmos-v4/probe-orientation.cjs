/* Baseline diagnosis, not passing release acceptance. Runs the current shipped
 * actor module with the real Three.js bundle; no server, API or model calls.
 * NODE_PATH=/tmp/arena-browser-tools/node_modules node design/arena-cosmos-v4/probe-orientation.cjs
 * Exit 1 means the user-reported camera-facing defect is still present. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const root=path.resolve(__dirname,'../..');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  try {
    const page=await browser.newPage();
    await page.setContent('<!doctype html><html><body></body></html>');
    await page.addScriptTag({path:path.join(root,'dist/vendor/arena-three.min.js')});
    await page.addScriptTag({path:path.join(root,'dist/arena-models.js')});
    const result=await page.evaluate(()=>{
      const T=window.ArenaThree,camera=new T.PerspectiveCamera(42,1,.1,100);
      camera.position.set(0,5,12);camera.lookAt(0,1,0);camera.updateMatrixWorld();
      const texture=new T.CanvasTexture(document.createElement('canvas'));
      const actor=ArenaModels.actor(texture,'scout','round',camera);
      const rows={};
      for(const action of ['Walk','Idle','Read','Talk']){
        actor.face(0,1,5);actor.pose(action,0);actor.orient(camera);
        const front=Array.from(actor.model.geometry.attributes.uv.array);
        actor.face(0,-1,5);actor.pose(action,0);actor.orient(camera);
        const back=Array.from(actor.model.geometry.attributes.uv.array);
        rows[action]={front,back,distinct:JSON.stringify(front)!==JSON.stringify(back)};
      }
      actor.face(0,1,5);actor.pose('Read',0);actor.orient(camera);
      const before=Array.from(actor.model.geometry.attributes.uv.array);
      camera.position.set(0,5,-12);camera.lookAt(0,1,0);camera.updateMatrixWorld();actor.orient(camera);
      const after=Array.from(actor.model.geometry.attributes.uv.array);
      const cameraOrbitChangesView=JSON.stringify(before)!==JSON.stringify(after);
      actor.dispose();texture.dispose();
      return {actions:Object.fromEntries(Object.entries(rows).map(([k,v])=>[k,v.distinct])),cameraOrbitChangesView};
    });
    console.log(JSON.stringify(result));
    assert.equal(result.actions.Walk,true,'control: opposite walking headings must select different views');
    assert.equal(result.actions.Read,true,'Reading opposite world headings must show different sides, rather than both facing the camera');
    assert.equal(result.actions.Talk,true,'Talking actors must face their conversation partner');
    assert.equal(result.cameraOrbitChangesView,true,'Orbiting around a stationary reader must reveal another side');
    console.log('PASS independent action-facing views');
  } finally {await browser.close();}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
