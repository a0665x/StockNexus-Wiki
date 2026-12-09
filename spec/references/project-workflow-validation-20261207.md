# Project 工作流程與 edge 驗證 — 2026-12-07

契約：[Project 操作與 22 條 BDD](project-workflow-20261207.md)。本輪修改在 `llm_debate_arena` 工作目錄，基準 `c6166e6`；尚未提交或推送。已部署至 8765，並完成使用者指定 7 PDF 的[真實模型／原文／選樹 Chat 驗收](../../design/project-live-20261207/README.md)。以下保留初始隔離測試證據；兩種驗證的範圍分開記錄。

## 已落地行為

- 同一 Wiki 工作台提供新聞／Project 側欄切換，保留同次使用的 Project、問題與新聞選擇。主機資料夾優先；自動偵測、明確開始才呼叫模型。
- 文件與 L1 逐份／逐組發布可用內容；文件、L1、L2 的明確啟動互不阻擋。排除文件只改下一次 L1 輸入。同內容副本仍按被選取檔名保留證據。
- Project L1 僅含文件；L2 固定當時 L1 與選取的新聞 L1 副本。原新聞更新或不可用不改 pin。歷史研究由獨立研究庫保存，主清單按問題顯示最新結果並可展開歷史。
- AI 文件主題建立 Project 分類；改名／合併保留分類歸屬，人工映射明確標記，不偽裝成重新跑模型。
- 跨檔候選名額與同檔分開，使用全量詞彙／AI 主題及別名索引；標準 6、深入 12，總核對預算 1,000／3,000。沒有新增 embedding 推論。
- 新完成及重用文件均觸發漸進關聯核對；未受影響的段落、配對與公開快照可重用。共同主題／實體為淡線，支持／反證等有明顯線與文字，點線看兩端逐字原文。
- 文件根節點不再固定格位。顯示緊密度、線型與分類篩選不啟動 AI，也不改研究或 Chat 範圍。點 tree／分支沿結構選取；跨檔淡線不擴散所有權；明確按鈕才擴大到 Project。

[可攜驗證摘要](../../design/project-workflow-20261207/verification-summary.json)；完整重播命令見 TESTING。

## 初始隔離驗證與邊界

- 後端：107 項 Project、公用 API、新聞 Wiki、分類與研究回歸；真實暫存 SQLite、原件、工作執行緒，模型輸出使用外部邊界 fixture。
- Node：22 項語意引用／模型排程／Chat 隔離測試；7 組 DOM 檔案涵蓋新 Wiki 模式、Project 選取／上傳、既有文件／Wiki／Arena。
- Chromium：10 個檢查點，真實 HTTP、SQLite、WebGL 與滑鼠／鍵盤。涵蓋主機選資料夾、7 PDF、實際點文件星系→Chat、淡線原文與明確擴大範圍、Project L1→固定新聞 L1 L2、歷史、下一批、取消／續作、重開／全域語言及 420px 版面。
- Chromium 截圖／完整等待報告只保留本機 `/tmp/stocknexus-project-20261207/`，不納入 Git。上述隔離測試沒有改動既有使用者 PDF／正式 DB 或呼叫正式模型；後續授權的真實驗收另見上方報告。
- 初始隔離階段未驗證真實模型召回；後續指定資料已完成實測，但仍不保證無關 PDF 都會連線。渲染上限 2,400 節點及候選核對預算仍有界，原文核對不代表陳述真偽已被證明。

## BDD 與可重播入口

| 契約 | 測試入口 |
| --- | --- |
| P01–P02：掃描、來源失聯、固定批次 | `tests/test_projects.py`、`tests/test_project_folders.py`、`tests/browser_projects.py` |
| P03–P07：漸進可用、獨立 L1、文件排除、固定研究／新聞版本 | `tests/test_project_workflow.py`、`tests/test_project_semantics.py`、`tests/test_projects_http.py` |
| P08–P09：最新研究／歷史與空 L1 重試 | `tests/test_project_workflow.py`、`tests/browser_projects.py` |
| P10：同一 Wiki 模式恢復 | `tests/project_wiki_mode_dom.cjs`、`tests/research_workbench_dom.cjs`、`tests/browser_projects.py` |
| P11：分類改名／合併與歸屬 | `tests/test_project_workflow.py`、`tests/test_wiki_classifier.py` |
| P12–P13、E03、E06、E08：選樹／分支／線、Chat、顯示不推論 | `tests/project_selection_dom.cjs`、`tests/chat-project.test.mjs`、`tests/browser_projects.py` |
| E01–E02、E07：跨檔候選、語言／別名、漸進關聯 | `tests/test_project_workflow.py` |
| E04–E05、E09：引用、深度、取消／重啟與孤兒邊 | `tests/test_project_semantics.py`、`tests/project-semantic.test.mjs`、`tests/browser_projects.py` |

重播命令見 [TESTING](../TESTING.md)。測試中的模型故障、錯引文、來源拒絕是預期負向情境；以測試結束狀態為準，不把故障注入日誌當正式服務錯誤。

## 審查修正

兩軸審查與測試補回同內容副本的排除映射、密集文件的候選 ID 偏差、固定新聞 API 的期間條件、分類改名後歸屬消失，以及重用文件參與漸進關聯。另由瀏覽器查出共用 Wiki 隱藏樣式衝突與非圖面點擊的選取保護。這些規則都保留回歸案例；不用放寬引文或全量重做掩蓋問題。

## 部署後真實模型驗收補充

7 PDF 真實工作完整結束，1,013 條跨檔關聯、2,708 段引文與頁碼、實際選樹 Chat，以及 14 個既有 DB 保存均通過。實測追加引文頁碼、站內 Markdown 連結、過長別名修正與續作工作槽的回歸；最新合計為 108 Python、23 Node、8 DOM、10 Chromium 檢查點。`tests/chat_citations_dom.cjs`、`tests/project_selection_dom.cjs`、`tests/project-semantic.test.mjs` 與 `tests/test_project_workflow.py` 保留新增案例。完整數字、候選上限、略過項目與真實／隔離邊界見[正式驗收報告](../../design/project-live-20261207/README.md)。
