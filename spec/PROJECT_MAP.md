# StockNexus-Wiki — 專案入口

## 2026-12-10 目前契約

2026-12-10 News 來源標籤：RSS category／Massive keywords 與系統分類分開顯示；維持原 edge、Wiki L1 分類及 Project L2 固定版本。[實作與 T01–T09 驗證](references/news-source-tags.md)。同批修正[搜尋工作股票標的與 Arena 白板語言](references/task-identity-board-language-20261210.md)；部署以 CURRENT_STATE 為準。

操作教學入口：README → `/guide/`。繁中／English 各 17 張真實介面／隔離教學資料截圖，整頁位置＋參數放大＋資料流跳轉；獨立唯讀靜態頁，不呼叫模型。[契約與重現](references/operation-guide.md)。

背景 checking／閒置負載：`dist/adaptive-poll.js` → Wiki／全局／Project／L2 可用狀態。例行確認安靜、忙閒變頻、隱藏暫停及恢復補查，保留工作安全門檻。[契約與 BDD](references/adaptive-background-checks.md)。

最新入口修訂 U01–U03：文件／Wiki 共用「＋新增專案／已有專案」單一下拉，取代開啟／建立 radio；草稿、專案恢復與晚回覆隔離已驗證。入口在 `dist/projects.html/js`。[8765 部署結果](../design/project-picker-20261208/README.md)。

最新視覺修訂 V01–V04：文件知識樹以顏色分段 bar 和斜線／點狀／純色表示狀態，500ms 提示、可展開小字明細；選單字型對齊 News。`projects.js/css/html` 實作，`status.available_file_hashes` 核對當前內容是否已有圖。[已部署及回歸結果](../design/project-document-summary-20261207/README.md)。

最新修訂 Q01–Q03／X01–X03：Project 共用工作池（預設 5／上限 10）、段落多層語意探索與 Agent 同範圍、左側光暈及自動群落布局已部署。後端排程入口 `project_semantics.py`，執行協調者 `project_work_queue.py`；前端仍在 `projects.js`。[驗收、資料保存與模型測試邊界](../design/project-queue-exploration-20261207/README.md)。

後續 UI 修正已部署：文件樹共用 News 指標／光暈，保留分層 Chat，提供選整份文件樹；PDF 階段進度條與生長圖示。先前只驗證 scope 不代表看得見選樹，現已補真實命中、canvas 像素與尺寸回歸。[本輪結果與部署](../design/project-focus-20261207/README.md)。

先讀 [Project 操作／漸進發布／獨立 Wiki 與 BDD](references/project-workflow-20261207.md)。使用者已確認新聞與文件只在 **L2 引用新聞 L1 固定版本**合流、逐份可用、主機同步優先及 tree／分支 Chat；覆蓋下方歷史的混合 Project L1 與整批門檻。[實作、BDD 對照及驗測限制](references/project-workflow-validation-20261207.md)。已部署 8765 並完成指定 7 PDF 的真實模型、跨檔引用與選樹 Chat 驗收；[結果與資料保存證據](../design/project-live-20261207/README.md)。

**換電腦接續開發：先讀 [2026-12-06 交接](references/handoff-20261206.md)**，包含最近修改、程式位置、clone／pull、Codex 設定、測試依賴、資料移轉邊界與下一步。工作分支為 `llm_debate_arena`。

2026-12-06 真實 PDF / Codex 驗收：模型連線、關聯引用修正、空 L1 重試與 L2 條件／缺口。[真實文件、模型與驗收範圍](../design/project-live-20261205/README.md)。

2026-12-05 修正先選資料夾時名稱空白導致無法建立；自動帶入名稱、說明停用原因，建立階段顯示左側 LLM 設定，個人文件移除新聞期間選項。[修正與證據](../design/project-create-fix-20261205/README.md)。

2026-12-05 文件 LLM 操作移左，右側以文件／章節／節點指定 Chat；資訊辯論場移除視角工具列與操作導覽。[目前互動與驗測](../design/workbench-interactions-20261205/README.md)。


2026-12-05 建立專案改用原生檔案／資料夾選擇與拖放；檔案管理不依賴模型橋接。[上傳流程與 Wiki 合流建議](references/unified-wiki-source-plan.md)。

2026-12-05 新聞選股 → Wiki 與文件 L1 選取修正：[狀態持有者、查碼路徑、授權與剩餘範圍](references/unified-wiki-source-plan.md)。移除已建立 Wiki 選單及客製文件綁股；來源在 LLM Wiki 明確選取。

Wiki 選 workers 後繼續整理、VIX 選項退場及跨樹同步邊界：[設定提交與並行修復](references/bugfix-20261204-wiki-worker-settings.md)。先比對可見 draft、實際 plan 與 frozen job；完整語意收尾複核尚未實作。

Wiki 切頁久等、繼續整理鎖住、全局背景讀取提示：[讀取延遲根因、就緒狀態與基準](references/bugfix-20261204-wiki-read-latency.md)。

待實作修改見 [Spec 待辦清單](TODO.md)；統一 Wiki 入口、來源及文件上傳的交接請讀 [修改計畫與 13 條 BDD](references/unified-wiki-source-plan.md)。

最新 Project 介面方向以使用者 13 點修正為準：[共用 3D 工作台、PDF workers、即時語意樹與 BDD 修訂](references/project-workbench-revision.md)。已實作原生三欄工作台與分階段處理；本次驗測／部署證據見 CURRENT_STATE，使用者視覺驗收另計。

Project 資料夾研究池、Tesla／SpaceX 多來源、增量更新與 L1／L2：[Project 設計與 BDD 規格](references/project-research-pools.md)。2026-12-04 已開發並通過隔離驗測；自動偵測、按更新才執行 AI。實際部署以 CURRENT_STATE 為準。

文件沒有日期、與 NVDA 新聞共同研究、資料庫隔離及防誤操作：[文件範圍／時間契約與 BDD](references/document-scope-and-time.md)。2026-12-04 修正 AI 標記自動綁定、混合選擇失敗時誤指向股票，以及建庫／切頁狀態問題；實測與部署邊界見 CURRENT_STATE。

跨專案可重用的方法：[開發方法目錄](methods/README.md)，分為 [星塵 3D Graph](methods/graph-3d/README.md) 與 [3D 場景／角色／切片動畫](methods/scene-characters/README.md)。核心是與業務無關的架構、製作流程、踩坑與 BDD；[原專案來源附錄](methods/source-notes.md) 才包含本庫程式及歷史證據。

一般使用者連續點擊／切換／拖放與逐步等待紀錄：[Arena 使用者旅程 BDD](references/arena-user-journeys.md)。包含可重播 seed、HTML／JSON／截圖報告、真實 HTTP／SQLite／SSE 和外部模型 fixture 的邊界；最新結果見 CURRENT_STATE。

Arena 最新五項修正：[切頁鏡頭、連通落點、模型／進度與事件視窗](references/arena-viewport-controls.md)。部署與驗測以 CURRENT_STATE 最新段落為準。

Arena 最新要求為 **C 系列毛絨角色＋透明玻璃下流動星河**：移除地磚、主場景連線與虛線空位；左右各四個固定位置，拖走角色後恢復原任務，缺席仍可討論，評審分階段加入。[重新規劃、資產樣本與 BDD](../design/arena-cosmos-v4/replan/BRIEF.md)。**玻璃星河與延遲調校已部署驗收**；固定步長、背景圖譜排版／快取、自適應解析度及庭次事件推送見 [延遲調校證據](../design/arena-cosmos-v4/latency/README.md)，實際程式、驗測與部署狀態以 [CURRENT_STATE](CURRENT_STATE.md) 為準。保留真實 Graph 書堆、股票／語系連動與直接黑板編輯。

Arena 語系／股票連動、真實圖譜庫、模型登入、銀河場景與實際 NVDA 討論：[Debate Arena](DEBATE_ARENA.md#7-galaxy-forum-and-connected-research--november-28-follow-up)。目前工作分支為 `llm_debate_arena`；本次使用者指定分支優先於下方歷史 main 指引。

L1 新聞如何補引文、修訂或延伸舊觀點、建立新主題，以及日期範圍、舊新聞連線與 NVDA × VIX 的分組驗收，見 [L1 觀點鏈](references/l1-opinion-lineage.md)。

Continue a `project-spec-graph-onboarding` session on the user's requested branch; verify the current branch and working tree before changing anything. The November 20 `main` / `llm_wiki_unslop` handoff is historical. Read the latest section of [CURRENT_STATE](CURRENT_STATE.md), then choose one feature and its test. [CodeGraph access](codegraph/INDEX.md) · [Arena query / state-owner / test map](codegraph/QUERIES.md)

The shared News and Wiki tool contract covers the resizable header, centered launcher icons, chart gestures, split restoration and the path for replacing the logo. [Window behavior and browser acceptance](references/wiki-timeline-workbench.md)

For on-demand UI guidance and functional colors, open the [contextual help contract](references/unslop-20261120.md#contextual-help-and-tool-colors). Its source and test links lead directly to the shared controller and browser acceptance journey.

The current News-to-Wiki navigation, incremental reads, classifier recovery and their acceptance scenarios are covered in the [cache and classifier contract](references/wiki-cache-classifier-20261120.md).

全圖原始碼查核：2026-11-06；2026-11-09 對 `8285c09` 核對 Wiki 分組／分類統計、研究恢復與空資料啟動契約（不是全庫重新查核）。這是目前工作目錄的實作地圖，不代表 GitHub main 或正在執行的 server 已同步。

真實新聞搜尋與可解釋關聯圖：Google RSS、Yahoo 地區新聞（經 Google RSS）、Massive → 標準化／規則關聯 → SQLite 快取 → 3D 星系及時間軸。Python 標準函式庫後端、原生 JavaScript 前端，支援 Docker／Compose、無前端建置程序。

展示名稱 **StockNexus-Wiki**；GitHub slug **stocknexus-wiki**。現有 runtime／DB／偏好識別沿用，改名邊界見 [WORKFLOWS.md](WORKFLOWS.md)。

空資料驗收入口：[SMOKE_TEST.md](SMOKE_TEST.md)。先核對 CURRENT_STATE 的最新本機交接；歷史主機與舊工作數字不是目前資料。

本輪年度資料／L1 更新及市場報告交接：[2026-11-14 批次](references/annual-research-batch-20261114.md)。讀取即時 private ledger 後再續作，不沿用歷史工作數字。

文件知識庫從 [英文功能與本機測試契約](DOCUMENT_IMPORT.md) 或 [外部 agent 匯入規格與範例](../skills/stocknexus-document-import/SKILL.md) 開始。使用獨立的 documents.sqlite3，由首頁進入 `/documents`。2026-12-05 起取消股票綁定；在 LLM Wiki 明確選取集合後，獨立研究 L1 透過 `news_atlas/wiki/document_evidence.py` 讀取版本化原文。最新 Git／實測／部署差異見 CURRENT_STATE 頂部。

2026-11-20 Web UI、Wiki 選股、準備快取與 Chat 歷史：[unslop 改版契約](references/unslop-20261120.md)。

Wiki 耗時與錯誤追查：[執行 Log 與診斷](WIKI_OBSERVABILITY.md)。

## Using this checkout's CodeGraph index

Use this checkout's existing index first. Pass the repository root as `projectPath` to `codegraph_explore`, or ask one scoped question with the CLI. The access guide covers the watcher, CLI fallback and the scope of the index. [CodeGraph access](codegraph/INDEX.md)

## 新 session 的最短閱讀路徑

1. 先讀本頁、[開發協作偏好](ai-dev-experience-preferences.md) 與 [目前功能狀態](CURRENT_STATE.md)，再讀相關領域。需要操作／啟動時讀 [標準流程](WORKFLOWS.md) 與 [RUNTIME.md](RUNTIME.md)。不要先掃描資料庫或大型 vendor bundle。
2. 依下表只讀相關 Level 2 文件；再按需要深入 references。延續本次 Wiki 討論時，先讀 CURRENT_STATE 的「有效交接」，再讀 RESEARCH_LAYERS 的「已確認產品意圖與取代關係」；舊工作數字與歷史需求不能覆蓋這兩處。
3. 編輯前回到文件列出的原始碼核對；文件不取代當下程式、測試或使用者指示。
4. 修改前查看 [變更紀錄](CHANGELOG.md) 及相關事故／避坑紀錄；依 [TESTING.md](TESTING.md) 選擇回歸檢查；有新行為時更新對應 spec。

`project-spec-graph-onboarding` 共用此入口：先確認 Git 現況，再選任務文件與核對原始碼。有 `.codegraph/` 時遵循 CodeGraph-first；否則可使用既有且可用的 Graphify 索引。沒有可用圖時使用範圍限定的 `rg`，不自動建立索引。已知能力缺口見 [文件盤點](references/DOCUMENT_INVENTORY.md)，驗收依據見 [TESTING.md](TESTING.md)。

| 任務／領域 | Level 2 入口 | 優先原始碼 |
| --- | --- | --- |
| 將 Graph 光效或角色場景移植到其他專案 | [可重用開發方法](methods/README.md) | [來源／測試對照](methods/source-notes.md)、methods/examples/ |
| Debate Arena、多代理人席位與逐項裁決 | [DEBATE_ARENA.md](DEBATE_ARENA.md) | news_atlas/arena.py、chat/arena.mjs、chat/arena-adapters.mjs、dist/arena.js |
| Arena 延遲、拖放、Graph 快取與事件推送 | [CodeGraph 定位與驗測入口](codegraph/QUERIES.md) | dist/arena-performance.js、arena-spatial.js、arena-graph-layout.js、arena-updates.js、chat/arena-stream.mjs |
| 客戶文章／資料夾、JSONL 上傳、文件 Graph | [DOCUMENT_IMPORT.md](DOCUMENT_IMPORT.md)（English） | news_atlas/documents.py、dist/documents.js、skills/stocknexus-document-import/ |
| 計算定義、輸入／顯示範圍、進度與目的 | [CALCULATION_METHODS.md](CALCULATION_METHODS.md) | model.py、exploration.py、price_lens.py、wiki/forest.py |
| 操作、設定、刷新、快照、開發交付 | [WORKFLOWS.md](WORKFLOWS.md) | run.sh、server.py、dist/app.js、dist/workspace.js、news_atlas/workspace.py |
| 整體架構、資料流、模組邊界 | [ARCHITECTURE.md](ARCHITECTURE.md) | server.py、news_atlas/、dist/app.js |
| API key、來源故障、歷史範圍、缺口補抓 | [SOURCES_AND_CACHE.md](SOURCES_AND_CACHE.md) | providers.py、regions.py、search.py、storage.py、graph_cache.py、credentials.py |
| 標準文章、去重、關聯、分類、快照 | [DATA_MODEL.md](DATA_MODEL.md) | model.py、graph_payload.py、relation_settings.py、channels.py、snapshots.py、schema/ |
| 滑鼠、星系、圖內搜尋、面板、輸入保存 | [UI.md](UI.md) | app.js、graph-view.js、interaction.js、glow.js、time-lens.js、explorer-ui.js、floating-resize.js |
| Swagger、REST、未來 MCP | [API.md](API.md) | server.py、api.py、openapi.py、exploration.py |
| 本機啟動、手機、重啟、版本不一致 | [RUNTIME.md](RUNTIME.md) | run.sh、scripts/docker_launch.py、scripts/launch.py、server.py、start-tailscale.sh |
| 驗證與修改風險 | [TESTING.md](TESTING.md) | tests/ |
| L1／Classifier／Lens／L2 的延續性需求、共用圖與研究邊界 | [RESEARCH_LAYERS.md](RESEARCH_LAYERS.md)／[CURRENT_STATE.md](CURRENT_STATE.md) | news_atlas/wiki/research.py、classifier.py、dist/research-view.js、dist/wiki-view.js |
| 單股 LLM Wiki、新圖、背景維護與研究設計 | [WIKI_RUNTIME.md](WIKI_RUNTIME.md)／[TEMPORAL_WIKI.md](TEMPORAL_WIKI.md) | news_atlas/wiki/、chat/wiki.mjs、dist/wiki-view.js、dist/wiki-layout.js |

股票分庫與路徑：[GRAPH_STORAGE.md](GRAPH_STORAGE.md)。

跨電腦資料搬移與去重：[DATA_MERGE.md](DATA_MERGE.md)（`merge_data.sh`）。

## 不可誤解的現況

- 正式資料只來自真實來源。測試可隔離 mock；不能把測試資料帶入正式 DB。
- 圖內 Search 在瀏覽器對當下全部已取得節點排名，不發 HTTP、不搜尋全部 DB、不重新抓新聞。
- 搜尋涵蓋標題／來源摘要及結構欄位，**沒有抓取新聞全文**。Yahoo 可選台灣等地區；不要把版區當成出版者國籍。
- News 的 edge、分類及 root 分數是規則證據；Wiki Classifier 另有模型 assignment。兩者都不是已證實因果或投資機率；不可混為同一分類來源。
- API 回應／SQLite／匯出不得含 Massive key；明確記住時保存於瀏覽器及主機獨立私有檔。
- 左側搜尋草稿不能被圖譜操作、還原快照覆寫；快照不是日期覆蓋憑證。
- REST/OpenAPI 已存在；Chat Agent 另有工作階段專用 MCP 工具，見 [CHAT_AGENT](CHAT_AGENT.md)。

- 文章快取、完整圖譜快取、快照與 GPU 預算是不同層。3D 預設 800／最高 2400，不裁切完整結果。
- Edge settings 成功套用後保存；圖譜快取必須匹配當前文章與規則。

## Level 3 與既有文件

- [NVDA annual research, 2026-11-20](references/nvda-research-20261120.md): authorized restart, annual source coverage, 6.2 Sol workflow and live-ledger resume rules.

- [語系、重連與多視窗教訓](references/lesson-20261106-language-runtime.md)：翻譯責任、晚回應、同來源偏好同步與入口／時序驗證。

- [互動、範圍與交付教訓](references/lesson-20261106-interaction-and-delivery.md)：root 概念演進、狀態耦合、初畫尺寸、手勢、測試本身及在線匯入。

- [references/lesson-20261102-rendering-cache-settings.md](references/lesson-20261102-rendering-cache-settings.md)：WebGL 診斷限制、AAPL 出線延遲、快取／設定與預算避坑。

- [references/bugfix-20261029-webgl-fallback.md](references/bugfix-20261029-webgl-fallback.md)：Chrome WebGL 停用的證據、初始化錯誤保留、自動時間軸降級與恢復。

- [references/bugfix-20261029-floating-regions-persistence.md](references/bugfix-20261029-floating-regions-persistence.md)：水平塑形、圓形控制點、精簡浮動面板、地區快取與金鑰／日期沿用。
- [CHANGELOG.md](CHANGELOG.md)：已驗證變更與部署限制的持續 log。
- [references/bugfix-20261029-frontend-asset-startup.md](references/bugfix-20261029-frontend-asset-startup.md)：新增 JS 漏路由導致整頁失去互動，以及測試繞過 HTTP 的盲點。
- [references/lesson-20261029-curve-sculpting.md](references/lesson-20261029-curve-sculpting.md)：曲線要能局部塑形，不能把拖曲線做成整體波峰調整。
- [references/BEHAVIOR_CONTRACTS.md](references/BEHAVIOR_CONTRACTS.md)：必須保留的互動行為、過往易回歸處。
- [references/SCHEMA_AND_RULES.md](references/SCHEMA_AND_RULES.md)：ID、欄位、關聯規則、排名／多樹演算法。
- [references/DOCUMENT_INVENTORY.md](references/DOCUMENT_INVENTORY.md)：文件分工與尚未完成項目。
- [scripts/verify_docs.py](scripts/verify_docs.py)：離線檢查 spec 本地連結。
- [使用者 README](../README.md)、[完整功能與 API 表](../docs/API.md)、[DB 操作說明](../data/README.md) 保留原位。

本 spec 不保存帳號憑證、新聞快取內容、機器固定 IP、暫存瀏覽器檔或未經驗證的部署狀態。

- `scripts/storage_paths.py`：掛載磁碟發現、互動／自訂資料路徑、SQLite/WAL 驗證搬移、data 符號連結及 `.atlas-storage.json`。

- [CHAT_AGENT.md](CHAT_AGENT.md)：右側聊天、主機登入橋接、runtime 情境與 MCP UI 操作。
- [PRICE_LENS.md](PRICE_LENS.md)：明確 ticker 的交易日平均報酬、混合大小、股價快取與快照。
- [TOOL_DOCK.md](TOOL_DOCK.md)：右側工具停靠、可調整分隔線、版面保存與拖曳邊界。

- [RESEARCH_LAYERS.md](RESEARCH_LAYERS.md)：L1／分類／Lens／L2 垂直流程、BDD 邊界、API、遷移與限制。

Chat L1／L2 證據整合與日期、MCP、表格驗收：[CHAT_RESEARCH_BDD.md](CHAT_RESEARCH_BDD.md)。
