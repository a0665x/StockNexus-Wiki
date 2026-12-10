# 2026-12-10 — 全局關聯與可用的時間證據鏈（8765 已部署）

- News 關聯以目前已載入／選定的來源與日期全集運算，與 GPU 顯示預算分離；最多 160 筆先行結果、來源分批完成、互動停止後套圖、舊請求隔離。不是跨所有股票 DB 的搜尋。
- L1 提案新增雙語支持理由與具體待查證項目；引用逐字核對、報導觀察、條件推論、修訂／反證及失效依賴分開顯示。L2 按分支保留可用資料，新的證據包排除前提已變動的解讀；Arena 保留條件及失效條件。舊不足標記不自動升級，沒有自動外部查證。
- Project 移除文件只改目前可見範圍與資格，保留歷史節點／關聯；歸屬事件按可知時間回放。現行數量、分類、模型上下文與重試均排除退休資料；舊版缺少歷史歸屬時明示未知。
- 驗證：140 項 Python、40 項 Chat 模型介面／Arena Node 測試、7 個 Node／DOM 檔通過；真實 Chromium fixture 以 5,637 篇、GPU 800 完成 35 個檢查點。使用者另外明確同意兩則 GOOGL 既有摘要的一次 gpt-6.1-sol 隔離驗證：2 項觀點、4 段逐字引用、雙語與具體缺口均通過；結果只存暫存區，並非財務事實的獨立查核或全庫品質驗證。
- 8765 healthy image `5a0d4a8dedff`；四份正式前端資產與工作目錄相符，主機模型橋接已載入新提示。唯讀 GOOGL 節點 API 確認 `insufficient` 保留而 `debate_use=source_only`、引用和時間欄位可用。部署前後 15 份新聞／Wiki DB、212 個表的 schema＋內容指紋相同，無活動模型工作；沒有批次重寫既有 Wiki。
- [契約、BDD、限制及程式入口](references/global-relations-evidence-20261210.md)。本次尚未提交或推送 Git；原本圖片刪除與 worktrees 改動未處理。

# 2026-12-09 — 修正 News 來源分組後節點消失


## 2026-12-10 — Spec graph view and resumable maintenance

- `graphify-out/spec-graph.html` derives intent/spec/code/test lanes from the shared graph; preserves original IDs, provenance and confidence without manufacturing coverage edges.
- `scripts/project_graph.py resume|checkpoint|update|views|finalize` saves atomic, bounded maintenance state; update/export produce both views, while pending document semantics prevents finalization.
- Project direction/history and maintenance routes live in PROJECT_MAP and [project-graph](references/project-graph.md). Onboarding skill now discovers those routes and saved handoffs before checking current hashes.
- Validation: 16 Python checks and spec-view DOM interactions passed; browser observed bilingual search, selection and original-evidence disclosure. This is tooling/documentation work; production 8765 remains the Arena placard runtime `9000e29`.

## 2026-12-10 — Arena 立牌與共享查碼索引

- 8765 已部署 `9000e29`：支持／反對改為左右席位旁立牌，雙語與原生備援保留，移開右上席位控制。
- 驗證：真實介面切換中英；3D CSS 排版 fixture 在 720／580／320px 各開／關席位無重疊；黑板語言 DOM 回歸通過。內建瀏覽器無 WebGL、截圖 API 亦無法擷取，因此不宣稱完整 3D 視覺驗收。無模型請求，部署沿用原資料掛載。
- 使用者指定 Graphify-first，見 [共享索引維護](references/project-graph.md)。目前功能入口已依 source 修正時間軸降級、Project L1／L2、段落探索、Wiki 輪詢／工作槽／deadline／checkpoint 等舊描述；歷史提案保留歷史身分。
- 索引 freshness 比對內容 bytes，程式 AST 與文件語意分開；7 項邊界測試通過。實際圖範圍、hash、擷取覆蓋及健康診斷以 `graphify-out/build-info.json` 為準；圖不能代替全部功能驗測。

快照座標只保存及套用 XYZ，避免分組切換時舊 ID 覆蓋目前節點，導致 force-graph 連線找不到端點並停止繪圖。重設視角先重啟動畫，保留資料與選取。新增超出顯示上限座標、反覆分組及重設視角的回歸測試。[原因與 BDD](references/news-source-grouping-20261209.md)。

# 2026-12-09 — Project 圖形失敗不再中斷資料開啟

隔離 renderer 建立失敗與 Project 資料讀取，保留文件、節點、引用及 Agent 範圍；空／隱藏頁面延後建立，故障後只由明確重試重新建立，清理舊資源並處理 context lost／restored。實際內建瀏覽器仍回報 WebGL Disabled，未宣稱修復其底層圖形功能。[診斷與 BDD](references/graph-stability-20261209.md)。

# 2026-12-09 — 3D 故障不再自動切到 timeline table

移除 News WebGL 故障時的自動時間軸降級；保留 3D 工作區、資料與選取，顯示原因及重試。舊 timeline 快照以 3D 開啟，移除 Agent 的隱藏時間軸控制，更新原本錯把 timeline 當正確結果的故障測試。[修正契約](references/news-3d-recovery.md)。

# 2026-12-09 — 清理 Arena 衍生素材與精簡 README

依現行場景及角色預覽的載入／下載關係，移除 31 個過時衍生輸出與路由，保留原始角色、場景參考圖與可編輯來源。中英 README 恢復以原始示意圖作為互動資料流入口，移除「跟著畫面操作」介紹及例圖；標誌上下裁切為 2172 × 252，字樣像素不變。[範圍與驗證](references/arena-asset-cleanup.md)。

# 2026-12-09 — README 操作截圖與互動導覽

- 新增繁中／English 各 17 步驟的唯讀教學：全頁定位、參數放大、資料影響及 Archify 資料流節點跳轉。GitHub README 用靜態預覽，完整頁面位於 `/guide/` 與 `/guide/en.html`，語言切換保留步驟，兩版各有截圖與資料流，也可離線開啟。
- README 中舊 Collection／自動文件 AI 說明改為目前 Project → 文件圖 → 文件 L1 → 問題＋固定新聞 L1 版本的 L2 流程。
- 教材由實際介面配合隔離教學資料擷取，不含正式 PDF 或模型回覆；服務新增有目錄邊界檢查的靜態路由。[行為與驗證](references/operation-guide.md)。

# 2026-12-09 — 安靜、自適應背景確認

例行 Wiki 工作狀態與目錄讀取不再登記為正在執行的工作。共用排程依操作／閒置、可見性、實際工作與回應品質變頻，涵蓋 Wiki、Project、全局工作及 L2 可用狀態；隱藏無工作暫停，返回補查，失敗退避。明確啟動與就緒防護保留。[契約與驗證](references/adaptive-background-checks.md)。

# 2026-12-08 — 合併專案開啟與建立入口

單一下拉選單以「＋新增專案」為第一項，後續直接開啟已有專案；文件／Wiki 共用，移除額外 radio。保留草稿與已選專案，防止晚回覆覆蓋選擇。7 Node／DOM 檔、24 隔離瀏覽器檢查點及 7 項正式操作通過，部署至 8765 image `18bee4e764b6`。[驗證記錄](../design/project-picker-20261208/README.md)。

# 2026-12-07 — 文件知識樹狀態總覽

文件以樹色合併為總覽 bar，斜線／點狀／純色區分可用、未完工及新增；500ms 提示與可展開小字明細保留逐檔進度／動畫。探索與光暈字型對齊 News。同名替換以已發布內容 hash 核對；等待既有工作完成後部署至 8765，沒有新增模型工作。31 Python、6 Node／DOM 檔、13 隔離瀏覽器與 8 項部署後 UI 檢查通過；14 DB／8 PDF 不變。[結果](../design/project-document-summary-20261207/README.md)。

# 2026-12-07 — Project 工作池與多層語意探索

文件數不再限制 worker：預設 5、上限 10 的單一工作池排程讀取、段落與關聯批次；成功快取、完整文件發布及取消保護保留。段落可按層數／分支／關係／跨檔探索，確認的探索一起加入 Agent；原文件結構選取獨立。新增每 Project 光暈設定，自動計算群落距離，改稱「文件知識樹」，依實際分析／關聯狀態播放生長動畫。

114 Python、23 Chat／語意、11 Node／DOM 檔、13 隔離瀏覽器及正式圖 15 項操作通過。部署至 8765 image `719b86f38ae0`；14 個既有 DB／7 PDF 不變，未新啟動模型。[本輪證據](../design/project-queue-exploration-20261207/README.md)。

# 2026-12-07 — Project 星系選取與可理解 PDF 進度

共用 News 的指標／光暈，保留文件根、章節、段落及邊的 Agent 範圍；明確按鈕可選整份文件樹。修正圖面尺寸變更後命中偏移。PDF 改為階段、進度條及生長樹圖示，單檔完成與跨文件關聯整合分開。8 個 Node／DOM 檔、12 個隔離瀏覽器檢查點及正式圖 11 項操作通過。

已部署 8765 image `1f9d232e30a52`，6 份資產一致，14 個既有 DB／7 PDF 未變。部署前既有 Wiki 因模型連線逾時失敗；沒有中斷、清空或自動重跑。[驗證與範圍](../design/project-focus-20261207/README.md)。

# 2026-12-07 — 8765 真實 PDF 部署驗收與引用修正

授權的 7 PDF／373 頁以真實模型完成，產生 1,013 條跨檔關聯；2,708 段引文及頁碼核對通過，實際點 tree 後的 Agent 對話與 PDF 開啟成功。14 個既有 DB 與原始 PDF 全部未變。已部署 healthy image `3062157a3339`，未 commit／push。[完整結果與範圍](../design/project-live-20261207/README.md)。

實測修正合併段落的引文頁碼、Agent 站內 Markdown 引用連結、超長模型別名的一次格式修正，以及重用文件阻塞 PDF workers。108 Python、23 Node、8 DOM、10 Chromium 及既有 Chat／研究瀏覽器回歸通過。

# 2026-12-07 — Project 漸進工作流程與跨 PDF edge

文件／L1 逐份可用；Project L1 與新聞分離，L2 固定選取的新聞 L1 副本；獨立研究歷史。共用 Wiki 模式、Project 分類改名／合併、跨檔候選與淡線原文、tree／分支 Chat 已實作。107 後端、22 Chat／語意、7 DOM 檔案、10 Chromium 檢查點通過；外部模型均為 fixture。此為初始隔離階段，當時未部署／提交／推送；後續正式驗收見上節。[規格](references/project-workflow-20261207.md) · [驗證與限制](references/project-workflow-validation-20261207.md)。

## 2026-12-06 — Cross-machine development handoff

- Consolidate recent document, Wiki, model-bridge and Arena changes into [a portable handoff](references/handoff-20261206.md), with startup, test dependencies, source owners and remaining work.
- Keep all test screenshots local as requested; include text checkpoints and a content-free real-document verification summary. Real-document transcripts and detailed runtime reports remain local. Existing application data and Codex login are transferred separately from Git.
- Make the opt-in live harness accept the local dataset, browser, dependency and output locations through environment variables. This delivery does not repeat paid inference or deployment.

## 2026-12-06 — Real PDF / Codex acceptance and empty-L1 recovery

- Restore missing host SDK dependencies and actionable launcher/model connection diagnostics.
- Repair exact-quote proposals once, omit only unverifiable optional links with an explicit count, and retain strict coverage/backend validation. Independent relation batches use bounded selected capacity.
- Extract attributed personal-document propositions without a financial-impact gate; expose and explicitly retry empty L1, preserving prior snapshots and blocking empty L2.
- Bound document galaxy layout, keep roots clickable, render L2 assumptions/gaps and correct cancellation status. Cancel the active SDK call and prevent post-cancel review or late errors from overwriting cancelled research. [真實文件、模型與驗收範圍](../design/project-live-20261205/README.md).

## 2026-12-05 — Folder-first creation and personal-document settings

- Fill blank project names from selected folders/files and show why Create and upload is disabled. Enumerate dropped directories recursively, including multiple directory-reader batches, while preserving nested paths.
- Keep LLM settings visible during creation, allow model refresh and preserve the selected document concurrency through upload. An offline model bridge does not prevent uploading.
- Remove news-period and publication-proximity display filters from the personal-document dialog. [Behavior and evidence](../design/project-create-fix-20261205/README.md).

## 2026-12-05 — Source-focused Project workbench and Information Debate Arena

- Move Project processing/model/progress and Wiki research inputs left; keep sources, citations and scoped Chat on the right. Select document/chapter descendants using structure, individual passages or relation endpoints without crossing project ownership.
- Fix the Project Chat tab sliding outside the panel and keep source selection when clicking the reader. Clarify selected document evidence and unknown-date background.
- Rename Arena navigation/title, remove camera/animation controls and gesture instructions, preserve physical picking/dragging and system reduced-motion support. Browser tests use real pointer/keyboard gestures instead of removed buttons.
- [Evidence, limitations and images](../design/workbench-interactions-20261205/README.md). Deployment is recorded separately in CURRENT_STATE.

## 2026-12-05 — Native Project uploads and file management

- Default Project creation to the device file picker, with multiple files, folder selection, drag/drop and a reviewable queue. Keep linked server folders under Advanced.
- Upload through the existing versioned Project API, preserve successful files on partial failure, retry only unsuccessful files, pin the destination across navigation, and retain old originals when removing project membership.
- Restore projects and manage files even when the model bridge is unavailable. Stack the workbench on narrow screens so the file manager stays usable.
- [Implementation and proposed News/document → Wiki design](references/unified-wiki-source-plan.md). The proposed unified evidence/source UI is not claimed implemented.

## 2026-12-05 — News-selected Wiki and explicit document L1 inputs

- Remove the saved-Wiki picker; confirmed News selection loads its existing Wiki or preserves an empty stock selection. Switching views or selecting inputs never starts inference.
- Remove custom-document stock binding. Build document graphs independently; choose news/documents in Wiki and freeze them for L1. Reject new L2 on changed evidence. Retain old bindings and publications without implicit inclusion in new stock-only L1.
- [Ownership, behavior, remaining unified-UI scope](references/unified-wiki-source-plan.md). Validation and deployment are recorded in CURRENT_STATE / TESTING.

## 2026-12-04 — Project L2 freshness and partial PDF recovery

- Reject new L2 requests against stale L1 or active document-graph updates at the Project API, while keeping saved research readable. Show the actual next step and compare relation settings by field values.
- Preserve successful PDF previews, retain failed files after importing successes, and support isolated retry/replacement. Add real browser interaction and wait/state evidence; bump changed frontend asset versions.
- [Correction evidence and remaining scope](../design/unified-wiki-fixes-20261204/README.md). Unified Wiki source selection remains planned; this batch is not deployed.

## 2026-12-04 — Project research pools implementation

- Added stable Project creation/reuse, linked-folder synchronization, one-time folder upload, content deduplication, pending counts and explicit AI updates. Added multi-company news references, private-state publication, cancellation/restart safeguards, whole-project/window-background L2 and stale-result notices.
- Added Project UI and shared custom-document/Wiki navigation, preserving legacy collections. Added 12 service BDD groups, 2 HTTP boundary groups, a DOM race test and five real-browser checkpoints. [Implementation and evidence](../design/project-research-20261204/README.md).
- Deployed with a read-only linked folder; the real 7-PDF Project is synchronized and awaiting explicit Update. Verified unchanged logical contents of 14 existing DBs, matching served source and a healthy runtime. Project operations are documented in generated OpenAPI. No real model analysis was started.

## 2026-12-04 — Project research-pool design and BDD specification

- Recorded the user-selected scope: design first, automatic folder change detection, and manual AI update. Specified stable Project ownership, recursive source copies, shared news references, Project L1/L2, current-result publication and 24 BDD scenarios with four browser journeys. [Design and current limitations](references/project-research-pools.md).
- Documentation only. Read-only inventory found 7 PDFs in the requested folder; no copy, analysis, migration or deployment. Project acceptance is not yet implemented or executed.

## 2026-12-04 — Document scope, unknown dates and misuse BDD

- Separate company tags from explicit stock L1 binding, keep source links from opting users into bindings, and reject research-Wiki IDs as stock targets. Retain existing bindings and independent source databases.
- Prevent a failed mixed selection from falling back to the stock Wiki; handle partially initialized Wikis during workspace autosave and correct mode selection after leaving documents.
- Show unknown publication-date counts, clarify whole-collection versus stock input, and disclose L2 exclusions without substituting import time. Document the combined research view and immutable input identities.
- Passed 89 backend tests, 9 DOM scenarios, 4 semantic adapter fixtures and five real-browser checkpoints. [Commands and boundaries](TESTING.md#document-scope-and-time-bdd--december-4-2026) · [design and BDD](references/document-scope-and-time.md) · [captures](../design/document-scope-20261204/README.md). Subsequently deployed with user-requested `./run.sh up`; one healthy container, Chat running, and served-source checks pass with the existing data mount retained.

## 2026-12-01 — Two reusable visual development methods

- Added portable [Graph](methods/graph-3d/README.md) and [scene/character](methods/scene-characters/README.md) guides: data/render boundaries, stardust glow, asset and sprite production, direction/depth, task-preserving drag, lifecycle, performance diagnosis and real-action BDD.
- Kept current source, failed prototypes and remaining limitations in a separate [evidence appendix](methods/source-notes.md). Added dependency-free examples with 10 boundary checks and linked the catalog from project/UI/Arena/CodeGraph entries.
- Documentation/examples only; application and deployment unchanged. Verification scope: [TESTING](TESTING.md).

## 2026-12-01 — Measured browser journeys and interaction gaps

- Added nine executable BDD journeys with actual mouse, keyboard, forms, page/history navigation, source reading, model editing, drag/drop, mobile controls, four discussion rounds, later reviewers, cancellation and failure recovery. The fixture uses real HTTP/SQLite and the production Arena engine/SSE with a deterministic external model adapter.
- Added per-step before/after captures, expected/actual states, DOM/HTTP timelines, separate action/result waits, timing-budget warnings, seeded exploration, optional traces and a guarded live-read-only mode. Recorder validation preserves failures and incomplete execution honestly.
- Reproduced and fixed the stock synchronization race, camera controls covering the seat picker, and queued archive tasks overtaking a dropped actor's interrupted job.
- Final fixture acceptance: **69 steps pass**, with **11 timing warnings retained**; 34 Node runner tests and 11 Python tests pass. Updated scoped user preferences and CodeGraph entry points. [Contract](references/arena-user-journeys.md), [evidence and open gaps](../design/arena-user-journeys-20261201/README.md), [deployment status](CURRENT_STATE.md).
- Deployed `46aa99a` with a healthy container and exact served-byte matches. Actual TSLA read-only acceptance adds **24 passing steps / 3 timing warnings**; all five existing hearings remain unchanged. No paid model run, import or production preference update.

## 2026-11-29 — Arena viewport isolation and hearing controls

- Defer News/Wiki fitting until visible; preserve same-stock cameras and recalibrate legacy stored camera values once. Validate the viewport version at the workspace persistence boundary.
- Require released actors to land in the task's connected navigation component; widen furniture separation from one shared layout and bring the default framing closer. Keep configuration buttons stable across orbit angles.
- Edit reserve agents directly; show complete provider model selects independent of Wiki restrictions. Add real stage progress and per-round public statements; move court events into a nonmodal movable, resizable window.
- Actual 800-node acceptance caught a second camera race: defer engine-stop fitting until mesh/world matrices update, and reheat before synchronous resume. Viewport v3 clears previously poisoned cameras while preserving future custom views. Dense/small regression and real TSLA viewport tests pass.
- Deployed `dcf7b81`, verified 42 frontend and 2 backend files, all three production suites and unchanged TSLA/NVDA archives; full provider catalogs match host metadata. No new inference/import.
- Tests, deployment and remaining boundaries: [current state](CURRENT_STATE.md), [contract](references/arena-viewport-controls.md), [CodeGraph pointers](codegraph/QUERIES.md).

## 2026-11-29 — Arena reentry, lifted dragging and visual recovery

- Keep native fallback seats hidden until the first complete WebGL frame; restore them on real loading failure. Repeated News/Arena mode changes reuse the existing scene.
- Lifted actors cross furniture without walking collision gates; release selects a clear position that remains navigable after grid snapping. Existing home/task/queue and reserve transfer survive.
- Restore baseline resolution on idle or pause instead of requiring fast active frames. Apply camera elevation to the selected directional actor slices so overhead views retain their silhouette; this does not add solid character models.
- Deployed `f3fe87e` via `./run.sh up --non-interactive`: 45 Node, 42 Python, nine full browser groups, targeted regressions and both actual TSLA production suites pass. All 36 checked served files match; existing TSLA/NVDA records remain unchanged, with zero model calls.
- Added real-pointer, delayed-load workbench, image-pixel and navigation/quality regressions; updated the shared contract and CodeGraph source/test pointers. Current release status and exact results: [CURRENT_STATE](CURRENT_STATE.md), [TESTING](TESTING.md).

## 2026-11-29 — Arena graph-assisted continuation

- Added reusable [CodeGraph queries and ownership/test pointers](codegraph/QUERIES.md) for motion timing, resumable dragging, graph cache and hearing streams. Documented Worker/HTTP/DOM boundaries and corrected the old onboarding instruction to switch to `main`.
- Recorded the user's graph-maintenance preference. Checked the existing index with `codegraph status --strict .`, resolved the new modules/tests through MCP and verified the CLI fallback. Local document links and diff whitespace pass; no runtime change or redeployment.

## 2026-11-29 — Arena interaction latency

- Corrected frame-dependent slow travel with fixed-step simulation and interpolated presentation; added adaptive backing resolution and immediate press feedback.
- Moved graph refinement to a worker, added bounded version-scoped position caching and a yielding fallback. Fixed a measured fallback scheduling starvation; closing a graph cancels unfinished work.
- Stream persisted hearing snapshots/patches and retain unchanged bilingual source/turn DOM. Preserve focus, expanded details, stale-context protection and final cancellation settlements; viewer disconnects never cancel inference.
- Passed 43 Node / 43 Python, nine full browser groups and three latency browser groups; resolved both bounded review reports. Deployed `1dd5b23` with `./run.sh up --non-interactive`: 36 served files match, both real TSLA production suites pass, original TSLA/NVDA archive hashes remain identical and the real stream endpoint returns the sealed snapshot. Corrected the camera acceptance's pause precondition. See [latency evidence](../design/arena-cosmos-v4/latency/README.md). No paid model run or import.

## 2026-11-29 — Deployed glass galaxy and complete actor admission

- Removed tiles, main-scene connection/path lines and dashed empty-seat indicators. Added flowing galaxy under glass, faithful eight-view plush, 1,344 action exports and bounded furniture geometry.
- Implemented both-side broad drop, physical reserve return, sealed-to-draft reuse, fixed homes, task-preserving pickup and ordered late events. Corrected mobile clipping and all-action world heading/depth.
- Added protocol 3 partial-seat discussion and explicit later reviewer admission with persisted idempotency and rollback. Protected newer stock drafts from delayed start/review responses; cited final agreement is required for consensus animation.
- Verified 33 Node / 50 Python, nine Chromium groups and pixel/performance checks. Ran `./run.sh up --non-interactive` from `ed52ac5`; 32 served files match the checkout. Both production suites pass against the exact TSLA workbench URL, including direct pro/con/judge pickup, reserve return, native readmission, preserved profiles and deep-link reload. TSLA/NVDA archives remain byte-identical, with no new paid model run or data import. See CURRENT_STATE and TESTING for exact evidence and remaining aesthetic/hardware limits.

# 變更與驗證 log

## 2026-11-29 — Glass galaxy replan and measured C render regression

- Captured the latest explicit correction in a [concrete brief](../design/arena-cosmos-v4/replan/BRIEF.md): selected plush fidelity, glass/flowing galaxy, no main-scene lines or dashed vacancies, fixed homes, task-preserving drop, partial-seat rebuttal and separate reviewer admission. Updated active preference and source/runtime status instead of leaving C selection marked pending.
- Produced one reference-driven glass scene proposal and one C04 eight-view appearance sample with exact built-in imagegen prompts, alpha validation and provenance. Neither is a deployed asset or a completed animation model.
- Reproduced the C rendering regression without DB/model work: software render probe release 15 frames in 4 seconds versus candidate 4; simplified material 10, hidden environment 2. Recorded rejected prototype source hashes and fresh results separately from old functional passes; full candidate browser suite still fails its visit/return timeout. See [diagnosis](../design/arena-cosmos-v4/replan/PERFORMANCE.md).
- Preserved running B-series service and existing completed NVDA evidence; no new inference or deployment. Implementation of the revised behavior and its BDD remains pending.

## 2026-11-29 — Cosmos v4 visual samples and interaction correction

- Recorded the user's revised direction: six gradient forms without clothes or feet, drift/hop motion, more detailed galaxy surroundings, direct blackboard editing and actor drag/settings. Produced three built-in imagegen sample boards for user selection; none is selected or deployed. [Samples, complete prompts and proposed BDD](../design/arena-cosmos-v4/README.md).
- Reproduced the camera-facing defect through the actual actor/Three.js module: Walk changes atlas view for opposite headings; Idle/Read/Talk and reader orbit do not. The documented minimal probe exits 1 and remains an open defect, not a passing release test. General close-range occlusion still needs reproduction.
- Preserved the deployed woodland baseline and existing research data. This delivery adds design/diagnosis artifacts and scoped documentation, not a runtime replacement or new inference.

## 2026-11-29 — B-series woodland forum and camera interaction

- Replaced the D01 circular scene with a real wood/vine/sage-cushion environment on an extending plane, low side furniture, three central risers and three reviewer positions. Retained the selected six clothed plush forms. [Assets and controls](../design/arena-woodland/README.md).
- Added direct orbit/zoom/pan, keyboard and click alternatives, topic focus/full view, camera-relative sprite orientation and hit areas, a large green board with self-hosted rounded Traditional Chinese, and two taller stacks of larger books opening actual evidence graphs by raycast.
- Verified 42 Python tests, 7 navigation and 4 DOM scenarios, 9 standalone Chromium groups and 7 full-workbench groups. An independent visual fix review resolved the h2 heading-anchor regression. [Evidence and boundaries](TESTING.md#woodland-forum-acceptance--november-29-2026). Production deployment is recorded in CURRENT_STATE; no new paid discussion.

## 2026-11-29 — Reference-generated clothed plush animation

- Used the user's chosen six-character image directly to generate 192 transparent animation frames, preserving small feet, nonbutton eyes, gradients and outfits. Replaced the rejected mesh conversion with directional sprites in the existing D01 3D room. [Assets, prompts and actual preview](../design/arena-plush-v3/README.md).
- Added saved per-seat appearance, bilingual motion preview/downloads, camera-relative four-direction walking, wider navigation clearance, speed easing, archive queues and drag/settle poses. Kept native controls, real graph books, stock/language synchronization and provider choice.
- Verified 43 Python tests, 14 protocol tests, 4 DOM / 6 navigation scenarios and 18 Chromium acceptance groups. [Current verification](TESTING.md#plush-sprite-acceptance--november-29-2026). Deployment and read-only real-data verification are tracked separately in [CURRENT_STATE](CURRENT_STATE.md).

## 2026-11-28 — Plush character correction and material concepts

- Recorded the user's rejection of metallic D10 characters while retaining the selected D01 environment. New direction: soft, varied body silhouettes with pastel gradients and opaque / translucent / transparent material options.
- Added twelve concepts in three matching sheets, the original reference, full built-in imagegen prompts and SHA-256 provenance. [Compare the proposals](../design/arena-plush-v2/README.md).
- Inspected the generated sheets and verified verbatim image copies, decoding, document links and diff whitespace. These are unselected concept images; no runtime character replacement, new BDD result, deployment or paid stock inference is claimed.


## 2026-11-28 — Approved D01 environment and short D10 scholars

- Replaced the provisional primitive room with locally authored D-series GLBs: astronomical cloister, brass/tree desks, padded chairs, archives, physical topic board and original short scholar robots. Editable Blender sources, generated multiview reference and provenance are retained under `design/arena-d-series/`.
- Added independent skeletons, five clips, smooth heading changes, remaining-distance path stepping, explicit motion pause, contact shadows and render-on-demand behavior. A model-loading failure keeps the native seating/evidence flows available.
- Moved labels away from characters and separated compact seating controls from the mobile scene; added physical board text, bilingual new controls and a matching rendered character thumbnail.
- Verified 3 model tests, 37 server regressions, 4 DOM / 5 navigation scenarios and 14 Chromium BDD groups. [Detailed evidence](TESTING.md#d-series-model-acceptance--november-28-2026). This visual work did not restart paid inference or alter research data.

## 2026-11-28 — 3D Debate Arena and verified data merge

Added a restrained low-poly court, persistent agents walking around furniture, eight-pose gait, drag feedback and real 3D evidence graphs. Draft stock selection can preview local evidence without model calls; historical hearings retain sealed packets. Rendering stops at rest/offscreen and falls back to native controls plus SVG when WebGL is unavailable. The requested data import was executed twice with zero new rows/conflicts on the second run. [Acceptance and follow-up](DEBATE_ARENA.md#6-3d-research-court--november-28-2026) · [Fresh test evidence](TESTING.md#arena-3d-acceptance) · [Deployment handoff](CURRENT_STATE.md).

## 2026-11-20 — Restore the illustrated research figures

Both figures use the original bilingual research artwork from `5c7e45e`. The Yahoo source label has been corrected, and the footer adds L1 tree workers and the independent JSONL import. Keep the illustrated modules, role-specific robots, pastel panels, typography and arrows when updating the architecture. [Masters, export commands and visual checks](../docs/media/README.md#update-the-figures)

## 2026-11-20 — English repository landing page and architecture figures

The [English guide](../README.md) and [Traditional Chinese guide](../README.zh-TW.md) link to one another at the top right. Both figures now show tree workers in stock L1 and the independent JSONL document collection. The original PNG URLs and the previous English README link still resolve. [Bilingual figure source and export commands](../docs/media/README.md)

Chromium followed the language links in both directions at widths of 390 and 1223 pixels. Both images loaded and the pages fit the viewport. Rendering the SVG again reproduced both 1800 × 1125 PNGs byte for byte. To repeat the 37 passing document import, worker and L2 research checks, run `PYTHONPATH=tests python3 -m unittest -q test_document_import test_wiki_parallel test_research` from the project root.

## 2026-11-20 — Contextual help and functional colors

News, Wiki, Chat, document graphs and API navigation reveal secondary explanations on demand. The shared header displays the ribbon. Source, time and viewpoint tools carry distinct background colors. The Chromium journey measures hover timing, verifies accessible names and descriptions, checks modal and touch dismissal and samples the three filled launchers. [Acceptance scenarios](references/unslop-20261120.md#contextual-help-and-tool-colors) · [Release verification](TESTING.md#workbench-release-verification)

## 2026-11-20 — Resizable header and centered News tool icons

The shared header scales the visible ribbon artwork as its bottom edge moves. News sources use a stacked database and time/size focus uses a curve inside a magnifier. Both also appear in their expanded headings. The shared spec now routes new sessions from `main` to a feature contract, its browser or service tests and the local source index. [Behavior and verification](references/wiki-timeline-workbench.md#resizing-the-shared-header) · [Test routes](TESTING.md#workbench-release-verification)

## 2026-11-20 — Movable News and Wiki launchers and ribbon logo

News source and time tools can float over the sidebars. All three tools remember separate window and launcher positions. Collapsing and reopening a docked News reader also restores its split. The shared header uses the replaceable ribbon PNG. [Interaction and image replacement](references/wiki-timeline-workbench.md)

## 2026-11-20 — Wiki chart navigation and local CodeGraph

The timeline detaches, resizes and minimizes. Series toggles, chart reset and pointer capture support returning to all categories and panning a zoomed interval. The comparison reader, filters and wordmark share the graphite workbench styling. Host workspace validation now accepts the controls already emitted by the Wiki. The repository has a local CodeGraph index and a frontend-aware discovery configuration. [Browser acceptance](references/wiki-timeline-workbench.md) · [CodeGraph onboarding](PROJECT_MAP.md#using-this-checkouts-codegraph-index)

## 2026-11-20 — Conditional Wiki reads and isolated classification failures

News warms the matching published Wiki. A tab can display a saved scope during refresh, coalesce in-flight reads and apply graph differences after publication. Compact worker status suppresses repeated forest and configuration transfers. L1 backfill shares equivalent premises and quotes, limits input by UTF-8 bytes, and records outstanding opinions when a split child fails. The host launch probe now uses the same inexpensive capabilities GET as Docker. See [acceptance, measurements and follow-up](references/wiki-cache-classifier-20261120.md).

## 2026-11-20 — Correlated Wiki execution logs

Added bounded private JSONL traces for preparation, worker dispatch/context waits, model calls, validation/publication, classification and L2 synthesis/review. Python and the host bridge share job/call IDs; bridge heartbeats distinguish a live wait from a completed call. Safe errors preserve category and source locations without copying prompts, evidence or credentials. Added `scripts/wiki_trace_report.py` for stock/job summaries and unfinished spans. Model policies and research results are unchanged. See [runtime contract and measured baseline](WIKI_OBSERVABILITY.md) and [tests](TESTING.md).

## 2026-11-20 — Unslop research workbench and persistent Chat

Applied the user-approved graphite workbench across News, Wiki, Chat, settings and documents with restrained teal, consistent typography/controls, compact worker progress and responsive history rows. Installed and pinned unslop by Damir Sokolovsky; attribution and reproduction instructions are in the [design record](references/unslop-20261120.md).

Wiki now opens the existing stock matching the confirmed News graph, ignoring unsubmitted search drafts. Preparation reuses exact saved forest membership and displays real stages/elapsed time. Chat conversations persist across reload/restart, can be reopened and continued, and have a confirmed delete action. Histories are separated by browser owner and News/Wiki surface. Earlier memory-only conversations are not recoverable.

Dedicated branch: `llm_wiki_unslop`, following baseline `86f06a7`. Deployed to the existing Tailscale service with database backup and rollback image. Tests and measured preparation scope are in [TESTING](TESTING.md). NVDA v231 remains published, but annual processing was already stopped by a classification failure/cancellation and was not resumed during deployment.

## 2026-11-20 — Parallel L1 tree workers

Added bounded 1/3/5/10 Graph root workers, independent bridge calls with parent cancellation, per-lane progress, and transactional segment checkpoints for explicit resume. Progress now leads with completed trees, retains article coverage and opens each worker's frozen tree. Cross-machine merge preserves checkpoints with local version mapping. The user selected three GPT-6.1 Sol workers for NVDA L1. Validation: 94 Wiki tests, 13 Node tests and ten browser checks; see [TESTING](TESTING.md) and [runtime contract](WIKI_RUNTIME.md). Deployment observations are recorded in CURRENT_STATE separately.

## 2026-11-20 — Authorized restart and NVDA annual research

Rebuilt the local service and restarted Chat at the user's request. Production `/documents` is now 200 and matches checkout assets; the previous image and all existing data were retained. This supersedes the pre-deployment observations below.

Acquired missing NVDA source days for November 20, 2025 through November 19, 2026 and verified 10,755 provider records. Massive has 365 stored complete days; RSS has remaining coverage gaps. Stored 250 daily OHLC sessions through November 18. Verified `gpt-6.2-sol` availability and started a finite annual L1 → two saved L2 workflow, with no automatic replay after model failure. Completion is tracked separately in the [execution handoff](references/nvda-research-20261120.md); the research is not yet complete.

## 2026-11-20 — Missing document metadata and explained content links

Confirmed the document collection is one graph of multiple article trees and explicit relations, with force-layout distance independent of title/date similarity. Updated the portable import skill to handle untitled/undated input and perform an evidence-based content-link pass. Added `Untitled document` for blank filename stems and optional link rationales (1–2000 characters), preserved in revisions and displayed as literal text beside link targets. Existing exports remain valid; the UI now explains layout distance.

Six document tests and the expanded real HTTP/Chromium workflow passed after reproducing the missing fallback/rationale behavior. See [TESTING](TESTING.md) and [DOCUMENT_IMPORT](DOCUMENT_IMPORT.md). These application changes remain in the working tree; no production restart or model job was performed.

## 2026-11-20 — English onboarding and document import readiness

Verified that the November 19 document graph, Web UI JSONL import and single-article handoff commits are already in local/remote `llm_wiki` at `228f6a7`. Added the English [document import contract](DOCUMENT_IMPORT.md), routed it from PROJECT_MAP, architecture, API and storage docs, and clarified the English README. CURRENT_STATE now separates source readiness from the existing 8765 container, whose `/documents` route still returns 404.

Added a real HTTP/Chromium regression for preview, upload, graph rendering, repeat import, revisions, pinned citations, source/layer filtering, invalid files and reload. It passed with temporary SQLite; 8 focused Python tests and JavaScript syntax also passed. Verification scope and existing Python 3.13 SQLite warnings are recorded in [TESTING](TESTING.md). No application behavior, production data, deployment or model work was changed.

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

## 2026-11-09 — 本機空資料 smoke test 起點

- 依使用者明確授權，停止服務後清除全部專案 DB、sidecar、workspace、DB 備份及衍生圖布局；58 個 DB／sidecar 共 1,642,643,456 bytes。保留憑證，不另留 DB 備份；已重啟並確認空新聞、空 Wiki 目錄、空 workspace。
- 本輪程式基準為 llm_wiki `8285c09`，只修改 spec；把其他主機的交接標為歷史，新增 SMOKE_TEST，修正舊四分類／純 Thesis 統計及 root 分段描述，記錄跨儲存層冷啟動的協作偏好。
- 24 項後端測試與隔離 HTTP／Chrome 研究流程通過；未啟動正式模型。詳細證據及限制見 TESTING。

## 2026-11-08 — 雙語 README 與 L2 進度交接

- 拆分中英文 README，互相切換、各自嵌入最新流程圖；移除影片入口與冗長限制旁註，改以新聞噪音、支持／反對論點、持續 Wiki、L2 議題及 Agent 操作介紹。
- 中央 L2 狀態與側欄同步；排隊／整合帶實際等待秒數，忙碌時不顯示引導建立的空圖提示。
- 研究 job／runs／taxonomy GET 不再每次掃描匯入全新聞；run／lenses 仍檢查來源新鮮度，減少輪詢成本。
- 完成結果成功掛載後才清除工作追蹤，讀取失敗及離開側欄仍可恢復既有結果，GET 使用 45 秒逾時。模型驗證與提交未改動。
- BDD 真實 Chromium 重現中央缺進度，驗證 503 復原、跨股／跨層、重進、保存；研究 Python 23 tests 通過。正式既有 GOOGL 5 個 L2 節點可讀取，未新增模型工作。
- 無 DB migration／資料清除；16:09 UTC 安全邊界部署 healthy，回退映像 `news-atlas:pre-l2-progress-20261108`。

## 2026-11-07 — L2 跨股票忙碌提示與精簡架構圖

- TSM 閒置但 GOOGL L1 正常工作時，全局模型槽正確阻擋新研究；舊 UI 僅在 tooltip 提示，造成無故停用的體感。改為操作旁顯示佔用股票、可前往查看，並保留各股票研究草稿。
- 狀態讀取失敗、初次檢查與真正忙碌分開顯示；輪詢恢復清除錯誤，舊回覆不覆蓋較新檢查。
- 中英文架構圖更新為實際 UI 的節點／分類／選取研究子圖，依使用者回饋移除警語及限制旁註。
- 無 schema 或資料變更，模型佇列規則不放寬。部署發現全庫統計健康探測逾時，改用既有輕量 capabilities；BDD 與部署證據見 TESTING。

## 2026-11-07 — README 中英文架構圖

- 加入三層概念圖：News／Evidence → 共享 L1／分類 → 研究導向 L2，兩語言 PNG 隨 repo 保存。
- 核對 classifier.py、research.py、Wiki／研究 UI 與現行 spec，README 明列已有流程及語意／行情／正確性限制；更新舊多按鈕啟動描述。
- 保存使用者確認的介紹圖風格與層級命名，不變更 UI、schema、資料或執行中的工作。文件／媒體驗證見 TESTING。

## 2026-11-07 — Session 延續與需求取代關係

- PROJECT_MAP 直接路由 L1／Classifier／L2；CURRENT_STATE 以有效交接區分歷史進度、Git 與部署證據，修正過時 AMD／七股描述。
- RESEARCH_LAYERS 保存「共享通用 L1、指向性 L2」目的與共用分類／圖譜的取代關係，未完成能力仍明列。
- 協作偏好加入 scoped active IDs、明確來源、例外與驗證入口；沿用 onboarding skill 現有方法，不把專案歷史塞入全域 skill。
- 本輪僅文件維護；未變更 DB／程式或重啟服務，既有 UI 驗收屬歷史證據。文件檢查與延續閱讀核對見 TESTING。

## 2026-11-07 — 完整互動路徑驗收

- L2 主畫面補讀取、空結果與重試，防止晚回應覆蓋新層選擇；背景新聞刷新不再改掉 Wiki 設定入口名稱。
- 新聞快照即時標示載入、防連點、失敗復原，較舊快照不覆蓋較新選擇／搜尋。
- 新增實際操作驗收，修正舊測試的路由／輸入／等待條件，完整 evidence 與部署以 TESTING 為準。

## 2026-11-07 — 操作即時回饋與停止狀態

- 實際網頁重現匯出慢請求兩秒無提示；Wiki／L2 非同步按鈕即時忙碌、重複點擊保護及失敗復原。
- 輪詢保留停止控制，取消成功後忽略舊狀態；研究導航不因背景讀取鎖住，設定失敗提示留在對話框。
- 真實滑鼠與 HTTP 延遲、錯誤及多輪正式頁面驗收見 TESTING；沒有改模型、日期或資料格式。

## 2026-11-07 — 統一分類圖表與詞彙升級

- 選單、日期長條及觀點群列表改共用 Classifier；原生下拉操作不再觸發第二浮層或替換聚焦選項。
- 增加低相關／噪聲與查核／更正，未分類不自動推斷真假。
- 純新增術語保留原 assignment 及版本，L2 共用 lookup；附 CAS／冪等升級腳本，避免全量重算。測試／限制見 TESTING。

## 2026-11-07 — Graph root 輸出容量

- 正式 high 在 600 秒中止；以字數分段仍會讓 44 篇短新聞形成巨大雙語分類輸出。root 現加每段 12 篇（含 anchor）容量限制，保留所有證據與整樹 coverage 規則。
- 真實失敗、分段 BDD 及後續結果詳見 TESTING，沒有放寬引用驗證或降低模型。

## 2026-11-07 — GOOGL 正式驗收的版本衝突與誤續跑

- 當前更新 context 排除已被取代的節點（含相依 Thesis），保留歷史及發布 CAS。
- 發布衝突保存拒絕提案與用量；failed 與停用自動補足同交易提交，避免重啟誤續跑。
- 四個 SQLite BDD 先紅後綠；真實資料副本中 superseded context 從 1 降至 0。完整測試與實際續跑證據見 TESTING。

## 2026-11-07 — GOOGL 資料預檢與月範圍分類補足

- 新增唯讀 `scripts/wiki_data_audit.py`，區分文章／引用／關聯損壞、未來 schema 與可相容的 legacy 缺欄位。GOOGL 正式預檢完成且備份後才跑本輪 BDD，保留全部歷史。
- 單一維護入口的缺漏分類跟隨 plan 日期，保留已完成 revision、拒絕不同日期的活動分類工作混用；僅分類時也更新保存範圍。
- 正式驗收改用 GOOGL 最近一個月，精確計數、模型工作與測試結果記在 [TESTING](TESTING.md)。
- 真實月資料另暴露多 root 重複建鄰接索引；改為每次準備共用一份索引，793 棵樹與原計畫完全一致，沒有改動關聯演算法或取樹規則。

## 2026-11-07 — Wiki 讀取寫鎖、單一整理入口與恢復

- 正式 log 的 503 來自 GET 狀態時重跑 schema 初始化；已初始化庫改純讀，保留股票與未來 schema 防護。狀態覆蓋快取有界失效，慢輪詢不再疊加。
- 以一顆開始／繼續整理按鈕取代重複啟動入口；明確點擊才核對 plan／排入 jobs，立即顯示階段，重用既有成果並可補分類。
- 重開頁面保留圖；首次失敗重進可重試；還原篩選與畫布一致。BDD 及實際部署證據見 [TESTING](TESTING.md)。

## 2026-11-07 — Wiki 缺失端點的精確修正回饋

- 年度 root 工作中，模型連續兩次引用不存在的既有節點 ID；舊訊息合併未知端點與方向錯誤，導致修正仍保留真正的壞連線。
- 驗證先指出關聯序號及缺失 source／target ID，再處理方向、種類與引用限制；拒絕規則及最多一次模型修正不變，不默默丟棄模型內容。
- BDD 先重現整批 failed，再驗證針對性回饋可保留有效連線並完成；未修正的提案仍兩次後失敗、零發布與零 coverage。254 項 Python 回歸（含 53 項 Wiki）及文件連結檢查通過；原始拒絕提案離線重播確認唯一缺失 target。
- 正式續跑保持原 graph_universe、模型與一年日期；既有成果重用，同原因最多一次外部續跑，操作記錄放私有批次檔。

## 2026-11-07 — 多股票 Wiki 公平輪替

- 修正單股整份待辦長時間佔用模型槽：完整 root 樹發布後讓出，其餘股票每輪各前進一次；大樹分段不拆開重送。
- queued 工作重用凍結圖譜；review 續跑略過同工作已複查文章。
- BDD 回歸先重現 AMD 三批全部完成才輪到 NVDA，再驗證逐股前進、去重及大樹完整分段。
- 252 項 Python 回歸（含 51 項 Wiki）通過；文件路由驗證通過。
- 七個標的一年範圍補抓與實際處理狀態另以執行中 DB 為準；來源缺口與 Wiki 整理覆蓋分開。

## 2026-11-06 — Chat 語系生命週期與多視窗

- 修正 Wiki Chat 重連／sync 後狀態與情境卡仍為中文；所有介面文字由 canonical 狀態和完整模板按目前語系呈現，保留訊息／引用原文。
- News／Wiki runtime 共用 UI 語言；同來源同 profile 的不同視窗透過 storage 同步，切換入口與冷啟動使用同一契約。生成語系與工作範圍保持獨立。
- 修正取消確認晚到造成「已停止」倒退成「正在停止」。
- 新增真實 HTTP／多分頁／獨立 profile 的隔離生命週期回歸；補充 [通用開發偏好](ai-dev-experience-preferences.md) 與 [事故證據](references/lesson-20261106-language-runtime.md)，不以單張正常畫面宣稱所有入口正常。

交付：新增生命週期與相關回歸通過；已更新 8765，正式雙 URL 分頁／重連／語言切換驗證完成，備份與用量邊界見 [TESTING](TESTING.md)。

## 2026-11-06 — 浮動尺寸、資料挖掘視覺與可持續維護

- 時間／來源工具新增八個邊緣／角落把手，固定標題、內容捲動；收合／重載保存尺寸，取消／失焦回復，停靠由原分割樹接管。
- 漫畫書堆／鎬子改為原生細線文件、掃描光條與知識訊號；資產 `dist/knowledge-mining.svg`，只有 running 播放且遵守減少動態偏好。
- `run.sh up` 印出實際 data 路徑的 USB 合併預覽／正式命令。Wiki 目錄約 6 秒更新，保留選取／模型／日期；新增股票與既有最新版本可在服務不中斷時看到。
- 新增 CURRENT_STATE、CALCULATION_METHODS、跨專案 ai-dev-experience-preferences 與互動事故紀錄；同步入口、UI／runtime／合併等過時規格。另依使用者授權更新本機 project-spec-onboarding skill 的持續學習／規格維護流程與可執行盤點腳本。
- 249 項 Python、22 個 CJS、51 項 Wiki、22 項版面、14 項浮動檢查與既有渲染／互動回歸通過；真實 CLI＋HTTP＋Chrome 在線匯入通過。測試使用隔離資料與假模型。
- 已更新唯一 healthy 8765 服務並核對資產；重啟前後 22 張 Wiki 表一致。原本 GOOGL 工作按保存設定接續，TSLA 保持停止。詳見 [TESTING](TESTING.md)。

## 2026-11-06 — Wiki 分隔版面與持續星河選取

- 固定 44px 頂部改讀實際全局 header 高度，語言／Wiki 設定不再被遮住。
- 兩側與時間圖表新增可拖曳／鍵盤調整的分隔線；尺寸隨 Wiki 工作區保存及新視窗恢復。
- Chat 改用輸入欄內紙飛機，保留鍵盤送出、空白／忙碌停用及無障礙名稱。
- Wiki 選取由裁切重排改為保留全圖並調暗無關節點，不變更鏡頭；移除置中／全圖按鈕，僅空白點擊解除，拖曳旋轉保留。
- 回歸：先重現六項 UI 症狀，再用真實瀏覽器滑鼠測試三個分隔線、鏡頭、往返拖曳、空白點擊及飛機送出。

## 2026-11-06 — 全範圍 root 覆蓋、K 線與旋轉

- Graph 模式由「手動點選星河」改成完整 News 圖自動採樣，同一棵樹對照瀏覽器規則；Wiki 日期只限制目標與完成分母，樹的日期外成員保留脈絡。無需點 node 才能 Apply。
- 分段樹全部成功才增加覆蓋，中斷保留已發布版本並可續跑；既有已確認工作不擅自擴大範圍。
- 修正隱藏 SVG 寬度 0 造成滿版紅綠燭體；停用殘留的 Trackball A/S/D 狀態，避免首次自動取景干擾手勢。
- 當時加入書堆挖礦／金色火花循環；後續同日依風格回饋改為資料掃描視覺，見上方最新項目。
- 詳細契約與驗收見 WIKI_RUNTIME、PRICE_LENS、UI 與 TESTING。

## 2026-11-06 — 時間工具、Wiki 引用與目前行情修正

- 窄視窗點開工具後不再被碰撞處理收回；目前操作的工具優先，剩餘內容捲動。
- Chat 移除逐則複製按鈕；保留模型工具決策及來源連結。
- 分類篩選保留實際引用／相依端點、灰色標示背景；緊密布局、置中縮放與獨立群數量，未新增虛構關係。
- 修正工作舊 N 蓋過目前選擇；所有非新聞節點顯示最新快取行情、已具備交易日數，生成時行情另行保存。
- 詳見 TOOL_DOCK、CHAT_AGENT、WIKI_RUNTIME 與 TESTING；回歸均使用隔離資料，不呼叫真實模型。

## 2026-11-06 — Wiki 工作介面與有界觀點更新

- 自動範圍核對、單軌雙端日期滑桿、區間覆蓋、開始提示與真實工作動畫；歷史工作紀錄仍只保留 DB/log。
- 版本摘要、版內新聞區間、原始＋最新三批修訂、即時觀點時間圖。
- Wiki 獨立設定：雙語保存、模型思考深度、每次 1–5 篇與詞彙／時間／root／融合分組；實際引用驗證不放寬。
- 相依檢視限制為最多 12 個相關節點、含最多 4 個直接相依 Thesis，不是全圖遞迴推論。
- token 使用實際回報與逐批日期歸屬；舊工作缺少逐批記錄明示不納入。
- 套用使用者品牌 PNG，Wiki 中英以完整字串切換，避免全局逐詞翻譯污染內容。
- 行為與限制以 [WIKI_RUNTIME](WIKI_RUNTIME.md) 為準。

## 2026-11-05 — Wiki 模型目錄與範圍增量

- 模型下拉改讀 Codex model/list，預設 gpt-6.1-sol；目錄讀取不推論，取消期間不誤啟動模型。
- 全局目前查詢／日期滑桿與預設月份；主頁渲染及 edge 設定不觸發 Wiki 維護。
- 跨模型沿用已抽取 revision，延長日期只補缺；手動局部校正有證據世代去重，不可自動循環。
- 修正舊快照排除新 revision、背景排程與手動授權競態；上下文由全股知識節點選取有界摘要。
- 189 項 Python、22 個 CJS 檔、6 項 Chat/Wiki 測試與 16 項 Wiki 瀏覽器檢查通過；文件連結驗證通過。服務重啟後 localhost／HTTPS 均讀得實際 8 個模型及 Sol 預設；此輪不額外呼叫模型推論。

## 2026-11-05 — LLM Wiki 增量知識圖

- 新增每股獨立 SQLite、凍結引用、節點／連線版本、預覽後啟動、每日嘗試配額、指定查詢背景維護及取消。
- 頂部 LLM Wiki 獨立視圖，提供版本／UTC 時點、引用詳情、節點及關係篩選與 Markdown 匯出；新聞圖維持原狀。
- 主機登入橋接新增無工具 JSON compiler。已用一篇隔離合成資料實際呼叫設定模型，完成 2 節點／1 線、引用驗證及寫入；正式新聞與 Wiki DB 未放測試資料。
- 兩軸程式／規格複查修正舊預覽競態、股票與匯出錯配、重啟自動重試成本，以及全歷史 edges 解碼。新增測試核對正式 Relation schema；限制見 [WIKI_RUNTIME](WIKI_RUNTIME.md)。
- 181 項 Python、22 個 CJS 檔、4 項 Node Chat/Wiki 測試通過；隔離瀏覽器 Wiki 13 項、關聯／快照／說明 35 項、大圖 22 項、完整互動 27 項及無 WebGL 4 項通過。Chat 操作、中英／股價比例、十字線／縮放、四邊停靠／拖出／比例及重載保存亦通過。舊測試已對齊分頁新聞按鈕、view preview 端點及 Chromium 偵測。
- localhost 與受信任 HTTPS 實際資產 hash 一致，Wiki bridge ready、同源寫入可用。未以此宣稱模型抽取品質、因果、預測效益或全量依賴重評已驗收。

## 2026-11-04 — 大量節點效能

- 保持800點／2400線預設上限；清單與密集時間桶分頁100篇，完整資料仍可搜尋／匯出。
- 關聯索引共用與有界cache、相同切片跳過graphData、單點投影及query級regex，減少重複計算。
- 22個CJS、10k–12k真實WebGL壓力案例、27項既有使用流程及9項API／資源路由檢查通過；使用SwiftShader，不宣稱硬體FPS。
- [重現、量測與限制](references/bugfix-20261104-large-graph-performance.md)。


## 2026-11-03 — Contextual Chat Agent

- 右側新聞／Chat 滑動面板、連續對話、新對話、取消、複製與錯誤狀態。
- 主機 SDK 登入橋接、Unix socket 代理與 session 專用 stdio MCP。
- 結構化 runtime、新聞／關聯分頁、版本檢查及既有 UI 控制項操作回報。
- 不改寫新聞 DB；詳見 [CHAT_AGENT](CHAT_AGENT.md)。

入口：[PROJECT_MAP.md](PROJECT_MAP.md)。只記錄已完成的工作區變更；不表示執行中的 server 或 GitHub main 已同步。新增紀錄置頂，事故證據放 references；不記錄金鑰、完整 localStorage 或新聞 DB 內容。

## 2026-10-29 — WebGL 錯誤診斷與時間軸降級

- 使用者 Console／chrome://gpu 確認 WebGL 初始化失敗；底層 GPU 停用原因仍需用戶端排查。
- 修正吞掉初始化錯誤、將錯誤覆寫成「無新聞」；新增中英診斷與 context lost／restored 處理。
- 無 WebGL 時自動切換 SVG／DOM 時間軸並保留資料、關聯搜尋；恢復後可手動返回 3D。
- 77 Python tests、16 CJS 檔及實際 Handler browser startup 通過；782 篇真實快照在正常／停用 WebGL 瀏覽器驗證，降級後仍能召回 3 roots。
- 前端刷新即生效，已比對線上 app.js；未推送 GitHub，未宣稱使用者 GPU 已恢復。
- [證據、回歸與排查紀錄](references/bugfix-20261029-webgl-fallback.md)。

## 2026-10-29 — main 發布整理

- 以遠端 `6b156ef` 為基準，整理曲線塑形／寬度與透視補償、浮動小圖示、RSS 版區與 SQLite 4 來源背景、獨立本機金鑰、互動式 run.sh，以及首頁初始化修復。
- 在乾淨 checkout 驗證：77 個 Python tests、15 個 CJS 檔、spec 本地連結、run.sh 語法與 diff whitespace 檢查通過。
- 發布內容僅包含程式、測試、README、schema 與 spec；不包含新聞 DB、私有金鑰、瀏覽器回放／截圖或暫存產物。
- 下載更新後須重啟 Python 並刷新頁面，才會載入新增 API 與 DB 遷移；遠端發布狀態以 GitHub commit 歷史為準。

## 2026-10-29 — 水平調寬、可搬動小圖示、RSS 地區與常駐金鑰

- 曲線增加水平單側／雙側寬度操作，控制點以畫面尺寸保持圓形；保留局部塑形、復原及原圖狀態。
- 來源與時間焦點都支援 36px 小圖示、拖動、點擊展開、▽ 收合、↺ 歸位。
- Google/Yahoo 共用地區下拉，TW／US／HK／JP／GB；國別／語系／網站背景進 source JSON、快照與 SQLite query context。SQLite 4 自動新增表及索引，舊資料不刪、不硬補國別。
- key 由瀏覽器與主機私有檔沿用；新增兩個 write-only 設定 API，OpenAPI 共 22 操作。Quick range 立即同步起訖，重複點選也更新。
- 驗證：77 Python tests、15 CJS 測試檔、正常／缺模組 browser startup 及真實快取 800 節點回放通過，已檢視精簡面板截圖；台灣 Yahoo RSS 實測回傳 82 個真實索引 item。完整證據與未驗證範圍見下方紀錄。
- 新後端與 DB migration 需要重啟 `./run.sh`；本次未推送 GitHub。
- [本輪 red→green、遷移與避坑紀錄](references/bugfix-20261029-floating-regions-persistence.md)。

## 2026-10-29 — 直接塑形曲線、補齊事故紀錄

- 移除波峰／波寬滑桿，改成抓取曲線任意段上下拖曳，局部平滑塑形；提供日期／倍率提示、鍵盤、復原與重設。
- 自訂曲線跟隨日期焦點，保存於瀏覽器、JSON 與分來源圖譜快照的 `view.time_focus.profile`；舊 Gaussian 快照相容。
- 同步前後端驗證、標準 schema、API capabilities、i18n、README 與 spec。
- 檢查：70 Python tests、14 CJS 檔、正常／缺模組瀏覽器初始化、真實快取 800 節點回放與截圖通過。測試不改正式 DB，不以 mock 通過宣稱上游來源可用。
- 部署：新 snapshot validator 需要重啟 Python，前端刷新；本次未推送 GitHub，也未代替使用者重啟現有 server。最後由本執行環境探測預設 `127.0.0.1:8765/time-lens.js` 得到 curl exit 7（無法連線）；不能推斷使用者是否改用其他 port，亦不宣稱 live 驗收通過。
- 詳細：[曲線塑形的設計修正與驗證](references/lesson-20261029-curve-sculpting.md)。

## 2026-10-29 — 修正首頁全部互動失效

- 根因：新增 time-lens.js 漏登記 HTTP 路由，app 初始化在事件註冊前中止，連帶讓搜尋／語言／Massive 說明失效。
- 修復：補靜態路由、缺可選模組時保留基本功能；首頁資源自動遍歷及瀏覽器 smoke 改走實際 Handler。
- 避坑：直接從磁碟嵌入 JS 的測試無法驗證部署資源路由；只刷新頁面不會更新 Python 記憶體中的路由。
- 詳細：[失敗證據、修復、測試及部署注意事項](references/bugfix-20261029-frontend-asset-startup.md)。

## 2026-11-02 — 容器部署與浮動面板避讓

- 加入 Dockerfile、compose.yaml、.dockerignore、.env.example；run.sh 新增 up/down/build/restart/logs/status 並保留原本 Python／Tailscale 參數。單一 SQLite 服務、既有 data bind mount、健康檢查、非 root、唯讀程式目錄、日誌輪替；server.py 接收 SIGTERM。尚未實作多副本擴容。
- 面板非互動空白可拖曳；同 stage 的兩面板保持 8px 間距，包含折疊、展開、歸位及尺寸重算。空間不足時先收另一面板，再視需要收目前面板。控制項不觸發面板拖曳，位置與收合狀態持續保存。
- `node tests/test_floating_panels.cjs` 先以缺少面板 pointerdown 失敗，修正後通過；原本只綁 handle 且未協調兩工具位置是原因。完整 17 個 CJS、77 個 Python 測試通過。browser_startup 增加空白拖曳、輸入框隔離、展開／收合碰撞驗證。
- Docker 實際建置成功；隔離 Compose 專案通過健康檢查，首頁、JS、status、OpenAPI、docs 均 HTTP 200；獨立測試 SQLite application_id 重啟後保留。測試容器及網路已移除，未啟動或修改正式資料庫。主機 Snap Docker 的 no-new-privileges 選項會令 python --version 回 operation not permitted，故不預設該選項。
- 右上角設定區與 edge 算法僅提出概念，等待使用者同意，未變更規則或加入 embedding。


## 2026-11-02 — 可解釋、可切換的 edge 定義

使用者確認所有孤立點保留，需求是能理解及切換 edge 的定義方式。

- 右上角事實標語改為關聯設定；原始／同一實體／共同主題／相似標題預設與自訂開關、窗口、Jaccard、連線預算、可選時間半衰期。列出目前與待套用規則、公式、優先順序；A/B 比較新增／移除／重新定義或計分的連線。
- 後端同一 build_relations 核心支援 relation_settings，預設完整維持 rules-v1，自訂標示 rules-v2；不加入 embedding 或產業加權。每條線保留規則、原始分數、時間係數。API `/api/graph/build` 支援來源分區輸入，純重算、不抓新聞或寫入 acquisition DB。
- 前端只替換連線與設定 metadata，保留文章陣列、3D node 身分、位置及 roots。全部規則關閉也保留孤立節點。新資料／快照會作廢舊請求；錯誤保留舊圖與正確的已套用標示。快照／匯出保存設定，舊快照以預設讀取而不重算凍結連線。
- 已套用設定與 B 草稿分開保存；設定 dialog 開啟時暫停單 root 閒置退出，Esc 關閉不清 root。英文與繁中介面同步支援。
- 驗證：82 個 Python tests、18 個 CJS 檔通過；browser_relations 透過實際 Handler 取得 11 個 assets 及 graph/build 回應，確認 A/B、孤立點、node identity、roots、快照設定、錯誤保留、每條線證據，全部 PASS／零 JS errors。browser_startup 搜尋、地區、語言、面板避讓亦 PASS。測試資料隔離，未改正式新聞 DB。
- 更新須重啟 Python；Docker 使用 `./run.sh up` 重建，再刷新瀏覽器。


## 2026-11-02 — Docker 互動與單實例、原生圖示點擊、通用 B

- `run.sh up` 委派主機標準函式庫的 docker_launch.py：固定 project news-atlas 與 HTTP 8765、主機 flock、驗證資料／port／專案來源目錄，異常殘留 scoped cleanup，健康單例沿用或更新，--scale atlas=1，健康檢查及 URL。其他 port owner 不終止；build 失敗不停止舊服務。安裝且登入 Tailscale 才詢問 HTTPS，沒有安裝不詢問；非互動默認不新增路由。自己建立的背景 Serve 有所有權記錄，down 不全域 reset。
- 真正 Chromium Input 重現兩個圖示點擊都不能展開：pointer capture 使 click target 變為 panel，原程式僅 handle.onclick。新增 panel 的 collapsed click；保留拖曳抑制，避讓可移開另一小圖示以優先展開正在操作的工具。
- 原生 select 的 input 冒泡會先執行 draft()，把新選項改回舊值，再讓 change 讀到錯誤選項，造成 B 未套用、A 看似無變化。select input 不再重寫草稿，由 change 套用預設。A/B 可取消在途舊請求後切換。
- 30 天為原始規則的人為限制，不是模型能力上限。自訂窗口及 schema days_apart 放寬到 366；A 的 30／7／3 天及計分保持不變。通用 B：entity 180 天、topic 60 天／.10、title 30 天／.25／至少3詞、coverage_first。先以合格候選匹配尚無連線者，再補邊；不刪新聞、不硬造邊，沒有 embedding 或產業分類加權。
- 唯讀本機快取，最新 1200 rows 去重取 800 篇、按實際來源內及跨來源圖合併：A 1797 edges／348 isolates，B 1941 edges／256 isolates；同批文章不變、少92孤立點。此數字僅代表這批樣本，非所有搜尋的承諾。
- 原生瀏覽器：兩工具 restore、drag-stays-compact、restore-after-drag，select、B→A→B 全 PASS。startup 搜尋／地區／語言／避讓亦 PASS。新增 9 個 Docker launcher tests（含 PTY）。實際更新既有 news-atlas 後再次 up，單一容器 ID 0f786780a0d5 不變、healthy、固定 127.0.0.1:8765；未新增／修改實際 Tailscale 路由，未停止其他專案。

## 2026-11-02 — 單一自適應關聯與資料磁碟選擇

- UI 移除 A/B、教學段落及成功統計，改單一套用、spinner／progress、靜止 2 秒淡出的欄位 tooltip；清楚區分重新抓取與圖譜快照。
- adaptive 保留嚴格邊，再以寬條件補有證據的孤立點，保留所有文章與連線預算；舊 API 預設及凍結快照相容。
- run.sh 預設 Docker up，啟動檢查其他已掛載硬碟與可用容量，保留自訂入口；確認後驗證複製 SQLite/WAL 與檔案、data 符號連結及路徑保存。原資料備份保留，缺席磁碟不回退系統碟。
- 原生 Chrome 驗證工具圖示展開／拖曳、單一套用及 tooltip 時序；HTTP fixture 回放驗證節點身分／roots／快照與錯誤保留。正式資料未搬移；額外硬碟採模擬掛載測試。

- 最終驗證：103 個 Python tests、18 個 CJS 測試檔、spec 連結與 shell 語法通過；新版映像部署後恰好一個 healthy 容器，127.0.0.1:8765，實際 HTTP 首頁確認 unified 控制與 progress。正式 data 路徑維持原位置。

## 2026-11-02 — 時間軸簡化與跨年資料查核

- 移除呈現方式／播放，固定密度格；Channel 右側 −／滑桿／＋與倍率，保留可視時間中心。密度格刻度由 MM-DD 改完整 YYYY-MM-DD，避免跨年混淆。自訂分類入口直接定位表單。
- 重現最新 800 筆裁切漏掉舊年的問題，後端與前端改按月份分配／月內分散取樣，保留資料庫與已存快照。現有 NVDA 快取重播：舊 800 全為 2026，修正後 97 個 2025／703 個 2026。
- RSS 每段最多 31 天，佇列先走訪整段再細分滿額區間，維持每來源 12 requests／90 秒及不完整覆蓋語意。實測與來源限制詳見 SOURCES_AND_CACHE。
- 跨年回歸先捕捉 2025 節點遺失及深度優先耗盡預算，再修正；UTC／RSS／Massive／SQLite 邊界驗證，原生 Chrome 完整年份、縮放與分類入口驗證。

## 2026-11-02 — 完整呈現、來源調色盤、英文啟動檢查

- 依最新需求移除 800 節點限制與中途月份取樣；前後端、重算／分類／探索／快照／OpenAPI 同步取消文章數裁切，256 MiB HTTP body 超過則報錯。完整現有 NVDA 快取為 7106 節點（2025:1009、2026:6097）。
- 日期索引與延後建立 evidence 改善全量關聯成本；240 組隨機對照原始／自訂／自適應／跨來源規則結果一致。
- 搜尋來源新增個別調色盤與重設，保存瀏覽器偏好並同步各視圖色標；forceRefresh 初始化 false，不持久保存。
- run.sh／Docker／local／storage 選單與訊息英文，加入明確 runtime／Docker／port／storage write/fsync／DNS-TLS-HTTPS 及 Tailscale 檢查，保留 scoped cleanup 與資料。

- 最終檢查：全量 API／瀏覽器及來源配色回歸通過；正式 NVDA 快取 7106 節點、20602 條全局自適應邊的冷計算約 80 秒（本機測得，不是效能保證）。相同輸入關聯快取最多 8 組並以 deepcopy 隔離，關聯等待上限 5 分鐘／搜尋等待 10 分鐘；不藉由抽樣縮短計算。

- 交付驗證：111 個完整 Python 測試及新增快取隔離回歸通過、18 個 CJS 檔通過，原生 Chrome 全量節點／調色盤／預設刷新與時間軸操作全通過，HTTP 首頁初始化零 JS 錯誤。正式容器 healthy、127.0.0.1:8765，capabilities 的 articles／relations 上限為 null；未搬移正式 DB。

## 2026-11-02 — Recoverable 3D and observable asynchronous actions

Fixed permanently disabled Graph after renderer failure. Split news streaming from
final relation calculation so first news does not wait for edges. Preserve view during
search/apply, expose progress and cancel, reject late cancelled responses. Add independent
root/channel constellation modes. Default GPU-only budget 800 nodes/2400 edges with
100-node floor on progressive failure reduction and manual renderer reconstruction.
Complete search/timeline/export data remains intact. Added real Chromium user journeys
including actual context loss; see TESTING.md.

### Follow-up — persistent failure fallback and mode switch

Reproduced that persistent WebGL failure still prevented entering Graph despite a retry
button. Added a real Canvas 2D graph fallback and visible error reason; hardened renderer
cleanup against exceptions. Verified both injected failures and Chrome with WebGL disabled
at startup. Replaced root/category buttons with the requested sliding switch labels.
This does not claim to repair the user's browser/GPU configuration; 3D retries remain
available while graph data can be explored independently of WebGL.

### User correction — remove unsolicited 2D fallback

Removed the Canvas renderer, asset route and fallback behavior. Keep graph 3D-only,
raw error reporting, retry cleanup fixes and Single selection / Group rendering switch.
Actual failure cause in the user's browser is not established by generic status text.

## 2026-11-02 — 持久圖譜快取與相同計算合併

- 新增獨立 SQLite 壓縮圖譜快取，完整輸入／分類／規則／版本雜湊；重啟可重用。
- 搜尋最終建圖與 HTTP 建圖／快取 API 共用入口；程序內相同計算合併，結果物件隔離。
- 32 組／256 MiB 壓縮 payload 預算，快取故障回退正常計算，不改新聞 coverage 或既有 edge 規則。
- 新增來源／跨來源／全局計算及快取階段耗時日誌。
- 本階段尚無背景配對補算或前端物理排列改動。
- 驗證：120 個 Python tests、spec 本地連結通過。唯讀最新真實 NVDA 快照，於隔離暫存快取計算：8,388 來源紀錄／8,387 去重文章、22,948 全局 edges，cold 42.308 秒；清空既有記憶體 LRU 後 disk hit 1.809 秒（約 23 倍）。此為單次本機後端建圖量測，不含來源抓取、HTTP 傳輸及瀏覽器渲染，也不保證所有搜尋相同比例。
- 已透過 `./run.sh up --non-interactive` 建置更新現有 news-atlas，單容器 healthy，原 data 與 Tailscale 路由沿用。正式 `/api/cache/graph` 以既有 Google NVDA 七日資料驗證：98 篇／283 edges，首次 HTTP 0.194 秒、再次 0.023 秒，完整兩份回應相同；日誌確認 miss→hit，供應商請求數為 0。

## 2026-11-02 — AAPL 首屏關聯提前與特徵重用

- 使用者重複搜尋已有 DB 文章，但 edges 仍等待。日誌顯示兩次來源數 3932→4057，完整圖快取 miss，建圖約 45 秒；原串流即使命中也等來源補抓後才讀關聯快取。
- 新增早期只讀 lookup：初始輸入與來源完成統一每來源正規化，第一個 cache event 即可帶完整 edges。來源補抓不中斷既有圖譜；只有兩端文章內容完全相同才保留舊證據，標記 pending 並於最終計算替換。
- 重用實體／主題／分類純特徵，保留目前文章 metadata 並隔離可變結果；兩個 8192 項 LRU。
- 回歸先重現 warm edges 首事件為空，再通過；新增變動端點不沿用舊證據與特徵／定義失效測試。124 Python tests、全部 CJS、真實 Chrome 搜尋／取消／3D 恢復流程通過。
- AAPL 現有快取複製到暫存 DB，禁止 provider 與關聯計算，首事件約 2.25 秒帶回 4057 來源紀錄／3804 去重文章／10738 全局 edges。此為本機 generator 時間，不含 HTTP 傳輸及瀏覽器渲染。正式 DB 未作測試寫入。
- 已更新現有容器，單實例 healthy。容器內以正式 AAPL 的最新儲存設定驗證首個事件，強制禁止 provider 呼叫及 edge 重算：2.105 秒、3804 nodes／10738 edges、pending=false。這是 generator 驗證，未自動重新抓取新聞；前端更新需刷新頁面。

## 2026-11-02 — 2400 渲染預算與偏好忠實還原

- 新增 1200/1600/2000/2400 節點選項，預設仍 800；GPU-only 顯示切片上限同步，完整資料不裁切。
- 故障減半選擇現有下拉選項，避免 2000→1000 或 1200→600 產生不存在的選項。
- 移除會將明確保存的 original/general 偏好改寫成 unified 的舊遷移；只有無保存值才用 unified。
- 渲染預算／設定保存及後端規則快取回歸通過；瀏覽器 journey 增加 2400 節點再回 800 的實際圖譜驗證。

## 2026-11-02 — StockNexus-Wiki 文件整理

- README 改為簡潔專案介紹與操作入口，展示名稱 StockNexus-Wiki／repository slug stocknexus-wiki。
- 新增 WORKFLOWS 與渲染／快取／設定 lesson，更新架構圖及索引，修正 Yahoo、來源配色、forceRefresh、GPU 預算與偏好遷移的過時描述。
- 命名只作用於文件；未改既有容器／DB／localStorage 識別，也未宣稱 GitHub 儲存庫已改名或推送。
- 文件修改不需重建服務；以本地 Markdown 連結與原始碼核對驗證。

## 2026-11-03 選中新聞、語言與股價大小

- 選中新聞置頂紅框；右側 Chat 控制文字與輸入提示隨中英文切換，原新聞／對話不翻譯。
- 新增 1/3/5/7 交易日平均報酬與時間混合大小，預設時間 100%；股價來自明確 Massive ticker，缺失沿用時間大小。
- 日線快取與快照證據獨立於新聞關聯計算；方法、限制、回歸見 [PRICE_LENS.md](PRICE_LENS.md)。

## 2026-11-03 股價對齊與工具停靠

- 新增真實 OHLC K 線、未來 N 日累計平均線與後續遮罩；與時間曲線共用垂直游標，點新聞同步定位日期。
- 配色可選美股／台股慣例；快照保存 OHLC，舊快照不偽造 K 線。
- 兩工具可拖到右側停靠或拖回，工具／新聞區域及兩工具邊界可調整；版面偏好保存。
- 修正工具收合圖示與上方導航互相遮擋。設計與限制見 [PRICE_LENS.md](PRICE_LENS.md)、[TOOL_DOCK.md](TOOL_DOCK.md)。

## 2026-11-03 行情空白與吸附修正

- 修正有新聞與 ticker 卻不觸發行情請求；自動載入、圖內錯誤提示、K 線疊收盤價線。
- 配色改由實際行情市場 metadata 決定，刪除配色選單。
- 以邊緣 12px／650ms 停留取代整個右側區域吸附，採自適應分割樹，移除文字按鈕。
- 收合圖示放大一倍，短視窗精簡非必要說明以顯示股價。

## 2026-11-03 股價動能與可分割工作區

新增股價十字線、同步軸縮放／雙擊還原、N 日方向高亮、P95 標準化與鐘形內實際成份占比。修正巢狀分割拖出後剩餘視窗未恢復比例；保留邊緣 650ms 停留門檻。run.sh 新增 chat setup 與整合／獨立範例啟動說明。詳見 PRICE_LENS、TOOL_DOCK、CHAT_AGENT。

## 2026-11-04 視圖優先關聯

搜尋可先取得完整新聞，3D僅計算目前budget內節點；strict先呈現、閒置再補adaptive。新增配對／節點／連線／狀態計數、650ms停留說明與局部關聯快照標記。見 [設計與驗證](references/view-first-relations-20261104.md)。

## 2026-11-04 README示範與分支狀態確認

確認目前為 `llm_wiki`，尚未提交的News Graph效能／互動修改已部署；Temporal LLM Wiki維持設計階段，尚無compiler、Wiki轉換UI或回測runtime。README新增明確實作狀態表、研究版影片動畫預覽與完整影片連結；已依使用者提供的v3目錄確認影片C為Research Desk（stocknexus-research.webm），SHA-256與既有轉檔來源一致；媒體來源註記已更新。15項離線Wiki設計檢查及spec本地連結檢查通過。

## 2026-11-04 跨視圖重用與快照還原

配對分數與負結果持久保存，視圖變更只補缺少評分並重選連線；前端重用12組完成視圖。快照保存原始關聯、渲染預算及完成視圖，還原順序避免中間狀態重算。詳細規則與邊界見[視圖優先關聯](references/view-first-relations-20261104.md)。

## 2026-11-04 搜尋後關聯卡在停止狀態

修正acceptSearchGraph誤設restoringRelations=true且未解除，導致搜尋有節點但不發preview請求。快照還原旗標現在只由restoreSnapshot管理。瀏覽器測試改由實際搜尋接收入口進入，並新增還原快照後再搜尋的驗收；避免僅測rebuild而漏掉前置生命週期。

## 2026-11-05 Wiki 錯誤恢復與可見進度

補全 Event→Event 時序規則與一次受配額限制的拒絕修正；保存拒絕紀錄、補計回報用量。單股持久路徑／查詢範圍覆蓋／校正覆蓋／每日呼叫／每批狀態可見。新增沿用既有設定的「補足到今天」及質性觀點分類、局部關係說明與跨版本觀點彙整；詳見 WIKI_RUNTIME。

- 修正重新整理後全局 0 篇覆寫 Wiki 追蹤設定；空工作改為 noop。新增真實工作狀態動畫、每日額度阻擋提示、隱藏 0/0 紀錄、可拖拉的 Wiki 左側邊界。

### 2026-11-05 手動控制 Wiki 用量

移除每批篇數與每日呼叫上限；plan 舊 batch_size/daily_limit 欄位忽略，next_batch 相容欄位代表全部待辦。coverage 保留 daily_calls 記帳但不回傳 daily_limit；不提供帳號週用量百分比。確認後逐篇補足，可由停止按鈕取消，已完成版本不重做。預覽／閱讀頁面不自動啟動推論。

### 2026-11-05 跨電腦資料聯集

新增 merge_data.sh --from/--to/--dry-run：新聞與 Wiki 穩定 ID 去重、Wiki 版本重映射、衝突另存、快照 ID 碰撞隔離、備份與提交報告。新匯入維護設定停用，不呼叫模型；活躍目標拒絕合併。詳見 [DATA_MERGE.md](DATA_MERGE.md)。

### 2026-11-05 Wiki 股票目錄

Wiki 改存 data/llm_wiki/<ticker>/wiki.sqlite3；重啟新版時自動遷移舊 hash 目錄。merge_data.sh 支援單股／整個 llm_wiki／整個 data 分層聯集，保留跨交易所識別檢查。

### 2026-11-05 圖譜按股票分庫與完整路徑檢查

GraphRepository 以每次請求 ticker 路由搜尋、關聯快取、股價、快照及 Wiki 訂閱；不改全域當前股票。新增 graph/<ticker> 與 _unassigned，舊主 DB 備份後依明確查詢／快照／Wiki 訂閱分配。Chat／金鑰仍用 data/private。合併支援全層／分類／單股層級；歷史工作不顯示，帳本保留。


## 2026-11-06 — Wiki 星河範圍、互動統計與設定續跑

- 批次 UI 改 5／10／15／20；Graph 僅讀取滑鼠點選後的星河成員，固定篇數停用。禁止自動找其他 root 或擴大到股票全部 DB。
- 設定 draft／Apply 分離；取消舊呼叫後續跑，已完成版本保留，防止晚回覆發布及舊錯誤停掉新工作。
- 觀點圖表綁定左側日期，加入縮放平移、提示與右側分類明細；清單由分類→主題→觀點逐層展開，統一使用完整 Thesis 索引。
- 引入已快取交易日報酬作為觀察資料；主題、引用充分程度與影響管道分開，不把漲跌當可信度或因果。


### 2026-11-06 — 跨視窗狀態、Graph 切換及 Wiki Chat

修正 Wiki 切頁以後端 config 覆蓋控制值、新聞圖僅存在記憶體的問題；主機 workspace 分別保存 News/Wiki，初次升級可從股票 DB 恢復。Graph Apply 明示缺少同股星河，活動卡顯示實際方法；執行中切換只處理點選成員。股票欄前置且必填 EXCHANGE:SYMBOL，種入可編輯查詢字詞。Wiki 只使用 sidebar 日期，提供最近十個版本、獨立 Chat Agent 及實際關係星河聚焦。跨新聞 RELATED_TO 必須雙端引用，Graph 原文檢索亦受選取範圍約束。新 workspace 必須由實際 HTTP 靜態路由載入；新增跨 Chrome profile 測試避免只測 DOM 漏掉伺服器接口相容性。


驗收與部署完成：241 項 Python、22 組 CJS、8 項 Chat/Wiki Node、48 項 Wiki 瀏覽器與 9 項先前互動回歸通過；兩個全新 Chrome profile 的真實 HTTP 恢復測試通過。已更新 8765 與主機 Chat bridge，備份 `data/private/wiki-workspace-20261106-150223`。兩個股票共 22 張 Wiki 資料表在部署及正式頁面驗收前後內容雜湊一致。GOOGL 保持 v369、gpt-6.1-sol high、lexical 20 篇，原工作已由使用者取消，因此維持停止。隔離正式頁面驗證恢復 89 篇最近七日 DB 新聞、10 個 selectable versions、10 節點星河與 Wiki Chat 連線；唯讀驗收不啟動模型、不保留測試偏好。第一次驗收的暫時偏好已核對後清除，正式控制值仍由原設定 high 恢復。

## 2026-11-07：共享 L1 與 Lens／L2 垂直流程

新增分類版本、Research Lens、固定證據快照、L2 claim registry、來源圖與 live/pinned。沿用單模型槽與資料庫；新推論有界語意核對，失敗保留前版。移除 L1 輸入的未來報酬。合併修正取得時間污染並嚴格驗證引用與 schema。真實修改／BDD／遷移／限制見 [RESEARCH_LAYERS](RESEARCH_LAYERS.md)，測試見 [TESTING](TESTING.md)。

## 2026-11-07 共用 L1/L2 工作區

模型分類接入 L1 原子發布與明確補足；模型 assignment 可跨相容 taxonomy 合併重用。共用圖譜增加層切換、分類色彩與選取光暈；L2 研究與 Chat 使用相同節點來源鏈。移除手填分類／包含排除欄，新增 550ms 忙碌原因與可保存進度高度。驗證與限制見 TESTING、RESEARCH_LAYERS。

2026-11-09 補強：工作樹閱讀可暫時超過使用者 GPU 預算，退出即還原；120 成員／100 預算／180 全局新聞的隔離 Chrome 測試通過。Wiki 工作集合、去重與模型呼叫未變，部署仍待避免中斷的時機。

## 2026-11-10 L2 論證分支（待部署）

- 依保存的 support/counter 分組呈現形狀不同的導航節點，點選只突出該組論證和引用；無依據不造分支。
- 節點 hover／詳情增加類型、實際分類色標及多標籤提示，支援語言切換。
- 新增 `tests/browser_wiki_arguments.py` 11 項隔離檢查，沒有付費模型呼叫或正式資料異動。

## 2026-11-10 閱讀與 Chat 證據鏈（已部署）

立體圖例依可見節點綁定；英文分類／研究入口與跨視窗語系修正。Chat 新增安全可捲動 Markdown 表格，read_research MCP 經 DB API 取得 L2/L1 完整快照與近期日期／過時水位；不生成新研究。完成 [BDD 與一次真實模型抽查](CHAT_RESEARCH_BDD.md)，沒有動正式 DB 或中斷工作。

正式模型槽閒置時完成部署，健康及資產雜湊、實際英文 UI／立體圖例已核對；此輪同時帶入先前待部署的根樹導航、成果更新與版本變更拖曳修正。

## 2026-11-10 L2 側欄動態語系補強

修正忙碌、阻擋工作導航、排隊與執行秒數、重連與失敗等動態訊息；歷史版本與條件標籤一併翻譯。研究原文獨立標記保留，不影響來源語言。載入狀態不再依賴顯示文字判斷。新增完整展開側欄的隔離回歸，修正前忙碌情境確實失敗。

## 2026-11-11 研究面向與問題目錄

依問題文字建立多面向瀏覽標籤；目錄納入已完成但未另保存的結果，支持問題搜尋、歷史去重及點選讀取。共用圖與 L2 節點顯示所屬問題。舊資料只讀補足標籤，不重新推論。第一版規則與限制見 RESEARCH_LAYERS。

## 2026-12-04 — Native Project workbench

Implemented the user's 13 browser corrections: shared header/language, open/create radio, host folder picker, existing news DB checkboxes, per-file progress/colors, live 3D semantic trees, source reader and Project Chat. Document semantics now starts independently from L1/L2, with shared model slots, durable progress, resumable validated batches and exact dual-endpoint citations. [Revision](references/project-workbench-revision.md) · [evidence](../design/project-workbench-20261204/README.md).
