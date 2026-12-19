# 新聞閱讀與查證

2026-12-19，適用於 News Graph 和股票 Wiki。讀者必須能分辨正在閱讀的標的、篩選後的資料範圍和準備送出的下一次查詢。[專案入口](../PROJECT_MAP.md) · [行情定義](../PRICE_LENS.md)

## P0　報酬歸屬與驗算

在 NVDA 草稿下開啟 TSM 快照，舊程式會優先採用草稿代碼。延遲行情請求回來後，NVDA 的價格還會改變 TSM 的文章權重和節點大小。此錯誤位於選股與非同步證據綁定，交易日平均算式可獨立重現。

在 `dist/app.js` 從 `graphSymbol` 追蹤已接受的搜尋、股別快取、已存快照和工作區還原。代碼衝突時停用價格。接著查看 `dist/price-lens.js` 的 `bind`、`load`、`metric`、`describe`。新圖取消舊請求並更新序號，歷史資料保持凍結。手動更新只影響目前工作畫面，不會改寫原快照。核對 `news_atlas/price_lens.py` 的 `load` 與 `measurements`，以及 `news_atlas/snapshots.py` 儲存檢查。

以美東 2026-11-06 09:30 為界，盤前新聞的基準日為 11/06，盤中新聞為 11/09。分別取其後三個有收盤價的交易日，將三日收盤價的平均除以基準收盤價再減一。用兩組同日期、方向相反的樣本檢測串股。基準價 100、後三日 110/120/130 應得 +20%，改為 90/80/70 應得 −20%。若快照的行情僅涵蓋 11/05，兩者皆不能顯示。缺少時分的來源無法決定開盤分界，保留日期，回傳空報酬。時間曲線與 K 線透過 `selectionOn` 取得同一篇新聞的基準與報酬。只有日期、發稿時間異動或尚無基準交易日，均不得從曆日回推報酬。仍可查看已有的 K 線及行情截止日。取消選文後，才按使用者拖曳的曆日檢視。

## P1　讀者換股與篩選

| 行為 | 驗收條件 | 定位 |
| --- | --- | --- |
| 切來源、合併或分組 | 在目前可見文章重排已提交的詞，切回時結果與重搜相同。只更新關聯時可重用匹配，延伸數重新計算。 | `rankKeyword`、`rebuild`、`AtlasView.rankRoots` |
| 換股或載入快照 | 頂端並列目前圖譜、期間、可取得的存檔時間及等待中的目標。成功切換回第一頁，原圖仍在時保留頁碼。同一份新聞往返 Wiki 保留閱讀位置。工作區還原時，左右欄和圖譜沿用 `search.snapshot_created_at`。 | `renderNewsContext`、`resetReading`、`restoreSnapshot` |
| 從搜尋結果點選一篇 | 詳情捲到可見標題、媒體和原文連結。背景重繪不搶捲動位置，Chat 保持原頁籤。 | `renderRootResults`、`showArticle` |
| 核對日期 | 清單標 UTC，詳情另列美東時間。來源僅給日期時保留 `source.published_precision=date`。Google RSS 整點資料（含從該管道收錄的 Yahoo 新聞）顯示待核提示，不推斷真實發稿時間。 | `publication`、`news_atlas/model.py` |

## P2　追查來源與判讀證據

1. `dist/graph-view.js` 的 `relatedNews` 只排列既有連線。七日內至少兩個共用標題詞的候選優先，排除公司、代碼、常見詞後，以重疊比例、不同媒體及時間差排序。若雙方標題皆可辨認中文盤前或盤後百分比，改用 `sessionMove`。標題須各只辨認出同一檔股票，時間明確、同一 UTC 日、相隔不超過 60 分鐘，交易時段及方向相同，幅度相差不超過 1 個百分點。門檻只用於排列候選，標題數字不可當作收盤價或報酬。候選標示為「可能同一事件」，展開後要區分標題和時間的初步比對、以及原圖的關聯分數。不同媒體仍可能轉載同一則消息。
2. `distinctSummary` 對比正規化的標題、摘要及媒體尾綴。沒有額外內容就顯示「僅標題」。明列原始媒體、收錄管道及原文，保留底層原始欄位。
3. `hitIds` 包含全部命中。Top N 只限制高亮起點。來源面板和右欄都能切換清單，未命中時須說明保留的是哪一個舊詞，不能把舊結果當成新詞的命中。
4. `rememberArticle`、`visitReading`、`returnToList` 保存同圖的閱讀順序，支援瀏覽器返回、前進及回到原頁清單。切換資料集後忽略舊歷史記錄。
5. `dist/wiki-view.js` 的 `publicationState`、`paintSelection` 及 `dist/background-tasks.js` 區分確認中、不可用、已發布與確認無資料。確認工作狀態後，圖譜仍在同步也能操作。舊評估未逐項記錄時，先說明限制。 `news_atlas/wiki/evidence.py` 的 `citation_sources` 以保存的媒體名稱計數，舊資料只依同股票、同供應者、同文章 ID 且版本完全相同的新聞補查。缺漏標為未知。連線數、文章數、引文數與媒體數各自獨立。

## 重現和計時

在儲存庫根目錄執行。Python 瀏覽器測試需 Chromium 和 websocket-client，DOM 測試需 jsdom。測試使用隔離的 SQLite 和瀏覽器設定檔，無須登入模型或呼叫外部行情。

```sh
PYTHONPATH=tests:. python -m unittest test_news_returns_bdd test_price_lens test_graph_storage test_evidence_chain test_wiki_http test_wiki_workbench test_workspace test_api test_source_tags test_source_workflow test_regions test_merge_data
node --test tests/test_graph_view.cjs tests/news-price-context.test.cjs tests/price-chart.test.cjs tests/price-lens.test.cjs tests/test_stream.cjs tests/test_source_panel.cjs
node tests/wiki_evidence_chain_dom.cjs
PYTHONPATH=tests:. python tests/browser_news_reading.py --report-dir /tmp/stocknexus-reader
PYTHONPATH=tests:. python tests/browser_wiki_readiness.py --report-dir /tmp/stocknexus-wiki-ready
PYTHONPATH=tests:. python tests/browser_wiki_cache.py
PYTHONPATH=tests:. python tests/browser_wiki_results.py
```

閱讀測試使用 130 篇合成資料，記錄 33 個畫面檢查點。每步從輸入動作到畫面條件成立為止，記錄毫秒、預期條件、標的、結果筆數、文章與報酬。時間含瀏覽器控制與輪詢，受控延遲用於核對等待中的狀態。測試數字不能直接當作正式資料庫延遲或效能承諾。

## 正式資料的跨分庫讀取

`GraphRepository.stores` 會在瀏覽快照時開啟各股票分庫。過去即使結構相同，每次開啟仍會指定 `PRAGMA user_version=4`，導致 WAL 寫入。現在 `news_atlas/storage.py` 的 `Store.__init__` 先核對資料庫版本、WAL 模式、資料表和索引。相符時結束初始化，缺少表或索引時仍走建置流程，拒絕較新版本。不要關閉同步寫入或跳過資料庫版本檢查。

`tests/test_graph_storage.py` 的 `test_unchanged_shards_are_readable_without_acquiring_a_writer` 持有 AAPL 寫入交易時讀取 TSM 快照，再檢查列出清單沒有改變其他連線看到的版本。實際換股時 `setSnapshotTarget` 會同步頁首與當前圖譜的等待狀態。新請求取消舊請求，舊資料仍可閱讀。圖譜查詢代碼可能和文章提及的公司不同，詳情要說明內文命中或查詢詞未見於標題與摘要。

`news_atlas/workspace.py` 的 `save` 只讀取要更新的區段，合併過程由同一個交易保護，內容相同則略過寫回。啟動時才需要找回上次的 Wiki。換股期間暫緩排入舊圖儲存，請求結束後再儲存目前資料。`tests/test_workspace.py` 驗證儲存 Wiki 不需讀取新聞、重複寫入沒有新版本，合併後仍保留原本設定。

## 工作區先於 Wiki 啟動

工作區先完成時，`wikiPanel` 可能還沒建立。`dist/app.js` 的 `newsVisible` 會先根據網址判斷，等面板出現後再讀取顯示狀態。測試刻意延後 Wiki 腳本，確認 3D 畫布有 130 個節點和兩條連線、WebGL 正常、沒有進入重試畫面。切到「只看命中」時，`selectionCaption` 會註明仍開著的文章是否屬於清單，點入命中結果即清除此說明。
