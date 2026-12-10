# 2026-12-10 — 全局關聯與可用的時間證據鏈（8765 已部署）

- News 關聯以目前已載入／選定的來源與日期全集運算，與 GPU 顯示預算分離；最多 160 筆先行結果、來源分批完成、互動停止後套圖、舊請求隔離。不是跨所有股票 DB 的搜尋。
- L1 提案新增雙語支持理由與具體待查證項目；引用逐字核對、報導觀察、條件推論、修訂／反證及失效依賴分開顯示。L2 按分支保留可用資料，新的證據包排除前提已變動的解讀；Arena 保留條件及失效條件。舊不足標記不自動升級，沒有自動外部查證。
- Project 移除文件只改目前可見範圍與資格，保留歷史節點／關聯；歸屬事件按可知時間回放。現行數量、分類、模型上下文與重試均排除退休資料；舊版缺少歷史歸屬時明示未知。
- 驗證：140 項 Python、40 項 Chat 模型介面／Arena Node 測試、7 個 Node／DOM 檔通過；真實 Chromium fixture 以 5,637 篇、GPU 800 完成 35 個檢查點。使用者另外明確同意兩則 GOOGL 既有摘要的一次 gpt-6.1-sol 隔離驗證：2 項觀點、4 段逐字引用、雙語與具體缺口均通過；結果只存暫存區，並非財務事實的獨立查核或全庫品質驗證。
- 8765 healthy image `5a0d4a8dedff`；四份正式前端資產與工作目錄相符，主機模型橋接已載入新提示。唯讀 GOOGL 節點 API 確認 `insufficient` 保留而 `debate_use=source_only`、引用和時間欄位可用。部署前後 15 份新聞／Wiki DB、212 個表的 schema＋內容指紋相同，無活動模型工作；沒有批次重寫既有 Wiki。
- [契約、BDD、限制及程式入口](references/global-relations-evidence-20261210.md)。本次尚未提交或推送 Git；原本圖片刪除與 worktrees 改動未處理。

# News 來源標籤、搜尋工作標的與 Arena 語言 — December 10, 2026（8765 已部署）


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

- 新聞來源標籤獨立保留，與系統分類分組顯示；snapshot／workspace／跨電腦合併保留 metadata，ArticleRevision、Wiki L1、Project L2 固定來源不變。[契約、BDD 與來源覆蓋限制](references/news-source-tags.md)。
- 修正 NVDA 舊圖顯示時新搜尋工作仍寫 NVDA，以及 Arena 既有系統預設命題不跟隨英文切換。[原因與回歸案例](references/task-identity-board-language-20261210.md)。
- 188 項 Python 測試、11 個 Node／DOM 測試檔通過。隔離瀏覽器確認標籤／討論範圍及白板中英切換；本次內建瀏覽器無 WebGL，未宣稱 GPU 畫面驗收完成。真實 RSS 一次 58 篇均未帶 category；缺標籤會明示。
- Runtime commit `902d10b`，healthy image `e6f9a879ae1d`；7 個正式資產／Schema 一致。部署前後沒有活動模型工作。573／574 DB 的 schema 與所有表內容指紋完全相同，8 份原 PDF 相同；唯一變動是 Project 管理 DB 的 state row。其既有 2 秒資料夾監測持續寫入 `scanned_at`；另外連續取樣確認只改此欄位，來源／檔案／job／成果指標穩定，所有已發布語意／Wiki 成果 DB 指紋一致。原始全庫比對因此不是全綠，不能宣稱所有 DB 位元完全不變。

# News 點擊高亮模式確認 — December 10, 2026

- 使用者回報點擊無星系高亮；唯讀工作區顯示「分群渲染」且分類空白，依既有規則點擊只開原文。切回「單一指定」的實際 app callback 測試通過，涵蓋來源分組開／關、連線節點光暈及 Agent 同一討論範圍；使用者已確認 Chrome 切回單一指定後恢復高亮。
- 沒有更改產品模式規則或重新部署，沒有寫入 DB。[狀態、驗證與操作位置](references/news-source-grouping-20261209.md#後續點擊未亮起星系樹2026-12-10)。

# News 來源分組與座標身分修正 — December 9, 2026（8765 已部署，Chrome 已確認）

- 已重現：切換來源分組時，快照中未顯示節點的舊座標紀錄會覆蓋新節點 ID，造成連線找不到端點並中止繪圖。座標快取及套用現在只接受 XYZ；重設視角會重啟動畫並保留選取。
- 7 個 Node／DOM 檔與 3 項啟動測試通過，來源分組及重設視角的新回歸案例皆先紅後綠。Healthy image `355d35fca4fc`，兩份正式資產相符；14 DB／8 PDF 指紋未變，沒有模型工作。使用者 Chrome 實測確認反覆切換後節點仍在且可旋轉。[原因、BDD 與驗證界線](references/news-source-grouping-20261209.md)。

# 圖形穩定性診斷與 Project 開啟保護 — December 9, 2026（8765 已部署）

- 確認內建瀏覽器在空圖也回報 WebGL Disabled；底層原因仍未確認，不能宣稱 GPU 已恢復。另修正 Project renderer 拋錯會中斷整個開啟流程的缺陷，資料、引用及 Agent 選取與 3D 成敗分開。
- 空／隱藏頁面不建立 renderer，故障後不隨輪詢重試，明確重試清理舊資源；雙語提示與 context loss／restore 保留資料。10 個 Node／DOM 測試檔通過。[原因、界線與 BDD](references/graph-stability-20261209.md)。
- 正式頁面已載入 8 文件、1,772 節點與 3,621 關聯；文件樹選取的 331 節點於重試失敗後仍保留於 Agent 範圍。Healthy image `5ae39e234699`、4 份資產相符；14 DB／8 PDF 指紋未變，沒有啟動模型。此結果只驗證繪圖失敗時資料可用，不代表 3D 已修好。
- 使用者後續回報的 Chrome 症狀已由來源分組／座標 ID 覆蓋問題重現，見上方；這與內建瀏覽器的 WebGL Disabled 是不同問題，不得混為一談。

# News 3D 故障保留原工作區 — December 9, 2026（8765 已部署）

- 修正 WebGL 失敗／context lost／重試失敗時自動切換時間軸的舊行為。3D 頁保留資料、選取與錯誤／重試，timeline 圖表及控制項保持隱藏。
- 舊快照以 3D 開啟，Agent 不再暴露隱藏時間軸控制。真實瀏覽器若無 WebGL，仍明示失敗，不能宣稱 3D 已恢復。[原因、BDD 與驗證](references/news-3d-recovery.md)。
- 使用者實際頁面還原 8,986 筆新聞並點擊重試後，timeline 圖表及控制項均隱藏、3D 保持選取；該內建瀏覽器仍無法建立 WebGL，未宣稱已恢復圖面。4 個前端測試檔及 40 項後端測試通過。
- Healthy image `25869bcceedc`；3 份正式前端資產相符，背景工作為空。部署及瀏覽器驗證前後 14 份新聞／Wiki DB 與 8 份原 PDF 指紋相同。

# Arena 素材清理與 README 精簡 — December 9, 2026（8765 已部署）

- 移除 31 個未使用的歷史衍生模型／動作輸出（約 30.1 MiB）與其公開路由。保留目前場景、六款角色、角色預覽下載，以及所有原始概念圖與設計來源；297 份保護檔逐檔不變。[分類與驗證](references/arena-asset-cleanup.md)。
- 中英 README 改用原始架構示意圖，點圖才進對應語言的互動資料流；移除操作導覽介紹、截圖及參數表。完整教學仍在 `/guide/`。
- 標誌只裁去上下留白，2172 × 724 → 2172 × 252；保留區域逐像素相同。46 項 Python 及 Arena 場景／角色／原始選樣瀏覽器驗證通過；既有完整頁首測試的過期假設與 320px 溢出已另記錄，未宣稱該套件通過。
- 單一 healthy image `107a6a7566da`；37 個實際路由內容與 checkout 相同，31 個淘汰路由回 404。部署前後 14 份 DB／8 份原 PDF 指紋不變，沒有新增模型工作。

# README 操作導覽 — December 9, 2026（8765 已部署）

- 中英文 README 已更新為目前 Project 文件圖 → 獨立文件 L1 → 問題與固定新聞 L1 版本的 L2 流程。新增 `/guide/`（繁中）與 `/guide/en.html`（English）：各 17 步驟及實際語系截圖、全頁位置框、參數放大、可點選資料流與離線入口。
- 使用真實 UI 與暫存教學資料截圖；沒有使用私人文件或呼叫付費模型。完成 41 項 Python 測試、中英合計 22 組瀏覽器檢查，以及 Archify 原生驗證與人工視覺檢查。[契約與重現](references/operation-guide.md)。
- 教學頁不呼叫業務 API；部署前後 14 份新聞／Wiki DB 與 8 份原 PDF 指紋相同。GitHub README 提供靜態預覽及教學連結，沒有自動開通 Pages。

# 自適應背景確認 — December 9, 2026（8765 已部署）

- 例行 Wiki 狀態與目錄確認不再冒充執行工作。操作活躍時 15 秒；閒置 1／5 分鐘後降為 60／180 秒；隱藏無工作暫停、返回補查。有工作時 Wiki／Project 約 2 秒，全局約 6 秒；慢回應／錯誤退避，請求不重疊。[B01–B07 契約](references/adaptive-background-checks.md)。
- 已通過 14 個 Node／DOM 檔、123 項核心 Python、39 項啟動／合併測試、7 個 Wiki 就緒與 13 個 Project 瀏覽器檢查點，以及 L2／Agent HTTP／MCP 流程。全為隔離測試模型，未新啟動正式 AI。
- 部署後 7 項 Project 入口操作與實際 Wiki 安靜查詢驗證通過。Healthy image `e88d78b40793`，11 份前端資產一致；Project 成果與狀態、來源新聞／Wiki 與 8 份 PDF 保留。13 份 DB 完整指紋相同，另 1 份 NVDA 可重建圖快取於命中時更新，細節見 [驗證記錄](../design/adaptive-background-checks-20261209/README.md)。
- 此輪 Git 提交一併收錄先前已完成的 Project 流程、工作池、圖探索、進度總覽及單一下拉入口；`worktrees/` 不納入。

# 單一專案下拉入口 — December 8, 2026（8765 已部署）

- 文件頁與 Project Wiki 移除開啟／建立 radio，改一個原生下拉：第一項「＋新增專案」，其餘直接開啟已有專案。新增只展開表單，明確按建立才寫入；已保存的專案選取照常恢復。
- 草稿保留，模式／語系／清單重讀不覆蓋；舊專案與慢模型清單回覆不會將新選取切回舊內容。[U01–U03 規格](references/project-workflow-20261207.md)。
- 7 Node／DOM 檔、13 Project 與 11 上傳瀏覽器流程通過；正式服務另通過 7 項唯讀操作，涵蓋 754px 與桌面、鍵盤、Wiki 切換、草稿和 reload。沒有新模型呼叫。
- Healthy image `18bee4e764b6`，8 前端檔相符；部署前沒有背景工作，Project 發布及工作狀態保留；14 DB／8 PDF 指紋未變。[驗證與資料比對](../design/project-picker-20261208/README.md)。未 commit／push。

# 文件知識樹總覽與統一字級 — December 7, 2026（8765 已部署）

- 探索／光暈選單與 News 同為 12px、400 字重、18px 行高。文件以原圖顏色組合成等寬總覽 bar；斜線＝當前內容已有圖、點狀＝未完工、純色＝未啟動的新檔。500ms hover、鍵盤與點選可查看完整檔名／階段／進度。
- 逐檔明細預設收起，展開保留原件、調色、11px 文字、進度與實際工作樹動畫。同名修改以發布 hash 判斷，避免誤標完成；可用舊圖與當次重建進度分開。[V01–V04 契約](references/project-workflow-20261207.md)。
- 31 Python、6 Node／DOM 檔、13 隔離瀏覽器檢查點及部署後 8 項 UI 操作通過，實測 hover 501ms。先等既有 8 文件工作完成全部 1,714 組關聯核對後才部署；沒有額外啟動模型或取消工作。
- Healthy image `d73fe146a3cc`，8 前端／4 後端檔案相符；14 個既有 DB、8 原 PDF 未變，Project 發布與工作資料保留。[驗證與邊界](../design/project-document-summary-20261207/README.md)。未 commit／push。

# Project 共用工作池與多層探索 — December 7, 2026（8765 已部署）

- Worker 改成文件讀取／段落分析／關聯批次共用的工作池，預設 5、可設 1–10；單一 PDF 可填多個槽，不再以文件數限制。亂序進度、快取續作與取消晚回都有回歸，沒有額外巢狀關聯池。
- 段落預設 2 層、每點 6 分支、最多 150 節點的已驗證語意探索，範圍一起加入 Agent；左側可調類型／跨文件／層數與光暈。0 層為單點；文件根／章節與整份文件按鈕仍保留結構所有權。每 Project 偏好獨立，新聞顯示設定不變。
- 手動群落距離已移除，按平均跨檔連線自動布局；側欄改「文件知識樹」。分析與實際關聯核對時有生長動畫，等待／完成不冒充運算，仍尊重減少動態偏好。
- 114 Python、23 Chat／語意 tests、11 Node／DOM 檔、13 隔離 Chromium 檢查點通過。正式 986 節點圖另通過 15 項實際操作：文件樹 51 節點；實際點段落可探索至 2 層、8 節點、4 文件並加入 Agent。沒有新模型推論，未宣稱實測模型加速倍數。
- 單一 healthy image `719b86f38ae0`，8 前端／3 後端檔案與 checkout 一致。14 個既有 DB／7 PDF 未變，Project 發布／L1／工作狀態保留；更新前後沒有背景工作。[結果與邊界](../design/project-queue-exploration-20261207/README.md)。未 commit／push。

# Project 選樹互動與 PDF 進度 — December 7, 2026（前輪）

- 共用 News 指標吸附／拖曳／光暈；選定樹發光、其餘變暗，hover 不改 Chat。維持根／章節／段落分層，另有「選取整份文件樹」。修正展開節點清單後畫布尺寸未更新造成的命中偏移。
- PDF 改為階段、進度條及處理中的生長樹圖示，移除內部批次分數；「文件樹已可用」與跨文件關聯整合分開，尊重減少動態偏好。[最新 BDD 契約 P14–P17](references/project-workflow-20261207.md)。
- 8 個 Node／DOM 檔、12 個隔離 Chromium 檢查點通過；正式 986 節點圖另通過 11 項實際操作，包含可見光暈及 51 節點文件樹的 Agent 範圍。本輪沒有新模型推論。
- 單一 healthy image `1f9d232e30a52`，6 份 served 資產與 checkout 一致。14 個既有 DB、7 份原 PDF 指紋不變，Project 發布與工作狀態保留。[本輪驗證與部署](../design/project-focus-20261207/README.md)。
- 使用者的 Project Wiki 工作在部署前已因模型連線逾時失敗；確認 tasks 空後才部署，未取消或重跑。既有成果保留；這輪不宣稱修復模型逾時。未 commit／push。

# Project 流程與跨 PDF 關聯 — December 7, 2026（前輪真實模型驗收）

已實作 [22 條 BDD 契約](references/project-workflow-20261207.md)：逐份可用、Project 文件 L1、固定新聞 L1 合流 L2、歷史保存、同一 Wiki 模式、分類維護、淡線與 tree／分支 Chat。實作與隔離驗測見 [本輪驗證](references/project-workflow-validation-20261207.md)；正式服務實測見 [真實 PDF 驗收](../design/project-live-20261207/README.md)。

- 已部署至 `http://127.0.0.1:8765`，保留原有 data 掛載；單一 healthy image `3062157a3339`，7 個 served assets 與 checkout 一致，主機模型橋接版本一致；驗收結束背景工作為空。
- 授權資料夾 7 PDF／373 頁，以真實 `gpt-6.1-sol` 完成：986 節點、1,354 條語意關聯，其中 1,013 條跨 PDF 關聯讓 7 份文件形成一個連通群。2,708 段引文逐字吻合，畫面引用頁碼與原始位置一致；6,334 原始片段完整且恰好覆蓋一次。
- 真實滑鼠點線／點 tree 與新 Agent 對話通過；所選文件 51 個節點均在實際工具輸出核對，範圍外為 0；3 段回答引用與 PDF 頁碼正確，實際開啟原件成功。已完成內容在建構中亦可使用。
- 14 個既有 DB 的 schema、逐表內容指紋及 7 份原 PDF 雜湊全部一致；已備份原有 DB。Project Wiki、新聞來源設定與續作前 450 個節點均保留。本輪未啟動真實 L1／L2，也未更動新聞 DB。
- 實測修正引用頁碼、Agent 站內連結、模型別名超長與續作工作槽。108 Python、23 Node、8 DOM、10 Chromium，以及既有 Chat 錯誤／研究 Chat 流程通過。候選核對有上限，2 條無法核對引用的候選被略過；不宣稱窮舉或外部事實查核。
- 完整私有證據與截圖在 `/tmp/stocknexus-live-20261207/`，只將[無原文摘要](../design/project-live-20261207/verification-summary.json)納入工作目錄。尚未 commit／push。下方為歷史部署紀錄。

# Git 與跨電腦交接 — December 6, 2026（歷史）

- 交付分支 `llm_debate_arena`，整合 `6617ad8` 後的新聞→Wiki、文件上傳與左側操作、資訊辯論場、Codex 連線、語意引用、L1/L2 與取消修正。精確版本以 `git log -1 --oneline`／遠端分支為準。
- 新電腦依 [完整交接](references/handoff-20261206.md) 取得程式、安裝依賴並登入 Codex；入口仍為 `./run.sh up`。Git 不包含既有 PDF／DB、登入資料或真實文件截圖／回答，驗證數字以[可攜摘要](../design/project-live-20261205/verification-summary.json) 保存。
- 本次補交接與測試路徑參數，不重新執行正式模型或部署。下方各輪的測試與映像是前一輪歷史實測，不等同新電腦狀態；「未 commit／push」也是各輪當時的紀錄。待辦依 TODO；逐檔 L1、統一 renderer、日期推斷與較窄問句召回仍需後續工作。
- 本次交付檢查：新增文件連結、JS／Python 腳本語法、未授權／未指定資料集時的退出保護及 `git diff --check` 通過；沒有啟動瀏覽器、上傳文件或付費模型。依使用者要求，本輪全部測試截圖保留本機，不納入 Git；文字驗收紀錄保留，真實文件證據只包含說明與無原文摘要。

# 真實 PDF、Codex 與 Project Wiki — December 6, 2026

- 已安裝 lockfile 的 host Codex SDK/CLI/MCP 並啟動橋接，沿用既有登入；模型清單恢復 5 個選項。`run.sh up` 在安裝後會自動啟動。新增缺 Node／缺依賴的區分與 UI 指令提示，不以模型離線阻擋上傳。
- 使用授權的 7 份 PDF（373 頁）實測上傳、檔案管理、文件圖和指定文件 Chat；原件未改。代表性 SEC 文件完成真實 L1（2 個引用觀點）與 L2（3 條研究陳述），可重開引用與條件、停止研究；隔離驗收資料與正式資料分開。
- 實測修正：逐字關聯引用失敗先修正一次，再略過仍無法驗證的可選關聯並顯示數量；個人文件 L1 不強套財務相關性；空 L1 必須明確重試且不能開 L2；L2 顯示條件／缺口；文件圖有界群聚與可點選根節點。跨文件批次使用選定 workers 與共享模型名額。
- 正式 `files` 的 7 份文件已提取成 896 節點、1001 組候選核對完成並發布，748 條語意關聯引用全部逐字對上，略過 3 條無法核對的候選。單一 healthy image `753824df46b7`、7 個 served assets 與 checkout 相同、5 個模型且 tasks 為空；部署詳見證據內 `verification-summary.json`，不得把 draft 或測試副本中斷算成完整結果。[真實文件、模型與驗收範圍](../design/project-live-20261205/README.md)。無 commit、push 或原件刪改。

# 資料夾優先建立與個人文件設定 — December 5, 2026（第四輪，本機已部署）

- 根因：選資料夾後名稱仍空白，按鈕僅停用而沒有說明；建立階段又隱藏 LLM 區塊。現在空白名稱自動帶入資料夾／檔名且可修改，按鈕旁顯示缺少資料或可上傳狀態。選取只暫存，按下建立並上傳才送出。
- 左側 LLM 模型、重讀與處理設定在建立時即可見，預選同時處理文件數保留到上傳完成。模型離線不擋上傳。個人文件設定移除新聞顯示期間與新聞時間連線選項；拖放整個資料夾會讀取所有批次與子目錄，保留相對路徑。
- 6 個 upload DOM scenarios、既有 Project／selection suites（合計 3 個 Node 檔案）、11 個 upload Chromium checkpoints、9 個 Project/Wiki 回歸 checkpoints 通過；spec links、JS syntax 與 diff whitespace 通過。[證據與畫面](../design/project-create-fix-20261205/README.md) · [重播指令](TESTING.md)。原生 picker 由 CDP 接收檔案，未目視 OS 對話框；未使用正式文件或執行正式模型。
- 確認 tasks 空後執行 `./run.sh up --non-interactive --tailscale off`，唯一 running / healthy container，保留既有 data 掛載。image `528d44314aa4a9e80f00b875ad0c9a68ecdba21850848b40d2791ae08c14b223`；15 個 served assets 與 checkout 相同，tasks 仍空，`bridge_ready=false`。[只讀部署核對](../design/project-create-fix-20261205/deployment.json)。檔案建立／上傳可用；真正 LLM 處理仍需模型橋接。本輪未做 DB 遷移、commit 或 push。

# Project 操作分工與資訊辯論場 — December 5, 2026（第三輪，本機已部署）

- 文件／Project Wiki 的模型、處理設定入口、開始／停止、進度及研究輸入移到左側；右側專注原文、引用／關聯與 Chat。文件／章節按結構展開對話範圍，段落選自身，連線選兩端；不混入其他 Project 或文件 graph 的歷史新聞節點。圖面內點空白才清除選取，右側點 Chat 不誤清除。
- 修正 Project Chat 分頁因共用動畫位移至面板外而空白；瀏覽器已斷言輸入框實際位於右側面板。所選內容立即顯示，即使模型橋接不可用也可查核範圍。
- 正式 UI 改名「資訊辯論場 / Information Debate Arena」。移除可見相機切換、動畫展示／暫停入口與操作提示；保留滑鼠旋轉／平移／縮放、角色／黑板／書堆直接操作、鍵盤及 WebGL 備援。系統減少動態設定仍受尊重。
- Node 8 個檔案、Project 9 個 HTTP／SQLite／Chromium checkpoints、Arena workbench（含實際滑鼠相機／書堆）、revision、atelier 通過。修正測試的舊模型文字和未等待瀏覽器渲染／響應式尺寸穩定的斷言。[證據與畫面](../design/workbench-interactions-20261205/README.md) · [重播指令](TESTING.md)。
- 本機部署前 tasks 空，`./run.sh up --non-interactive --tailscale off` 成功；唯一 running / healthy container，image `3793fb1eff0202196db4927ae3dc5c20bc27c879a8deb22219a402e0e8272468`，沿用既有 data 掛載。15 個 served assets 與 checkout 完全相同，更新後 tasks 為空，`bridge_ready=false`。[部署核對](../design/workbench-interactions-20261205/deployment.json)。未做正式模型推論、DB 遷移、commit 或 push。
- 本輪落實操作與對話範圍；事件日期推斷、逐檔 L1 排除與統一 renderer 仍是 [Wiki 合流計畫](references/unified-wiki-source-plan.md) 的後續工作，沒有宣稱整條新管線已完成。

# 原生 Project 上傳 — December 5, 2026（第二輪，本機已部署）

- 建立專案預設為目前裝置上傳：原生多檔／資料夾 picker、拖放、檔名／大小／錯誤清單與明確「建立並上傳」。伺服器資料夾持續同步移到進階；沿用既有 upload API 和版本化原件，不新增模型階段。
- 已建立的 upload Project 可新增、更新同名檔、只重試未成功項與移除專案成員；舊原件／引用保留。選檔與上傳固定 Project 身分，跨模式／換專案不改目的地。未完成的 browser File 仍只保留於當前分頁，刷新後須重選。
- 模型橋接不可用時仍能恢復與管理文件；處理按鈕顯示缺少模型的原因。420px 改直向排列，檔案管理不再被壓成極小捲動區。
- 15 個後端 tests、4 個新 DOM scenarios、既有 Project DOM suite、7 個上傳 browser checkpoints 與 8 個既有 host-folder／L1／L2 checkpoints 通過。原生 picker 事件由 Chromium/CDP 攔截並交付測試檔案，沒有聲稱目視 OS 桌面對話框。[證據與畫面](../design/project-uploads-20261205/README.md) · [可重播指令](TESTING.md)。
- `/api/tasks` 空後執行 `./run.sh up --non-interactive --tailscale off`；單一 healthy container、既有 data 掛載保留。5 個 served assets 完全等於 checkout；更新後 tasks 為空，`bridge_ready=false`。檔案管理已可使用，真正的 LLM 整理仍需模型橋接。[部署核對](../design/project-uploads-20261205/deployment.json)。本輪沒有正式上傳測試檔案、推論、DB 遷移、commit 或 push。
- 新聞／文件共用證據單位、Wiki 分開控制新聞日期與無日期背景的部分是[設計建議](references/unified-wiki-source-plan.md)，未宣稱統一 renderer、逐檔排除或完整時間政策已全部實作。

# Wiki 選股與文件 L1 授權 — December 5, 2026（本機已部署）

- 進 Wiki 依 News graph 已確認的股票讀既有 Wiki DB；移除「已建立的 Wiki」選單。無 Wiki 時保留選股並顯示空狀態，換頁／選來源不啟動模型。舊文件／混合選擇不能覆蓋 News 預設；背景回應不重建未變的原生來源選項。
- 客製化文件不再綁股票／加入新聞建圖。文件集合與 Project 在 Wiki 選取是否加入 L1；Project L1 提交時固定所選新聞與完成的文件圖，改來源／版本後禁止以過期 L1 開新 L2。舊綁定資料保留但不再授權 stock-only 新整理；新 bind API 回 410、帶 instrument 匯入回 400。
- 已依 `$project-spec-graph-onboarding` 追蹤狀態持有者與即時原始碼；本機缺少可用圖索引，使用範圍限定搜尋且未自動建圖。[架構、契約與剩餘範圍](references/unified-wiki-source-plan.md)。Project renderer 合併、逐檔排除與同頁上傳仍待完成，不宣稱整份統一介面已驗收。
- 58 個後端 tests、9 組 DOM、cache／identity／Project／collection／research 瀏覽器回歸通過；正式模型未呼叫。[測試入口](TESTING.md) · [報告與畫面](../design/wiki-inputs-20261205/README.md)。
- 確認 `/api/tasks` 空後，執行 `./run.sh up --non-interactive --tailscale off`，一個 healthy container，沿用現有 data 掛載。9 個 served frontend hashes 與 checkout 相同，服務的 API 規格已標示 binding retired；更新後 tasks 仍空。[只讀部署核對](../design/wiki-inputs-20261205/deployment.json)。本輪沒有資料遷移、刪庫、正式推論、commit 或 push。
- 此本機 runtime 的模型橋接 `bridge_ready=false`；啟動工具提示尚缺 Chat SDK 依賴（本機 Node v22.19.0 已存在）。本輪驗證的是已部署程式與隔離模型 fixture，不宣稱正式 L1 可用；實際推論需另完成 `./run.sh chat setup`／`./run.sh chat start` 與模型登入。這是目前本機狀態，下方歷史部署的其他主機資料數量不代表本機。

# Wiki workers 設定 — December 5, 2026（已部署，正式模型未啟動）

- 修正 Continue 使用舊 appliedSettings：現在按下時提交可見草稿，成功才保存基準。活動工作明確 Apply 後用新數量重排剩餘樹，已完成來源保留。舊 clicked-root API 若選多 worker，明確要求完整 coverage，不靜默走單線。
- 正式只讀驗證另找到 12,101 篇 NVDA 完整圖被舊 10,000 上限拒絕；現分離背景圖 50,000 與日期內整理 10,000 上限，新增大圖／小工作測試。
- 正式啟動同時發現大型快照目錄排序完整 view JSON 耗盡容器暫存；改為只讀 sources metadata 與時間索引，45 個 storage／snapshot／merge 測試通過。
- VIX 選項已移除；新 UI 請求固定 false，歷史資料保留。共享 store、並行命題去重及引用別樹已驗證；**收尾的完整語意同步尚未實作**。詳見 [修復契約](references/bugfix-20261204-wiki-worker-settings.md)。
- 150 個 Python cases、3 個 Node 檔、既有 workers／readiness／cache 瀏覽器檢查及 6 個新增實際操作 checkpoints 通過。10 個模型替身在同一 barrier 同時執行，先前完成的樹不重跑；正式模型速度與語意品質另計。
- 確認全局沒有 active task 後執行 `./run.sh up --non-interactive --tailscale off`。單一 healthy container；5 個 served frontend hashes 等於 checkout。44 個 primary DB 已備份，部署前後所有既有資料表邏輯摘要相同（新 cache clock 除外）。[驗測、畫面與部署紀錄](../design/wiki-worker-settings-20261204/README.md)。
- 正式大型新參考範圍的 read-only range-counts 曾超過 90 秒，負載下控制項再讀亦逾時；此端到端性能尚未驗收，已列 [TODO](TODO.md)。壓測後確認無推論工作，重啟同一映像清除只讀壓測請求。
- 本次也部署下方先前尚未部署的讀取優化與 Project/PDF 修復；下方段落保留當時歷史狀態。NVDA 正式 full graph GET 約 3,748 ms／17.3 MB，緊接的 unchanged GET 約 23 ms／204 bytes；不是整頁操作延遲，首次頁面啟動仍需另行調校。

# Wiki read latency — December 4, 2026 (tested locally; not deployed)

- Current controls no longer wait for the complete graph; fresh job/config and model readiness remain required. The existing top header now lists Wiki reads and elapsed seconds. Job polling continues during graph loading; late graph replies cannot restore obsolete job state.
- SQLite transaction-local graph revisions avoid full reconstruction on unrelated job progress, including safe in-place correction/import invalidation. Reverse membership lookup reduces cold enrichment work. Same NVDA snapshot: 2,640.85 → 2.10 ms for a job-only changed revisit, 2,873.56 → 2,144.36 ms cold assembly, identical content hashes and unchanged payload.
- 115 Python cases, Node cache suite, 10 cache/navigation checkpoints and 7 physical-click checkpoints pass. [Evidence and limitations](../design/wiki-read-latency-20261204/README.md) · [root cause / contract](references/bugfix-20261204-wiki-read-latency.md). Source DBs were read-only; fixture models only.
- Production NVDA Wiki is running and research queued; this batch did not restart, cancel or spend on production inference. Served JS still differs from checkout. Deploy after preserving/finishing that work, and measure the actual page separately; neither this batch nor the prior Project/PDF corrections below is claimed live.

# Wiki freshness and PDF recovery — December 4, 2026 (local fixes; not deployed)

- Continued Dot's [handoff](references/unified-wiki-source-plan.md): Project new L2 now requires the current complete document-graph generation to match L1. The check and enqueue share a lock; preview and direct HTTP writes both reject stale L1 or active source updates. Existing results remain readable. UI states distinguish missing document graph, missing L1 and stale L1; relation settings compare values rather than object-key order.
- Legacy PDF preview retains successful files when another file fails. Retry/replacement addresses only that file; importing successful records keeps failed files in a resumable browser draft. Empty drafts cannot start AI or import. Partial extraction never automatically submits AI.
- Validation and measured browser waits are recorded in [the correction report](../design/unified-wiki-fixes-20261204/README.md). This does **not** complete the unified Wiki interface: source selection, per-file exclusions, upload integration and compatibility routing remain in [TODO](TODO.md). No production model calls, DB migration or deployment were performed for this correction batch.

# Project shared workbench — December 4, 2026 (deployed; native workbench and storage checks passed)

- The user confirmed document-only Projects, host-computer folders, and separate document-graph / L1 / L2 starts. The 13 UI corrections now use the native shared three-column workbench: open/create radio, host folder picker, existing DB choices, per-file status/colors, live 3D trees, reader/Chat and one global language control. [Current contract](references/project-workbench-revision.md).
- Semantic work is resumable per file, bounded by shared model capacity. Grouped text stays original; cross-passage/file/news edges require exact quotations on both ends. Undated documents never receive fabricated publication dates. Partial graphs do not replace complete publication or silently start Wiki.
- New host Projects select folders through the private host bridge; legacy Projects retain their existing paths. Duplicate folder creation and unavailable DB selections are rejected without rewriting another Project. Missing copied originals can be repaired from an available source.
- Deployed with `./run.sh up --non-interactive --tailscale off`: one healthy container and updated host bridge. Eight served frontend assets match source; live Chromium confirms native layout, correct Project picker restoration, global language, host folder browser, seven pending files and no runtime errors. All 14 protected DB logical fingerprints and all seven original/mirror file hashes match the fresh pre-deployment baseline.
- The prior failed real job and seven PDFs are preserved. No real model inference is part of this verification. [Current test and deployment evidence](../design/project-workbench-20261204/README.md). The observations below describe earlier releases, including the superseded nested interface.

# Project research pools — December 4, 2026 (deployed; isolated and live verification passed)

- User authorized development after approving the Project design. Stable research pools now own file manifests, source membership, document graphs, L1 and L2. Background folder scanning only copies and counts changes; explicit Update is required for AI. [Contract and 24 BDD requirements](references/project-research-pools.md).
- Multi-source news references do not mutate stock Wiki stores. Updates freeze inputs, compile privately and publish a complete state; failures, cancellation, restarts and late replies retain the previous complete state. Whole-project L2 includes undated evidence; time-window mode separates optional background. Prior L2 results remain readable and are conservatively marked stale after L1 changes.
- The main custom-document launcher opens Projects; the Wiki launcher preserves the selected Project. Legacy collections remain available from Advanced. Same-origin HTTP boundaries, allowed folder roots, immutable original citations, creation retries and UI selection races are tested.
- Fresh checks: 122 relevant backend tests (103 core + 19 API/schema/context) across the documented suites, 7 DOM groups, five Project browser checkpoints and five legacy browser checkpoints. Only external models are fixtures. [Evidence](../design/project-research-20261204/README.md). Real-model semantic quality and non-Chromium compatibility are not established by those checks.
- Storage uses a per-Project publication pointer and private complete Wiki snapshots under `artifacts/states`; no user-facing version picker. Polling runs every 2 seconds with a 2-second file-stability interval. Internal snapshots currently have no automatic garbage collection. L2 stale detection is conservative across the whole Project corpus. Existing stock/collection DBs are not migrated.
- Deployed using the authorized launcher with the existing data mount and a read-only mount of `/home/nvidia/Downloads/stock_update_deck`. Created that Project and verified 7 identical copies / 33,401,269 bytes, 7 pending, no published graph and no submitted model work. All 14 protected pre-existing DB logical fingerprints are unchanged. Live Chromium confirms the pending list, model selector and no JS errors or write requests. [Deployment and source hashes](../design/project-research-20261204/deployment.json) · [live check](../design/project-research-20261204/live-browser.json).

# Document scope and time — December 4, 2026 (deployed; isolated browser verified)

- Documents and stock News remain separate; a selected stock plus collection produces an independent mixed Wiki. AI company tags no longer establish stock bindings, and incoming stock links no longer prefill a binding. Existing saved bindings are retained. The UI explains independent/mixed scope, unknown dates and source revisions. [Contract and BDD](references/document-scope-and-time.md).
- Fixed failed mixed selection falling back to stock maintenance, internal research IDs accepted as stock bindings, autosave scanning a partially initialized Wiki, and stale document-mode highlighting. Undated L1 evidence remains readable with all dates; time-windowed L2 explicitly reports unknown-date exclusions instead of treating import time as publication time.
- Fresh verification: **81 document/Wiki/research backend tests + 8 workspace tests**, **9 DOM scenarios**, **4 semantic adapter fixtures**, syntax checks and local spec links pass. The real HTTP/SQLite/Chromium journey passes all **5** recorded checkpoints with deterministic external models. [Evidence and screenshots](../design/document-scope-20261204/README.md) · [commands](TESTING.md#document-scope-and-time-bdd--december-4-2026).
- User-requested `./run.sh up` subsequently built and deployed the working-tree source on `llm_debate_arena`, based on `9b95571`. One container is healthy, Chat is running, all 7 checked frontend and 4 backend files match the checkout, and 8 HTTP checks pass. Image `sha256:b29ad3ddda34e5dc3d18d0e86834579af39a08d80866b7c9505f7015cfc5a34c`; existing data mount retained. [Deployment evidence](../design/document-scope-20261204/deployment.json). No new model job was manually submitted. Earlier December 3 environment limits are historical. Real model semantics, other browsers and arbitrary untested actions remain outside this verification.

# Independent document workbench — December 3, 2026 (source changes)

The working tree adds a persistent “3D custom documents” mode, larger shared mode controls, a bilingual global background-task readout, durable default-AI PDF preparation and explicit document-only / mixed Wiki input identities. Source DBs remain independent; existing stock Wikis are preserved. [Behavior and owners](DOCUMENT_IMPORT.md#independent-document-workbench-and-mixed-wikis--december-3-2026).

130 backend tests pass, plus the new DOM event scenarios and semantic adapter fixtures. Live deployment, visual layout and full browser acceptance remain pending. The browser still showed the old release; rebuilding with `./run.sh up --non-interactive` failed at Snap’s capability check. The new isolated browser journey cannot bind a socket in this execution environment. [Reproducible verification](TESTING.md#independent-document-workbench--december-3-2026).

# PDF document import — December 3, 2026 (source changes)

Direct PDF preparation, bookmark/paragraph trees, editable semantic drafts, original-page links, model grouping through the Chat bridge, per-passage stock tags, manifest replacement and historical citations are implemented in the working tree. The document graph offers chapter expansion, passage filtering and reviewed cross-document topic links. [Contract and owners](DOCUMENT_IMPORT.md#pdf-preparation-and-semantic-editing--december-3-2026)

The actual SALP PDF was validated and replayed in isolated storage. 52 backend tests and the semantic adapter fixture tests passed. Live inference, browser acceptance and deployment remain unverified because local sockets and Docker are restricted in this execution environment. [Checks and limitations](TESTING.md#pdf-document-workflow--december-3-2026)

# Reusable visual development methods — December 1, 2026 (documentation)

- Added two domain-neutral guides under [methods](methods/README.md): [3D Graph / stardust links](methods/graph-3d/README.md) and [3D scenes / assets / directional characters](methods/scene-characters/README.md). They cover implementation order, ownership, asset production, failure diagnosis, real-action BDD and timing evidence.
- [Source appendix](methods/source-notes.md) maps current source/tests and historical failures separately. It explicitly distinguishes same-frame Canvas glow from GPU bloom, directional slices/procedural poses from full meshes/export sheets, and proposed improvements from implemented behavior.
- Included two dependency-free educational ESM examples and 10 executable boundary checks; validation commands and limits are in [TESTING](TESTING.md). Updated entry links, scoped preference and CodeGraph queries. This delivery changes documentation/examples only; no application, asset, data, inference or deployment change. The deployed baseline and remaining UX gaps below still apply.

# Arena measured user journeys — December 1, 2026 (deployed and verified)

- Added nine real-browser Given/When/Then journeys covering **69 steps**, all passing in four normally completed batches. Records include action/outcome waits, last-input latency, page changes, screenshots, HTTP and expected/actual values. **11 steps retain timing warnings**; functional PASS does not mean the experience met every budget.
- Reproduced and fixed three gaps: rapid stock round trips could leave background News on an intermediate stock; expanded camera controls blocked the seat picker; queued archive visits repeatedly overtook an interrupted task after pointer drop. [Contract and root causes](references/arena-user-journeys.md) · [durable evidence and remaining work](../design/arena-user-journeys-20261201/README.md).
- Real HTTP, SQLite, Arena execution/persistence and SSE run in the fixture; only the external model adapter is deterministic. Normal pointer/keyboard/form actions drive the UI. No queue injection, forced clicks, new production discussion or model quota. A further **24 production TSLA read-only steps pass**, with **3 timing warnings** preserved; no prohibited actions or workspace preference writes.
- Additional checks: **34 Node runner tests / 11 Python tests** pass. Recorder acceptance includes delayed feedback, child attributes, disappearing state, deliberate failure and incomplete cleanup; unknown journey selection fails explicitly. [Commands and evidence](TESTING.md).
- Remaining measured gaps: cold startup around **19–26 seconds** on this host's SwiftShader; central drop-to-home around **17 seconds** total; active-task pickup around **24 seconds**, including roughly **20 seconds after release** waiting on the existing reader. Main-thread long tasks overlap network observation; this does not establish a DB bottleneck or hardware performance. [CodeGraph ownership/query entries](codegraph/QUERIES.md) and the existing local index are updated.
- Production's first Wiki switch took **3.1 seconds** and the first Wiki/Arena exploration round trip in a fresh context **10.3 seconds**. These are additional initialization/actionability warnings, not a claim that every warm switch is slow. See [actual live timings](../design/arena-user-journeys-20261201/live-summary.json).
- `./run.sh up --non-interactive` deployed implementation **`46aa99a`** in healthy image **`sha256:6310224761e147bdf48a3a8a71738ae6ef83f99ef65a2f02f6a7d973a8d75dbd`**. All three modified frontend files match served bytes. Five existing hearing hashes remain identical before/after deployment and live acceptance, including two waiting for later review; all 18 Wiki stores have no active work. Rollback image: `news-atlas:before-bdd-46aa99a`. [Deployment proof](../design/arena-user-journeys-20261201/deployment.json). Subsequent delivery commits update evidence/spec only.

# Arena viewport and hearing controls — November 29, 2026 (previous deployed baseline)

- Fixed News/Wiki giant-node regressions caused by hidden fitting and engine-stop firing before mesh/world-matrix synchronization. Both views reheat before resuming, fit only visible current data, and recover legacy cameras once through viewport v3; subsequent custom cameras remain intact. Actual TSLA News and Wiki each render 800 nodes with correctly framed bounds.
- Connected-component landings return displaced actors to their task/home. Furniture and navigation share wider spacing; the default camera is closer. Planner configuration remains reachable through stable screen controls and **角色席位** at all eight tested orbit angles.
- **我的代理人** opens model/prompt editing directly. Native Arena model selects expose the full live catalog: **10 Codex / 6 Ollama**, with Ollama names exactly matching the host via the Docker-accessible bridge. Wiki's deliberate model restriction remains separate. Saved templates do not rewrite existing or archived seats.
- Native progress displays actual stage/round/completed items; four expandable round summaries show public opinions/citations and recorded verdicts, with no invented intermediate winner. **法庭事件** is an on-demand nonmodal window with drag, resize, minimize/reopen and position reset. All new controls are bilingual.
- Verification: **50 Node / 37 Python** cases, the final 6 workspace cases after v3, dense and small actual-renderer camera regressions, full scene, seven workbench and three control-window groups pass. All three production suites pass separately on the exact TSLA page: actual graph bounds, full controls/model editing/reload, and physical pro/con/judge pickup → reserve → readmission. No page errors or inference requests. Bounded Standards/Spec findings are resolved.
- Deployed implementation **`dcf7b81`** with `./run.sh up --non-interactive`; healthy image **`sha256:1317f06e8f143ec63793ebf2c540fd6e2a2cccc9c1b5b19c501eb6a4407ddf1c`**. **42** served frontend files and **2** backend files match checkout bytes. TSLA 15-turn and NVDA 13-turn archive hashes remain unchanged. Rollback image retained as `news-atlas:before-controls-3a13ed2`. No new import or paid inference.
- [Contract and root causes](references/arena-viewport-controls.md) · [CodeGraph owners and test pointers](codegraph/QUERIES.md) · [Evidence, captures and exact deployment proof](../design/arena-cosmos-v4/controls/README.md). The existing CodeGraph index is synchronized. Subsequent delivery commits contain documentation/evidence. Source delivery targets [`a0665x/StockNexus-Wiki`, branch `llm_debate_arena`](https://github.com/a0665x/StockNexus-Wiki/tree/llm_debate_arena); the running implementation remains `dcf7b81`.
- For changes to seats on the archived TSLA URL, choose **沿用本庭配置**; direct library-agent edits update reserve templates. Natural furniture occlusion and directional character slices remain; these changes do not claim solid character meshes or hardware FPS certification. The actual screenshot also shows mid-word wrapping for long English blackboard topics, a remaining typography follow-up outside these five corrections.

# Arena interaction recovery — November 29, 2026 (deployed and verified)

- Four reported regressions now have reproducible fixes: hide native seats until the first 3D frame, allow lifted previews across furniture with a navigable landing, recover idle/paused canvas sharpness, and account for camera elevation when orienting directional actor slices. [Causes and contract](references/arena-interaction-recovery.md) · [Evidence](../design/arena-cosmos-v4/interaction/README.md).
- A bounded review caught an additional drop/resume defect: a clear fractional landing could round inside a navigation obstacle. `safePlacement` and `route` now share grid snapping, and left/right empty/full-seat return tests pass. Both bounded reviews have no remaining findings.
- Fresh checks: 45 Node tests, 42 Python tests, nine full browser groups; targeted pointer, idle recovery and actual WebGL top-view/orientation probes pass. The full-workbench delayed-load/reentry/fallback and paused-sharpness checks pass, as do both production browser suites at the exact TSLA URL. These are not hardware FPS or full memory-leak measurements.
- Production acceptance: real stock graphs and two worker layouts, three News/Arena switches retaining all eleven actors with zero fallback rows, pause restoring scale=1, physical pro/con/judge pickup → reserve → readmission retaining model/prompt, archive cloning and exact deep-link reload. Zero browser errors or inference requests. [Actual scene](../design/arena-cosmos-v4/interaction/runtime-scene.png) · [Actual overhead view](../design/arena-cosmos-v4/interaction/runtime-overhead.png).
- Characters remain the selected eight-direction slices, with camera-elevation correction; no solid body model or top-facing artwork was added. Existing tasks, homes, queues, selected assets and source data remain intact.
- [CodeGraph entry points](codegraph/QUERIES.md) now map reentry, drag/landing, sharpness recovery and actor pitch to their state owners and tests. Current index status is fresh; `.codegraph/` remains a local artifact.
- `./run.sh up --non-interactive` deployed implementation `f3fe87e` in healthy image `sha256:3bd03f0d16f0158cbb78459d2aab5d3e1921ae563b36805384dcbdbfa319b4e5`. All **36** served files match checkout bytes; [deployment record](../design/arena-cosmos-v4/interaction/deployment.json). Previous image retained as `news-atlas:before-interaction-f3fe87e`. Preflight found 18 Wiki stores, no active jobs/maintenance or Arena run, and unchanged TSLA/NVDA archive hashes. No import or model call.

# Arena latency tuning — November 29, 2026 (deployed and verified)

- Graph-assisted continuation: [Arena queries / state owners / tests](codegraph/QUERIES.md) now routes timing, drag/drop, layout/cache and stream changes. The CodeGraph MCP and CLI resolved the new modules and representative tests during this documentation handoff; recheck live freshness plus HEAD/worktree on the next task. User's maintenance preference is recorded as P-GRAPH-CONT-02. This handoff changes documentation only; the implementation image below remains the runtime baseline.
- Approved latency changes are implemented: fixed-step movement with interpolation, worker graph layout and version-scoped cache, responsive fallback, adaptive canvas resolution, persisted event stream and incremental bilingual DOM updates. The selected glass/galaxy/plush scene and research data remain intact. [Evidence and limits](../design/arena-cosmos-v4/latency/README.md).
- Fresh acceptance: 43 Node tests, 43 Python tests, nine full Chromium groups and three targeted latency groups pass. A real-browser fallback starvation failure was reproduced and fixed; the final worker/fallback run serviced 95/92 timer pulses while laying out 160 nodes. Same ten-second travel is now 16 world units at 10/30/60 FPS. These are not hardware FPS or INP claims.
- Two bounded read-only reviews have no remaining findings after fixes. The production camera test now explicitly pauses before asserting no redraws; intentional low-rate galaxy animation must not be mistaken for a rendering leak.
- `./run.sh up --non-interactive` completed from implementation commit `1dd5b23` on `llm_debate_arena`. One healthy container runs image `sha256:dfbaf8f8b20cc0aa9d6a685ec8c2f7608395f6a87703cfb9c4df37b78bf1ebf0`; the host bridge restarted. All **36** checked files match checkout bytes. TSLA 15-turn and NVDA 13-turn archive hashes remain identical; the real completed-hearing stream returns the exact snapshot and closes. [Deployment evidence](../design/arena-cosmos-v4/latency/deployment.json).
- Both production suites pass at the user's [exact TSLA URL](http://127.0.0.1:8765/arena?instrument=NASDAQ%3ATSLA&run=1c3a141b-6a97-41bf-8e15-e464388cd85c): real worker graphs/background stock data, language, camera/board/pause, provider help, eleven actors, archive clone/reload and physical pro/con/judge pickup → reserve → readmission. No page errors or model requests. [Actual deployed scene](../design/arena-cosmos-v4/latency/runtime-scene.png) · [Workbench](../design/arena-cosmos-v4/latency/runtime-workbench.png).
- Preflight found no active jobs/maintenance across 18 Wiki DBs or active Arena run. No new import or inference. Previous image retained as `news-atlas:before-latency-1dd5b23`; later acceptance/docs commits do not change the image's implementation source. Adaptive resolution trades scene sharpness under sustained load; hardware FPS, production INP and DB-only/provider latency remain unmeasured.

# Glass galaxy implementation — November 29, 2026 (previous deployed baseline)

- Runtime fixes are implemented: seamless glass over a flowing galaxy texture; no tiled ground or main-scene lines; six selected-look footless plush forms with eight views; 1,344 downloadable action frames. Furniture stays volumetric; characters are explicitly directional slices. [Assets and interaction](../design/arena-cosmos-v4/README.md).
- Left/right broad drop, reserve return retaining settings, fixed homes, interrupted-task resumption and late-event queues; archived configuration cloning; protocol 3 partial seating and later reviewer admission are implemented. Old protocol 2 and existing TSLA/NVDA records remain sealed.
- Fresh checks: 33 Node cases, 50 Python cases, nine Chromium acceptance groups, a separate graph-layout reuse check, and pixel orientation/depth checks pass. [Verification](TESTING.md). Software render probe: 65,003 triangles / 43 calls / 14 frames in 4 seconds; shared-host software measurement, not real GPU FPS. [Raw result](../design/arena-cosmos-v4/glass-performance.json).
- Second bounded visual review: ship for the fixed scope; mobile clipping corrected. Remaining aesthetic calibration is documented, not hidden. [Review](../design/arena-cosmos-v4/finish-review.md).
- `./run.sh up --non-interactive` completed from implementation commit `ed52ac5` on `llm_debate_arena`. One healthy container serves image `sha256:db85d6b3d8e718005196e7d265e188f1dd386551c030c6ba26d2d32a7f2ab1a7`; the host bridge restarted with the new protocol. All **32** checked runtime/asset files match checkout bytes. [Image, exact served hashes, preflight and preserved records](../design/arena-cosmos-v4/deployment.json). Previous actual C image retained as `news-atlas:before-glass-ed52ac5`; historical B-baseline claims below do not describe this deployment.
- The user's [exact TSLA URL](http://127.0.0.1:8765/arena?instrument=NASDAQ%3ATSLA&run=1c3a141b-6a97-41bf-8e15-e464388cd85c) passes production acceptance: actual source graphs/background stock data, English/Chinese, provider help, all 11 actors, archive clone and deep-link reload. A second production test physically lifts a role from **each of pro, con and judge**, returns it to reserve, then uses native drop to readmit it; model/prompt and effective appearance remain unchanged. Both suites assert no browser errors or inference requests. [Deployed scene](../design/arena-cosmos-v4/runtime-live.png) · [Workbench](../design/arena-cosmos-v4/runtime-workbench.png).
- Preflight found 18 Wiki DBs, no active jobs/maintenance or active Arena run. Existing TSLA **15** and NVDA **13** turns retain exact response hashes; no new import or paid discussion. Five deployed TSLA library requests measured **81–145 ms** end to end, not DB-only/cache-hit measurements. Software WebGL cost and actual GPU frame rate are different; real GPU performance and the remaining material/lighting aesthetics are not claimed verified.
- Later delivery commits contain acceptance tests, documentation and captures; `ed52ac5` is the image's implementation source. No remote push. For seating changes on the completed TSLA URL, choose **沿用本庭配置** first; physical displacement alone can still return to the archived actor's home.

# Glass galaxy replan — November 29, 2026 (Asia/Taipei; historical planning checkpoint)

- **Latest intent:** keep the exact selected fine-furred, expressive, footless C cast; seamless glass over flowing galaxy; no tiles, scene connection/path lines or dashed vacant seats. Four fixed positions per side, three reviewers; temporary pickup/drop resumes original task/home; partial seating supports discussion, with later reviewer admission. [Revised brief, generated targets and BDD](../design/arena-cosmos-v4/replan/BRIEF.md).
- **Current delivery:** a concrete revised flow/spec, one glass-atrium scene proposal and one C04 eight-direction appearance sample with prompts/provenance. These are design artifacts, not new runtime assets. The previous C GLB implementation is still an uncommitted, rejected prototype; it was not deployed.
- **Fresh diagnosis:** isolated Chromium SwiftShader render probe with mocked API/data: release 15 frames / 4 seconds; C candidate 4; flat-material variant 10; hidden-environment variant 2. Candidate and both simplified variants fail the same 12-frame diagnostic floor; release passes. No DB/model interaction is needed to reproduce the C render regression. These single software samples are not hardware FPS/power measurements. [Commands, raw data, limitations](../design/arena-cosmos-v4/replan/PERFORMANCE.md).
- **Live startup follow-up:** a second full-workbench sample observed a 2,624 ms initialization long task, but the subsequent stable 8-second window had zero long tasks and zero canvas draw calls. Repeated library HTTP reads were 90–173 ms; DB-only time/cache hits were not measured. Do not claim steady hidden rendering or DB causality.
- **Known failed checks:** C full browser suite timed out after 90 seconds waiting for an actor to finish visiting/returning; two independent visual review rounds returned **rebuild**. Earlier Python/DOM/navigation passes do not establish the new appearance or flow. Current backend still requires all eight debaters plus a judge; current C drag changes home/clears tasks. Both contradict the new brief and remain work to do.
- **Git / runtime:** requested branch `llm_debate_arena`; this replan started from `a343d8c`. The design/diagnosis commit is separate from the large uncommitted C implementation; use `git log -1` for current HEAD. Port 8765 remains the B-series `3a7b818` deployment/image `sha256:972ea8bdacddd0ca1f3201a8e3ae70fee9a842a4143c48ffacc1cda523281dd1`. No new inference, data import or deployment. Keep the existing completed NVDA hearing for eventual read-only acceptance.
- **Next:** validate actual selected-look character/furniture assets and render cost first, then implement glass/clean seating/resumable dragging and versioned partial-seat/review protocol; run the revised BDD and real workbench checks before `./run.sh up`. Do not repeat a style-selection menu or claim that a concept image is the running site.

# Cosmos v4 concept correction — November 29, 2026 (historical; C was subsequently selected)

- **Latest intent:** unclothed, footless gradient characters, drift/hop storyboards, finer furniture and galaxy/graph atmosphere. Keep wide ground and staged layout. User explicitly asked for sample images to choose first; selection remains pending. [Samples, prompts, source provenance and next-stage acceptance](../design/arena-cosmos-v4/README.md).
- **Interaction requirements:** direct 3D blackboard focus/edit instead of the separate Topic Board; click actors to configure model/prompt, drag them in world space without changing identity; task-driven facing and truthful discussion/agreement gestures; close-range depth/collision correction. These are documented requirements, not implemented fixes.
- **Diagnostic evidence:** `NODE_PATH=/tmp/arena-browser-tools/node_modules node design/arena-cosmos-v4/probe-orientation.cjs` ran against actual shipped actor code: exit 1, Walk changes view but Idle/Read/Talk do not; orbiting around a reader also keeps the same atlas face. This is a known failing minimal repro, deliberately outside the passing release suite. General occlusion is still unverified.
- **Git/runtime:** starts from `3a7b818` on `llm_debate_arena`. This concept/diagnosis delivery does not change runtime assets or deploy; the healthy woodland image and existing NVDA evidence below remain the last deployed baseline. No new inference or data import. Old test passes below are historical, not rerun for these concepts.

# B-series woodland forum handoff — November 29, 2026 (Asia/Taipei; deployed baseline, visuals being revised)

- **Latest selected direction:** the user's B-series wood/vine/sage-cushion environment replaces D01. The six clothed plush forms, small feet and nonbutton eyes remain selected. [Scene, editable source, controls and limits](../design/arena-woodland/README.md); [source/font hashes](../design/arena-woodland/provenance.json). Do not restore the circular island, D10 robot or rejected large-foot meshes.
- **Delivered behavior:** expanding flat ground, low furniture and side seats, three central risers with three reviewer positions, a large side blackboard in self-hosted rounded Traditional Chinese, and two nine-book stacks that open real News/Wiki graphs by direct scene click. Mouse orbit/zoom/pan, click and keyboard alternatives, topic focus/full-view reset, camera-relative sprite orientation and hit areas, and platform-aware navigation are implemented. Original language/stock/provider and archived-evidence behavior remains.
- **Fresh tests:** 42 Python, 7 navigation, 4 DOM scenarios, 9 standalone Chromium groups and 7 full-workbench groups passed. [Commands and boundaries](TESTING.md#woodland-forum-acceptance--november-29-2026). Eleven actors: 81,862 triangles / 46 calls; nine-actor workbench: 81,854 / 42. Budget remains 130k triangles, 125 calls and 1.2M backing pixels; this is not hardware FPS measurement.
- **Visual review:** actual desktop/mobile, full mobile controls and focused board inspected. A fresh reviewer identified the h3→h2 left/right-heading selector regression; it was corrected and recaptured, with the single fix scored resolved / ship. That verdict is limited to the fix list, not blanket user approval. Current captures in [the asset directory](../design/arena-woodland/README.md) use labeled isolated test fixtures.
- **Deployment:** `./run.sh up --non-interactive` completed, one healthy `news-atlas-atlas-1` at `http://127.0.0.1:8765`. Image `sha256:972ea8bdacddd0ca1f3201a8e3ae70fee9a842a4143c48ffacc1cda523281dd1`. All **24** checked served files matched checkout bytes; [exact image and hashes](../design/arena-woodland/deployment.json). Previous image retained as `news-atlas:before-woodland-88faff0`. Preflight found no active Arena/Wiki/research jobs and no enabled Wiki maintenance. Existing data retained; no new import or paid inference.
- **Production verification:** `tests/arena_production.cjs` passed against the deployed image and existing completed NVDA hearing `ed8ebfda-70f5-462a-b697-4ad9c1b2ec14`: three raised reviewer positions, actual wheel/orbit/pan/keyboard controls, board focus, both physical book stacks opening real graphs, modal focus restoration, raw sources, shared stock/language, provider setup help, 13 recorded turns and deep-link reload. Zero browser errors or new inference calls. Current-library snapshot: L1 v980, News 160 shown / 12,286 total with 0 saved edges, Wiki 160 / 8,031 with 143 selected edges. The archived hearing uses its own bounded evidence. Nine actors measured **83,582 triangles / 42 calls**. [Actual deployed scene](../design/arena-woodland/runtime-live.png). Review at `http://127.0.0.1:8765/arena?instrument=NASDAQ%3ANVDA&run=ed8ebfda-70f5-462a-b697-4ad9c1b2ec14`.
- **Git / next:** requested branch `llm_debate_arena`, based on `88faff0`; no remote push. User review of B-series proportions/materials remains the aesthetic authority. Hardware FPS/power, physical touch/Safari/Firefox, richer wood/cloth detail, eight-direction sprites and general crowd collision avoidance are follow-up checks. Current characters are four-direction sprites; read/talk/lift use front frames.

# Clothed plush sprite handoff — November 29, 2026 (historical environment; cast retained)

- **Latest direction / source:** the user selected the six-character clothed image, requested all forms and nonbutton eyes, then rejected the procedural version's large feet. Current implementation uses the selected image directly for **192 transparent animation frames across six forms** in the existing D01 mesh scene. [Reference, actual preview, prompts and representation](../design/arena-plush-v3/README.md). Do not restore D10 or the rejected procedural character meshes. These characters are directional sprites, not new volumetric GLBs.
- **Behavior:** saved per-seat appearance, four camera-relative walking directions, reading/talking/lifting, aligned foot pivots, eased A* journeys, shared-archive waiting and native interaction fallback. `/arena/characters` previews/downloads every cast member; `/arena` keeps real News/Wiki books, shared stock/language and the handwritten question board. Provider/model choices are independent of appearance.
- **Fresh tests:** 43 Python (3 historical model, 3 current sprite, 37 server), 14 protocol, 4 DOM / 6 navigation scenarios, and 18 Chromium groups (8 scene, 7 full workbench, 3 sprite preview) passed. [Commands and actual boundaries](TESTING.md#plush-sprite-acceptance--november-29-2026). Inspected actual desktop/mobile screenshots. Eleven-actor fixture: 89,282 triangles / 37 calls, 1,025 × 620 buffer; this is not a hardware FPS benchmark.
- **Deployment:** `./run.sh up --non-interactive` completed with one healthy container on image `2a1a2d9eef45d953d3a454b881761813210464ffe31ac7549177d037eb13a0d5`. All 24 changed served runtime files matched the checkout byte-for-byte. Previous healthy image is tagged `news-atlas:before-plush-e37d772`. Preflight found no active Arena, Wiki or research job rows; all Wiki maintenance flags were off. Existing data and completed NVDA hearing remain; no new import or paid inference was started.
- **Production check:** `tests/arena_production.cjs` passed against that image and completed NVDA hearing `ed8ebfda-70f5-462a-b697-4ad9c1b2ec14`: actual source text, shared News/Wiki datasets, both languages, model connection help, 13 recorded turns and deep-link reload; zero browser errors / new inference requests. Nine loaded sprite actors measured **91,002 triangles / 33 calls**. [Actual deployed scene](../design/arena-plush-v3/runtime-live.png). Review at `http://127.0.0.1:8765/arena?instrument=NASDAQ%3ANVDA&run=ed8ebfda-70f5-462a-b697-4ad9c1b2ec14`.
- **Git:** working on requested `llm_debate_arena`, based on `e37d772`; this handoff accompanies the clothed-sprite implementation commit. No remote push is part of this delivery.
- **Next quality checks:** user review of the actual generated animation; eight-direction turn refinement if desired, full shared-aisle actor avoidance, hardware FPS/power, physical touch and Safari/Firefox. Current four-direction changes are discrete; read/talk/lift are front-facing. Destination queues do not implement general crowd collision avoidance. See the asset contract before changing representation again.

# Plush character concept handoff — November 28, 2026 (Asia/Taipei, superseded)

- **Latest correction:** the user rejected the metal D10 characters and supplied a plush inspiration photo. Explore fat round, oval, curved-triangle and other soft forms, gradients, translucent and transparent bodies. D01 remains the selected environment; the character direction below is superseded, despite its passing functional tests.
- **Delivered:** twelve concepts across three consistent four-character sheets: P plush, J milky frosted gel, G clear tinted jelly. Original reference, unmodified outputs, complete prompts and SHA-256 provenance are in [the concept catalog](../design/arena-plush-v2/README.md). The same numbered silhouette/palette can be compared across materials. No individual replacement is selected yet.
- **Checks:** inspected all three sheets for distinct complete silhouettes, labels, soft form and readable eyes; verified image decoding and byte-identical copies. Document/link checks: `python3 spec/scripts/verify_docs.py`; whitespace: `git diff --check`. No new application code or behavioral tests in this concept-only change; earlier BDD evidence remains historical.
- **Git / runtime:** on `llm_debate_arena`, following `364c34b`. Only design artifacts and scoped project knowledge change. No deployment, model replacement, data mutation or paid stock discussion was performed. The previous runtime still uses the D10 GLB; these PNGs are not finished 3D assets.
- **Next:** use the selected silhouette, palette and material to prepare multiviews and an editable animated replacement. Check real scene readability, soft gait/drag behavior, translucent overlap and rendering cost before integration; concept images do not establish hardware performance or user approval.

# D-series implementation handoff — November 28, 2026 (Asia/Taipei; character direction superseded above)

- **Confirmed selection:** the user selected D01 and the D-series cast, allowing D10 to become a cuter, short-bodied original robot. This supersedes the pending-selection state below. The reference direction is approved; the final implementation still awaits the user's visual review. Branch remains `llm_debate_arena`, starting from `116edd7`.
- **Delivered:** actual locally authored GLBs, compressed editable Blender files, a new D10 multiview reference, asset hashes, and the rebuild script. D01 has an astronomical cloister, brass/tree desks, chairs, archives and a physical handwritten board. D10 has 15 independent bones and five clips; runtime vertex colors consolidate eight source materials into four mesh draws. [Sources, adaptations and follow-up checks](../design/arena-d-series/README.md).
- **Behavior:** each occupied seat owns one persistent animated model. Existing source graphs and topic data stay real. Desktop captions leave bodies visible; compact screens use a 3D preview plus 44px native controls. Explicit pause, reduced motion, idle/hidden stopping and model/WebGL failure preserve research and seating access.
- **Verification:** 3 model tests, 37 existing server tests, 4 DOM / 5 navigation scenarios, 7 standalone browser BDD groups and 7 full-workbench BDD groups passed. Eleven-actor fixture: 230,236 triangles / 70 draw calls, 1,025 × 620 backing pixels. Nine-actor fixture: 204,600 triangles / 60 calls. These are complexity numbers, not hardware FPS. [Commands and evidence](TESTING.md#d-series-model-acceptance--november-28-2026).
- **Deployment:** `./run.sh up --non-interactive` completed. One healthy container on image `cb51ea7e7ca44088bef45eb9b85124b426242b64cbd63581e08c2f1c280e116f`; all 12 changed browser/model assets match the checkout byte-for-byte. Rollback image: `news-atlas:before-d-series-116edd7`. Before restart, all 18 Wiki databases had no active L1/L2 jobs, maintenance was disabled, and Arena had zero running hearings.
- **Final production browser:** passed against the existing completed NVDA hearing: real source books, synchronized background datasets, complete English controls, runtime help, 13 recorded turns, nine independently rigged D10 models and deep-link reload. Scene: 206,328 triangles / 60 draw calls. Zero browser errors and zero new inference calls. [Actual scene capture](../design/arena-d-series/runtime-live.png).
- **Review entry:** `http://127.0.0.1:8765/arena?instrument=NASDAQ%3ANVDA&run=ed8ebfda-70f5-462a-b697-4ad9c1b2ec14`. The saved discussion remains 13 completed turns, eight claims, eight reviews and 47 exact quotations; this visual task does not rerun it.
- **Next checks:** user review of room materials and short-robot proportions; hardware FPS/power, real touch devices, Safari/Firefox and multi-agent shared-aisle avoidance. The local CLI_Pixelverse project was reference-only and was not modified.

# Arena asset-selection handoff — November 28, 2026 (Asia/Taipei)

- **Current scope:** on `llm_debate_arena`, following `ce13f8d`. The user rejected the current 3D appearance and requested per-element multi-style concepts, their own selection, and reference to local CLI_Pixelverse before further 3D production. The existing scene is functional but visually unapproved. [Catalog and next-stage contract](../design/arena-assets-v1/README.md).
- **Delivered:** six final image sheets, 12 main groups / 72 selectable options, and a 41-part production inventory. Native `image_gen` was used; E received one revision to produce genuinely modular orbital silhouettes. Original PNGs, prompts and SHA-256 provenance are in the repository. These are concept references, not GLB files, complete turnarounds or animation clips.
- **Review URL:** `http://127.0.0.1:8765/arena/assets`. Compare one asset across all six styles, mix choices, apply a complete style, undo, save per browser, copy the list or export JSON. No choices are preselected. The page makes no Arena/model/database API calls. Existing stock discussions and the current scene are not changed by selections.
- **Reference evidence:** local CLI_Pixelverse HEAD `7c7adc0`, including explicitly identified untracked local concept/model materials. Read approved mixed-style concepts, actual runtime images, GLB/shared-geometry/independent-skeleton loading, motion blending, instanced details and path stepping. No source or models were copied from or modified in that project.
- **Verification:** four Chromium BDD groups passed in `tests/arena_assets.cjs`; 37 `test_server` tests passed. Desktop/mobile inspection exposed uneven C/D image-grid rows clipping character heads; measured display bounds fixed it, and the confirmation pass shows full silhouettes. No browser errors, API reads or writes. [Evidence and commands](TESTING.md#arena-asset-selection-acceptance--november-28-2026).
- **Runtime:** `./run.sh up --non-interactive` completed, one healthy container on image `ed256e86c3cd5a92488a2b2e94d2481863cd7b1a987adec54ce2174b44a32d93`. All 11 gallery files served byte-identically to the checkout; `/arena` and `/api/capabilities` return 200. This deployment adds static selection routes; the real NVDA hearing below remains historical completed work.
- **Next:** receive the user's selected IDs (for example B02 / C03 / E10), then scope detailed multiview generation, editable models, runtime GLBs and rigged motion. Performance numbers in the asset inventory are proposed budgets, not measurements. Do not infer acceptance from BDD success or invoke another paid stock hearing for this visual task.

# Earlier Galaxy forum follow-up handoff — November 28, 2026 (Asia/Taipei)

- **Scope / branch:** `llm_debate_arena`, following `311ef9f`. The user's second review supersedes the literal court design and standalone-iframe acceptance below. Arena now uses the workbench language, a real stock/question, connected background News/Wiki data, readable graph books, discoverable runtime/authentication choices, eleven knowledge-tree desks/chairs and a handwritten editable whiteboard. [Current behavior and boundaries](DEBATE_ARENA.md#7-galaxy-forum-and-connected-research--november-28-follow-up).
- **Actual model work:** explicitly authorized Codex `gpt-6.1-sol` NVDA hearing `ed8ebfda-70f5-462a-b697-4ad9c1b2ec14` is completed: 13 turns, eight claims, eight reviews, 47 exact quotations, zero failed turns. Eight debate seats plus one reviewer. Recorded usage for this successful run: 283,878 input / 9,306 output tokens, including 126,464 cached input. The earlier failed run remains in history; it exposed missing citation instructions, now corrected with a bounded format-repair path and unchanged strict quote checks. Do not restart either hearing from this handoff.
- **Open the result:** `http://127.0.0.1:8765/arena?instrument=NASDAQ%3ANVDA&run=ed8ebfda-70f5-462a-b697-4ad9c1b2ec14`. The ordinary `/arena?instrument=NASDAQ%3ANVDA` view shows the current broader library and a link to the recent discussion; a selected hearing shows its sealed packet.
- **Data / truthful scope:** no new import was needed after the successful repeat merge below. Current NVDA library observation: News 160 of 12,286 real nodes, zero links in the selected latest saved snapshot; Wiki v980, 160 of 8,031 nodes, 143 actual links in the displayed subset. Background News loads 10,354 cached articles in its 365-day interval; saved Wiki loads 2,400 nodes and renders 800 with the existing view limits. An empty Wiki stock clears old opinions. Stock selection never triggers provider acquisition or inference.
- **Verification:** 81 affected Python tests, 13 debate/adapter tests, four DOM tests, four Wiki-cache tests, three movement/graph tests, seven standalone scene BDD groups and seven full-workbench BDD groups passed. Full-workbench tests use real isolated SQLite and HTTP endpoints, checking actual stock identities/content, date-mode consistency, language round trips, whiteboard persistence, no-Wiki/rapid switching and model setup without inference. [Commands and production runner](TESTING.md#galaxy-forum-follow-up-acceptance).
- **Runtime:** final `./run.sh up --non-interactive` succeeded with one healthy container, existing data mount and host Chat bridge. Image `95aa7b7c34dc0de1a60b5532c1b7063ae1cfcb41f92302549fd47bbcccc60eee`; all 13 served Arena/workbench assets match this checkout byte-for-byte. Earlier rollback image `news-atlas:before-arena-20261128` is retained. No active model task was interrupted for this deployment.
- **Final production browser:** `tests/arena_production.cjs` passed against that image with the real NVDA databases and completed hearing. It verified original book content, background dataset counts, an English interface with no untranslated control text, runtime help, all 13 recorded turns, sealed evidence and deep-link reload. Zero uncaught browser errors and zero new model submissions. Screenshots are temporary under `/tmp/arena-v2-real-library.png` and `/tmp/arena-v2-real-discussion.png`.
- **Rendering / guidance:** Three.js r182 over WebGL, batched stationary geometry, instanced graph nodes, bounded backing buffer, no continuous idle/hidden drawing. Fixture scene: 12,572 triangles / 39 draw calls. GoogleChrome Modern Web Guidance accessibility guidance informed native dialogs, shared language and keyboard reading. Self-hosted LXGW WenKai TC carries its OFL license; full CJK coverage costs 4.9 MB.
- **Follow-up checks:** physical hardware FPS/power, real touch and assistive-technology sessions, Safari/Firefox; directional turns and shared-aisle actor avoidance; library paging and topic/date selection; multi-reviewer calibration and quotation relevance. Claude/Gemini are not available on this host, so their real sign-in/inference remains unverified. Ollama local access needs no sign-in; Claude uses host login; Codex reuses the authenticated host; the current Gemini adapter requires `GEMINI_API_KEY`. The UI explains each boundary rather than presenting an invented browser login.

# Earlier Arena 3D handoff — November 28, 2026 (Asia/Taipei)

- **Scope / Git:** user-selected `llm_debate_arena`, fetched from GitHub at `96d8446` with a clean checkout. This change set contains the low-poly court, eight-pose gait, obstacle-aware visits, drag feedback, real 3D evidence graphs, read-only draft packet endpoint, tests and focused contracts. See [Arena contract](DEBATE_ARENA.md#6-3d-research-court--november-28-2026); this current branch instruction supersedes historical main onboarding text below.
- **Data:** the requested external data folder was merged into the existing application data mount twice. Eight DBs; first import 108,290 inserted / 37,002 duplicates / 15,578 archived conflicts; repeat 0 inserted / 141,336 duplicates / 0 new conflicts. All eight SQLite quick checks passed. Complete backups are under `data/.merge-backups/20261128-130541-b871a9ce` and `data/.merge-backups/20261128-130906-065a0688`. No merge algorithm change was needed. No active Wiki/research jobs or enabled maintenance were found before deployment.
- **Fresh validation:** 79 Python affected regressions; 10 debate/adapter Node tests; 4 DOM tests; 3 navigation/graph tests; 7 Chromium BDD groups. [Commands, failures corrected and limitations](TESTING.md#arena-3d-acceptance). The final browser run proves mobile controls do not overlap, reduced motion and lost WebGL remain usable, and idle/hidden scenes do not keep drawing. Model calls use isolated fixtures.
- **Runtime:** `./run.sh up --non-interactive` completed. One healthy container, Chat bridge ready, existing data mount retained. Image `55960430394037bd105715b4229fe5e2e04880b1a6f021e62dcd3f07816eaf0b`; rollback image `news-atlas:before-arena-20261128`. All seven served Arena assets match the checkout byte-for-byte. Local URL: `http://127.0.0.1:8765/arena`.
- **Real-data smoke:** NVDA packet reads L1 v980, 18 source excerpts and 6 context items. News preview deduplicates these into 17 article-revision nodes; its selected latest saved snapshot currently contains 0 edges, shown honestly. Browser selection exposes actual source text, with zero uncaught errors and zero model requests. Live court complexity was 4,644 triangles / 101 draw calls at 975 × 620; this is not an FPS benchmark. Catalog currently detects Codex (10 models) and Ollama (6); Claude/Gemini are unavailable.
- **Guidance:** official GoogleChrome Modern Web Guidance installed into the local Codex skills. `natural-interactions` informed focus, compositor transforms and reduced motion; volatile canvas-HTML was not adopted. Three.js r182 is locally vendored with MIT attribution and a reproducible build recipe.
- **Remaining / next action:** user review of the running scene and an intentionally configured real short hearing. Paid inference quality, physical touch/Safari/Firefox and hardware FPS remain unverified. Evidence scope is a bounded packet; independent actors may pass each other in a shared aisle. Follow-up priorities are recorded in the Arena contract. No background inference or research controller was started for this task.

# Current handoff — 2026-11-20 (Asia/Taipei)

November 24 checkout update on `llm_wiki_unslop`. L1 extraction now records corroboration, revisions, child viewpoints and the reason for opening a new topic. Deployment of this change is pending. [Runtime contract and executable acceptance groups](references/l1-opinion-lineage.md)

November 24 document update in this checkout. Bound source revisions now enter global L1 maintenance, with a separate workload bar, section-level outcomes and historical quote links. The served document form still needs the updated application build. [Document import and L1 contract](DOCUMENT_IMPORT.md)

## Workbench release handoff

Use `main` for new work. The corresponding release branch is `llm_wiki_unslop`. To check the release on a later checkout, run `git rev-parse HEAD` and `git merge-base --is-ancestor origin/llm_wiki_unslop origin/main` after refreshing remote refs. An exit code of zero confirms that the fetched main includes the tip of the fetched feature branch.

The dark workbench now shows secondary guidance on a 600 ms hover, keyboard focus or explicit activation. Its three floating tools use teal for sources, amber for the curve lens and mist blue for Wiki viewpoints. Start a UI task with the [contextual help contract](references/unslop-20261120.md#contextual-help-and-tool-colors) and the [executable acceptance index](TESTING.md#workbench-release-verification).

News and Wiki share a left-aligned, resizable ribbon logo. Drag the bottom edge or focus it and use the arrow keys. The News source and time tools use centered database and curve-lens icons. The English acceptance record links to executable browser tests, deployment checks and the existing controls for cache, workers, Chat and document import. [Header and icon behavior](references/wiki-timeline-workbench.md#resizing-the-shared-header) · [Feature-to-test index](TESTING.md#workbench-release-verification)

For a research task, read the current stock's job ledger before continuing it. Historical NVDA and TSLA publication numbers below are dated observations. [NVDA research handoff](references/nvda-research-20261120.md)

## Earlier on November 20 — News and Wiki floating tools

The source filter, time and size focus, and citation timeline can move across their workbenches. Each minimized icon can move independently. The replaceable header PNG lives at `dist/stocknexus-wiki.png`. [Interaction and replacement instructions](references/wiki-timeline-workbench.md) · [Browser verification](TESTING.md)

## Earlier on November 20 — Wiki timeline workbench

The local branch `llm_wiki_unslop` contains the floating chart, reversible classification filters, horizontal pan and the wider comparison reader. Wiki workspace persistence accepts the version pane height, worker control and saved L2 run. CodeGraph 1.6.3 indexes this checkout, including the hand-written frontend. See the [UI acceptance record](references/wiki-timeline-workbench.md), [verification ledger](TESTING.md) and [CodeGraph commands](PROJECT_MAP.md#using-this-checkouts-codegraph-index).

## Earlier on November 20 — Wiki cache and classifier

The branch `llm_wiki_unslop` now includes News-to-Wiki background reads, exact-scope caching, incremental graph updates and bounded L1 classification recovery. The shared-evidence size comparison and Given/When/Then scenarios are in the [English acceptance record](references/wiki-cache-classifier-20261120.md).

Production HTTPS returned **NASDAQ:NVDA v231** with 1,893 nodes and 1,353 edges for October 7 through November 7, 2026. The [current verification ledger](TESTING.md) records response sizes and deployment recovery. The pre-deployment check covered 18 Wiki databases with zero queued/running model jobs and no enabled maintenance or catch-up. The existing annual controller remains stopped and the new policy takes effect on a subsequent authorized job. The normal launcher completed on healthy image `0fdac2459b0eb1db3208de7b072a50863d59d86669eeeb09c55041ead395c4df`. The rollback image is `news-atlas:before-wiki-cache-20261120`. A fresh Chromium profile on Tailscale rendered 800 of 1,893 loaded NVDA nodes and received a full graph followed by an unchanged acknowledgement, with zero model submissions or browser errors.

## Earlier update: Wiki execution logs enabled

Added correlated, rotating private stage logs under `data/private/wiki-trace/` and a command-line report. Preparation, L1 worker context/dispatch/model/validation/publication, classification, L2 fusion and its separate semantic review can now be traced by job/call ID. The bridge emits 15-second heartbeats during a live call. Read [observability](WIKI_OBSERVABILITY.md) for commands, retention and limits; old model timing cannot be reconstructed.

Read-only pre-deployment audit found no queued/running Wiki or research jobs across stocks. Deployment is healthy on image `988b34c0aca7f40eca9993087ea85848d7061c1116129b4005e586a82b1a5451` and preserves the prior image as `news-atlas:before-wiki-trace-20261120`; no model job or annual controller was resumed. Both trace files were verified at 0600. A zero-article preview produced a measured `plan` event with no job submission; the bridge log contains startup only, confirming no inference was used for the smoke test. This follow-up stays on `llm_wiki_unslop`, after UI commit `e05f5e4`, and is separate from the redesign. Test results: 101 Wiki, 24 research, 23 Chat/bridge. The NVDA annual stopped/v231 status below remains relevant; do not infer completion from service readiness.

## Earlier update: unslop workbench, saved Chat and faster preparation

The approved graphite/teal workbench is deployed at https://ubuntu.tail9e662c.ts.net:8765/. Wiki entry follows the confirmed News graph stock and automatically opens its existing result. Chat now has persistent per-browser history, reopening/continuation and confirmed deletion. Preparation reuses an exact matching saved forest and shows stages/elapsed time. See the [design and behavior record](references/unslop-20261120.md) and [validation](TESTING.md).

Git branch is **`llm_wiki_unslop`**. Commit `86f06a7` preserves the earlier document/parallel-worker baseline; the following dedicated workbench commit contains this request. No push was requested or performed. The global unslop skill is pinned and attributed in the design record.

Production rebuilt successfully with image `2a3c2f8e544a04bb2c5bb4d83a603b47cc8c02b87826fa1d2af8345c8c07da26`; rollback image `news-atlas:before-unslop-20261120` is retained. SQLite backup: `data/private/unslop-20261120/nvda-before-ui.sqlite3`. Before restart, every stock had no queued/running model job or research. The container and Chat/Wiki bridge are healthy; served CSS/JS match checkout. Actual Tailscale UI automatically selected **NASDAQ:NVDA v231**, and its Chat history expanded with an accurate empty state. No paid inference was submitted for this smoke test.

**NVDA annual processing is currently stopped, not complete.** The private controller is `blocked` with “Associated classification did not complete; no retry”. A classification timed out at 600 seconds after preserving completed batches; the latest research was cancelled. Published v231 remains available. This UI deployment did not restart the controller or replay model jobs. Inspect the live private ledger before recovery; historical running/three-lane observations below are not current status.

## Earlier update: three NVDA tree workers deployed

The user explicitly chose **3 GPT-6.1 Sol workers**. Parallel root incremental processing is deployed at https://ubuntu.tail9e662c.ts.net:8765/ with selectable concurrency 1/3/5/10, expandable individual segment bars, and completed-tree primary progress. Article coverage remains secondary; tree ordinal is identity, not completed work. Concurrency is not a promised speed multiplier. Checkpointed publication preserves completed segments; shared mutable opinion context is serialized and parent cancellation reaches all lanes.

The prior L1 job was explicitly stopped at **v184**, its SQLite snapshot and workflow ledger backed up, and the annual controller resumed with parent job `36b0116765f94ae9b066dda22a0efec0`. The first partition reuses 1,424/9,000 article revisions. Production UI verified three simultaneous `gpt-6.1-sol` lanes, each with saved segments, and new publication through **v188**. The snapshot showed **23/1,170 completed trees**; progress is live, so inspect the ledger rather than replaying these values. The second 1,755-record partition and two L2 studies remain pending; L2 retains `gpt-6.2-sol` high. At that observation, annual processing was still in progress; the latest stopped state above supersedes it.

Deployment preserved data/routes and retained image `news-atlas:before-workers-20261120`. A production progress-read 503 was traced to sorting 28.7 MB of frozen job payloads in the container's 32 MB `/tmp`. An additive `jobs_created` timestamp index was applied to NVDA without interrupting work; the source initializer now ensures the index for future/older databases. The running image contains the parallel feature; this final initializer addition takes effect on the next normal rebuild, while the equivalent NVDA schema migration is already active. See [tests](TESTING.md) and [runtime contract](WIKI_RUNTIME.md). At that stage no commit or push had been made; the branch and baseline commit above supersede that Git status.

## Earlier actions in this session

- **Git:** fetched `origin --prune`; local `llm_wiki` and `origin/llm_wiki` both point to `228f6a7`. The checkout was clean before the onboarding update. The current working tree now contains documentation, tests and the document-import follow-up described below; no commit or push has been made. `origin/main` remains `eefcd81` and does not include the November 19 feature.
- **November 19 update:** `47d7510` added versioned document collections and graphs; `6ffc35d` added Web UI JSONL upload and an agent prompt; `228f6a7` made a single article path sufficient for a validated handoff. The feature is already available in local source. See the English [document import contract](DOCUMENT_IMPORT.md) for the customer journey, owners, limits and testing route.
- **Feature boundary:** documents use `/documents` and `graph/<collection>/documents.sqlite3`. An external agent prepares JSONL; import and graph browsing do not run a model. Imported L1/L2 claims remain in document collections, separate from the stock Wiki pipeline. Raw PDF/Word upload and a fully English document page are not implemented.
- **Confirmed follow-up:** the skill reads article content and supplies supported cross-article links. Multiple articles share a collection graph; force-layout distance is not semantic similarity or chronology. Untitled/undated articles use display labels and unknown dates. Added a blank-filename fallback, optional `links[].rationale` validation/storage, literal reason display and a layout explanation. The portable skill now specifies the semantic pass, leaves unsupported pairs disconnected, and avoids guessing dates. Existing JSONL without rationales remains compatible; new rationale exports require this updated schema.
- **November 18 update:** `54f24c3` added saved L1/L2 viewpoint comparisons, expanded agent graph/revision access, Wiki progress/stop controls, per-turn Chat model choice, date/snapshot handling and clearer full-data/single-stock merging. Existing contracts remain in [API](API.md), [DATA_MERGE](DATA_MERGE.md) and [WIKI_RUNTIME](WIKI_RUNTIME.md). These changes are not all revalidated by the document smoke test.
- **Fresh verification:** the document-import suite now passes 6 tests, including heading-free/undated same-title articles, preserved identity and original body, relation rationales and blank-filename fallback. Real Chromium also passed converter → validator → upload → one graph with an explained cross-article link and an unrelated retained node, plus all earlier upload/revision/reload checks. Skill validation and JavaScript syntax passed. Earlier in this session, 4 agent-workflow/viewpoint-comparison tests passed with Python 3.13 SQLite `ResourceWarning`s. Commands and scope are in [TESTING](TESTING.md).
- **Running service (updated):** at the user's explicit restart request, rebuilt with `./run.sh up --non-interactive` and restarted the host Chat bridge. The container is healthy; `/documents` now returns 200 with bytes matching the checkout, `/api/capabilities` returns 200, and Chat/Wiki report ready. Previous image retained as `news-atlas:before-documents-20261120`. Existing data and network routes were preserved. The earlier 404 observation is superseded.
- **NVDA annual research:** the user authorized `gpt-6.2-sol` L1 and two L2 studies (panic selling; future drawdown magnitude/duration). Model availability was verified against the live catalog. Fixed news scope: 2025-11-20 through 2026-11-19 UTC, 10,755 provider article records after acquisition. Massive has stored complete coverage for all 365 days; Google/Yahoo remain partial RSS snapshots. Price cache contains 250 sessions through November 18; November 19 was not returned. A finite controller has started the first annual L1 partition (9,000 records: 1,066 reused, 7,934 pending), with the remaining 1,755 records queued as the second partition. It will save both L2 studies only after extraction/classification complete. A new committed L1 version **131** was observed at 00:23 UTC, confirming real publication after restart. This is **in progress**, not a completed research result. See [execution handoff](references/nvda-research-20261120.md) and its private ledger before resuming anything.
- **Next action:** inspect the live workflow ledger and actual published versions; do not replay jobs from this historical text. Real customer-file extraction quality and large document datasets remain unverified. L2 currently reasons over selected L1 evidence and does not consume the raw price cache as a quantitative forecasting series.


# Historical handoff — 2026-11-18

資料夾匯入支援全 data、單股 graph 或單股 llm_wiki。相同快照表頭會再核對成員與連線；Wiki 可手動選擇兩筆 L1／L2 做模型比對，保留原始修訂與私人研究封存。見 [資料合併](DATA_MERGE.md)。

新聞搜尋的自訂日期與快捷鍵均限制在一個日曆年的 UTC 含首尾區間。搜尋完成預設儲存目前勾選來源的圖譜快照。快照寫入成功後，進度條將所有已完成來源讀回的新聞計入 DB 既有，包含圖上隱藏的來源。快照只收錄勾選來源，來源錯誤與日期缺口獨立保留。

Wiki 左欄「檢視完整 L1 圖譜」可固定版本逐頁查看節點、入邊與出邊。L1 更新與手動重審保留歷史修訂，L2 依研究問題保存與刷新。Chat 可按回合切換模型並接續 thread。Wiki 採主機 Codex 目錄中的 Sol、Luna、Mini、Nano 系列。Agent 路徑與驗收見 [API](API.md)。此工作樹交接不代表部署版本。

兩個停止入口共用股票層級的 L1 停止操作，整理日期在工作或監看中鎖定。每次工作分別顯示已提交篇數／觀點數及估計剩餘時間。見 [Wiki 執行與維護](WIKI_RUNTIME.md)。L1 詳情可分開查看指向該修訂的支持與反證，L1 + L2 圖包含研究快照所保存的關係與精確引用。切換語系保留關係類型的篩選值。

# 最新交接：2026-11-16 保存／續跑核對

程式與既有部署紀錄已在 `llm_wiki`，本次只補文件，不重啟、不更動年度工作。L1／L2 完成結果會自動提交；立即取消可能丟棄尚未提交推論，大樹中斷仍可能重算未完成樹的已發布分段。安全暫停與持久分段 checkpoint 尚未實作；詳細邊界與後續 BDD 見 [WIKI_RUNTIME](WIKI_RUNTIME.md)「保存與中斷邊界」。下方 11/14 執行與測試是歷史驗證，本次沒有重新宣稱批次即時進度。

# 最新交接：2026-11-14 DB context API

新增 `/api/context/catalog|news|related|prices|l1|l2` 與 Chat `read_database`；獨立技能在 [stocknexus-research-api](../skills/stocknexus-research-api/SKILL.md)。查詢重用既有 DB，不啟動模型／抓新聞／初始化空庫。L1 使用既有 as-known EvidenceBundle；價格為目前快取 vintage；L2 保存快照與當期新聞不可混淆。

驗證：35 Python context/research 測試、7 Chat proxy 安全測試、14 Node Chat 測試通過；真 Chromium `browser_chat_database.py` 驗證空圖仍能讀 DB 並回傳工具結果。正式 NVDA 以新 Handler 隔離埠做唯讀 HTTP 驗證；不重啟、不消耗模型。技能驗證與 spec links 通過。使用者明確授權本次部署後，已重建正式 8765（程式 `5826c59`、建置來源 `7994d7e`），並重啟 host Chat bridge。正式 catalog/news/prices/l1/l2 均 HTTP 200，NVDA 查詢約 0.05–0.65 秒。真 Chromium 經 Tailscale 驗證 Chat 已連線、context/news 同源 GET 200。年度 L1 以原 universe hash、2025-11-14 至 2026-11-13、gpt-6.1-sol/medium 接續；持久恢復紀錄在原 private ledger，沒有清除 revisions 或擴大日期。未送真實付費 Chat 問題，模型回答品質仍由使用者測試。

# 目前狀態

## 已部署：Tailscale Chat（2026-11-14）

0b069a5 已在使用者明確同意暫停 L1 後部署。exact HTTPS Origin＋Tailscale Serve 使用者 allowlist 已啟用；正式 Chromium 經 Tailscale 顯示已連線並完成情境同步，未發送付費模型提問。7 Python／13 Node／Chromium 拒絕連線測試先前通過，見 CHAT_AGENT。年度 L1 保留成果，依部署前工作紀錄接續 medium；即時進度以 private ledger 為準。


## 最新交接：股票身分綁定（2026-11-14）

既有 Wiki 股票鎖定；新建改由非空新聞 DB 下拉選取。伺服器 news_db 模式不使用主頁別股輸入；過期／錯股 graph 回應不得覆寫選取。見 WIKI_RUNTIME、API。新增 configure 閒置模型設定路徑避免單改 reasoning 重建全年圖譜；有活動 extraction/classification 時拒絕。

本輪驗證：87 項 Wiki Python、9 項 Graph storage、9 項 Chromium 身分切換檢查通過；新增資料範圍、快照身分、空庫與模型設定邊界測試。舊 browser_wiki.py 因假設自動預覽而在 planRelease 步驟失敗，未宣稱全套舊 UI 驗收通過。本輪以 browser_wiki_identity.py 測實際 DOM 互動、即時回饋及晚回應。

正式確認 14 個非空新聞 DB；一年來源取得仍有供應商缺口。年度批次於 2026-11-13T17:20Z 因模型用量上限停止，既有成果保留；本次使用者指定後續 gpt-6.1-sol/medium，取代下方 high 歷史設定。即時結果以 private l1-batch.json 為準，不依歷史行列重送工作。程式 04f79b8 已部署並推送 llm_wiki；HTTP JS SHA256 相符。正式 Chromium 切換 SNDK 鎖定與新建 14 DB 選項通過。14 股 medium 設定已由公開 API 保存；使用者再次要求啟動且舊額度重試時間已過後，執行一次有界接續，先 NVDA、成功新發布後放行其餘，並保留之前失敗歷史；詳見本批 references。


## 最新本機交接：年度資料與研究（2026-11-14）

本次新授權更新既存有效股票與指定研究名單，共 14 個：NVDA、AMD、AAPL、TSLA、SpaceX/SPCX、META、VIX、QQQ、ASML、AMZN、RDW、SNDK、GOOGL、TSM。固定 UTC 2025-11-14→2026-11-13，行情至美國 11/12 完整交易日；gpt-6.1-sol/high、Graph root、增量 update。保留既有資料與 revisions，不恢復舊七股 heartbeat。先讀 `data/private/annual-research-20261114/l1-batch.json` 與取得紀錄；不要依舊進度重送工作。

Git 已從 8285c09 fast-forward 到 f63e896 並部署，24 Python + 12 Node 測試通過，HTTP 靜態資產核對成功。AMD 已實際由 v27 發布到 v28；14 股來源取得與有界補抓已完成一輪（仍有來源缺口）；年度 L1 尚在處理，不宣稱全部完成。市場研究、來源身分、BDD 邊界、報告與續作見 [本輪交接](references/annual-research-batch-20261114.md)。以下「待部署」與其他主機的空庫觀察是歷史狀態，不能覆蓋此處的本輪實測；下次仍須查即時 runtime。

## 最新待部署修正（2026-11-10）

已補上已發布成果入口、被篩選隱藏的空圖說明、首次載入失敗後恢復，以及版本變更上邊界拖曳。正式查核時 GOOGL 有 611 個節點紀錄／v47，工作 running，保存的分類篩選為 __pending；沒有清庫或重送模型。隔離 Chrome 11 項新檢查與 48 項既有布局檢查通過；連同下方 root 閱讀功能建置待部署，目前正式服務仍未重啟。

## 待部署：工作樹閱讀入口（2026-11-09）

目前 root 可跳回 News 並高亮凍結成員的功能已實作，15 項隔離瀏覽器檢查與 11 項相關後端測試通過（低預算補強另重跑 8 項 forest 測試），容器映像已建置。正式工作仍 running（查核時 root 12/100、done270），為避免中斷與重做，尚未重啟部署；使用者需選擇更新時機。這個入口不改去重／工作／模型設定；快照成員與目前連線的差異會明示。

## 最新本機觀察：smoke test 後（2026-11-09）

使用者已重新建立 GOOGL 新聞／Wiki；下方空資料起點僅為先前清庫當時紀錄。兩次 Graph medium 工作第一段 12 篇都在約 120 秒失敗；已修正橋接為統一 600 秒上限並區分取消／逾時，11 項隔離 Node 測試通過。未清除這次新資料，也未自動重送模型。詳見 TESTING 的 medium root 紀錄。

## 有效交接：本機 smoke test 起點（2026-11-09）

- 本機實際專案為 `/home/nvidia/Desktop/AI_WS/stocknexus-wiki`，分支 `llm_wiki`，程式版本 `8285c09`；本輪只整理文件與重置資料，未修改產品程式。環境提示中的 `news-atlas` 路徑已過時。
- 已核對共享 L1／Classifier／Taxonomy／Lens L2、研究進度與既有結果讀取恢復。修正文件中過時的四分類／純 Thesis 統計描述，以及漏寫的 root 每段 12 篇限制；目前契約見 CALCULATION_METHODS、WIKI_RUNTIME、RESEARCH_LAYERS。
- **使用者明確要求刪除全部 DB 供 smoke test**：停止服務後刪除 58 個專案資料庫及 WAL／SHM 等檔案，共 1,642,643,456 bytes，包含舊備份、新聞／價格／關聯、Wiki／研究與 workspace；清除衍生圖布局。保留登入憑證與非 DB 紀錄，不另留 DB 備份。舊工作與舊成果不再接續。
- 已重新啟動 localhost:8765，Chat bridge ready。實測新聞、coverage、attempts、snapshots 均 0；Wiki instruments 為空陣列，workspace 為空物件。啟動會建立空 schema DB，不能用「有 DB 檔」判定舊資料殘留。
- 24 項研究／健康後端測試，以及隔離真實 HTTP／Chrome 研究流程測試通過；沒有啟動正式模型工作。實際來源搜尋與模型品質 smoke test 留待使用者操作，見 [SMOKE_TEST](SMOKE_TEST.md)。
- 瀏覽器記憶體與偏好獨立於 DB；先關閉舊分頁，以無痕視窗或新 profile 開始。不要讓舊頁把記憶中的 workspace 再存回。這次新測試不沿用下方歷史主機的日期、股票與工作進度。

## 歷史交接：其他主機的 2026-11-08 紀錄（非本機即時狀態）

以下是保留的歷史證據；本機資料與下一步以最上方 2026-11-09 交接為準。

- **最新交付**：README.md／README.en.md 分開中英文、頂端互連，各自嵌入最新有明確輸出與箭頭的流程圖；移除影片介紹，聚焦問題與操作。研究進度／目錄不再掃描匯入整份新聞；L2 中央同步顯示排隊／整合／載入與等待秒數，讀取暫時失敗保留 job 並恢復，不重跑模型。隔離 Chromium 回歸及 23 項研究測試通過；2026-11-07 16:09:48 UTC 更新部署 healthy，HTTP JS/CSS 與原始碼相同。正式 HTTPS 瀏覽器已驗證 GOOGL 5 個既有 L2 節點可載入；詳細證據見 TESTING。
- **本輪正式研究觀察**：GOOGL「動能」既有工作於 15:52:50 UTC 完成（約 67 秒），含 5 個 L2 claims／20 筆入選 L1 claims；唯讀瀏覽器可載入全部 5 個 L2 節點。截圖期間中央缺進度已重現；無法由截圖證明該正式工作曾永久卡住。額外驗證並修正已完成結果 GET 失敗會遺失追蹤的路徑。本輪沒有新增付費模型工作，也未清理資料；停止的 L1／年度工作保持停止。

- **前次文件交付**：README 已加入中／英三層概念圖，對應 News→共享 L1→客製 L2；修正舊預覽／確認整理描述。2026-11-07 本輪從 `4e7ce10` 核對原始碼與限制，只改媒體／文件，未部署、未重跑 UI 或模型；圖不是完整能力驗收。見 RESEARCH_LAYERS 三層視覺模型及 TESTING。

- **產品目的**：累積同股票、與 query 無關的共享 L1 觀點；Classifier／Taxonomy 是索引支援，不是第三層。使用者研究問題產生 owner／Lens 範圍的 L2，整合催化、反證、條件與缺口，不只查核新聞日期。意圖與已取代設計見 [RESEARCH_LAYERS](RESEARCH_LAYERS.md)；目前只是第一條垂直流程，完整長期目標尚未全部驗收。
- **成本與資料**：顯示預算／來源勾選／開頁不等於重新推論；分組方法共用資料身分及已完成成果。先救援相容資料，不預設清庫。快取、快照及 merge 邊界分別查 [CALCULATION_METHODS](CALCULATION_METHODS.md)、[DATA_MERGE](DATA_MERGE.md)。
- **目前有效測試範圍**：使用者後續指定 GOOGL 最近一個月；本次實際凍結為 UTC 2026-10-07→2026-11-07，gpt-6.1-sol/high。早先七股年度 heartbeat 已暫停，不復活它或其他取消工作。未來若新開「最近一月」工作，先確認當時日期及授權；不能把既有工作偷偷延長。正式驗收不新增付費模型探測。
- **Git 與部署分開**：實際專案 `/home/a0665x/Desktop/AI_AGX_WS/StockNexus-Wiki`，branch llm_wiki（環境 GraphNews 已過時）。本輪從乾淨 `e325392` 開始；部署證據與測試見上方及 TESTING。下一 session 仍須重查 Git／工作樹／執行服務，不能把歷史交付當即時狀態。
- **最後進度觀察，非即時狀態**：08:25 UTC，原 GOOGL 工作 v441／done71 接續；沒有證明整月或所有分類完成。資料預檢保留原成果，未清庫。來源取得完整度、Wiki coverage、分類完成度與觀點正確性分開判斷。
- **最近驗收證據**：正式 15 項 UI 流程、5 次主入口回饋 133–1044ms；隔離 News 33、native 23、Wiki 48、研究／工作區／Chat 及 22 Node suites。完整命令、失敗原因及限制查 [TESTING](TESTING.md)「跨步驟互動驗收」。2 秒是可見回饋，不是模型完成期限或永久 SLA；本次文件整理沒有重跑這些行為測試。
- **下一步**：有新任務時先對照相關契約與當前程式；要追蹤 GOOGL 則查現有 jobs／coverage／receipts／log 與持久重試紀錄，不另建重複工作。價格特徵／敘事基線、複雜語意 Lens、多 owner 與真實模型品質尚有限制，詳見 RESEARCH_LAYERS。不要為補齊長期願景而擴大當前授權。
- **延續維護**：新明確修正合併到領域契約與 [偏好紀錄](ai-dev-experience-preferences.md)，標明取代關係；最新交接更新本節，詳細證據進 TESTING／CHANGELOG。skill 只提供讀寫方法，並不自帶聊天記憶。

## 歷史觀察（保留追溯，不代表目前工作狀態）

2026-11-07 完整交互驗收：實際操作跨 News／Timeline／Wiki／L2／設定／Chat，修正 L2 主畫面缺少載入／空／失敗重試提示、晚回覆搶回 L1、快照無回饋／重複點擊／舊回應覆蓋，以及背景 News 重繪改掉 Wiki 設定標籤。程式 `8480627`／`609f404`／`ca7c47a` 已推送 llm_wiki，最後補丁 08:24 UTC 安全部署 healthy、實際資產一致。正式 15 項流程 PASS、入口 133–1044ms，包含新導覽清除失效 spinner；隔離 News 33、native controls 23、Wiki 48、L2／工作區／Chat 與 22 Node suites PASS。完整 BDD、初始測試失敗原因、執行命令與限制見 [TESTING](TESTING.md)。資料無遷移或刪除；GOOGL 原月工作 v441／done71 接續，不代表整月完成。

2026-11-07 按鈕回饋：Wiki／L2 非同步操作加即時 busy、防連點與失敗復原；停止成功拒絕舊 poll，導航保持可用。程式 `066d10b` 已推送 llm_wiki 並於 08:03 UTC 安全部署，正式資產一致、容器 healthy。真實正式頁面三輪 22 次回饋 84–1314ms；Wiki 隔離 48 checks、L2 流程與 22 Node suites 通過。2 秒指可見回饋，不是模型完成時間；寫入按鈕在隔離資料驗證。實作 `dist/wiki-view.js`／`research-view.js`，重跑 `tests/browser_wiki_live_feedback.py --url <服務網址>`，完整證據及測試 driver 修正見 [TESTING](TESTING.md)。原 GOOGL 月工作 v433／done43 持續 running，設定與成果保留；整月仍未完成，沒有新付費測試工作。

2026-11-07 分類一致性：選單、柱狀圖與群列表共用模型分類群索引，原財務影響只留詳細屬性。新增噪聲／查核更正詞彙與相容舊 assignment 的增量升級；尚未分類明示，不以舊分類猜補。實作／升級見 RESEARCH_LAYERS，測試及部署見 TESTING。程式 `0b5915c` 已部署並推送；七個有效 Wiki 的兩術語已增量加入，重跑 unchanged，舊 assignment 保留。GOOGL 原月工作仍在原設定下推進至 v425／done 21，不代表整月完成。

2026-11-07 GOOGL 正式月驗收發現舊 context revision 導致 CAS 衝突，及失敗／停用旗標分次提交導致重啟誤續跑。已保留 421 個原版本並取消誤建工作；修正當前 context 篩選、原子終止與拒絕用量紀錄。修正後正式續跑已發布至 v422、月覆蓋 921/2760；其餘仍在背景整理。驗證以 TESTING 最新記錄為準，首批成功不是整月完成。

2026-11-07 最新資料前置：GOOGL 正式庫唯讀預檢通過（13943 article revisions、421 versions、2164 nodes、1373 edges），保留歷史、不清空。維護測試改為 UTC 2026-10-07→2026-11-07，2760 篇中 921 可重用、1839 待整理，694 舊觀點群可補分類。已修正補分類未遵守日期的問題；來源與實際部署／執行證據見 WIKI_RUNTIME／TESTING。預檢是結構與引用核對，不等於事實審查。

2026-11-07 最新修正：Wiki 狀態 GET 重跑初始化造成 SQLite 寫鎖／503，已改為已初始化 schema 純讀；coverage 有界快取、輪詢單飛、重進重用圖。整理入口合併為單一開始／繼續，明確點擊才 plan/jobs，含缺漏分類。首次錯誤重試、保存篩選同步圖形均有瀏覽器回歸。來源：`news_atlas/wiki/store.py`、`compiler.py`、`dist/wiki-view.js`；測試與部署以 [TESTING](TESTING.md) 本次紀錄為準。無資料刪除或破壞性 migration。 已部署 8765 且原 TSM 佇列接續；程式修正 commit `1457de8` 已推送 llm_wiki，實際延遲與保留設定核對見 TESTING。

2026-11-07 本輪：依使用者十項畫面回饋，整合共用 L1/L2 圖譜與 Chat、模型分類與舊群補足、唯讀分類定位、進度區尺寸保存、L1 忙碌守門。原始碼與邊界見 [RESEARCH_LAYERS](RESEARCH_LAYERS.md)，測試／部署證據見 [TESTING](TESTING.md)。既有資料保留；新 L1 prompt 為 wiki-extract-v8。

# 目前功能與實作邊界

查核日期：2026-11-07；以目前本地工作區原始碼為準。部署驗收記在 [TESTING](TESTING.md)，不以本頁推斷遠端分支或任意正在執行的服務已同步。

## 雙層研究與合併資料的實作摘要

- 主契約：[RESEARCH_LAYERS.md](RESEARCH_LAYERS.md)，完整使用者架構來源位於 `L2_Archirecture/`。已接到既有 SQLite／單模型槽／API／Wiki，沒有另建 mock 平台。舊 L1 保留，新 L1 加入條件與修訂原因；分組方式共用同一資料庫。
- 新入口：Wiki → 我的研究 · L2。分類／全文 → 固定 snapshot → L2 → live/pinned → 增量刷新與來源圖。分類、模型推論、價格及事後 outcome 分開；新 inference 另做一次有界語意審核。
- merge_data 修正匯入 captured_at 前視污染，增加引用 span/hash 與版本檢查；未知未來 schema 不得被開庫降級。來源／目標備份與衝突保存沿用。
- 初版曾驗證 279 Python tests、Node chat suites、隔離 Chrome 研究與 live CLI merge；這是歷史結果，後續各輪範圍以 [TESTING](TESTING.md) 為準。正式資料不作額外付費模型測試。
- 舊七股 heartbeat 已暫停；當時背景 AMD 的觀察已被後續 GOOGL 月驗收範圍取代。不要依歷史段落恢復取消／額度失敗工作；以本頁有效交接及即時 jobs 為準。
- 邊界：確定性 Lens parser、詞彙分類、單人 local owner、無合格歷史價格特徵。模型語意審核不等於證明，來源抓取缺口另計；不能把第一條垂直流程說成完整長期研究平台。

## 已完成

| 範圍 | 現在的行為 | 詳細規格 |
| --- | --- | --- |
| 搜尋／儲存 | 必填 EXCHANGE:SYMBOL，先股票再逗號關鍵字；Google／Yahoo RSS、Massive；明確 UTC 區間與來源；股票新聞分庫、完整資料快取 | [來源](SOURCES_AND_CACHE.md)、[儲存](GRAPH_STORAGE.md) |
| 圖譜 | 規則關聯、自適應補合格孤立點、來源分組／混合、星河多 root、3D／時間軸；完整資料與 GPU 預算分離 | [UI](UI.md)、[計算](CALCULATION_METHODS.md) |
| 時間／行情 | 可塑形時間大小、1／3／5／7 後續交易日平均報酬、共同日期軸、K 線／十字線／縮放、缺資料提示 | [PRICE_LENS](PRICE_LENS.md) |
| 工具版面 | 時間與來源工具可拖動、收合、四邊／角落縮放、內容捲動、邊緣停靠分割，尺寸與位置保存 | [TOOL_DOCK](TOOL_DOCK.md) |
| 雙層研究 | 分類／全文檢索、Lens、快照、L2 與 live/pinned、來源圖；第一版限制見契約 | [RESEARCH_LAYERS](RESEARCH_LAYERS.md) |
| LLM Wiki | 每股票版本化文章／陳述／事件／觀點，逐字引用驗證、增量處理、重審、相依索引、跨文章 RELATED_TO；最後 10 個版本可選，舊引用證據保留 | [WIKI_RUNTIME](WIKI_RUNTIME.md) |
| Wiki 分組／進度 | 詞彙／時間／融合 5、10、15、20 篇；Graph 從完整 News 圖自動採樣樹，直到 Wiki 日期內目標皆涵蓋；Apply 可取消舊工作後按新設定接續 | [WIKI_RUNTIME](WIKI_RUNTIME.md) |
| Wiki 閱讀 | 側欄唯一日期入口；互動分類時間圖、按大類／主題漸進展開；星河選取保留全圖並調暗背景；左右及上下分隔可調 | [WIKI_RUNTIME](WIKI_RUNTIME.md) |
| Chat | News 與 Wiki 各自 session／runtime，共用 UI 語系；重連、晚回應與同來源多視窗同步。模型以允許工具讀目前範圍、引用與操作；輸入框內紙飛機，沒有逐則複製按鈕 | [CHAT_AGENT](CHAT_AGENT.md) |
| 工作區恢復 | News 與 Wiki 獨立保存於主機工作區；新瀏覽器可恢復資料／控制值，切頁不互相重設；浮動工具位置／大小為同瀏覽器偏好 | [WORKFLOWS](WORKFLOWS.md) |
| 啟動／合併 | run.sh 管理單一服務、資料位置、橋接與可選代理；啟動後列 USB 合併範例；留服務開啟、先停止被合併 Wiki 的工作／維護；清單自適應刷新，聚焦股票選單可立即更新 | [RUNTIME](RUNTIME.md)、[DATA_MERGE](DATA_MERGE.md) |

## 不應誤認為已完成

- 新聞主要是來源提供的標題／摘要及欄位，沒有普遍抓全文；歷史可用性受來源與帳號限制。
- News 的規則邊不是 LLM 支持關係。Wiki 模型提案通過引用／結構驗證，不代表事實、因果、預測能力已證實。
- 無關群不造線；未成熟行情不補值。舊四種財務影響／證據狀態只留詳細屬性；分類選單與圖表已改用 Classifier，不構成校準過的可信度排序。
- 情境快照、無前視研究預測、事件階段樣本及完整回測屬 [研究設計](TEMPORAL_WIKI.md)，不是現有可交易系統。
- 合併為逐庫原子、非跨庫全域交易；衝突另存，尚無 GUI 衝突解決器。新增來源資料不會擅自取代使用者正在看的 News 圖或觸發模型。
- 正式驗收使用現有資料且攔截模型呼叫／測試偏好寫入；隔離測試不能證明所有硬體 GPU 或所有上游授權均正常。

## 維護入口

開始修改先讀 [協作偏好](ai-dev-experience-preferences.md)，再讀任務規格與 [互動事故經驗](references/lesson-20261106-interaction-and-delivery.md)。所有公式、範圍與完成條件從 [CALCULATION_METHODS](CALCULATION_METHODS.md) 查找；不要從截圖推測運算定義。

### 2026-11-10 L2 論證閱讀更新（尚待部署）

已在前端加入 saved support/counter 分支（青綠菱形／橙色方塊）、精確 L1 引用聚焦、節點類型／分類色標與雙語提示。無引用分支不建立；純投影不改保存資料、不呼叫模型。細節見 RESEARCH_LAYERS，11 項新瀏覽器檢查通過；既有工作不為此次 UI 更新中斷。

同輪 48 項版面／手勢與完整研究 HTTP／Chrome 回歸通過，更新映像已建置；正式服務仍未重啟，不能把原始碼完成當作已部署。

### 2026-11-10 後續閱讀與 Chat 整合（已部署）

固定文字圖例已改為當前可見 mesh 的立體縮圖；英文分類及 L2 入口、新 URL 語系已修正。Chat 安全 Markdown 表格完成，新增唯讀 read_research MCP，從 DB API 讀取完整 L2/L1 引用及近期／快照時間水位。BDD、既有 Chat／研究回歸及一次真實模型隔離抽查完成；細節與限制見 [CHAT_RESEARCH_BDD](CHAT_RESEARCH_BDD.md)。在確認正式模型槽閒置後，已用標準啟動器更新 frontend 容器及 host bridge。健康、HTTP 資產雜湊、正式頁面英文分類／L2 入口及立體圖例 PASS；DB／設定保留，未啟動新的整理工作。此交接取代上方歷史待部署狀態。

### 2026-11-10 L2 側欄語系補強（已部署）

完整展開側欄、保存歷史、忙碌 tooltip、排隊／執行秒數、中斷／重連／恢復的介面訊息改由 L2 自有語系流程呈現；原始研究問題與來源內容保留語言。載入狀態使用獨立狀態值。`browser_research_locale.py` 10 項檢查及 `browser_wiki_reading.py`、`browser_research.py` 通過；前者包含修正前確實失敗的忙碌案例，未呼叫模型。模型槽閒置後發布，HTTP 資產雜湊與本地一致，正式 Chrome 英文左欄無殘留中文介面與 JS 錯誤；正式服務未人工建立忙碌工作，該狀態以隔離測試驗證。

### 2026-11-11 研究問題目錄（已部署）

L2 左側新增多面向篩選與問題搜尋，納入已完成未另保存的結果，已保存版本歷史不重複列卡。圖上方、節點提示明示研究問題。面向依問題文字規則產生，舊資料只讀補足、不重跑模型；目前沒有手動改面向或多問題同圖，細節見 RESEARCH_LAYERS。24 項研究測試、語系／篩選測試、真實 HTTP/Chrome 研究流程與論證圖回歸通過。模型槽閒置時發布，正式頁面已讀取既有 GOOGL 結果並驗證目錄→圖中問題一致、中英往返無 JS 錯誤；測試阻擋 workspace/API 寫入，未變更使用者偏好或建立研究。Live 與 pinned 同一結果仍是兩張不同保存模式的卡片，面向數量以卡片計。
