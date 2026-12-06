# Spec 待辦清單

2026-12-06 交接與完整已完成範圍見 [跨電腦交接](references/handoff-20261206.md)。

- [x] **P0｜真實文件與模型連通驗收**：Codex 缺依賴提示、可重試空 L1、L2 條件／缺口、執行中取消、關聯引用修正與略過數量、可點選文件圖；[驗證摘要](../design/project-live-20261205/verification-summary.json)。
- [ ] **P1｜個人文件 L2 的問句召回覆蓋**：較窄問句曾未召回已保存的相關觀點；補詞彙／範圍的行為案例再改善召回。不得放寬引用限制或讓模型補造內容。

2026-12-05：已完成左側 LLM 操作／右側文件範圍 Chat、Project Chat 可見性修復、資訊辯論場改名及移除相機／動畫導覽控制。[驗證與部署](../design/workbench-interactions-20261205/README.md)。完整 Wiki 合流與逐檔選取仍依原計畫追蹤。

- [x] **P0｜一般檔案管理式上傳**：建立 Project 預設開原生多檔／資料夾 picker，支援拖放、部分重試與專案檔案管理；主機連結退至進階，沒有模型服務仍可上傳。

- [x] **P0｜新聞選股連動與文件 L1 授權**：移除已建立 Wiki 選單、文件綁股；News 預設讀 Wiki、文件／Project 由 Wiki 選取。完成範圍與剩餘整合見 [來源契約](references/unified-wiki-source-plan.md)。

- [x] **P1｜Wiki workers 草稿提交**：Continue 使用目前設定，舊 clicked-root 不靜默單線；移除 VIX UI。見 [修復與限制](references/bugfix-20261204-wiki-worker-settings.md)。
- [ ] **設計候選｜跨 worker 收尾語意複核**：目前已有共享記憶、交易去重與跨樹引用；同波未發布結果不互見。候選範圍、引用驗證、費用與獨立進度契約見上列修復文件，尚未新增模型階段。

維護未實作或未驗收的工作。已部署狀態見 [CURRENT_STATE](CURRENT_STATE.md)。

- [x] **P1｜Wiki 讀取／操作解耦與快取**：權威狀態就緒後可操作，背景圖讀取放頂部；工作心跳不重建圖，115 後端及 17 瀏覽器檢查通過。見 [根因與限制](references/bugfix-20261204-wiki-read-latency.md)。
- [x] **P1｜部署 Wiki 速度修正**：12 月 5 日無活動工作後部署，served hashes 與 44 DB 保存已核對。NVDA full GET 約 3,748 ms，unchanged 約 23 ms；[正式證據](../design/wiki-worker-settings-20261204/deployment.json)。
- [ ] **P1｜新大型 context forest 的首次準備**：正式 12,101 筆混合來源的新參考範圍，read-only range-counts 的獨立測量超過 90 秒；需要拆解 forest／關係建圖與 cache identity，不把「放寬背景篇數」視為速度修復。[量測](../design/wiki-worker-settings-20261204/live-range-api.json)。
- [ ] **P1｜首次完整頁面／大型圖仍需優化**：本次正式只讀瀏覽器初始頁面到可操作曾約 12.2 秒；涵蓋 workspace、目錄／模型、工作狀態與瀏覽器成本，不能以 unchanged API 的 23 ms 當作 UI 延遲。需拆階段調校；分支／分段讀取守住 snapshot 與完整推論範圍。
- [x] **P0｜Project L1／L2 新鮮度與真實狀態**：前端與 API 阻止過期 L1／建圖中的新 L2，保留歷史閱讀；區分尚無文件圖、尚未建 L1、L1 過期。關聯設定按值比較。隔離驗測見 [修復紀錄](../design/unified-wiki-fixes-20261204/README.md)。
- [x] **P1｜既有 PDF 預覽的部分失敗恢復**：好檔保留，逐檔重試／替換，先匯入好檔後仍可恢復失敗檔。這是既有 `/documents` 的修復，尚未完成統一來源入口。
- [ ] **P0｜統一 LLM Wiki 入口與來源**：第三顆 Wiki 保持單一介面，來源可選新聞和 Project／文件，支援逐檔排除及舊連結還原。見 [修改計畫與 BDD](references/unified-wiki-source-plan.md) §3 B。
- [ ] **P1｜簡化文件上傳與批次錯誤恢復**：區分目前裝置上傳／AGX 資料夾，把已修復的逐檔預覽／重試接到同一來源區，將進階設定收合；完成統一介面的 13 條回歸測項。見 [修改計畫與 BDD](references/unified-wiki-source-plan.md) §3 C、§4。
