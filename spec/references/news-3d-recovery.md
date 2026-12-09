# News 3D 故障不可切換時間軸（2026-12-09）

使用者回報：明明選著「3D news graph」，timeline table／控制項卻重新出現。正式頁面重現 `THREE.WebGLRenderer: Error creating WebGL context.`，同時 3D 分頁維持選取、`#timelineControls` 可見、`#timeline.hidden === false`。

## 原因與修正

舊程式只隱藏 `modeTimeline` 導覽入口，卻仍在 `applyMode()`、失敗重試與 `webglcontextlost` 自動切到 timeline。舊快照也會還原 `view.mode='timeline'`，Agent 控制清單還暴露隱藏的切換及縮放控制。舊 `test_graph_failure.cjs` 甚至斷言故障「應切換 timeline」，因此既有測試未能攔截這個不合需求的行為。前一輪素材清理未修改這些程式。

- WebGL 初始化失敗、持續重試失敗或執行中 context lost，一律留在 News 3D 工作區；顯示原始錯誤與「重試 3D」，時間軸圖表及控制項保持隱藏。
- 保留已載入新聞、關聯、目前文章與樹選取；GPU 預算仍可降低，這不裁掉 DB 或已取得資料。
- 故障時暫停受損 renderer；原 context 恢復時，只在 News 可見的情況恢復動畫。成功重試重建 3D，不新增模型或搜尋工作。
- 舊 timeline 快照在記憶體中以 network 模式開啟，不修改其已儲存內容；新儲存的顯示模式為 network。舊時間軸分類／截止日不套用到 3D 的新聞集。
- Agent 不再取得或操作 `modeTimeline`、`timelineZoomIn/Out`、`timelineZoom`、`timelineCutoff`、`channelFilter`。
- `timeline.js` 仍提供 3D 日期大小與曲線等共用運算，不可整檔刪除。舊 renderer 的內部明確呼叫測試保留；使用者導覽沒有 timeline 入口，也不應透過錯誤、還原或 Agent 隱性進入。
- 雙語提示不再聲稱已切時間軸或要求使用者切時間軸。瀏覽器本身無法建立 WebGL 時，不假裝 3D 已恢復。

## BDD

| Given | When | Then |
| --- | --- | --- |
| 已選 3D news graph | WebGL constructor 拋錯 | 保持 3D 工作區，timeline 圖表及控制項隱藏；原始錯誤與重試可見 |
| 已載入新聞並選樹 | 切語言、重建資料或重試仍失敗 | 新聞、文章、root 保留，兩語系均無自動時間軸提示 |
| 正常 3D 圖 | context lost | 預算降低、動畫暫停，保持選取與 3D 工作區，不清空或轉成 table |
| WebGL 恢復／手動重試成功 | renderer 可用 | 原資料回到 3D，錯誤消失，僅可見 News 恢復動畫 |
| 舊 timeline 快照 | 開啟或工作區還原 | 顯示 network，資料保留，原快照物件不改寫 |
| Agent 讀取介面控制項 | 嘗試舊 `modeTimeline` 動作 | 控制項未提供；舊動作被拒絕 |

重現與回歸：`node tests/test_graph_failure.cjs`。修正前實際輸出 `WebGL constructor fails: keep selected 3D view`，actual `timeline`、expected `network`。此測試執行真實 `app.js` 初始化／重試／快照／Agent 路徑，以受控 renderer 模擬成功與失敗；不冒充真實 GPU 支援驗證。

連續資料與選取：`node tests/test_stream.cjs`；原瀏覽器旅程 `tests/browser_user_journeys.py` 的故障斷言同步改為 3D＋timeline 隱藏，`tests/browser_chat.py` 改操作公開的 3D 預算，不再要求 Agent 開啟已退場的時間軸。本次不呼叫真實模型。

本輪隔離驗證：`node --test tests/test_graph_failure.cjs tests/test_stream.cjs tests/test_graph_view.cjs tests/test_graph_performance.cjs` 四個檔案通過；`PYTHONPATH=.:tests python -m unittest test_startup test_server` 40 項通過。真實 GPU 行為仍以實際瀏覽器結果為準；受控 renderer 的成功路徑不能當成使用者瀏覽器已恢復 3D 的證據。

## 正式部署與實際頁面驗證

已部署至 8765，單一 healthy image `25869bcceedc883a005a4205d4c575125c512a317caa3d471cff410e92e5df98`，沿用原有資料掛載；首頁、`app.js`、`i18n.js` 與提交內容逐位元一致。部署前後無背景工作，也未啟動模型。

使用者既有內建瀏覽器重新載入後，自動還原 8,986 筆新聞；3D 分頁保持選取，timeline 圖表及控制項都隱藏。實際點擊「Retry 3D」後仍維持上述狀態，重試按鈕可用。該瀏覽器仍回報 `THREE.WebGLRenderer: Error creating WebGL context.`，本次不宣稱 GPU 或 3D 畫布已恢復。修正後截圖擷取兩次失敗，因此此項證據為實際頁面 DOM 與操作結果，沒有交付不存在的截圖。原瀏覽器旅程及 Chat 腳本只同步斷言並通過語法檢查，本輪未執行其完整套件或真實模型。

部署及瀏覽器操作前後，14 份新聞／Wiki SQLite DB 的 schema、逐表筆數與內容指紋完全相同；8 份來源 PDF 的大小與雜湊也一致。詳細本機紀錄在 `/tmp/stocknexus-news-recovery-20261209/`，未將私人 DB 或新聞內容加入 Git。
