# Wiki 新鮮度與 PDF 批次恢復 — 2026-12-04

基線為 `llm_debate_arena` / `1e11af5` 及 Dot 未提交的 [交接計畫](../../spec/references/unified-wiki-source-plan.md)。本輪是計畫 A 與既有 PDF 預覽的修復；**不是整份統一 Wiki 功能已完成，也尚未部署。**

## 改動與根因

- Project 原本只檢查 L1 是否存在，沒有比對完成的文件圖世代。`Projects.require_current_l1` 現在與新 L2 排入佇列共用鎖；直接 API 與研究預覽都會拒絕過期 L1，以及正在更新的來源。取消建圖可繼續使用上次完整 L1，歷史 L2 仍可閱讀；重新建立 L1 後可再次開始新 L2。
- 前端區分「尚無完成文件圖」「文件圖可用、尚未建 L1」「L1 已過期」。關聯設定按 `cross_document`／數值化的 `candidate_limit` 比較，JSON 欄位順序不再造成假變動。
- PDF 解析原本遇到第一個錯誤就丟棄未發布的整批預覽。現在逐檔保存成功記錄與失敗 File；錯誤指名檔案，可單獨重試或改選修正版。先匯入好檔後，失敗檔仍留在 IndexedDB 草稿。全部失敗時禁止空白匯入與 AI。部分失敗不自動呼叫 AI；全部成功時仍保留原本明確「上傳並用 AI 整理」的行為。
- 修正恢復操作的窄版寬度、雙語錯誤區、舊狀態文字殘留，以及尚未有可用模型仍啟用 AI 按鈕的誤導。角色、Arena 場景與來源庫沒有改寫。

## 可重現驗證

```sh
PYTHONPATH=.:tests python3 -m unittest test_projects_http test_project_semantics test_projects -q
PYTHONPATH=.:tests python3 -m unittest test_document_pdf test_document_jobs test_document_import -q
NODE_PATH=/tmp/arena-browser-tools/node_modules node tests/projects_dom.cjs
PYTHONPATH=/tmp/stocknexus-bdd-deps:.:tests PROJECT_BDD_OUTPUT=/tmp/unified-wiki-project-final python3 tests/browser_projects.py
PYTHONPATH=/tmp/stocknexus-bdd-deps:.:tests DOCUMENT_BDD_OUTPUT=/tmp/unified-wiki-document-final python3 tests/browser_documents.py
python3 spec/scripts/verify_docs.py
git diff --check
```

Python 瀏覽器 helper 使用 `websocket-client`；本機隔離裝於 `/tmp/stocknexus-bdd-deps`。上述依賴路徑是此輪環境，換機請依既有測試環境配置，不是 production 依賴。

- 後端 **25 + 18 = 43 tests pass**；Project DOM 既有切換競態／草稿／語言檢查通過。
- Project 真實瀏覽器 **8 個檢查點通過**、29 筆等待紀錄：[JSON](project-report.json)。斷言後記錄預期式、等待毫秒與當下 Project／狀態／範圍／錯誤文字；不是單純固定 sleep。包含缺少文件圖、關聯設定變更／還原、明確 L1→L2、新圖後阻止 L2 但可讀歷史、工作中切頁與取消、420px 英文。
- PDF 真實瀏覽器驗證好壞混批、只重試壞檔、390px 英文＋Enter 重試、好檔先匯入仍保留壞檔、替換修正版：[等待及畫面狀態](document-report.json)。同時回歸原有 JSONL 去重／修訂、原引用讀取、PDF 合併／撤銷／草稿恢復／匯入。
- 所有服務／SQLite 為隔離資料；只有外部模型為 fixture。PDF 測試拒絕任何模型 POST。前後比較保存的 stock Wiki，未選資料庫沒有寫入。這不是實際模型品質、正式資料吞吐或 GPU FPS 驗收。
- 先觀察到失敗：過期 L1 的服務測試 `ValueError not raised`；好壞 PDF 混批的瀏覽器斷言 `a bad PDF keeps the good PDF preview open False`。修復後相同路徑通過。測試曾因背景分頁暫停 RAF、語言頁尚未載入完成而失敗；現明確帶回前景並等待真實初始化，不放寬產品斷言。
- Python 3.13 回歸仍有既有未關閉 SQLite 的 `ResourceWarning`；一次 Project 瀏覽器 teardown 有 workspace 回應的 `BrokenPipeError`，測項 exit 0。它們不等於已修復，也未混入效能改善宣稱。

## 畫面與等待時間邊界

[過期 L1 與仍可閱讀的歷史 L2](stale-l1.png) · [部分 PDF 失敗](partial-pdf.png) · [390px 英文恢復](pdf-mobile.png) · [420px Project](project-mobile.png)

時間來自同一主機的隔離 Chromium / software WebGL 一次操作；包括 DOM、HTTP、解析與等待斷言，不能當作 production SLA 或真實模型延遲。Project 的 29 次條件等待最長 5,217 ms，包含輪詢／背景工作；詳細值以 JSON 為準。程式版本以 [來源 SHA-256](source-hashes.json) 對照，基線 HEAD 不代表工作樹沒有修改。

## 尚待實作與驗收

單一 `/#wiki` 元件、舊 `#project-wiki` 入口相容、多新聞 DB／Project／集合來源挑選、個別文件排除、同頁裝置上傳／AGX 資料夾與進階設定收合仍在 [TODO](../../spec/TODO.md)。B01–B13 是統一功能的目標；既有介面的測試成功不能把它們全勾選。正式服務只做 `./run.sh status` 唯讀查核，沒有在這輪重啟或跑正式推論。
