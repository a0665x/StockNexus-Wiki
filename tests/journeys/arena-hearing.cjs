const assert=require('node:assert/strict');
const {admit,topic,pickup}=require('./actions.cjs');
module.exports=({open,court,courtFrame,step,shown,until,getPage})=>({
 hearing:{fixtureOnly:true,given:'兩位答辯人使用隔離模型跑真實後端四輪討論；使用者中途離開，最後才加入評審。',async run(){
  await open();const page=getPage(),f=court();let starts=0,reviews=0;
  page.on('request',r=>{if(r.method()==='POST'&&new URL(r.url()).pathname==='/api/arena/start')starts++;if(r.method()==='POST'&&new URL(r.url()).pathname==='/api/arena/review')reviews++;});
  await step({when:'左右各放一位答辯人並寫命題',then:'不必填滿八席，也不必先放評審便可開庭',budgetMs:6000,action:async()=>{await admit(f,'pro','BDD 支持');await admit(f,'con','BDD 反對');await topic(f,'BDD：現有資料能否支持 NVDA 的成長論點？');},expect:async()=>({ok:await f.locator('#gavel').isEnabled()&&await f.locator('#jury [data-occupied=true]').count()===0})});
  await step({when:'連點法槌',then:'只建立一庭，進度條與目前工作可見，重複送出被阻止',budgetMs:5000,action:async()=>{const b=await f.locator('#gavel').boundingBox();await page.mouse.click(b.x+b.width/2,b.y+b.height/2,{clickCount:2,delay:30});},expect:async()=>({ok:starts===1&&await shown(f.locator('#hearingProgress'))&&/執行|安排|結束/.test(await f.locator('#progressText').innerText()),requests:starts,label:await f.locator('#progressLabel').innerText(),progress:await f.locator('#progressText').innerText()})});
  let held,landing,waitingSignature;
  await step({when:'討論中提起正在工作的角色，放在別的空地',then:'放下後續作同一工作，角色身分與原席位保留；不靠注入動畫事件',budgetMs:8000,timeout:60000,action:async()=>{
   await f.locator('.court > canvas').scrollIntoViewIfNeeded();
   const ready=await until(async()=>{const a=await courtFrame().evaluate(()=>ArenaDiagnostics().actors.find(a=>a.task&&!a.returning&&!a.dragging));return {ok:!!a,actor:a};},{timeout:10000,description:'A real hearing event produces an active scene task'});
   await pickup(page,f,courtFrame(),ready.actor.id);
   held=await courtFrame().evaluate(id=>ArenaDiagnostics().actors.find(a=>a.id===id),ready.actor.id);
   const b=await f.locator('.court > canvas').boundingBox();await page.mouse.move(b.x+b.width*.5,b.y+b.height*.73,{steps:12});await page.mouse.up();
   landing=await courtFrame().evaluate(id=>ArenaDiagnostics().actors.find(a=>a.id===id).position,held.id);
  },expect:async()=>{
   const actors=await courtFrame().evaluate(()=>ArenaDiagnostics().actors),a=actors.find(a=>a.id===held.id);
   const waiting=actors.map(a=>({id:a.id,task:a.task?.seq,reservation:a.reservation,resuming:a.resuming,returning:a.returning})),signature=JSON.stringify(waiting);
   if(signature!==waitingSignature){waitingSignature=signature;console.log(JSON.stringify({at:new Date().toISOString(),event:'hearing-actor-state',actors:waiting}));}
   const distanceFromLanding=Math.hypot(a.position.x-landing.x,a.position.z-landing.z);
   return {ok:!a.dragging&&!a.resuming&&distanceFromLanding>.15&&a.model.clip==='Walk'&&a.model.id===held.model.id&&JSON.stringify(a.home)===JSON.stringify(held.home)&&JSON.stringify(a.task)===JSON.stringify(held.task),actor:a,heldTask:held.task,distanceFromLanding,actors};
  }});
  await step({when:'討論中切到新聞 Graph，再返回 Arena',then:'仍是同一庭，進度接續至四輪完成，沒有再建立討論',budgetMs:15000,timeout:30000,action:async()=>{await page.locator('#modeNetwork').click();await page.locator('#modeArena').click();},expect:async()=>({ok:starts===1&&/四輪攻防已結束/.test(await f.locator('#progressLabel').innerText())&&await f.locator('#roundSummary details').count()===4,requests:starts,label:await f.locator('#progressLabel').innerText()})});
  await step({when:'用只有股票代碼的網址重開 Arena',then:'回到原庭，評審尚未開始，法槌停用且沒有箭頭',budgetMs:12000,timeout:30000,action:async()=>{
   const url=new URL(page.url());assert.ok(url.searchParams.has('run'));url.searchParams.delete('run');await page.goto(url.href,{waitUntil:'domcontentloaded'});
  },expect:async()=>({ok:starts===1&&reviews===0&&!!new URL(page.url()).searchParams.get('run')&&await f.locator('#gavel').isDisabled()&&await f.locator('#gavel').evaluate(n=>getComputedStyle(n,'::before').content==='none')&&/評審尚未開始/.test(await f.locator('#progressText').innerText()),requests:{starts,reviews}})});
  await step({when:'按全部紀錄，展開第一輪與最後一輪觀點',then:'每輪兩方都有主張與引用，評審前明示尚未裁決',action:async()=>{await f.locator('#flowAll').click();await f.locator('#roundSummary details').first().locator('summary').click();await f.locator('#roundSummary details').last().locator('summary').click();},expect:async()=>({ok:await f.locator('#roundSummary details[open] article').count()===4&&await f.locator('#roundSummary details[open] blockquote').count()>=4&&/尚未裁決/.test(await f.locator('#roundSummary').innerText()),rounds:await f.locator('#roundSummary').innerText()})});
  await step({when:'四輪結束後加入評審並連點「開始評審」',then:'僅送出一次評審，進度顯示完成，裁決與依據可查看',budgetMs:8000,timeout:20000,action:async()=>{await admit(f,'judge','BDD 評審','judge');assert.ok(await f.locator('#gavel').isDisabled());await f.locator('#startReview').dblclick({delay:30});},expect:async()=>({ok:reviews===1&&/已結束/.test(await f.locator('#progressText').innerText())&&await f.locator('#record [data-key=award]').count()===1,requests:reviews,progress:await f.locator('#progressText').innerText()})});
  await step({when:'展開優勝裁決，再沿用本庭配置',then:'可查看票數，複製草稿保留三位角色並解除選股鎖定',action:async()=>{await f.locator('#record [data-key=award] summary').click();assert.match(await f.locator('#record [data-key=award]').innerText(),/平手|支持方|反對方|棄權/);await f.locator('#reuseRun').click();},expect:async()=>({ok:await f.locator('.seat[data-occupied=true]').count()===3&&await f.locator('#instrument').isEnabled()&&await f.locator('#gavel').isEnabled(),notice:await f.locator('#notice').innerText()})});
 }},
 recovery:{fixtureOnly:true,given:'模型回覆慢或失敗時，使用者能看見狀態、停止與返回排席，不把失敗說成成功。',async run(){
  await open();const page=getPage(),f=court();
  await step({when:'配置雙方並開始慢速模型討論',then:'先顯示目前工作，不等模型全部完成才有回應',budgetMs:6000,action:async()=>{await admit(f,'pro','慢速支持');await admit(f,'con','慢速反對');await topic(f,'[SLOW] BDD：可停止的討論');await f.locator('#gavel').click();},expect:async()=>({ok:await shown(f.locator('#hearingProgress'))&&await f.locator('#record').getByRole('button',{name:'停止本庭',exact:true}).count()===1,progress:await f.locator('#progressText').innerText()})});
  await step({when:'停止本庭',then:'畫面明示已停止，不再顯示持續執行或錯誤的完成裁決',budgetMs:5000,action:()=>f.locator('#record').getByRole('button',{name:'停止本庭',exact:true}).click(),expect:async()=>({ok:/已停止/.test(await f.locator('#progressText').innerText())&&await f.locator('#record').getByRole('button',{name:'停止本庭',exact:true}).count()===0&&await f.locator('#record [data-key=award]').count()===0,progress:await f.locator('#progressText').innerText()})});
  await step({when:'返回排席，改用會失敗的模型回覆再開庭',then:'失敗狀態與原因可見，不偽造觀點或勝負',budgetMs:15000,timeout:30000,action:async()=>{await f.locator('#draftMode').click();await topic(f,'[FAIL] BDD：模型失敗必須明示');await f.locator('#gavel').click();},expect:async()=>({ok:/部分完成|失敗/.test(await f.locator('#record').innerText())&&await f.locator('#roundSummary blockquote').count()===0&&await f.locator('#record [data-key=award]').count()===0,record:await f.locator('#record').innerText(),progress:await f.locator('#progressText').innerText()})});
  await step({when:'打開失敗回合查看原因，再回到排席修改命題',then:'保留配置、可繼續操作，模型錯誤可追溯',budgetMs:5000,action:async()=>{const failed=f.locator('#record details').filter({hasText:'BDD fixture model unavailable'}).first();await failed.locator('summary').click();assert.match(await failed.innerText(),/BDD fixture model unavailable/);await f.locator('#draftMode').click();await topic(f,'BDD：失敗後仍可編輯');},expect:async()=>({ok:await f.locator('#gavel').isEnabled()&&await f.locator('#topicInk').textContent()==='BDD：失敗後仍可編輯',notice:await f.locator('#ready').innerText()})});
 }}
});
