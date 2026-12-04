# Wiki workers 修復與驗測 — 2026-12-04 / 12-05

[實作契約、根因與同步限制](../../spec/references/bugfix-20261204-wiki-worker-settings.md)。12 月 4 日開始診斷，跨午夜後部署驗證。所有排程測試使用暫存 DB 與 fixture model，沒有正式模型呼叫。

## 先紅後綠

[舊版實際提交](before.json)：UI 選 10，Continue 實際送 1 及 VIX true。修正後的 [六個操作等待／狀態紀錄](worker-settings.json) 及 `01.png`–`06.png` 依序顯示：

| Given | When（真實滑鼠／原生選單鍵盤） | Then |
| --- | --- | --- |
| 舊設定 1，legacy VIX=true | 選 10、關閉、重開設定 | 保留 10，沒有新增工作，無 VIX 控制項 |
| 可見 draft=10 | 關閉並按繼續整理 | plan 與 SQLite job 都是 10，VIX=false，只排一次 |
| 工作已排隊 | 改 3 並套用設定 | 舊 job cancelled，新 job=3，保留已保存來源覆蓋 |
| queued job | 按停止維護 | 控制項恢復可用 |
| 選 5，HTTP 計畫暫時失敗 | 按繼續 | 顯示錯誤，保留 5，不建 job，可重試 |
| 上次失敗，伺服器恢復 | 再按繼續 | 只新增一個 5-worker job |

這次 fixture 等待約：Continue 0.51 秒、Apply 0.70 秒、Stop 0.16 秒、錯誤回復 0.13 秒、Retry 0.60 秒。含 CDP 操作到可觀察結果；非正式模型吞吐量或 SLA。第一個 checkpoint 約 3.38 秒，包含進頁及開關設定操作。

另有 [legacy 紅燈](legacy-before.txt)：clicked-root 舊 API 原本接受 workers=10 卻只能走 serial。新測試要求明確拒絕，且既有 queued job 和設定不受影響。

正式只讀流程額外發現 NVDA 完整圖有 12,101 篇，舊限制把它當成超過 10,000 的整理工作而拒絕。見 [正式紅燈](live-scope-before.json) 與 [隔離紅燈](large-universe-before.txt)。新增 10,001 篇 archive、其中日期內只有 1 篇的案例：允許設定 10，但只處理那一棵待辦樹；選全部日期超過 10,000 仍拒絕。完整背景圖現在上限 50,000 引用，付費工作範圍不擴大。增加後重跑 forest/workbench/responsiveness 31 cases 全過；加上 snapshot 修復的 45 cases，去重後總共 150 個 Python cases。

## 真正並行／引用的後端驗證

- 先用一個 worker 保存 1/11 棵獨立樹，再套用 10：十個替身模型呼叫在同一 barrier 同時到達；剩餘 10 篇各處理一次，先完成來源不重跑。
- 三個 worker 同時讀到空 context、提出完全相同命題：只保存一個 Claim，保留三筆來源的支持邊。
- 同一 job 的後續分段召回另一 worker 剛保存的觀點，引用本樹證據形成跨樹 SUPPORTS。新聞森林仍是原三棵樹。
- 這些測試證明共用 store、引用與去重；不證明已有結束後的完整語意同步。後者尚未實作。

另在正式啟動讀取發現 `/api/snapshots` 的 SQLite temp-disk full：原 catalog 排序整份 3D view JSON。現只投影來源 metadata 並走時間索引；內容與最新 50 筆順序保留。`test_snapshot_catalog` 紅燈先拒絕解碼 104,066-byte view，新版通過；與 storage/workflow/merge 合計 45 cases 通過。[紅燈](snapshot-before.txt)、[結果](python_snapshot.txt)。

## 回歸與命令

150 個相關 Python cases 通過（45 snapshot／storage／workflow／merge + 65 排程／設定／引用／快取 + 3 響應性 + 37 Wiki core／HTTP／root budget／混合文件）。3 個 Node 測試檔通過。既有 11 workers 瀏覽器檢查、7 readiness checkpoints、10 cache/navigation 檢查皆通過，新增六個實際操作紀錄如上。

既有 workers fixture 原本把 `POST range-counts` 當成模型寫入而誤報；已只將這個已知唯讀 endpoint 排除，仍檢查 plan/jobs/apply 等實際寫入未發生。臨時測試程式曾將 DOM element 回傳 Python 判真，空物件造成錯判；已改為明確 boolean，未放寬 UI 成功條件。Python 既有 ResourceWarning 不作為成功依據，exit code 和斷言皆須通過。

```sh
PYTHONPATH=/tmp/stocknexus-bdd-deps:tests:. python tests/browser_wiki_settings.py --report-dir /tmp/wiki-worker-settings
PYTHONPATH=/tmp/stocknexus-bdd-deps:tests:. python tests/browser_wiki_workers.py
PYTHONPATH=/tmp/stocknexus-bdd-deps:tests:. python tests/browser_wiki_readiness.py
PYTHONPATH=/tmp/stocknexus-bdd-deps:tests:. python tests/browser_wiki_cache.py
PYTHONPATH=tests:. python -m unittest test_wiki_parallel test_wiki_forest test_wiki_workbench test_l1_opinion_bdd test_wiki_revision_recovery test_wiki_view_sync test_wiki_fairness -q
PYTHONPATH=tests:. python -m unittest test_wiki test_wiki_http test_wiki_root_budget test_l1_documents_bdd test_wiki_responsiveness -q
PYTHONPATH=tests:. python -m unittest test_snapshot_catalog test_graph_storage test_source_workflow test_merge_data -q
node --test tests/wiki-cache.test.mjs tests/chat-wiki.test.mjs tests/chat-wiki-trace.test.mjs
node --check dist/wiki-view.js
python spec/scripts/verify_docs.py
git diff --check
```

`websocket-client`、Chromium 與 localhost socket 權限為瀏覽器測試前提。依 modern-web-guidance forms 的原則 “DON’T auto-submit a form when a user changes …” 保留明確 Start／Apply 動作；提交結果以 `role=status` 顯示。

## 部署

部署前 `/api/tasks` 為空，Arena 只有 awaiting_review／completed／partial，沒有執行中推論。實際資料 mount 已核對；44 個 primary News／Wiki／Project／document-job DB 已以 SQLite backup API 備份到暫存目錄並建立逐表邏輯摘要（不複製 live WAL 檔）。

執行 `./run.sh up --non-interactive --tailscale off`。部署後健康狀態、served hashes、44 DB 邏輯摘要保存均已核對，見 [deployment.json](deployment.json)；前次讀取優化與 Project/PDF 修正也包含在同一版本中。正式資料上的設定、整理、研究與評審不由驗測自動啟動。

## 正式資料仍待調校的範圍

新增完整背景上限不等於大型新關係圖會立即算完。使用正式 NVDA **最新 12,101 筆引用**（不是原使用者保存的完全同一組參考）與既有日期窗做只讀 range-counts，首次獨立測量超過 90 秒，[紀錄](live-range-api.json)。這不會建立 job 或呼叫模型，不能據此宣稱正式端到端並行效能已驗收。下一步應量測冷 forest 的關係建立與快取重用，保留日期／引用精確性。

大型正式圖的完整載入也曾超過瀏覽器通用 wait 的 9.6 秒；它不是產品 SLA。最初正式只讀檢查已看見工作狀態先就緒及無 VIX；但後續大型新範圍壓測同時，完整圖等待與控制項再讀均出現逾時，見 [限制紀錄](live-controls-limited.txt)。這部分不宣稱正式端到端通過。完整圖與暖切頁效能仍按實際觀察記錄。模型／設定提交以隔離 HTTP+SQLite 的六個實際操作流程驗證，正式端不提交付費工作。

壓測結束後再用資料庫直接確認沒有 queued/running 的 Wiki、研究或文件模型工作，重啟同一映像清除尚未結束的只讀壓測請求。這不代替 cold-forest 性能修復。
