# Wiki workers 設定與繼續整理

日期：2026-12-04（Asia/Taipei）。使用者選 10 workers 後繼續整理，仍看到舊的一個 worker；另要求移除 VIX 比對，並詢問跨 worker 關聯。

## 症狀、根因與證據

隔離 Chromium 實際滑鼠開設定、鍵盤選 10、關閉、按繼續；舊版送出的 `POST /api/wiki/plan` 是 `workers: 1, include_vix: true`。[紅燈紀錄](../../design/wiki-worker-settings-20261204/before.json)。不是看到一個忙碌 worker 就推定執行緒故障。

依序核對的假設：

1. **舊設定覆蓋新草稿（已證實）**：`dist/wiki-view.js` 的 `requestBody(settings=appliedSettings||draftSettings())` 優先用已套用設定。Continue 沒有指定 draft，所以使用者看到的 10 不等於送出的 1。原 browser test 只檢查選項／Apply 是否出現，沒有檢查實際提交值。
2. **舊工作保留固定 payload（正常契約）**：`store.enqueue` 凍結 workers；`parallel.process` 按該值建立 lane。同一工作不在推論途中改證據或併發數。Apply 先驗證、取消舊工作、保留已保存分段，再以新設定排剩餘工作。
3. **樹不足或橋接限流（真實上限）**：10 是不同樹的並行上限；同樹分段依序。橋接容量不足必須報錯，不能假裝已啟用 10。
4. **舊版 clicked-root API（另行重現）**：只有 `graph_selection`、沒有完整 coverage 的舊入口會接受 10，卻走 serial dispatcher。[失敗測試](../../design/wiki-worker-settings-20261204/legacy-before.txt)。現在 plan 明確要求先載入完整同股新聞圖，驗證失敗不取消原工作。

5. **正式 NVDA 的額外阻擋（只讀驗證發現）**：完整圖譜已有 12,101 篇，舊 `universe_rows` 把完整背景圖和本次日期內工作都限 10,000，導致 range-counts 回 400，worker 正確也不能接續。[正式錯誤](../../design/wiki-worker-settings-20261204/live-scope-before.json) 與 [10,001 篇隔離紅燈](../../design/wiki-worker-settings-20261204/large-universe-before.txt)。完整 archive 現在最多 50,000 引用，本次日期內目標仍最多 10,000；超量目標在組圖前即拒絕，不擴大本次付費整理範圍。50,000 是請求界線，不是已驗證的性能承諾。

6. **部署後讀取目錄耗盡暫存空間（正式 traceback）**：`Store.list_snapshots` 把完整 `view_json` 隨 created_at 排序；大型 3D 快照讓容器 32 MiB `/tmp` 出現 `sqlite3.OperationalError: database or disk is full`。現在 catalog 只取 `json_extract(view_json,'$.sources')`，時間索引避免 blob 排序，原快照內容不變。新增測試要求最新 50 筆排序不變、來源正確、無 full-view Python 解碼及 TEMP B-TREE；snapshot/storage/workflow/merge 共 45 tests 通過。[紅燈](../../design/wiki-worker-settings-20261204/snapshot-before.txt)。

## 修正與操作契約

- Continue、preview 的 request 使用目前可見 draft；`appliedSettings` 僅用來比較已保存基準。Start／Apply 在提交當下複製設定，回覆成功才記為該次已提交值；Apply 過期回覆不能覆寫別股設定。錯誤保留草稿並恢復按鈕。
- 選擇 10 或關閉設定不啟動模型。閒置時可按「套用設定」保存，或關閉後按「開始／繼續整理」直接使用新設定；活動工作仍須明確 Apply 才重排。Apply 按鈕與提示同步支援中英文。
- 移除 VIX 控制項，新 UI 的 plan／apply／range-counts 固定 `include_vix:false`，舊 config 即使 true 也不會恢復該選項。歷史引用、已凍結工作及相容 API 未刪除；此變更不清除 VIX 新聞資料，也不改寫歷史推論。
- 新設定下已完成的來源不重算。10 個 lane 不等於任何資料集都會加速十倍；剩餘樹數、單樹大小、SQLite 發布時間與模型限流都會影響實際並行。

## 跨 worker 關聯：已實作與尚未實作

所有 worker 共用同股票／同工作區 Wiki store。`prepare_segment → context` 在每次分段取最多 12 個相關候選，可召回其他樹已發布的觀點；外樹原文不因此自動變成本樹可引用證據。模型提出的 SUPPORTS／RELATED_TO／EXTENDS／UPDATES 等關係仍需合法端點及引用。

`publish` 在同一 SQLite 交易做引用驗證、相同命題去重、修訂 CAS 與 checkpoint。不同 worker 同時產生相同命題會共用節點，保留各自來源的支持邊；已有分段也能引用別樹觀點，形成跨樹的 **L1 知識圖**，不改動原 News Graph 的啟發式分組。

**沒有全體 worker 完成後的完整語意同步輪次。** 第一波同時呼叫的 context 看不到彼此尚未發布的內容；措辭不同但語意相近的結論不保證被去重或連結。共享 DB／exact-proposition consolidation 不能宣稱完成語意複核。

後續若新增收尾複核：以本次新增版本的增量候選對為範圍，跨 root 檢索，相同 pair＋snapshot 去重；保留雙方引用與關係型別，衝突用版本 CAS；單獨顯示進度、用量、取消／重試，不阻塞已完成成果閱讀。需要獨立可見的模型工作及 BDD，不在本修復中暗中增加付費呼叫。追蹤於 [TODO](../TODO.md)。

## 驗測與後續定位

[驗測報告與命令](../../design/wiki-worker-settings-20261204/README.md) 包含實際 UI 操作等待時間、畫面、HTTP 設定與 SQLite 工作結果。10-worker 測試用 threading barrier 確認十個模型替身同時進入；先完成的一棵樹沒有重跑。另測並行去重、引用跨樹、legacy 拒絕前保留原工作。

CodeGraph 先查 `dist/wiki-view.js` 的 `draftSettings/requestBody`，再查 `news_atlas/wiki/compiler.py` 的 `plan/start/apply`、`parallel.py` 與 `store.py`。索引入口見 [QUERIES](../codegraph/QUERIES.md)。不要只測 dropdown value 或只比較 DOM 數字；要連到實際 job payload、同時執行數與發布覆蓋。

本次遵循 modern-web-guidance forms：選單變更不自動提交工作、按明確按鈕才提交、結果由 role=status 告知；使用既有診斷與回歸流程記錄紅綠證據。正式模型吞吐量／語意品質不由 fixture 結果推論。部署與資料保存證據見報告。
