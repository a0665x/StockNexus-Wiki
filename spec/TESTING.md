# 2026-12-09 自適應背景確認

[B01–B07](references/adaptive-background-checks.md) 使用實際 Wiki／cache／標頭事件處理器及可控時鐘，先重現無模型工作卻顯示 checking，再驗證閒置／隱藏／返回、已知工作、退避與請求合併。就緒瀏覽器測試允許 15 秒閒置確認，但保留未知狀態不得啟動、慢圖可先操作與舊回覆不得覆蓋新工作的斷言。

```bash
node --test tests/adaptive_poll.cjs tests/wiki_polling_dom.cjs tests/wiki-cache.test.mjs tests/research_workbench_dom.cjs
PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=tests:. python3 tests/browser_wiki_readiness.py --report-dir /tmp/adaptive-checks/readiness
PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=tests:. PROJECT_BDD_OUTPUT=/tmp/adaptive-checks/projects python3 tests/browser_projects.py
PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=tests:. python3 tests/browser_research_chat_bdd.py
# Read-only on deployed 8765; choose an idle NASDAQ:NVDA Wiki, prohibit model submission.
node tests/browser_adaptive_poll.cjs
```

完整結果與部署證據見 [驗證記錄](../design/adaptive-background-checks-20261209/README.md)。

# 2026-12-08 專案下拉入口回歸

[U01–U03 契約](references/project-workflow-20261207.md)。`projects_dom.cjs` 驗證新增／已有選取、草稿、語系與舊專案請求晚回；`project_picker_dom.cjs` 額外驗證模型清單晚回不能恢復被放棄的專案。原 Project／upload／Wiki／進度與圖選取共 7 個 Node／DOM 檔通過。隔離 Chromium 通過 13 個 Project 流程及 11 個原生上傳檢查點；模型為 fixture，正式資料不參與建立／上傳。

```bash
node --test tests/project_picker_dom.cjs tests/projects_dom.cjs tests/project_uploads_dom.cjs tests/project_wiki_mode_dom.cjs tests/project_file_summary_dom.cjs tests/project_progress_dom.cjs tests/project_selection_dom.cjs
PROJECT_BDD_OUTPUT=/tmp/project-picker/isolated PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=tests:. python3 tests/browser_projects.py
UPLOAD_BDD_OUTPUT=/tmp/project-picker/uploads PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=tests:. python3 tests/browser_project_uploads.py
# Playwright + Chrome; block all Project POSTs, check 754px and desktop widths.
PROJECT_BDD_OUTPUT=/tmp/project-picker node tests/browser_project_picker.cjs --preview
# Omit --preview after deployment to verify served assets.
```

瀏覽器檢查包含原生鍵盤 Home 選新增、已有專案直接開啟、文件／Wiki 模式切換、清單重讀、語系及 reload。測試 instrumentation 改在空圖初始化前注入；上傳測試明確展開「其他裝置」入口及逐檔明細，避免沿用歷史 UI。正式模型未額外執行；部署狀態見 CURRENT_STATE。

# 2026-12-07 文件狀態總覽 bar 回歸

[V01–V04 契約](references/project-workflow-20261207.md)。`project_file_summary_dom.cjs` 使用實際事件處理與可控時鐘驗證 499/500ms 邊界、提前離開、可停留提示、鍵盤／點選／Escape、輪詢更新、檔案替換／移除、專案切換及三種狀態。`test_project_semantics` 新增同名文件修改後仍保留舊發布 hash，不能誤標新內容已完成。

```bash
node --test tests/project_file_summary_dom.cjs tests/project_progress_dom.cjs tests/project_uploads_dom.cjs tests/projects_dom.cjs tests/project_selection_dom.cjs tests/project_wiki_mode_dom.cjs
PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=tests:. python3 -m unittest test_project_semantics test_projects test_projects_http -q
PROJECT_BDD_OUTPUT=/tmp/project-summary PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=tests:. python3 tests/browser_projects.py
# Requires Playwright + Chrome; uses running local service without model submission.
PROJECT_BDD_OUTPUT=/tmp/project-summary node tests/browser_project_file_summary.cjs --preview
# After deployment: omit --preview to verify served assets.
```

31 Python、6 Node／DOM 檔與 13 隔離瀏覽器檢查點通過；3 項 HTTP 測試最初因本機 socket 權限失敗，以允許本機連線的執行方式重跑後通過。正式頁面的 8 項瀏覽器檢查包含 computed typography、真實 pointer 停留、可讀提示、展開明細、三種紋理及 reduced motion；混合狀態在隔離回應 fixture 中驗證，不寫正式 DB、不啟動模型。最新部署結果見 CURRENT_STATE。

# 2026-12-07 Project 共用工作池與多層探索回歸

[Q01–Q03／X01–X03 契約](references/project-workflow-20261207.md)。`test_project_work_queue` 以真實 Project／檔案／SQLite 和工作執行緒驗證：單檔用滿 5 槽、1–10 邊界、亂序進度、失敗快取續作、文件／關聯共用總上限與取消晚回。模型呼叫為 fixture，不以此宣稱真實模型線性加速。

`project_exploration.cjs` 核對圖探索的層數、分支、類型、跨文件、循環和上限；DOM 與瀏覽器核對 Agent 相同範圍、每 Project 光暈偏好、0 層與整份文件樹、工作池選單與生長動畫。`chat-project.test.mjs` 透過真實 Chat HTTP 工具讀取確認選到的跨文件節點可讀、未選節點不混入。

```bash
PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=tests:. python3 -m unittest test_project_work_queue test_project_workflow test_project_semantics test_projects test_project_folders test_projects_http test_l1_documents_bdd test_research test_wiki_classifier test_wiki_classification_batches test_research_workspaces test_api -q
node --test tests/project-semantic.test.mjs tests/chat-project.test.mjs tests/chat-wiki.test.mjs
node --test tests/project_selection_dom.cjs tests/project_progress_dom.cjs tests/projects_dom.cjs tests/project_uploads_dom.cjs tests/project_wiki_mode_dom.cjs tests/research_workbench_dom.cjs tests/chat_citations_dom.cjs tests/project_exploration.cjs tests/test_glow.cjs tests/test_glow_sync.cjs tests/test_interaction.cjs
PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=tests:. PROJECT_BDD_OUTPUT=/tmp/stocknexus-project-queue python3 tests/browser_projects.py
python3 spec/scripts/verify_docs.py
git diff --check
```

已通過 114 Python、23 Chat／語意 tests、11 Node／DOM 檔與 13 Chromium 檢查點。正式資料只做顯示／選取驗證，不啟動更新／研究／新 Chat turn；部署與資料保存證據見 CURRENT_STATE。受限環境中的 HTTP 測試需本機連線權限；最初四項 socket 權限失敗另留紀錄，重新以正確權限執行後通過。

# 2026-12-07 Project 選樹與 PDF 進度回歸（前輪）

本輪 UI 修正：8 個 Node／DOM 測試檔、12 個隔離 HTTP／SQLite／Chromium 檢查點通過。新增可見光暈像素、真實滑鼠命中、圖面尺寸、處理中樹形動畫與減少動態驗證；DOM 覆蓋分層選取、整份文件按鈕、等待／停止／完成進度及無隱式模型呼叫。正式 986 節點圖另外做 11 項操作核對；預覽與部署後驗證分別紀錄，這輪不重跑真實模型。[本輪證據與邊界](../design/project-focus-20261207/README.md)。

```bash
node --test tests/project_selection_dom.cjs tests/project_progress_dom.cjs tests/projects_dom.cjs tests/project_uploads_dom.cjs tests/project_wiki_mode_dom.cjs tests/research_workbench_dom.cjs tests/chat_citations_dom.cjs tests/test_interaction.cjs
PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=tests:. PROJECT_BDD_OUTPUT=/tmp/stocknexus-project-focus python3 tests/browser_projects.py
python3 spec/scripts/verify_docs.py
git diff --check
```

Node 需可用的 `jsdom`；獨立安裝時以 `NODE_PATH` 指向該 `node_modules`，不要依賴歷史 `/tmp`。本輪沒有修改後端，不將先前 108 Python 結果當成此次重跑。

# 2026-12-07 Project 工作流程回歸（前輪）

[BDD 對照與驗測邊界](references/project-workflow-validation-20261207.md)。模型僅在外部邊界使用 fixture；HTTP、SQLite、檔案、工作執行緒與 Chromium 操作為真實執行。需 Node + jsdom、Python 測試依賴與本機 Chrome。若 jsdom 安裝於隔離目錄，將 `NODE_PATH` 指向其 `node_modules`；不要依賴另一台電腦的 `/tmp` 路徑。

最新版回歸結果：108 Python、23 Node、8 組 DOM、10 Chromium 檢查點通過，另通過既有 Chat 錯誤與研究 Chat 瀏覽器流程。授權後的 8765 部署與 7 PDF 真實模型驗收另見[正式驗收報告](../design/project-live-20261207/README.md)及[無原文摘要](../design/project-live-20261207/verification-summary.json)；包含全量引文／頁碼、真實 tree Chat 與既有 DB 內容保存核對，不以以下 fixture 測試取代。

```bash
PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=tests:. python3 -m unittest test_project_workflow test_project_semantics test_projects test_project_folders test_projects_http test_l1_documents_bdd test_research test_wiki_classifier test_wiki_classification_batches test_research_workspaces test_api -q
node --test tests/project-semantic.test.mjs tests/chat-project.test.mjs tests/chat-wiki.test.mjs
node --test tests/chat_citations_dom.cjs tests/project_selection_dom.cjs tests/projects_dom.cjs tests/project_uploads_dom.cjs tests/project_wiki_mode_dom.cjs tests/document_scope_dom.cjs tests/research_workbench_dom.cjs tests/arena_ui.cjs
PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=tests:. PROJECT_BDD_OUTPUT=/tmp/stocknexus-project-20261207 python3 tests/browser_projects.py
python3 spec/scripts/verify_docs.py
git diff --check
```

瀏覽器與 HTTP 測試需要本機 socket；受限環境應以核准的隔離測試權限執行。`browser_projects.py` 不呼叫真實模型，不修改正式 DB；不要用需要實際模型的 `browser_project_live.cjs` 代替一般回歸。

---

新電腦先依 [跨電腦交接](references/handoff-20261206.md#驗證與測試環境) 安裝 fixture 測試依賴；下方 `/tmp` 是歷史測試位置，不會隨 Git 搬移。真實文件詳細報告保留本機，Git 收錄 [無原文摘要](../design/project-live-20261205/verification-summary.json)。

## 2026-12-06 真實 PDF / Codex 與 Project 回歸

真實驗收使用使用者明確提供的七份 PDF、正式 localhost 服務、隔離 SEC 資料服務與已登入 host Codex，沒有 mock 推論。fixture 回歸另列，不能替代模型與工具連通證據。[紀錄與限制](../design/project-live-20261205/README.md)。

```sh
node --test tests/project-semantic.test.mjs tests/chat-wiki.test.mjs
NODE_PATH=/tmp/stocknexus-ui-checks/node_modules node --test tests/projects_dom.cjs tests/project_selection_dom.cjs tests/project_uploads_dom.cjs
PYTHONDONTWRITEBYTECODE=1 PYTHONWARNINGS=ignore::ResourceWarning PYTHONPATH=tests:. python3 -m unittest test_project_semantics test_projects test_projects_http -q
PYTHONDONTWRITEBYTECODE=1 PYTHONWARNINGS=ignore::ResourceWarning PYTHONPATH=tests:. python3 -m unittest test_project_semantics test_research -q
PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=tests:. python3 -m unittest test_chat_launcher test_docker_launcher -q
# Explicit opt-in: real model usage; requires the authorized seven-PDF dataset.
# export LIVE_PROJECT_FILES=/absolute/path/to/the/authorized/files
# export CHROME_BIN=/path/to/chrome
ATLAS_LIVE_ACCEPTANCE=1 PYTHONPATH=.:tests python3 tests/run_project_live_sample.py
# Only on an authorized existing Project, with its saved state.json:
ATLAS_LIVE_ACCEPTANCE=1 LIVE_PROJECT_OUTPUT=/tmp/stocknexus-project-chat-live-20261205 NODE_PATH=/tmp/stocknexus-ui-checks/node_modules node tests/browser_project_live.cjs layout
```

`browser_project_live.cjs` 的 prepare/manage/resume/wiki/research/chat-draft 會改測試專案或使用真實模型；不要當一般無副作用測試重跑。`LIVE_PROJECT_SOURCE=1` 僅提供三份精確匹配的 checkout UI 資產，API 仍為真實服務，報告須含三份雜湊；正式部署另核對 served bytes。包含一次真實空 L1 與引用失敗的原始紀錄，修正後再驗證，不能刪除失敗紀錄冒充全程通過。

# 資料夾優先建立與個人文件設定 — December 5, 2026（第四輪）

[證據與畫面](../design/project-create-fix-20261205/README.md)。6 個 upload DOM scenarios、既有 Project／selection suites（合計 3 個 Node 檔案）及 11 個 upload Chromium checkpoints 通過。新增情境從空白名稱開始選資料夾，斷言名稱帶入、可建立、LLM 設定在左、離線上傳成功、沒有新聞期間設定，以及真實資料夾拖放保留子目錄。多批次 readEntries、使用者名稱保持、worker 選取保留與模型重讀另由 DOM 驗證。外部模型離線，不以這些結果宣稱正式推論可用。

```sh
NODE_PATH=/tmp/stocknexus-ui-checks/node_modules node --test tests/project_uploads_dom.cjs tests/projects_dom.cjs tests/project_selection_dom.cjs
PYTHONDONTWRITEBYTECODE=1 PYTHONWARNINGS=ignore::ResourceWarning PYTHONPATH=/tmp/stocknexus-bdd-deps:.:tests python3 tests/browser_project_uploads.py
PYTHONDONTWRITEBYTECODE=1 PYTHONWARNINGS=ignore::ResourceWarning PYTHONPATH=/tmp/stocknexus-bdd-deps:.:tests PROJECT_BDD_OUTPUT=/tmp/stocknexus-wiki-inputs-project python3 tests/browser_projects.py
```

原生 picker 使用 Chromium/CDP 接收測試資料夾，未目視 OS 對話框。測試使用隔離資料庫與測試原件，未改使用者文件。既有 Project/Wiki 回歸另有 9 個 checkpoints 通過，涵蓋圖譜對話、L1/L2、取消續作及恢復／響應式版面；報告已收錄於本輪證據目錄。正式部署結果以 CURRENT_STATE 最新段落為準。

# Project 互動與資訊辯論場精簡 — December 5, 2026（第三輪）

[驗證與畫面](../design/workbench-interactions-20261205/README.md)。Node 8 個測試檔與 Arena workbench／camera、revision、atelier 通過；Project 9 個 HTTP／SQLite／Chromium checkpoints 驗證文件星系的實際滑鼠點擊、Chat 選取內容、輸入框可見位置與 420px 排版。外部模型採 fixture，正式推論未執行。

```sh
NODE_PATH=/tmp/stocknexus-ui-checks/node_modules node --test tests/arena_ui.cjs tests/arena_controls.cjs tests/arena_motion.test.cjs tests/project_selection_dom.cjs tests/projects_dom.cjs tests/project_uploads_dom.cjs tests/document_scope_dom.cjs tests/research_workbench_dom.cjs
PYTHONDONTWRITEBYTECODE=1 PYTHONWARNINGS=ignore::ResourceWarning PYTHONPATH=/tmp/stocknexus-bdd-deps:.:tests PROJECT_BDD_OUTPUT=/tmp/stocknexus-wiki-inputs-project python3 tests/browser_projects.py
NODE_PATH=/tmp/stocknexus-ui-checks/node_modules CHROME_BIN=/usr/bin/google-chrome PYTHONDONTWRITEBYTECODE=1 node tests/arena_workbench.cjs
NODE_PATH=/tmp/stocknexus-ui-checks/node_modules CHROME_BIN=/usr/bin/google-chrome PYTHONDONTWRITEBYTECODE=1 ARENA_REVISION_ONLY=1 node tests/arena_browser.cjs
NODE_PATH=/tmp/stocknexus-ui-checks/node_modules CHROME_BIN=/usr/bin/google-chrome PYTHONDONTWRITEBYTECODE=1 ARENA_ATELIER_ONLY=1 node tests/arena_browser.cjs
```

# 原生 Project 上傳 — December 5, 2026（第二輪）

15 個 Project／HTTP 後端 tests、4 個新增上傳 DOM scenarios、既有 Project DOM suite、7 個上傳 Chromium checkpoints 及 8 個主機資料夾／L1／L2 回歸 checkpoints 通過。[證據、畫面、限制](../design/project-uploads-20261205/README.md)。新上傳 browser journey 的模型服務刻意不可用；檔案 API、SQLite、原生選檔事件、拖放與 420px 版面均是真實執行。OS 選檔視窗由 CDP 攔截，檔案透過 DOM.setFileInputFiles 回傳，不能將此描述成已目視桌面原生對話框。

```sh
NODE_PATH=/tmp/stocknexus-ui-checks/node_modules node tests/project_uploads_dom.cjs
NODE_PATH=/tmp/stocknexus-ui-checks/node_modules node tests/projects_dom.cjs
PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=tests:. python3 -m unittest test_projects_http test_projects -q
PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=/tmp/stocknexus-bdd-deps:.:tests python3 tests/browser_project_uploads.py
PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=/tmp/stocknexus-bdd-deps:.:tests PROJECT_BDD_OUTPUT=/tmp/stocknexus-wiki-inputs-project python3 tests/browser_projects.py
```

上傳前取消、未支援／空檔、不重傳成功檔、跨專案晚回應、模型離線時恢復專案、原始引用保留均有斷言。暫存未傳 File 不能跨重新整理恢復；已存內容可恢復。上傳不代表解析或語意內容已驗收。

# Wiki 選股與文件 L1 授權 — December 5, 2026

[行為契約與狀態持有者](references/unified-wiki-source-plan.md) · [本輪證據與限制](../design/wiki-inputs-20261205/README.md)。58 個後端 tests、9 組 DOM、10 個 cache/News entry checkpoints、9 個 identity checks、8 個 Project checkpoints、5 個文件／混合 checkpoints 及完整 research 瀏覽器回歸通過。僅外部模型使用 fixture；HTTP、SQLite、Chromium 與點選／鍵盤是真實執行。正式模型品質不在這些結果內。

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=tests:. python3 -m unittest test_project_semantics test_projects test_research_workspaces test_l1_documents_bdd test_document_pdf test_document_import test_projects_http test_api -q
NODE_PATH=/tmp/stocknexus-ui-checks/node_modules node tests/document_scope_dom.cjs
NODE_PATH=/tmp/stocknexus-ui-checks/node_modules node tests/research_workbench_dom.cjs
NODE_PATH=/tmp/stocknexus-ui-checks/node_modules node tests/projects_dom.cjs
PYTHONPATH=/tmp/stocknexus-bdd-deps:.:tests python3 tests/browser_wiki_cache.py
PYTHONPATH=/tmp/stocknexus-bdd-deps:.:tests python3 tests/browser_wiki_identity.py
PYTHONPATH=/tmp/stocknexus-bdd-deps:.:tests python3 tests/browser_research.py
PYTHONPATH=/tmp/stocknexus-bdd-deps:.:tests PROJECT_BDD_OUTPUT=/tmp/stocknexus-wiki-inputs-project python3 tests/browser_projects.py
PYTHONPATH=/tmp/stocknexus-bdd-deps:.:tests DOCUMENT_BDD_OUTPUT=/tmp/stocknexus-wiki-inputs-collections python3 tests/browser_research_workbench.py
```

Dependencies: jsdom 26、websocket-client、Chromium、Poppler。本輪在 `/tmp` 安裝測試依賴；HTTP／瀏覽器須允許本機 sockets。30 個修改後 Python／JS 檔語法檢查、`git diff --check`、`python3 spec/scripts/verify_docs.py` 通過。已遷移其餘舊測試的 removed picker selector，但沒有宣稱整個歷史瀏覽器套件全數重跑。

# Wiki workers 設定驗收 — December 5, 2026

150 個 Python tests（45 snapshot／storage／workflow／merge + 65 排程／設定／引用／快取 + 3 響應性 + 37 core／HTTP／root budget／混合文件）、3 個 Node 測試檔通過。實際 Chromium 六個新流程記錄等待、畫面與提交 payload；既有 11 workers、7 readiness、10 cache/navigation 檢查通過。先以舊 JS 重現選 10 卻送 1，再驗證真實 1→10 排程 barrier、已完成覆蓋保留、跨樹引用、並行去重及 legacy API 明確拒絕。命令與限制見 [報告](../design/wiki-worker-settings-20261204/README.md)。正式 served hashes 與 44 DB 保存通過；初次只讀 UI 已確認控制項與 VIX 移除，但後續大圖壓測的完整圖／控制項讀取逾時，端到端性能未驗收。未啟動正式模型整理。

# Wiki read latency acceptance — December 4, 2026

115 related Python tests pass, plus `node --test tests/wiki-cache.test.mjs`, 10 existing navigation checks, and 7 new actual-click checkpoints with wait/DOM/request logs. Regression tests include job-only cache invalidation, same-row edits, rollback, old DB migration, forged-trigger rejection and merge deduplication. [Commands, timing, screenshots and sandbox/runtime boundaries](../design/wiki-read-latency-20261204/README.md). Production was not restarted and no paid model was called. Initial full graph payload remains unchanged.

# Wiki freshness / PDF recovery — December 4, 2026

- `PYTHONPATH=.:tests python3 -m unittest test_projects_http test_project_semantics test_projects -q`: **25 pass**, including direct HTTP stale-L1 rejection, rebuilt-L1 recovery and active-document-job cancellation.
- `PYTHONPATH=.:tests python3 -m unittest test_document_pdf test_document_jobs test_document_import -q`: **18 pass**. Expected failure fixtures log errors; tests use isolated data.
- `NODE_PATH=/tmp/arena-browser-tools/node_modules node tests/projects_dom.cjs`: **pass**, existing selection-race/radio-draft/language checks.
- `PYTHONPATH=/tmp/stocknexus-bdd-deps:.:tests PROJECT_BDD_OUTPUT=/tmp/unified-wiki-project-final python3 tests/browser_projects.py`: **8 checkpoints pass**; reports each wait's expectation, duration and visible state. No production inference.
- `PYTHONPATH=/tmp/stocknexus-bdd-deps:.:tests DOCUMENT_BDD_OUTPUT=/tmp/unified-wiki-document-final python3 tests/browser_documents.py`: **pass**, including five timed recovery steps, cross-tab language, 390px layout and keyboard focus after retry. Evidence, commands and limits: [correction report](../design/unified-wiki-fixes-20261204/README.md). The unified-interface 13-scenario plan remains partially pending; this report does not supersede that distinction.

# Project research pools — December 4, 2026

[Project BDD](references/project-research-pools.md#6-bdd-驗收與證據) maps 24 Given/When/Then cases into 12 service scenarios, 2 HTTP boundary scenarios, a DOM race test and four full browser journeys plus main-workbench integration. Existing document/stock regressions remain enabled. External model calls use deterministic fixtures; production PDFs are not mutated by tests.

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=tests:. python3 -m unittest -q test_projects test_projects_http test_document_import test_document_pdf test_document_jobs test_research_workspaces test_l1_documents_bdd test_research test_wiki test_workspace
PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=tests:. python3 -m unittest -q test_api test_context_api
NODE_PATH=/tmp/stocknexus-document-bdd/node_modules node tests/projects_dom.cjs
NODE_PATH=/tmp/stocknexus-document-bdd/node_modules node tests/research_workbench_dom.cjs
NODE_PATH=/tmp/stocknexus-document-bdd/node_modules node tests/document_scope_dom.cjs
PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=tests:. PROJECT_BDD_OUTPUT=/tmp/stocknexus-project-bdd/release python3 tests/browser_projects.py
PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=tests:. DOCUMENT_BDD_OUTPUT=/tmp/stocknexus-project-bdd/legacy-final python3 tests/browser_research_workbench.py
```

Backend: 122 distinct relevant tests (103 core regressions + 19 API/schema/context checks). DOM: 7 scenario groups. Chromium: 5 Project checkpoints and 5 legacy document checkpoints. Requires Poppler, Chromium, Python websocket-client and Node with jsdom; the DOM dependency was installed outside the repository. [Results, screenshots, deployment and limitations](../design/project-research-20261204/README.md). Documentation validation: `python3 spec/scripts/verify_docs.py`; formatting: `git diff --check`.

# Reusable visual methods — December 1, 2026

Documentation and portable examples only. `node spec/methods/examples/verify.mjs` passes **10 checks** covering renderer mutation isolation, required-node budgets, malformed endpoints, parallel edges, clip projection, latest-request publication, camera-relative direction, atlas padding, animation timing and frame-rate-independent turning. The examples have no renderer, navigation, server or model dependency; this result does not establish browser, GPU or aesthetic acceptance.

`python3 spec/scripts/verify_docs.py` passes for all local spec links; `git diff --check` passes. Both JSON examples parse, all three ESM files pass `node --check`, and copying only the two guide folders plus `examples/` into an isolated temporary directory still passes all 10 checks. Existing CodeGraph is current and resolves the new `graph-contract.mjs` symbols without changing index exclusions. [Method catalog](methods/README.md), [source/evidence appendix](methods/source-notes.md). Earlier application BDD results below remain historical; this documentation change does not require an application restart or another paid discussion.

# Measured user journeys — December 1, 2026

Use `NODE_PATH=/tmp/arena-browser-tools/node_modules node tests/arena_user_journeys.cjs`; set `BDD_SCENARIO`, `BDD_OUTPUT`, `BDD_SEED`, `BDD_TRACE` and optionally `BDD_STRICT_UX=1` as described in the [journey contract](references/arena-user-journeys.md). All final batches below exit **0**. The model adapter is synthetic at the external boundary; browser actions, HTTP, SQLite, Arena scheduling and SSE are real.

| Final batch / `BDD_SCENARIO` | Passing steps | Steps with timing warnings | Local report directory |
| --- | ---: | ---: | --- |
| `network,stocks,spatial` | 18 | 6 | `/tmp/arena-bdd-release-core` |
| `navigation,editor,windows` | 25 | 2 | `/tmp/arena-bdd-release-ui-final` |
| `hearing` | 8 | 2 | `/tmp/arena-bdd-release-hearing` |
| `recovery,explore` | 18 | 1 | `/tmp/arena-bdd-release-recovery-explore` |

**Nine scenarios / 69 steps pass; 11 steps need timing review.** `/tmp/arena-bdd-summary.html` links the complete local reports. [Committed summary with step timings and source hashes](../design/arena-user-journeys-20261201/summary.json), [three original failed-step observations](../design/arena-user-journeys-20261201/reproductions.json) and [scope/remaining gaps](../design/arena-user-journeys-20261201/README.md) make the result reproducible. Earlier interrupted combined invocations and the overly broad test guard that blocked read-only Wiki range counts are not counted as successful runs.

- `node --test tests/arena.test.mjs`: **19 pass**; `node --test tests/arena_ui.cjs tests/arena_controls.cjs tests/arena_camera.cjs`: **12 pass**; `node --test tests/arena_motion.test.cjs tests/arena_performance.test.cjs`: **2 runner files pass**; `node --test tests/journey_recorder.cjs`: **1 pass**. The two standalone motion/performance runners contain multiple assertions, not separately counted test cases. Logs: `/tmp/arena-bdd-engine.log`, `controls.log`, `motion.log`, `recorder-release.log` with the same `arena-bdd-` prefix.
- `PYTHONPATH=tests python3 -m unittest test_arena test_arena_stream test_wiki_view_sync -q`: **11 pass** (`/tmp/arena-bdd-python.log`). No production inference or data import.
- Invalid `BDD_SCENARIO` exits 1 with a failed report and zero started steps. Recorder regressions first failed on wrong child-attribute attribution, then passed with actual element values and disappearing-state diffs. Cleanup must complete before a runner report can become PASS.
- Chromium/SwiftShader numbers are controlled observations, not hardware FPS, field INP or real-provider latency. Screenshots and state collection are outside the timed interval. Compound gestures and actionability waits are broken out from outcome waiting; see the contract before interpreting an over-budget step as server latency.

Production command, with the same Node dependency path: `BDD_BASE_URL=http://127.0.0.1:8765 BDD_STOCK=NASDAQ:TSLA BDD_SCENARIO=navigation,explore BDD_OUTPUT=/tmp/arena-bdd-live node tests/arena_user_journeys.cjs`: **24 steps pass / exit 0 / complete cleanup**, with **3 timing warnings** (cold entry 22.1 s, first Wiki switch 3.1 s, first fresh-context Wiki/Arena exploration 10.3 s). Real data, native history navigation, repeated mode switching, camera/book and event-window exploration pass with zero prohibited requests. Workspace writes were intercepted. [Actual live step timings](../design/arena-user-journeys-20261201/live-summary.json); full report `/tmp/arena-bdd-live/report.html` is also linked from the local summary page.

Deployed `46aa99a` through `./run.sh up --non-interactive`; one healthy container, three exact served-byte matches, and five unchanged hearing hashes after both deployment and live BDD. No active work across 18 Wiki stores and no newly started model turn. [Deployment proof](../design/arena-user-journeys-20261201/deployment.json). Source delivery includes documentation/evidence commits after the deployed implementation.

# Arena viewport and hearing-controls acceptance — November 29, 2026

- With `NODE_PATH=/tmp/arena-browser-tools/node_modules`, `node --test tests/arena_motion.test.cjs tests/arena_performance.test.cjs tests/arena_ui.cjs tests/arena_controls.cjs tests/arena_camera.cjs tests/arena.test.mjs`: **50 pass**. Includes 125 occupied-room outer landings, full model selects, direct saved-agent editing, actual jury progress and stopped-awaiting 4/4 retention.
- `PYTHONPATH=tests python3 -m unittest test_arena test_arena_stream test_arena_cosmos test_wiki_view_sync test_workspace test_wiki_workbench`: **37 pass**, including the shared viewport version/null-camera persistence and public asset/module routes. Python reports existing unclosed test-connection ResourceWarnings; assertions pass.
- `node tests/arena_graph_restore.cjs` and `ARENA_DENSE_WIKI=1 node tests/arena_graph_restore.cjs`: **pass** on actual renderers. No hidden camera fits; settled News/Wiki bounds remain framed; same-stock camera, v3 saved camera through cold Arena entry, legacy camera recalibration and workspace HTTP persistence all checked. The dense case retains 70 ticks, expires its hidden cooldown, and requires initial plus settled fits; the old origin-bound fit failed this reproduction.
- `ARENA_ATELIER_ONLY=1 node tests/arena_browser.cjs`: **pass**, full physical drop/reserve/task/queue/consensus/graph/mobile/pause coverage on rebuilt assets; zero page errors or model requests.
- `ARENA_REVISION_ONLY=1 node tests/arena_browser.cjs`: **three groups pass**, planners at eight camera angles, nonmodal movable/resizable/reclamped activity window, direct saved-agent editing and translated window controls.
- `node tests/arena_workbench.cjs`: **seven groups pass**, real isolated SQLite stock/graph synchronization, bilingual controls, absent-Wiki handling, late responses, quick setup and per-seat model editing, mobile width and no inference writes.
- Run separately with `ARENA_RUN_ID=1c3a141b-6a97-41bf-8e15-e464388cd85c` and the same `NODE_PATH`: `node tests/arena_production_views.cjs`, `node tests/arena_production.cjs`, and `node tests/arena_production_drop.cjs`: **all pass** on image `1317f06e8f14`. Actual TSLA 800-node News/Wiki bounds, native full Codex/Ollama catalogs, saved-agent editing, four round summaries/progress, activity window, repeated mode switches, language/reload, and physical pro/con/judge reserve/readmission. Zero inference writes and unchanged archives. A chained production invocation received SIGTERM without a final assertion result; the standalone suites above completed successfully.
- `PYTHONPATH=tests python3 -m unittest test_workspace`: **6 pass** after the final viewport-v3 change. The original 37-case suite above and this targeted rerun cover the unchanged backend paths and final schema respectively.
- [Bounded review](../design/arena-cosmos-v4/controls/review.md): initial Standards 1 / Spec 2 findings (one overlaps), plus one Spec timing finding during the actual-data follow-up; all resolved. [Raw logs and actual screenshots](../design/arena-cosmos-v4/controls/README.md). Served frontend/backend bytes, unchanged hearing hashes and host-to-Docker Ollama catalogs were checked after production acceptance.

# Arena interaction recovery acceptance — November 29, 2026

- `NODE_PATH=/tmp/arena-browser-tools/node_modules node --test tests/arena.test.mjs tests/arena_ui.cjs tests/arena_motion.test.cjs tests/arena_performance.test.cjs`: **45 pass**. New cases reproduce idle quality recovery and desk-edge landings with routes back through both empty and occupied seats.
- `PYTHONPATH=.:tests python3 -m unittest test_server test_arena_cosmos -q`: **42 pass**. Server routes/assets unchanged; no model calls.
- With the same Node dependency path, `node tests/arena_browser.cjs`: **nine groups pass** after the final landing fix. Includes mid-task pickup/drop, job/queue retention, reserve return, partial admission, cited consensus, real graph fixtures, mobile and selected-form previews.
- `node tests/arena_drag_constraints.cjs`: **pass**, actual pointer capture and Three.js raycasting over furniture, with all other seats occupied. Asserts the held position reaches the target, release is safe and a real route back exists. It isolates spatial input from WebGL rendering cost.
- `node tests/arena_top_view.cjs`: **pass**, actual authored texture pixels at front/steep/overhead: 4,999/4,999/4,999 versus pre-fix 4,987/661/0. `node design/arena-cosmos-v4/probe-orientation.cjs`: **pass**, six actions change views, camera preserves world heading and front pixels occlude rear pixels. Characters remain directional slices, not solid models.
- `node tests/arena_reentry.cjs`: **pass**, including paused-sharpness restoration and an actual scene overhead capture. Actual workbench with isolated SQLite data, delayed GLB, three News/Arena switches, stable model/window identities, and a genuine GLB-failure fallback; no model writes.
- `ARENA_RUN_ID=1c3a141b-6a97-41bf-8e15-e464388cd85c` with the same Node dependency path: `node tests/arena_production.cjs` and `node tests/arena_production_drop.cjs` both **pass** on image `3bd03f0d16f0`. Real TSLA graphs/background data, two worker layouts, camera/board/language, eleven reused actors across three mode switches, zero fallback rows, paused scale=1, archive clone/reload, and physical pro/con/judge reserve/readmission with model/prompt retained. Zero page errors and inference requests.
- The new deployment is healthy with **36** exact served-byte matches and unchanged TSLA/NVDA archive hashes, checked again after both production suites. [Reproductions, boundaries and evidence](../design/arena-cosmos-v4/interaction/README.md). Earlier releases below retain their original dates/results.

# Arena latency acceptance — November 29, 2026

- `NODE_PATH=/tmp/arena-browser-tools/node_modules node --test tests/arena.test.mjs tests/arena_ui.cjs tests/arena_motion.test.cjs tests/arena_performance.test.cjs`: **43 pass**. Includes fixed-step/interpolated navigation, adaptive resolution, cache identity/cancellation, actual HTTP stream reconnect/final cancellation settlement and unchanged English DOM focus/open state.
- `PYTHONPATH=.:tests python3 -m unittest test_arena_stream test_server test_arena_cosmos -q`: **43 pass**. The new real Unix-bridge/HTTP test verifies the first event is flushed before the bridge completes; existing route/asset checks remain green.
- `NODE_PATH=/tmp/arena-browser-tools/node_modules node tests/arena_browser.cjs`: **nine groups pass**, actual Chromium/SwiftShader with isolated model/data fixtures. Includes both-side admission, physical reserve return, mid-task resumption, queued events, cited consensus, book graphs, Chinese board, mobile/pause and six-form preview.
- `NODE_PATH=/tmp/arena-browser-tools/node_modules ARENA_LATENCY_ONLY=1 node tests/arena_browser.cjs`: **three groups pass**. A 160-node first layout services UI tasks, selection survives and warm reopen adds no new job; unavailable-worker fallback also yields; streamed turns retain unchanged DOM and abandoned streams cannot overwrite a new draft. The fallback initially failed with zero timer pulses; after the ordinary-task handoff, the final worker/fallback run serviced **95/92** pulses. The browser uses a controlled EventSource fixture; real HTTP streaming is covered separately above.
- `NODE_PATH=/tmp/arena-browser-tools/node_modules node --test tests/arena_performance.test.cjs`: **six pass** after the final yielding-fallback change.
- `ARENA_RUN_ID=1c3a141b-6a97-41bf-8e15-e464388cd85c NODE_PATH=/tmp/arena-browser-tools/node_modules node tests/arena_production.cjs`: **pass** on deployed image `dfbaf8f8b20c`, including two real worker layouts, real background datasets, English/Chinese, camera/board/pause, eleven actors, archive clone and exact URL reload. The old camera check first failed on one intentional ambient frame; it now explicitly pauses motion before requiring zero additional frames and restores the prior pause state.
- With the same environment, `node tests/arena_production_drop.cjs`: **pass**, actual pro/con/judge physical pickup → reserve → native readmission, preserving model/prompt/effective appearance. Original archive bytes remain unchanged. Both production suites assert zero page errors and inference requests.
- Deployment: **36** exact served byte matches, identical TSLA/NVDA hashes, healthy container/restarted bridge and a real SSE snapshot equal to the completed archived run. `python3 spec/scripts/verify_docs.py` and `git diff --check` pass. [Behavior matrix, measurements, captures and limits](../design/arena-cosmos-v4/latency/README.md). Old results below are historical baselines.

# Glass galaxy implementation acceptance — November 29, 2026

- `NODE_PATH=/tmp/arena-browser-tools/node_modules node --test tests/arena.test.mjs tests/arena_ui.cjs tests/arena_motion.test.cjs`: **33 pass**. Includes partial-seat duty coverage, explicit later review, idempotency, failed-save rollback/retry, cancellation during admission, cross-stock and same-stock late-response preservation, strict cited consensus and navigation.
- `PYTHONPATH=.:tests python3 -m unittest test_arena_models test_arena_plush test_arena_woodland test_arena_cosmos test_server -q`: **50 pass**. Historical asset checks are labeled as such; current checks include furniture-only geometry, three risers, tall books, 1,344 RGBA action frames and exact HTTP asset bytes.
- `NODE_PATH=/tmp/arena-browser-tools/node_modules node tests/arena_browser.cjs`: **nine acceptance groups pass**, real Chromium/SwiftShader with isolated data/model fixtures. Physical pickup → reserve, equal-side admission, archive cloning, temporary displacement/cancel, mid-task resumption, more than six same-book late events, cited consensus once, book graphs, Chinese board, pause/offscreen/mobile controls, six-form animation preview, no model submissions or browser errors.
- `ARENA_ATELIER_ONLY=1 ARENA_GRAPH_ONLY=1` with the same browser command: graph layout is computed once per popup and reused on selection.
- `NODE_PATH=/tmp/arena-browser-tools/node_modules node design/arena-cosmos-v4/probe-orientation.cjs`: all six tested actions change visible view; camera does not change heading; the front character pixel correctly hides the rear character. Actual WebGL pixels, not metadata-only assertions.
- `NODE_PATH=/tmp/arena-browser-tools/node_modules node design/arena-cosmos-v4/replan/probe-render.cjs candidate`: **14 frames / 4 seconds**, 65,003 triangles, 43 calls; diagnostic floor 12 passes. Prior rejected C sample: 4 frames; historical release: 15. These are single shared-host software samples, not hardware FPS, power or DB causality. [Raw result](../design/arena-cosmos-v4/glass-performance.json).
- `ARENA_CAPTURE_ONLY=1 ARENA_SCREENSHOTS=.impeccable/review` captures actual desktop/mobile/board/preview. Second bounded review ship is limited to the fixed visual scope.
- `ARENA_RUN_ID=1c3a141b-6a97-41bf-8e15-e464388cd85c NODE_PATH=/tmp/arena-browser-tools/node_modules node tests/arena_production.cjs`: **pass** against deployed image `db85d6b3d8e7`. Actual TSLA graphs, background datasets, languages, provider help, 11 selected-look actors, archive clone and exact deep-link reload; zero browser errors/inference requests. Reload explicitly waits for the asynchronous selection to update the run URL; the earlier harness raced that navigation and timed out.
- With the same environment, `node tests/arena_production_drop.cjs`: **pass** against the exact full TSLA workbench URL. Real pointer pickup → reserve → native drop to **pro, con and judge** retains all profile fields and the effective appearance; original archive bytes remain unchanged. Legacy profiles without an explicit appearance are compared to their resolved form. Only an isolated browser draft is edited; inference endpoints are blocked/asserted unused.
- Deployment checks: **32** exact served runtime/asset byte matches, unchanged TSLA 15-turn and NVDA 13-turn response hashes, one healthy container and refreshed host bridge. [Deployment evidence](../design/arena-cosmos-v4/deployment.json) and [actual screenshot](../design/arena-cosmos-v4/runtime-live.png). Current TSLA library is Wiki v324: News 160/5,029 nodes (0 saved edges), Wiki 160/3,411 (137 selected edges). Five HTTP reads take 81–145 ms; these are not DB-only or hardware rendering measurements.

Old results below are historical checkpoints, not substitutes for this suite.

# Glass galaxy replan / C performance regression — November 29, 2026

New glass/plush proposals are **not implemented** and have no new passing UI BDD claim. [Acceptance scenarios and revised flow](../design/arena-cosmos-v4/replan/BRIEF.md). Existing functional suites do not cover temporary task-resuming drag or partial-seat/reviewer admission yet.

Fresh minimal rendering diagnosis: `NODE_PATH=/tmp/arena-browser-tools/node_modules node design/arena-cosmos-v4/replan/probe-render.cjs <release|candidate|flat|no-environment>`. All API responses are isolated fixtures; 11 actors and a fixed 615 × 372 buffer, 4-second active-speaker sample. Release: **15 frames, exit 0**. Candidate: **4 frames, exit 1**. Flat materials: **10 frames, exit 1**. Hidden environment: **2 frames, exit 1**. The fixed diagnostic floor is 12 frames; it catches this regression but is not an acceptable production frame-rate target. [Raw measurements and source hashes](../design/arena-cosmos-v4/replan/performance.json) · [Interpretation and limits](../design/arena-cosmos-v4/replan/PERFORMANCE.md).

The preceding C full-suite log `/tmp/cosmos-browser-final.log` passes its first physical interaction/graph groups, then **fails** the 90-second return wait at `tests/arena_browser.cjs:74`. Earlier 49 Python tests, 14 protocol tests, four DOM and ten navigation scenarios were recorded for that prototype, not rerun or claimed as passing for this new design. Both visual reviews returned **rebuild**. The prototype must not be described as accepted or deployed.

# Cosmos v4 baseline diagnosis — November 29, 2026 (historical concept stage)

Visual concepts and motion storyboards are awaiting user selection; no runtime implementation or new passing BDD suite is claimed. [Proposed behavior acceptance](../design/arena-cosmos-v4/README.md#下一階段-bdd-驗收).

`NODE_PATH=/tmp/arena-browser-tools/node_modules node design/arena-cosmos-v4/probe-orientation.cjs` was executed against `3a7b818` actor code and the actual Three.js bundle: **exit 1, expected current defect**. Opposite headings changed Walk UVs, but not Idle/Read/Talk; orbiting a reader also retained the same face. This probe deliberately lives in the design diagnosis directory rather than the passing CI suite. Close-range rendering/collision defects remain unverified. No server or model/API calls were made by the probe. Historical release results follow.

# Woodland forum acceptance — November 29, 2026

The B-series environment replaces D01, with the selected clothed plush cast retained. [Asset/layout contract, controls and limits](../design/arena-woodland/README.md).

| User-visible scenario | Executed verification |
| --- | --- |
| Flat extending geometry, three actual risers, tall large books, self-contained assets and correct HTTP bytes | `PYTHONPATH=.:tests python3 -m unittest test_arena_woodland test_arena_plush test_server -q`: **42 passed** (2 woodland, 3 sprite, 37 server). Structural checks inspect actual GLB vertices; tilted decorative leaves are outside those measurements. |
| All seats can reach archives and return, and reviewers descend each stair rather than walking off a high side | `node tests/arena_motion.test.cjs`: **7 passed**. |
| Seating, drag confirmation/cancellation, evidence and stock preview races still work | `NODE_PATH=/tmp/arena-browser-tools/node_modules node tests/arena_ui.cjs`: **4 passed**. |
| Mouse wheel, orbit, right-drag pan, keyboard, full-view reset, topic focus, 360-character wrapping, direct book picking, modal focus return and no click on drag | `tests/arena_camera.cjs`, executed within `tests/arena_browser.cjs`: **passed** against rendered Chromium/WebGL, real pointer input and populated fixture graphs. Camera tests wait for presentation before using screen positions. |
| Motion frames, single actor identity, return, archive queue, pause/hidden/idle stopping, reduced motion, mobile targets, WebGL/asset failure | `NODE_PATH=/tmp/arena-browser-tools/node_modules node tests/arena_browser.cjs`: **9 groups passed**, including the camera group. Zero browser errors or model requests. |
| Whole workbench language, selected stock, real SQLite News/Wiki backgrounds, clearing empty opinions, provider setup and topic texture synchronization | `NODE_PATH=/tmp/arena-browser-tools/node_modules node tests/arena_workbench.cjs`: **7 groups passed**, no inference writes. |

The 11-actor fixture rendered **81,862 triangles / 46 calls** at a 1,025 × 620 backing buffer; the 9-actor workbench fixture measured **81,854 / 42**. The existing budget remains 130,000 triangles, 125 calls and 1.2 million backing pixels. These are rendering-cost checks, not GPU FPS/power measurements.

Visual inspection covered desktop, mobile, full mobile controls and focused Chinese board. The fresh reviewer requested one material fix after heading semantics changed: left/right CSS anchors still targeted `h3`. Corrected them to `h2`; the same viewport recaptures scored **resolved / ship for that fix list only**. Added the heading-separation assertion to the shared camera acceptance. The manual design detector ran once; placeholder contrast, tiny scene metadata and heading levels were corrected. Historical fallback ornament and existing modal styling were evaluated in context, not blindly rewritten.

`ARENA_RUN_ID=ed8ebfda-70f5-462a-b697-4ad9c1b2ec14 NODE_PATH=/tmp/arena-browser-tools/node_modules node tests/arena_production.cjs` **passed** after deployment, including the shared camera acceptance and heading-separation assertion against actual data. Verified source content, background datasets, languages, model setup help, the completed 13-turn hearing and deep-link reload, with zero browser errors / new inference requests. The live archived scene measured **83,582 triangles / 42 calls** with nine actors. [Actual production capture](../design/arena-woodland/runtime-live.png); exact deployment image, 24 served byte matches and observed source counts are recorded in [CURRENT_STATE](CURRENT_STATE.md). No additional paid NVDA hearing was started.

# Plush sprite acceptance — November 29, 2026

Current character boundary: the user's selected clothed cast, tiny feet and expressive nonbutton eyes, delivered as directional sprites in the real D01 3D scene. [Reference, generated source, actual preview and limitations](../design/arena-plush-v3/README.md). The rejected procedural conversion and historical D10 checks below are not acceptance of the current appearance.

| User-visible scenario | Check and observed result |
| --- | --- |
| All six forms have their own intact transparent frames, fixed anchors and working downloads | `PYTHONPATH=.:tests python3 -m unittest test_arena_models test_arena_plush test_server -q`: **43 passed** (3 historical model, 3 current sprite delivery, 37 server). Current manifest contains 192 frames; real HTTP bytes match. |
| An appearance choice persists without changing duty/provider/model; invalid appearance is rejected | `node --test tests/arena.test.mjs`: **14 passed**, using isolated mock services. |
| Draft/confirm/cancel, graph evidence and longer obstacle routes remain valid | `NODE_PATH=/tmp/arena-browser-tools/node_modules node --test tests/arena_ui.cjs tests/arena_motion.test.cjs`: **2 runner files passed**, containing 4 DOM and 6 navigation scenarios. |
| A single actor changes actual atlas frames, visits a book, pauses, returns and queues behind another reader | `NODE_PATH=/tmp/arena-browser-tools/node_modules node tests/arena_browser.cjs`: **8 Chromium BDD groups passed**. Includes persisted form choice, actual PNG loading, no visitor clones, graph sources, hidden/idle drawing stop, reduced motion, mobile target geometry and WebGL/atlas failure fallback. |
| Full workbench stock/language/background datasets and provider setup remain connected | `NODE_PATH=/tmp/arena-browser-tools/node_modules node tests/arena_workbench.cjs`: **7 groups passed** against isolated real SQLite, with no inference requests. |
| The displayed selected cast has four distinct views and action frames, transparent corners, pause and accessible mobile preview | `NODE_PATH=/tmp/arena-browser-tools/node_modules node tests/arena_sprites.cjs`: **3 groups passed**. Pixel comparisons check real Canvas output; six atlas downloads, language round trip, reduced-motion static default, zero API calls. |

Manual image inspection checked six distinct outfits, nonbutton eyes, small feet, upright silhouettes and the actual desktop/mobile previews. This documents our inspection, not the user's final approval. Built-in imagegen first produced background haze; a dedicated alpha cleanup pass corrected it. Packaging handles the pillow sheet's different aspect ratio and aligns foot pivots without changing anatomy.

Eleven-actor scene: **89,282 triangles / 37 draw calls**, 1,025 × 620 buffer. Nine-actor workbench: **89,274 / 33**. The regression budget is now 130,000 triangles; there is no new character skeleton. Counts from SwiftShader do not establish hardware FPS/power. The earlier large-foot mesh test timed out during its heavy software-rendered journey; the replacement sprite journey and archive queue both completed under the existing timeout. No universal red→green aesthetic test is claimed.

Production command `ARENA_RUN_ID=ed8ebfda-70f5-462a-b697-4ad9c1b2ec14 NODE_PATH=/tmp/arena-browser-tools/node_modules node tests/arena_production.cjs` **passed** after deployment. It verified actual source content, shared datasets, language, model help, the completed 13-turn hearing and deep-link reload, with zero browser errors or new inference requests. Nine sprite actors measured 91,002 triangles / 33 calls. Latest image and byte-match evidence are in [CURRENT_STATE](CURRENT_STATE.md). No new paid discussion was started.

# D-series model acceptance — November 28, 2026 (historical)

The user selected D01 and allowed a short, cute D10 revision. This verification covers the resulting actual GLBs and independent skeletal characters, not just the concept sheets. [Assets, rebuild recipe and remaining checks](../design/arena-d-series/README.md).

- `python3 -m unittest discover -s tests -p 'test_arena_models.py' -v`: **3 passed**. Binary glTF integrity, actual environment geometry, self-contained buffers, all vertex weights, 15 joints, four runtime skinned meshes, five named clips and changing walk frames; real HTTP delivery matches file bytes.
- Existing `test_server.py`: **37 passed** after the static-route changes.
- `NODE_PATH=/tmp/arena-browser-tools/node_modules node --test tests/arena_ui.cjs tests/arena_motion.test.cjs`: both files passed (**4 DOM scenarios / 5 navigation scenarios**). Every seat visits both archives and returns; every simulated step avoids furniture and respects the speed cap, including long frames and corners.
- `tests/arena_browser.cjs`: **7 Chromium BDD groups passed**. Native drag/confirm/cancel, independent 15-bone instances, actual changing leg poses, visit/dwell/return, pause with no pending drawing, hidden stop, idle stop, real evidence selection, mobile non-overlap and 44px targets, reduced motion, lost WebGL and an aborted GLB request. No uncaught errors or model/persistence submissions.
- `tests/arena_workbench.cjs`: **7 Chromium BDD groups passed** against isolated real SQLite. Entry stock and topic; populated books; English/Chinese round trip; stock changes update both background datasets; empty-Wiki and fast switches; runtime setup without inference; physical scene, mobile width and idle render budget.
- Complexity measured in the eleven-actor fixture: **230,236 triangles / 70 draw calls**, 1,025 × 620 backing pixels. The nine-actor workbench measured **204,600 triangles / 60 calls**. Counts are graphics complexity, not FPS measurements.

The browser suite uses SwiftShader. It exercises the shortest representative archive visit; the pure navigation suite covers every longer route in both directions. Long real frames retain the 50ms simulation cap. Browser waits use actual completed render/layout state instead of assuming a 150–300ms wall-clock sleep is sufficient on a software GPU.

Initial acceptance exposed label occlusion, overlapping mobile books and a hidden-scene resize/render race. Labels now sit outside desktop models, mobile controls have their own layout, and zero-size frames stop immediately. The source `.blend` files retain editable detail; runtime material consolidation cut each scholar from eight to four mesh draws without sharing skeleton pose state.

`tests/arena_production.cjs` passed after deployment against the existing completed NVDA discussion: nine loaded independent D10 rigs, 206,328 triangles / 60 draw calls, actual source content, stock datasets, languages, runtime help and deep-link reload; zero browser errors and zero new inference calls. Deployment and the final read-only check are recorded in [CURRENT_STATE.md](CURRENT_STATE.md). Hardware FPS/power, real touch devices and shared-aisle crowd avoidance remain follow-up work.

# Arena asset-selection acceptance — November 28, 2026

The user's latest request is to choose individual assets before further 3D production. `tests/arena_assets.cjs` passed four Chromium acceptance groups against isolated real HTTP serving: 12 groups / six generated sheets / 41 inventory parts with no default choices; independent selection and native keyboard operation; whole-style apply, undo, clearing and reload persistence; shared language with unchanged notes; partial JSON export and manual clipboard fallback; mobile layout with zero uncaught errors, API reads or writes. Command: `NODE_PATH=/tmp/arena-browser-tools/node_modules node tests/arena_assets.cjs`.

The first desktop/mobile inspection found C/D characters clipped by uneven generated-sheet row heights. The gallery now uses measured cell bounds, preserving the original PNGs and whole silhouettes. The confirmation browser run passed all four groups. `PYTHONPATH=.:tests python3 -m unittest test_server -q` passed 37 affected server tests. This verifies selection and static serving, not future GLB topology, animation or hardware FPS. [Assets, prompts and reference evidence](../design/arena-assets-v1/README.md).

# Galaxy forum follow-up acceptance

November 28, 2026 (Asia/Taipei), branch `llm_debate_arena`, after `311ef9f`. This supersedes the first Arena handoff below. Source changes, fixture checks and actual model evidence are separate.

| User journey / failure | Executable verification | Observed result |
| --- | --- | --- |
| Direct `/arena` entry has a real stock/question; books open actual stored content. | `NODE_PATH=/tmp/arena-browser-tools/node_modules node tests/arena_workbench.cjs` with `tests/arena_workbench_server.py` | Seven acceptance groups passed using real isolated SQLite/HTTP endpoints. Model catalog/history are fixtures; no inference is submitted. |
| Workbench language reaches the court; NVDA → TSLA → no-Wiki AMD → NVDA updates the background datasets and retains per-stock handwriting. | Same browser journey, including native model dialog and quick seating | Checks actual News node counts and Wiki node titles, round-trip navigation, no stale opinions, no horizontal mobile overflow, zero uncaught browser errors. |
| Synchronized stock looked selected but showed a failure message. | Browser sync-state assertion + real News count + previously selected quick-date mode | Reproduced inclusive date window exceeding the calendar-year limit. Corrected to 365 inclusive days. The later browser run confirms both data and success status, and the date mode/summary match the loaded interval. |
| Current library is bounded, deduplicated and read-only. | `PYTHONPATH=.:tests python3 -m unittest test_arena -q` | Six tests passed, including exact original identities, explicit empty Wiki, 160-node cap with truthful total, unknown instrument rejection and no provider calls. |
| Real LLM speeches were rejected for citation formats not described in their prompts. | `node tests/arena.test.mjs`, followed by explicitly authorized actual Codex hearing | Thirteen tests passed, including one bounded correction, repeated fabricated-quote rejection, model capability filtering, cancellation, persistence and adapter routes. See actual hearing below. |
| Scene still supports drag/drop, one actor per seat, bounded paths, read highlights, mobile targets, reduced motion and lost WebGL. | `NODE_PATH=/tmp/arena-browser-tools/node_modules node tests/arena_browser.cjs` | All seven browser groups passed. New scene: 12,572 triangles / 39 draw calls at 1,025 × 620 in the fixture; idle and hidden frames stop. No FPS or power claim. |
| Changes preserve server/merge behavior and existing client state contracts. | `PYTHONPATH=.:tests python3 -m unittest test_merge_data test_arena test_server test_docker_launcher -q`; `node tests/wiki-cache.test.mjs`; `NODE_PATH=/tmp/arena-browser-tools/node_modules node tests/arena_ui.cjs`; `node tests/arena_motion.test.cjs` | 81 Python, 4 Wiki-cache, 4 DOM and 3 navigation/graph tests passed. Python emitted a launcher `ResourceWarning`; no test failed. |

The read-only production journey is committed as `tests/arena_production.cjs`: set `ARENA_RUN_ID` to an already completed hearing, optionally `ARENA_BASE_URL` and `CHROME_BIN`, and use the same `NODE_PATH` as the browser fixtures. It opens the actual stock library, checks background News/Wiki, changes languages, reads model help, opens the sealed hearing and reloads its deep link. Model-start, observer and provider-search submissions are blocked. For the recorded NVDA example: `ARENA_RUN_ID=ed8ebfda-70f5-462a-b697-4ad9c1b2ec14 NODE_PATH=/tmp/arena-browser-tools/node_modules node tests/arena_production.cjs`.

Actual authorized inference: NVDA hearing `ed8ebfda-70f5-462a-b697-4ad9c1b2ec14`, Codex `gpt-6.1-sol`, eight debate seats and one independent reviewer. **Completed**: 13 turns, eight claims, eight reviews, 47 exact source quotations, zero failed turns and zero format corrections. Aggregate reported usage: 283,878 input / 9,306 output tokens, including 126,464 cached input tokens. The previous failed hearing remains recorded; its failure led to the prompt/validator fix. This is not a model-quality calibration or proof of every provider's authentication.

Production deployment and final smoke results are recorded in [CURRENT_STATE.md](CURRENT_STATE.md). The live library currently contains NVDA L1 v980; shown/total news nodes 160/12,286 with zero edges in the latest snapshot, Wiki 160/8,031 with 143 edges among the selected nodes. These counts are observations, not fixed assertions about future data.

The official Modern Web Guidance `accessibility` guide informed shared document language, native dialogs, keyboard-accessible node reading and editable text without translating original evidence. Real-user touch, screen-reader sessions, Safari/Firefox and hardware power remain outstanding.

# Earlier Arena 3D acceptance

November 28, 2026; branch `llm_debate_arena`, based on `96d8446`. These are fresh checks for the court/data work, separate from the historical results below.

- Python: final affected regression (`test_merge_data test_arena test_server test_docker_launcher`) passed **79 tests**. The added preview test first reproduced 404, then all 4 Arena gateway tests passed; merge + Arena alone covers 27 tests.
- Node debate engine/adapters: 10 passed with isolated adapters and a real local HTTP bridge.
- DOM/UI: 4 passed; navigation, seating/cancellation, sealed source graph and late stock-response protection.
- Navigation/layout domain: 3 passed; every seat/archive path avoids obstacles, frame delta is bounded, and graph placement is deterministic in three dimensions.
- Chromium acceptance: `NODE_PATH=/tmp/arena-browser-tools/node_modules node tests/arena_browser.cjs`. Starts a temporary Python service; fixtures never enter production data or invoke models. Covers real drag, confirmation/cancel, source preview, 3D graph nodes/edges, selection/focus, keyboard rotation, GPU disposal, single-actor travel/dwell/return, hidden pause, no idle frames, mobile bounds/overlap, reduced motion and WebGL loss. PASS: all seven browser acceptance groups, zero uncaught browser errors and zero model/persistence POSTs. The fixture room rendered 1,404 triangles in 74 draw calls at 1,025 × 620 pixels; the frame counter stayed unchanged at rest and while hidden. These are measured complexity/idle results, not hardware FPS.
- Actual external data merge: 8 DBs merged twice; second run inserted **0**, counted **141,336 duplicates**, and archived **0 new conflicts**. All 8 SQLite quick checks passed. The first run inserted 108,290 records and archived 15,578 conflicts under the existing local-wins contract; complete source/before backups are in the local data directory.
- Initial browser inspection found a missing book-count DOM ID and mobile archive/seat overlap; both were fixed and protected by browser assertions. The mechanical design scan also identified undersized text; Arena's functional text was raised to at least 11px. Costume stripes and evidence colors remain intentional inherited character/graph styling.

Test dependencies are isolated in `/tmp/arena-browser-tools` (`npm install --prefix /tmp/arena-browser-tools playwright jsdom`). Chromium defaults to `/usr/bin/chromium`; use `CHROME_BIN` elsewhere. Snapshot evidence is temporary, with output location printed by the runner. Software WebGL is not a hardware performance benchmark. No paid/provider-authenticated hearing has been claimed as verified.

Production smoke after `./run.sh up --non-interactive`: healthy container and ready bridge; all seven Arena assets match checkout bytes. Real NVDA preview uses L1 v980 and yields 17 news revision nodes / 0 saved snapshot edges, with readable source text, zero browser errors and zero model calls. Codex/Ollama catalog availability was observed; provider-authenticated inference was not run.

[Implementation and remaining checks](DEBATE_ARENA.md#6-3d-research-court--november-28-2026).

# 測試與驗收

## Workbench release verification

Run the listed scripts from the repository root. On this host, use `/usr/bin/python3` for Chromium journeys. Each journey opens an isolated profile with controlled data. The workbench release includes the shared header, tool colors and contextual explanations.

| Area | Contract | Executable regression |
| --- | --- | --- |
| Secondary copy, three tool colors and input access | [Interaction and color scenarios](references/unslop-20261120.md#contextual-help-and-tool-colors) | [Hover, accessibility tree, keyboard and touch](../tests/browser_workbench_help.py), [rule settings](../tests/browser_native_controls.py), [document and API help](../tests/browser_documents.py), [bilingual Chat](../tests/browser_chat_language.py) |
| Ribbon, header edge, centered tool icons, chart and comparison | [Workbench gestures and expected results](references/wiki-timeline-workbench.md#resizing-the-shared-header) | [Header resize and image substitution](../tests/browser_workbench_header.py), [News and Wiki launchers](../tests/browser_wiki_timeline.py), [Wiki pane geometry](../tests/browser_wiki_layout.py), [News controls](../tests/browser_user_journeys.py) |
| Stock alignment, preparation and Chat history | [Workbench and Chat](references/unslop-20261120.md) | [Browser entry and conversations](../tests/browser_unslop.py), [saved identity](../tests/browser_wiki_identity.py), [Chat history storage](../tests/chat-history.test.mjs) |
| Parallel L1 tree work and progress | [Worker and tree units](WIKI_RUNTIME.md#2026-11-20--parallel-tree-workers-and-consistent-progress) | [Concurrent work and checkpoints](../tests/test_wiki_parallel.py), [worker progress in the browser](../tests/browser_wiki_workers.py) |
| News-to-Wiki warm reads and isolated classifier failures | [Cache and classifier acceptance](references/wiki-cache-classifier-20261120.md) | [Conditional reads](../tests/browser_wiki_cache.py), [batch failure recovery](../tests/test_wiki_classification_batches.py) |
| Timing and errors across L1, L2 and the model bridge | [Trace fields and report](WIKI_OBSERVABILITY.md) | [Python traces](../tests/test_wiki_trace.py), [bridge traces](../tests/chat-wiki-trace.test.mjs) |
| L2 evidence, bilingual Chat, context and viewpoint comparison | [Research scenarios](CHAT_RESEARCH_BDD.md), [research layers](RESEARCH_LAYERS.md) | [L2 and Chat](../tests/browser_research_chat_bdd.py), [context API](../tests/test_context_api.py), [comparison](../tests/test_viewpoint_comparison.py) |
| Client articles, missing metadata, JSONL preview and graph relations | [Document import](DOCUMENT_IMPORT.md) | [Schema, replay and relation reasons](../tests/test_document_import.py), [file upload through Chromium](../tests/browser_documents.py) |

On November 20, the help journey measured **611 ms** from the last pointer move to visibility on a configured 600 ms delay. Hidden descriptions and localized names were present in Chromium's accessibility tree. The fixture exercised mouse, Tab, Enter, Escape, early departure, outside dismissal and emulated touch. Stored Wiki results, Chinese/English Chat, research facets, rule settings, document import and the API guide also passed their browser journeys. Wiki layout passed 51 checks, including opening group help with a node selected. The source, time and Wiki launcher backgrounds sampled after their transitions were `#2f413c`, `#433c2e` and `#333d46`.

The Tailscale check compared 13 served assets and pages with the checkout and opened the published TSLA v124 Wiki from a fresh browser profile. The live date explanation appeared after **606 ms**. The source, time and Wiki backgrounds matched the fixture. Wiki group, scope and mobile settings help appeared within the viewport. The read-only check observed zero unexpected API writes and zero browser errors. Before deployment all 18 Wiki stores were idle. The resulting container was healthy on image `fdb4f628b60a0f160b9ba3b048d0beae4a45285be382413cefde7e717a4ed3bb`. The pre-update image is tagged `news-atlas:before-context-help-20261120`.

The full Python suite passed 372 tests. The combined Node command passed 48 tests. The header journey measured visible image pixels on desktop and compact screens, exercised mouse, keyboard, emulated touch and reload, and exposed a phone layout overflow during development. The final fixture kept every header action reachable. The timeline journey checked the rendered SVG path centers, the Wiki layout regression passed all 51 checks and the News journey passed its interaction checks.

During a second full run, the simulated Docker terminal attempted to acquire the live launcher's lock while a deployment was starting. The terminal fixture now starts its child with a private temporary directory for its lock and simulated data. It can exercise the real terminal menu alongside a running service. The independent lock test still covers mutual exclusion. [Launcher tests](../tests/test_docker_launcher.py)

```sh
/usr/bin/python3 tests/browser_workbench_help.py
/usr/bin/python3 tests/browser_native_controls.py
/usr/bin/python3 tests/browser_documents.py
/usr/bin/python3 tests/browser_chat_language.py
/usr/bin/python3 tests/browser_research_locale.py
/usr/bin/python3 tests/browser_wiki_results.py
/usr/bin/python3 tests/browser_workbench_header.py
/usr/bin/python3 tests/browser_wiki_timeline.py
/usr/bin/python3 tests/browser_wiki_layout.py
/usr/bin/python3 tests/browser_user_journeys.py
/usr/bin/python3 -m unittest discover -s tests -q
node --test tests/test_*.cjs tests/*.test.mjs
/usr/bin/python3 spec/scripts/verify_docs.py
git diff --check
```

## November 20, 2026 — Floating News tools, movable launchers and replaceable PNG

The browser journey uses real pointer and keyboard events at 1223 × 914, 690 × 914 and 390 × 844. It verifies moving an expanded tool outside the graph, separate positions for open and minimized tools, touch cancellation, reloading nested splits, accessible focus, and delivery of the supplied PNG. [Given/When/Then and file replacement instructions](references/wiki-timeline-workbench.md#movable-tools-and-replaceable-header-artwork)

| Suite | Observed result |
| --- | --- |
| `browser_wiki_timeline.py`, `browser_floating_resize.py` | Window gestures, separate launcher positions, dock/floating restoration, content scrolling and chart navigation passed. |
| `browser_native_controls.py`, `browser_user_journeys.py`, `browser_feedback.py` | Native click and drag targets, unobstructed default graph controls, timeline switching, WebGL recovery, taxonomy context and price-horizon selection passed. |
| `browser_research.py` | A real-HTTP fixture displayed the L2 report and citations when L1 was minimized. |
| `browser_startup.py` | Normal startup and a simulated missing time-lens module both passed in Chromium. The fixture requested the header image through the HTTP handler. |
| Python and Node | `/usr/bin/python3 -m unittest discover -s tests -q` passed 372 tests. `node --test tests/test_*.cjs tests/wiki-cache.test.mjs` passed all 21 entries. The HTTP test verifies the stable logo URL, media type, cache header and file bytes. |

## November 20, 2026 — Wiki timeline, comparison and workspace

| Test boundary | Result |
| --- | --- |
| `tests/browser_wiki_timeline.py` | Passed with Chromium mouse, wheel, keyboard and emulated touch at 1223 × 914 and 390 × 844. The journey includes a graph refresh while the mouse button is held on Energy, two-way pan, bar activation, panel move, corner resize, minimize, reopen, reload, modal reading width and focus return. |
| Existing browser regression suites | The Wiki reader passed 50 checks, Wiki layout passed 51, published-result feedback passed 11 and L2 argument shapes passed 13. The real-HTTP L2 fixture displayed its saved report while the L1 tool was minimized. A second fresh browser profile restored the host workspace's News selection, Wiki controls and split sizes. |
| Python and JavaScript | All 369 Python tests passed, including validation of worker count, research run and pane bounds. All 21 Node test entries for `tests/test_*.cjs` and `tests/wiki-cache.test.mjs` passed. |
| Source index | CodeGraph 1.6.3 indexed 201 files, 4,051 nodes and 15,210 edges with zero pending changes and zero parse errors at handoff. A new MCP connection returned source for the Wiki timeline. A separate read-only SQLite connection observed a file addition, symbol rename and removal after 1.45, 0.99 and 1.00 seconds respectively during this run. |

The [English scenario and runtime record](references/wiki-timeline-workbench.md) includes the before-and-after evidence and the production read-only smoke.

## November 20, 2026 — Cached switching and bounded L1 backfill

The [English acceptance matrix](references/wiki-cache-classifier-20261120.md) links each user journey to an executable test. These runs used isolated storage and controlled model replies, except for the explicitly identified production GETs.

| Validation | Result and coverage |
| --- | --- |
| `PYTHONPATH=.:tests /usr/bin/python3 -m unittest discover -s tests -p 'test_*.py' -q` | 369 tests passed across the repository, including classification, graph sync, tree work, L2, storage, merge and document import. |
| `node --test tests/chat*.test.mjs` and `node tests/wiki-cache.test.mjs` | 24 Chat/bridge tests and 4 client cache tests cover model routing, malformed classifier replies, history, stale tokens, ordering, deletion, fallback and coalescing. |
| `tests/browser_wiki_cache.py` | 10 assertions on the real SQLite/HTTP/Chromium path cover warm paint while status is held, an intervening publication during prefetch, pinned/stock isolation, ignored drafts, conditional updates and missing Wiki behavior. |
| `tests/browser_wiki.py`, `browser_wiki_identity.py`, `browser_wiki_results.py`, `browser_wiki_workers.py` | 50 workbench, 9 identity, 11 published-results and 10 worker checks passed. The workbench fixture now drives the current single maintenance button and real taxonomy groups. The separate layout suite passed 51 physical interaction checks, including native dropdown geometry, stale pre-stop polling, resizing and failed reads. |
| `tests/browser_unslop.py` and `browser_documents.py` | The 14 workbench/Chat checks passed stock alignment, preparation, conversation reopen/continue/delete and narrow-screen checks. The document suite passed upload, idempotence, exact revision citations, missing title/date and explained cross-article links. |
| `tests/browser_research.py` | Real HTTP/Chromium passed L2 generation with a fixture, cited sources, live save, cross-stock availability, read-failure recovery, late-layer response isolation, pinned history and desktop/mobile layout. The test uses the saved-Wiki stock selector. |
| Production HTTPS GETs | For the saved NVDA v231 date range, the graph body was **8,952,360 bytes** and the unchanged response **204 bytes**. Full jobs used **31,767,337 bytes**, initial compact state **478,699 bytes**, and repeated compact state **9,834 bytes**. Six served frontend assets matched the checkout and the bridge reported ready. A fresh Chromium profile opened NVDA v231 over Tailscale, rendered 800 of 1,893 nodes and observed full and unchanged replies with zero model submissions or script errors. |

A first timed loopback conditional read took 3,105 ms and the next two took 6 ms each. A write can invalidate the physical-file fast path and trigger server-side projection work even when the output agrees. A warm tab renders during that wait. These are individual host samples.

The focused Python suite passed all eight classification and four sync scenarios. A test of the legacy resume endpoint first exposed classification extending outside the resumed news interval, then passed after it forwarded its computed dates.

The sandbox's first broad runs encountered local socket restrictions. The full host-socket suites passed. A legacy merge fixture assumed no local private directory after service startup. Its assertions now check the destination immediately after merge and the private secret after startup, preserving the exclusion test with private traces enabled.

The first production launch reached Docker healthy, then its extra five-second host probe timed out reading full corpus statistics and the launcher removed its own container. The retained data and image were reused. Both readiness checks now use `/api/capabilities`. `tests/test_healthcheck.py` exercises both against a store that refuses corpus statistics. The standard launcher completed on the final image. The authenticated host bridge reported ready and the HTTPS smoke passed.

Earlier November 20 sections below retain the original regression results for private execution traces, the unslop workbench, saved Chat, parallel workers, the NVDA workflow and customer document ingestion. Current measurements and proposed next observations appear in the [acceptance record](references/wiki-cache-classifier-20261120.md#nvda-measurements).

## 2026-11-20 — Wiki execution observability

- Initial red loop: `python3 -m unittest discover -s tests -p test_wiki_trace.py -k test_stage_log -q` failed because the real tree-worker/model/publication path produced no durable stage trace. A controlled 25 ms model delay was otherwise unaccounted for. After instrumentation the same assertion passes and attributes the delay to `model_call`.
- Full Wiki suite: **101 passed** (includes five focused tracing tests). Real threaded workers share a job but have distinct call IDs; failures retain safe source locations and terminal states; private file mode, rotation, concurrent JSONL writes, missing-log storage, report parsing and separate L2 fusion/review are covered. No paid inference. One initial sandbox-only socket denial was rerun with host socket permission.
- Research suite: **24 passed**. Node Chat/bridge suite: **23 passed**, including stage correlation, usage, redaction, failure isolation, bounded files and in-flight heartbeat cleanup. Model calls use test fixtures. Final Python tracing tests reran successfully after adding explicit context-lock wait timing.
- Existing NVDA receipts were inspected read-only: 45 prior L1 receipts, median input/output 23,130/6,823 tokens, zero rejected receipts; classification later reached the 600-second call deadline. These facts establish workload and failure, not historical stage percentages. See [observability contract](WIKI_OBSERVABILITY.md).
- Production smoke: healthy image and ready bridge, both JSONL files at 0600, zero-article preview traced at 485 ms, no model call/job submitted. Documentation link verification and whitespace checks pass. Deployment and current job state are recorded separately in CURRENT_STATE. Logging does not change prompts, models, retries, graph schemas or published evidence.

## 2026-11-20 — Unslop workbench, history and preparation

- Wiki Python suite (`python3 -m unittest discover -s tests -p 'test_wiki*.py' -q`): **96 passed**. Exact forest reuse and invalidation cover changed content, dates, grouping settings and source separation; worker checkpoints remain covered.
- Node Chat/bridge suite (`node --test tests/chat-*.test.mjs`): **19 passed**, including durable history across service restart, SDK thread resumption, owner/surface isolation, private file mode, deletion and cross-session busy guards. SDK replies are mocked; this does not certify model answer quality.
- Chat proxy/Tailscale suite: **7 passed**. New history/conversation routes use the existing access boundary.
- Real Chromium isolated fixtures: `browser_unslop.py` **14 checks**, `browser_wiki_identity.py` **9**, `browser_wiki_workers.py` **10**, `browser_chat_language.py` **23**, and `browser_chat_failure.py` **PASS**. Covers confirmed stock alignment, ignored input drafts, preparation stages and duplicate clicks, saved/reopened/continued/deleted history, cancelled deletion, language changes, reloads, worker navigation, mobile overflow and adjacent error display. The language fixture now waits for workspace restoration and explicitly loads its graph because entering Wiki no longer implicitly loads News; product behavior was not weakened to satisfy the fixture.
- Paired local preparation benchmark without profiler overhead, using the same stored 9,000-record universe, date-filtered 2,338 target articles and 452 trees: regular preparation **3.693 / 4.061 s**; exact saved-forest reuse **0.839 / 0.872 s**. Returned values were equal in both pairs. This measures the preparation function with an existing graph cache, not HTTP latency, first-time work, model runtime or overall worker throughput.
- Production rebuild: healthy container, Chat/Wiki ready, served stylesheet and two changed interaction scripts SHA256-match checkout. Tailscale UI shows automatic **NVDA v231** selection and the expanded empty Chat history. No production conversation/model job was created as a test. Existing memory-only chats cannot be recovered.
- Desktop/mobile fixture screenshots and actual narrow-viewport production screenshots were inspected. JavaScript syntax, documentation links and whitespace checks pass. The approved design, installed skill provenance and operational limits are recorded in [the workbench reference](references/unslop-20261120.md).

## 2026-11-20 — Parallel tree processing

- `PYTHONDONTWRITEBYTECODE=1 PYTHONWARNINGS=ignore::ResourceWarning python3 -m unittest discover -s tests -p 'test_wiki*.py' -q`: **95 passed**, including seven real threaded/SQLite worker tests (overlap, unequal trees, cancellation, failure, checkpoint resume, checkpoint merge, strict settings). Local HTTP tests require host socket permission; an initial sandbox socket denial was rerun successfully with that permission. Existing SQLite ResourceWarnings were suppressed in this run.
- `node --test tests/chat-wiki.test.mjs tests/chat-service.test.mjs`: **13 passed**, including ten slots, capacity rejection, duplicate call rejection and parent cancellation.
- `PYTHONDONTWRITEBYTECODE=1 /usr/bin/python3 tests/browser_wiki_workers.py`: **10 checks passed** in real Chromium with isolated fixtures. Covers tree/article units, three bars, disclosure after refresh, English labels, exact frozen-tree navigation with no writes, 1/3/5/10 settings, mobile overflow and no JS errors. Desktop/mobile inspected; expanded live area uses full width. No production inference used for these tests.
- `PYTHONDONTWRITEBYTECODE=1 /usr/bin/python3 tests/browser_wiki_root.py`: **15 checks passed** for exact root navigation, render budget and wrong-stock guards.
- Production Tailscale UI verified all three live lanes using `gpt-6.1-sol`, independent saved-segment progress and publication from v184 through v188. This verifies actual operation, not a measured 3× speedup or annual completion.
- Added a job-history query-plan regression: initially failed with `USE TEMP B-TREE FOR ORDER BY`; passed after the timestamp index, along with all seven parallel tests. Three simultaneous production jobs GETs returned HTTP 200 after the fix. The same index was applied online to NVDA after production logs showed `database or disk is full` during progress reads (28.7 MB payload sort, 32 MB container `/tmp`, ample data disk capacity).
- JavaScript syntax and `git diff --check` passed. Impeccable mechanical detector returned `[]` for the changed UI. Existing forest failure/resume regression now asserts that the exact already-published checkpoint is not replayed, while final tree credit remains atomic.

The private annual orchestrator is operational tooling, not a product scheduler. Check its live ledger separately from these tests or the app's parent job.

## 2026-11-20 — Restart and NVDA workflow

User-authorized rebuild and Chat restart completed. The production container is healthy, `/documents` returns 200 with bytes matching checkout, `/api/capabilities` returns 200, and Chat/Wiki report ready. The live model catalog contains `gpt-6.2-sol`. This supersedes the earlier 404 observation; no customer document was uploaded to production as a test.

The document-import unit suite was rerun: 6 passed. JavaScript syntax and `git diff --check` passed. All 139 local links across the updated handoff/map/changelog/preferences/execution reference resolved.

Six isolated tests for the private NVDA controller passed, covering dependency ordering, exact saved run identity, pending annual evidence, uncertain submissions and cancellation without stopping a replacement job. These tests do not certify model output. Production L1 published version 131 from base 130 at 00:23 UTC with the authorized job still running; this is real incremental progress, not full-year completion. Real annual L1/L2 completion remains tracked in [the execution handoff](references/nvda-research-20261120.md) and private live ledger.

## 2026-11-20 — Untitled/undated articles and content relations

User-confirmed scenario: the skill reads article content, exports supported cross-article relations, and the UI displays them in one collection without requiring original titles or publication dates.

- RED: the new integration case initially failed with `Line 3: Invalid link` for a link rationale; the new blank-filename case returned a whitespace title. Chromium reproduced the missing relation explanation after an otherwise successful upload.
- GREEN: `PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s tests -p test_document_import.py -v` passed **6 tests**. Added scenarios cover multiple untitled/undated articles, same display names with distinct path-based IDs, unchanged original bodies, no converter-invented links, explicit reasons surviving validation/import/readback, invalid reasons rejected, idempotent replay and blank-label fallback.
- GREEN: `PYTHONDONTWRITEBYTECODE=1 /usr/bin/python3 tests/browser_documents.py` passed the earlier journey plus real converter → validator → native file upload of three heading-free, undated articles. Two articles have an explicit reasoned link and the unrelated article stays visible. The UI shows unknown dates, follows the target, and renders reason markup literally. No model calls, production writes or JavaScript errors.
- `node --check dist/documents.js` and the system skill creator's `quick_validate.py skills/stocknexus-document-import` passed. Actual semantic extraction by an independent model and customer corpus quality were not exercised; relationship reasoning is supplied as a controlled fixture.

The optional rationale field is backward-compatible for existing exports, but new exports containing it require the updated importer. Deployment status remains separate from these temporary-DB results.

## 2026-11-20 — Document upload readiness (fresh local evidence)

Baseline: `llm_wiki` / `228f6a7`. These checks use temporary fixtures, not customer files or production SQLite.

| Command / action | Observed result and scope |
| --- | --- |
| `PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s tests -p test_document_import.py -v` | PASS, 4 tests: preview without storage, replay/revisions/pinned citations, invalid graphs/batches, upload handler origin check, portable single-file/folder conversion and validation. |
| `PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=tests python3 -m unittest test_agent_workflow test_viewpoint_comparison -v` | PASS, 4 tests: HTTP agent workflow with real SQLite and fixture providers/models, full graph pagination, stop behavior and merge/comparison flow. Python 3.13 emitted SQLite connection `ResourceWarning`s; no assertion failed. |
| `PYTHONDONTWRITEBYTECODE=1 /usr/bin/python3 tests/browser_documents.py` | PASS, real Chromium and real HTTP routes with temporary SQLite: native file input, preview without document storage, import with 3D canvas and hierarchy, identical retry, revision update, cross-source L2 claim citing original v1 text, combined sources/layer filter, invalid upload preservation and reload. No unexpected POST or JavaScript errors. No Wiki worker/model calls. |
| `node --check dist/documents.js` | PASS. |
| `python3 spec/scripts/verify_docs.py` and `git diff --check` | PASS: 41 spec Markdown files have valid local links and required entrypoints; no whitespace errors. |
| Host `docker ps` and `GET http://127.0.0.1:8765/documents` | Existing atlas container healthy, document route **404**. This is a deployment gap, not a passing production smoke test. Initial sandbox connection failure was resolved by host-level read-only inspection. |

The new browser regression is [browser_documents.py](../tests/browser_documents.py); it reuses the existing Chromium/WebSocket harness and rejects non-document POSTs. The source contract and reproducible workflow are in [DOCUMENT_IMPORT](DOCUMENT_IMPORT.md).

Not covered: real customer PDF/OCR extraction quality, paid inference, large collections, complete document-page English localization, or rebuilding the production Docker image. No production data or active Wiki work was changed. Prior test records below remain historical.

## 2026-11-10：整理成果可見性與變更區上邊界

正式唯讀查核時 GOOGL 已有 611 個 nodes 紀錄、v47；主機保存的 Wiki controls 為 L1／最新版本／wikiAssessment=__pending。已有資料不能直接推論畫面可見，尚待分類篩選會隱藏已分類成果。本輪未改工作內容或重送模型。

每段通過驗證並發布後，最新版本讀取仍隨輪詢更新，不等整棵 root coverage 記帳，也不把未驗證串流當正式節點。即時區顯示已發布版本與目前載入節點；空圖區分第一段等待、圖層、分類／節點篩選、歷史版本與日期無成果。提供「查看最新已發布成果」只讀入口：切 L1／最新版本、清除節點／關係／分類篩選，保留日期與模型／工作設定。停止保留已發布節點。

首次 graph GET 失敗後，poll 原本因 data 為空直接返回，造成永久空圖；現在仍輪詢工作並重試 graph GET。暫時讀取失敗保留舊成果，恢復不建立模型工作。

版本變更展開時新增上邊界；向上拖曳時邊界實際上移，與進度區交換高度，各自保留最低 64px，內容可捲動。支援鍵盤、取消及既有工作區高度保存；版本更新保留展開與高度。手機維持無拖曳把手布局。

`tests/browser_wiki_results.py` 隔離 Chrome 11 項檢查通過，包含首次失敗恢復、__pending 空圖、整理中發布、停止保留、真實滑鼠拖曳邊界、鍵盤持久化與語言。`tests/browser_wiki_layout.py` 48 項既有實體交互／手機檢查通過。測試使用合成資料，無正式模型呼叫。更新與先前 root 閱讀入口一起建置待部署；未中斷正式整理。

## 2026-11-09：目前處理樹的閱讀入口

工作狀態提供「查看第 N／總數棵新聞樹」入口；以 job 的凍結 graph_selection 成員回到 News，高亮整樹並優先納入渲染，其餘變暗。只是閱讀，不提交 plan／模型工作、不修改 News 關聯設定。畫面明示「成員為工作快照、連線依目前新聞設定」：舊工作沒有完整樹邊快照，不假冒舊邊精確重播。不同股票或未載入／隱藏來源造成成員缺漏時拒絕跳轉，保留原頁。空白點擊退出，拖動及背景連線刷新保留；點另一新聞恢復一般選取。此暫時高亮不保存為新的 Wiki 工作樹。

已完成 evidence revision 跨模型／方法／篇數／News edge 設定重用，改分組不刪除舊 Wiki 知識，也不自動重新推論舊觀點。新內容版本／新增新聞仍可處理；已完成文章可能再次作脈絡，未完整發布的樹仍可能重做分段。這次不改去重與發布記帳，也不承諾零重複或全域最少 token。

驗證：`tests/browser_wiki_root.py` 隔離瀏覽器直接點 root 入口，覆蓋成員高亮、閱讀不提交工作、錯股票、缺成員、語言與互動；`test_wiki.WikiTests.test_switch_model_and_prompt_does_not_reextract`、`test_wiki_forest`、`test_wiki_root_budget` 共 11 項通過。正式部署狀態另外核對；不可為更新閱讀功能而未告知就中斷在途模型。

## 2026-11-09：medium root 過早逾時

實際 GOOGL 兩次 root 工作均在第一段（12 篇、整樹 36 篇／4 段）約 120 秒後 failed，錯誤為 `The operation was aborted`，不是正常完成。橋接按 reasoning_effort 給 medium 120 秒，與批次結構化輸出負擔不相符；改為所有 Wiki 呼叫共用 600 秒上限，保留 640 秒 socket 邊界，明確區分逾時／取消。不改模型、分段、日期或 coverage，不自動重試。

虛擬時間直接驅動 createWikiCompiler：medium 12 篇跨 120 秒、600 秒終止原因／模型槽釋放兩項先失敗後通過；`node --test tests/chat-wiki.test.mjs tests/chat-service.test.mjs` 共 11 項通過，含取消與晚回覆。未以正式模型重新執行，不保證任意輸入均能在 600 秒內完成。

## 2026-11-09：8285c09 文件核對與空資料起點

- `PYTHONPATH=.:tests python -m unittest test_research test_healthcheck`：24 tests PASS（2.605s）。
- `PYTHONPATH=.:tests python tests/browser_research.py`：PASS；隔離 HTTP／Chrome 驗證 query、模型 fixture、來源、即時保存、導覽、owner 拒絕、桌面／手機 overflow，以及進度與完成結果 GET 恢復，不建立重複模型工作。
- 先停止正式服務再按使用者授權清庫；重新啟動 `./run.sh up --non-interactive --tailscale off` 成功。實際 `/api/status` 的 articles／coverage／attempts／snapshots 均 0，`/api/wiki/status` instruments=[]、bridge_ready=true，`/api/workspace`={}，`/api/snapshots` snapshots=[]。
- 清除 58 個 DB／sidecar（含備份），1,642,643,456 bytes；受保護憑證清理前後雜湊相同。啟動後出現新空 DB 屬正常行為。
- 以上不代表真實來源搜尋或付費模型內容品質完成驗收，也未清除使用者瀏覽器 localStorage。手動 smoke 路線與冷啟動邊界見 [SMOKE_TEST](SMOKE_TEST.md)。

入口：[PROJECT_MAP.md](PROJECT_MAP.md)。測試使用隔離 fixture／暫存 DB，不應改寫使用者的 data/news-atlas.sqlite3。

## 2026-11-07：跨步驟互動驗收與可見等待狀態

額外截圖回歸：背景 News settings paint 原先會覆寫 Wiki 頁右上角的設定名稱；已限制 News 只更新自己可見時的共用入口。

本輪由使用者要求自行操作整段 UI，依「入口 → 等待 → 成功／失敗 → 切換再回來」驗證，並非只量按鈕事件。實際 Chromium 滑鼠／原生 select 鍵盤；慢回覆、錯誤、寫入／模型動作使用隔離 fixture。正式讀取另以 `tests/browser_live_interactions.py --url <網址>` 驗收，攔截工作區偏好 POST 並拒絕非允許寫入，不測試付費模型內容品質。

| Given／When | Then／證據 |
| --- | --- |
| L1 頁直接切 L2，研究側欄未開，runs 慢回覆 | 主圖旁即時顯示讀取狀態；先紅後綠 `browser_research.py` |
| L2 尚在讀取就打開研究表單 | 清除已被新導覽取代的主圖 loading，不留下永久轉圈；隔離及正式慢回覆操作驗證 |
| 沒有 L2／runs 503 | 無研究指向研究問題入口；錯誤在主畫面顯示，重試後恢復；不是要求重做 L1 |
| Wiki 開啟後背景新聞設定重繪 | 右上角仍稱 Wiki 設定、點開 Wiki dialog；`browser_research.py` 先紅後綠 |
| L2 讀取在途切回 L1／歷史版本／其他股票 | 舊回覆不得改回 L2；研究讀取同時核對序號、股票、層與當前請求 |
| 點慢快照、連點、失敗再試 | 狀態與按鈕 busy 即時可見，同按鈕一請求；原圖保留、失敗釋放控制，可重試 |
| 先選慢快照再選快快照，舊回應晚到 | 保留最後所選快照；讀取途中啟動新搜尋也不以舊快照覆蓋新搜尋 |
| 搜尋／關聯等待時切視圖、來源，停止後晚回覆 | 保留資料且狀態可解釋；不復活取消工作，GPU 預算與全資料量分離 |
| 浮動工具收合／拖動／展開、時間軸與分類入口 | 實際指標可操作、工具遮蓋時先收合；tooltip／顏色／縮放連動正確 |
| L2 建立、來源鏈、live 保存／更新、跨股票返回 | 共用圖及原 job，不重複付費；新 owner／歷史範圍隔離 |
| Chat 與語言／行情／工作區恢復 | 使用目前選取；晚連線、取消／錯誤、重連及雙視窗語系一致，跨乾淨設定檔保存 |

已執行：`browser_user_journeys.py` 33 checks PASS；`browser_native_controls.py` 23 checks PASS；`browser_wiki_layout.py` 48 checks PASS；`browser_research.py` 新增 L2 慢／空／錯誤重試、晚回覆場景與既有流程 PASS。`browser_workspace.py`、`browser_chat_language.py`、`browser_chat.py`（未加 --live）、`browser_detail_language.py` 通過；22 個 Node suites 通過。前兩個 Chat／detail 腳本仍含 runtime API 與程式點擊，因此不把其全部檢查稱為物理滑鼠操作；新增正式 journey 使用真實 CDP input。

測試修正而非產品錯誤：舊新聞測試空 ticker 被目前必填股票契約拒絕；native 腳本硬寫 google-chrome 且缺現行 preview 串流 fixture；Chat 在舊 workspace 已有節點時提早認定新快照完成；CDP DOM object 不能當 Python 真值等待，需回傳布林。現已用有效 ticker、既有 Chromium、正確路由／真正完成狀態、pointer hit test；浮動工具遮住入口時先實際收合。首次失敗未計為通過。最早兩次 Chat 探測未隔離 workspace POST，可能保存 UI 偏好；最終版本已在 reload 前安裝 guard，未送出模型對話。

原始失敗與最終日誌位於 `/tmp/wiki-interaction-audit/`；L2 新回歸為預設流程的一部分，不依賴額外環境變數。沒有後端／schema 修改或資料刪除，未重跑完整 Python backend suite。正式部署及最後頁面驗證另記，不能用 fixture 宣稱正式服務已更新。

正式交付：程式 `8480627`／`609f404` 已推送 llm_wiki。於所有 Wiki／Research 工作無 running 的提交空檔停止舊容器，2026-11-07 08:19:46 UTC 啟動新版且 healthy；`app.js`、`i18n.js`、`wiki-view.js`、`research-view.js`、`relation-settings.js` 的實際 HTTP 資產逐位元組符合本地。GOOGL 原工作 `cb7b2bbc72bf4b68b243532033e4ef54` 接續 running，v439／done61；模型、high、凍結 universe／settings／selection／strategy 與原私有紀錄一致，沒有為驗收新增模型工作。原映像 `news-atlas:pre-interaction-20261107` 可回退，沿用現有 DB，不覆蓋新增成果。等待程序曾為納入新發現的修正而撤回；上述一批只在提交空檔更新服務，後續導覽狀態補驗另記。

正式 Chromium `browser_live_interactions.py --url https://ubuntu.tail9e662c.ts.net:8765/` 於 08:19–08:21 UTC PASS：13 項流程核對，包含 News／Timeline、縮放、預算與完整資料量、設定、Wiki 節點／分類、歷史／最新、L1/L2、L1 忙碌提示、返回 News、1681px／390px 無橫向溢出。5 次主入口量測 142.9–1034.1ms；17 次偏好寫入被隔離，model actions=0，無未處理 JS 錯誤／非允許寫入。結果 `/tmp/wiki-interaction-live.json`，正式桌面／窄版截圖 `/tmp/wiki-interaction-1681.png`／`wiki-interaction-390.png` 已目視核對。窄版是 Chromium viewport 模擬，未測實體手機、其他瀏覽器及無限制負載；這些樣本不是永久兩秒 SLA。沒有以正式帳戶重做付費研究或聊天語意品質驗證。

最後補驗：預設 `browser_research.py` 已包含背景 News paint 不改 Wiki 設定標籤的紅綠回歸，完整流程再次 PASS；`test_relation_settings.cjs` 再次通過。新增 UI 檢查器無命中，37 份 spec 本地連結／必備入口與 diff whitespace 通過。其餘已列 suites 為本輪前面實際執行的結果，不聲稱每次單行修正後重跑全部測試。

最後導覽邊界補驗：`navigation-red.log` 以實際 select／按鈕操作重現「L2 runs 讀取中開研究表單」殘留主圖 spinner。`ca7c47a` 在新導覽開始時清掉已失效提示；預設 `browser_research.py` 全流程通過（`navigation-final.log`）。補丁於 08:24:53 UTC 再次在無 running 模型的提交空檔部署，healthy，所有變更 HTTP 資產一致；GOOGL 同 job v441／done71 接續 running，原凍結設定保留，私有核對 `data/private/wiki-feedback-20261107/interaction-final.json`。

最終正式 `browser_live_interactions.py` 15 checks PASS，新增慢 L2 讀取及開表單清除舊轉圈；5 次入口回饋 132.9–1044ms，18 次偏好寫入隔離，model actions=0。日誌 `/tmp/wiki-interaction-audit/live-final.log`，最新 JSON `/tmp/wiki-interaction-live.json`；前次 13 項報告保留 `/tmp/wiki-interaction-live-initial.json`。此前明載的測試與截圖限制仍適用；修正及證據均推送 llm_wiki。

## 2026-11-07：Wiki／L2 按鈕兩秒內回饋

驗收時間定義：由真實滑鼠 click 到處理狀態／目標畫面已成立，再跨一個 animation frame 確認有繪製機會，門檻 2000ms；不把下載、讀圖或模型全部完成視為兩秒 SLA。這是本機 Chromium 樣本，不能保證所有硬體／網路永遠低於門檻。

正式 Tailscale 網址先操作重現：進入 Wiki 約 72ms 顯示載入；延遲唯讀 Markdown 回應 3500ms 時，舊匯出按鈕超過 2 秒沒有回饋。補上共用按鈕處理態（文字、spinner、aria-busy、禁止重複請求、失敗復原）；停止按鈕輪詢保留 DOM，確認取消後不接受更舊的狀態／圖讀取。研究入口是導航，讀取未完成也能切股票；保存／刷新才鎖住發送按鈕。設定錯誤保留於尚未關閉的對話框。

| 行為邊界 | 真實網頁操作驗證 |
| --- | --- |
| 開始整理，plan 尚未回覆 | 立即核對範圍狀態；雙點一個 plan，無過早模型 job |
| 匯出三輪與失敗；停止維護／停止工作；套用設定與失敗 | 延遲超過 2 秒仍明示 busy，雙點單次請求；成功／失敗可見且可重試 |
| 停止已成功，舊 jobs 回覆晚到 | 停止提示及已保存圖譜保留，不重新顯示 running |
| 觀點與來源讀取 | 點可見按鈕立即顯示 loading，回覆後明細／外部連結可用 |
| L2 建立／保存／更新，延遲 POST 2500ms | 真實隔離 HTTP＋Chromium 點擊；立即 busy，完成後保存／沿用結果 |
| 研究資料載入中快切股票 | 不鎖住導航、不混用不同股票結果；原佇列續用 |

`browser_wiki_layout.py` 最終 48 checks PASS，包含物理滑鼠、連點、慢回應、錯誤重試、晚到 poll、桌面／手機；其中 API 回應受控，不使用正式模型。新增的按鈕最終 12 次量測約 22.1–33.0ms（已跨過繪製機會）；觀點測試先因在 200ms 側欄動畫移動中點錯位置失敗，修正 driver 等 elementFromPoint 命中實際可見按鈕，不用程式 click 冒充。`browser_research.py` 隔離真實 HTTP／模型 fixture，建立／保存／更新三次量測介於 16.9–21.5ms，完整流程 PASS。22 個 Node suites、兩份 JS 語法及 diff 檢查通過；本次沒有修改 Python 後端，不重報前輪完整 Python suite 為本輪測試。

`tests/browser_wiki_live_feedback.py --url <服務網址>` 提供正式頁面的唯讀重複點擊驗收：隔離工作區偏好寫入、保留模型工作，只讀 Markdown，沒有開始／停止正式模型。以 `/usr/bin/python3` 使用既有 websocket-client／Chromium；導覽、設定開關、研究開關及匯出三輪；結果 `/tmp/wiki-live-feedback.json`。正式部署後的結果另記於本節，不能用隔離 fixture 宣稱正式全部操作通過。


正式部署與驗收（08:03–08:06 UTC）：程式 `066d10b`、量測修正 `8b11ec3` 已推送；於所有 Wiki／Research 工作無 running 的提交空檔停止舊容器，08:03:14 UTC 啟動新版且 healthy。三份正式 HTTP JS/CSS 與本地逐位元組相同；GOOGL 原工作 ID 保留，v429→v433、done35→43，部署後 running；model／reasoning_effort／graph_universe／graph_settings／graph_selection／strategy 與私有部署前紀錄相同，未新增測試模型工作。沒有資料遷移或刪除。舊 image `news-atlas:pre-feedback-20261107` 可回退；不需還原 DB、不得覆蓋新成果。曾嘗試直接替換靜態檔案，被容器 read-only rootfs 拒絕，沒有變更檔案；故改用上述安全 image 部署。

正式 Chromium 於 `https://ubuntu.tail9e662c.ts.net:8765/` 完整三輪 PASS：22 次導覽／設定／研究／匯出點擊回饋 84–1314ms（含繪製機會），最大 1314ms；三次 Markdown 人為延遲 3500ms，2.1 秒後仍 busy，重複點擊未重複請求，完成無錯誤。15 次工作區偏好 POST 由測試隔離，模型 action=0；結果 `/tmp/wiki-live-feedback.json`、畫面 `/tmp/wiki-button-live.png`、log `/tmp/wiki-live-feedback-guarded.log`。開始／停止／保存等寫入動作由上列隔離瀏覽器驗證，沒有在正式服務中停掉使用者工作；此結果不等於所有按鈕在所有裝置／負載永遠達標。

第一次正式三輪雖完成時間量測，報告因 preload 未安裝而 ReferenceError，不能列為完整通過或聲稱偏好寫入被隔離。測試補 `Page.enable` 及操作前 guard，重新完整執行後才取得上述 PASS；第一次只有導航／下載，可能保存 UI 偏好，沒有模型開始／停止／設定提交。既有 48 項 Wiki、L2 流程及 22 Node suites 不因純測試 preload 修正重報為再次執行。37 份 spec 連結與必備入口檢查通過。

## 2026-11-07：同一分類來源與穩定下拉選單

| Given／When 邊界 | Then／驗證 |
| --- | --- |
| 一個群有兩個模型標籤，其他群待分類／未歸類 | 選單、柱狀圖與列表以同一群索引計數，多標籤各一次；不退回舊財務分類 |
| 點柱狀圖，再開原生下拉選單 | 同步圖譜與明細；沒有額外 plan/jobs；工具列及畫布幾何不變，沒有第二浮層 |
| 新增分類詞但舊詞定義完整不變 | 重用原 assignment 和 taxonomy revision，L2 檢索同樣重用；新增詞記未評估；enqueue unchanged |
| 修改舊詞定義／查閱升級前 snapshot | 定義變更不套用舊分類；歷史仍使用原 taxonomy，不借未來知識 |
| 沒有噪聲或查核 assignment | 保持零筆；未分類不能冒充錯誤新聞 |

`test_wiki_taxonomy_view.py`：先 2 failures／1 error 重現，修正後 3 tests OK，另補 L2 lookup 斷言通過。Wiki focused 77 tests OK；完整 `python3 -m unittest discover -s tests -q` 304 tests／61.177s／OK（既有 ResourceWarning 不隱藏）。`browser_wiki_layout.py` 真實 Chromium／pointer 34 checks PASS，含桌面與 390px 版面；`browser_research.py` 真實隔離 HTTP／Chrome 流程 PASS。第一次使用 conda Python 缺 websocket-client，改用原已安裝依賴的 `/usr/bin/python3`，未安裝新依賴。瀏覽器使用隔離 TSLA fixture，不等於正式模型語意驗證；正式工作仍限 GOOGL 一個月。

一次 UI detector 指到已移除巢狀 topic 樹的舊 border 樣式；確認無使用者後刪除。桌面／手機實際截圖檢查與最終補驗列於交付紀錄。未要求模型為新增詞重算全部歷史。

正式交付補驗：34 項瀏覽器檢查再次通過，桌面及手機選單在視窗內；移除的巢狀 topic 樣式無其他引用。升級 CLI 首次 POST 因缺少 Origin 被同源保護拒絕（403，沒有 taxonomy 寫入），補上合法同源標頭，不放寬伺服器權限。新增 `test_wiki_taxonomy_upgrade.py` 真實隔離 HTTP 測試先失敗、修正後 1 test OK，驗證 preview 不寫、apply 一版、repeat unchanged，零新 jobs；此測試是上述 304 項完整回歸之後的追加 focused 驗證。

部署程式 `0b5915c` 已推送 llm_wiki，於所有 DB 沒有 running 模型工作時持寫鎖停止，再以 healthy 新容器啟動；HTTP 的 JS/CSS 與 container 的 classifier/research/store 檔案逐位元組相同。升級腳本在主機執行，七個已有有效版本的 Wiki 各增加兩術語；第二次全數 unchanged，沒有復活已停止工作。沒有版本的輸入草稿 DB 未作遷移。術語舊版及工作設定備份、升級收據及驗證在 gitignored `data/private/wiki-taxonomy-20261107/`，舊 image `news-atlas:pre-taxonomy-chart-20261107`；資料未刪除。

07:41 UTC 實際 API：GOOGL 月圖 v425，1748 nodes／750 觀點群，99 個標籤 membership；TSM 同月圖 v11，127 nodes／51 群、32 個標籤 membership。這是實際已有分類的計數，不是新增兩詞已完成全量評估。GOOGL 67 個既有 assignment 保留原版本，結構預檢 ready／quick_check ok，13943 articles／2216 nodes／1425 edges／425 versions。原工作 `cb7b2bbc72bf4b68b243532033e4ef54` 持續 running、done 21、4 receipts，model/high、凍結 universe／selection／settings／strategy 與部署前相同；舊分類工作同 ID 36/694 queued，未因詞彙升級重排或增加付費工作。GOOGL／TSM graph GET 分別約 2747／1365ms，僅本機樣本；新標籤內容品質尚未作獨立語意驗收。

## 2026-11-07：GOOGL 資料先行與月範圍維護

先執行 `python3 scripts/wiki_data_audit.py --instrument NASDAQ:GOOGL`：正式資料庫 schema 1、quick_check ok，13943 article revisions／421 versions／2164 nodes／1373 edges，文章 hash、引用 span/hash、端點及版本關係均無錯誤。939 個知識節點缺舊版未記錄的 opinion_metadata、283 缺翻譯，標為 legacy；保留原文、ID、日期與模型成果，不虛構補齊。node.scope 是模型的研究適用描述，不應誤當必須等於 EXCHANGE:TICKER 的股票欄位；股票隔離核對 DB metadata 與 edge.instrument_id。

正式 GOOGL 以 SQLite backup 保存在 gitignored `data/private/googl-month-20261107/backup.sqlite3`；另在 staging 副本驗證補分類清單，沒有先在正式 DB 亂改格式。UTC 2026-10-07→2026-11-07 共 2760 篇（Google 1063、Yahoo 1167、Massive 530），921 已抽取／1839 待處理；月內 694 個舊觀點群待補分類。僅計目前已取得來源，不表示供應商全年／月新聞完整。所有資料前置檢查完成後才執行本輪 BDD。

| 場景邊界 | 驗證 |
| --- | --- |
| 相容舊版缺 metadata／翻譯 | audit ready、列 legacy，節點原文逐列不變 |
| 來源被篡改、錯股票、未來 schema、缺 DB | 預檢失敗、不猜修補、不建立空庫 |
| 月首／月底、前一天／後一天、未知日期、跨 UTC 時區 | 只將區間內證據所屬觀點排入分類；未知不混入 |
| 同日期雙次開始／改成年度範圍 | 同工作重用；活動中的不同範圍拒絕，不偷偷擴大 |
| 新聞已完成、僅缺分類 | plan 日期傳入分類並保存新範圍，不增加 extraction |

本輪新增／修改測試位於 `test_wiki_data_audit.py`、`test_wiki_classifier.py`。集中 11 tests OK；完整 `python3 -m unittest discover -s tests`：294 tests / 68.429s / OK（既有 ResourceWarning 保留，無失敗）；文件連結及 diff whitespace 通過。隔離測試仍可用 TSLA fixture 驗證協定；正式維護驗收只用 GOOGL 一個月，不啟動其他股票。原始資料預檢不等於事實審查或完整付費模型驗收，正式執行結果另記。

實際啟動紀錄：公開 API 核對同一月範圍 2760／921 重用／1839 pending，Graph root 共 793 棵；以 gpt-6.1-sol/high、update、continuous=false 開始固定月內補足與 694 組舊分類。既有 TSM 為使用者 cancelled，未復活。Wiki 工作區已保存 GOOGL、精確日期與同一 universe，保留面板布局；原設定留私有備份。開始工作不等於整月完成，需以後續發布／receipt 判定。

首次正式 plan 約 155 秒；graph cache miss 記錄 87753.41ms（其中關聯 compute 86780.10ms）。檢查發現每棵 root 都重建鄰接索引，因此共用同一次準備的索引。正式 cache 的唯讀重播，包含取新聞與全部 root 準備但排除 relation build、cache decode、HTTP：0.343 秒，2760 targets／793 roots，完整 forest 與原 plan 相等。這不是端到端延遲保證。多 root／空鄰接索引共享、完整 coverage 及瀏覽器 mixed/separate trace parity 測試通過；本次 focused forest/API 16 tests / 9.533s / OK，Node exploration assertions PASS。 最終完整回歸（建置結束後單獨執行）：295 tests / 48.650s / OK。

本次沒有 schema migration／刪庫；程式回退可用 `news-atlas:pre-googl-month-20261107` 搭配現有資料，但舊版補分類不具月範圍限制，回退後不可直接啟動分類。還原 DB 備份會失去之後新增成果，須先停止工作並確認需要，不能拿舊備份覆蓋正常增量資料。

## 2026-11-07：Wiki 503／單一整理入口回歸

故障證據：正式服務 log 的 `GET /api/wiki/jobs?instrument=NASDAQ:TSM` 回 503，堆疊位於 WikiStore 初始化 executescript，錯誤 `database is locked`。隔離第二 SQLite 連線持有 BEGIN IMMEDIATE 時，舊路徑可重現失敗；修正後同一 HTTP jobs 讀取成功，不需釋放 writer。TSM 正式庫 read-only quick_check 為 ok；這不是歷史新聞內容正確性的保證。

| Given／When 邊界 | Then／自動驗證 |
| --- | --- |
| 已初始化庫正在由另一連線寫入；使用者查狀態 | GET jobs 200，開庫純讀；`test_wiki_responsiveness.py` |
| 重複讀同股票覆蓋；之後提交設定變更 | 未變更不重掃，提交後失效；同檔案的 coverage test |
| 沒有新新聞但觀點缺分類；明確按開始 | 仍排分類、重用舊 L1；`test_wiki_classifier.py` |
| 進頁或慢 poll；反覆點主按鈕 | 進頁零 plan、輪詢不疊加、準備態立即顯示、僅一份 jobs；`browser_wiki_layout.py` |
| 第一次 graph 503 後離開再進 | 錯誤可見、重進恢復且不啟動模型；`WIKI_RESPONSIVE_SCENARIO=retry` |
| 保存 Claim 篩選後重新掛載 | 控制與圖形一致，一次 graph GET；`WIKI_RESPONSIVE_SCENARIO=restore` |
| 新研究、查看來源、保存 live、切換頁面 | 真實 HTTP／Chrome 研究回歸；`browser_research.py` |

本輪瀏覽器：retry 31 checks PASS、restore 30 checks PASS；research real HTTP/Chrome PASS。瀏覽器使用隔離資料、可控 API 回應／模型 fixture，包含實際 pointer 點擊、桌面與 390px overflow，不等於對正式模型做付費驗收。新增 HTTP／cache 3 tests、classifier 6 tests 先各自通過；完整 `python3 -m unittest discover -s tests`：289 tests / 133.543s / OK（有既有測試連線 ResourceWarning；無失敗）。部署已於 2026-11-07 06:42 UTC 完成：L1 與 research_jobs 都沒有 running 時持有 DB 寫鎖停止容器，再以新版 image 啟動。未中斷在途模型。`node --check dist/wiki-view.js`、spec 路由驗證、diff whitespace 通過。一次 UI detector 無命中；獨立 reviewer 的兩項 findings 均 resolved，documenter 確認沒有新的設計系統規則。

正式驗證：container healthy；HTTP 提供的 wiki-view.js 與本地完全一致，容器 compiler.py／store.py 位元組也相同。`GET /api/wiki/status` 317.7ms、TSM jobs 三次 425.8／1328.5／408.7ms，全部 200（本機小樣本，非效能 SLA）。同一 TSM job 重啟後 running，done 22→62、version 10→11；原 model/high、Graph root、日期 2025-11-06→2026-11-07 及凍結圖範圍完全相同。quick_check ok。新容器觀察期間無 database-is-locked；啟動時有一筆已斷線客戶端的 BrokenPipe，handler 在已送出 200 後嘗試寫 503 並再次失敗，因此 log 留有一筆 503，不能聲稱完全無 503 紀錄。其後實測 graph/jobs 皆為 200；本輪未改通用斷線例外處理。測試不新增付費工作，既有使用者佇列正常接續。程式修正已推送 `1457de8`（llm_wiki）；本段為部署證據補記。

原有 11 個 Wiki DB 已以 SQLite backup 保存到 gitignored `data/private/wiki-responsive-backup-20261107/`，舊執行 image tag 為 `news-atlas:pre-wiki-responsive-20261107`。本次沒有新 schema migration，不刪資料。回退優先使用舊程式/image 與現有 DB；如要還原備份需先停工作，確認接受備份之後新增成果的損失，不能自動覆蓋較新 DB。

## 命令

```bash
python3 -m unittest discover -s tests -v
for test in tests/*.cjs; do node "$test" || exit; done
node --check dist/app.js
python3 spec/scripts/verify_docs.py
```

完整 suite 的啟動器 TTY 測試會取得主機 8765 啟動鎖；不要與 `run.sh build/up` 並行，否則會測到真實啟動器佔鎖而非產品回歸。2026-11-07 的首次 295 項 run 因此有 1 項失敗，Docker build 完成後才重跑；不可把這次失敗隱去或改弱鎖保護。

一般單元測試不需網路／Massive key。部分 Python API parity 測試呼叫 Node，因此完整測試需要 Node。不要把通過 mock 測試宣稱為 Massive 帳號實際授權成功。

## 依改動選測試

| 變更 | 優先檔案 |
| --- | --- |
| 標準化／來源／快取／HTTP | [test_server.py](../tests/test_server.py)、[test_source_workflow.py](../tests/test_source_workflow.py) |
| Swagger／API／排名一致性 | [test_api.py](../tests/test_api.py) |
| 分類及快照欄位 | [test_channels.py](../tests/test_channels.py)、test_api.py |
| 混合／分組／來源切換 | [test_graph_view.cjs](../tests/test_graph_view.cjs)、[test_stream.cjs](../tests/test_stream.cjs) |
| 深度、排名、多樹 | [test_exploration.cjs](../tests/test_exploration.cjs)、test_api.py |
| 光暈／材質／同步 | [test_glow.cjs](../tests/test_glow.cjs)、[test_glow_sync.cjs](../tests/test_glow_sync.cjs)、[test_presentation.cjs](../tests/test_presentation.cjs) |
| 吸附／拖拉／Ctrl 平移 | [test_interaction.cjs](../tests/test_interaction.cjs)、[test_sticky.cjs](../tests/test_sticky.cjs) |
| 時間軸／日期 | [test_timeline.cjs](../tests/test_timeline.cjs)、[test_dates.cjs](../tests/test_dates.cjs) |
| 輸入與偏好保存 | [test_search_draft.cjs](../tests/test_search_draft.cjs)、test_stream.cjs |
| 篩選框拖曳／收合 | [test_source_panel.cjs](../tests/test_source_panel.cjs) |

## 真實快取瀏覽器回放

```bash
python3 tests/browser_runtime_search.py /tmp/graphnews-runtime-regression.html
```

[產生器](../tests/browser_runtime_search.py) 只讀目前本地 NVDA memberships，各來源最多取 800，再以真實快取建立離線 HTML；需要 DB 及已有 NVDA 資料，不自造替代資料。用 WebGL 瀏覽器開啟，檢查 `document.body.dataset.qa`。

目前腳本實際測 IPO、三來源、完整節點保留、spinner／成功提示、零筆命中、Enter 隔離、無網路／graphData 寫入及光暈像素、實際 WebGL 半徑變化、12 個月刻度、相機不變、密度格同步森林與縮放按鈕。腳本開頭部分描述可能仍寫 robot，應以實際測試程式為準。日期目前固定為 2025-10-28 至 2026-10-28；跨日期／資料環境需明確更新測試條件，不能無條件把它當 live search 驗證。

回放會在 /tmp 產生含真實新聞的檔案，不要提交這些 HTML 或 DB。先前 session 的 /tmp 其他 QA 腳本不是專案依賴，不保證存在。

## 互動驗收的判定

除了截圖，還要核對操作前後節點 ID／數量／物件、graphData setter 次數、來源選擇、相機、draft 值及網路請求。尤其圖內搜尋不能觸發左側取得搜尋。實際重整檢查 localStorage 還原，不能只用同一頁變數假裝 reload。

文件修改只需本地連結／結構及內容查核；不必為純 spec 更新跑 live provider、改 DB 或重啟服務。

日期大小與時間軸森林：`node tests/test_time_focus.cjs` 檢查 UTC 距離、未知日期、月刻度、跨分類 trace、兩種 SVG renderer 的深度漸層；`test_stream.cjs` 檢查 runtime 物件保留、開關及 hidden-root 快照還原；`test_source_workflow.py` 檢查日期設定 DB roundtrip 及非法輸入。

鐘形增益：`node tests/test_time_lens.cjs` 驗證舊 Gaussian 相容、局部塑形不改另一側、倍率界限、profile 還原、復原／重設、拖曳偏移／反向／取消／鍵盤、投影遠近補償及 geometry 保留。真實快取 browser replay 也測任意曲線段、localStorage 保存、已移除參數滑桿、快照 profile、畫面投影半徑一致及原 graph/camera 不變。

啟動器：`bash -n run.sh`、`python3 -m unittest discover -s tests -p test_launcher.py -v`。包含真實 PTY 左右鍵／Enter、模擬 port 占用、取消不綁定、競態重新選擇、Tailscale 狀態／巢狀 Serve／Funnel 解析、代理 URL 與失敗／中斷清理。單元測試不更改真實 tailnet；實際 TCP/Tailscale 連線需在允許監聽 socket 的主機驗證。

首頁初始化回歸：

```bash
python3 -m unittest discover -s tests -p test_server.py -k every_script -v
python3 tests/browser_startup.py /tmp/graphnews-startup.html
# 模擬時間曲線資源缺失，搜尋／語言／問號仍必須可用
python3 tests/browser_startup.py /tmp/graphnews-startup-degraded.html /time-lens.js
```

用 WebGL 瀏覽器開啟產物，檢查 body.dataset.qa。HTML／JS 由實際 HTTP Handler 取得（無需 socket）；搜尋供應商以空結果串流隔離，這是初始化／事件回歸，不代表即時上游新聞可用性。真實快取回放也使用相同 Handler 載入資源，不再從檔案直接嵌入 JS 繞過靜態路由。

測試不能只記「通過」：變更摘要寫入 [CHANGELOG.md](CHANGELOG.md)，事故的失敗證據、修復、實測與未驗證項目寫入 [啟動事故紀錄](references/bugfix-20261029-frontend-asset-startup.md) 等 references。新 JS 必須跑實際 Handler 資源檢查與正常／缺模組兩種瀏覽器啟動情境。

本輪追加：`test_regions.py` 測共享版區／cache key、同 URL 跨地區與併發 origins、SQLite 3→4 相容；`test_credentials.py` 測重啟沿用、權限、錯誤輸入、HTTP/DB 不洩漏；`test_key_persistence.cjs` 測在途保存與忘記順序。browser_startup 同時量測兩面板收合 36px、移動／展開、不同寬度下圓點比例、Quick range、地區標示／提交。真實快取 replay 包含純水平調寬且另一側不變，以及收合兩面板不改 graph。


Edge 定義回歸：`python3 -m unittest discover -s tests -p test_relation_settings.py -v`、`node tests/test_relation_settings.cjs`。實際 HTTP assets／API 回應的離線瀏覽器回放：`python3 tests/browser_relations.py /tmp/atlas-relations.html`，以 Chrome 開啟，body.dataset.qa 應 PASS。涵蓋單一套用／spinner／progress、孤立點、同一 3D node 物件、roots、快照 metadata、失敗保留及每條線的證據。所有 fixture 使用隔離測試資料，不寫正式 DB。


原生瀏覽器互動回歸：`python3 tests/browser_native_controls.py`（需 google-chrome 與測試用 websocket-client）。以 CDP Input 真正派送滑鼠／鍵盤，不使用 element.click() 代替：兩工具收合→點開→拖曳→再點開、單一套用、tooltip 顯示／靜止淡出／移動恢復必須全 true。舊 synthetic smoke 未涵蓋 pointer capture click retargeting 與 select input→change 順序，不能單靠它宣稱這些操作正確。

Docker 啟動器：`python3 -m unittest discover -s tests -p test_docker_launcher.py -v`，含固定專案／互斥鎖、重複 up、殘留清理、失敗清理、外部 port 衝突、不安裝 Tailscale 不問、已有 Serve 沿用／衝突不覆寫，以及 mock PTY 左右鍵確認＋雙 URL。實際部署驗證兩次 up 後容器 ID 不變，測試不得停止其他專案。

資料路徑：`python3 -m unittest discover -s tests -p test_storage_paths.py -v`；隔離資料驗證 WAL、私有檔權限、備份及連結、非空目標拒絕、啟用連結／保存設定失敗復原、缺席磁碟拒絕、其他磁碟篩選及自訂入口。磁碟候選測試模擬掛載，不代表實體外接磁碟已驗證。

跨年回歸：`python3 -m unittest discover -s tests -p test_year_boundary.py -v`，涵蓋來源 UTC 跨年格式、含尾日／排他上限、SQLite 覆蓋、Massive 分頁、RSS 日期參數、全年窗口先行以及完整圖譜保留跨年文章。`test_graph_view.cjs` 驗證前端保留全部 1600 筆多來源文章。原生瀏覽器新增固定密度格、無播放／呈現選單、Channel 右方縮放、完整年份與自訂分類入口。來源現況證據與未驗證範圍見 SOURCES_AND_CACHE。

完整資料與偏好回歸：API 1001 節點重算／快照、3003 筆分類；原生 Chrome 1201 節點時間軸／3D、來源調色盤保存與重設、forceRefresh 舊偏好不恢復。Docker 測試包含英文訊息、網路離線 WARN 與 storage write/fsync。

### Graph recovery and concurrent user journeys (2026-11-02)

Run `python3 tests/browser_user_journeys.py` (Chrome and websocket-client required).
Uses isolated fixtures served through the real handler, real pointer clicks and a real
WebGL renderer. It prints a verdict for each action and exits nonzero on failure.
Covers delayed search/edges, view/source switching while waiting, Apply cancellation,
stale responses, search cancellation and replacement, category/root isolation,
7,106 retained records with an 800-node GPU budget, offscreen article selection,
`WEBGL_lose_context`, reduced-budget reconstruction, failed retry then successful retry.
Screenshot: `/tmp/atlas-user-journeys.png`. No production DB writes or news-provider calls.

`node tests/test_render_budget.cjs` verifies deterministic slicing, retained full data,
priority selection and endpoint integrity. `tests/test_progressive_search.py` verifies
news before edge computation, heartbeat, requested settings and edge failure recovery.
These deterministic fault tests do not establish a universal safe GPU capacity.

`python3 tests/browser_user_journeys.py --no-webgl` disables WebGL in an isolated
Chrome profile. It verifies explicit failure, retained news, available retry and no
replacement renderer. The normal journey verifies cleanup exceptions do not block
3D reconstruction and recovery succeeds once the constructor is available again.

持久圖譜快取：`python3 -m unittest discover -s tests -p test_graph_cache.py -v`。
隔離 DB 驗證獨立 Python 程序重啟命中、完整結果一致、內容／順序／規則／版本失效、
同時請求合併、呼叫者物件隔離、損壞／不可寫快取回退及保留數量／payload 大小預算。
搜尋與 HTTP API 路由仍由完整 Python suite 驗證。快取不代表來源覆蓋已更新。

早期關聯：`test_progressive_search.py` 驗證第一事件已有 warm edges、provider 尚未開始、
來源完成不清空既有線、內容變更端點不沿用舊 evidence；`test_feature_cache.py` 驗證純特徵
內容／定義失效、結果物件隔離與 fetched_at 等 metadata 不被覆寫。

## Chat Agent

`npm run test:chat` verifies session isolation, cancellation, continuation/reset and UI acknowledgements.
`python3 tests/browser_chat.py` verifies the deployed UI in an isolated Chrome profile;
`--live` additionally uses the signed-in model and account usage. See [CHAT_AGENT](CHAT_AGENT.md).

股價混合及詳情語言：見 [PRICE_LENS.md](PRICE_LENS.md)。`python3 tests/browser_detail_language.py` 使用隔離 Chrome、現有快照及僅瀏覽器 fixture，無模型請求。

K 線／視窗分割：`node tests/price-chart.test.cjs`、`python3 tests/browser_price_dock.py`，後者在隔離 Chrome 用 CDP 滑鼠拖曳；使用現有快照及真實 Massive 行情／快取，不寫入正式新聞 DB；可能消耗行情 API 額度。另跑 `tests/browser_user_journeys.py` 檢查工具不遮擋導覽與來源控制。

2026-11-03 驗收：132 項 Python 測試、全部 CJS 測試、Chat session／取消／MCP acknowledgement 測試通過。實際 Chrome 驗證中英切換／紅框、標準化後正負完整報酬 16:1 的實際 mesh 比例、十字線／同步軸縮放不改 time_focus、雙擊還原、正負方向高亮、邊緣停留及巢狀拖出比例補位、保存重載；既有 2,400 節點、WebGL 遺失／重試流程亦通過。這些是隔離瀏覽器驗收，不代表所有主機 GPU 容量。socket 與瀏覽器測試須在允許建立本機 socket 的環境執行。

### 大量節點與重複計算回歸（2026-11-04）

`node tests/test_graph_performance.cjs` 檢查工作數量／cache失效與上限；`/usr/bin/python3 tests/browser_graph_performance.py` 使用隔離synthetic 10k–12k資料與真實WebGL，檢查實際GPU800預設／各預算、DOM100列分頁、Chat跨頁、分類、來源切換與匯出完整性。需Chromium及websocket-client，可指定CHROME_BIN；詳細結果寫在/tmp，不含正式新聞。量測與限制見 [效能紀錄](references/bugfix-20261104-large-graph-performance.md)。

視圖優先建圖：`python3 -m unittest discover -s tests -p test_view_relations.py`、`/usr/bin/python3 tests/browser_view_relations.py`。使用隔離fixture；後者需Chromium和websocket-client。詳見 [驗證與範圍](references/view-first-relations-20261104.md)。

增量配對：`tests/test_relation_cache.py` 驗證持久重用、負結果、內容失效及重選一致性；`tests/test_view_relations.py` 驗證HTTP新算／重用數及分組略過跨來源；`tests/browser_view_relations.py` 驗證完成範圍零請求、快照還原與先前完成組合。

## LLM Wiki

隔離 DB／引用／歷史／成本：`python3 -m unittest discover -s tests -p "test_wiki*.py"`（schema 測試需開發環境 jsonschema）。橋接：`npm run test:chat`。瀏覽器：`/usr/bin/python3 tests/browser_wiki.py`。實作邊界見 [WIKI_RUNTIME](WIKI_RUNTIME.md)。

## Wiki 成本與範圍回歸

`tests/test_wiki.py` 驗證跨模型重用、全局日期擴大補缺、已校正文章去重、舊快照與背景排程競態。`npm run test:chat` 覆蓋分頁模型目錄及讀目錄期間取消不啟動推論；`python3 tests/browser_wiki.py` 驗證動態模型選單、月份／滑桿、全局預覽及手動校正限制，使用合成 API，不消耗模型 token。

2026-11-05 Wiki 修復驗收：193 項 Python 回歸、6 項 Chat/Wiki Node 測試、19 項隔離瀏覽器檢查通過。真實 8765 GOOGL 讀取顯示 24/6814（0.35%），原有 v24 未改寫。經使用者明確核准，將原失敗 Angi/Google 新聞的 title/summary 與最多 12 個節點限定欄位交給 gpt-6.1-sol，在隔離 SQLite 副本完成一次呼叫（15,834 input / 700 output tokens），通過引用／型別驗證，生成兩項有理由的直接營運線索；重跑已完成工作不重算。此測試不是市場預測品質評估，也未消耗正式 Wiki 的工作列帳本。

Wiki 空工作修正驗收：194 項 Python 測試與 22 項瀏覽器檢查通過；包含空畫面恢復已存全局範圍、零待辦不寫設定、運行／額度暫停動畫、隱藏空工作、真實指標拖寬與保存。真實 8765 僅預覽驗證 6814 篇、重用 24 篇、待補 6790 篇；當日呼叫 25 次而目前上限 20，正確顯示未啟動，沒有為測試提高額度或新增模型呼叫。

Wiki 工作介面增補：`tests/test_wiki_workbench.py` 驗證批次逐篇引用、修訂鏈／版本區間、雙語、區間用量、取消與實際重複聯集合併；`tests/browser_wiki.py` 驗證自動核對不推論、完整中英切換、設定及圖表。

2026-11-06 Wiki 互動延伸：234 項 Python、7 項橋接、39 項隔離瀏覽器檢查通過。新增 20 篇批次、精確點選星河／跨股隔離、Apply 取消晚回覆競態、缺漏交易日報酬、圖表縮放拖移／日期綁定／分類明細／漸進式觀點樹。實際 8765 以 GOOGL v351 驗證；部署前後全部 Wiki 資料表內容雜湊一致，未啟動真實推論。

2026-11-06 互動回饋回歸：`PYTHONPATH=.:tests python tests/browser_feedback.py` 使用隔離 HTTP 資產／資料與真實滑鼠，檢查窄視窗展開、不重疊、聊天無複製按鈕、分類保留引用背景、Claim 讀目前 7 天與生成歷史分離。`tests/test_wiki_http.py` 在隔離 SQLite 驗證新快取成熟 3 天／7 天不足及原節點不被改寫。均不消耗模型用量。

本次驗收：235 項 Python、22 組 CJS、39 項既有 Wiki 瀏覽器檢查與 9 項新增回饋檢查通過。部署後 8765 重跑原先失敗的窄視窗／天數案例均通過：GOOGL v360 分類保留 179 個背景端點，共 402 節點／266 線；7 天詳情顯示 3/7 與 2026-11-05 股價日。經使用者確認更新並接續，已備份，重啟前後 11 張 Wiki 表內容一致；按已保存的 20 篇／組等設定接續 578 篇未完成新聞。測試本身沒有模型推論，正式接續為使用者已授權工作。


工作畫面回歸：`tests/browser_workspace.py` 啟動隔離真實 HTTP server 與兩個全新 Chrome profile，驗證 DB 回復、保存／重開、News roots/budget 與 Wiki 模型／日期獨立。`tests/test_workspace.py` 檢查欄位白名單、股票格式、十版選單及雙端引文。`test_wiki_workbench.py` 另驗證進行中的 lexical 20 篇切換 root 精確三篇、晚回覆不寫入、跨新聞索引實際發布與 canonical schema。全部使用假模型，不消耗帳號用量。


驗收與部署完成：241 項 Python、22 組 CJS、8 項 Chat/Wiki Node、48 項 Wiki 瀏覽器與 9 項先前互動回歸通過；兩個全新 Chrome profile 的真實 HTTP 恢復測試通過。已更新 8765 與主機 Chat bridge，備份 `data/private/wiki-workspace-20261106-150223`。兩個股票共 22 張 Wiki 資料表在部署及正式頁面驗收前後內容雜湊一致。GOOGL 保持 v369、gpt-6.1-sol high、lexical 20 篇，原工作已由使用者取消，因此維持停止。隔離正式頁面驗證恢復 89 篇最近七日 DB 新聞、10 個 selectable versions、10 節點星河與 Wiki Chat 連線；唯讀驗收不啟動模型、不保留測試偏好。第一次驗收的暫時偏好已核對後清除，正式控制值仍由原設定 high 恢復。

## 2026-11-06 完整 root 覆蓋與初始渲染回歸

- `test_wiki_forest.py`：沒有手動 root、810 個未渲染／孤立節點、日期外整樹脈絡、重疊去重、分段失敗與續跑、固定批次執行中改 Graph、同股票邊界、後端每棵樹對照 JS 點擊結果（混合／分來源）。使用隔離 DB／模型 runner。
- `browser_render_regressions.py`：隱藏畫布初畫→展開→縮窄、KeyD 後失焦、實體滑鼠左拖旋轉／Ctrl 左拖平移；已先重現 1200 寬燭體與殘留 keyState=2。
- `browser_wiki.py`：51 項檢查，加入無點選 Graph Apply、完整 universe 請求、動畫輪詢不中斷、減少動態效果偏好。
- 完整 Python／CJS／Node 回歸及實際 TSLA 隔離副本、正式 HTTP 瀏覽器檢查另於交付紀錄列出；不為驗收啟動真實推論。

交付驗證：247 項 Python、22 個 CJS 測試檔、8 項 Node 橋接、51 項 Wiki 瀏覽器、9 項先前回饋及兩個新瀏覽器設定檔恢復均通過。正式 TSLA 12 個月 2765 篇來源紀錄，Wiki 2026-10-06～2026-11-06 的 425 個目標由 48 棵樹涵蓋，含 49 篇區間外脈絡；逐棵與 JS 單 root 展開一致。正式 HTTP 預覽相同結果，238 根 K 線最大寬度 1.79 SVG 單位，曲線圓點不再覆蓋圖面。

已部署 8765，備份 `data/private/wiki-root-coverage-20261106-160609`。更新及瀏覽器驗收前後 22 張 Wiki 表與 news/wiki 工作區 payload 雜湊一致；GOOGL、TSLA 均保持停止，沒有真實模型驗收呼叫。

## 2026-11-06 Wiki 分隔版面與選取回歸

`python3 tests/browser_wiki_layout.py` 透過真實 HTTP 資產、隔離資料與 Chrome CDP 滑鼠事件，驗證 header 不重疊、三邊拖曳、圖表尺寸、節點物件／鏡頭不變、拖離再返回仍保留選取、空白點擊解除、飛機單次送出、中英及手機版面。聊天回應為 fixture，不呼叫模型。CDP 拖曳的 mouseMoved 須同時指定 button=left 及 buttons=1；零移動點擊不送多餘 move 事件，以免套件視為拖曳。

`browser_workspace.py` 另驗證全新 Chrome profile 從主機恢復 pane 尺寸；`test_workspace.py` 驗證尺寸白名單、有限數值與範圍。既有 Wiki 與互動回饋回歸仍須通過。

交付：248 項 Python、22 個 CJS 檔、8 項 Chat/Wiki Node、51 項 Wiki 瀏覽器、22 項新版面／實體互動與 9 項先前回饋檢查通過；兩個全新 Chrome profile 還原尺寸通過。正式 8765 以 GOOGL 800 個渲染節點驗證保留物件／鏡頭、798 個無關節點變暗、三個分隔線、滾輪／拖曳保留選取、空白點擊解除及紙飛機位置。模型與偏好寫入在 QA 瀏覽器攔截。

部署備份：`data/private/wiki-layout-20261106-163307`；重啟及正式頁面驗收前後 22 張 Wiki 表、兩個工作區 payload 一致，GOOGL／TSLA 保持停止。瀏覽器驗收的「空白點擊」需先確認密集圖譜未遮住該點；放大狀態下點到暗色節點仍屬節點選取。

## 2026-11-06 浮動尺寸、資料掃描與在線合併

- `python tests/browser_floating_resize.py`：14 項真實指標檢查，包含 SE／NW 角與單邊、固定對角、捲動不移動標題、失焦取消、圖譜資料／時間焦點保留、收合重開、停靠往返及重載。先重現無 resize handles，修正後通過。此測試使用隔離的內嵌前端 fixture。
- `PYTHONPATH=.:tests python tests/browser_live_merge.py`：隔離真實 HTTP／Chrome，執行實際 merge CLI 的 dry-run 與正式合併，確認新股票與原股票版本即時出現、既有選擇及空白新股票選項不被蓋過、News runtime 不變、SVG 外部 use 真的繪製、沒有模型呼叫。
- `browser_wiki.py` 的 51 項回歸檢查掃描／訊號 DOM 在輪詢間不重建，running／停止及減少動態偏好有效。
- `test_docker_launcher.py` 檢查成功 up 實際輸出合併提示，以及有空格 data 路徑的命令可正確解析。

本次 249 項 Python、22 個 CJS 檔、51 項 Wiki、22 項版面及 9 項先前回饋檢查通過；隱藏 K 線／首次展開／實體旋轉回歸通過。35 份 spec 本地連結與必要入口驗證通過；本機 onboarding skill 通過 quick_validate，盤點腳本實際執行成功。沒有為本次驗收呼叫模型或匯入使用者真實 USB。

正式 8765：映像 `85ae8666615f`，備份 `data/private/tools-learning-20261106-171159`。停止原本 GOOGL 工作後，重啟前後 22 張 Wiki 表內容一致；HTTP 新增 JS／SVG 及修改資產與本地逐位元相同，Chat bridge ready，唯一容器 healthy。按原設定接續 GOOGL 的剩餘新聞，TSLA 維持停止；接續會正常發布新版本，不能再要求之後所有 Wiki 表不變。

正式頁面在獨立 Chrome profile 驗證 4,764 篇 News 的浮動尺寸變化、捲動、節點物件／鏡頭／時間焦點不變；Wiki running 顯示已載入的向量圖與掃描動畫。導覽前攔截 workspace POST 與模型／來源寫入，驗收記錄確認 3 次工作區保存被攔截。備份與稍後 workspace 的差異位於選取／鏡頭與 News snapshot；QA 保存已攔截，而使用者原頁仍開啟。未將這些差異直接歸因於測試，未還原覆蓋目前畫面，也不宣稱整段期間 workspace 雜湊一致。

## 2026-11-06 語系、重連與多視窗回歸

```bash
PYTHONPATH=.:tests python tests/browser_chat_language.py
```

使用實際 HTTP 資產與隔離資料、兩個 Chrome profile、三個同 profile 的實際 URL 分頁。Chat transport 可控制連線／回覆／取消確認的完成順序，測初始掛載、sync、reset、中英來回、在途切語系、error、session 過期重連、隱藏頁面、雙向 storage 通知、reload 與冷啟動。斷言已知 UI 不殘留中文，原文、模型／生成設定、範圍、節點物件與鏡頭不變。fixture 三次 turn 均不觸及模型帳號。兩個 red 分別重現原始中文殘留與晚取消確認倒退狀態；同一斷言修正後通過。

保存／同步邊界及已知原因見 [事故紀錄](references/lesson-20261106-language-runtime.md)。這個測試不把獨立 profile 初始化英文誤稱為跨 profile 語言同步，也不以模擬 session 過期代替所有實體網路重連驗證。

驗收：新增生命週期測試通過；249 項 Python、22 個 CJS 檔、8 項 Chat/Wiki Node、51 項 Wiki 瀏覽器、22 項版面及 9 項既有回饋檢查通過；兩個全新 Chrome profile 的工作區恢復亦通過。文件本地連結檢查通過。

正式 8765 已更新至映像 `f0e6c8d97f93`；備份 `data/private/language-runtime-20261106-174752`。重啟前後 22 張 Wiki 表內容一致，五個修改資產與本地逐位元相同，Chat bridge ready、容器 healthy。部署時活動中的 GOOGL 按原設定接續，TSLA 維持停止；使用者之後的設定變更仍可正常生效。

正式服務使用兩個獨立 URL 分頁驗證英文冷啟動、實際 Chat 連線／sync、雙向語言切換、reload 後重新連線及 News／Wiki 返回；所有 UI 斷言通過且無 JS 錯誤。QA 在導覽前攔截 workspace 寫入與模型／來源／設定變更，不送出模型 turn。第一次正式測試沿用小 fixture 的限時等待，未等完整 Wiki 初始化便逾時；改為等待 `show()` 真正完成後再檢查，不改產品結果斷言。正式服務進行中的推論不是 QA 觸發，資料可因使用者既有工作持續更新。

## 多股票 Wiki 輪替

`python3 -m unittest discover -s tests -p test_wiki_fairness.py -v`：兩支股票都有三批待辦時，每輪各處理一批，再輪替；所有文章最終各呼叫一次。重審同工作已完成文章也不重送。`test_wiki_forest.py` 驗證大樹全部分段發布後才讓出，完成覆蓋與去重維持一致。測試使用隔離 DB／模型回覆，不代表正式模型品質或所有來源歷史完整。

## 2026-11-07 缺失 Wiki 端點回饋回歸

`python3 -m unittest discover -s tests -p 'test_wiki*.py' -q`：53 項通過。`test_missing_relation_target_feedback_repairs_only_the_bad_edge` 在舊訊息先失敗，修正後保留有效關聯、只記一次 coverage、兩次 usage 均計入；`test_unrepaired_missing_target_never_publishes_or_credits_coverage` 確認未修正仍有界失敗。真實拒絕提案僅離線重播，沒有為測試呼叫模型或寫正式圖；正式續跑是另行授權的批次操作。

同輪完整 Python 回歸：`python3 -m unittest discover -s tests -q`，254 項通過；文件連結檢查 36 份通過。

部署：在所有 Wiki 工作均無 running 的發布邊界停止舊容器，六股 queued／done 原值保留，無需重送活動推論；重建後 8765 healthy。容器與主機 `news_atlas/wiki/store.py` SHA-256 同為 `17eebe73754948a0a92eb108f829776054ff631304963753486878b8af931390`。TSM 續跑依私有批次紀錄的一次額度進行；此部署驗證不等於後續全部推論已通過。

## 雙層研究與合併邊界（2026-11-07）

- `python3 -W ignore::ResourceWarning -m unittest discover -s tests -p 'test_*.py'`：279 tests OK（新增 L2 inference 語意拒絕、live 重啟不付費重試、時間窗、撤回、候選詞、CAS、合併引用等）。
- `node --test tests/chat*.test.mjs`：9 個 Node 測試檔 OK；`tests/*.cjs` 全部通過。橋接為受控 fixture，不代表正式模型已成功推論。
- `PYTHONPATH=tests /usr/bin/python3 tests/browser_research.py`：真實 HTTP＋Chrome PASS；含建立研究、來源鏈、live 保存、離開在途工作、切股票、圖 tooltip 轉義及 1393／390px 無水平溢出。WebSocket dependency 使用主機已有系統 Python。
- `PYTHONPATH=tests /usr/bin/python3 tests/browser_live_merge.py`：真實 CLI 在 HTTP／Chrome 開啟下合併 PASS，新股票出現在選單、既有版本更新、使用者選擇及 News runtime 保留。
- `test_imported_source_not_known_before_import` 修正前為 FAIL，修正後通過。新版 schema 拒絕、損壞引用拒絕與備份／雙向合併仍通過。
- 新 UI detector 僅報既有 Wiki CSS 的舊 2px border；沒有修改該既有裝飾。獨立 review 的 6 個實質問題已修正，最後舊 await 回應 guard 已補。
- 未驗證：新 L2 正式模型品質、真實行情特徵、跨使用者登入（本版為單人 local owner）。第一版限制與未完長期驗收項詳見 RESEARCH_LAYERS。

部署驗證：11 個 Wiki SQLite 已以 SQLite backup 備份至 `data/private/research-migration-backup-20261107/`，舊映像保留為 `news-atlas:pre-research-20261107`。第一次部署在 AMD 完整提交邊界（version 24、done 371）停止，重啟後同一 job ID 正常 running，既有六個 failed 工作未復活；HTTP JS 與容器 research.py SHA-256 均和主機一致，容器 healthy，模型目錄可讀。沒有為新 L2 驗收呼叫正式模型。最後 UI guard 修正後再次執行隔離 Chrome PASS；關閉測試瀏覽器後的 BrokenPipe 是未完成輪詢連線被關閉，不是斷言失敗。

## 共用 L1／L2 工作區與模型分類（2026-11-07，第二輪）

- `python3 -m unittest discover -s tests -v`：285 tests OK；包含分類補足不重抽新聞、精確 taxonomy revision、未知標籤原子拒絕、queued/running 分類取消保留已發布成果，以及模型分類資料合併重用。
- `node --test tests/*.test.mjs`：9 tests OK；`tests/*.cjs` 全部通過。Chat 真實本機工具路由驗證 selected L2、DERIVED_FROM 與研究 metadata；使用 fixture，不消耗正式模型。
- `PYTHONPATH=tests /usr/bin/python3 tests/browser_research.py`：真實 HTTP／Chrome 驗證共用 3D 實例、實際進度分隔線拖曳、550ms 忙碌說明、L1 忙碌 API 拒絕、保存研究、同股票與跨股票重開接續同一 job、歷史版本隔離、Chat 清除隱藏選取與 1393／390px 溢出邊界。
- `browser_wiki_layout.py`：22 項實際互動 PASS；`browser_chat_language.py`：語言、多視窗同步、重載及發送生命週期 PASS。
- 文件檢查：37 份 Markdown 通過。UI 維持原工作區視覺；未建立另一套 3D／設計系統。獨立 review 發現的版本、選取、工作接續問題均追加行為測試。
- 未驗證：正式模型的新分類品質、巨大分類集合的手動探索及完整手機滾動旅程；本輪沒有為 QA 呼叫正式模型。Tailscale 網頁的 Chat 仍遵守既有本機來源限制，使用本機 `127.0.0.1:8765` 測試 Chat。

本輪部署：SQLite backup 保留 11 個股票資料庫於 `data/private/shared-workspace-backup-20261107/`；舊映像 `news-atlas:pre-shared-wiki-20261107`。同時確認 jobs／research_jobs 沒有 running 後重啟容器與 Chat bridge。8765 healthy；HTTP 的 wiki-view.js、research-view.js、wiki-view.css 與主機逐位元相同，容器 classifier.py、compiler.py、research.py 亦相同。模型目錄可讀取 8 個選項，沒有進行付費推論。11 個 Wiki version 與部署前一致；AMD job 保持 cancelled／done 467，沒有復活使用者停止的工作。

獨立審查最後 verdict 為 ship，範圍是已列出的版本、選取、研究接續與分類取消問題；不表示正式模型品質已驗收。最終 Chrome 回歸 PASS，結束後的 BrokenPipe 是已關閉瀏覽器的輪詢連線。開啟保存研究會保留真正選取的 L1 底圖版本，L2 來源另外明示固定快照，不把歷史底圖誤標最新版本。Documenter 確認普通工作區延伸沿用原設計，沒有新增 DESIGN.md 或另一套樣式規範。

回退：停止工作並保留最新 DB 備份後，可用 `ATLAS_IMAGE_TAG=pre-shared-wiki-20261107 docker compose up -d --no-build` 回到本輪前映像；Chat 主機程式需同步回到前次 commit `c6d3f66`。本輪分類資料為新增研究物件，沒有刪表或重寫既有 L1。不要直接覆寫目前 SQLite；需要還原舊備份時先保留本輪新增成果。


## 2026-11-07：GOOGL 正式發布衝突回歸

- 在資料預檢／備份後，首個正式月工作因舊 context revision 被 CAS 拒絕，version 保持 421；舊程式未保存此次 publish 拒絕的模型輸出／usage，不補造缺失紀錄。
- 停止邊界撞上 failed 與停用 catch_up 分開提交，重啟誤建工作；已用公開 cancel API 停止。這次誤啟動可能消耗模型用量，不能宣稱沒有成本。
- `python3 -m unittest discover -s tests -p test_wiki_revision_recovery.py -v`：4 個 BDD 修正前均 FAIL、修正後 OK。覆蓋當前 revision／歷史保留、相依 Thesis 不帶回舊版、每次 commit 可見性與重啟不重試、CAS 拒絕保留 usage／receipt 且無半套圖或 coverage。
- `python3 -m unittest discover -s tests -q`：299 tests / 68.400s / OK；隔離 fixture，不使用正式模型。既有 ResourceWarning 仍可出現，不算通過的行為證據。
- 真實 GOOGL 備份與首棵月 root 重播：12 context nodes 中 superseded 從 1 降至 0；未改歷史 payload，沒有 schema migration 或清庫。
- 正式修正後續跑以 private report 的同原因一次額度為準；未發布前不得宣稱整月或模型驗收完成。


第二次正式推論在 2026-11-07T07:18:47Z（約 600 秒）以 The operation was aborted 結束，原 CAS 錯誤沒有重現，但此次也沒有發布結果，不能宣稱正式 L1 已通過。失敗後 enabled/catch_up 都為 false、沒有誤建下一份 L1；原圖 v421 保留。月分類另有 12/694 組成功保存，這與新聞 coverage 分開記帳。

容量修正 BDD `test_wiki_root_budget.py`：1／12 不拆、13 拆兩段、44 拆四段；重用證據仍出現在 context，但不被再次算新 coverage。兩個測試修正前 FAIL、修正後 OK。既有 forest 的部分失敗／全樹記帳／排程公平 8 tests OK。GOOGL 首樹離線重播 44 成員→12／12／12／11，每段共用 anchor，全部來源保留，coverage 記帳為 0／0／0／21。此項離線檢查不使用模型，也不能冒充正式推論通過。

容量修正完整回歸：`python3 -m unittest discover -s tests -q`，301 tests / 64.576s / OK。沒有在完整 suite 同時跑啟動器 build/up。


修正後正式部署／續跑：容器 compiler.py、store.py、classifier.py、forest.py 與主機一致，8765 healthy；其他取消的股票沒有復活。公開 plan/jobs 使用同一 2026-10-07→2026-11-07／2760 篇 universe／gpt-6.1-sol high，首次修正後計畫與啟動合計 4.533 秒（有快取）；其後超時修正為 12 篇容量分段。版本衝突與超時分別有獨立原因紀錄，各在修正後續跑一次，沒有重設同原因次數。模型在途 status/jobs 三次 HTTP 200：324.4／903.2／945.5ms，小樣本不是 SLA。

正式發布證據（2026-11-07T07:28:59.047145+00:00）：版本 421→422，本次 done=0，receipts=1；月覆蓋 921/2760、pending=1839。原備份文章／節點／邊／版本逐列保留，新增後 audit ready／quick_check ok，無引用或端點錯誤。每段是獨立完整提交，整棵尚未完成時 done 可以維持 0。這表示首段真實模型結果已成功發布，並不代表整月／全部分類完成或觀點事實被證實。其餘授權月份資料繼續背景處理，失敗按既有停用／有界重試規則保留成果。

## 2026-11-07：延續性文件核對（僅文件）

本輪沿 `project-spec-onboarding` 的入口順序核對 PROJECT_MAP → 偏好／CURRENT_STATE → RESEARCH_LAYERS。人工閱讀可找到六項答案：L1／L2 與 Classifier 分工、顯示切換不重做模型、目前 GOOGL 月範圍及七股舊範圍取代、資料保留與必要時救援、歷史測試／Git／部署的區別、未完成能力與下次查核入口。過時 AMD 交接已改為歷史，舊四分類已明示只是詳情屬性。這是文件可發現性核對，不是另開 agent 的盲測，也不保證未讀檔的新聊天自動記得內容。

執行 `python3 spec/scripts/verify_docs.py`：37 份 Markdown 的本地連結與必要入口 PASS；`git diff --check` 通過。人工核對目前 skill 及其 preferences／spec-authoring references，已涵蓋明確偏好來源、作用範圍、取代關係、BDD 與持續更新，不必改全域 skill。沒有變更執行程式、DB 或 runtime，未重跑 UI／模型／後端測試；本頁其他測試結果保持其原執行時間與限制。

## 2026-11-07 — README 中英文概念圖驗收（文件／媒體）

- 情境：新讀者從 README 理解三層資料結構與兩個觀點層，能開啟繁體中文／英文原圖，且不把願景誤認成完整實作。
- 核對：`dist/wiki-view.js` 的共用 wikiCanvas／L1/L2/both、`dist/research-view.js` 的研究入口／結果讀取；`news_atlas/wiki/classifier.py` 的 exact revision 標籤／候選詞；`research.py` 的確定性 Lens、classification/full_text bundle、price/baseline unavailable、live 更新與 input_hash。不是新一輪正式 UI 操作或模型品質測試。
- 內建 imagegen 製作兩圖並逐張目視檢查層級／中文與英文標示；PNG signature／尺寸檢查通過，均 1536×1024。英文約 1.96 MB，中文約 2.01 MB；向量風格的點陣圖，不是 SVG。
- `python3 spec/scripts/verify_docs.py`：PASS，37 份 spec Markdown 本地連結；額外檢查 README.md 與 docs/media/README.md 的本地連結全部存在。
- `git diff --check`：PASS。README 使用 repo 相對路徑，圖檔一起提交；中文預設展示，英文 details 展開及直接連結。
- 未驗證：GitHub 網頁實際展開渲染；無 UI／backend 行為變更，未重跑行為測試、重啟服務、修改 DB 或呼叫 Wiki 模型。

## 2026-11-07 — L2 跨股票忙碌與狀態恢復

- 正式重現：TSM 無 queued/running L1；`research/availability?instrument=NASDAQ:TSM` 回 busy=true、instruments=[NASDAQ:GOOGL]。GOOGL cb7b2bbc72bf4b68b243532033e4ef54 有近期 updated_at；全局模型槽守門正確，缺陷是操作旁沒有原因，只藏在 tooltip。
- RED：`/usr/bin/python3 tests/browser_research.py` 新增別股 GOOGL 工作 fixture，在「idle current stock must visibly name the other stock blocking L2 without hover」失敗。初次使用環境 python3 缺 websocket，改用已有依賴的 /usr/bin/python3；不是產品故障。修正版首次測試又碰到初始化 checking，改為先等 ready 再加入阻擋工作，避免把初始載入誤判成忙碌。
- GREEN：同指令 PASS。覆蓋真實 HTTP／Chromium 的跨股原因、前往股票／返回／草稿與期間保存、工作完成解除、availability 503 與恢復；既有建立研究／來源／live 保存／版本／desktop/mobile overflow 皆通過。使用 fixture runner，沒有真實模型呼叫。
- 正式操作：`/usr/bin/python3 tests/browser_live_research_availability.py --url https://ubuntu.tail9e662c.ts.net:8765/` PASS。攔截 workspace 寫入並拒絕模型寫入；實際點擊到 TSM 研究入口，當時 availability=false，建立按鈕 enabled。跨股忙碌／跳轉是在隔離 HTTP 測試驗證，不能說成正式仍忙碌時也重跑成功。
- 使用者在部署前已取消 GOOGL L1（15:19:58 UTC）；部署前快照無活動 L1，v588。安全邊界檢查亦確認無 running 研究才停容器，不復活取消工作。最後保留 v588／done604／cancelled，全部原 Wiki 版本未倒退；無 migration 或清庫。
- 第一輪部署的 `/api/status` 健康探測失敗：實測全庫統計 3.364 秒，超過內部 timeout=3。`tests/test_healthcheck.py` 從實際 Dockerfile 讀探測路徑，給不可用 stats；舊路徑 RED，新 `/api/capabilities` GREEN（1 test），確認不掃描資料庫。這是 HTTP serving readiness，不宣稱 DB 或模型供應商可用；統計 API 保留。
- 最後容器 2026-11-07 15:24:01 UTC 啟動 healthy，served research-view.js 與原始碼 byte 相同；capabilities HTTP 200／0.003469 秒。回退映像 `news-atlas:pre-l2-availability-20261107`；回退不覆蓋資料庫。
- 另觀察到部署後外部發起的 GOOGL L2 工作因「缺少比較基線，不可宣稱動能變化」失敗；不是本測試建立，未放寬驗證或付費重試。按鈕恢復不代表所有研究推論都能通過證據檢查。
- 中英文 PNG 目視確認移除限制／警語旁註；核心新聞屬性、具體觀點與分類、選取 L2 引用圖保留。`node --check dist/research-view.js`、spec 37 份連結與 `git diff --check` PASS；未重跑完整 backend suite。


## 2026-11-08 — README 雙語與 L2 進度／結果恢復

正式觀察：GOOGL 研究 `7f2de70caff7434593d4f41978154f09` created 15:51:43、completed 15:52:50 UTC；公開 run 為 5 claims／20 入選 L1 claims。使用者截圖無法證明持續卡死；中間缺進度則可在隔離真實 UI 重現。另一程式缺陷是先清 pending 再讀 completed run，503 會失去自動恢復。沒有對正式資料另跑模型。

- RED：`/usr/bin/python3 tests/browser_research.py`，`/tmp/research-progress-red.log`，在 queued 後中央仍為空／無 busy，assert「running L2 must show progress in the main graph」失敗。
- GREEN：同命令，`/tmp/research-progress-green.log`，PASS。額外注入 completed run GET 503，關閉研究側欄，復原後既有圖出現、研究工作數不變；覆蓋跨股忙碌、晚回覆、來源、保存、1393/390px。建立／保存／刷新按鈕可見回饋約 30.1／31.2／20ms（隔離瀏覽器，非所有環境保證）。
- `/usr/bin/python3 -m unittest discover -s tests -p test_research.py`：23 tests PASS。
- `node --check dist/research-view.js`、`git diff --check`：PASS。兩 README 相對連結及圖片路徑存在，無 mp4/gif 入口；圖片人工核對語言、輸出框與箭頭。
- 部署前唯讀 Chromium：`tests/browser_live_research_availability.py --stock NASDAQ:GOOGL --check-l2` PASS。原生下拉載入現有 run，全部 5 個 L2 節點與 API claim 數一致；零模型寫入，工作區偏好 POST 被隔離。
- 2026-11-07 16:05:10 UTC 新容器 healthy；無 running 模型時停止舊容器，GOOGL v588 與其他股票既有版本保留、未恢復取消工作。HTTP `research-view.js`／`wiki-view.css` byte-match 本地。
- 無 schema migration；回退程式可使用 `news-atlas:pre-l2-progress-20261108` 映像，既有 Wiki DB 不需還原。未以正式模型重演付費推論、未宣稱所有自然語言研究品質通過。


本輪部署後的 HTTPS 冷啟動驗收曾失敗，並非忽略：`/tmp/live-l2-after-diagnostic.log` 顯示中央 `signal timed out`。本輪新增的 15 秒 GET 期限過短；又查到 handle_research 每次 job/runs/taxonomy GET 都 observe_news、掃描及 ingest 整份來源。先用 `PYTHONPATH=tests /usr/bin/python3 -m unittest test_research.ResearchTests.test_polling_and_catalog_reads_do_not_reingest_news` RED（poll reingested entire source corpus），再把這三個既有資料 GET 分離；run/lenses 的來源新鮮度觀察保留，GET 期限改為 45 秒。最終回歸及正式驗收見下方，早期失敗不是 PASS。


最終回歸：`/tmp/l2-progress-python-final.log` 23 tests PASS；`/tmp/research-progress-final.log` 完整隔離 Chromium PASS，建立／保存／刷新回饋 24.6／32.7／22ms。最終部署 16:09:48 UTC healthy，HTTP JS/CSS 與本地一致；正式本機 GET runs 約 0.010 秒、job 約 0.005 秒。所有股票部署前無活動模型工作，未啟動新工作。


最終正式 HTTPS 驗收 PASS：`/usr/bin/python3 tests/browser_live_research_availability.py --url https://ubuntu.tail9e662c.ts.net:8765/ --stock NASDAQ:GOOGL --check-l2`；證據 `/tmp/live-l2-final.log`、`/tmp/research-availability-live.json`、`/tmp/research-availability-live.png`。從新瀏覽器設定檔以滑鼠及原生下拉切 GOOGL→L2，現有「動能」run 的 5 個 L2 節點全數渲染、與 API claims 數一致；無 JS 錯誤、零模型動作，3 次工作區偏好寫入已隔離。

## 2026-11-09：低 GPU 預算不截斷工作樹閱讀

Root 連結以完整已載入新聞集合核對成員，不以 graph.graphData 的 GPU 切片判定存在。閱讀時渲染預算暫用 max(使用者預算, 工作樹成員數)，所有成員優先；退出恢復原預算，不改保存設定、工作輸入或覆蓋分母。單樹仍受既有探索深度／分支／maxNodes 規則約束，這些語意選取規則與 GPU 預算不同。Wiki 從已確認 graph_universe 重建完整圖，逐樹涵蓋日期內目標，不拿當前渲染點作全集。真正未載入／隱藏來源的成員仍需補齊資料，不冒充完整樹。

隔離 Chrome：180 篇全局新聞、GPU 預算 100、選中原本未渲染的 root，其樹 120 成員全部顯示，退出回到 100，完整集合維持 180，無 Wiki 寫入；連同既有入口測試共 15 項檢查通過。test_wiki_forest 共 8 項通過，含未渲染與孤立新聞覆蓋。正式容器尚未部署，以免中斷在途整理。

### L2 論證分支（2026-11-10）

`python tests/browser_wiki_arguments.py`：11 項隔離 Chrome 驗證支持／反對實體形狀、分支精確選取、類型及色標、HTML escaping、英文切換、缺失／未知 claim／缺 L1 不造分支、共用 claim 保留雙角色、L2-only 與 L1 隔離、零模型呼叫及 runtime errors。測試用既有成果 fixture，不修改正式 DB。

同輪回歸：`tests/browser_wiki_layout.py` 48 項通過；`tests/browser_research.py` 完整隔離 HTTP／Chrome 流程通過。回歸發現先前發布結果提示改動讓 L2 空畫面未指出研究入口，已補回引導並重新驗證。語法與 `git diff --check` 通過；`docker compose build atlas` 成功，未重啟正式容器。

## 2026-11-10 L1／L2 Chat 與閱讀 BDD

[可重跑案例與實際模型抽查](CHAT_RESEARCH_BDD.md)。13 項 Node Chat tests 通過；新 DB→HTTP→MCP stdio→瀏覽器 BDD 通過（未來時間排除、舊快照／待整理水位、完整引用、表格及 HTML 安全）。英文分類／研究入口原先 FAIL，修正後連同新視窗與跨視窗切換 PASS。既有 Chat 語系生命週期及完整研究 HTTP／Chrome 回歸 PASS。一次真實模型已完成工具讀取與最終回答；修正測試誤選進度文字後重播驗證日期與表格，未再次付費。

部署後追加：正式 8765／Chat 健康與四個 HTTP 資產雜湊 PASS；阻擋偏好與模型寫入的隔離 Chrome 驗證正式英文分類／研究入口、現有 L1 立體圖例及無 runtime error PASS。空 L2 不列圖例，不能把無資料當成圖例故障。39 份 spec 文件連結與必要入口檢查 PASS。

2026-11-10 L2 語系回歸：`python tests/browser_research_locale.py` 使用隔離瀏覽器，完整展開側欄與歷史版本，涵蓋忙碌 tooltip、模型狀態失聯／恢復、排隊／執行／中斷、進度重連及中英往返。保存問題保留原文，其餘介面文字排除漏翻譯；所有模型 POST 必須為零。新視窗／跨頁切換另由 `browser_wiki_reading.py` 驗證。

## DB context 情境邊界（2026-11-14）
Given DB 有資料而畫面未載入，When 查新聞／L1／L2，Then 直接讀持久資料且不啟動模型。`test_context_api` 驗證分頁、end exclusive、未知股票不建庫、交易所不混用、related 證據、無行情不偽造零報酬、行情 ticker 隔離、非法日期／owner 拒絕、L1 精確引用且不寫入、L2 owner 隔離與固定 snapshot、缺 taxonomy 不初始化。Chat tool 的 session 與股票切換由 `chat-database.test.mjs` 驗證。正式行情覆蓋、付費模型答覆品質不由 fixture 測試證明。


## PDF document workflow — December 3, 2026

- `PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=tests:. python3 -m unittest -q test_document_import test_document_pdf test_l1_documents_bdd.DocumentScenarios.test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote test_l1_documents_bdd.DocumentScenarios.test_parallel_root_freezes_versions_and_reimports_only_changed_sections test_l1_documents_bdd.DocumentScenarios.test_claim_uses_only_pinned_bound_original_and_never_leaks_to_another_stock test_server` passed 52 tests.
- `node --test tests/document-segmentation.test.mjs` passed. Fixtures cover structured grouping, cancellation during model lookup, invalid requests and rejection of tool use. Live model quality is pending.
- The actual 167-page SALP PDF produced 53 sections, 1,044 original paragraph records and 62 page warnings for chart/font extraction. All 1,098 records passed schema validation, imported into temporary SQLite, and reimported unchanged. These are pre-semantic counts. Source text and generated records were kept outside the repository.
- JavaScript syntax checks passed. The full HTTP L1 test could not create a socket (`Operation not permitted`). Browser execution also hit the environment's socket restrictions. The extended browser journey is ready for a runtime that permits local HTTP and Chromium.
- Deployment remains unverified. The execution environment cannot connect to localhost port 8765, and Snap Docker fails its required capability check. No live-server update is claimed.
- The CodeGraph CLI is unavailable in this execution environment. New owners and test entrypoints are linked from DOCUMENT_IMPORT.


## Independent document workbench — December 3, 2026

- **130 backend tests passed** with `PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=tests:. python3 -m unittest -q test_document_jobs test_research_workspaces test_document_pdf test_document_import test_server test_wiki test_wiki_forest test_wiki_view_sync test_wiki_http test_research test_l1_documents_bdd.DocumentScenarios.test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote test_l1_documents_bdd.DocumentScenarios.test_parallel_root_freezes_versions_and_reimports_only_changed_sections test_l1_documents_bdd.DocumentScenarios.test_claim_uses_only_pinned_bound_original_and_never_leaks_to_another_stock`. The first broad invocation used nonexistent `test_wiki_research`; that invocation failed at import and is not counted as a passing suite. The corrected module is `test_research`.
- The final targeted document/workspace run passed **10 tests**, adding distinct-file queuing within one collection/source and verifying compact unchanged polling.
- **3 DOM event scenarios passed** with Node 24 and jsdom: `node tests/research_workbench_dom.cjs`. They execute shipped event handlers and mocked external API boundaries, covering stock/document selection, mixed identity, preserved selection on reopen, persistent iframe, multi-task aggregation, vertical rotation/hover, unchanged DOM focus targets and Chinese/English status. They do not establish visual layout or real browser acceptance. Existing `l1_range_bdd.cjs` and `l1_document_reader_bdd.cjs` also passed.
- **4 semantic adapter fixtures passed** with `node tests/document-segmentation.test.mjs`, including cancellation arriving before admission. JS syntax, Python compilation and `git diff --check` passed. OpenAPI generation succeeded.
- `PYTHONPATH=tests:. python3 tests/browser_research_workbench.py` is the real HTTP/SQLite/Chromium journey for default AI PDF upload → switch to saved Wiki → document-only Wiki → mixed Wiki → English → reviewed import. It failed before browser startup because creating its localhost socket raises `PermissionError: Operation not permitted`. It has not passed here. The older PDF browser editor test still exercises preview-only uploads without inference.
- Browser inspection of `http://127.0.0.1:8765/#wiki` showed the old three-button release. `./run.sh up --non-interactive` again failed with `snap-confine` / missing permitted capability `cap_dac_override`. No updated live UI, real model output or visual acceptance is claimed. Both web and Chat bridge processes need the updated code.
- The CodeGraph CLI remains unavailable; ownership and entrypoints are recorded in DOCUMENT_IMPORT instead.

## Document scope and time BDD — December 4, 2026

Contract: [separate stores, mixed Wikis and unknown dates](references/document-scope-and-time.md). Tests use temporary databases and deterministic external model fixtures. No production writes or paid inference. Local sockets/Chromium were allowed for the integration runs; December 3's environment failure is not the current result.

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=tests:. python3 -m unittest -q test_document_import test_document_pdf test_document_jobs test_research_workspaces test_l1_documents_bdd test_research test_wiki
PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=tests:. python3 -m unittest -q test_workspace
node tests/document_scope_dom.cjs
node tests/research_workbench_dom.cjs
node tests/l1_range_bdd.cjs
node tests/l1_document_reader_bdd.cjs
node tests/document-segmentation.test.mjs
PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=tests:. DOCUMENT_BDD_OUTPUT=/tmp/document-scope-bdd python3 tests/browser_research_workbench.py
python3 spec/scripts/verify_docs.py
git diff --check
```

- Python runs passed **81 + 8 tests**. Failure-path logs from intentional model rejection/cancellation fixtures are expected; the suites passed.
- With Node **24.22.3** and jsdom **31.0.1**, the four DOM commands passed **3 + 3 + 1 + 2 scenarios**. jsdom was installed under `/tmp/stocknexus-document-bdd`; `NODE_PATH=/tmp/stocknexus-document-bdd/node_modules` was supplied for these runs, without changing repository dependencies. Semantic adapter fixtures passed **4 cases**.
- The real browser journey passed all **5 checkpoints**. It uses actual mouse/keyboard inputs, real HTTP and SQLite, and controlled model adapters. It verifies no implicit binding, background continuation, undated nodes, mixed original sources, stock-Wiki preservation, view restoration, bilingual notes and selected-mode state. [Final report and captures](../design/document-scope-20261204/README.md).
- Red → green regressions were observed for AI tags auto-binding sources, research IDs accepted as stocks, failed mixed selections enabling the stock Start action, missing unknown-date disclosure, incomplete Wiki initialization breaking workspace autosave, and stale document-mode selection. Delayed selection replies, frozen revisions, duplicate starts, historical reads and explicit bindings are covered at public interfaces.
- The first newly runnable browser attempt exposed a test bug: an `onsubmit` function cannot be returned by value as a boolean through Chrome. The wait now explicitly checks `typeof ... === 'function'`. A later run exposed the real autosave/schema race; its independent regression and subsequent full browser run pass.
- Syntax and local-link checks pass. The existing CodeGraph CLI/index remains absent. A subsequent user-requested `./run.sh up` deployed the changed source: one healthy container, Chat running, 7 matching frontend files, 4 matching backend files and 8 successful HTTP checks; [deployment evidence](../design/document-scope-20261204/deployment.json). Live model semantic validation is not claimed. These scenarios cover the recorded misuse paths, not arbitrary future operations or all browser engines.

## Native Project workbench — December 4, 2026

The 13 UI corrections and three user-confirmed boundaries are implemented. [BDD mapping, commands and deployment evidence](../design/project-workbench-20261204/README.md) · [contract](references/project-workbench-revision.md).

- Broad Python regression: 158 tests passed. Final Project tests: 23 passed, overlapping the broad suite with two additional checks.
- Node bridge/Chat/semantic/workbench regression: 33 passed; separate `projects_dom.cjs` passed delayed selection/radio/source/language/color handling.
- `browser_projects.py`: 7 checkpoints through the actual main-page native workbench; `browser_research_workbench.py`: 5 legacy compatibility checkpoints using a direct legacy tab. Both use deterministic model fixtures, not production inference.
- Public test entrypoints: `test_project_semantics`, `test_project_folders`, `test_projects`, `test_projects_http`; Node `project-semantic.test.mjs`, `chat-project.test.mjs`. Invalid quotes, cancellation, restart, repairs, source isolation and shared model capacity are checked independently of screenshots.
- The standalone legacy route is intentionally retained; the native Project UI no longer exposes an Advanced link or source-mode selector.
