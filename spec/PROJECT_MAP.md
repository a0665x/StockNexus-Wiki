# StockNexus-Wiki — Project map

截至 2026-12-19，此頁是**目前程式的查找入口**；部署／實測結果看 [CURRENT_STATE](CURRENT_STATE.md)，舊提案與歷史驗收不是最新功能契約。主要分支 `main`；開始前確認當下 Git 狀態。

## 目前功能與查碼路線

| 使用者操作 | 目前行為及 spec | 程式入口 |
| --- | --- | --- |
| 切頁回饋、3D 恢復與延遲驗收 | [四工作區載入與效能](references/workspace-latency.md) · 首次 WebGL 繪圖與取景、取消導覽、光暈、文件增量和四頁延遲對照 | `dist/wiki-view.js`、`dist/wiki-timeline.js`、`dist/glow.js`、`dist/projects.js`、`dist/app.js`、`tests/browser_workspace_latency.py` |
| 台股／美股選擇與 Wiki 銜接 | [交易所與選股](references/taiwan-market.md) · TWSE／TPEX 公司簡稱、RSS、交易所隔離、行情限制 | `dist/stock-market.js`、`dist/app.js`、`dist/wiki-view.js`、`news_atlas/search.py` |
| 搜尋新聞、分類、高亮 | [來源標籤](references/news-source-tags.md)：RSS category／Massive keywords 保留來源；不同於規則 channels、Wiki AI 分類 | `news_atlas/source_tags.py`、`graph_payload.py`、`dist/index.html` |
| News 星系與來源分組 | [渲染恢復](references/news-source-grouping-20261209.md)：重建 mesh 後維持動畫；單一指定與分群高亮是不同模式 | `dist/app.js`、`dist/index.html` |
| 文件資料夾、文件知識樹 | [Project 操作契約](references/project-workflow-20261207.md)：偵測不呼叫 AI，按更新才執行、逐份發布 | `news_atlas/projects.py`、`project_semantics.py`、`dist/projects.js` |
| 文件工作池與跨檔探索 | [工作池與探索](references/project-workflow-validation-20261207.md)：預設 5／上限 10，共用任務池；段落探索包含 Agent 範圍 | `news_atlas/project_work_queue.py`、`dist/projects.js` |
| Wiki 新聞／Project | [研究層次](RESEARCH_LAYERS.md)：入口切換、Project L1 獨立；L2 明確引用新聞 L1 固定版本 | `news_atlas/wiki/`、`project_compile.py`、`dist/wiki-view.js` |
| 全局關聯與可用證據 | [範圍／時間／證據鏈](references/global-relations-evidence-20261210.md)：GPU 不限縮關聯；先呈現可用結果；修訂／反證／依賴與辯論條件可追溯 | `dist/view-relations.js`、`news_atlas/wiki/grounding.py`、`research.py`、`chat/wiki.mjs` |
| 背景 checking | [自適應確認](references/adaptive-background-checks.md)：可見性、操作與忙碌狀態調整確認頻率 | `dist/adaptive-poll.js`、`dist/background-tasks.js` |
| 切頁與處理狀態的語言 | [非同步語系](references/workbench-language-state-20261211.md)：Wiki 晚回應依目前語言、Project 首次掛載先本地化；API 與生命週期驗證 | `dist/wiki-view.js`、`dist/document-shell.js`、`dist/projects.js`、`tests/browser_workbench_language.py` |
| Arena 席位／黑板／辯論 | [Arena](DEBATE_ARENA.md)、[互動所有權](codegraph/QUERIES.md)：左右立牌、中英語系、保留手寫與封存題目 | `dist/arena.html`、`arena.css`、`arena.js`、`news_atlas/arena.py`、`chat/arena.mjs` |
| 互動操作指南 | [操作指南](references/operation-guide.md)：原架構示意圖連至 GitHub Pages 中英指南，不需本機服務 | `docs/guide/`、`docs/.nojekyll`；Pages 來源 `main:/docs` |
| 外部 Agent 使用範例 | README 中英「內附技能」：查詢既有研究、準備 JSONL；工作台選取後討論另有範例 | `skills/stocknexus-research-api/SKILL.md`、`skills/stocknexus-document-import/SKILL.md`；JSONL 使用 `/documents`，不等於 Project |

## Graphify 共享索引

使用者已指定 Graphify；[索引與更新契約](references/project-graph.md) 說明範圍、版本、程式／語意 freshness 與 1200-token 查詢。新 session 先執行 `python scripts/project_graph.py resume`，核對內容並保存本次觀察；只讀時加 `--read-only`。`graphify-out/maintenance.json` 保存最近維護狀態與後續事項；新／變更 spec 必須完成語意更新，不能用程式 AST 更新代替。`graphify-out/graph.html` 與 [spec-graph.html](../graphify-out/spec-graph.html) 都衍生自同一份 `graph.json`。`update` 連帶輸出兩個視圖並保存狀態；文件語意完成後用 `finalize` 收尾。方向見本頁，修改歷程見 CHANGELOG；HTML 快照不能取代當下 freshness 核對。原 [CodeGraph 路線](codegraph/INDEX.md) 保留相容說明與實用的 state-owner/test 對照。

## 新 session 的最短閱讀路徑

1. 先讀本頁、[開發協作偏好](ai-dev-experience-preferences.md) 與 [目前功能狀態](CURRENT_STATE.md)，接續工作時核對[共用時程表](#共用時程表)，再讀相關領域。需要操作／啟動時讀 [標準流程](WORKFLOWS.md) 與 [RUNTIME.md](RUNTIME.md)。不要先掃描資料庫或大型 vendor bundle。
2. 依下表只讀相關 Level 2 文件；再按需要深入 references。延續本次 Wiki 討論時，先讀 CURRENT_STATE 的「有效交接」，再讀 RESEARCH_LAYERS 的「已確認產品意圖與取代關係」；舊工作數字與歷史需求不能覆蓋這兩處。
3. 編輯前回到文件列出的原始碼核對；文件不取代當下程式、測試或使用者指示。
4. 修改前查看 [變更紀錄](CHANGELOG.md) 及相關事故／避坑紀錄；依 [TESTING.md](TESTING.md) 選擇回歸檢查；有新行為時更新對應 spec。

`project-spec-graph-onboarding` 共用此入口：先確認 Git 現況，再選任務文件與核對原始碼。依本次使用者指示使用 Graphify-first；圖過期先更新相關內容，無法更新時明示 stale 並使用範圍限定的 `rg`。已知能力缺口見 [文件盤點](references/DOCUMENT_INVENTORY.md)，驗收依據見 [TESTING.md](TESTING.md)。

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

- 文章快取、完整圖譜快取、快照與 GPU 預算是不同層。3D 預設 800／最高 2400，不裁切完整結果；新關聯工作以目前已載入的來源／日期全集計算，先顯示最多 160 筆的優先結果，再分批補完。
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
- [PRICE_LENS.md](PRICE_LENS.md) 與 [新聞閱讀與查證](references/news-reading-20261219.md) 涵蓋跨股報酬、圖內命中、返回位置、時間精度、Wiki 引文與操作計時。入口為 `graphSymbol`、`rankKeyword`、`relatedNews`、`publicationState` 和 `tests/browser_news_reading.py`。
- [TOOL_DOCK.md](TOOL_DOCK.md)：右側工具停靠、可調整分隔線、版面保存與拖曳邊界。

- [RESEARCH_LAYERS.md](RESEARCH_LAYERS.md)：L1／分類／Lens／L2 垂直流程、BDD 邊界、API、遷移與限制。

Chat L1／L2 證據整合與日期、MCP、表格驗收：[CHAT_RESEARCH_BDD.md](CHAT_RESEARCH_BDD.md)。

## 共用時程表

在同一個工作目錄開新對話時，Agent-Schedule 共用 `agent-schedule-out/stocknexus.json`。固定進度頁為 `agent-schedule-out/stocknexus.html`，重新整理即可看到最新輸出。`agent-schedule-out/index.html` 列出已登記的對話。這些檔案留在本機，Git 與 Graphify 均排除執行紀錄和對話連結。

在專案根目錄執行下列指令。新對話第一次登記時就指定共用檔案，避免另開空表。缺少真實對話 ID 或只想查閱時，略過登記，直接檢查 `status` 和 `pending`。

```sh
S="${CODEX_HOME:-$HOME/.codex}/skills/agent-schedule/scripts"
P=agent-schedule-out/stocknexus.json
python3 -B "$S/workspace.py" --schedule "$P"
python3 -B "$S/schedule.py" "$P" status
python3 -B "$S/schedule.py" "$P" pending
```

先對照 Git、待辦、前置條件及租約。按 Agent-Schedule 流程領取本次工作、更新進度、回填驗證證據。Git 里程碑標示提交日，未推算工時。待評估項目只記錄觀察，日期不代表執行授權。

若要即時檢視或回寫，沿用本機已開啟的同步頁。服務停止後可執行 `python3 -B "$S/schedule.py" "$P" watch --port 41769`，開啟終端顯示的本機網址。此模式預設只同步，無自動喚醒。直接開啟 HTML 編輯時，需另外匯出才可保留變更。
