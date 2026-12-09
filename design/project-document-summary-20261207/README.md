# 文件知識樹狀態總覽 — 2026-12-07

文件以原圖顏色組成單一等寬分段 bar；斜線代表當前內容已可用，點狀代表尚未完工，純色代表未啟動的新文件。標示圖例與數量，500ms hover 提供檔名／階段／百分比；鍵盤與點選也可開啟。逐檔明細預設收起，保留小字進度、樹動畫、調色及原件操作。探索／光暈選單與 News 字體計算值一致。

[契約與 V01–V04 BDD](../../spec/references/project-workflow-20261207.md) · [無原文驗證摘要](verification-summary.json)

- 31 Python tests、6 Node／DOM 檔、13 隔離 HTTP／SQLite／Chromium 檢查點通過。
- 正式圖唯讀預覽及混合狀態回應 fixture 通過 8 項 UI 檢查；包含實際 500ms 停留、字型一致、三種紋理、展開明細、生長動畫及減少動態偏好。
- 未額外啟動模型。等待使用者既有的 8 文件工作完成 1,714 組關聯核對、tasks 清空後才部署，未取消或重跑。
- 8765 部署為 healthy image `d73fe146a3cc`；8 前端、4 後端檔案與 checkout 一致。部署後 8 項實際瀏覽器檢查通過，hover 實測約 501ms；14 個既有 DB／8 原 PDF 指紋不變，Project 發布、來源及工作狀態完整保留。
- 完整截圖／詳細資料留在本機 `/tmp/stocknexus-project-file-summary-20261207/`；此目錄只有文字與無原文摘要。未 commit／push。
