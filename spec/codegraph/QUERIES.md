# Graph 與 Arena 的 CodeGraph 定位

跨專案方法從 [methods/README](../methods/README.md) 進入；[來源對照](../methods/source-notes.md) 連回本庫實作與事故證據。Markdown 方法本身直接閱讀；下面的精確查詢用於核對程式，不假設 AST 圖包含所有文字文件。

從 [PROJECT_MAP](../PROJECT_MAP.md)、[CURRENT_STATE 最新交接](../CURRENT_STATE.md) 和 [Arena 契約](../DEBATE_ARENA.md) 決定這次要改的行為。先核對目前分支、HEAD 與未提交變更；部署來源以交接與部署證據為準，不能從 HEAD 推定線上版本。

目前使用共享 `graphify-out/`；先執行 `python scripts/project_graph.py status`。下表檔名或概念可作為 query，先用 `--depth 1 --budget 1200`，再以精確 node ID 的 explain 查看必要關聯；預算為上游估算，完整邊集可能超出，避免直接加大輸出。舊 CodeGraph 指令只供仍有該索引的環境相容使用。

| 要修改的行為 | 第一個查詢 | 狀態／資料由誰持有；接著追哪裡 | 驗證入口 |
| --- | --- | --- | --- |
| 重用節點光暈、漸層連線和同幀投影 | `dist/glow.js` | `attach/draw/appearance` 管理材質副本及 renderer 包裝；`graph-view.js` 管理資料探索，不能把外觀操作當拓撲變更。私有物件欄位留在固定版本 adapter。 | [通用渲染方法](../methods/graph-3d/rendering.md)、[test_glow_sync.cjs](../../tests/test_glow_sync.cjs) |
| 重用方向切片、程序 pose 和離線分鏡匯出 | `dist/arena-models.js` | `actor` 保存世界 heading、UV、alpha 與 pose；接著查 `scripts/render_arena_cosmos_frames.cjs` 和 manifest。runtime 八方向＋程序動畫，匯出動作表是不同產物。 | [通用資產方法](../methods/scene-characters/asset-pipeline.md)、[arena_top_view.cjs](../../tests/arena_top_view.cjs) |
| 核對可移植範例的資料／投影／UV 契約 | `spec/methods/examples/graph-contract.mjs` | 不呼叫應用；另一入口為 `spec/methods/examples/directional-sprite.mjs`。教學邊界不宣稱實作完整 renderer／導航。 | [verify.mjs](../methods/examples/verify.mjs) |
| 使用者連續操作、等待時間與前後畫面紀錄 | `tests/arena_user_journeys.cjs tests/helpers/journey-recorder.cjs` | runner 選擇旅程與隔離／正式模式；recorder 只觀測輸入、DOM、HTTP 與時間，不發應用 action。`tests/journeys/` 保存 Given／When／Then；`arena_workbench_server.py --journey` → `arena_journey_bridge.mjs` → 真實 `createArena/streamArena`，只有外部模型 adapter 是 fixture。 | [旅程契約與指令](../references/arena-user-journeys.md)、[記錄器驗證](../../tests/journey_recorder.cjs) |
| 正式資料首次 Wiki 往返等待超標 | `dist/wiki-view.js openWiki render dist/arena-shell.js leave` | 先對照 live report 的 actionMs、outcomeWaitMs、longtask 與 HTTP，再追初始化及顯示切換。3.1 s 切換與 10.3 s 複合往返是已觀測警示；尚未量測服務端分段，不能先認定 DB 問題。 | `arena_user_journeys.cjs` 的 navigation、`arena-interactions.cjs` 的 explore；[正式資料紀錄](../../design/arena-user-journeys-20261201/live-summary.json) |
| 快速切回上一支股票、背景仍停在中途股票 | `dist/arena-shell.js syncStock` | `syncingStock` 是正在同步的意圖，`syncedStock` 是最後成功值，不能混用；最新 `syncTicket` 才能通知完成。接著追 `app.js selectResearchStock` 和 `wiki-view.js selectInstrument` 的各自資料世代。 | [arena-core.cjs](../../tests/journeys/arena-core.cjs) 的 `stocks`（實際 News 原文）與 `network`（503／重試） |
| 開庭中提起角色後原任務一直等書堆 | `dist/arena-scene.js next release resume` | `lift` 釋放 reservation；`finish` 保留原 task 並設 resumePending；`next` 必須先讓已放下的中斷任務接續，避免 release 後立即被新 queue 工作搶占。佔用中的資源仍須等待，等待時間不能當零。 | [arena-hearing.cjs](../../tests/journeys/arena-hearing.cjs) 真實開庭＋pointer 拖放，檢查同一 task、落點位移與 Walk |
| 展開視角控制後點不到角色席位 | `dist/arena-scene.js toggleSeats` | CSS 不在 AST 索引：定向讀 `dist/arena.css` 的 `.camera-tools details[open]`；展開內容須參與正常排版，不得覆蓋 court 入口。 | [arena-interactions.cjs](../../tests/journeys/arena-interactions.cjs) 的 `spatial`，保留控制面板開啟來點席位，禁止 force click |
| Arena 返回 News/Wiki 後節點過大、舊鏡頭恢復 | `dist/app.js fitNews resumeNews` | News 的 pending fit 與 Wiki 的 `scheduleFit/fitVisible/resumeGraph` 分別持有鏡頭；[arena-shell.js](../../dist/arena-shell.js) 控制背景暫停。[workspace.py](../../news_atlas/workspace.py) 接受 `viewportVersion: 3` 與 null camera，避免跨股部分合併留下舊鏡頭；先重熱再 resume，等 mesh/world matrices 更新後才 fit，防止大型圖在原點計算邊界。 | [arena_graph_restore.cjs](../../tests/arena_graph_restore.cjs)（含 `ARENA_DENSE_WIKI=1`）、[arena_production_views.cjs](../../tests/arena_production_views.cjs)、[test_workspace.py](../../tests/test_workspace.py) |
| 完整模型選單／我的代理人點擊編輯 | `dist/arena.js openSeat modelOptions` | `profiles` 是預備庫，`draft.seats` 與 observed 封存配置獨立；Codex/Ollama catalog 由 [arena-adapters.mjs](../../chat/arena-adapters.mjs) 經主機橋接提供。不可套用 Wiki 的模型限制。 | [arena_controls.cjs](../../tests/arena_controls.cjs)、[arena_revision.cjs](../../tests/arena_revision.cjs) |
| 評審進度與各輪觀點 | `dist/arena-progress.js` | 只讀 `run.phase/turns/verdicts`；由 `arena.js showRun` 呼叫。進度按工作項計數，沒有假 token ETA 或無依據的中途勝負。 | [arena_controls.cjs](../../tests/arena_controls.cjs) |
| 法庭事件浮窗／縮放／鍵盤 | `dist/arena-panels.js` | 非 modal popover；共用 [explorer-ui.js](../../dist/explorer-ui.js) drag 與 [floating-resize.js](../../dist/floating-resize.js)。eventLog 仍由 ArenaLive 更新。新模組需同時加入 HTML 與 server 靜態路由。 | [arena_revision.cjs](../../tests/arena_revision.cjs)、[test_arena_cosmos.py](../../tests/test_arena_cosmos.py) |
| 旋轉後推論員設定消失／家具間距 | `dist/arena-scene.js place` | 設定清單用螢幕座標，不對相機投影反向偏移；角色本體仍遵守深度。layout.json 的 deskRows/deskX/camera 同時供 Blender、導航與光池使用。 | [arena_revision.cjs](../../tests/arena_revision.cjs)、[test_arena_cosmos.py](../../tests/test_arena_cosmos.py) |
| News/Arena 切頁的小角色閃現／載入備援 | `dist/arena-scene.js stageState` | `mount/frame/fallback` 持有 loading → webgl/fallback；[arena.html](../../dist/arena.html) 初始 loading， [arena.css](../../dist/arena.css) 隱藏尚未投影的原生座位。外層 iframe 由 [arena-shell.js](../../dist/arena-shell.js) 保留。不要把載入中顯示備援直接歸因於 cache。 | [arena_reentry.cjs](../../tests/arena_reentry.cjs)、[arena_production.cjs](../../tests/arena_production.cjs) |
| 被提起後碰桌子就停／放下後永遠等待 | `dist/arena-spatial.js` | 提起時 `preview` 不走地面碰撞；放下才交給 [arena-motion.js](../../dist/arena-motion.js) 的 `safePlacement`。它與 `route` 共用 `snap`，精確位置和導航網格都要可走；有 destination 時 BFS 確認落點與原任務在同一連通區域。任務由 scene 的 `finish/resume` 保留。 | [arena_drag_constraints.cjs](../../tests/arena_drag_constraints.cjs)、[arena_motion.test.cjs](../../tests/arena_motion.test.cjs)、[arena_atelier.cjs](../../tests/arena_atelier.cjs) |
| 俯視角色像紙片／相機改變任務朝向 | `dist/arena-models.js` | `actor.orient` 根據世界 heading 與鏡頭 yaw 選八方向 atlas，再依 elevation 轉切片；scene 在插值後、每個呈現 frame 呼叫。仍是 directional slices，沒有完整立體身體或頭頂素材。 | [arena_top_view.cjs](../../tests/arena_top_view.cjs)、[probe-orientation.cjs](../../design/arena-cosmos-v4/probe-orientation.cjs) |
| 低幀率移動、插值、解析度調整 | `dist/arena-performance.js` | `clock` 持有累積時間、`quality` 持有解析度與恢復計數；[arena-scene.js](../../dist/arena-scene.js) 的 `frame` 消費步長並繪製。路徑前進在 [arena-motion.js](../../dist/arena-motion.js) 的 `follow`。 | [arena_performance.test.cjs](../../tests/arena_performance.test.cjs)、[arena_motion.test.cjs](../../tests/arena_motion.test.cjs) |
| 提起、放下、返回任務與預備欄 | `dist/arena-spatial.js` | [arena-scene.js](../../dist/arena-scene.js) 持有角色 `position/home/task/queue` 與保留區；`lift/preview/finish/resume` 處理空間動作。[arena.js](../../dist/arena.js) 持有可編輯席位配置，不能把臨時搬動當成改寫封存席位。 | [arena_atelier.cjs](../../tests/arena_atelier.cjs)、[arena_production_drop.cjs](../../tests/arena_production_drop.cjs) |
| 書堆 Graph 初開卡頓、快取或關閉取消 | `dist/arena-graph-layout.js` | `create/acquire` 持有 layout cache、引用數與 worker；[arena-live.js](../../dist/arena-live.js) 提供股票／版本／書堆範圍，[arena-scene.js](../../dist/arena-scene.js) 的 `galaxy` 持有視圖與選取。[arena-layout-worker.js](../../dist/arena-layout-worker.js) 執行 `ArenaMotion.layout`；降級使用 `layoutSteps/yieldLayout`。 | [arena_latency.cjs](../../tests/arena_latency.cjs)、[arena_performance.test.cjs](../../tests/arena_performance.test.cjs)、[arena_ui.cjs](../../tests/arena_ui.cjs) |
| 庭次進度、重連、閱讀位置或語言更新 | `dist/arena-updates.js` | `watch` 持有連線、revision 與待呈現影格；`apply` 套用資料、`reconcile` 重用未變 DOM。[arena.js](../../dist/arena.js) 管理目前庭次與輪詢降級，[arena-live.js](../../dist/arena-live.js) 呈現階段和事件。 | [arena_ui.cjs](../../tests/arena_ui.cjs)、[arena_latency.cjs](../../tests/arena_latency.cjs) |
| 串流送達、遠端取消、觀察視窗關閉 | `chat/arena-stream.mjs` | `streamArena/delta` 只負責傳輸；[chat/arena.mjs](../../chat/arena.mjs) 的 `createArena` 持有庭次與儲存後通知。入口在 [chat/service.mjs](../../chat/service.mjs)，HTTP／Unix socket 代理在 [news_atlas/arena.py](../../news_atlas/arena.py)。 | [arena.test.mjs](../../tests/arena.test.mjs)、[test_arena_stream.py](../../tests/test_arena_stream.py) |

## Project／文件接續修復定位

| 問題 | 精確查詢 | 狀態與不變量 | 驗證 |
| --- | --- | --- | --- |
| 有新文件待辦時，以已發布 L1 開 L2 | `news_atlas/projects.py` | `require_current_l1` 在 `research_preview`／`ask` 中要求 published 且至少一個 Claim/Event/Thesis；新圖／待處理文件不阻止以已發布 L1 提問。L2 凍結所選 Project L1 與新聞 L1 版本，來源待辦另行呈現。 | [HTTP](../../tests/test_projects_http.py)、[語意工作](../../tests/test_project_semantics.py)、[瀏覽器](../../tests/browser_projects.py) |
| 關聯設定未變卻顯示待套用／L1 狀態誤導 | `dist/projects.js` | `render` 比較欄位值；無文件圖、未建 L1、過期 L1 分開。不要以 JSON 鍵順序判定設定差異。 | [瀏覽器等待／畫面紀錄](../../design/unified-wiki-fixes-20261204/project-report.json) |
| 一個壞 PDF 讓好檔預覽消失 | `dist/document-preview.js` | `prepare` 逐檔收集；`retryFile` 只重試指定檔並檢查 monitor／draft identity；IndexedDB 保存失敗 File，成功匯入後仍保留未完成檔。原件上傳與正式圖譜發布是不同步驟。 | [文件瀏覽器](../../tests/browser_documents.py)、[修復證據](../../design/unified-wiki-fixes-20261204/README.md) |

以上是既有介面的修復；統一 Wiki 元件與新來源選擇的待辦仍見 [計畫](../references/unified-wiki-source-plan.md)。

## 可直接使用的查詢

以下 CodeGraph 指令為歷史相容流程；目前使用 `python scripts/project_graph.py query "<本表精確檔名或概念>" --budget 1200`。狀態持有者與測試對照仍適用。

```sh
git status --short
git branch --show-current
git log -3 --oneline
codegraph status --strict .
codegraph explore 'dist/arena-graph-layout.js' --max-files 1
codegraph explore 'chat/arena-stream.mjs' --max-files 1
codegraph explore 'dist/arena-performance.js tests/arena_performance.test.cjs' --max-files 2
```

圖返回的是定位線索與當前原始碼，仍需核對未提交變更及相關測試。遇到缺漏／過時結果，先用範圍限定的 `rg` 查已知檔案；既有索引維護方式見 [INDEX](INDEX.md#index-health)。不要把沒有節點解讀成沒有功能；Graphify 與舊 CodeGraph 不自動互相同步。

## 動態邊界與不可破壞的行為

- **Worker 邊界**：`acquire → postMessage → arena-layout-worker → layout → onmessage → galaxy` 跨執行緒，不能假設靜態 call path 完整。[arena.html](../../dist/arena.html) 的載入順序與 [server.py](../../server.py) 的靜態路由也要核對；只在 Node 成功載入不能證明瀏覽器載入得到。
- **串流邊界**：持久化通知 → `streamArena` → Unix socket／Python 逐行 flush → `/api/arena/events` → `EventSource` → `apply/reconcile`。關閉觀察視窗不取消模型；取消庭次後仍要送完 running turn 的結束事件。斷線、舊 revision 與換股票的晚回應都需跨邊界驗測。
- **資料邊界**：封存 packet 不變；目前股票的 preview 依實際版本、節點與邊界定快取，新請求的 `as_of` 不能單獨讓同資料失效。查閱、選股、開 Graph 和唯讀驗收不應啟動推論。
- **渲染邊界**：星河低頻重繪是預期動畫，`scheduled === false` 可能只是影格間隙。驗證停止重繪需先暫停；見 [arena_camera.cjs](../../tests/arena_camera.cjs)。畫面幀率、模擬速度、DB 請求與模型生成等待是不同量測。
- **畫質恢復**：`quality.sample` 的 idle 分支經約 700 ms 樣本恢復 scale=1；`quality.restore` 由 scene 的暫停／編輯／減少動態分支立即呼叫。慢影格降級、active 快影格恢復、idle 恢復分開測，不把刻意低頻星河更新算成渲染超時。

只跑與改動相關的測試；完整指令、fixture／正式資料區分及最近結果見 [TESTING](../TESTING.md)，本次互動根因與表示方式限制見 [切頁／拖曳／畫質／俯視契約](../references/arena-interaction-recovery.md)，先前效能證據見 [延遲報告](../../design/arena-cosmos-v4/latency/README.md)。測試 helper `arena_latency.cjs` 由 `ARENA_LATENCY_ONLY=1 node tests/arena_browser.cjs` 執行，不是獨立啟動腳本。

`.codegraph/` 是本機產物，不隨 Git 提交；`codegraph.json` 保留既有排除範圍。換 checkout 時先檢查有沒有可用索引。此頁保存查詢與程式／測試入口，不保存圖的原始 payload、節點數或會過時的索引狀態；每次以 live status 和目前原始碼為準。

## Wiki 讀取延遲與全局工作

| 問題 | 精確查詢 | 所有權與不變量 | 驗證 |
| --- | --- | --- | --- |
| 圖還在讀就不能繼續整理 | `dist/wiki-view.js` | `stateReadyFor` 必須是當前股票最新工作狀態；`load` 的 graph 完成不能覆蓋更新的 job metadata。 | [實際滑鼠 BDD](../../tests/browser_wiki_readiness.py) |
| unchanged 回應仍要幾秒 | `news_atlas/wiki/view_sync.py` | `graph_epoch` 是 SQLite snapshot 內 clock；真知識增刪改才失效，rollback／工作心跳不失效。LRU 最多 12 manifests。 | [同步測試](../../tests/test_wiki_view_sync.py)、[同快照基準](../../tests/benchmark_wiki_reads.py) |
| 加 clock 後合併遭拒／偽造 trigger | `scripts/merge_data.py` | `tables` 只允許精確內建 SQL，忽略本機 clock 內容，未知 triggers/views 仍拒絕。 | [合併／偽造測試](../../tests/test_merge_data.py) |
| 頂部缺讀取階段或切頁留下轉圈 | `dist/background-tasks.js` | Wiki `api` 以 request id 註冊、finally 移除；模型工作仍由 server ledger 提供。 | [測試與截圖](../../design/wiki-read-latency-20261204/README.md) |

## Wiki workers 設定與跨樹知識

| 問題 | 精確查詢 | 契約與驗證 |
| --- | --- | --- |
| UI 選 10、實際仍是 1 | `dist/wiki-view.js` | `draftSettings/requestBody` 使用可見草稿；`appliedSettings` 只是比較基準。`tests/browser_wiki_settings.py` 實際操作、HTTP 值、工作 payload、失敗重試及等待紀錄。 |
| 改 workers 後如何接續 | `news_atlas/wiki/compiler.py` | `plan` 先驗證完整 coverage，`apply` 才取消／重排，`start` 保存設定。`tests/test_wiki_forest.py` 驗證 1→10 並行且不重算已完成樹；`test_wiki_workbench.py` 測 legacy 拒絕不取消原工作。 |
| 完整圖超過一萬篇就不能續跑 | `news_atlas/wiki/forest.py` | `universe_rows` 背景引用上限 50,000；`_prepare` 日期內目標仍限 10,000。`test_large_news_universe_keeps_selected_date_work_bounded` 與正式只讀 range-counts 驗證。 |
| worker 是否共用觀點／跨樹連結 | `news_atlas/wiki/store.py` | `prepare_segment/context` 召回已發布候選，`publish` 交易中驗引用／CAS；再查 `opinions.py consolidate`。`tests/test_wiki_parallel.py` 測同步去重、後續分段引用別樹。不存在最終語意同步輪次。 |

[完整修復契約](../references/bugfix-20261204-wiki-worker-settings.md) · [等待／畫面證據](../../design/wiki-worker-settings-20261204/README.md)。

快照目錄在大型場景出現 temp-disk full：先查 `news_atlas/storage.py list_snapshots`，只投影 sources，排序走 `snapshots_created_idx`；`tests/test_snapshot_catalog.py` 防止重新載入／排序整份 view JSON。
