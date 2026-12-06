# Project 操作分工與資訊辯論場精簡

2026-12-05。本輪只修改前端互動、測試及 spec；既有未提交的上傳／Wiki 修正仍保留。

- 左側：專案與原件管理、LLM 模型、處理設定入口、開始／停止、進度；Project Wiki 的 L1／L2 輸入亦在左側。
- 右側：原文、引用／關聯、選定範圍與 Chat。點文件或章節以 `parent_id`／結構 `contains` 展開，段落只選自身，關聯選兩端；語意鄰接不會擴成整份其他文件。背景點擊只接受圖面內事件，避免點 Chat 清除選取。舊文件圖內的新聞節點不供文件 Chat 使用。
- 修正 Project 隱藏原文分頁後仍套用共用橫移動畫，造成 Chat 輸入框離開右側面板的問題。瀏覽器驗證輸入框的實際座標，不能只憑 DOM 文字判定可用。
- Arena 主標題、模式導覽及中英文 frame 標籤改為「資訊辯論場 / Information Debate Arena」。刪除視角工具列、動畫展示／暫停入口及拖放／黑板／圖譜提示。實際滑鼠與鍵盤相機、角色拖放、黑板編輯、書堆閱讀保留；WebGL 失敗才顯示備援編輯命題按鈕。減少動態沿用系統偏好。
- Wiki 的文件標籤改成「所選文件證據」，說明無日期背景與上傳時間的區別。本輪沒有新增事件日期推斷、逐檔 L1 排除或統一 renderer；既有可追溯段落／L1／L2 流程仍沿用。

## 驗證與邊界

8 個 Node 測試檔通過：Arena UI、controls、motion、Project selection、Projects、uploads、document scope、research workbench。Project 真實 HTTP／SQLite／Chromium 驗證見 [checkpoints](project-checkpoints.json)；模型使用隔離 fixture。讀取診斷座標後以 CDP 滑鼠點真實圖面，沒有呼叫內部選取 action。對話範圍與可見輸入框已驗證，沒有正式模型回覆品質或速度承諾。

Arena workbench（含 wheel／orbit／pan 與書堆直接點擊）、revision（八角度角色設定／事件視窗）、atelier（實體拖放、任務續作、事件佇列、黑板、減少動態及手機）通過；無正式推論請求。測試以 SwiftShader 執行，不是硬體 FPS 基準。

測試維護：舊模型連線文字斷言已更新；相機／減少動態測試等待瀏覽器實際渲染，不再假設 200ms 足夠；響應式檢查等待 ResizeObserver 收斂。

已檢視文件星系與 Chat、手機文件管理、資訊辯論場與手機辯論場截圖。本次交接依使用者要求只提交文字驗收紀錄；截圖保留在原電腦，不隨 Git 移轉。

已更新本機 Docker；[部署核對](deployment.json) 記錄唯一 healthy container、15 個 served assets 一致、tasks 空及 bridge_ready=false。現有資料掛載保留，沒有正式推論／資料遷移／commit／push。
