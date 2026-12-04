# 文件範圍與時間 BDD — 2026-12-04

隔離 HTTP／SQLite／Chromium 的實際操作；模型為可控制的 fixture，測試沒有讀寫正式資料或呼叫付費模型。原始碼基底 `9b95571` 加上本次未提交變更。

使用者隨後要求 `./run.sh up`，已成功部署並沿用原資料位置。唯一容器 healthy、Chat running，7 份前端與 4 份後端檔案符合 checkout，8 個 HTTP 檢查通過：[部署證據](deployment.json)。下方截圖仍是隔離測試，不是正式模型品質驗收。

[逐步結果與累計耗時](report.json)。最終旅程五個檢查點全部通過，並驗證純文件／混合 Wiki、無日期節點、原股票版本不變、切頁模式標示與明確匯入。下列畫面是測試資料，不是正式研究結果。

1. [預設隔離與日期說明](01-independent-import-and-time-explanation.png)
2. [背景整理中切頁](02-background-upload-survives-view-switch.png)
3. [無日期文件 Wiki](03-undated-document-wiki.png)
4. [NVDA 與文件共用研究視圖](04-mixed-view-keeps-stock-and-document-stores-independent.png)
5. [確認匯入後仍未綁定股票](05-reviewed-import-does-not-bind-stock.png)

重跑命令、其他回歸與限制：[TESTING](../../spec/TESTING.md#document-scope-and-time-bdd--december-4-2026)。設計、時間欄位及 Given／When／Then：[契約](../../spec/references/document-scope-and-time.md)。
