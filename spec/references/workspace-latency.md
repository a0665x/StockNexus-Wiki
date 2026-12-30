# 四工作區切換與已發布圖譜的載入

2026-12-30 · 延續[選股與四模式導覽驗收](taiwan-market.md)。本輪量測讀取已保存資料、滑鼠操作和視角恢復。模型推論速度不在量測內。

## P0 · 看得到資料時也要知道能做什麼

- 切頁當下同步目前頁面、網址、四個按鈕的 active 與 aria-pressed。Wiki 先接收 News 已確認的交易所和股票，在下一幀量版面。切換市場的控制項在目錄確認後解鎖。
- `dist/wiki-view.js` 的 `openWiki → load → paintSnapshot` 以股票、固定版本與日期為查詢條件。已快取的大圖在首幀後顯示，若驗證先完成，跳過過期快照。有上次點選的觀點時，優先顯示引用，保留既有逾時退路。
- 工作狀態與模型清單分開確認。可先讀圖，工作未確認或模型缺席時不可送出整理。讀圖晚於使用者送出時，圖譜回應不覆寫新工作。
- 同一份觀點索引、分類與日期區間共用分組。分類超過 64 個，展開時才建立分類樹。觀點索引達 200 筆時，延後時間圖的 SVG 排版。L1 首次顯示至少 600 節點時分段掛載 3D。這些門檻只控制畫面建立順序，資料筆數、覆蓋深度和節點預算不變。

## P1 · 回到原處，過期回應不能改動目前畫面

- `dist/app.js` 與 `dist/wiki-view.js` 在離開時暫停繪圖，取消或作廢排隊中的恢復工作。返回原圖先呈現操作列，再恢復動畫。只有尚未完成首次取景的圖需要重新啟動佈局，使用者操作過的相機沿用原位置。從 Arena 冷啟動可以先同步 Wiki 資料，到 Wiki 真正顯示才建立 WebGL。
- `dist/projects.js` 回到相同專案與圖層時保留節點、篩選和閱讀選擇。文件圖用 generation 與 after 查增量，空事件不換節點陣列，換代由伺服器回完整快照。Project Wiki 用發布時間辨識是否需更新。切換專案或文件／Wiki 圖層須清掉舊資料，離開後過期的圖譜回應與錯誤不得寫回。
- 驗證包含快速連點、上一頁／下一頁、中英文、小螢幕、Arena 預載、重入、已儲存鏡頭與舊版異常鏡頭校正。文件驗收用隔離資料庫和模擬模型，實際點擊建立及更新文件後再回切。

## P2 · 本次取捨

已將模型探索移出 Wiki 和文件專案讀圖的必要等待。News 僅在焦點範圍運算追蹤集合，依 ID 取回樹節點，按需序列化關聯。保留既有圖譜快取、驗證 token、SQLite 結構及渲染器。這一輪沒有獨立證據支持更換 DB 或把整份圖搬進 Worker。下一個值得量的是新聞回切時的版面、WebGL 與合成時間，先用桌面硬體加速重測，再決定是否進一步拆分主執行緒工作。

## 可重現的驗收

在專案根目錄執行。測試使用隔離的 HTTP、SQLite 和 Chromium。預設產生小型資料，指定 NAV_COPY_2330 時以唯讀方式備份本機兩個台積電資料庫。請把測量結果留在本機，截圖可能包含私人資料。

```sh
export PYTHONPATH=tests:.
python3 -B tests/browser_workspace_latency.py
python3 -B tests/browser_mode_switch.py
python3 -B tests/browser_projects.py
python3 -B tests/browser_wiki_readiness.py
ARENA_DENSE_WIKI=1 node tests/arena_graph_restore.cjs
node tests/arena_reentry.cjs
node tests/arena_workbench.cjs
```

### 重跑前後比較

使用同一版測試與後端替換靜態目錄。舊版取自本次修改前的 `4b29c41`。固定測試期間的新聞及 Wiki 版本，順序執行，避免其他 3D 測試同時競用資源。要換基準版本時只需替換 git archive 的提交。

```sh
set -e
export PYTHONPATH=tests:.
out=$(mktemp -d)
git archive 4b29c41 dist | tar -x -C "$out"
for build in before after; do
  if [ "$build" = before ]; then export NAV_ASSET_ROOT="$out"; else unset NAV_ASSET_ROOT; fi
  for n in 1 2 3; do
    NAV_COPY_2330=1 NAV_OUT="$out/$build-$n" python3 -B tests/browser_workspace_latency.py
  done
  NAV_COPY_2330=1 NAV_LOOPS=4 NAV_OUT="$out/$build-four" python3 -B tests/browser_mode_switch.py
done
echo "$out"
```

- `latency.json` 記錄 click 到第一個 requestAnimationFrame 後的任務（frame），以及第一次看到 WebGL 幀號改變、有繪製呼叫且每個節點都掛載 mesh 的時間（draw）。frame 是操作列回饋的近似值，draw 尚不等於 GPU 合成完成或力導向佈局已收斂。密集圖在前幾次排版時仍可能短暫集中在中央。
- 滑鼠按下、移動 62 px、放開。drag 量到相機方向向量變化超過 0.03。等慣性衰減再來回切換三輪，核對相機方向、繪圖物件、節點數、台股代號、時間圖、分類展開與頁面錯誤。
- `samples.json` 記錄 URL、可點擊按鈕數、啟用狀態與面板。四頁流程排除前 5 次暖機，重複 Wiki → 文件 → News → Arena → Wiki → News 四輪。之後追加快速連點，驗證最後一頁和隱藏的 News、Wiki 渲染幀不再增加。
- 延遲為毫秒，P95 採最近秩法。延遲只記錄，狀態錯誤、丟失相機或意外要求模型工作才會導致流程失敗。

## AGX 實測

無頭 Chromium、1366 × 880、隔離本機 TWSE:2330 副本。News 載入 75 篇，Wiki v265 顯示 800 / 1,488 個節點。兩組各 3 個新瀏覽器，進入 News 後停留 3 秒，允許既有預載。每次 Wiki 均有 1,828 個繪製呼叫、559 個有內容的分類與 849 個時間圖長條。以下為每版各自的中位數。

| 場景 | 每版次數 | 修改前 | 修改後 |
| --- | ---: | ---: | ---: |
| 首次 Wiki 操作列回饋 | 3 | 783 | 181 |
| 首次 Wiki WebGL 繪圖 | 3 | 2,475 | 2,201 |
| 拖曳至相機轉動 | 3 | 246 | 70 |
| 回 Wiki 操作列回饋 | 9 | 194 | 184 |
| 回 Wiki WebGL 繪圖 | 9 | 396 | 235 |
| 回 News 操作列回饋 | 9 | 364 | 342 |
| 回 News WebGL 繪圖 | 9 | 365 | 347 |
| 兩頁回切 WebGL 繪圖 P95 | 18 | 433 | 397 |

拖曳三次分別為 246、225、252 → 70、253、67，仍有波動。首次繪圖及回切尾端延遲仍有改善空間。這些數值不能直接外推到桌面 GPU 或其他股票。

### 四頁切換的獨立對照

舊版與新版各一次 24 次回切，前端版本分開跑，使用相同的四頁腳本、截圖流程與資料。不要把此表和兩頁的 WebGL 延遲混算。文件頁在這組是尚未建立專案的入口，已有文件的恢復另外用七份 PDF 驗證。

| 目的地 | 每版次數 | 舊版首幀中位數 | 新版首幀中位數 |
| --- | ---: | ---: | ---: |
| News | 8 | 218.5 | 119.5 |
| 文件 | 4 | 317 | 315.5 |
| Wiki | 8 | 205 | 198.5 |
| Arena | 4 | 102 | 98 |
| 全部 | 24 | 205 | 194 |
| 全部 P95 | 24 | 371 | 358 |

中間版本回文件曾達 340.5 ms。移除同一文件頁重建來源選單、重繪控制列後回到約原速度，尚無明確加速證據。News 每次從文件或 Arena 進入的差異很大。四頁回切 P95 尚未低於 300 ms，首次 Wiki 繪圖也還超過 1.5 秒。效能數字取自實測輪次，不作為硬體無關的保證。

### 回歸結果與後續定位

| 驗收入口 | 驗證重點 |
| --- | --- |
| `tests/wiki_loading_dom.cjs`、`tests/browser_wiki_readiness.py` | 模型清單延遲或失敗、空範圍、工作未確認、圖譜延後、重複點擊、已送工作不被回應覆蓋 |
| `tests/browser_wiki_timeline.py`、`tests/browser_wiki_orbit.py`、`tests/browser_wiki_arguments.py` | 時間圖與分類、點選引用、旋轉、拖曳不誤點、進度更新保留方向、正反觀點造型 |
| `tests/browser_stock_market.py`、`tests/browser_workbench_language.py`、`tests/browser_mode_switch.py` | 代號與市場、語系、320/390/768 px、歷史、快速切換時最後一次點擊生效，文件頁下方兩張圖停止繪製 |
| `tests/project_picker_dom.cjs`、`tests/browser_projects.py` | 先讀專案、保留新草稿、以文件增量游標回切後沿用相同節點和篩選、L1/L2、取消及重試 |
| `tests/arena_graph_restore.cjs`、`tests/arena_reentry.cjs`、`tests/arena_workbench.cjs` | 800 節點初始排版中斷、已存鏡頭、預載及房間重入、點書、切股、無資料時清空、一鍵入席 |

Arena 工作台在並行啟動其他瀏覽器時曾超過點書的 5 秒等待上限。保留原上限，獨立重跑完整流程通過。並行負載下仍需觀察，不能從一次逾時判定原因。
