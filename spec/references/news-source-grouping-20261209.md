# News 來源分組後停止繪圖 — 2026-12-09

## 症狀與原因

使用者在 Chrome 重新整理後能看見全部節點，切換「來源分組」後只剩一點，再取消分組或重設視角也無法恢復，滑鼠仍會浮出新聞摘要。使用者提供的只讀結果為 `nodes:1200`、500ms 內 `frameDelta:0`、`contextLost:false`。這與內建瀏覽器無法建立 WebGL 的問題分開處理。

還原快照時，`restoreSnapshot()` 曾把含 `id` 的完整座標紀錄放進 `networkPositions`。`rememberNetwork()` 只更新目前顯示切片的座標，切片之外仍留有舊 ID。切換分組會改變節點 ID（文章 ID／來源前綴＋文章 ID）及同日排序，讓部分原本在顯示上限之外的節點重新進入圖中。`renderNetwork()` 從另一種分組方式取回座標時，曾將座標物件的舊 ID 一併覆蓋到新節點，但連線仍指向新 ID。

以專案固定版本的 force-graph CPU layout 重播可得到 `node not found: google::a`。其動畫迴圈在 layout tick 完成後才預約下一幀；例外會中止繪圖並留下舊 request ID。滑鼠命中仍可工作，因此「有摘要」不代表畫面持續重繪。這個重播不使用 WebGL，不能當作使用者 Chrome 的實機驗收。

## 修正契約

- 快照座標進入快取時，只保留有限數值的 `x/y/z`；不帶入節點 ID 或其他欄位。
- 套用座標時再次限制為 `x/y/z`，目前分組產生的節點 ID 不可被覆蓋。仍沿用合法座標，避免切換分組無故丟失布局。
- 「重設視角」在可見且可繪圖的 News 頁先暫停／恢復動畫，再調整相機，清掉可能停滯的動畫 request；不換資料或清除選取，不啟動隱藏頁動畫。
- 不更改新聞、來源、分類、edge 計算或任何 DB schema；不重新搜尋、呼叫模型或重建 DB。首頁更新 app 資產版本，重新整理即可載入。

## BDD 與自動驗證

| Given | When | Then |
| --- | --- | --- |
| 已還原的快照保存 120 節點座標，顯示上限 100 | 切換來源分組使原本未顯示節點進入切片 | 新節點保留正確來源前綴 ID，並沿用 XYZ |
| 有跨切片節點的連線 | 反覆開啟、取消來源分組 | 每條連線的兩端都存在，沒有重複節點 ID |
| 已保存快照 | 切換分組四次 | 原快照內容不變 |
| 已選新聞樹、動畫可能停滯 | 按重設視角 | 先重新啟動動畫再縮放，原節點陣列與選取保留 |

執行實際 app 還原與 checkbox handler 的 `tests/test_stream.cjs` 在修正前失敗於 `restored coordinates must never overwrite a node identity when source grouping changes`，修正後通過。`tests/test_graph_failure.cjs` 新增的重設視角案例也先失敗，再於修正後通過。

另通過 graph view、graph performance、presentation、time lens、Project selection，合計 7 個 Node／DOM 測試檔；3 項啟動測試通過。這些覆蓋資料與互動契約，未聲稱 GPU 或使用者 Chrome 已通過。

## 部署與實機驗收

已部署至 8765，單一容器 healthy，image `355d35fca4fccdc096db6fcaf35792830613f3bafd48c5a2af16bc57fa547d26`。首頁及實際 `/app.js` 與提交檔案逐位元相符，背景工作為空。部署前後 14 份新聞／Wiki DB 的逐表內容及 schema、8 份原始 PDF 指紋相同，沒有啟動模型或重建資料。

Chrome 分頁無法從工具接入，因此請使用者重新整理、開關來源分組兩三次，再嘗試旋轉及重設視角。使用者回覆：「正常，切換後節點仍在且可旋轉」。這是原始問題瀏覽器的人工驗收；未將 DOM／CPU 測試稱為 GPU 驗證。部署及資料比對證據位於本機 `/tmp/stocknexus-news-grouping-20261209/`，不提交私人資料。

## 後續：點擊未亮起星系樹（2026-12-10）

使用者回報圖已恢復，但點擊單點沒有星系樹高亮。唯讀查詢目前工作區顯示 `highlight_mode:category`、`graph_channel:""`、沒有 root，光暈啟用且亮度正常。這表示保存的是「分群渲染」但分類未選；依既有契約，此模式的點擊只開詳情，不取得 root，空分類也沒有高亮成員。此設定與「來源分組」是不同控制項，不能當作同一個開關。

以實際 app 的 `onNodeClick` callback 重播：分類空白時文章選取成功、root 為空且高亮為零；用「單一指定／分群渲染」開關切回單一指定並點擊同一節點後，該節點與連線另一端均進入 glow trace，Agent scope 為同一組 `roots_and_relations`。`tests/test_stream.cjs` 增加合併與來源分組兩種 ID 的此項回歸案例並通過。

本輪沒有修改產品的模式規則、部署新版本或寫入 DB。使用者已確認是切到分群渲染，切回單一指定後「已恢復高亮」；因此此操作問題已完成 Chrome 人工確認。自動測試只驗證選取／高亮目標與 Agent 範圍。

## News 3D 批次渲染與背景排版

`dist/app.js` 將新聞的顯示切片交給 `dist/news-batches.js`。支援 WebGL2 與自訂指標互動時，從 100 個節點起，等形狀的節點、連線分別以 InstancedMesh 繪製。每幀讀取目前的世界矩陣及 RGBA，沿用時間和價格縮放、來源顏色、光暈與樹選取。不同幾何、缺少批次依賴時沿用個別繪製。`dist/interaction.js` 以一次掃描決定最近的候選，保留吸附及前後景判斷。

`dist/news-layout.js` 在 HTTP(S) 且可使用 Worker 時，從 600 個顯示節點起將力導向排版交給同源 Worker。每次最多一個未完成步驟，只傳遞排版欄位，重綁連線時終止舊工作。小圖、Worker 無法啟動、超時或座標異常時使用主執行緒。這只改變畫面排版，搜尋、完整關聯、Agent 範圍及 Wiki 證據仍遵循[全局關聯契約](global-relations-evidence-20261210.md)。兩個本機依賴的重建指令在 `scripts/news-three-entry.mjs` 與 `scripts/news-force-entry.mjs`，使用者啟動服務時不需建置前端。

### BDD

以 `tests/browser_graph_performance.py` 的隔離瀏覽器驗證，幀率依硬體而異。

| Given | When | Then |
| --- | --- | --- |
| 10,000 篇與 39,990 條連線 | 從 100 切換至 2,400 再回 800 | 有節點與連線的標準切片每幀兩次繪製，每筆矩陣、顏色和透明度與原物件相符，能搜尋到切片外文章 |
| 正在背景排版 | 點選、拖曳與釋放 | 預覽及選取同一篇，樹高亮，節點拖曳時固定，釋放後恢復排版 |
| 來源重疊 | 重複切換分組並重設視角 | 新切片持續更新，沒有過期實例或無效座標 |
| 批次繪製已解除 | Worker 建立失敗 | 個別物件仍可繪製，3D 畫面保持可用 |
