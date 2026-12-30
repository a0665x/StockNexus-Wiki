# 台股與美股選擇

2026-12-23 · [Project map](../PROJECT_MAP.md)

## News Graph

先選市場，再輸入短代號。美股支援大小寫，如 `nvda`、`TSM`。台股可輸入 `2330`、`6488` 或部分公司簡稱，如「台積」、「臺積」、「台积」。候選優先顯示完全相符的項目，再依字首及包含文字排序，最多八筆。可點選或用方向鍵及 Enter 選擇，Esc 收起。唯一命中的中文片段可直接按 Enter 選取。名稱不明確時不自動猜測，也不提交搜尋。中文輸入法選字期間不攔截 Enter。

畫面以短代號顯示，完整識別保留在已確認的草稿、API、圖譜及快照中。美股 `NVDA` 和 `TSM` 分別對應 `NASDAQ:NVDA`、`NYSE:TSM`。上市 `2330` 和上櫃 `6488` 分別對應 `TWSE:2330`、`TPEX:6488`。舊的完整代碼、`2330.TW` 及 `6488.TWO` 仍可使用。名單外的合法短代號可在欄位下方另選交易所，使用者需自行確認代號及搜尋詞。

`dist/stock-market.js` 管理市場、簡稱、候選和每個市場的本機草稿。切換市場不發起搜尋，也不改變已載入的圖。按下搜尋後，圖譜、快照和 Wiki 使用完整識別。日期區間仍以 UTC 計算，台股新聞詳情另列台北時間。台股預設查詢公司簡稱及台灣 RSS，地區可以另選。Google、Yahoo 的結果可能重複或不相關，沿用既有去重與證據規則。台股不使用 Massive，也沒有台股行情或報酬資料。

## Wiki 與資料隔離

從 News 進入 Wiki 時以已確認的圖譜為準。市場切換清除舊選股、混合文件選取及圖面，讓使用者自行選取現有新聞庫或 Wiki。沒有該市場資料時可返回 News 搜尋。同一市場有兩筆以上已收錄股票時，Wiki 可直接輸入代號或台股部分簡稱，候選只取目前市場已收錄的資料。只切換不會啟動推論或新建混合 Wiki。Project 的入口維持原樣。

`news_atlas/search.py` 的 `normalize_request` 使用完整 instrument 與字串 ticker。台積電本地股、ADR 分別寫入 `2330`、`TSM`。原有 Graph 儲存布局以 ticker 分庫，台股交易所衝突時拒絕覆寫。既有文章中的公司別名不決定個股身分。API 範例為 `{"instrument":"TWSE:2330","sources":["google","yahoo"]}`。

## 名單更新及驗證

美股執行 `python3 -B scripts/update_us_stocks.py`，從 [Nasdaq Trader](https://www.nasdaqtrader.com/trader.aspx?id=symboldirdefs) 的 nasdaqlisted 與 otherlisted 建立 `news_atlas/us_stocks.json`，排除測試證券和識別格式不支援的代號。名單僅用於選股，不提供即時報價。

台股公司名單由[證交所上市公司基本資料](https://openapi.twse.com.tw/v1/opendata/t187ap03_L)與[櫃買中心上櫃公司基本資料](https://www.tpex.org.tw/openapi/v1/mopsfin_t187ap03_O)取得。執行 `python3 -B scripts/update_tw_stocks.py` 以更新 `news_atlas/tw_stocks.json`，核對來源日期和筆數後重新建置。這是內附名單，未設定自動更新，亦不涵蓋所有 ETF。網站不需在每次操作時向交易所發出請求。

```sh
PYTHONPATH=tests:. python3 -B -m unittest test_taiwan_market test_graph_storage test_regions test_workspace
PYTHONPATH=tests:. /usr/bin/python3 -B tests/browser_stock_market.py
```

瀏覽器測試使用隔離 SQLite、模擬模型與真實 Chromium。驗證空清單、上市與上櫃、候選名稱、錯誤代碼、切回美股、語言切換、新聞與 Wiki 連動、快照重開且沒有發送付費任務。以 `MARKET_OUTPUT` 指定截圖目錄。

## 四個工作區的切換驗收（2026-12-30）

頁首依序是新聞圖譜、客製化文件、LLM Wiki、Arena。Project 使用文件工作區，Project Wiki 和新聞 Wiki 共用 Wiki 入口。首次 HTML 包含四個按鈕，尚未安裝事件處理的按鈕暫時停用。窄螢幕以短標籤顯示。選取底線及 `aria-pressed` 反映目前畫面，背景工作動畫獨立顯示。

- `dist/arena-shell.js` 集中同步四個按鈕。`dist/document-shell.js` 在載入專案前先顯示對應面板，以請求序號忽略離開後的回應。從 Arena 進入文件使用 `/#documents`。兩種 Wiki 使用 `/#wiki`，歷史項目以 `wikiSource` 保存來源。
- `dist/app.js` 回到已掛載的新聞圖時沿用原圖。離開 Wiki 直接進文件時讓新聞維持暫停。`dist/wiki-view.js` 在桌面保留已掛載的 Wiki 版面，隱藏時停用互動及 3D 動畫。一般球形分類只畫色標，正反論證保留獨立幾何及模型縮圖。圖例可捲動，時間軸只在資料或尺寸改變時重畫。
- `tests/browser_mode_switch.py` 使用 Chromium 送出滑鼠按下及放開，核對點擊後首幀的 URL、面板、按鈕狀態及可點區域，另測上一頁、下一頁、語言、手機寬度、Project 來源與 Arena 返回。測量從 click 事件時間到下一個動畫幀之後的第一個計時器回呼，包含主執行緒等待。圖譜可見且可點另記時間。測試不啟動正式模型。

```sh
PYTHONPATH=tests:. /usr/bin/python3 -B tests/browser_mode_switch.py
# 可選用本機 2330 已整理的資料，以 SQLite backup 複製到暫存區，輸出僅保留在本機。
NAV_COPY_2330=1 NAV_LOOPS=4 NAV_OUT=/tmp/nav-check PYTHONPATH=tests:. /usr/bin/python3 -B tests/browser_mode_switch.py
```

本機 AGX、無頭 Chromium、1366 × 880，使用修正前本地台股版本及修正後同一份 2330 副本。News 載入 75 篇，Wiki v265 共 1,488 節點，顯示上限 800。先開過四頁，再依 Wiki → 文件 → 新聞 → Arena → Wiki → 新聞的順序重複四次。下表為各目的地首幀耗時中位數（毫秒）。

| 目的地 | 次數 | 修正前 | 修正後 |
| --- | ---: | ---: | ---: |
| 新聞 | 8 | 226.5 | 226 |
| 文件 | 4 | 297 | 244 |
| Wiki | 8 | 696 | 204.5 |
| Arena | 4 | 103.5 | 106.5 |
| 全部 | 24 | 280 | 199.5 |

第 95 百分位（最近秩法）809 → 356 毫秒。選取錯誤 4 → 0 次。首次 Wiki 按鈕回饋 1,152 → 803 毫秒，修正後首開到 800 個節點已掛載且畫布中心可點約 2.99 秒，包含測試驅動查詢時間。此結果是單機小樣本，News 和 Arena 未見明確加速。無頭 3D 繪圖與一般桌面 GPU 的表現會不同。
