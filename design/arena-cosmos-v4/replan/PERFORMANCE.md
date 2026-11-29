# Arena 效能重新量測

2026-11-29；[完整原始數字、樣本環境與候選檔案 SHA-256](performance.json)。這是診斷，不是已完成的效能修正。

## 1. C 試作本身有可重現的繪製回歸

固定 Chromium SwiftShader、1600 × 1100 viewport、DPR 0.6、實際 Arena buffer 615 × 372、11 個角色。所有 `/api/` 均攔截為隔離 fixture，不呼叫 DB、模型或寫入正式資料。載入並停止初始動畫後，讓一位角色進入實際 speak 動畫，量測 4 秒。

```sh
NODE_PATH=/tmp/arena-browser-tools/node_modules node design/arena-cosmos-v4/replan/probe-render.cjs candidate
```

已執行：`frames: 4, elapsedMs: 4002, triangles: 269368, drawCalls: 81`，**exit 1**：`active character rendered only 4 frames ... (minimum diagnostic floor: 12)`。對照與消融使用同一指令最後參數。

| 參數 | 4 秒完成的幀數 | Triangles | Draw calls | 判定 |
| --- | ---: | ---: | ---: | --- |
| `release`：目前 B 版 | 15 | 81,542 | 44 | 通過最低診斷門檻 |
| `candidate`：未部署 C 試作 | 4 | 269,368 | 81 | 失敗 |
| `flat`：C 僅替換為簡單材質 | 10 | 269,368 | 81 | 改善但仍失敗 |
| `no-environment`：C 僅隱藏場景 GLB | 2 | 71,732 | 63 | 未改善，仍失敗 |

這是單次軟體渲染樣本，不是硬體 FPS，也不是統計信賴區間。12 幀只是使此次回歸能變紅的低門檻，**不是網站的流暢度標準**。首次載入／shader 準備不在 4 秒樣本內，整個指令仍需等待初始化。不同 variant 的絕對數字不能外推到實機或功耗。

判斷：不需要 DB/API 即能重現 C 的低更新率；簡化材質改善，單減少場景三角形沒有改善，故「只刪地板」或「加 DB cache」都不足以解決這個回歸。角色毛髮材質、fragment/overdraw、照明和多個透明效果仍需分開驗證，不能宣稱已定位唯一根因。候選測試中未觀察到主執行緒 long task，並不代表 GPU 執行很快。

更完整的既有瀏覽器回歸也失敗：`tests/arena_browser.cjs:74` 等待查閱角色返回，90 秒逾時。它先前通過的書堆、黑板、拖曳部分不能抵消此失敗。

## 2. 線上工作台的卡頓集中在初始化窗口

另測目前 8765 的 B 版完整 `/arena?instrument=NASDAQ%3ATSLA`、同頁穩定後、隱藏 Arena、獨立 `/arena/court`。第二次量測攔截非 GET 的持久化／模型請求，只允許讀取型 Graph preview；不改正式研究資料。每個取樣窗口 8 秒。

```sh
NODE_PATH=/tmp/arena-browser-tools/node_modules node design/arena-cosmos-v4/replan/probe-workbench.cjs
```

| 第二次樣本 | 主執行緒 TaskDuration | Long tasks | 最長單次 | 各 canvas draw calls |
| --- | ---: | ---: | ---: | --- |
| 完整工作台，資料顯示後的第一窗口 | 3.620 s | 4 | 2,624 ms | 隱藏背景 0 / 0；Arena 24 |
| 同頁再等一個窗口、完全穩定後 | 0.289 s | 0 | 0 | 全部 0 |
| 隱藏 Arena 後 | 0.202 s | 0 | 0 | 全部 0 |
| 獨立 Arena 閒置 | 0.138 s | 0 | 0 | 0 |

第一窗口 CPU profile 的主要非 idle 樣本包含 `getContext`、`3d-force-graph` 的尺寸調整與 Wiki `classificationTags`。這提示背景圖的初始化／資料布局需要延遲至可見時；還不是單一函式因果證明。更早一次樣本也出現 209–591 ms 的載入長任務、timeline 建立和工作區處理。第一次「顯示 vs 隱藏」有時間先後混淆，所以補了同頁保持顯示的穩定窗口：**沒有證據支持背景圖在穩定閒置時持續偷偷繪製**。

目前量測的完整工作台 renderer/source-ready 約 35 秒，受軟體 WebGL 與資料恢復影響，不能當成使用者實機的載入時間。下一輪要量到真機首次載入、切股和 orbit/drag 的 interaction latency，再判定改善幅度。

## 3. API 時間不足以證明 DB 是主因

`GET /api/arena/library`，TSLA 回應 229,207 bytes，NVDA 329,647 bytes。第一次各三次約 91–588 ms；第二次 TSLA 90/156/173 ms，NVDA 139/143/145 ms。這包含 HTTP、Python 組裝及 SQLite 讀取，**沒有分解 DB query time、鎖等待或 cache hit**，不把數字誤稱資料庫執行時間。

下一輪處理順序：

1. 新角色切片與烘焙家具先通過相同渲染對照，再上玻璃星河；不再以提高 triangle 預算掩蓋回歸。
2. 完整工作台只預取當前股票資料，推遲不可見的 WebGL context／重型 layout；可見時採當前最新版本，避免切過去顯示舊股票。
3. 若切股／讀書仍慢，再加入端點分段計時與 SQL/cache 量測；只有確認重算時才加股票＋版本 key 的快取與請求合併。
4. 實機以相同資料與鏡頭驗證輸入回饋、frame-time 分布、資源占用；背景／暫停與 reduced-motion 不持續渲染。

## 邊界

- 未啟動新付費討論，也未更換正在執行的 Docker image。
- 這些程式是設計診斷，放在 design 目錄；候選失敗不包裝成 passing CI。
- 新版的完整互動、部分席位、分段評審與視覺一致性仍須實作及 BDD；本文件不宣告修復。
