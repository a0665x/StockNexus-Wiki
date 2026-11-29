# Arena 的 CodeGraph 定位

從 [PROJECT_MAP](../PROJECT_MAP.md)、[CURRENT_STATE 最新交接](../CURRENT_STATE.md) 和 [Arena 契約](../DEBATE_ARENA.md) 決定這次要改的行為。先核對目前分支、HEAD 與未提交變更；部署來源以交接與部署證據為準，不能從 HEAD 推定線上版本。

使用現有 `.codegraph/`，MCP 的 `codegraph_explore` 指定此 checkout 的絕對 `projectPath`。下表字串可直接作為 `query`，每次只選相關的一列，`maxFiles` 設為 1–2；需要追下一個邊界時再展開。

| 要修改的行為 | 第一個查詢 | 狀態／資料由誰持有；接著追哪裡 | 驗證入口 |
| --- | --- | --- | --- |
| 低幀率移動、插值、解析度調整 | `dist/arena-performance.js` | `clock` 持有累積時間、`quality` 持有解析度與恢復計數；[arena-scene.js](../../dist/arena-scene.js) 的 `frame` 消費步長並繪製。路徑前進在 [arena-motion.js](../../dist/arena-motion.js) 的 `follow`。 | [arena_performance.test.cjs](../../tests/arena_performance.test.cjs)、[arena_motion.test.cjs](../../tests/arena_motion.test.cjs) |
| 提起、放下、返回任務與預備欄 | `dist/arena-spatial.js` | [arena-scene.js](../../dist/arena-scene.js) 持有角色 `position/home/task/queue` 與保留區；`lift/preview/finish/resume` 處理空間動作。[arena.js](../../dist/arena.js) 持有可編輯席位配置，不能把臨時搬動當成改寫封存席位。 | [arena_atelier.cjs](../../tests/arena_atelier.cjs)、[arena_production_drop.cjs](../../tests/arena_production_drop.cjs) |
| 書堆 Graph 初開卡頓、快取或關閉取消 | `dist/arena-graph-layout.js` | `create/acquire` 持有 layout cache、引用數與 worker；[arena-live.js](../../dist/arena-live.js) 提供股票／版本／書堆範圍，[arena-scene.js](../../dist/arena-scene.js) 的 `galaxy` 持有視圖與選取。[arena-layout-worker.js](../../dist/arena-layout-worker.js) 執行 `ArenaMotion.layout`；降級使用 `layoutSteps/yieldLayout`。 | [arena_latency.cjs](../../tests/arena_latency.cjs)、[arena_performance.test.cjs](../../tests/arena_performance.test.cjs)、[arena_ui.cjs](../../tests/arena_ui.cjs) |
| 庭次進度、重連、閱讀位置或語言更新 | `dist/arena-updates.js` | `watch` 持有連線、revision 與待呈現影格；`apply` 套用資料、`reconcile` 重用未變 DOM。[arena.js](../../dist/arena.js) 管理目前庭次與輪詢降級，[arena-live.js](../../dist/arena-live.js) 呈現階段和事件。 | [arena_ui.cjs](../../tests/arena_ui.cjs)、[arena_latency.cjs](../../tests/arena_latency.cjs) |
| 串流送達、遠端取消、觀察視窗關閉 | `chat/arena-stream.mjs` | `streamArena/delta` 只負責傳輸；[chat/arena.mjs](../../chat/arena.mjs) 的 `createArena` 持有庭次與儲存後通知。入口在 [chat/service.mjs](../../chat/service.mjs)，HTTP／Unix socket 代理在 [news_atlas/arena.py](../../news_atlas/arena.py)。 | [arena.test.mjs](../../tests/arena.test.mjs)、[test_arena_stream.py](../../tests/test_arena_stream.py) |

## 可直接使用的查詢

在 repo 根目錄執行；CLI 與 MCP 使用同一個既有索引。

```sh
git status --short
git branch --show-current
git log -3 --oneline
codegraph status --strict .
codegraph explore 'dist/arena-graph-layout.js' --max-files 1
codegraph explore 'chat/arena-stream.mjs' --max-files 1
codegraph explore 'dist/arena-performance.js tests/arena_performance.test.cjs' --max-files 2
```

圖返回的是定位線索與當前原始碼，仍需核對未提交變更及相關測試。遇到缺漏／過時結果，先用範圍限定的 `rg` 查已知檔案；既有索引維護方式見 [INDEX](INDEX.md#index-health)。不要把沒有節點解讀成沒有功能，也不要因查詢失敗自行建立另一份 Graphify 索引。

## 動態邊界與不可破壞的行為

- **Worker 邊界**：`acquire → postMessage → arena-layout-worker → layout → onmessage → galaxy` 跨執行緒，不能假設靜態 call path 完整。[arena.html](../../dist/arena.html) 的載入順序與 [server.py](../../server.py) 的靜態路由也要核對；只在 Node 成功載入不能證明瀏覽器載入得到。
- **串流邊界**：持久化通知 → `streamArena` → Unix socket／Python 逐行 flush → `/api/arena/events` → `EventSource` → `apply/reconcile`。關閉觀察視窗不取消模型；取消庭次後仍要送完 running turn 的結束事件。斷線、舊 revision 與換股票的晚回應都需跨邊界驗測。
- **資料邊界**：封存 packet 不變；目前股票的 preview 依實際版本、節點與邊界定快取，新請求的 `as_of` 不能單獨讓同資料失效。查閱、選股、開 Graph 和唯讀驗收不應啟動推論。
- **渲染邊界**：星河低頻重繪是預期動畫，`scheduled === false` 可能只是影格間隙。驗證停止重繪需先暫停；見 [arena_camera.cjs](../../tests/arena_camera.cjs)。畫面幀率、模擬速度、DB 請求與模型生成等待是不同量測。

只跑與改動相關的測試；完整指令、fixture／正式資料區分及最近結果見 [TESTING](../TESTING.md#arena-latency-acceptance--november-29-2026)，效能證據與未量測項目見 [延遲報告](../../design/arena-cosmos-v4/latency/README.md)。測試 helper `arena_latency.cjs` 由 `ARENA_LATENCY_ONLY=1 node tests/arena_browser.cjs` 執行，不是獨立啟動腳本。

`.codegraph/` 是本機產物，不隨 Git 提交；`codegraph.json` 保留既有排除範圍。換 checkout 時先檢查有沒有可用索引。此頁保存查詢與程式／測試入口，不保存圖的原始 payload、節點數或會過時的索引狀態；每次以 live status 和目前原始碼為準。
