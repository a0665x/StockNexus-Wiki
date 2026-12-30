# REST、Swagger 與 MCP 邊界

外部 Agent 入口為 `GET /api/agent/workflows`，可由 `/api/capabilities` 的 `agent_workflows` 發現。見 [Agent 操作指南](../docs/AGENT_API.md)、[流程定義](../news_atlas/agent_workflows.py)及[隔離 HTTP 驗收](../tests/test_agent_http.py)。

The optional graph sync and compact jobs query parameters are documented alongside their [response and fallback contracts](references/wiki-cache-classifier-20261120.md#runtime-behavior). Existing callers can still read the full endpoints.

入口：[PROJECT_MAP.md](PROJECT_MAP.md)。完整操作表與 request 示意保留於 [docs/API.md](../docs/API.md)，此處只提供開發定位，避免兩份巨型 API 清單漂移。

## 文件與路由

- `/docs`：本地 Swagger UI，資源在 dist/vendor，不依賴 CDN。
- `/openapi.json`：由 [openapi.py](../news_atlas/openapi.py) 即時計算 OpenAPI 3.1。
- `/api/schema` 與 `/schema/news-atlas.schema.json`：canonical JSON Schema。
- `/api/status` 與 `/api/capabilities`：DB／功能資訊，不回傳 key。

早期核心新聞／Chat API 分為新聞（串流／單 JSON 搜尋、唯讀快取、article observations）、純圖譜轉換（normalize/build/filter/explore/timeline）、channels/classify、snapshots/view validate。實際 dispatch 在 [server.py](../server.py)、[api.py](../news_atlas/api.py)。

## 合約要點

一般 POST 需 application/json；文件匯入例外使用 application/x-ndjson，見下節。一般 body 上限 16384 bytes；snapshots、classify 及 api.POST_PATHS 接受最多 268435456 bytes（256 MiB；超過明確拒絕，不截斷）。驗證錯誤 400，找不到資源 404，Content-Type 錯誤 415，建立快照 201。HTTP 200 不等於來源成功或歷史完整。

## Document collections (2026-11-19)

`GET /api/documents` reads the collection/source catalog, current nodes or an exact historical revision. `POST /api/documents/import` requires `collection`, `source` and `mode=preview|apply`, with a raw UTF-8 JSONL body (`application/x-ndjson`, maximum 32 MiB). Preview does not persist document data; apply appends changed revisions. Both endpoints use the existing allowed-host/same-origin guard. The UI is `/documents`; this route is independent of stock Wiki jobs and the JSON-body limits above. Full parameters, persistence and source owners: [DOCUMENT_IMPORT](DOCUMENT_IMPORT.md).

`/api/search` 是 NDJSON：cache/status/source/heartbeat/done，一行一物件。`/api/search/result` 聚合成單一 JSON，檢查 partial 及每來源 warnings/error/cache。兩者會外連並寫 acquisition cache。

`/api/cache/graph` 不外連；normalize/build/filter/explore/timeline/classify/view validate 不保存傳入文章。圖譜輸入通常全部已提供 節點、6000 邊；classify 可 2400 篇。快照按來源分區驗證，不可把 merged IDs 直接當每來源儲存格式。

`/api/graph/explore` 接 graph + query/limit，或 graph + root_ids（二選一）；結果帶 roots/evidence、各樹、shared_nodes、method。Python 排名與 JS 排名必須保持一致。當前 method：weighted_prefix_v2。這個 REST 操作供外部 client 用；瀏覽器圖內搜尋直接在本地計算，不依賴它。

## 未來 MCP

OpenAPI operationId 與 x-mcp annotations 提供候選 tools 提示，一般新聞 API 尚未包裝成 MCP；Chat 的 stdio MCP 已實作，見 [CHAT_AGENT](CHAT_AGENT.md)。包裝時保留只讀、寫 DB、刪自訂分類及外連的差異；單 JSON 搜尋適合不處理 NDJSON 的 client。REST 不遠端控制已開頁面的 DOM／相機／瀏覽器 localStorage。公開 gateway 需另有認證與授權設計。

增加 API 時同步 server 路由、api dispatch、OpenAPI request/response、驗證測試；涉及 schema 改動再更新 canonical schema 與舊快照相容性。不要只改 Swagger 畫面而未實作路由。

`POST /api/settings/massive-key`（key writeOnly）與 DELETE 用於主機明確記住／忘記，僅回 configured。SearchRequest／快照 metadata 支援 rss_region；`/api/capabilities` 提供 regions 對照。完整 operation 清單以目前 `/openapi.json` 為準，另含下述 Wiki／Project／Arena 路由。

`POST /api/graph/build` 可傳 `articles`（全部已提供）或 `source_graphs`（google/yahoo/massive，各全部已提供，二選一），並帶可選 relation_settings。重算只讀傳入文章，不外連／不寫 DB；未知日期 null 保留為孤立點。返回 GraphPayload.relation_settings，預設 rules-v1，自訂 rules-v2，schema 同時接受兩者。快照 view.relation_settings 經同一驗證器清理並持久化；省略時 defaults。具體欄位見 OpenAPI 的 relation_settings schema。

圖譜、normalize、classify、探索與快照移除文章／連線數量的固定裁切與驗證上限；GraphPayload.display_limit 為 null，capabilities.limits.articles／relations 為 null。每條連線的規則／鄰居預算與探索樹的 roots／depth 等仍受設定約束，與文章是否保留分開。

Search stream update (2026-11-02): SearchRequest accepts `relation_settings`. `cache`
and `source` graph payloads have `relations_pending: true` and empty edges. After sources,
`phase: relations` and heartbeat events precede the final `graph` event with
`relations_pending: false`. On computation failure `graph_error` retains the prior news,
then `done` closes the stream. `/api/search/result` reports `partial: true` for incomplete
relations as well as provider coverage errors. GPU budgets are client-only.

Chat 同源代理：GET `/api/chat/status`；POST `/api/chat/session|sync|turn|cancel|reset`。
`turn` 為 NDJSON；其他為 JSON。工作階段 capability 保存在記憶體，以 Authorization bearer 傳遞。
詳細 runtime 與安全邊界見 [CHAT_AGENT](CHAT_AGENT.md)。

股價大小證據：`POST /api/prices/lens`；交易日公式、ticker 邊界與六小時快取見 [PRICE_LENS.md](PRICE_LENS.md)。

新增 `POST /api/graph/preview`（NDJSON、最多2400不同節點），搜尋可指定 `defer_relations:true`。範圍、配對計數及局部快照契約見 [視圖關聯流程](references/view-first-relations-20261104.md)。

`POST /api/graph/preview` 新增 `include_cross`（預設true）；分組畫面送false。progress/result的 `pairs_computed`／`pairs_reused` 區分新評分與快取命中，`pairs_checked`仍是掃描數。快照view新增 `render_budget`、`relation_cache_version`、`relation_scope_sources`、`relation_views`（最多12組）；細節見OpenAPI及[增量重用說明](references/view-first-relations-20261104.md)。


### Wiki 新建股票來源（2026-11-14）
`GET /api/wiki/status` 新增 `news_databases: [{instrument,ticker,articles}]`。`POST /api/wiki/plan` 與 `/apply` 支援 `news_db:true`（global scope），以已存在的對應股票新聞 DB 為唯一輸入，遵守 date_range 與 10,000 篇界限。此路徑不擷取外部新聞。

`POST /api/wiki/configure` 可在沒有活動 extraction/classification 工作時保存 `model`／`reasoning_effort`，保留日期、凍結範圍與成果，不重新建立 plan；有活動工作時拒絕。

## 情境式唯讀查詢（2026-11-14）
新增 `/api/context/catalog|news|related|prices|l1|l2`，不受畫面節點預算限制、不外連、不建立 DB／研究工作。實作 [context_api.py](../news_atlas/context_api.py)；完整使用契約與情境路由在 [獨立 Skill](../skills/stocknexus-research-api/SKILL.md) 及其 [API 表](../skills/stocknexus-research-api/references/routes.md)。Chat 新增 `read_database` 經原 session/tool capability 與瀏覽器同源取用；回應時股票切換會拒絕過期結果。既有文章／graph／Wiki 路由保留。操作總數以實際 OpenAPI 為準，本文歷史 29 個數字不代表目前總數。

### Agent 更新與修訂流程

Swagger 首頁列出下列可串接的操作。整條 HTTP 流程的隔離驗收在 [test_agent_workflow.py](../tests/test_agent_workflow.py)，使用正式 handler 和 SQLite，來源及模型使用 fixture。

1. GET `/api/context/catalog` 查看股票、新聞筆數、L1 最新版本、目前 owner 的 L2 run 數。
2. POST `/api/cache/graph` 提供 instrument、sources、起迄日期。依各來源的 missing_ranges 決定是否 POST `/api/search`。搜尋輸入的 end 含當天，缺口的 end 不含當天。沿用原搜尋條件即只補缺口。消費 NDJSON 的 cache、status、heartbeat、source、done，再查 coverage。
3. GET `/api/wiki/models`，POST `/api/wiki/plan` 指定 model、instrument、news_db:true、scope:global 及 date_range。update 編譯新證據，review 重新評估已處理證據。POST `/api/wiki/jobs` 送 plan_id，GET 同路徑帶 instrument 觀察目前工作。
4. GET `/api/context/graph` 帶 instrument，選 collection=nodes 或 edges。後續頁帶首次回傳的 version 和 next_offset 作為 offset。edges 加節點 id 可讀取該節點全部入邊與出邊，包括 SUPPORTS、CONTRADICTS 及 UPDATES。完整分頁獨立於 3D 預算。模型維護仍以批次選取相關觀點。
5. GET `/api/wiki/research/availability`，POST query，GET job，依 payload.run_id 讀 run，再 save 為 live 或 pinned。刷新 live 傳 lens_id 與 expected_revision。來源更正可以 source-status 登記 corrected 或 retracted 並附理由。舊 run 保留原快照。
6. GET `/api/chat/models` 回傳目前 Codex 全目錄。`POST /api/chat/turn` 可指定 model。Wiki、Project 與文件處理共用 Chat 的完整可見模型目錄及主機五分鐘的 model/list 快取。Wiki 依目錄驗證模型 ID 與支援的推理深度。

7. 合併後可用 research/comparison-candidates 以 q、offset 搜尋同股的精確觀點 ref。POST research/compare 傳 instrument、refs（兩個）、model 與選用 reasoning_effort；GET research/job 查看狀態，完成後依 payload.comparison_id 讀 research/comparison。research/comparisons 可分頁查看本機比對紀錄。


### Parallel Wiki tree jobs (2026-11-20)

`POST /api/wiki/plan|apply` accepts integer `workers: 1|3|5|10` (default 1). Values above 1 require Graph root incremental update. This caps concurrent calls; it does not multiply a throughput estimate. Config and parent job payloads freeze the count and model. `GET /api/wiki/jobs` and graph coverage return `coverage.trees: {total,done,pending}` for a coverage forest, otherwise null. Each tree completes after all its targets have extraction credit; `scope_done/scope_total` still measure articles. `jobs[].payload.workers_state` exposes per-lane `status`, `stage`, `model`, `root_id`, `tree`, `total_trees`, `parts`, `completed_parts`, `targets`, `context_articles`, and any error. Tree ordinals are identifiers, not progress numerators. Stop cancels the parent and all bridge calls; committed segments remain available for explicit resumption. See [Wiki runtime](WIKI_RUNTIME.md).

## 2026-11-20 Chat conversation history

`POST /api/chat/session` accepts optional `owner` (browser history capability) and `surface` (`news` or `wiki`), returning a session token and owner capability. `POST /api/chat/history` with the session bearer returns conversation summaries for that owner/surface. `POST /api/chat/conversation` accepts `{action: "open" | "delete", id}`; open returns stored messages, delete removes the application record. Both validate ownership and reject active-conversation conflicts. SDK thread IDs and tool tokens are not public fields. `reset` starts a fresh conversation while preserving earlier history. Turn streams additionally emit `{type: "conversation", id}` for browser restoration. Existing origin/identity checks remain mandatory. See [history contract](references/unslop-20261120.md).


## Project research pools — December 4, 2026

All `/api/projects` operations require the existing allowed same-origin/local-host policy. GET does not start models. `project` is the stable server-generated identity; client-provided `files`, news rows or extra target fields cannot retarget a frozen update.

- GET `catalog`, `status?project=…`, `graph`, `documents`, `article`, `original`, `research?kind=runs|run|job`: catalog, current state, graphs, fixed citations and research results.
- POST `create`: `name`, `mode=linked|upload`, optional `folder`, and a creation `request_id` for retry deduplication. Linked folders must be inside configured roots.
- POST `configure`: `project`, optional `name`, `news_sources`. Missing company sources are explicit gaps; no implicit fetch or stock binding.
- POST `scan`: synchronize the allowed linked folder; no model. POST `upload?project=…&path=…` copies one file, at most 64 MiB. POST `remove` stages removal from an uploaded pool. Relative paths cannot escape the Project.
- POST `update`: `project`, explicit `model`. Freezes current source content, reuses active work on duplicate submission, and publishes each validated file as it becomes available; pending files remain explicit. POST `cancel` rejects later publication.
- POST `research-preview`, `research`: `project`, `query`, `scope_mode=project|window`, optional `lookback_days` and `include_background`; research additionally requires `model`. POST `research-cancel` retains previous results.

[Source ownership, time policy and BDD](references/project-research-pools.md). Source folder scanning continues with the page closed. News fetching remains a separate existing News operation. The Project UI does not expose internal generations as selectable versions.

## Native Project workbench revision — 2026-12-04

`GET /api/projects/folders` browses host folders; `POST choose-folder` grants the selected folder; `create` accepts `mode=host`, `folder_grant`, name and actual `news_sources`. Duplicate folders are opened from the catalog, not implicitly reconfigured by create. `GET semantic` reads complete or explicitly requested draft graphs with generation/cursor deltas; `GET progress` reports current shared model slots. `POST update` now starts only document semantics (`workers`, `cross_document`, `candidate_limit`); `wiki-start` and `wiki-cancel` manage explicit L1; research remains separate L2. `configure.colors` is display-only and allowed while processing. [Contract](references/project-workbench-revision.md).

Project workers default to **5**, accept integer **1–10** regardless of file count, and map legacy `auto` to 5. Reads, passage-analysis batches and relation batches share this one pool; a large PDF can fill multiple slots. No nested relation pool exceeds the selected limit. `semantic_job.work_queue` reports active/queued/done/failed/skipped/total tasks; per-document `done/total` count successful batches, with `active_batches`, `queued_batches`, and `active_relations` for truthful UI activity. `model_calls` maps call IDs to file(s), kind and retry attempt; `GET progress` separately reports global model-slot waits. Settings freeze at Start. Cancel blocks late publication; validated batch caches remain reusable. [Q01–Q03 contract](references/project-workflow-20261207.md).

## Project 漸進工作流程 — 2026-12-07（覆蓋上方 Project 行為）

- `catalog.news_l1` 列既有新聞 Wiki 與可選版本；`configure.news_l1=[{instrument,version}]` 保存獨立固定副本。`news_sources` 只供歷史相容，不再匯入 Project L1。
- `configure.excluded_files` 改下一次 L1 的納入檔案；原件、文件圖與歷史研究保留。同內容檔案依內容身分映射仍被選取的路徑。
- `status.available_file_hashes` 是已發布文件圖的 `{relative_path: content_hash}` 唯讀對照；同名檔替換後仍回傳舊發布 hash，前端與當前 `files[].hash` 比對，避免誤標完成。
- `status.available_files`、`l1_files`、`wiki_opinion_count` 區分文件圖、L1 可用量；文件與 L1 漸進發布，L2 可在其他階段仍運行時固定已完成輸入。
- `update.candidate_limit` 範圍 0–12，預設 6；大於 6 採深入核對預算。時間未知不建立假時間邊。淡線、緊密度等純顯示不呼叫此 API。
- `POST taxonomy` 需要 `project,term,expected_revision`，傳 `label` 改名或 `merge_into` 合併；只改 Project 分類與人工歸屬。L1 正在處理時拒絕分類修改。
- `research?kind=runs` 同時提供 `studies`（按問題分組的 latest/history）；L2 固定副本與歷史存在 Project 獨立研究庫。明確 API `window` 規則對文件及固定新聞均有效；畫面以整個 Project 的已完成 L1 為主，不重複要求新聞期間。

[完整契約與 BDD](references/project-workflow-20261207.md)。本輪部署狀態以 CURRENT_STATE 為準。
