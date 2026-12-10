# News 來源標籤與 Wiki 相容契約 — 2026-12-10

狀態：已完成實作及隔離驗測；8765 部署與正式資料比對結果見 CURRENT_STATE 最新段落。

## 使用者需求與範圍

News 分群需要涵蓋餐飲、就業等非科技題材。第一階段直接解析 RSS item `category` 與 Massive `keywords`，保留來源已給的細部標籤；不新增語意分類演算法、不呼叫 LLM。標籤來源不保證完整。Wiki／Project 的模型分類、引用、既有 L1／L2 與處理範圍必須延續。

## 資料歸屬

| 資料 | 擁有者／用途 | 本次界線 |
| --- | --- | --- |
| `source_tags`（新增選填欄位） | 原新聞的來源標籤；保留原始字樣、provider、原始欄位及 RSS category domain（有提供時） | 解析、去空白、去重；不將來源標籤冒充模型判讀 |
| `channels`／`primary_channel` | 既有 News 關鍵字分類 | 保留現有定義與 ID；來源標籤不塞入此陣列 |
| `topics`／`entities` | News 關聯計算特徵 | 不以來源 tag 替換或補入，不新增 edge 或改權重 |
| Wiki taxonomy／assignments | 對 L1 觀點的獨立模型分類 | 不同步改名、不建立新 Wiki term、不觸發分類工作 |
| Project taxonomy／固定新聞 L1 副本 | 個別 Project 的分類與 L2 輸入 | 不受 News 標籤增減影響，不自動追版 |

對照與導航仍使用文章 ID、provider 與既有 ArticleRevision ID；標籤字串不是文章 ID、引用 ID 或 Wiki term ID。顯示名稱與穩定標籤 key 分開；來源標籤使用獨立命名空間，不能撞到既有 `custom-*`／內建 channel ID。只合併明確相同且 domain 相容的標籤，保留全部來源證明；中英文不同名先保留，不推測同義。

缺少 `source_tags` 的舊資料表示「舊資料未保存標籤」，不能聲稱已向來源確認沒有標籤。新取得資料解析後的空陣列表示該次回應沒有標籤。只有使用者明確重新取得資料時才可能補齊；不因開頁或部署重抓全部歷史。

## 已查核的接點與修改要求

1. `providers.py` 的 Massive／RSS 入口目前未解析標籤。新增欄位需驗證型別／大小及純文字顯示，壞標籤不使整篇合法新聞丟失。
2. `model.py:deduplicate()` 同網址目前只合併 symbols／origins／較長摘要。新增標籤必須一併合併及保留來源，不能讓後到的來源覆蓋先到的分類；`dist/graph-view.js:select()` 的合併與來源分組也需處理相同契約。
3. `snapshots.py:ARTICLE_FIELDS` 是白名單；只加抓取端會在儲存時掉欄位。Schema、快照、workspace、匯出／匯入及跨庫 merge 均需相容新的選填欄位。舊資料不做破壞式 migration；舊快照保持當時結果，不偷偷補新標籤。
4. News 分群選單以明確分組呈現「來源標籤」與「系統分類」。新增有型別的高亮目標，不將任意 tag 塞進只接受既有 channel 的 `graph_channel` 驗證欄位；舊設定仍可讀。標籤高亮只選中實際帶該標籤的已載入文章，不把它當成 graph edge，也不自動切到單根星系模式。
5. `AtlasRuntime.state()` 的 Agent scope 與畫面高亮使用同一文章 ID 集合；原文及點線引用維持原有定位。切回單一指定後的探索層數、分支與來源分組繼續生效。
6. `AtlasWikiContext.selection()`／Wiki 工作範圍仍依明確選用的股票、日期與既有範圍契約。標籤選單不暗中縮小整個新聞 universe；明確的 focus 操作才使用對應文章集合。新增 tag 不當作引用證據，不加入模型證據正文，不改 Wiki taxonomy。全圖 root coverage、L1 分類與 Project L2 固定版本保持原契約。
7. `wiki/store.py:capture()` 的內容版本只由文章 ID、標題、摘要、URL、發布時間、provider 決定；保持這個白名單。只改標籤時 ArticleRevision ID／引用內容／已處理記錄不變，不增加模型待處理量。
8. `graph_cache.py` 與 `wiki/forest.py` 現在會把完整 raw rows 納入快取指紋；不能宣稱加欄位自然完全無影響。將新來源標籤排除於昂貴關聯／forest 的計算輸入，另在回傳的文章顯示資料上附回正確標籤。必須同時測試「tag 更新不重算 edge／forest」與「命中舊快取仍回傳新 tag」，不能靠忽略快取鍵造成舊標籤殘留。

## BDD 交付門檻

| ID | Given / When | Then |
| --- | --- | --- |
| T01 | RSS 有多個 category／Massive 有 keywords，搜尋新聞 | 保留各標籤與來源、去除明確重複；沒有模型呼叫；標籤顯示為文字 |
| T02 | 沒標籤、欄位型別不符或讀到舊資料 | 新資料顯示來源未提供；舊資料顯示未保存；合法文章不丟失，不臆造分類 |
| T03 | 同網址跨來源標籤不同，合併／分組後儲存並重開 | 來源標籤及來源歸屬不遺失；文章 ID、原文、分類和有效連線端點保留 |
| T04 | 選來源標籤，再點單一指定／切來源分組／切股票 | 高亮及 Agent scope 對應同一集合，沒有上一股票殘留或錯誤 ID；兩種高亮模式清楚分開 |
| T05 | 同一批新聞只新增、刪除或改標籤 | 原有 channels、topics、edge 的端點／種類／權重／證據逐項相等；昂貴計算可重用且畫面標籤即時正確 |
| T06 | 已完成 L1 的新聞只更新來源標籤，再預覽 Wiki | ArticleRevision ID、引用、L1 taxonomy／assignment、待處理量及模型呼叫數不變；沒有假新增新聞 |
| T07 | 從 News 標籤檢視進 Wiki，或既有 Wiki 工作執行中更新標籤 | 全圖 universe 與明確工作範圍正確；已啟動工作輸入不變，操作不隱式新增／取消模型工作 |
| T08 | Project 已有獨立分類及綁定的新聞 L1 固定版本 | News tags 改變後，Project 分類、L1、L2 固定版本、研究結果與引用完全不變 |
| T09 | 舊快照、帶來源 tags 的新快照、匯出／匯入／merge | 舊格式可讀，新欄位完整保留，非法目標拒絕；唯讀開啟不重寫來源 DB 或舊快照 |

先用隔離資料及模型替身跑上述流程，另做真實瀏覽器的高亮與 Agent 範圍檢查。部署前確認沒有工作在執行，比對既有新聞／Wiki／Project DB 與原件指紋；區分允許更新的顯示快取和不得改動的研究成果。部署本身不重抓新聞或啟動 AI。真實來源解析驗收使用明確的一次來源請求或已保存的真實回應，避免把 fixture 當作實際來源覆蓋率。

## 實作前查核結果

在記憶體建立兩篇有一條真實規則 edge 的隔離測試文章，只加建議的 `source_tags` 欄位：目前 graph builder 的新聞 ID、channels、edge，以及 Wiki `capture()` 的完整輸出皆相同；含完整 rows 的指紋則改變。這只驗證現有隔離邊界和快取接點，未驗證尚未實作的來源解析、UI 或儲存 round trip。

CodeGraph CLI 在本環境不可用；本次以範圍限定的當前原始碼查核上述入口，未宣稱索引已更新。


## 2026-12-10 實作與驗證

- `news_atlas/source_tags.py` 統一解析／驗證／合併來源標籤；RSS `category`、Massive `keywords` → DB payload → graph display → snapshot／workspace／JSON schema。跨電腦 merge 對同一內容合併標籤；內容衝突沿用原有保留／封存規則，Wiki 合併路徑不變。
- 分群選單分為「來源標籤／系統分類」，沒有 tag 時顯示舊資料未保存或來源未提供。原文面板保留來源、原欄位與 domain；標籤透過 textContent 顯示，不能執行 HTML。語言切換不翻譯來源原始標籤。
- 選取 tag 的高亮、Agent scope、Wiki 明確 focus 使用同一集合；修正 category focus 夾帶先前 root 的問題。全圖 universe、已有工作及分類保持原契約。
- 83 項後端測試通過：source_tags、graph_cache、wiki_forest、merge_data、workspace、wiki；另 65 項 API／Channels／Wiki classifier／taxonomy view／Project workflow／semantics／snapshots／progressive search 通過。另 40 項 News Model／HTTP／source workflow／graph storage／relation cache 通過，共 188 項。11 個 Node／DOM 測試檔通過（含既有 source-grouping／高亮回歸）。測試均使用隔離資料，模型以 fixture 驗證，未呼叫付費模型。
- T01–T05、T09：`tests/test_source_tags.py`、`tests/test_stream.cjs`、`tests/test_merge_data.py` 覆蓋解析、缺值、去重、來源切換、儲存／重開、schema／API／workspace、現有規則 edge 不變及 metadata cache overlay。
- T06–T07：`test_wiki_forest.py` 驗證 forest 重用、L1 graph／coverage／pending=0／model call count 不變；`test_stream.cjs` 驗證 focus 及完整 universe。T08 的獨立分類／固定 News L1／L2 契約由 `test_project_workflow.py` P04／P06／P07／P11 回歸覆蓋；正式成果另外用部署前後指紋查核。
- 真實來源：一次 Google News RSS（restaurants employment、US、2026-12-03 至 12-11）回應 58 篇，category 為零；全部正確得到 `source_tags: []`。只用記憶體解析及暫存統計，沒有寫入正式 DB。Massive keywords 使用契約 fixture，本輪沒有呼叫真實 Massive API；不能宣稱其實際標籤覆蓋率。
- CUA 在 8766 隔離服務驗證中英分組、Restaurants 2 篇高亮計數、原文及 Chat Agent 2 篇範圍。內建瀏覽器仍回報無 WebGL，未宣稱完成 GPU 外觀驗收；現有 Chrome 3D 渲染修復由原回歸測試保護。


## 8765 部署記錄

Runtime `902d10b` → healthy image `e6f9a879ae1d`。首頁、app、graph-view、background-tasks、arena JS／HTML 與 schema 七份實際回應逐一相符；部署前後 `/api/tasks` 無活動工作，部署前 Arena 也無執行中庭次。正式來源未重抓、未啟動模型。

保護查核涵蓋 574 份 DB（News／Wiki／Project 管理／歷次成果，排除 disposable graph cache、private session 及 Arena）及 8 份原始 PDF。573 份 DB 完全一致、PDF 完全一致；Project 管理 `state` row 因既有背景掃描而不同。該表有一筆 JSON state，schema／其餘表不變；另取兩份相隔 6 秒的即時樣本，差異只有 `scanned_at`，files／news sources／jobs／published pointers 相等。所有 semantic／Wiki artifact DB 完全一致。這是研究成果保護驗證，不是宣稱整個資料目錄逐位元不變。

本機詳細統計：`/tmp/stocknexus-source-tags-20261210/`（python-regression／integration／news-regression／js-regression、live-rss、runtime、before／after-protected、monitor-verification）；暫存檔不作為跨機器持久依賴。英文白板 screenshot 在同目錄 `arena-english.jpg`；來源標籤瀏覽器測試使用 8766 隔離 fixture，未把示例資料加入正式 DB。
