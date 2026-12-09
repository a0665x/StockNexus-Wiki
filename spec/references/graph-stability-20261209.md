# 內建瀏覽器 WebGL 與 Project 開啟中斷（2026-12-09）

使用者確認症狀發生於 Codex 內建瀏覽器。此輪分開觀察瀏覽器能否建立 3D，以及應用程式是否因失敗而連帶中斷資料流程。

## 已確認的原因與界線

1. 正式 8765 的新頁面尚未載入新聞就出現 `GL_VENDOR = Disabled`、`GL_RENDERER = Disabled`、`BindToCurrentSequence failed`；News 與 Project 使用同一 3D 程式庫時均無法建立 WebGL context。這不是單純把 8,986 筆新聞畫太多造成的證據。主機 RTX 2080 Ti 可正常查詢，使用 508 / 11,264 MiB，但主機 GPU 正常不代表內建瀏覽器可使用它。內建瀏覽器禁止存取 `chrome://gpu`，因此尚未確認底層是啟動設定、GPU process、政策或其他原因；未繞過限制、改安全設定或強制軟體渲染。
2. Project 的 `choose()` 在取得 status 前先呼叫 `draw()` 清除舊圖；`draw()` 即使沒有節點也建構 renderer，且例外未隔離。結果選擇既有專案即 rejected，未讀取該專案資料，畫面停在新增專案的提示、0 / 0 節點與原始 WebGL 錯誤。實際 console stack 指向 `draw → choose → onchange`。啟動或一般更新也可能再次嘗試建立失敗的 renderer。
3. 目前沒有證據證明正式圖資料損壞、模型未工作、顯示卡記憶體耗盡，或已有長時間資源洩漏。此輪沒有以這些假設重建圖或改新聞 DB。上一輪修正的「故障切成 Timeline」是另一個應用程式問題，不是 WebGL 恢復。

## 修正範圍

- Project 資料讀取、文件狀態、節點清單、原文／引用及 Agent 範圍與 renderer 成敗分開。故障不等同空資料，畫面獨立顯示雙語原因與「重試 3D」。
- 空的新專案不建立 renderer；隱藏頁面不建立或啟動動畫。故障後的輪詢、搜尋、換專案不自動重試 renderer；明確按重試才重新建立，不重跑模型。
- context lost 保留資料與選取、暫停動畫；context restored 只在 Project 可見時重畫。明確替換 renderer 先清理互動／光暈及舊 renderer，再釋放其 context，移除舊 canvas 後釋放避免誤判新的失敗。頁面離開釋放，從瀏覽器頁面快取返回可重建。
- Project 像 News 一樣將繪圖像素倍率限制在 1.5；這是負載上界，不宣稱能讓已停用 WebGL 的瀏覽器恢復。未以縮減資料或更改 edge 來掩蓋錯誤。

## BDD 與驗證

| Given | When | Then |
| --- | --- | --- |
| 已有含文件與節點的 Project，WebGL constructor 拋錯 | 開啟該 Project | 開啟完成、狀態與節點仍載入、顯示繪圖錯誤而非「尚無圖」 |
| renderer 已失敗 | 自動確認、切換視圖或更換 Project | 不重複建立 renderer；資料與專案隔離仍正確 |
| 3D 不可用但原文已載入 | 從節點清單選段落或整份文件樹 | 原文、引用與 Agent 討論範圍可用，無模型呼叫 |
| 已選文件樹 | 手動重試仍失敗或成功 | 選取與資料不變；成功才移除錯誤提示 |
| 正常 renderer | context lost / restored | 先暫停並保留範圍；隱藏 Project 不恢復動畫 |
| 受損 renderer 仍存在 | 手動重試 | 清理舊 renderer 與 canvas，只保留一個新 canvas |

`NODE_PATH=/tmp/stocknexus-project-checks/node_modules /tmp/stocknexus-project-checks/node_modules/node/bin/node tests/project_graph_failure_dom.cjs` 修正前明確失敗：`opening an existing Project must not depend on GPU initialization`，實際 rejected 為 `Error creating WebGL context.`。修正後通過。此測試執行真實 Project 程式與 DOM，API 及 renderer 是受控替身，不能視為真實 GPU 已修復。

另通過 Project selection、picker、Wiki mode、upload、progress、file summary 與 News failure／stream 共 10 個 Node／DOM 測試檔。既有選樹測試改為可見的 DOM 環境，以符合新的背景暫停規則。真實模型不在本次驗證範圍。

## 正式驗證與後續症狀

部署 image `5ae39e2346995fa14b2246c19603e881d2220cc8edbcbce77762224c44c68b71`，容器 healthy，首頁、Project HTML／JS 與 document shell 4 份資產與提交內容相同。另 3 項啟動測試通過。部署前後 14 份新聞／Wiki DB 的逐表內容及 schema、8 份來源 PDF 的雜湊皆相同，背景工作空，沒有新模型呼叫。

內建瀏覽器實際開啟 `stock_update_deck` 後恢復 8 份文件、1,772 節點與 3,621 關聯。從節點清單選文件根，Agent 範圍為 331 節點；按重試仍遇 WebGL 錯誤，但範圍及全部節點保留，Project 業務錯誤欄為空。觀察期間 renderer 故障紀錄維持 2 次（初次及手動重試），沒有由背景輪詢額外建立。截圖與只讀比對保留本機 `/tmp/stocknexus-graph-stability-20261209/`，不提交私人文件或既有 Chat 畫面。

使用者之後明確補充：另外開的 Chrome 中 Project／Wiki 能繪圖，只有 News 只見一點，滑鼠仍能命中新聞摘要，重設視角無效。後續以「重新整理正常，切換來源分組才消失」重現出舊座標覆蓋節點 ID 的缺陷，詳見 [News 來源分組修正](news-source-grouping-20261209.md)。上述內建瀏覽器的 Disabled 與 Project 修正不能當成它的原因或已通過驗收；Chrome 的最終實機確認另記錄。
