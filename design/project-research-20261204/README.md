# Project research pools — 2026-12-04

Project 文件池已實作並部署。指定資料夾已唯讀連結、同步 7 份 PDF（33,401,269 bytes），目前 7 份待處理、尚未建立 L1 或執行真實模型。入口：[stock_update_deck](http://127.0.0.1:8765/projects?project=42BE699BB8B64833A944)。[設計與 24 項 BDD 契約](../../spec/references/project-research-pools.md)。

## 驗收結果

| 層級 | 結果 | 證據與邊界 |
| --- | --- | --- |
| 後端回歸 | 122 項通過（103 核心＋19 API） | [checks.json](checks.json)；真實暫存 SQLite／檔案，外部模型 fixture |
| 介面事件 | 7 組通過 | Project 選取競態 1 組、共用工作台 3 組、文件隔離 3 組；實際介面程式於 jsdom 執行 |
| Project 瀏覽器 | 5 個驗收點通過 | [report.json](report.json)；4 條主要旅程及主工作台 Wiki 整合 |
| 原文件瀏覽器 | 5 個驗收點通過 | [legacy/report.json](legacy/report.json)；保留原集合、純文件與混合 Wiki |
| 正式服務唯讀驗收 | 通過 | [live-browser.json](live-browser.json)；7 份原件／待處理、模型選單可用，沒有寫入請求或 JS 錯誤 |
| 部署與隔離 | 通過 | [deployment.json](deployment.json)；健康容器、原 data 掛載、來源唯讀、服務內容比對、14 個既有 DB 邏輯指紋不變 |

[執行命令與環境需求](../../spec/TESTING.md)。7 組介面事件已重跑；測試紀錄使用 Node 24.22.3、jsdom 31。BDD 的 24 項需求映射到 12 個 Project 服務測試，另有 2 個 HTTP 邊界測試；不是 24 條獨立瀏覽器測試。新增 API 文件的檢查結果另記於 checks.json。

正式資料驗證以唯讀 SQLite transaction 逐行 `iterdump()` UTF-8 串接（不加分隔符）計算 SHA-256。首次複驗誤用換行分隔造成 14 個指紋皆不符；改用原始基準的相同序列化方式後全部一致，沒有修改基準或資料。此比對涵蓋新聞、文件、股票 Wiki 及既有混合 Wiki，並非只比較檔案時間戳。[部署前基準](data-before.json)。

## 畫面

正式 Project 已同步、等待使用者按更新：

![正式 Project：7 份 PDF 待處理](live-project-seven-pending.png)

以下為隔離測試資料，不是真實公司分析結果：

| 驗收點 | 畫面 |
| --- | --- |
| 建立、7 PDF、L1、整池 L2 | [01](01-create-seven-pdfs-update-l1-and-project-l2.png) |
| 多公司來源及顯示篩選 | [02](02-mixed-company-sources-filter-without-mutation.png) |
| 增量更新及下次待處理 | [03](03-incremental-changes-and-next-batch-survive-view-switch.png) |
| 取消、切 Project、重試及窄螢幕英文 | [04](04-cancel-switch-project-retry-and-responsive-english.png) |
| 主畫面 Wiki 保留 Project | [05](05-main-workbench-wiki-keeps-project-context.png) |

## 已驗證的行為與限制

自動同步不執行 AI；明確更新固定輸入，取消、錯誤或重啟保留完整舊成果。新檔留待下一次，重複內容不增權；原件引用可追溯。Project 可讀多個既有新聞來源並產生自己的 L1／L2，不改寫股票 Wiki。未知日期不補成匯入日；期間 L2 的背景證據另外標示。

實際服務目前列出的可用新聞來源為 GOOGL、NVDA，沒有替這個 Project 勾選來源。Tesla／SpaceX 的混合案例使用隔離 fixture，不能解讀成正式環境已抓取兩家公司新聞。缺少來源時顯示缺口，仍可分析自己的文件。

文件圖保存原文階層；語意通用關聯由 L1 模型建立。真實模型對這 7 份 PDF 的語意品質尚未驗證。每檔上限 64 MiB，每次上限 10,000 個證據段落／文章。來源每 2 秒補掃並等待穩定；瀏覽器上傳不代表持續監測遠端電腦。內部成果副本尚無自動清理，L2 過期提示採整池保守判定。僅驗證 Chromium，未宣稱其他瀏覽器皆已驗收。
