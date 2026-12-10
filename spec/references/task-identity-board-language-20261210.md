# 工作標的與白板語言 — 2026-12-10

## 原因與行為

搜尋期間保留舊圖是既有契約，但全局背景狀態誤把舊圖 `exportMeta.ticker` 當成新搜尋標的。`AtlasRuntime.activity().search_ticker` 現在從已提交的 `pendingSearchMeta` 取得，首批結果接管圖後沿用新 `exportMeta`。只修改搜尋項目，舊圖的關聯／Wiki 工作仍屬於原股票；編輯下一筆輸入不得重命名執行中的工作。

Arena 原本只在空白草稿建立預設命題；語言事件只刷新庭次清單，導致已保存的中文預設命題不會切換。現在系統預設命題由 `topicOrigin=default` 追蹤。舊草稿只有完全符合系統中英預設句時才補上標記，使用者文字、編輯中的輸入及封存庭次均保留；明確複製封存命題也視為使用者文字。取消編輯後，未修改的預設命題補上目前語系。切語言不呼叫模型、不翻譯封存證據。

## BDD

| Given / When | Then | 驗證 |
| --- | --- | --- |
| NVDA 已顯示，提交 SNXX 搜尋 | 頁首搜尋顯示 SNXX，NVDA Wiki 工作仍顯示 NVDA | test_stream.cjs 的實際 submit；wiki_polling_dom.cjs 的實際 header |
| 搜尋正在執行，再改股票草稿 | 現有工作標的保持已提交股票 | test_stream.cjs |
| 搜尋結束／取消 | 頁首不殘留搜尋工作 | wiki_polling_dom.cjs |
| 舊中文預設白板，切成 English，再切繁中 | 預設文字與白板同步往返 | arena_board_language_dom.cjs；CUA 8766 隔離介面 |
| 編輯自訂命題時切語系／取消／提交 | 不覆寫未提交輸入；取消預設草稿補目前語系；自訂文字不翻譯 | arena_board_language_dom.cjs |
| 打開封存庭次，或將其複製為草稿，切語系 | 封存與複製文字保持原樣，零模型 POST | arena_board_language_dom.cjs |

兩個回報都有修改前失敗、修改後通過的回歸案例。介面共用繁中／English，沒有建立新 Wiki 分類或執行模型。部署與資料比對結果見 CURRENT_STATE。
