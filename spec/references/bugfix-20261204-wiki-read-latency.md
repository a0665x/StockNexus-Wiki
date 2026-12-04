# Wiki 讀取延遲與操作就緒

2026-12-04，Asia/Taipei。觸發：從 News 切到 LLM Wiki 時長時間顯示讀取，「繼續整理」不可按；使用者要求先讓畫面可閱讀、可決策，非即時工作在背景進行，等待集中顯示於最頂部。

## 證據與根因

正式服務只做 GET：NVDA 首次圖約 17.27 MB／5,406 ms，下一次 `unchanged` 只有 204 bytes，卻仍等待 4,887 ms。TSLA 為 11.69 MB／2,428 ms，未變更回應仍需 2,205 ms。這些是單次 HTTP 觀察，包含伺服器負載，不是 DB 純查詢時間。[原始量測](../../design/wiki-read-latency-20261204/live-before.json)。

1. `GraphViews.read` 原本只在 SQLite/WAL 檔案未變時快速返回。工作進度的寫入也會變動 WAL，於是重新執行 `store.graph`、全圖 enrichment、JSON 解析與 manifest hashing，最後才發現圖未變。回傳內容很小不代表伺服器沒有做重工。
2. `wiki-view.load` 的 `loading` 計數涵蓋工作狀態和圖譜；`activity` 用它鎖住啟動按鈕，即使已讀到最新狀態、設定與模型仍不能操作。模型偏好、來源設定與輪詢還在圖讀完後才初始化。
3. `classifier.enrich` 對每個節點重新掃描每組 membership，CPU 成本隨圖增大。建一次反向 membership 表即可產生完全相同的 `opinion_roots` 順序。
4. 主執行緒繪圖與大型初始 JSON 仍有成本，但不是重複讀取 4.9 秒的唯一原因。沒有證據需要把 SQLite 換成圖資料庫；節點與邊已存在，`node_evidence_and_lineage` 會按 ID 查證據及前後觀點，與繪圖預算分離。

隔離瀏覽器先重現紅燈：無活動工作、快取有兩個節點、最新工作狀態已到，但刻意延遲圖譜回應就會讓「繼續整理」持續 disabled。舊 JS 的同一案例失敗，新 JS 通過。[完整證據與命令](../../design/wiki-read-latency-20261204/README.md)。

## 實作契約

- `view_sync.migrate_view_revision` 建立單列 `graph_view_revision` 與固定的 15 個 triggers。`versions/nodes/edges/articles` 的增刪改，以及全域 taxonomy/classification 的增刪改，在**同一交易**更新 token；回滾不會發布 token。工作、設定、SDK 進度和其他研究物件不影響此圖時，不使知識快取失效。
- `graph_epoch` 從同一 SQLite snapshot 讀 token，加入 DB 檔案身分；檔案 signature 改變但知識 epoch 相同時，不組裝或雜湊圖。仍保留 12 個 bounded manifests；不把整份大圖另存成無上限伺服器快取。未知／過期／跨範圍 token 回完整圖。新版本、同列修訂、分類變動照常失效。
- 舊 DB 首次使用會做小型 migration；已初始化讀取不取得 writer lock。`merge_data.tables` 只允許**名稱及 SQL 內容完全吻合本程式定義**的 cache triggers，仍拒絕其他 triggers/views；不複製 clock table、不把它列為知識衝突。已測試偽造同名 trigger 拒絕匯入、合併及重複合併去重。
- `wiki-view` 用 `stateReadyFor` 區分權威狀態與圖的完成時間。每次進入已保存 Wiki 都須確認目前工作與設定，模型／來源控制先初始化；圖還在同步時可以整理。未知狀態、活動工作、停止中或無模型時仍不允許重複啟動。不能只刪除 `loading` guard 而信任舊 metadata。
- 工作輪詢不再等待圖譜；共享同 scope 在途圖請求，避免重複拉取。較晚圖回應不套用舊 job metadata；跨股票和版本仍檢查 request/query identity。套圖前先 `scheduler.yield()`，缺少 API 則以 `setTimeout` 讓出執行緒，之後再次驗證身分。
- 既有頁首 `AtlasBackgroundTasks` 接入目錄、模型、工作狀態、圖、範圍統計與詳細內容讀取，顯示雙語階段、實際已等待秒數；完成／錯誤都移除對應讀取項。這不是捏造百分比或預估完成時間。模型工作仍由伺服器工作清單管理，切頁不取消。
- 背景預讀、範圍統計和全局工作輪詢設定 `fetch priority: low`；可見的關鍵讀取保持預設優先權。只讀圖期限 45 秒，其餘 Wiki 讀取 20 秒；寫入及付費工作沒有加這種取消期限。逾時提示重開 Wiki 重試，背景整理繼續。

## 驗測與限制

同一份正式 NVDA DB 的 SQLite backup，在暫存目錄比較 `d6a667f` 與本次程式：首次組裝 2,873.56 → 2,144.36 ms，只有工作心跳變動的再次讀取 2,640.85 → 2.10 ms；兩邊圖的內容雜湊完全相同，2,400 節點、16,801,390 bytes。此為本機單次應用層基準，**不是完整 UI 延遲、通用 SLA 或正式部署後的速度**。正式來源以唯讀連線 backup，沒有用它做寫入測試。

115 個相關 Python tests、既有 Node cache suite、10 個切頁／快取瀏覽器檢查與 7 個新增實際滑鼠操作檢查通過。每個新步驟記錄等待時間、預期、當下文字、按鈕狀態、股票和實際 POST；範圍統計雖用 POST，仍是唯讀，不當成模型啟動。全部模型使用隔離 fixture。既有測試的 ResourceWarning 保留記錄；一個 localhost HTTP 測項首次被 sandbox 阻擋，取得本機測試權限重跑後通過。

首次大圖仍需整份投影及 JSON 傳輸；這輪沒有改成串流／分頁、沒有聲稱降低 payload，也未改推論可見資料範圍。下一步應先測量 compact jobs 的 scope/coverage 與初始歷史重複內容，再考慮以相同 snapshot token 分段載入索引、按點擊載入分支；不能以畫面只顯示的 800 節點代替模型的完整研究範圍。中斷讀取不代表伺服器 SQLite 計算也已取消。

## 交付與後續定位

這批**尚未部署**。正式服務檢查時 NVDA Wiki 正在執行、研究工作排隊；容器中 JS 與 checkout 不同。沒有重新啟動、停止、取消或新開正式模型工作。後續在可接受重啟的時間，以 `./run.sh up --non-interactive` 部署，再比對 served hashes、fresh/unchanged HTTP 與真實切頁時間。舊版 merge 工具會拒絕新 clock triggers，跨機匯入應使用本次更新的工具。

CodeGraph 入口：`dist/wiki-view.js` 的 `openWiki/load/activity/poll/api` → `dist/wiki-cache.js` → `news_atlas/wiki/view_sync.py` 的 `GraphViews.read/graph_epoch/migrate_view_revision` → `WikiStore.graph`／`classifier.enrich`。全局列在 `dist/background-tasks.js`；匯入邊界在 `scripts/merge_data.py`。可重播驗證：[新 BDD](../../tests/browser_wiki_readiness.py)、[同步測試](../../tests/test_wiki_view_sync.py)、[唯讀基準](../../tests/benchmark_wiki_reads.py)。
