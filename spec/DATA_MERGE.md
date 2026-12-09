# 跨電腦資料合併

入口：專案根目錄 `merge_data.sh`（Python 標準函式庫，無須 npm、網路或模型）。來源接受 **data、graph、llm_wiki 或單一股票目錄**；目標可為 data、graph／llm_wiki 分類目錄或對應單股目錄。資料夾層級以標準檔案／目錄名稱辨識。使用可讀取相同 DB 格式的專案版本。

```bash
# 步驟 1　加上 --dry-run，只預覽，不寫入目標資料庫。
./merge_data.sh --from ../incoming/data --to ./data --dry-run

# 步驟 2　確認預覽後，保留相同來源及目標，移除 --dry-run 再執行，才會正式合併。
./merge_data.sh --from ../incoming/data --to ./data
```

Docker／Python 服務與網頁可保持開啟，不需為合併重啟。先在頁面停止欲合併股票的 Wiki 工作／持續維護；工具在鎖內檢查 active jobs 與 enabled/catch_up，忙碌時拒絕，避免兩套寫入交錯。正在搜尋若持有 DB 寫入鎖，可等它完成後重試。腳本不幫使用者關服務或偷偷啟動模型。來源可用 SQLite backup 取得一致副本；不要直接搬正在寫入的主檔而漏掉 WAL。來源若仍在線，工具以 SQLite backup 讀取各資料庫的一致快照；各 DB 之間不是同一瞬間的全域快照。

## 合併範圍

- `graph/<ticker>/news-atlas.sqlite3`：新聞、查詢 membership／來源、涵蓋紀錄、抓取嘗試、分類、圖譜快照及其文章／連線。若含已知 daily_prices／price_downloads 表亦處理。
- `llm_wiki/<ticker>/wiki.sqlite3`：股票 Wiki 的引用文章、節點、連線、版本、抽取與工作紀錄。股票識別必須符合資料夾股票代號。舊版 research/<hash> 亦可作為匯入來源；舊目標需先啟動新版遷移。
- `graph/<ticker>/news-atlas.sqlite3.prices.sqlite3`：股價查詢快取條目。相同 key 但內容不同仍遵循下方衝突策略，不合成兩個價格序列。
- 不搬 `private/`、金鑰、登入、socket、log、圖譜／配對快取、其他未知檔案。可重建快取保留目標現狀。
- 目前只識別上述標準檔名；自訂 NEWS_ATLAS_DB 檔名須先建立標準名稱的備份匯入包。未知資料表、較新 user_version、不同欄位結構、view／trigger、巢狀或相同路徑、DB symlink 都會拒絕。

## 去重與衝突

1. 新聞按 provider + id；Wiki 按穩定節點／連線／revision ID 去重。相同內容不重做，也不呼叫 LLM。
2. 同主鍵但內容不同，不猜哪份是真：保留目標有效內容，來源衝突內容寫入同 DB 的 `merge_conflicts`，並保有完整來源備份。報告提供衝突數；衝突資料不會自動作為已確認新聞或模型結論呈現在圖上。
3. Wiki 版本重新對應，`merge_versions` 保存來源對應，支援同一包重複匯入及 A → B → A。既有目標歷史不改寫；新增知識的 available_at／版本建立時間採匯入時間，原時間保留在來源備份。引用文章 ID／引用字句與節點識別不改寫。
4. 抓取嘗試等整數流水號以內容去重並重配 ID；`merge_records` 保存對應。快照同 ID 但內容不同時另建穩定匯入 ID，子文章／連線一併對應，避免混入另一份快照。
5. 保留目標 Wiki 設定；新股票帶入來源設定但關閉 enabled/catch_up。來源 queued/running 工作改為 interrupted，不會匯入後偷偷啟動。review evidence_epoch 不能跨電腦當成已複查證明，新匯入項目設為 0。
6. 匯入來源呼叫帳本後，daily_calls 可能包含別台的呼叫；此計數不是目前電腦或帳號週用量。

因此這是「資料取聯集、重複去除、衝突另存」，不是把所有矛盾內容強行變成一份真相。同鍵資料碰撞可由報告／SQLite 排查 `merge_conflicts`。不同修訂對同一命題提出相反結論時，兩份觀點均可保留，語意比對見下節。

## 寫入、備份與復原

先對所有 DB 建立一致快照、在暫存副本合併並驗證。既有目標 DB 持有寫入鎖；有 active Wiki 工作或開啟維護時拒絕。任何預檢失敗不修改目標資料內容。

正式寫入前，完整備份到目標：

```text
.merge-backups/<時間-識別碼>/
  before/       # 修改前既有的各個資料庫
  source/       # 本次來源一致快照
  report.json   # 每個 DB 的新增／重複／衝突數與已提交清單
```

**每個 SQLite DB 個別原子提交，不保證跨檔案一次提交。** 若斷電或磁碟錯誤導致部分完成，查看報告後可再次執行相同合併（去重），或停服後用 `before/` 復原已存在的資料庫。新建資料庫沒有 before 副本，完整回復需依報告移除本次新增者。還原時必須處理舊 WAL/SHM，不能直接在運作中的 DB 上覆蓋檔案。工具不自動做具破壞性的復原。

## 驗證

`python -m unittest discover -s tests -p test_merge_data.py -v`：兩端不相交／重疊資料、衝突保存、重複及來回匯入、Wiki 版本／引用、快照 ID 衝突、整數 ID 碰撞、新股票停用、活躍目標拒絕、壞引用預檢、備份、dry-run、未知格式與價格條目。

## 按資料夾選取股票

```bash
# 只合併 GOOGL 到本地 data（其他股票不動）
./merge_data.sh --from ../incoming/data/llm_wiki/GOOGL --to ./data --dry-run
./merge_data.sh --from ../incoming/data/llm_wiki/GOOGL --to ./data

# 合併所有 Wiki，不碰新聞主 DB
./merge_data.sh --from ../incoming/data/llm_wiki --to ./data/llm_wiki

# 單股直接對單股
./merge_data.sh --from ../incoming/data/llm_wiki/GOOGL --to ./data/llm_wiki/GOOGL
```

整個 data 來源仍合併新聞主 DB 與全部 Wiki。單股目錄包含該 Wiki 引用的新聞版本，可獨立閱讀；它不含原新聞主圖的完整搜尋 memberships。不同交易所同 ticker 會拒絕合併，避免混淆。

## Graph 層級辨識

```bash
./merge_data.sh --from ../incoming/data/graph/GOOGL --to ./data --dry-run
./merge_data.sh --from ../incoming/data/graph/GOOGL --to ./data

# 其他範圍的預覽範例
./merge_data.sh --from ../incoming/data/graph --to ./data/graph --dry-run
./merge_data.sh --from ../incoming/data --to ./data --dry-run
```

來源以 DB 檔名、股票 metadata 及標準目錄推導；目標以現有內容和 graph／llm_wiki／ticker 名稱辨識。不存在且無標準名稱的目標預設為 data 根。graph 不能送入 llm_wiki，多股不能送進單股，股票名稱不符會拒絕。無法判定的非標準混合布局會拒絕。

舊版根 news-atlas.sqlite3 可作來源，保守匯入 graph/_unassigned（不猜 RSS 股票）；舊目標需先啟動新版遷移。之後明確 ticker 搜尋會按完整 query key 重用未分類文章與覆蓋紀錄。詳見 [GRAPH_STORAGE.md](GRAPH_STORAGE.md)。

## 開著頁面合併後會看到什麼

`./run.sh up` 成功後會印出上述預覽／正式合併範例，使用實際啟動資料路徑及可含空格的 shell 引號。將 `../incoming/data` 換成收到的資料夾路徑（相對或絕對）；已選其他磁碟時以印出的 `--to` 為準。

Wiki 開啟時隨操作與工作狀態自適應重讀股票目錄，例行讀取最短 30 秒，長時間閒置可延至 3 分鐘；聚焦股票選單可立即刷新。隱藏且沒有工作時暫停，回到分頁補查。詳見 [自適應背景確認](references/adaptive-background-checks.md)。新股票加入下拉選單，已選股票的最新版本會刷新；固定歷史版本仍維持原選擇。模型、日期、選取與 News runtime 不因目錄更新被重設。新匯入股票不會自動搶走目前畫面。

若只匯入新聞 graph 而沒有 Wiki，新資料可用對應股票／範圍從 DB 查詢；不會憑空新增一個「已建立的 Wiki」。目前 News 圖譜保留原探索狀態，需重新載入／查詢才能納入新文章；這與 Wiki 股票目錄自動更新是兩種行為。

`tests/browser_live_merge.py` 在隔離的真實 HTTP 服務與 Chrome 上執行實際 CLI dry-run／合併，驗證新股票出現、既有版本更新、選擇與新聞圖譜保留及無模型呼叫。

## 研究層相容補充（2026-11-07）

新增 research_objects/lenses/jobs 可合併，活動研究工作也會阻止目標寫入。來源 captured_at 在新機器以匯入時間保存；已存在的相同 revision 保留本機時間。匯入前逐一核對引用 span／原文／hash、node ID 與版本外鍵。已重現並修正「匯入來源沿用舊取得時間」的歷史污染；程式開庫也拒絕未知較新 schema，不能重設 user_version 掩蓋不相容。

研究 snapshot 自含證據，私人 L2 封存於 imported owner，不能自動冒充本機 local owner。目標 taxonomy 沿用；完全相同定義的模型 classification 可映射重用，不相容者保留原版，待使用者明確補足；來源撤回事件在本機匯入時才開始可見。完整邊界與回退見 [RESEARCH_LAYERS](RESEARCH_LAYERS.md)。

模型分類補充：匯入的 taxonomy／assignment 原版封存；只有整份 term 定義與 alias 相同，才將模型 assignment 映射至本機 taxonomy revision 並記錄來源 revision，首次可見仍以本機匯入時間為準。重複合併不重複 assignment，不相容定義不覆蓋本機政策。


## 合併後的觀點比對

在「LLM Wiki → 觀點比對」依文字搜尋，選取兩筆已保存的 L1 修訂或 L2 claim，再按「使用模型比對並另存摘要」。由此版首次匯入的 L1 會標出 imported；較早未記錄來源的修訂只顯示版本。每筆 L2 顯示 local 或 imported，帶原 run、研究問題、時間窗、精確 L1 前提及引用。雙方可都是 L1、都是 L2，或各一筆。資料夾名稱或 imported 標記不能識別作者身分。

模型依命題、時間、適用條件與證據提供「可合併摘要」「同命題有分歧」「適用範圍不同」或「證據不足」。相近時以一份摘要閱讀，矛盾時並列兩方理由。提出相近或矛盾的判讀，須引用雙方快照內的證據 ID。結果可在比對紀錄重開。兩份原始資料與既有 graph、L2 lens 保留，匯入與搜尋候選均不會啟動模型。比對目前由使用者指定兩筆，沒有背景全圖相似度掃描。

針對相同輸入、模型與推理深度，重複提交會重用工作或已保存結果。模型失敗或引用不存在時，工作可重試。SQLite 主鍵碰撞保留在 merge_conflicts，未通過資料層驗證的內容不會交由模型裁決。
