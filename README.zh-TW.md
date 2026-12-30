<p align="right"><a href="README.md" lang="en">English</a> · <strong>繁體中文</strong></p>

# <img src="dist/stocknexus-wiki.png" alt="StockNexus Wiki" width="420">

開源股票研究工作台：新聞圖譜、可追溯的 AI 觀點與多代理人辯論。

**[▶ 觀看英文介紹影片](https://a0665x.github.io/StockNexus-Wiki/demo/?v=13)**

## 解決什麼問題？

- **新聞太多、噪音太多。** 彙整 Google 新聞 RSS、Yahoo 新聞與 Massive 的報導，去重後在圖譜中查看同一事件有哪些來源報導。
- **報導分散，論點互相矛盾。** 讓 AI 交叉比對來源，整理哪些證據支持一個說法、哪些提出反證，以及這個說法在什麼條件下成立。
- **每次研究都要從頭讀。** 共享 Wiki（L1）依股票保留觀點、分類與引用。新證據進來時增量更新，之後仍能回看觀點怎麼改變。
- **想深入自己的研究問題。** 專題研究（L2）會取用相關的 L1 觀點與證據。例如先問「AI 需求是否改善毛利？」，之後追查資本支出時，也能沿用同一批證據。
- **看到新聞關聯，想接著追問。** 選取一篇新聞或一個 Wiki 觀點，就能請 Chat Agent 根據目前選取的內容和引用，說明這些報導為什麼有關。

## 建議如何使用

1. **用剩餘額度累積知識庫。** 當 Codex 額度快用完，或其他服務的 token 額度即將重置時，先挑一檔股票和幾篇近期新聞，執行一次 L1 增量更新。核對引用後，下次研究就能從這批觀點接著查。
2. **為自己的本機 LLM 蒐集訓練資料。** 建議從 L1 觀點著手，挑選有權再利用的來源，把每個主張、支持證據、反證與引用整理成一筆範例。逐筆對照原文確認，再保留一部分供訓練後評估。
3. **用辯論擂台（Arena）查證有疑問的新聞。** 把報導的結論改寫成可檢驗的問題，例如「星艦第 16 次試飛會改變 SpaceX 到年底的前景嗎？」先比較正反雙方的結辯，再打開評審報告《The Arena Ledger》，查看哪些主張仍缺乏證據。

**LLM Wiki · 3D 新聞關聯圖 · Arena 辯論過程 · 評審報告**　左右滑動瀏覽，點圖查看原尺寸。

<pre><a href="dist/webui_1.png"><img src="dist/webui_1.png" width="410" alt="LLM Wiki 中的 NVDA 觀點、引用與分類時間軸"></a>  <a href="dist/webui_2.png"><img src="dist/webui_2.png" width="410" alt="NVDA 的 3D 新聞關聯圖與選取的新聞"></a>  <a href="docs/media/arena-closing.jpg"><img src="docs/media/arena-closing.jpg" height="206" alt="星艦第 16 次試飛辯題進入第四輪，正反雙方進行結辯"></a>  <a href="docs/media/arena-ledger.jpg"><img src="docs/media/arena-ledger.jpg" height="206" alt="評審報告《The Arena Ledger》呈現投票結果與八項主張的判定"></a></pre>

[![原始研究流程示意圖；點圖開啟互動資料流。](docs/media/stocknexus-architecture-zh-TW.png)](https://a0665x.github.io/StockNexus-Wiki/guide/#dataflow)

點圖即可線上查看互動資料流與操作位置，不需要安裝或啟動本機服務。

## 快速啟動

在 Linux 主機準備 Git、Bash、Python 3.10+、Docker Engine 和支援 `up --wait` 的 Docker Compose。先啟動 Docker，確認目前帳號能執行 `docker info`。瀏覽器需支援 WebGL。

```bash
git clone https://github.com/a0665x/StockNexus-Wiki.git
cd StockNexus-Wiki
./run.sh up
```

沿用預設的 `data/` 或依提示選擇儲存位置，確認啟動後開啟[本機工作台](http://127.0.0.1:8765/)。Docker 固定使用 8765。可用 `./run.sh status` 檢查服務，用 `./run.sh down` 停止並保留資料。

**第一次搜尋**可輸入 `NASDAQ:NVDA`，選最近一週，只勾 Google 新聞 RSS，再按搜尋。新安裝的資料庫是空的。Google 和 Yahoo 地區新聞可透過 Google RSS 取得，只有 Massive 需要 API key。

**使用 Chat、AI 整理或選取主機資料夾**時，請在同一台主機安裝 Node.js 20+ 與 npm，回到專案根目錄執行下列指令。只選資料夾或已登入 Codex 時可跳過登入。Docker 映像已內含解析 PDF 所需的 Poppler。

```bash
./run.sh chat setup
npx --no-install codex login
./run.sh up
./run.sh chat status
```

確認看到 `Chat: running`，再重新整理工作台。若只要單次上傳，展開「從其他裝置匯入檔案」並取消勾選「持續監測服務主機資料夾」即可。

**Codex 模型**依主機登入帳號的可用清單顯示，Chat、Wiki、Project、文件與 Arena 共用這份清單。拉取新程式碼後執行 `./run.sh up` 並重新整理頁面。若啟動時提示 Codex 版本不符，請等工作完成後執行 `./run.sh chat setup`，再執行 `./run.sh up`。主機快取五分鐘，到期後下次讀取會重新查詢。可直接查看[本機模型清單](http://127.0.0.1:8765/api/wiki/models)，不會觸發模型推論。

## 研究一檔股票

1. **探索新聞。** 選擇股票與日期範圍，在 3D 圖譜點開報導，就能查看連線依據與新聞原文。
2. **整理共享觀點（L1）。** 開啟同一檔股票的 **LLM Wiki**，按「開始整理」。每個觀點保留引用及修訂紀錄。圖譜模式可用 1、3、5 或 10 個 worker 分領不同新聞樹，展開進度就能查看各自正在處理哪一棵。
3. **檢查觀點。** 用分類篩選找出觀點群，點開節點查看陳述、事件與引用，再回到支持或反駁這個觀點的新聞原文。
4. **建立專題研究（L2）。** 開啟「研究問題 · L2」，例如問「哪些報導支持或反駁『資料中心需求正在改善利潤率』的說法？」系統會從指定期間的 L1 觀點與證據整理答案。
5. **在同一張圖比較。** 切換 L1、L2 或 L1+L2，從研究結論沿著引用回到共享觀點與原始報導，也可以在右側 Chat Agent 繼續追問。
6. **保存與持續追蹤。** 選「固定快照」保留當次研究，或選「持續追蹤」跟進後續證據，查看不同版本之間的變化。

## 資料與工作延續

- 新聞與 Wiki 依股票存入本機 SQLite，保留來源、關聯與修訂紀錄。
- 調整顯示數量、切換來源或重開頁面時，新聞圖譜可從快取載入先前的結果。
- 可儲存新聞圖譜快照、匯出圖譜 JSON，或將 Wiki 匯出成 Markdown 分享。已儲存的 Chat Agent 對話也能重新開啟。

## 匯入自己的文件

1. 在頂部 **3D 客製化文件**，用左側專案下拉選「＋新增專案」，命名後選擇**服務電腦上的資料夾**。以後從同一選單開啟既有專案。其他裝置也可上傳 PDF、TXT 或 Markdown，但單次上傳不會持續監測遠端資料夾。
2. 確認新增、修改與待移除項目，選模型與處理設定，按**開始／更新文件圖**。文件知識樹與跨段落、跨 PDF 的語意關聯逐批建立；不會自動啟動 Wiki。
3. 切到頂部 **LLM Wiki → Project → L1**，選同一專案，再明確開始整理文件通用觀點。已完成文件可先使用；Project 分類與新聞分類各自維護。
4. 切到 **L2**，輸入問題，可勾選既有新聞 L1 的特定成果版本。按**開始研究 L2**後，以 Project L1 加上所選新聞 L1 擷取線索。新聞引用固定，不自動替換、不回寫原新聞 DB。
5. 點文件根、章節或段落來選整樹、分支或探索範圍，查看原文，再到右側 **Chat Agent** 追問。討論範圍包含明示的跨 PDF 探索節點。

每個 Project 的原件與成果獨立管理。服務會偵測來源變更並列出待處理量，使用者明確開始後才執行 AI。新增與移除不會靜默覆蓋新聞資料庫。頂部背景狀態會依使用活動、執行中工作與閒置狀態調整查詢頻率；它不代表系統正在偷偷啟動新的 Wiki 整理。

進階匯入仍可使用 [JSONL 文件匯入 skill](skills/stocknexus-document-import/) 與 [匯入格式說明](spec/DOCUMENT_IMPORT.md)。這是既有資料匯入途徑，日常 PDF 研究以 Project 流程為主。

## 讓自己的 Agent 透過 HTTP 操作

服務啟動後，把[英文純文字 API 說明](http://127.0.0.1:8765/docs/agent.txt)、[操作流程清單](http://127.0.0.1:8765/api/agent/workflows)與 [OpenAPI 規格](http://127.0.0.1:8765/openapi.json)交給 Agent。三者都能直接用 HTTP 讀取，無需執行 JavaScript。[Agent 操作指南](docs/AGENT_API.md)提供可直接執行的 HTTP 範例、工作追蹤方式、模型使用說明與隔離測試。

```text
請使用 http://127.0.0.1:8765，讀取 /api/agent/workflows 與 /openapi.json。
先從目錄確認 NASDAQ:NVDA，再依 evidence 流程整理最近七天的既有研究。
列出原始新聞連結、L1 引用、已保存的 L2 run ID，以及資料缺口。
這次僅查本機資料，不下載新聞、不更改設定、不啟動工作或呼叫模型。
```

## 用 AI Agent 操作內附技能

在能讀取本機檔案、連到 StockNexus 服務的 AI Agent 中開啟這個 repo，再貼上下列提示詞。範例會指定要讀的技能檔，不必另外安裝 skill；股票、服務網址與資料夾路徑請換成自己的設定。線上操作導覽只供示範，不會執行提示詞或存取你的本機資料。

| 技能 | 適合做什麼 | 使用前需要 |
| --- | --- | --- |
| [stocknexus-research-api](skills/stocknexus-research-api/SKILL.md) | 查詢已快取的股票新聞、相關報導、股價與既有 L1／L2，附日期及引用 | 已啟動服務，且已收集相關資料；缺資料時回報，不自動補抓 |
| [stocknexus-document-import](skills/stocknexus-document-import/SKILL.md) | 產出並驗證 `records.jsonl`，保留文件階層及有原文依據的內容關聯 | 本機來源檔案；準備匯出檔不需服務。PDF／Word／OCR 需 Agent 環境有對應擷取工具 |

**查詢既有研究證據——貼到外部 AI Agent：**

```text
請先讀 skills/stocknexus-research-api/SKILL.md 並依照操作。
服務為 http://127.0.0.1:8765，請從目錄確認 NVIDIA 的完整股票識別。
整理最近 7 天已快取的新聞與可取得的股價變化，
並比較既有 L1 觀點、已儲存 L2 研究中的支持與反對證據。
列出觀察期間、來源日期、原文連結與觀點／修訂 ID。
區分舊研究的證據截止時間與較新的報導；資料缺口請明示。
這次只讀既有資料，不補抓新聞、不啟動模型工作、不儲存新研究。
```

**準備文件匯入——貼到外部 AI Agent：**

```text
請先讀 skills/stocknexus-document-import/SKILL.md 並依照操作。
將 /path/to/research 整理成 /path/to/export/records.jsonl。
保留原始檔案、資料夾與章節階層，以及頁碼或行號。
未知發布日期保持未知；只加入有原文支持的內容關聯，附理由與位置，
並列出無法讀取或略過的檔案。
執行內附驗證工具，交付通過驗證的檔案與涵蓋範圍摘要。
這次只準備匯出檔，不匯入 DB，也不產生 L1／L2 觀點。
```

這個進階 JSONL 途徑使用[本機匯入頁](http://127.0.0.1:8765/documents)：選檔後先「只預覽」，再確認匯入。它建立的是文件集合，不會建立或持續監測 Project 資料夾；需要 Project 時，使用 **3D 客製化文件 → 新增專案**。

**討論已選取的內容——先點選圖譜節點，再貼到工作台右側 Chat Agent：**

```text
請說明目前選取範圍內的內容為什麼有關聯，先列出範圍與資料日期。
比較支持與反對證據，附原始段落或新聞引用。
區分報導中的事實與推論，並指出缺少哪些證據。
```

## 延伸文件

[啟動與服務指令](spec/RUNTIME.md) · [資料合併與備份](spec/DATA_MERGE.md) · [Wiki 與研究層](spec/RESEARCH_LAYERS.md) · [API](docs/API.md) · [專案地圖](spec/PROJECT_MAP.md)
