# 操作導覽與 README（2026-12-09）

使用者要從資料流與工作流理解「哪個頁面的哪個參數」，並同時看整頁與局部放大。GitHub README 不執行互動腳本，所以使用靜態預覽＋`/guide/` 獨立互動教學；不把 screenshot tour 偽裝成新的工作台介面。

## 行為契約

- 繁體中文／English 各 17 個步驟，涵蓋 Project 建立與選資料夾、處理設定、開始、處理中／完成、多層探索、光暈、原文、Agent、Project L1、L2 新聞版本／問題／結果，以及新聞搜尋／關聯／Wiki。
- 中英切換保留目前步驟或資料流模式，並載入該語言的實際截圖及原生圖；每步同時顯示全頁位置框、可縮放及捲動的參數細節、動作、資料變化與執行邊界。支援固定 URL hash、上一／下一步及鍵盤操作；完整圖片使用原生 dialog。
- Archify 原生資料流保留獨立文件圖、Project L1、新聞 DB／L1 與 L2 引用流向；節點連回對應步驟。自訂截圖介面與原生圖分別驗證，不修改生成器輸出。
- 圖片是真實 UI 搭配暫存教學 PDF、SQLite 與固定模型回覆，明示非真實模型驗證。禁止放入正式 PDF、帳號與金鑰。兩種語言各自的 `captures.json` 記錄截圖位置與來源 revision。
- 導覽沒有 `/api/` 呼叫，不能開始模型、改寫 DB 或更改使用者參數；服務的 `/guide/` 僅提供 `docs/guide/` 內靜態資產，拒絕路徑穿越及越界符號連結。
- 2026-12-14 起，中英文 README 在原架構示意圖上方以單列並排顯示 `dist/webui_1.png`（LLM Wiki）與 `dist/webui_2.png`（3D 新聞圖）。窄螢幕可橫向捲動，兩張預覽各連自己的原圖。原架構圖仍連到 GitHub Pages 的對應語言互動資料流，無需本機服務。完整操作步驟與參數留在導覽內。原始示意圖是歷史視覺概覽，目前細節以互動資料流與文字規格為準。
- 2026-12-11 使用者指定線上閱讀入口，取代原先僅連到 localhost 的做法。GitHub Pages 使用內建分支發布，來源為 `main:/docs`；推送 `main` 後自動更新，不建立額外發布分支或自訂工作流程。`docs/.nojekyll` 確保靜態檔案直接發布。繁中入口為 `https://a0665x.github.io/StockNexus-Wiki/guide/#dataflow`，English 為 `https://a0665x.github.io/StockNexus-Wiki/guide/en.html#dataflow`。目前既有推送憑證不具備新增 workflow 權限，採用內建發布即可達成相同操作流程。
- HTML 仍可離線開啟，本機 `/guide/` 路由保留。Pages 發布範圍為公開 `docs/`，包含既有靜態導覽、圖表、教學截圖及參考／API 文件，不提供應用程式後端、私人資料或模型服務。

## 驗證情境

| Given | When | Then |
| --- | --- | --- |
| 任一操作步驟 | 點選左側、上一／下一步或開啟 hash | 顯示對應截圖、位置框、說明，僅一個目前步驟 |
| 全頁有參數位置框 | 點框、放大／縮小、定位 | 右側仍使用同一張截圖，定位該真實元素 |
| 完整截圖視窗 | 按 Escape | 視窗關閉、焦點回到開啟按鈕 |
| 資料流圖 | 點節點連結 | 回到對應教學，不在 iframe 內巢狀整個導覽 |
| 390／754／1024px 視窗 | 閱讀導覽 | 頁面不橫向溢出；放大細節可獨立捲動 |
| 已開操作步驟／資料流 | 切換繁中／English | 保留位置，使用對應的說明、截圖、圖表與無障礙標籤 |
| 沒有服務或模型 | 直接開 index.html | 步驟與圖片仍可離線使用 |
| 僅瀏覽 GitHub README | 點中／英原始示意圖 | 開對應語言線上資料流，不連 localhost |
| GitHub Pages 專案子路徑 | 圖表點節點、切換語言、開參數近看 | 圖表／截圖完整載入，hash 保留，不巢狀導覽、不呼叫 API |
| 教學唯讀服務 | 開圖與切換步驟 | 沒有 API／模型／DB 請求 |
| 編碼路徑穿越／越界 symlink | GET /guide/... | 回 404，不讀外部檔案 |

## 重現

- `python scripts/capture_operation_guide.py --language zh` 與 `--language en`：真實介面的教學流程與每種語言各 17 張截圖，暫存資料與固定模型。
- `python -m unittest discover -s tests -p 'test_operation_guide.py' -v`：靜態資產、截圖位置與服務存取邊界。
- `PYTHONPATH=.:tests python tests/browser_operation_guide.py --language zh` 與 `--language en`：桌面／手機、縮放、dialog、步驟跳轉、原生資料流及離線導覽。報告在 `/tmp/stocknexus-guide-check/zh/` 與 `en/`。
- 原生 Archify 規格及摘要驗證：`docs/guide/source/`；原始完整 finalize 收據保留於本機 `.archify/dataflow-operation-guide-20261209-142310/`。
