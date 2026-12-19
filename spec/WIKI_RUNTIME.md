# LLM Wiki 執行與維護

目前新聞與 Project 在 Wiki 入口切換，Project L1 只分類文件；L2 可明確引用已發布 Project L1 與固定新聞 L1 版本。逐份成果可用，不以新文件待辦阻止閱讀或對已發布 L1 提問。[目前操作契約](references/project-workflow-20261207.md)

2026-12-05：進入 Wiki 先依 News graph 已確認股票讀取 DB；移除「已建立的 Wiki」選單。文件只在 Wiki 明確選取後加入獨立研究 L1，客製文件圖不綁股、不含新聞。[來源與狀態契約](references/unified-wiki-source-plan.md)。

## L1 文章與觀點短索引（2026-12-20）

模型曾把 72 字元的文章版本 ID 抄成 66 字元，導致兩篇都有原文的關聯仍遭退件。`chat/wiki.mjs` 的 `createWikiCompiler` 只在 L1 `update` 與 `review` 呼叫 `chat/wiki-references.mjs` 的 `indexWikiReferences`。每次 SDK 呼叫建立獨立對照表，結束即釋放。平行 worker、不同股票和下一段可以各自有 `a1`。比較觀點、分類回填、研究融合和研究審核沿用原契約。

| 模型看到的索引 | 意義與可用位置 |
|---|---|
| `a1`、`a2` | 依本批原文、關聯原文、補充資料順序，按完整版本 ID 去重。節點及關聯的 `citations[].revision_id` 只能選已提供的原文。兩篇新聞的 `RELATED_TO` 和補強既有觀點的 `SUPPORTS` 只能從本批原文發出。單純補充資料不能成為端點。 |
| `p1`、`p2` | 已提供的既有觀點，可當關聯目標或 `lineage.compared_id`。與原文對應的 `existing_pages` 使用同一個 `a` 索引。 |
| `n1`、`n2` | 本提案建立的節點，仍由原驗證器核對節點種類、方向及範圍。 |
| `x1`、`x2` | 供閱讀的證據鏈背景，不可引用或當作端點。 |

模型只拿到該次可選值與短索引，無完整對照表。主機保留來源鍵、內容雜湊及篩選清單。回覆只轉換結構化引用、關聯端點及比較對象，原文、文件定位、分類、譯文和引號內的索引字樣均保持原樣。還原後經 `news_atlas/wiki/store.py` 的 `validate_proposal` 核對引文、版本與範圍，成功才用正式 ID 發布。索引越界、直接回傳長 ID 或引文不符時不做近似比對。首次退件依原有流程將修正提案的合法引用縮回相同索引，最多修正一次，兩次都列入用量。再失敗就不發布該段，也不計入完成篇數。

`tests/chat-wiki-references.test.mjs` 涵蓋平行隔離、上下文、文件與非 L1 操作。`tests/test_wiki_reference_bdd.py` 用臨時 SQLite 跑預覽、開始、編譯、退件及發布，在模型邊界模擬截短 ID、越界和錯引。驗收命令為 `npm run test:chat` 與 `PYTHONPATH=tests:. python3 -B -m unittest discover -s tests -p 'test_wiki*.py'`。

離線比較採 20 篇合成短文、每篇一個主張，首篇與其餘 19 篇各建一條有雙端引文的關聯。以 `o200k_base` 估算，提示加 JSON Schema 從 7,044 降到 5,101 tokens，簡化回覆從 5,904 降到 2,346。實際用量與等待時間以橋接服務的 `sdk_run` 回報為準。`input_bytes` 計原始請求，`prompt_bytes` 及 `schema_bytes` 分開計模型輸入大小，追蹤紀錄不寫原文及對照表。既有資料、已發布版本與中途檢查點不需遷移。正在執行的橋接服務會沿用已載入的程式，待工作結束後於下次啟動載入新版。

## 大區間整理與並行查閱（2026-12-19）

- `WikiService.plan` 對已載入新聞依 UTC 起訖日（含當天）與版本去重後計數。新聞 DB 與訂閱在 SQL 先篩日期。舊版先檢查瀏覽器送來的清單長度，導致全庫超過一萬篇時連小區間也無法預覽。
- 圖譜背景引用與選取目標各自受 `MAX_UNIVERSE_ARTICLES`（50,000）保護。超過時明示請分段選取，禁止靜默截尾。HTTP 請求上限仍為 32 MiB。Graph root 使用來源與 ID 引用，保留區間外的樹背景，但只有日期內目標計入完成度。
- 增量模式跨模型沿用相同版本的已發布成果。`WikiStore.pending_ids` 僅排序待辦 ID，明確指定範圍時凍結全部符合條件的版本。校正、開始與繼續須共用相同的範圍。完整 Graph root 由 `forest.groups` 每段最多 12 篇（含錨點），成功發布最後一段才記該樹的完成度。單段失敗沿用既有 checkpoint 與手動重試機制。
- `grounding.load` 依 `captured_at,id` 讀取版本。新舊資料庫都要有 `articles_by_capture`，避免多個 worker 同時在 32 MiB 的容器暫存區排序整庫正文。若出現 `database or disk is full`，檢查錯誤堆疊、容器暫存餘量及 `EXPLAIN QUERY PLAN SELECT * FROM articles ORDER BY captured_at,id`，預期使用索引且沒有額外排序。
- 驗測見 `tests/test_wiki_forest.py`。覆蓋大清單的小區間、10,002 個目標全數入列且只計一次、區間外背景及舊庫索引升級。預覽與測試不觸發付費模型。

## 2026-12-04：繼續整理使用目前 workers 設定

Start／Continue 以當前 draft 提交，成功才更新已保存基準；選單變更本身不啟動工作。活動工作用 Apply 驗證後重排剩餘樹，已完成成果保留。完整 archive 與所選新聞區間各自支援最多 50,000 筆；完整 coverage 支援 1／3／5／10 並行樹；舊 clicked-root 選多 worker 明確拒絕，不默默降為一個。VIX 設定已移除，新 UI 請求固定 false，歷史資料與相容 API 保留。跨 worker 共用 store、引用與 exact-proposition 去重已驗證；沒有收尾的完整語意同步。[根因、限制與驗測](references/bugfix-20261204-wiki-worker-settings.md)。

L1 now compares each new batch with existing viewpoints before creating another topic. Quote support, operating impact, revision and branching have distinct meanings in the reader. [Viewpoint lineage, optional VIX evidence and grouped BDD scenarios](references/l1-opinion-lineage.md)

明確選取文件的研究 workspace，其全局增量維護另列所選文件的原文段落；stock-only 不再自動讀歷史綁定。即使所選日期的待辦新聞為零，也能比對、補強或修訂既有觀點。文件引用鎖定原文版本與位置。[文件來源與版本契約](DOCUMENT_IMPORT.md)

## November 20 cache and classifier update

News prefetches the published graph for the confirmed instrument. Wiki paints the exact cached view before verifying progress and publications. The browser and server share scope-bound change tokens. L1 classification backfill uses four-opinion, 48 KiB evidence packets with one bounded split for a batch-specific failure. See the [state, failure and recovery contracts](references/wiki-cache-classifier-20261120.md).

完整階段追查、保留期限與耗時解讀見 [Wiki observability](WIKI_OBSERVABILITY.md)。

## 2026-11-20 — Entry alignment and preparation reuse

Entering Wiki follows the confirmed News graph instrument and loads its existing Wiki; a matching news DB without a Wiki is preselected for creation. A remembered Wiki from another stock cannot override that identity. Unsubmitted search text is ignored. Opening Wiki alone never starts model work.

Root preparation persists a fingerprint over the actual source content, channels, dates, stock, graph/exploration settings, separation and algorithm/cache version. An exact match reuses saved tree membership; any changed input rebuilds it. Current extraction credit and pending work are still evaluated normally. The first plan without a fingerprint rebuilds once. Enqueue decodes the large configuration only once. The UI reports preparation stage and elapsed seconds, without implying model progress. See [design details](references/unslop-20261120.md) and [measured validation](TESTING.md).

## 2026-11-20 — Parallel tree workers and consistent progress

Graph root incremental updates support **1 / 3 / 5 / 10 concurrent workers**. This is a concurrency limit, not a promised speed multiplier. Other grouping methods and manual review remain serial. Every worker uses the job's selected model/effort and owns a different tree; segments within a tree execute in order. With multiple lanes, a free lane takes the next tree while its siblings are in flight. Free lanes can refill while a sibling is still processing its first scheduling allowance. Once all lanes reach that boundary, they yield to another queued stock or classifier. Single-lane fair turns still end at a tree boundary. There is one parent job, shared append-only Wiki and transactional publication, rather than separate Wikis per worker.

The primary progress unit is **completed trees / total trees** over the frozen forest and selected evidence. A tree is complete only when every eligible target revision has extraction credit, including reused evidence. A tree's ordinal is its identity, not a completed-tree count. Article coverage remains secondary because trees differ in size and can share context; target articles remain uniquely assigned. Expanded worker rows show model, stage, tree identity, saved segments and target/context sizes. Each row opens its exact frozen tree. Disclosure survives polling; labels support Chinese and English. Non-root jobs continue to show article progress.

Workers can read the same existing opinion concurrently. Publication checks each actual UPDATES target in the SQLite write transaction. If another tree already updated that base, the affected proposal is rejected and its usage recorded. A tree-local timeout, invalid proposal after the bounded repair, or stale base leaves that tree pending. Remaining eligible trees run. The job keeps a failed-root ledger across scheduler turns, reports its partial failure after draining eligible work, and ends catch-up in that transaction. A continuous watcher skips the deferred revisions and can enqueue fresh evidence. Explicit continuation starts a fresh job with pending targets and reuses committed segments. Shared authentication, account quota, unavailable bridge or storage faults can stop the parent. The bridge admits ten independent calls and supports parent cancellation. [Worker timeout diagnosis and timing](WIKI_OBSERVABILITY.md#november-24-nvda-worker-incident)

Successful tree segments now write `wiki_segments` in the **same transaction** as their published version. The checkpoint key includes prompt version, root, exact ordered evidence revisions, target revisions and segment index. Explicit resumption reuses matching saved segments across model changes, while only the final segment credits target coverage. Input changes invalidate matching. Legacy segments have no checkpoints and may replay when an unfinished legacy tree resumes. Service restart still interrupts active work and requires explicit resumption. Checkpoints merge idempotently with remapped version references.

`plan`/`apply` accept `workers`; frozen config/job payloads retain it. `coverage.trees` returns `total`, `done`, `pending`. `jobs[].payload.workers_state` maps lane numbers to real stage, root, segment and completion values. Parallel dispatch and progress belong to `news_atlas/wiki/parallel.py`; publication/checkpoints to `store.py`; bounded model calls to `chat/wiki.mjs`. Current serial-only and no-segment-checkpoint descriptions below are historical where superseded by this section.

Validation: 94 Wiki tests (including six threaded/checkpoint/merge tests), 13 Node Chat/bridge tests, and ten real Chromium worker interaction checks passed. The browser fixture covers disclosure, exact-tree navigation without writes, translated states, worker choices and mobile overflow. Mechanical design scan returned no findings. Production model throughput is a separate observation, not established by fixture timings.

## 2026-11-14：股票選擇與既有新聞 DB

- 「已建立的 Wiki」選定後，股票下拉唯讀且綁定該 instrument；讀圖、維護與研究都使用此唯一識別。輸入事件不能改成另一股。
- 選「建立新的股票 Wiki」立即清除舊圖、研究、分組、引用與待回應世代，開放股票 DB 下拉；過期回應不能還原舊圖。選到已有 Wiki 的股票則直接開啟既有成果。
- 下拉來自 `/api/wiki/status.news_databases`：只列非空、可確認完整 instrument 的新聞 DB；排除 `_unassigned` 與空庫。不猜交易所，舊庫先重用既有 Wiki／快照識別；新搜尋將 instrument 存於 graph_metadata。
- 新建 plan 傳 `news_db:true`，伺服器以 instrument 對應 DB 及日期選新聞，忽略主頁別股的 articles/search。Graph root 使用該範圍完整新聞引用，不用 3D 顯示預算裁切。查詢以日期篩選，依下方的大區間規則分段整理。
- 無 DB schema migration；沿用 graph_metadata key/value 表。既有 Wiki 及新聞不刪除。
- BDD：既有股鎖定、新建即時清空、只列可用 DB、別股主頁隔離、晚回應隔離、日期限制、空庫／不明識別排除。測試：`tests/test_wiki_news_catalog.py`、`tests/browser_wiki_identity.py`。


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

入口：[PROJECT_MAP](PROJECT_MAP.md)／[研究設計](TEMPORAL_WIKI.md)。原始碼核對：2026-11-06。

## 使用流程

新聞圖與 Wiki 為獨立視圖，返回連結保留新聞節點／鏡頭。品牌圖片使用 `dist/stocknexus-wiki.png`。直接替換此檔，在專案根目錄執行 `./run.sh up` 後重新整理頁面即可更新。

覆蓋進度下只有一個「開始整理／繼續整理」主要入口，依目前顯示的日期與設定執行，不暗中延伸日期。進頁、切換設定或輪詢不建立 plan；按下後立即顯示準備狀態，依序 `POST plan` 核對快取範圍、`POST jobs` 排入未完成新聞與缺漏分類。重複點擊不重複排入。正在整理時按設定 Apply 會中斷舊工作並以新設定接續；閒置 Apply 只保存，不啟動模型。開始按鈕 hover/focus 550ms 顯示說明，離開或 Escape 關閉。

整理日期上方輸入是滑桿的固定全局邊界；兩個 thumb 共用一條軌道，在邊界內選取包含起訖日的 UTC 日期。下方顯示所選新聞的抽取覆蓋與待辦。全局來源是目前查詢 memberships＋已載入文章；重新開啟時可用已存查詢與文章，不是所有股票的全 DB。區間統計與正式預覽共用選取、去重及覆蓋規則。

即時區依可見性、使用者操作及是否有活動工作自適應同步（`dist/adaptive-poll.js`／`wiki-view.js`；見 [輪詢契約](references/adaptive-background-checks.md)），內容包含 queued/running、編譯／修正／發布階段、文章日期、標題、工作進度及停止。動畫只隨真實工作狀態；離線顯示狀態未知。歷史 jobs/calls/rejected_proposals 留 DB/log，不在頁面列出。兩側／下方邊界支援拖拉及方向鍵調整，儲存於本地與主機 Wiki 工作區。

## 固定整理範圍、進度與停止

兩個停止入口共用 `POST /api/wiki/stop`，提交目前的 `instrument`。同一 SQLite 交易取消該股票待執行及執行中的 L1 整理、分類，關閉 catch-up 與監看。兩個入口共用請求中的狀態。已發布的版本可繼續檢視，在途推論可能已耗用模型額度。L2 研究工作有獨立生命週期。

準備、排隊、執行與持續監看期間鎖定整理日期，重新進入時以伺服器記錄的範圍為準。新聞覆蓋率使用已確認範圍。工作百分比使用該工作已提交的目標新聞數或觀點分類數除以固定目標數。整樹分段可先發布節點，覆蓋數在樹目標完成時前進。剩餘時間取各已排定工作的剩餘目標乘以各自平均處理時間（從入列計時，含等候）。尚無完成樣本時顯示估算中，未來監看新增的工作另計。

## 維護方式與證據選取

- **補新證據並檢視相依觀點**：跨模型重用已抽取 article revision；僅處理缺少／變更內容。每組取得最多 12 個相關 Wiki 節點的 title、scope、summary、assessment，包含最多 4 個直接相依 Thesis；要求模型檢視新證據是否改變舊論點，必要時新增節點以 UPDATES 指向舊節點。
- **重新檢視既有觀點**：只針對已抽取且支撐既有知識節點的新聞；每次明確開始都可重評。新節點必須以 UPDATES 指向檢索到的既有節點，否則提案拒絕；無需變更回傳空提案。不可持續自動循環。同一工作透過 reviews 防重送；不同次明確開始不再被舊 evidence_epoch 略過。未產生任何知識節點的文章不列入重新檢視。

這是**有界相關／直接相依檢索**，不是全圖遞迴重評、全文擷取、經驗因果或股票預測。模型可以判定不需變更；不以 UI 名稱假裝一定產生新觀點。

Wiki 頂部設定獨立於新聞 edge 設定。每次推論選項為 5／10／15／20 篇新聞（UI 預設 5，API 為相容舊工作仍接受 1–20），這是單次上下文大小，工作會一直處理待辦到完成或使用者停止。每組節點上限為 min(60,max(8,篇數×3))，提案關係上限為節點上限兩倍，引用可跨本組新聞；每個引用核對自己的 revision、hash、field 與逐字位置。主機自動建立來源支持連線，分組連線本身不是證據。

| 方法 | 實作 |
| --- | --- |
| 詞彙相關 | 日期最早為種子，其餘按標題／摘要詞彙重疊選取 |
| 時間順序 | 依新聞日期由早至晚的相鄰批次 |
| Graph 強關聯 root | 從同股票完整 News 圖譜自動採樣 root，依相同深度／分支／權重規則展開，直到涵蓋 Wiki 日期內全部新聞；不依賴手動點選或 GPU 渲染數，固定篇數停用 |
| 多來源融合 | 優先詞彙相關，再選不同 provider 與 graph 關聯；要求保留相反命題與引用邊界 |

所有方法都以確認的新聞範圍為準。2026-11-06 最新需求將 Graph 改為完整範圍的自動 root 覆蓋，取代先前「只用點選星河」規格。`graph_universe` 凍結當前 News 圖譜啟用來源的全部 provider/id、ticker 與 separate 模式，`graph_settings` 凍結關聯與探索規則；後端從同股票 DB 讀取並使用共用 `graph_payload`／圖譜快取重建完整關係。這是已載入的 News 查詢範圍，不是無條件掃整個股票 DB。單純 3D 渲染上限、手動 root 或 Wiki 日期不縮小取樹用圖。

`forest.py` 從 Wiki 日期內目標節點按連線權重／ID 確定性排序取 root，沿相同瀏覽器單 root 探索規則展開。若 root 的目標新聞已被前樹覆蓋便略過；仍有未覆蓋節點就繼續，包括未渲染節點與孤立新聞。各樹可以重疊，但每篇目標只計一次。整棵樹保留日期外及已處理成員作為推論脈絡；只有 Wiki 日期內尚未完成的 revision 計入工作與覆蓋。12 個月 News + 1 個月 Wiki 表示在 12 個月圖上取樹，分母僅為該 1 個月新聞。既有已處理 revision 延用，需重審時仍由使用者明確選擇。

新設定不必點選 root；有同股票完整圖譜即可 Apply。保存 universe／規則可供重開、續跑；新搜尋範圍須重新 Apply。舊版只有 graph_selection 的工作仍按原範圍續跑，不自動擴大；重新 Apply Graph 後採用全範圍模式。

Graph 每組大小由自動採樣樹決定；依每段最多 12 篇（含共用 anchor）及約 65000 個 JSON 字元的雙界限自動分段，不截斷文章，runtime 顯示組別／段數。每棵樹全部分段發布成功後才將其目標記入 extractions／done；中斷時保留已發布知識，但不把未完成整樹計為完成，續跑重用匹配的已提交分段，只處理尚未完成／已失效的段。區間外脈絡不記 extractions。單次模型總輸入仍受橋接的 200000 字元上限保護，內部 `_covered_articles` 記帳資料不送入模型。

設定順序為語系、分組方法、篇數；draft 不影響正在跑的工作。Apply 與已套用值不同時才出現。後端先驗證新範圍，再取消舊 job、停止 bridge、保留已發布版本、排入剩餘證據。舊回覆只能在 job 仍 running 時發布；被取消的舊錯誤不能停用新 config。重審續跑會略過舊工作已重審的 revision。settings_version 與完整設定保存在 config/job，切換記錄留 log。

## 模型、語系與用量

模型及 reasoning 選項來自 Codex `model/list` 的 supportedReasoningEfforts；同一下拉列出 model＋effort，主機再驗證支援度，SDK `modelReasoningEffort` 實際接收選值。無工具、唯讀 thread；不得執行新聞中的指令。一般 Wiki 呼叫上限 600 秒／socket 640 秒；root update 以 600 秒無模型事件與 1200 秒總上限雙重限制，socket 1240 秒（`chat/wiki.mjs`、`compiler.py`）。使用者取消可即時中斷，逾時與取消分開記錄。Bridge 最多接納 10 個並行呼叫；root workers 可選 1／3／5／10。各工作按上方平行樹調度契約保存進度與公平輪替。queued 是等待輪替，不是停滯；running 才表示目前正在推論。重用已完成 revision／本工作 review 記錄，已凍結工作的每次輪替不重建圖譜。驗證失敗最多修正一次；缺失關聯端點會明確指出關聯序號、source／target 與原始 ID，要求只使用已提供端點或刪除該無依據關聯，保留其他有效內容。不能把缺失 target 誤報為 source 方向錯誤，也不自動猜測／補造節點。修正仍失敗則停用該股補足。重啟中斷不自動重試已開始的付費呼叫。

預設在同一次結構輸出保存 zh-Hant＋en 的 title/summary/assessment rationale、關係 rationale；設定可只保存其中一種。它們是同一命題的語言版本，不是重複節點。引用原文永不翻譯。介面語言只切換顯示，不觸發推論或翻譯。舊節點沒有翻譯時顯示原內容並註明，不能虛構已完成翻譯。`data-own-i18n` 避開主頁片段替換，避免混合「News／新增／articles」。Wiki Chat 因此必須自行完整翻譯其控制、情境與連線／回覆狀態，不能依賴主頁掃描。News／Wiki runtime 共用 `AtlasI18n.language()` 作介面語言，但 session、圖譜狀態及生成保存語系仍獨立；重連、晚回應和多視窗同步見 [CHAT_AGENT](CHAT_AGENT.md)。

jobs.payload.receipts 保留每次成功／驗證拒絕的新聞日期、usage、狀態；last_usage 顯示最近一組回報，jobs.usage 為整個工作累計。模型未回報時顯示等待回報，不估算成真實 token。區間累計計入與所選新聞日期相交的完整呼叫，每個呼叫只計一次，不按篇數分攤；跨區間數字不可相加。舊工作沒有逐批 receipts，明示未納入區間統計；逾時／網路中斷沒有 usage 時未知，不等於零消耗。不是帳號 weekly limit 剩餘額度。

## 版本、修訂與統計

版本選單與明確 version 查詢只提供最近 10 版。底層版本帳本及既有引用節點仍保留，供來源追溯、修訂鏈與資料合併使用；不刪除最新圖仍依賴的證據。as_of 保留為歷史稽核接口。每次成功的證據組發布一個版本；摘要由實際新增節點／連線、UPDATES 數量及標題產生，可查該版到底加入什麼。舊版單篇發布紀錄照常讀取。

日期唯一入口是 sidebar；其 start/end 與 version 同時有效，按來源／引用新聞日期選取，包含起迄日；先過濾再限制 2400 個載入節點，圖內再依 800/1600/2400 預算顯示。舊 as_of API 保留，UI 改為區間。新增引用影響多個日期時，節點符合任一引用日期便可納入。畫面篩選不重新呼叫模型。

UPDATES 由新節點指向舊節點，原文與既有節點不可覆寫。詳情以連通修訂鏈顯示最早原始觀點與最新三個發布 batch 的觀點；分支保留，不假裝所有修訂都是單線。無 UPDATES 的節點只顯示自己，不根據相似標題亂接歷史。Markdown 包含原文引用、語系欄位與原始／最新三批歷史。

2026-11-09 對 8285c09 核對：分類選單、圖下時間圖與清單共用 taxonomy／opinion_index，依「分類 → 觀點群」展開。群以 Thesis 相依集合及未涵蓋的非 ArticleRevision 根建立，不再以舊四類或只數 Thesis。群建立、日期與多標籤計數詳見 [CALCULATION_METHODS](CALCULATION_METHODS.md)。統計來自目前 API 載入圖，與 GPU 可見點數不同，也不是無條件全庫索引。

圖表遵守側欄日期，最多 60 桶；縮放、拖移與鍵盤操作受日期區間限制，日期改變重設視窗。色條與右側清單使用相同觀點群，清單分頁每次展開 20 筆；個別詳情按指定版本讀取。舊 assessment、topic、evidence 可留在節點詳情，但不能將其詞彙規則分類冒充新版 LLM taxonomy 指派。

分類、證據程度及市場反應是不同維度。2026-11-07 起，L1／L2 模型輸入不再包含未來交易日報酬，避免 outcome 洩漏；`current_market` 仍為獨立事後檢視，舊 `market_evidence` 保留供追溯，不重寫歷史。研究用價格動能需要帶可知時間的行情版本；既有快取不符合時為 unavailable。雙層研究契約見 [RESEARCH_LAYERS.md](RESEARCH_LAYERS.md)。

## 儲存、搬移與 API

`data/llm_wiki/<ticker>/wiki.sqlite3`，metadata.instrument 保留 EXCHANGE:TICKER 並拒絕同 ticker 不同交易所衝突。舊 `research/<hash>` 啟動時整個目錄 rename，含 WAL/SHM；兩份同時存在拒絕覆蓋。[GRAPH_STORAGE](GRAPH_STORAGE.md) 與 [DATA_MERGE](DATA_MERGE.md) 說明新聞分庫與聯集。

本次延伸使用既有 nodes/edges/jobs JSON payload，沒有改 SQLite 表格或版本號；雙語、batch_id、receipts 均隨原合併機制保存。版本號在匯入時映射，批次識別保持不變。不得直接覆蓋同名 DB；一致性備份使用 SQLite backup，或停服後正確複製 WAL。data/private 金鑰/socket/log 不搬進別台知識庫。

`GET status/models/graph/jobs/article/node/markdown`；graph 接 instrument、version/as_of、start/end。`POST plan` 接 instrument/model/reasoning_effort、languages、evidence_size、strategy、graph_edges、graph_settings、graph_selection、price_horizon、scope、date_range、operation 與 articles/search/sources；回傳範圍覆蓋、有效 10 分鐘 plan_id、區間 usage。`POST apply` 接與 plan 相同的範圍與設定及 continuous，閒置儲存、活動工作中斷續跑；`POST jobs {plan_id,continuous,classify_missing?}` 明確開始；`resume {instrument}` 沿用設定延伸到 UTC 今天；`cancel {instrument,job_id}` 同時停止工作及後續維護。所有寫入維持同源 Origin/Host/local-peer 防護。

原始碼：`store.py` 原子版本與引用驗證；`compiler.py` 工作與授權範圍；`workbench.py` 分組／版本摘要／歷史／用量；`forest.py` 完整圖譜自動取樹與目標／脈絡分離；`evidence.py` 舊星河相容、輸入分段、股價快取觀察；`chat/wiki.mjs` 結構化推論；`chat/service.mjs` SDK；`dist/wiki-view.js/css` 工作介面。

驗證：`test_wiki*.py`、`test_merge_data.py`、`chat-wiki.test.mjs`、`browser_wiki.py`。使用隔離 SQLite 與確定性模型回覆；實際聯集合併兩次確認冪等。正式 GOOGL 只做讀取／免費範圍核對，不因 UI 測試啟動模型。

2026-11-06 驗證：229 項完整 Python 回歸、7 項 Node Chat/Wiki、28 項隔離瀏覽器檢查通過。正式 GOOGL 實際頁面確認品牌、設定、滑桿、550ms 提示、統計及雙語；部署前後 articles/versions/nodes/edges/extractions/jobs/calls/rejected_proposals 雜湊一致（6814 新聞、324 版本、607 節點、316 連線），未呼叫真實模型。

2026-11-06 歷史互動驗收（下述純 Thesis 統計口徑已由新版 taxonomy 觀點群取代）：234 項 Python、7 項橋接、39 項瀏覽器檢查；正式 GOOGL v351 有 18 個 Thesis，圖表與分類樹只統計 Thesis（原先 300 個分類數含 Claim/Event，並非遺失資料）。實際頁面可從色條點進右側再讀取觀點及股價觀察；所有正式 Wiki 表在部署與驗收前後雜湊一致。該次提案 prompt_version 為 wiki-extract-v4。

## 2026-11-06 引用可見性與股價觀察

- 分類篩選以前移除所有 ArticleRevision，連帶使大多數 SUPPORTS 消失。現在保留符合分類的節點及實際一跳引用／相依端點，背景節點為灰色，共用渲染上限；明確的節點種類篩選仍嚴格只顯示該種類。只呈現資料中既有關係，不製造相似性邊。
- 更緊密的布局／可見連線、首次載入或切換篩選自動取景，不再提供置中／全圖按鈕；背景新版本不每次重設使用者鏡頭。獨立群數據只是當前可見圖的連通分量，並非強制分類。
- Wiki 的目前行情不再因新頁面尚未搜尋 ticker 而被上次工作 N 覆蓋。每個非新聞節點均讀取目前股價；已確認工作仍使用其原先 N，變更顯示不會暗中啟動模型重算。
- HTTP current_market 與生成時 market_evidence 分離。available_sessions / required_sessions、基準與最後價格日期讓缺資料可辨識；不將未完成窗口當零，也不宣稱必然只是尚未到期。無行情時引導回新聞圖譜更新，讀詳情本身不呼叫行情提供者或模型。

## 2026-11-06 工作畫面與跨新聞關係

- News Graph、Wiki 維持各自 renderer/runtime。Wiki show 不再用後端已套用設定覆寫使用者尚未套用的模型／日期選擇；頁面切換保存現有選取與鏡頭。Apply 先驗證新設定，才取消舊工作並接續未完成範圍。Graph 現在僅缺少同股票完整新聞圖時停用 Apply，無需點選星河；不能偷偷退回固定篇數。
- `dist/workspace.js`／`news_atlas/workspace.py` 保存兩個獨立主機紀錄，路徑 `data/private/workspace.sqlite3`。News 保存搜尋草稿、清理過的圖譜快照及鏡頭；Wiki 保存股票、控制值、星河、選取與左右欄／下方圖表尺寸。更換瀏覽器設定檔可從同一主機恢復。恢復不搜尋來源、不啟動模型。首次升級尚無快照時，先選最近使用 Wiki 的股票，從其新聞 DB 讀取現有資料；從未存入 DB 的舊記憶體畫面無法補回。
- 新聞表單股票先、關鍵字後；股票必填 `EXCHANGE:SYMBOL`，以裸 symbol 呼叫 Massive。股票變更自動置入首個查詢字詞，其餘逗號分隔文字保留可改。既有 REST 裸 ticker 仍相容。
- `wiki-extract-v5` 支援 ArticleRevision → ArticleRevision 的 RELATED_TO。每批另讀最多四篇相關已存原文，整體 context 仍最多 12 項；關係須有兩端可逐字核對引用與具體理由。Graph 模式的證據檢索限於當次樹／分段；v6 提示說明完整樹、日期外脈絡與分段覆蓋的區別。新連線由後續整理／手動重審累積，不根據同股票或畫面密度造線。
- 點選 Wiki 節點高亮實際關係三跳內、最多 150 節點的星河，其餘已渲染節點／連線變暗；不裁切資料、不重排位置、不自動縮放。僅未超過 4px 移動門檻的左鍵空白點擊解除選取；拖離再返回起點仍算拖曳，旋轉／平移保留選取。模型關係與規則 News Graph 分開，未有關係的獨立群仍保留。
- Wiki 右側獨立 Chat Agent 以目前股票、版本、sidebar 日期、選取節點、引用、關係及修訂歷史建立上下文。與 News Chat 分開 session，不自動開始推論；模型呼叫僅由使用者送出訊息或啟動整理觸發。

## 2026-11-06 執行狀態動畫

Wiki 使用與深色圖譜一致的細線文件、掃描光條與知識連線，取代早期書堆／鎬子的漫畫造型。向量資產位於 `dist/knowledge-mining.svg`，HTTP `/knowledge-mining.svg`，由 wiki-view.js 引用 base/scan/signal 分層；動畫在 wiki-view.css。輪詢保留同一 DOM，避免刷新重播；只在 running 播放掃描與訊號，排隊／停止靜止。`prefers-reduced-motion` 使用靜態圖。空圖提示位於圖譜容器內，不覆蓋較高的工作狀態欄。

## 2026-11-06 版面分隔與輸入

`dist/wiki-layout.js` 以 ResizeObserver 讀取全局 header 的實際底部，避免 Wiki 覆蓋語言／設定。桌面左右分隔線可拖寬，圖譜與下方時間圖表／分類清單的分隔線可上下拖曳；pointer capture 支援移出把手，取消／失焦恢復本次拖曳前尺寸。分隔線提供鍵盤方向鍵／Home、ARIA 數值，保留至少 260px 中央寬度與 140px 圖譜高度。800px 以下使用直向排列並隱藏把手。

尺寸存於本地及 Wiki 工作區 `layout={left,right,bottom}`，與 News 分開；新瀏覽器設定檔可還原，視窗縮小只夾住實際顯示尺寸。圖表依實際 SVG 寬高重繪軸線／色條，不拉伸文字。調整版面只更新 renderer 尺寸，不重建節點、變更選取或啟動推論。

## 外部合併與目錄刷新

顯示 Wiki 時以自適應週期讀 status/instruments，目錄最短 30 秒，長時間閒置可延至 3 分鐘；聚焦股票選單可立即刷新。隱藏／恢復行為見 [背景確認契約](references/adaptive-background-checks.md)。只更新已建立 Wiki 選項，不重套模型／日期／工作設定；保留空白「建立新的股票」選項。最新版本由既有 jobs/version 輪詢載入，歷史版本維持固定。API 直接發現股票目錄，新庫不需重啟 Python。完整在線合併契約見 [DATA_MERGE](DATA_MERGE.md)。

## 2026-11-07 狀態讀取與頁面響應

- 已初始化的 WikiStore 只驗證 schema 與股票，不執行 DDL、user_version 或 metadata 寫入。新庫／不完整 schema 仍遷移，較新版 schema 仍拒絕；沒有本次破壞性 migration。
- coverage 以股票、Wiki／新聞主檔與 WAL 的檔案簽章及 UTC 日期識別快取，最長 5 秒、最多 64 股票；提交變動後失效。回傳深複本避免呼叫者污染快取；狀態不得重跑未使用的完整 review pending 查詢。
- 輪詢至多一筆在途；同條件 graph 請求合併。重進保留既有圖譜，僅版本／分類變更重讀；首載先取保存日期再讀 graph。首次 503 後重進可重試，恢復篩選值必須同步 render，晚回應仍核對股票與 request。
- 進頁及明確啟動均立即提供 aria-busy／spinner／階段文字。閒置不轉圈；poll 恢復只清掉自身的錯誤，不覆蓋其他操作錯誤。
- `classify_missing:true` 是使用者明確開始時的選項：增量 L1 沒有新新聞但舊觀點缺分類時仍可排分類；重啟、唯讀 API 或舊呼叫者不隱含啟動補分類。

## 資料先行與一個月維護驗收（2026-11-07）

使用者允許必要時重建 LLM Wiki，但先核對可救回的資料，不把舊格式缺欄位視為損壞或先清空。`python3 scripts/wiki_data_audit.py --instrument NASDAQ:GOOGL` 以唯讀交易檢查 SQLite/schema/股票識別、文章 hash、引用 span/hash、關聯端點、版本與 extraction。結果 `ready` 只代表結構／引用預檢，不代表新聞或觀點事實已確認。未來 schema、缺庫、壞引用應阻擋；舊 opinion_metadata／翻譯未記錄列 legacy，不補造、不改歷史 ID。先備份與完成正式資料預檢，才執行本輪 BDD 與模型維護。

正式驗收目標固定為 GOOGL，最近一個日曆月（本輪 UTC 2026-10-07 至 2026-11-07，含起訖日）。本輪從既有 News DB 選 2760 篇，root universe 也僅含這個月，不擴成全年、不重新抓新聞。舊成果重用；其他使用者已取消的股票工作不復活。後續換日期需明記 cutoff，不能把一次固定日期寫成永久「最近」。

`classify_missing` 將 plan.date_range 傳給 classifier。只對依賴鏈含區間內來源的舊觀點群補分類，日期以來源發布 UTC 日為準；未知日期不符合有限窗口。區間外節點可保留為該群的既有脈絡，但不因此全庫重新分類。分類仍是 exact opinion/taxonomy revision 的共享成果，不依方法另開 DB；相同 revision 已分類即重用。活動分類工作若日期不同必須停止舊工作，不能靜默沿用。僅剩分類時也保存新維護範圍，避免畫面仍顯示年度分母。

月範圍實測也暴露 root 準備成本：同一圖的每個 root 都重建／排序全部鄰接資料。`exploration.adjacency_index` 現在由 `forest.prepare` 每次只建立一次，傳給各次 trace；索引只屬於此準備請求，不跨股票或設定共用。排序、barrier、depth、branch／node budget 及覆蓋記帳不變。正式月圖的 793 棵樹與原計畫完全相同；實測邊界與數字見 TESTING。

## 舊 revision 與終止交易（2026-11-07）

GOOGL 月維護的正式模型結果揭露：相似上下文包含已有 UPDATES 後繼的舊節點，導致正確的發布 CAS 拒絕。現在候選排序與相依 Thesis 展開均排除被取代版本；歷史 ID／revision／引用不刪改，時間快照照常保留。這是「目前更新基底」的讀取規則，不是把歷史快照偷偷改成最新。模型在途仍可能遇到並行修訂，publish CAS 不放寬；拒絕時保存 proposal、usage 與 rejected receipt，保留最後完整圖。平行排程僅保留該樹待重試，其他樹可繼續。

終止失敗與 config.enabled/catch_up=false 必須在同一 BEGIN IMMEDIATE 交易提交。原來兩次提交在停止／重啟邊界會留下 failed＋catch_up=true，讓啟動誤排第二次付費工作。本輪已取消誤建工作，沒有自動復活其他股票；後續只允許修正驗證後以原月範圍有界續跑一次，次數持久記在 private 批次紀錄。早期未記錄的模型回應／用量不能追溯補造。


Root 的輸入字數上限不足以限制模型輸出工作量：44 篇短新聞可以低於 65000 字元，卻允許最多 60 個雙語／分類節點。正式 high 工作於 600 秒橋接上限中止；不能把 abort 當作資料損壞或重試相同大批。現在 root coverage 每段最多 12 篇（含共用 anchor），同時保留原字數限制。小樹不拆；大樹全部成員仍依序送入、每段可發布完整版本，只有最後一段成功才記整樹目標 coverage。這是容量分段，不改 Graph 選取、模型、日期、DB 格式或方法身分；不能保證所有推論都在時限內完成。非 root 的使用者固定篇數設定不受此上限改寫。

## 2026-11-09：低 GPU 預算不截斷工作樹閱讀

Root 連結以完整已載入新聞集合核對成員，不以 graph.graphData 的 GPU 切片判定存在。閱讀時渲染預算暫用 max(使用者預算, 工作樹成員數)，所有成員優先；退出恢復原預算，不改保存設定、工作輸入或覆蓋分母。單樹仍受既有探索深度／分支／maxNodes 規則約束，這些語意選取規則與 GPU 預算不同。Wiki 從已確認 graph_universe 重建完整圖，逐樹涵蓋日期內目標，不拿當前渲染點作全集。真正未載入／隱藏來源的成員仍需補齊資料，不冒充完整樹。

隔離 Chrome：180 篇全局新聞、GPU 預算 100、選中原本未渲染的 root，其樹 120 成員全部顯示，退出回到 100，完整集合維持 180，無 Wiki 寫入；連同既有入口測試共 15 項檢查通過。test_wiki_forest 共 8 項通過，含未渲染與孤立新聞覆蓋。正式容器尚未部署，以免中斷在途整理。


## 保存與中斷邊界（2026-11-16 核對）

L1 的 `WikiStore.publish` 在單一交易中保存版本、節點、連線、分類及已完成 extraction；增量 update 透過 `known`／extractions 跳過已完成來源 revision。L2 在驗證通過後，以單一交易保存 run、snapshot 引用、SavedLens 更新及 completed 狀態；「保存研究」是另存追蹤規則，不是一次查詢結果第一次落庫。

目前停止是立即取消模型工作，不是等待當前段完成後才停止。已提交成果保留；未提交推論可能需要重跑。Graph coverage 大樹各段可發布觀點，但只有末段成功才標記整樹目標 coverage；中途停止後，匹配的已提交 wiki_segments 會重用；未提交、舊格式無 checkpoint 或輸入變更的分段仍可能重算。L2 未完成的新 run 不對外取代最後完整結果；重新發起時可能重新推論。不得宣稱「中斷後完全零重算」。

使用者期望完成當前段再停、下次從下一段接續。持久分段 checkpoint 已實作；等待當前段完成的安全暫停尚未實作。目前仍即時取消。checkpoint 的 BDD 必須維持：已提交段不再呼叫模型、checkpoint 與發布同交易、末段前不提前記 coverage、停止期間不排下一段、重啟與重試不重複提交，並保留既有 L2 完整結果。

原始碼定位：[store.py](../news_atlas/wiki/store.py) `publish`、[compiler.py](../news_atlas/wiki/compiler.py) `process/_cancel`、[forest.py](../news_atlas/wiki/forest.py) `groups`、[research.py](../news_atlas/wiki/research.py) `query/process`。

## November 23 maintenance controls

Selecting Custom initializes one UTC year ending today. The dates and handles edit the same interval. Presets hide the handles. Every date preset and custom interval shows the articles already extracted into the Wiki and those still unprocessed. Graph root updates also show completed and pending news trees. The preview and Start share the same grouping and extraction checks. A tree remains pending while any assigned interval target is unprocessed. Outside-range context does not increase either total. Previewing creates no job or model call. The most recent preview forest can be reused after its input fingerprint is verified. Review mode separately shows eligible previously processed articles. Markdown downloads request the interface language for headings, viewpoints and history. Source articles and exact citations retain their original wording.

Three five-worker NVDA jobs on November 23 failed with the single-call bridge's busy response. The latest started five model requests within 0.31 seconds at 16:04 Taipei. Four failed at the bridge. Independent trees can run concurrently, while segments in a tree run in order. The November 24 isolation change moved cross-tree revision coordination to publication. The launcher checks the host bridge module revision on start. Parallel dispatch checks the running bridge's advertised capacity before reserving model calls. The previous failed job's worker details remain available in the status panel.
