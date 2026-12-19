const {clickBook}=require('../helpers/arena-input.cjs');
const assert=require('node:assert/strict');
module.exports=({open,court,step,shown,until,delay,getPage,live})=>({
 network:{fixtureOnly:true,given:'讀取背景新聞時遇到一次 HTTP 503；書堆與背景同步的成功狀態不可混為一談。',async run(){
  await open();const page=getPage(),f=court();let rejected=0;
  await page.route('**/api/cache/graph',async route=>{
   if(route.request().postDataJSON()?.instrument==='NASDAQ:TSLA'&&!rejected){rejected++;return route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({error:'BDD transient read failure'})});}
   return route.continue();
  });
  await step({when:'選擇 TSLA 時背景新聞讀取失敗',then:'明示同步失敗並提供重試，不能宣稱背景已同步',budgetMs:6000,action:()=>f.locator('#instrument').selectOption('NASDAQ:TSLA'),expect:async()=>({ok:rejected===1&&await shown(f.locator('#syncRetry'))&&/失敗/.test(await f.locator('#syncStatus').innerText()),message:await f.locator('#syncStatus').innerText(),rejected})});
  await step({when:'點擊重試，接著切到新聞 Graph',then:'成功同步 TSLA，隱藏重試入口並顯示相同股票',budgetMs:7000,action:async()=>{await f.locator('#syncRetry').click();await until(async()=>!await shown(f.locator('#syncRetry'))&&/已同步/.test(await f.locator('#syncStatus').innerText()));await page.locator('#modeNetwork').click();},expect:async()=>({ok:await page.locator('#ticker').inputValue()==='NASDAQ:TSLA'&&await shown(page.locator('#graph canvas')),stock:await page.locator('#ticker').inputValue()})});
 }},
 stocks:{fixtureOnly:true,given:'使用者閱讀來源時連續換股；一個先前選股的真實 HTTP 回覆刻意延後。',async run(){
  await open();const page=getPage(),f=court();
  await step({when:'打開新聞書堆並選第二個節點',then:'星圖、來源內容與可開啟的原文連結出現',action:async()=>{await clickBook(f,'news');await f.locator('#graphNodes button').nth(1).click();},expect:async()=>({ok:await shown(f.locator('#galaxy'))&&await f.locator('#nodeDetail a').count()>0&&/NVDA|TSLA/.test(await f.locator('#nodeDetail').innerText()),detail:await f.locator('#nodeDetail').innerText()})});
  await step({when:'按 Escape 關閉星圖',then:'對話框關閉，書堆入口可再操作',action:()=>page.keyboard.press('Escape'),expect:async()=>({ok:!await shown(f.locator('#galaxy'))&&await shown(f.locator('#newsBook'))})});
  let completed=Promise.resolve(),late;
  if(!live){
   completed=new Promise(resolve=>late=resolve);
   await page.route('**/api/arena/library?**',async route=>{
    if(new URL(route.request().url()).searchParams.get('instrument')==='NASDAQ:TSLA'&&late){const response=await route.fetch();await delay(1500);await route.fulfill({response});late();late=null;}
    else await route.continue();
   });
  }
  await step({when:'連續選 TSLA → AMD → NVDA，不等前一個載入完',then:'最後保留 NVDA，晚到的 TSLA 回覆不覆蓋來源；空 Wiki 股票不殘留舊觀點',budgetMs:5000,action:async()=>{
   for(const instrument of ['NASDAQ:TSLA','NASDAQ:AMD','NASDAQ:NVDA'])await f.locator('#instrument').selectOption(instrument);
   if(!live)await Promise.race([completed,delay(6000).then(()=>{throw Error('The delayed TSLA request was not exercised');})]);
  },expect:async()=>({ok:await f.locator('#instrument').inputValue()==='NASDAQ:NVDA'&&await f.locator('#sourceIndex').getAttribute('aria-busy')==='false'&&/NVDA/.test(await f.locator('#sourceIndex').innerText())&&!/TSLA/.test(await f.locator('#sourceIndex').innerText()),source:await f.locator('#sourceIndex').innerText()})});
  await step({when:'開啟 Wiki 書堆，再關閉並切到 News',then:'兩個入口均顯示最後選擇的 NVDA',action:async()=>{await clickBook(f,'wiki');await f.locator('#graphNodes button').first().click();assert.match(await f.locator('#nodeDetail').innerText(),/NVDA/);await page.keyboard.press('Escape');await page.locator('#modeNetwork').click();},expect:async()=>({ok:await getPage().locator('#ticker').inputValue()==='NASDAQ:NVDA'&&await shown(getPage().locator('#graph canvas')),stock:await getPage().locator('#ticker').inputValue()})});
  await step({when:'在新聞清單點選目前股票的原文',then:'清單與詳情確實是 NVDA 資料，不只股票選單值正確',action:async()=>{if(!await shown(page.locator('#list [data-article-id]').first()))await page.locator('#openResults').click();await page.locator('#list [data-article-id]').first().click();},expect:async()=>({ok:await page.locator('#list [data-article-id]').count()===3&&/NVDA stored evidence/.test(await page.locator('#article').innerText())&&!/AMD stored|TSLA stored/.test(await page.locator('#list').innerText()),article:await page.locator('#article').innerText()})});
  await step({when:'返回 Arena 後選擇沒有 Wiki 的 AMD 並打開 Wiki 書堆',then:'明確顯示無資料，沒有 NVDA 節點混入',budgetMs:6000,action:async()=>{await page.locator('#modeArena').click();await f.locator('#instrument').selectOption('NASDAQ:AMD');await until(async()=>await f.locator('#sourceIndex').getAttribute('aria-busy')==='false');await clickBook(f,'wiki');},expect:async()=>({ok:await f.locator('#graphNodes button').count()===0&&/尚無|No /.test(await f.locator('#constellation').innerText()),message:await f.locator('#constellation').innerText()})});
 }},
 editor:{fixtureOnly:true,given:'使用者快速排席，編輯自己的代理人，切換執行環境；取消草稿應保留已儲存設定。',async run(){
  await open();const page=getPage(),f=court();
  await step({when:'開啟模型連線並套用到空席',then:'左右各四位及三位評審入席，沒有啟動討論',action:async()=>{await f.locator('#openConnections').click();await f.locator('#fillSeats').click();},expect:async()=>({ok:await f.locator('.seat[data-occupied=true]').count()===11&&!await shown(f.locator('#connections')),seats:await f.locator('.seat[data-occupied=true]').count()})});
  await step({when:'開啟支持方規劃員，改名、選模型並儲存 prompt',then:'席位顯示新名稱，代理人出現在我的代理人',action:async()=>{await f.locator('#toggleSeats').click();await f.locator('[data-seat=pro-planner]').click();await f.locator('#agentName').fill('BDD 規劃員');await f.locator('#persona').fill('BDD：先檢查反證與資料日期。');const values=await f.locator('#model option').evaluateAll(ns=>ns.map(n=>n.value));await f.locator('#model').selectOption(values.at(-1));await f.locator('#binding [type=submit]').click();},expect:async()=>({ok:await f.locator('#saved .avatar-card').filter({hasText:'BDD 規劃員'}).count()===1&&!await shown(f.locator('#soul')),seat:await f.locator('[data-seat=pro-planner]').innerText()})});
  await step({when:'從我的代理人開啟設定，修改 prompt 後按 Escape',then:'取消後再次開啟仍是先前儲存的 prompt',action:async()=>{await f.locator('#saved .avatar-card').filter({hasText:'BDD 規劃員'}).click();await f.locator('#persona').fill('這段取消，不得儲存');await page.keyboard.press('Escape');await f.locator('#saved .avatar-card').filter({hasText:'BDD 規劃員'}).click();},expect:async()=>({ok:await f.locator('#persona').inputValue()==='BDD：先檢查反證與資料日期。',prompt:await f.locator('#persona').inputValue()})});
  await step({when:'將執行環境從 Codex 改成 Ollama',then:'預設選擇 Ollama 可用模型，不能帶入 Codex 模型',action:()=>f.locator('#runtime').selectOption('ollama'),expect:async()=>{const value=await f.locator('#model').inputValue();return {ok:['fixture-local-small','fixture-local-large'].includes(value),model:value,options:await f.locator('#model option').allTextContents()};}});
  await step({when:'儲存 Ollama 代理人，再重新載入頁面並開啟它',then:'代理人的執行環境、模型與 prompt 保存',budgetMs:20000,timeout:60000,action:async()=>{await f.locator('#binding [type=submit]').click();await page.reload({waitUntil:'domcontentloaded'});await court().locator('#saved .avatar-card').filter({hasText:'BDD 規劃員'}).click();},expect:async()=>({ok:await court().locator('#runtime').inputValue()==='ollama'&&await court().locator('#persona').inputValue()==='BDD：先檢查反證與資料日期。',runtime:await court().locator('#runtime').inputValue(),model:await court().locator('#model').inputValue()})});
 }}
});
