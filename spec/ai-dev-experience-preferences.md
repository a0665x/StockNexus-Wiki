# AI 開發協作與互動驗證偏好

## P-PROJECT-WORKFLOW-20261207 — 操作訪談定案（active）

Scope: Project 文件圖、Wiki 與 Chat。主機資料夾優先；自動偵測而由使用者開始 AI。逐份完成可用，L1 是 Project 文件分類，固定新聞 L1 僅在 L2 合流。同一 Wiki 側欄新聞／Project 模式，保留問題與來源。共同主題淡線與支持／反證分清、點擊看兩端原文；點整棵樹／分支仍可限定 Agent 對話，淡線不擴散所有權。此偏好覆蓋舊上傳優先、混合 Project L1 與整批完成門檻。[行為及 BDD](references/project-workflow-20261207.md)。

## P-REAL-DOCUMENT-ACCEPTANCE-01 — 使用者實際文件與模型驗收（2026-12-06，active）

Scope: 個人文件上傳、Project Wiki 與 Chat。使用者明確要求使用提供的 PDF、逐一實際操作主要按鈕並生成代表性 Wiki，不能只憑 fixture 或單元測試宣稱可用。需核對模型清單、工具讀到的文件範圍、原文引用、重新開啟與停止狀態；未完成批次、空 Wiki、草稿與真實生成分開報告。按鈕應直接表達目的，離線時提供可執行的設定指令。[本輪證據](../design/project-live-20261205/README.md)。

## P-PERSONAL-DOCUMENT-CREATE-01 — 先選資料夾也能建立（2026-12-05，active）

Scope: 客製文件建立與處理設定。使用者會先選自己的資料夾，不應因未填名稱而只得到無說明的停用按鈕；可以從資料夾自動帶入可修改名稱，明確區分選取、上傳與 LLM 處理。左側 LLM 設定在建立階段即可看見；模型離線不阻擋原件上傳。個人文件不顯示無關的新聞期間／新聞時間篩選，新聞與文件合流由 Wiki 層控制。驗證須從空白名稱開始操作，不能預填必填欄位後就宣稱資料夾流程正常。[行為與驗測](../design/project-create-fix-20261205/README.md)。

## P-WORKBENCH-OPS-LEFT-01 — 處理在左、閱讀與指定對話在右（2026-12-05，active）

Scope: 客製文件／Project Wiki 與 Arena。使用者明確要求 LLM 模型、處理設定與動作放左側；右側只保留點圖譜／星系後的原文與 Chat Agent 範圍。文件圖必須是上傳文件自己的圖譜。Arena 正式名稱為「資訊辯論場」，不顯示看命題／全景／視角切換、角色動畫展示與操作導覽；使用滑鼠直接拖曳及點選。實際操作、鍵盤可及性與 WebGL 備援不能隨提示刪除。[本輪行為與證據](../design/workbench-interactions-20261205/README.md)。

2026-12-10 索引偏好：使用者指定 Graphify-first，程式與 spec 語意各自核對 freshness；下方歷史 CodeGraph 維護要求由 [Graphify 契約](references/project-graph.md) 接替。

## P-PROJECT-UPLOAD-01 — 使用一般原生檔案選擇流程（2026-12-05，已由 12-07 主機資料夾優先修訂）

Scope: 建立 Project 與文件管理。使用者明確修正目前自製的來源目錄介面「很怪」，希望連動熟悉的 file management。預設開目前裝置的原生選檔視窗；支援多檔／資料夾、待上傳清單、重試與已存檔案管理。主機持續同步保留為進階模式，不再當成一般上傳。新聞與客製文件在 Wiki 合流的看法另列 [設計建議與實作範圍](references/unified-wiki-source-plan.md)，不能把建議寫成已實作。

## P-WIKI-INPUTS-01 — 新聞選股預設與文件 L1 授權（2026-12-05，新聞識別仍有效；文件合流以 12-07 契約為準）

Scope: News、LLM Wiki、客製化文件。使用者明確要求：已選新聞股票就自動讀該股 Wiki DB，不再另外挑「已建立的 Wiki」；客製化文件取消綁股票 graph，是否加入 L1 統一在 Wiki 選擇。自動讀取不代表授權開始模型。News 已確認股票優先於舊混合選擇；原始文件、新聞、個股 Wiki 與混合 Wiki 保持獨立。歷史 binding 保留但不自動供新 stock-only L1 使用。[狀態持有者與驗證範圍](references/unified-wiki-source-plan.md)。

## P-METHOD-REUSE-01 — 將可沿用的視覺開發經驗寫成方法（2026-12-01，active）

Scope: 本次 spec 文件整理，以及使用者之後要求重用這兩類功能時。使用者明確要求將 Graph 節點／星塵連線的 Web 呈現，以及 3D 角色／場景資產／frame sprites 的建置與踩坑，整理成可供不同領域使用的概念與開發方法。核心文件使用通用資料與角色概念，原專案的路徑、數字、部署、失敗證據放獨立附錄；方法須涵蓋實作順序、限制與驗收，而非只有美術描述。可執行範例核對語法與邊界，不能宣稱是完整 SDK 或已驗收所有建議。[兩套方法與來源](methods/README.md)。

## P-BDD-JOURNEY-01 — 用普通人的連續操作檢查體驗（2026-12-01，active）

Scope: 研究工作區與 Arena。使用者明確要求增加 BDD，以滑鼠、鍵盤、連續點擊、換頁／換股、拖放、取消及重試驗證；逐步記錄等待時間、當下頁面變動、預期與實際結果。功能通過與等待預算分開報告，失敗留下前後畫面和最後狀態；不要用內部 action／注入角色狀態安排成功，也不能用 force click 跳過遮擋。固定 seed 的探索須能重播。模型 fixture 與正式模型品質／額度分開；實測發現的缺口一併修正，保持 spec／CodeGraph 可定位。[契約與入口](references/arena-user-journeys.md)。

## P-GRAPH-CONT-02 — 圖譜與修改定位要可延續（2026-11-29，active）

Scope: 本專案。使用者明確要求維護 `project-spec-graph-onboarding` 的 graph，讓之後修改能定位。交接前確認既有 CodeGraph 能查到本次變更的代表性模組、相依入口與測試，並在共用 spec 保留可重用查詢、狀態持有者、必要契約與驗測指令。索引若需增量同步，維持既有排除範圍；一般查碼不因缺圖自行建立新索引。不要只留聊天記憶或原始 graph dump。驗證入口為 `codegraph status --strict .`、一個範圍限定查詢、目前 HEAD／工作樹及文件連結檢查。[Arena 定位範例](codegraph/QUERIES.md) · [CodeGraph 維護](codegraph/INDEX.md)。

## P-ARENA-GLASS-05 — 已選毛絨、玻璃星河與可中斷任務 — November 29, 2026 (active)

Scope: Arena. Latest explicit correction rejects the C implementation's primitive appearance, tiled ground, visible connecting lines, dashed vacant places and jank. Keep the selected C reference's fine-furred, expressive, footless gradient family. Glass covers a flowing galaxy; no path or relation lines in the main scene. Four fixed places per side, three reviewers; newly dropped actors reach assigned places automatically. Mid-task pickup/drop preserves actor identity, original home, current task and pending events, then replans/resumes. Partial seating must still support discussion and rebuttal; review has a separate reviewer-admission stage. Measure render/background work/API/cache before attributing latency. [Concrete revised brief, representation limits and BDD](../design/arena-cosmos-v4/replan/BRIEF.md).

This supersedes P-ARENA-COSMOS-04's stone/star-chart floor and permanent-drag-placement interpretation. It also removes the assistant-inferred requirement that every character must be a volumetric procedural mesh: reference-faithful multiview animation slices remain compatible with the user's earlier instruction, but must be described accurately and tested for heading/depth. Existing research data, stock/language alignment, physical blackboard and model/prompt editing remain requirements. A generated concept image or passing BDD is not evidence of implemented visual fidelity.

## P-ARENA-COSMOS-04 — 無腳漸層角色與直接空間互動 — November 29, 2026 (refined/superseded by GLASS-05)

Scope: Arena. Explicit user correction removes all clothing and feet, retains different soft forms/gradients/nonbutton eyes, asks for drift/hop motion storyboards and multiple sample images **before choosing** the next asset direction. Refine furniture and galaxy/graph atmosphere while retaining the broad floor. Characters must act and face task targets independently of camera, support physical dragging and clicking to configure model/prompt. Replace the separate Topic Board card with direct 3D blackboard focus/edit. Address close-range occlusion and meaningful discussion/consensus gestures. Supersedes P-ARENA-PLUSH-02 costume/feet and its front-only action assumptions; refines P-ARENA-WOODLAND-01 rather than discarding its layout. [Samples, observed failure and proposed BDD](../design/arena-cosmos-v4/README.md). The user selected C — Deep Sky Atelier and explicitly authorized implementation. Preserve the selected navy/wood/sage/gold art direction, use real volume to separate camera and task facing, and verify physical pointer targeting independently of native caption controls. Deployment and current verification are recorded separately from the concept images.

Observed implementation lessons: click tests must target the visible mesh as well as the native caption; an empty seat's invisible hit area must not intercept a moved actor. Restore draft placement after clearing the old run and validate against occupied seats; newly bound actors require a safe free position. Escape must cancel a captured drag even after dialog focus moved outside the court. A blocked return path means waiting/replanning, not falsely declaring arrival. Archived empty seats cannot be copied into invented profiles. Review the selected materials and silhouettes separately from BDD: the first C implementation passed behavior tests but received a rebuild verdict for its focal art.

## P-ARENA-WOODLAND-01 — B 系列與開放場景 — November 29, 2026 (layout retained; C replaces materials)

Scope: Arena environment layout. The user explicitly replaced D01 with the B-series wood/vine/sage-cushion reference, asked for lower furniture, an expanding flat plane, seats on both sides, mouse zoom/orbit/pan, a central two–three-step platform with three reviewers, a large side blackboard with large cute Traditional Chinese, and two taller stacks of larger books that open real graphs. Later P-ARENA-COSMOS-04 replaces clothing/feet and asks for more detailed galaxy surroundings and direct blackboard editing. B10 is not a new character selection. This supersedes the circular platform and D01 environment, not News/Wiki styling or research behavior. Verify physical book picking, camera-relative character hit areas, stair height transitions, Chinese text, focus/reset and full workbench data/language. [Implemented baseline and remaining checks](../design/arena-woodland/README.md).

## P-ARENA-PLUSH-02 — Reference-locked clothed sprites — November 29, 2026 (superseded by P-ARENA-COSMOS-04)

Scope: Arena characters. Explicit user corrections accept P01/P02/P03 and all three upright P04 alternatives (pillow/cloud/pear), require expressive eyes **without buttons** and clothing, and select the six-character clothed image as the direct reference. The user rejected the procedural model's large feet and asked to generate movement slices from that image. Preserve tiny tucked feet, fur, gradients, eyes and each outfit; do not substitute a simplified mesh conversion. Use transparent directional animation frames in the current selected 3D environment, clearly distinguishing sprites from volumetric models. Verify the actual displayed atlas, proportions, frame alignment, movement/drag behavior, language and persistence; test success alone is not aesthetic approval. [Chosen reference, actual previews and acceptance](../design/arena-plush-v3/README.md). Supersedes the button-eye interpretation and unselected material exploration below; The B-series environment selection above supersedes D01; real research behavior remains active.

## P-ARENA-PLUSH-01 — Soft plush character direction — November 28, 2026 (superseded by P-ARENA-PLUSH-02)

Scope: this project's Arena characters. The user explicitly rejected the implemented metal D10 robots as insufficiently cute and supplied a plush reference. Develop plump round, oval, curved-triangle and other soft silhouettes, pastel gradients, and opaque / translucent / transparent material options. The cloth is inspiration, not a requirement to copy the reference exactly. The concept interpretation uses one uninterrupted body, tiny limbs and readable button eyes; compare sheets before producing the chosen replacement model. D01 remains the selected environment. Verify distinct silhouettes and materially different transparency visually; passing motion/BDD checks is not aesthetic approval. [Concepts, provenance and next-stage checks](../design/arena-plush-v2/README.md). Supersedes the D10 character direction below, not the research behavior or D01 selection.

## D01 environment and short D10 scholars — November 28, 2026 (historical; environment and D10 superseded)

Scope: Arena visuals. The user selected the D01 environment directly on the supplied D-series sheet and originally authorized a cuter, short-bodied D10 revision with original styling. That robot interpretation is now rejected and replaced by P-ARENA-PLUSH-01 above. Keep the dark research workbench, actual graphs, editable handwriting and stock/language continuity. Preserve concept references, editable Blender sources, runtime GLB and independent rigged motion as distinct artifacts. Functional tests do not establish the user's aesthetic approval. [Historical implementation and remaining checks](../design/arena-d-series/README.md).

## Earlier asset selection request — November 28, 2026 (selection now received)

Scope: this project's Arena. The user rejected the current 3D style and explicitly requested complete per-element assets in several styles, with their own selection before advanced 3D production. Consult the local CLI_Pixelverse approach: distinguish concept sheets, editable models, runtime GLB and rigged motion; allow mixing assets by stable IDs. Do not infer acceptance of the current galaxy furniture from earlier functional tests. Verify the asset-selection/export journey and preserve the actual research graph and whiteboard behavior. [Asset catalog, reference evidence and next-stage contract](../design/arena-assets-v1/README.md).

## Connected Arena journey and galaxy direction — November 28 follow-up (active)

Scope: this project's Arena; confirmed by the user's direct correction. Keep workbench language and selected stock aligned across Arena, News and Wiki, preload actual background data, make source books open useful real content, explain runtime authentication visibly, and show a stock-specific research question. The requested visual direction is a galaxy forum with knowledge-tree furniture and a handwritten editable whiteboard, superseding the literal cutaway courtroom. Verify the full workbench path and real model execution when explicitly authorized; do not treat standalone iframe fixtures as proof of integrated usability. [Behavior, actual failures and remaining limits](DEBATE_ARENA.md#7-galaxy-forum-and-connected-research--november-28-follow-up).

## Arena visual continuity and behavior checks — November 28, 2026 (active)

Scope: this project's Debate Arena. The user's explicit November 28 request preserves the News Graph / LLM Wiki workbench style while adding restrained 3D court modeling, drag feedback, actual evidence graphs and plausible character movement. Use lightweight geometry and event-driven animation; verify data merge idempotence and user-visible interactions through executable BDD, including browser gestures and reduced motion. Record remaining functional and experiential limits, and start the application when requested. [Contract, scenarios and follow-up checks](DEBATE_ARENA.md#6-3d-research-court--november-28-2026).

## Wiki chart controls and reading space, November 20

The user wants a movable, resizable timeline that minimizes to a square graph tool, reversible classification selection and horizontal pan after zoom. Use named icons for familiar controls, center toolbar labels and give comparison text room to breathe. Verify the physical gestures in a real browser. [Accepted behavior and test evidence](references/wiki-timeline-workbench.md)

## Wiki navigation and classifier recovery, November 20

The user requested background loading for the stock being explored, a responsive cached return, incremental updates, less repeated evidence, and failures confined to small classification batches. Record Given/When/Then scenarios, actual results, measurement limits and remaining directions in the English spec. [Accepted behavior and verification](references/wiki-cache-classifier-20261120.md)

## Web UI 與 Chat 歷史（2026-11-20，active）

使用者明確要求進入 Wiki 自動對齊新聞圖譜股票，避免反覆下拉選取；Chat 提供可重開／續聊與可刪除的歷史對話。已確認 unslop 設計方向為深色研究工作台、石墨灰底、少量品牌青綠，將色彩集中於圖譜內容。修改獨立提交於 `llm_wiki_unslop`。行為與保存邊界見 [改版契約](references/unslop-20261120.md)；驗證須涵蓋跨股、重新整理、服務重啟及刪除取消。

## 客戶文件 Graph（2026-11-20，active）

使用者明確要求驗證無原始標題／無時間序的文章也能從 skill 產生 Web UI 可用 JSONL，並確認由 skill 閱讀內容建立跨文章關係。適用於文件知識庫；不把股票新聞的日期、標題或距離規則套入。關係須能回到文章內容，無依據者保留未連線。實作契約見 [DOCUMENT_IMPORT](DOCUMENT_IMPORT.md)，驗證涵蓋轉換、驗證、實際上傳、圖與關係閱讀；模型判斷品質不以 fixture 成功代替。

## Wiki 股票選擇（2026-11-14，active）

使用者明確要求：選取既有 Wiki 後股票識別強制一致；僅新建模式開放從既有新聞 DB 下拉選股，不再自由輸入。年度 L1 後續模型改為 gpt-6.1-sol / medium，取代此批先前 high；重用已發布成果。模型額度故障與新聞資料可用性分開回報，不把排隊或設定保存稱為整理完成。


## 市場研究的確認語義（2026-11-14，active）

本次使用者確認 SPCX 指 SpaceX、patents 指歷史類似事件 patterns、資金流指市場輪動及大型投資人行為，不是個人持倉配置。報告以圖表呈現跨股票與獨立觀點，分 1 個月／3–6 個月／至少 1 年；支持、反證、適用條件與資料時間要可追溯。年度收集與 L1 更新是本次新授權，不受舊 GOOGL 月驗收範圍限制；不復活舊取消工作。計算與完成邊界見 [本輪交接](references/annual-research-batch-20261114.md)。

## 重置與冷啟動的驗證思路（2026-11-09）

- 保留資料是預設，不是覆蓋使用者明確重置要求的永久規則。遇到新的明確範圍，先辨認哪些舊約束已被取代，不沿用過期的資料、日期或任務。
- 把持久資料、備份、服務端工作區、瀏覽器記憶體／偏好及憑證分層盤點；清除一層不代表其他層已乾淨。依授權清除資料、保留不在範圍內的登入資產，避免模糊檔名比對。
- 驗證完整轉換：停止寫入 → 重置 → 冷啟動 → API 空狀態 → 新瀏覽器情境。舊頁可能回存舊狀態，不能只在同一個已開啟畫面判定成功。
- 文件要區分本機現況、其他環境的歷史證據與未執行的驗收。隔離測試成功不等於正式資料／真實模型品質已驗收；不為測試方便自行恢復舊工作或消耗模型用量。

這份文件保存此使用者在 StockNexus-Wiki 專案中確認的協作偏好；不自動授權修改其他專案。明確要求標為 active，工程歸納按風險使用，未確認推論不能升格為通用規則。當下使用者指示優先；產品算法在領域契約、測試與事故證據在 TESTING，不在此複製整段對話。

## 本次延續紀錄（2026-11-07）

下表整合既有相關段落的適用範圍與驗證方式；不是另一套重複規格。狀態 active 表示使用者已明確要求，並不表示每個長期目標都已驗收完成。

| ID／狀態／範圍 | 觸發與可執行偏好（含例外） | 來源／驗證及證據 |
| --- | --- | --- |
| P-CONT-01 · active · 本專案 session 延續 | 每次確認持久修正，把意圖與取代關係合併到對應契約；更新 CURRENT_STATE 有效交接，不只留聊天記錄。日常無新教訓的修改不硬加一筆。 | 2026-11-07 使用者明確要求「學習狀態、理解、延續性觀點修改持續寫進 spec」。驗證：從 PROJECT_MAP 可找到當前意圖、範圍、證據與未完成事項；本地連結檢查。 |
| P-WIKI-01 · active · L1／L2 與方法切換 | 共享通用 L1 持續累積，研究指向性由 L2 承擔；顯示與分組切換重用成果，不暗中發起模型。真正新證據／更正可增量推論。 | 2026-11-07 使用者雙層設計與節省 token 要求；[RESEARCH_LAYERS](RESEARCH_LAYERS.md) 的分組／更新／隔離場景，核對資料與呼叫次數。 |
| P-UX-01 · active · 互動修改 | 主動實際操作相關完整旅程，兩秒內在當前畫面呈現回饋；一次主要動作、可恢復錯誤、較新意圖優先。模型完成不受兩秒期限約束。 | 2026-11-07 使用者要求自行操作 UI、按鈕即時響應；[TESTING](TESTING.md) 跨步驟驗收及慢回覆／雙擊／切回場景。 |
| P-DATA-01 · active · 一般維護預設（明確清庫例外見上） | 先核對資料格式與引用，保留可救資料，再做 BDD；正式以 GOOGL 月範圍驗收。必要時才備份後重建；隔離跨股 fixture 不受正式單股限制。 | 2026-11-07 使用者最新測試範圍取代七股年度驗收；[CURRENT_STATE](CURRENT_STATE.md) 凍結日期，[TESTING](TESTING.md) 資料預檢／保留成果。 |
| P-UI-CLASS-01 · active · 分類與研究介面 | 分類共用一套模型結果；使用者輸入研究問題，不負責寫分類定義。缺標籤明示，不自行猜補。 | 2026-11-07 使用者畫面註解及分類柱狀圖修正；[RESEARCH_LAYERS](RESEARCH_LAYERS.md) 共用工作區，選單／圖表／來源鏈實際操作驗證。 |

`project-spec-onboarding` 已要求讀本檔、任務契約及最新交接，並在明確修正後更新紀錄。這是可檢索的專案知識，不是模型訓練，也不能保證未讀取專案文件的聊天自動延續。下次需先比對 Git／工作樹及實際 runtime；舊測試結果不可冒充當次通過。

## 架構介紹視覺偏好（2026-11-07，active）

使用者確認本專案三層架構圖的白底、柔和配色、圓角流程框、簡潔 AI 插畫、新聞簇／觀點子圖及清楚箭頭，適合 README 介紹；公開圖提供繁體中文與英文。此偏好只適用架構介紹圖，不要求把現有深色操作 UI 改成插畫風。後續明確修正：介紹圖僅保留流程、功能與必要概念，不把生成提示、限制清單、正確性免責或忙碌警語放進圖面；工程邊界保留於 spec，操作阻擋原因只在相關操作當下呈現。驗證：兩語言檔案隨 repo 保存、README 可開啟，三層與程式 L1／L2 命名一致，未完成能力不畫成已驗收。契約見 RESEARCH_LAYERS 的三層視覺模型。

## 先對齊概念，再選實作

- 使用者使用「全部、關聯、範圍、進度、目前」時，先辨識真正的集合與時間語義。畫面看得到的子集、已載入的全集、持久資料及任務輸入可能不同；不要用最容易拿到的資料取代真正要求的範圍。
- 用一個具體操作例子檢查理解：改了哪個條件、會重新取哪些資料、哪些資料只是背景、何時算完成。澄清後同步修正資料流與文字，不能只換標籤。
- 有相依性的選項按決策順序排列。上層方法決定下層參數是否適用時，停用不適用參數並說明原因；不要保留一個看似可調、實際被忽略的控制。
- 對同一概念提供一個主要控制入口；需要第二個入口時說清作用層級，避免兩組相近條件互相覆蓋。

## Wiki 操作響應（2026-11-07，使用者明確回饋）

範圍：Wiki 進頁、查狀態與啟動整理。相同意圖只保留一個主要動作；使用既有快取與成果，不因查看頁面先進行昂貴計畫或模型工作。點擊當下需有階段狀態；空閒不得假轉圈。驗證包含寫入佔鎖時讀取、慢請求不疊加、雙擊不重複提交、503 後重進及保存篩選還原，不能以單張正常截圖驗收。實作契約見 [WIKI_RUNTIME](WIKI_RUNTIME.md)。

## 資料優先與維護測試範圍（2026-11-07，使用者明確回饋）

Wiki 修改先核對現有資料與相容格式，必要時在備份後救援／重建，再以準備好的資料驗收 BDD。允許刪除是必要時的選項，不是預設清庫；不能把欄位缺漏、模型額度或舊資料語義誤判為腐損。正式維護測試使用 GOOGL 最近一個月，明記實際 UTC 日期、新聞數、可重用／待處理數，分類補足也遵守同範圍。隔離回歸可使用其他股票 fixture 驗證跨股隔離，但不得啟動其他股票正式模型工作。契約與實際證據見 [WIKI_RUNTIME](WIKI_RUNTIME.md)／[TESTING](TESTING.md)。

## 把狀態當成明確的契約

先列出「誰擁有這個狀態、在哪裡保存、何時失效、哪些動作可改」。至少區分使用者草稿、已套用設定、執行中的工作版本、已保存結果與純顯示狀態。

- 不同工作區切換應保留各自的資料、選取、鏡頭及尚未套用的設定。隱藏不是重建；讀取後端設定不應無條件蓋掉較新的本地意圖。
- 保存承諾必須說清生命週期：當頁、同一設定檔的新視窗、全新瀏覽器設定檔、換裝置、服務重啟並不等價。跨視窗同步要實際開第二個視窗／分頁；跨設定檔恢復則另開乾淨設定檔驗證。不要拿其中一種結果代替另一種承諾。
- 非同步回應須核對目前資料、選取、版本與任務識別；舊回覆不能復活已取消的工作、污染新的選取或把失敗顯示成成功。
- 執行中修改設定時，先驗證新設定，再明確結束舊工作並從已完成邊界接續。閒置套用不應偷偷啟動有成本的處理；查看與討論也不等於同意重算。

## 目前看起來正常，不代表所有入口都正常

使用者明確要求：不能以「現在這個 app 畫面沒有問題」否定重連、多開網址或不同操作順序才出現的問題。修正時必須追到狀態的共同來源與所有寫入入口，並把驗證依據留下來。

- 對跨元件偏好建立一個權威狀態來源，明定哪些工作區應共享、哪些任務狀態應獨立。讓每個入口走同一套更新通知；不要只在某顆按鈕的事件裡修畫面。
- 保留可重新呈現的原始狀態與參數，依「呈現當下」的偏好產生介面。非同步回應不能拿發出請求時的舊語系／舊選取覆蓋新意圖；已完成或停止的狀態也不能被晚到的確認倒退。
- 元件若自行管理顯示，就要完整負責初次掛載、狀態更新與偏好切換。不能一部分靠全局掃描、一部分靠局部程式，又假設隱藏頁面會被自動修正。
- 翻譯介面模板和保留來源內容是兩個責任。先處理模板，再放入資料；不能為了清掉畫面中的外語而改寫使用者輸入、模型原文、引用或領域識別。
- 按改動挑選「入口 × 狀態 × 時序」矩陣：首次掛載、隱藏後顯示、切換來回、週期刷新、在途回應、失敗／重連、重新載入、另一個實際視窗。涉及持久化時再區分同來源共用儲存與獨立設定檔。不是每次把全部組合窮舉，而是不能漏掉已知會寫入同一狀態的路徑。
- 等待真正的非同步完成或下一次刷新後再斷言。測試要能控制回應先後，證明晚回覆不會把剛修好的介面改回去；只在點擊後立即截圖不足以驗收。
- 除了驗證新結果，也核對相鄰的不變條件：語言／版面調整不應改任務設定、資料範圍、選取、鏡頭或原始內容，更不能意外啟動有成本的工作。
- 測試紀錄寫清「真實瀏覽器與路由、隔離回應、正式服務、未覆蓋環境」的界線。單一視窗成功不能推論多視窗成功；模擬重連成功也不等於所有網路中斷都已驗證。

## 尊重手勢所表達的意圖

- 點擊、按住、拖曳、拖出後返回原位、滾輪、懸停、雙擊及鍵盤修飾鍵要分開判斷。不能只比較放開與按下的位置來推斷有沒有拖曳。
- 使用者在轉動或移動視角時，通常希望保留已選內容。不要在拖曳結束、滑過別處或回覆刷新時自行解除選取、重置鏡頭或重新排版。
- 聚焦時優先保留周邊脈絡，以明暗和層級表達關係；資料篩選與視覺聚焦要分開。不為了方便實作增加使用者必須先按的返回／置中按鈕。
- 控制項手勢不能被父層拖曳吞掉；拖曳也不能誤成點擊。針對 pointer capture、移出範圍、取消、失焦與按鍵未放開建立收尾邏輯。

## 版面可操作，比固定尺寸更重要

- 使用實際可用尺寸排版；工具列高度、語言、內容、字型及縮放都可能改變。不要以固定偏移掩蓋重疊。
- 隱藏或初次載入時尺寸可能為零。先提供有界幾何，再在顯示與 resize 後更新；不能把零寬度帶入除法、半徑或比例而產生滿版色塊。
- 浮動／分割工具應容許調整大小，縮小時保留可用標題及內容捲動。最近操作的工具優先，碰撞避讓不能撤銷使用者剛做的展開。
- 改版面只改版面，不應改資料、運算範圍、選取或鏡頭。必須連動的圖表則核對同一座標／日期定義，不以「看起來接近」代替一致。
- 動畫與圖示要符合產品的視覺語言、尺寸及真實工作狀態。偏好克制、清楚的專業呈現；載入中、閒置、失敗與停止不可播放相同的假忙碌效果。

## 計算與進度要可解釋

- 先定義單位、輸入集合、基準、時間窗口、去重規則與缺資料處理，再展示百分比或圖表。顯示上限不等於資料上限；背景脈絡不應重複計入目標完成數。
- 一個邏輯工作被切成多個請求時，只有該工作所需部分都成功，才算完成。取消、失敗及重試要保留已確認成果並防止重複計數。
- 缺失、尚未成熟、未知與零值要分開。排名分數、相關性、可信度、因果及觀察結果不能互相冒充。
- 視覺較稀疏不代表資料錯誤；先查證據與篩選，不為了讓畫面更密、進度更漂亮而補造關係或結果。

## 驗證整段使用路徑

修正前先把使用者的具體操作轉成可重現的失敗。修正後既驗證該症狀，也檢查最接近的相依狀態，而不是所有功能無差別重跑。

| 修改類型 | 應觀察的結果 |
| --- | --- |
| 手勢或邊界 | 真實瀏覽器按下→移動→放開；反向、移出、取消、失焦；不要只呼叫事件處理函式 |
| 隱藏／展開或尺寸 | 初次載入、零尺寸、展開、縮窄、移位、停靠、重開；文字與按鈕仍可操作 |
| 狀態保存 | 切頁前後、刷新、第二個實際視窗／分頁、全新設定檔、服務重啟；依保存契約分開驗證 |
| 跨元件顯示偏好 | 首次掛載、隱藏頁面、週期刷新、晚回應、重連；各元件與權威狀態一致，資料及原文不變 |
| 非同步工作 | 執行中改設定、取消後晚回覆、快速切換、失敗保留、完成數與去重 |
| 計算與圖表 | 已知輸入的數值、缺資料、邊界日期、圖表實際幾何與不同畫面的同一基準 |
| 外部資料更新 | 服務持續開著，實際寫入隔離資料後觀察清單／版本刷新；原選取不被搶走 |
| 新資源或部署 | 透過實際 HTTP 路由載入；核對服務中的資產與程式版本，而非只讀本地檔案 |

測試本身也可能錯。滑鼠按鍵、瀏覽器焦點、事件順序、等待條件及點擊位置都要符合真實操作；點到暗色物件不能當成點到空白。把測試修正的原因記錄清楚，不為了變綠而放寬產品行為。

## 可驗證的交付與持續學習

- 已授權、可逆且必要的工作應持續做到完整可驗收，不反覆要求使用者批准同一步驟。若真的需要補充資訊，先完成不依賴答案的部分。
- 正式資料不作測試寫入區；使用隔離資料、假回覆及獨立瀏覽器。模型／服務用量和真實寫入必須符合已授權範圍，不能為驗收自行消耗。
- 更新服務前保留恢復依據；更新後核對健康、資產、資料與原本工作狀態。原本停止就保持停止；需要接續時沿用已確認範圍，不能重新從頭處理。
- 回報清楚區分「原始碼完成、測試通過、已部署、正式頁面驗證」；交付實際結果及重要限制，不用計畫代替完成，也不用測試通過暗示所有環境都已驗證。
- 每次有概念糾正、連動漏測或重複事故，提煉成：觸發情境 → 應保留的不變條件 → 真正原因 → 能防止重犯的檢查。專案事故放專案紀錄，通用且有依據的偏好才更新本文件。
- 保持目前契約與歷史決策分層。新要求取代舊行為時，更新入口與現行規格，標明舊規格已被取代；不要讓下次初始化讀到兩個相反答案。
- 流程按改動風險選用。不要因為曾漏測某種狀態，就對所有小修改新增沒有判別力的測試、批准步驟或長篇清單。

## 2026-11-07 明確偏好：批次工作以實際前進驗收

適用本專案多股票背景整理。依據：使用者要求七個標的採 Graph root／high，進度停滯時主動排查。以待辦減少、發布版本及成功記帳驗證，不以動畫存在當作成功；輪替等待和失敗須分清。相關契約：[Wiki runtime](WIKI_RUNTIME.md)，驗證：`tests/test_wiki_fairness.py` 與實際 jobs/coverage。模型用量限已授權標的與日期範圍，失敗需看原因，不無限自動付費重試。

## 2026-11-07 明確偏好：累積共享觀點與直覺研究流程

適用 Wiki／資料合併／研究 UI。分組選單不是新資料格式：共享 L1 的身分、證據與完成度必須跨方法累積；使用者問題只改 L2。BDD 同時覆蓋正常旅程、錯誤／時間／權限邊界與操作習慣（Enter、切股票、在途離開、保留前版）。按鈕以直接動作命名，重複技術提示折疊，不能靠多次確認掩蓋不清楚的概念。驗證合併須實際開庫讀圖與來源，不能只數列。詳見 [RESEARCH_LAYERS](RESEARCH_LAYERS.md)。

## 2026-11-07 明確偏好：分類與研究沿用同一圖譜

分類定義是模型與系統的責任，不要求一般使用者填 taxonomy／布林欄位。沿用已選股票、節點、攝影機與側欄對話，透過同一分類找 L1 群再形成 L2；跨層不另建孤立 3D 視窗。真實模型忙碌與可閱讀狀態分開，不能以假串流顯示未驗證結論。BDD 應包含指標停留提示、調整邊界、跨層選取與來源鏈。


分類元件的連動驗收（2026-11-07 使用者補充）：同一畫面的選單、圖表、顏色與列表須使用相同權威分類和計數單位，不能只換選單而遺留舊圖表。原生下拉不要額外疊加一套 focus 清單，輪詢不得打斷選擇；測試比較開啟前後幾何及真實點擊結果。缺標籤須如實顯示，不推斷為噪聲或已證實錯誤；新增詞彙優先保留可相容的既有成果，避免不必要模型重算。


兩秒內操作回饋（2026-11-07 明確要求）：Wiki／L2 按鈕需用真實瀏覽器滑鼠操作量測，點擊後 2 秒內可見忙碌狀態或結果。慢網路、連點、失敗重試、狀態輪詢與快切股票都納入；回饋時延與完成時延分開報告。不能僅以程式呼叫 handler 或測試環境成功推斷正式頁面；導航不被背景讀取鎖住，會寫入的按鈕才應避免重複送出。

完整交互路徑（2026-11-07 明確要求）：交付前自行操作新聞／L1／L2／設定／Chat 的相關完整流程，檢查按鈕相依性、空／忙碌／錯誤／完成及切頁後狀態。不能只量測點擊或只看正常截圖；提示必須出現在使用者當下看得到的區域，晚到結果不能覆蓋更新的操作意圖。測試輸入與等待必須符合目前契約，正式寫入與模型呼叫使用隔離資料或明確限定範圍。


## 2026-11-08 明確偏好：公開介紹與流程圖

更新架構圖時以原始中英文手繪研究圖為底稿，保留角色、襯線標題、巢狀淡色面板，以及分支與回饋箭頭。新流程可在原圖下方延伸。[雙語底稿與重製方法](../docs/media/README.md#update-the-figures)

預設英文入口為 `README.md`，繁體中文版為 `README.zh-TW.md`。兩份在右上角互連，繁體中文在右，各自嵌入對應語言圖。介紹以問題及使用步驟條列：降低新聞噪音、AI 比對支持／反對論點、共享 L1 維護、使用者新增 L2 研究、News／Wiki Agent 對話。移除影片入口與過度風險宣告，技術細節仍在 spec。刪除圖上的旁註時不能留下無來源箭頭；以明確的輸入、輸出與處理名稱補齊流程。 精簡 README 時，架構圖之前須保留「解決什麼問題？」的五項條列，讓第一次來訪的讀者先理解整理新聞雜訊的目的。

等待回饋要跨區一致：側欄顯示分析中時，中央圖譜也應呈現同一 L2 工作進度；不能只靠轉圈動畫，也不能顯示引導重複建立的空狀態。已有成果載入失敗時重讀，不重做模型推論。

## 背景工作停止的檢查（2026-11-09）

不要把「跑一跑停止」一律視為完成或直接加上無限重試。先對照工作狀態、實際耗時、分段大小、取消訊號與各層逾時；思考深度不是批次工作量的代理。用虛擬時間跨過舊截止點重現，再驗證真正截止、取消、晚回覆與資源釋放。隔離重現不需要反覆消耗正式模型；部署與真實模型續跑是否完成須分開交代。

## 進度必須連回可檢視的工作集合（2026-11-09）

使用者需要從抽象進度直接定位正在處理的資料集合。閱讀入口必須區分工作當時快照與目前設定；無法精確重播的部分明示，不拿新圖冒充舊輸入。查看不應改動工作設定、重新搜尋或觸發付費工作。設定差異不是資料失效的充分理由，優先按內容身分重用成果；對脈絡重複與未完成批次的限制要誠實說明。

顯示預算只能影響呈現，不可當成資料存在與否、計算全集或完成分母。驗證跨畫面定位時，要刻意選取 GPU 切片外的資料，並測試目標集合大於顯示預算的情況；暫時顯示擴充應能退出恢復，不暗改使用者偏好。

## 區分計算進度與成果可見性（2026-11-10）

轉圈或空畫面不足以解釋狀態。先分清未生成、未驗證、已發布、載入失敗、被篩選隱藏與歷史快照；空圖應提供對應說明及只讀恢復入口，不暗改日期或觸發重算。測試包含首次讀取失敗後恢復、整理中發布、停止後成果、保存篩選造成空圖。拖曳驗收須確認邊界本身跟隨指標移動，而非只有數值或內容高度改變。

### 論證視覺化要表達既有語意（2026-11-10）

把「分組」「引用」「支持／反駁某個命題」分開驗證，不因圖上需要連線就推斷資料沒有保存的關係。缺論據應留空，共用論據保留多重角色但不複製身分。以形狀、文字標題與色標共同提供線索，提示須說明實際配色規則；選取只突出對應分支，保留背景與相機操作。驗證缺分支、共用來源、不同圖層／篩選、語言切換與重新讀取，且閱讀視覺化不能偷偷觸發模型成本。

### 實體圖例與證據鏈驗收（2026-11-10）

圖例應使用與當前可見物件相同的視覺形狀和色彩，只列當下綁定，避免用冗長文字替代視覺線索。語系驗證涵蓋資料驅動選單、新視窗和重連，不只靜態標題。涉及助理回答時，以 BDD 跨過資料庫、API、工具傳輸及最終呈現；加入過時／未知／未來日期、缺資料、共享來源去重和切換中的晚回應。區分可重跑的 deterministic 契約測試與真實模型語意抽查，不以固定答案冒充模型理解。串流測試分清進度訊息與最後答案；驗證器出錯優先重播既有輸出，避免為修測試再次花推論成本。

### 語系驗收必須覆蓋完整操作生命週期

2026-11-10 再次修正：只驗證入口、靜態標籤或當下空畫面，不能代表整個功能完成翻譯。要實際展開側欄與折疊區，檢查忙碌原因、延遲提示、排隊／執行進度、錯誤、重連、恢復、保存清單與歷史版本；在非同步回應前後切換語言，並驗證新視窗與跨分頁。控制狀態應以獨立狀態值判斷，不能比較已翻譯的畫面文字。對使用者輸入、模型論述、新聞引用應保留原文，與介面標籤明確分開，不能為了通過「無中文」測試而改寫證據。先讓缺漏情境測試失敗，再驗證修正與發布資產；不可用單張截圖宣告完整。

## API 情境取用（2026-11-14，active）
使用者要求 Chat 能依股票／時間直接取得新聞、關聯、行情、既有 L1 與 L2，不受 3D 載入子集限制；API 可組合、按情境分類，並提供獨立 skill。唯讀回答重用 DB 與模型成果，不以提問暗示重新抓取或付費整理。驗收包含空資料、日期、跨股、owner、來源引用及工具入口；契約見 [API](API.md)。


## NVDA model and research scope (2026-11-20, active)

The user explicitly selected 6.2 Sol for the refreshed NVDA annual L1 and requested two L2 viewpoints: panic selling, and future drawdown magnitude/duration. This supersedes the earlier 6.1 model choice for this NVDA run only. Preserve published revisions and reuse completed evidence; do not restart unrelated stocks. New L1 calls use medium reasoning, L2 high. Verify real progress through committed versions and coverage; distinguish queued research from saved results. The run-specific scope and source gaps are in [the execution handoff](references/nvda-research-20261120.md).


## Tree-based parallel progress (2026-11-20, active)

The user requested 1/3/5/10 worker choices and explicitly selected **three GPT-6.1 Sol workers for the current NVDA L1 run**, superseding its earlier 6.2 Sol L1 choice. L2 research remains as previously requested. Use completed trees as the primary root-job unit, preserve article coverage as supporting detail, and provide expandable per-worker bars plus exact tree navigation. Do not label concurrency as guaranteed acceleration or a current tree ordinal as completed work. Validate actual overlapping calls, transactional publication, cancellation, segment resumption, and browser disclosure/navigation. Contracts: [Wiki runtime](WIKI_RUNTIME.md).

## 2026-11-29 — Arena 真實頁面與完整拖放驗收

- 使用者指出上一輪僅規劃、8765 未更新。後續同類工作必須核對使用者提供的完整 URL、實際 served bytes 和 image/commit；不得拿概念圖或未部署工作樹宣稱修復。
- 左右廣域 drop、實體角色提回預備區、草稿／封存邊界、原任務與晚到事件恢復皆須有行為測試。測試不能把永久重設 home 當成暫時搬移的成功。
- 地磚、路徑／關聯裝飾線、虛線空位均明確移除；圖上仍有這些元素也不構成重新加入的授權。選定角色外貌優先；方向切片必須如實標示，不能稱為立體 GLB。
