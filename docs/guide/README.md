<p align="right"><a href="README.en.md" lang="en">English</a> · <strong>繁體中文</strong></p>

# StockNexus 操作導覽

[開啟線上互動教學](https://a0665x.github.io/StockNexus-Wiki/guide/#dataflow) · [資料流靜態圖](media/dataflow.svg) · [回專案 README](https://github.com/a0665x/StockNexus-Wiki/blob/main/README.zh-TW.md)

線上導覽由 GitHub Pages 提供，不需要安裝或啟動本機服務。GitHub README 的原始示意圖連到這裡，互動功能在導覽頁執行。本機工作台仍可開啟 `/guide/`；也可直接用瀏覽器開啟本資料夾的 `index.html` 離線閱讀，不需要模型或網路連線。

點左側步驟或上／下一步，左邊看全頁截圖的參數框，右邊看同一位置的放大畫面。可用「＋／−」縮放、捲動細節，或按「放大整張畫面」。頂部「資料如何流動」開啟可探索的 Archify 圖，點節點回到相關操作步驟。右上語言連結可切換繁中／English，保留目前步驟或資料流頁；兩種語言各有對應的實際介面截圖。

## 操作與資料邊界

| 位置 | 可調整或執行 | 影響 |
| --- | --- | --- |
| 客製化文件 → 專案下拉 | 新增、開啟、選資料夾 | 同步到獨立 Project；先列待處理量 |
| 處理設定 | 工作池 1–10，預設 5；跨文件核對；候選數 | 下一次文件圖處理使用；不是每 PDF 一個 worker |
| 處理模型與開始按鈕 | 確認新增、修改、待移除後啟動 | 建立文件語意圖；不自動建 L1 |
| 文件知識樹 | 色帶停留、展開逐檔進度 | 斜線＝完成；點狀＝未完工；純色＝本次新增 |
| 多層探索、星系光暈 | 層數、分支、跨 PDF、亮度等 | 探索改選取／討論範圍；光暈只改顯示；不呼叫 AI |
| 原文與關聯、Chat Agent | 檢查兩端引文、選樹與提問 | 共同主題不是支持／反證；送出問題才使用模型 |
| LLM Wiki → Project → L1 | 選已完成文件、模型、開始整理 | 文件的通用觀點與 AI 分類，與新聞分類分開 |
| LLM Wiki → Project → L2 | 問題、可選新聞 L1 版本、開始研究 | Project L1 + 所選新聞 L1；固定引用、不回寫來源 DB |
| 3D news → 搜尋／關聯設定 | 股票、搜尋日期、時間／相似度規則 | 維護股票新聞與連線；與 Project 文件圖獨立 |
| LLM Wiki → 新聞 | 股票、整理範圍、模型、開始整理 | 新聞 L1；成果可被 Project L2 引用 |

## 截圖與驗證範圍

- 截圖來自實際應用程式與 Chromium，介面分別使用繁體中文與 English，視窗為 1600 × 1000。
- PDF、新聞、模型回覆全部是隔離的教學 fixture。沒有複製個人 PDF、正式 DB、帳號或金鑰；不宣稱真實模型驗證。
- `media/captures.json` 與 `media/en/captures.json` 記錄來源程式 revision、每張截圖的元素 selector、位置與尺寸。`captures.js`／`captures.en.js` 是同一資料的離線載入版本。
- 檔案路徑出現的 `/tmp/stocknexus-guide-*` 是教學環境，不是使用者應填的路徑；「教學模型」也不是必須安裝的產品模型。
- `dataflow.html`／`dataflow-en.html` 是 Archify 原生輸出，未手動改寫生成內容；候選規格與精簡驗證記錄在 `source/`。它負責資料關係，外層 `index.html` 負責操作步驟與截圖放大。

## 更新教學

GitHub Pages 使用內建分支發布，以 `main` 的 `docs/` 為來源。推送到 `main` 後，線上 `/guide/` 教學會自動更新；`docs/.nojekyll` 保持檔案為靜態內容。網站包含公開教學、參考圖片及 API 文件，不發布應用程式、個人資料庫或模型服務，也不需要額外發布分支或自訂工作流程。

在專案根目錄執行（需要 Chrome／Chromium、`websocket-client`、`pdftotext`，與現有 browser BDD 相同）：

```bash
python scripts/capture_operation_guide.py --language zh
python scripts/capture_operation_guide.py --language en
python -m unittest discover -s tests -p 'test_operation_guide.py'
PYTHONPATH=.:tests python tests/browser_operation_guide.py --language zh
PYTHONPATH=.:tests python tests/browser_operation_guide.py --language en
```

截圖會重建在 `docs/guide/media/`；腳本只使用暫存 SQLite 與 PDF。修改流程時，同步維護 `steps.zh-TW.js` 與 `steps.en.js` 的步驟文案，再重新跑瀏覽器驗證。導覽是唯讀教學，沒有啟動 AI 或操作正式 DB 的按鈕。

README 預覽圖由實際導覽頁截取；不應手工修圖去宣稱介面存在未實作的功能。若要更新 Archify 圖，依 `source/dataflow.json`／`source/dataflow-en.json` 的宣告輸出路徑重新 finalize，複製輸出後重新匯出 SVG、更新驗證記錄。
