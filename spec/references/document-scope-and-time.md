> 2026-12-07 修訂：Project 的資料範圍、漸進可用、單一 Wiki 入口與固定新聞 L1 合流 L2，以 [目前契約](project-workflow-20261207.md) 為準；下文相關舊規則為歷史。原件隔離、未知日期與 API 明確期間限制仍有效。

# 文件、股票與時間：研究範圍及 BDD

入口：[專案地圖](../PROJECT_MAP.md) · [文件功能](../DOCUMENT_IMPORT.md) · [研究層](../RESEARCH_LAYERS.md)。2026-12-04 使用者要求：無日期文件可與股票研究一起理解，連續切換、重複匯入或錯誤操作不能意外改變資料配置。

後續的資料夾 Project、多公司研究及手動增量更新見 [Project 設計與 BDD](project-research-pools.md)。Project 已另行實作；下述單股票＋集合契約仍描述保留的舊集合入口。

## 資料分開保存，研究圖整合呈現

| 選擇 | 原始資料 | 研究結果／副作用 |
| --- | --- | --- |
| 只匯入文件 | `graph/<collection>/documents.sqlite3`，PDF 原件另存 | 文件目錄與文件圖；不因 AI 公司標記綁定股票 |
| 只選文件集合 | 原文件庫 | 獨立文件 Wiki；不建立虛構股票新聞／價格庫 |
| NVDA ＋文件集合 | NVDA 新聞庫與指定文件庫 | 獨立混合 Wiki；同圖可讀兩種來源，既有 NVDA Wiki 不被覆寫 |
| 明確「納入既有股票 L1」 | 原文件庫＋一筆來源綁定 | 既有股票的全局 L1 維護可讀取此來源；已開啟的持續維護可能在後續處理它 |

預設推薦前兩種文件研究入口；需要同股票新聞一起研究時選混合 Wiki。選擇本身不啟動模型。公司標記、顯示 checkbox、圖上距離都不等於來源綁定。由股票頁進入文件頁只提示股票代號，不預填會建立綁定的欄位。

混合輸入由伺服器保存不可變定義 `stock + collection`，對應穩定 `RESEARCH:` 身分。更換任一選擇會開啟另一份研究，不會搬移來源、改寫既有研究的輸入或改動已排隊工作的證據。內部 `RESEARCH:` 身分不能作為股票綁定。來源中的 imported claim／LLM 關聯保留原署名；L1 重新使用可引用的原文，不把匯入的推論當成新聞事實。

## 四種時間不可互相代替

| 時間 | 語意 | 缺值規則 |
| --- | --- | --- |
| `published_at` | 文件／段落可確認的發布日期；段落可繼承所屬文件的日期 | 保留空值，顯示發布日期未知 |
| `imported_at` | 本機首次取得這個內容版本的時間 | 新匯入由主機記錄；相同內容重匯不重寫 |
| `available_at`／知識發布時間 | 此研究實際能使用來源或觀點的時間 | 不倒填成過去已知；舊快照不能看到後來完成的觀點 |
| `event_time`／報告期間 | 原文所述事件時間或適用期間 | 沒有證據就未知；Q3 報告期間不自動變成某日事件 |

沒有發布日期也可匯入、建文件圖、編譯 L1、保留引文與修訂。圖譜選「全部日期」可讀全部來源；限定發布日期時，無日期節點不冒充區間內事件。L1 文件工作範圍仍涵蓋所選文件的所有日期，與新聞日期範圍、圖譜篩選分開；進度回傳 `documents.undated`。

目前 L2 是有時間窗的研究：完全沒有可知發布日期的來源觀點列入 `manifest.excluded.unknown_date`，並在結果說明缺口及回到 L1 全部日期的閱讀方式。既有來源引用中若有符合時間窗的新聞，觀點依原有規則仍可能入選；每一引文保留自己的日期。這不是「無日期背景資料可參與任意 L2」功能；後續若加入背景模式，必須明確區分背景與近期事件，不能以匯入時間塞入近期樣本。

## 已修正的誤操作邊界

- AI 回傳 NVDA／AMD 標記後反覆匯入，只更新文件版本，不建立任何股票綁定。既有歷史綁定不會被本次修改偷偷刪除。
- 混合選擇的請求失敗時，保留使用者的輸入與錯誤，「開始整理」維持停用；不得退回原股票 Wiki。選擇另一組有效輸入可恢復。
- 快速換集合時，舊回覆不能取代最新選擇；模型工作與閱覽切換分開。已建工作沿用預覽時凍結的證據版本，重複送出同一 plan 拒絕且不新增工作。
- 工作畫面自動保存遇到剛建立、尚缺資料表的 Wiki，只略過該候選，不把它當作恢復目標，也不因它而阻斷其他畫面保存。
- 文件模式隱藏後同步解除選取標示；Wiki 顯示事件先清除文件模式，再由共用控制標示目前頁面。

## Given／When／Then 驗收

測試接點為本次要求的匯入／綁定、研究選擇與處理 API，以及實際控制項。資料使用暫存 SQLite；外部模型使用 fixture，不消耗正式模型，也不對正式庫寫入。

| Given / When | Then | 可執行入口 |
| --- | --- | --- |
| 未知日期＋AI 公司標記，預覽、重複匯入 | 未綁股票、未呼叫模型；明確綁 NVDA 才可讀取，AMD 不受影響 | `test_ai_stock_tags_do_not_authorize_stock_maintenance` |
| 把混合研究 ID 填入股票綁定／匯入 | 拒絕，來源與綁定不變 | `test_research_workspace_cannot_be_used_as_a_stock_binding` |
| 無日期文件完成 L1，再問限時 L2 | L1 可讀且日期為空；舊快照不可見；L2 明示日期缺口、不虛構近期事件 | `test_undated_evidence_is_readable_without_becoming_recent_news` |
| 預覽混合輸入後改文件、換研究、重複送出，傳入其他股票／集合欄位 | 原工作只用凍結的指定來源；新版本待下一次處理；其他研究與新聞庫不變 | `test_switching_inputs_and_retrying_cannot_retarget_a_frozen_job` |
| 新 Wiki 正建立，同時切頁保存 | 保存成功，不恢復未完成的新庫 | `test_new_wiki_initialization_cannot_break_workspace_autosave` |
| 混合選擇失敗、快速切換、舊回覆晚到 | 不誤啟動股票整理、最新選擇保留、雙語時間說明可見 | `document_scope_dom.cjs` |
| PDF 背景整理→已存 Wiki→純文件→混合→切頁→英文→確認匯入 | 背景工作不中斷、兩種來源同圖、原股票版本不變、模式標示正確、沒有隱式綁定 | `browser_research_workbench.py` |

上述 Python 情境在 [研究工作區測試](../../tests/test_research_workspaces.py) 與 [畫面保存測試](../../tests/test_workspace.py)。既有 [匯入／歷史引用](../../tests/test_document_import.py)、[PDF 更版](../../tests/test_document_pdf.py)、[取消／失敗／恢復](../../tests/test_document_jobs.py) 共同涵蓋無效整批回滾、舊引文可讀及取消後晚回覆不得發布。

瀏覽器測試用實際滑鼠／鍵盤與 HTTP／SQLite，`DOCUMENT_BDD_OUTPUT` 可保存逐步畫面和累計耗時。它不能證明任意操作永不出錯，也不代表真實模型的語意品質或正式部署已驗收。執行方式與實際結果見 [TESTING](../TESTING.md#document-scope-and-time-bdd--december-4-2026)。

## 定位與下次排查

[documents.py](../../news_atlas/documents.py) 管理原文版本／明確綁定；[workspaces.py](../../news_atlas/wiki/workspaces.py) 管理研究輸入；[document_evidence.py](../../news_atlas/wiki/document_evidence.py) 管理證據日期與凍結版本；[research.py](../../news_atlas/wiki/research.py) 管理 L2 時間窗；[wiki-view.js](../../dist/wiki-view.js) 管理選擇及錯誤後的操作目標；[workspace.py](../../news_atlas/workspace.py) 管理畫面恢復。

若畫面宣稱某組輸入但啟動目標不同，先查選擇請求失敗後是否退回股票，以及晚回覆是否有取代當前選擇。若瀏覽器等待函式屬性永遠逾時，先確認測試返回的是布林值：Chrome 的序列化回傳不會將函式當成可讀的 true；這次舊瀏覽器旅程即修正了此等待條件。
