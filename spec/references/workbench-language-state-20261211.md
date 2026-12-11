# 2026-12-11 — Wiki 與四個主頁的非同步語系

## 症狀與原因

英文工作台切換 News、客製化文件、Wiki、Arena，Wiki 還在讀取時可能留下中文。
隔離 HTTP／Chromium 測試確實重現：英文按鈕旁仍顯示「正在讀取已保存的 Wiki 圖譜…」。
`dist/wiki-view.js` 原先保存已翻譯字串；`translate()` 沒有重繪狀態，工作完成時還會恢復開始時的按鈕文字。
開始整理的計時器同樣捕捉舊語言；沒有待辦時直接顯示服務回傳的中文 `message`。

首次掛載 Project 另有時序問題：`dist/document-shell.js` 先展示中文 HTML，
`dist/projects.js` 等資料目錄及模型讀取完才執行 `localize()`。
測試延遲 catalog 回應後可看到尚未翻譯的專案下拉選單。

## 現行契約與修正

- `AtlasI18n` 仍是 UI 語言唯一來源；切換頁面不重設偏好，也不修改生成保存語言。
- Wiki 狀態保存可重新呈現的訊息與 error／working 狀態。讀取中、等待、成功、已知錯誤與計時文字均依當下語言顯示。
- 非同步按鈕保留工作識別；切語言會更新 busy 標籤，完成後恢復目前語言的標籤，不寫回舊文字。
- 沒有待辦使用對應狀態的雙語 UI 文案；已知逾時／預設錯誤保留雙語模板。未知服務診斷保留原文。
- 套用設定提示也隨語言重繪；切股票或開始修改設定會清除舊錯誤提示。
- Project 範本在腳本完成初次本地化前隱藏，顯示當下語言的載入提示；本地化不再等待 catalog／models。
- 原文、引用、使用者題目與已保存模型內容不自動翻譯；其中文不等於 UI 語言殘留。
- 未改 API 協定、分類、選取範圍、模型流程、資料庫或背景確認頻率。

## BDD 與驗證

`tests/browser_workbench_language.py` 使用實際 HTTP 資產、暫存 SQLite 與獨立 Chromium profile。
Wiki 狀態／圖譜／Markdown／研究目錄由實際 Handler 回應；待處理 worker、延後的 plan／noop／apply、逾時以可控 transport 測試順序。
Arena 使用 `tests/arena_journey_bridge.mjs` 的實際橋接協定與隔離 adapter，不呼叫外部模型。

| Given / When | Then |
| --- | --- |
| 中文 Wiki 狀態讀取未完成，切英文 | 載入提示立刻英文；回應後仍英文 |
| worker 等待模型，切到其餘三頁再回 Wiki | worker、進度、提示沿用英文，沒有改變 UI 偏好 |
| 英文首次開啟文件頁，catalog 尚未回應 | Project 控制列與下拉選單已英文，不暴露中文範本 |
| 中文匯出中切英文，較晚收到 Markdown | busy、完成提示及恢復按鈕皆英文；匯出請求語言不被追溯修改 |
| 讀取逾時後切英文 | 已知錯誤重繪為英文，保留 error 狀態 |
| 整理前核對已開始計秒，改英文 | 階段與秒數單位一致；no-op 回應不注入中文 |
| 套用設定尚未完成，改英文 | 對話框提示與完成提示皆英文 |
| 開啟 L2 研究 | availability、lenses、runs、taxonomy 正常接通，控制列英文 |

初次 Wiki 載入案例修正前失敗；修正後 14 個可見文字檢查點通過，另驗證 Project 下拉、Arena iframe 語言及英文連線按鈕、沒有 JS 錯誤或主頁 API 失敗。
`tests/browser_chat_language.py` 的初始偏好注入限制於頂層：不能在延後建立的 Arena iframe 再次寫入舊語言，造成測試自己重設應用程式。
原有 Chat 語系生命週期測試保留原文、重連、跨視窗與晚回應的驗證。

API 回歸：`test_api`、`test_context_api`、`test_agent_workflow`、`test_server.HTTPTests`、`test_arena` 共 38 測試通過。
DOM 回歸涵蓋 Wiki polling、證據鏈、Project Wiki mode、Arena board language；另外 7 組 Project DOM 測試通過（入口、上傳、選取、進度、總覽與渲染恢復）。
實際 8765 只讀檢查：status、capabilities、tasks、Wiki status/models、Project catalog、Context catalog、Chat status/models、Arena catalog/runs 均為 HTTP 200；Wiki bridge ready。
Arena 的 Codex／Ollama 顯示 available；Claude／Gemini 未設定，不能宣稱已連線。`/api/arena/status` 並非定義路由，應讀 catalog／runs。

邊界：未逐一呼叫所有寫入 API，未發起真實模型、搜尋或辯論。此驗證證明已涵蓋介面與服務整合，不保證每個外部供應商或任意原始錯誤文字都會雙語化。

相關前例：[Chat 語系與重連](lesson-20261106-language-runtime.md)。維護入口：[PROJECT_MAP](../PROJECT_MAP.md)。
