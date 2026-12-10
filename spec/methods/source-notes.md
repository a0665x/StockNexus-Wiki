# 方法的原專案來源與證據

這是兩套通用方法的**選讀附錄**，保留 StockNexus-Wiki 的定位資訊。核心方法見 [目錄](README.md)；其他專案沿用時不必複製這些業務模組或素材。這份附錄與下面的程式連結需要原儲存庫。

2026-12-01 整理，核對的工作樹基線為 `96b98c3`（`llm_debate_arena`）；先前已部署的應用實作為 `46aa99a`。本次只新增方法、可執行教學範例與 spec 索引，不變更應用／資產／資料，也沒有重新部署。後續 session 仍須讀 [CURRENT_STATE](../CURRENT_STATE.md) 並核對當時工作樹，不能從這份文件推定線上版本。

## Graph：方法到實作的對照

| 可重用的概念 | 已核對入口 | 測試／歷史證據 |
| --- | --- | --- |
| canonical／view／renderer 分層、探索與多起點 | [graph-view.js](../../dist/graph-view.js)、[app.js](../../dist/app.js)、[UI 契約](../UI.md) | [test_graph_view.cjs](../../tests/test_graph_view.cjs)、[test_render_budget.cjs](../../tests/test_render_budget.cjs) |
| 星塵視覺：節點徑向光暈、關係漸層、深度衰減、退場 | [glow.js](../../dist/glow.js) 的 `attach/draw/appearance` | [test_glow.cjs](../../tests/test_glow.cjs)、[test_glow_sync.cjs](../../tests/test_glow_sync.cjs) |
| 螢幕投影、相機／節點手勢與時間大小 | [interaction.js](../../dist/interaction.js)、[time-lens.js](../../dist/time-lens.js) | [互動與交付教訓](../references/lesson-20261106-interaction-and-delivery.md) |
| 隱藏視圖 fit／過期世界矩陣導致巨大節點 | [app.js](../../dist/app.js)、[wiki-view.js](../../dist/wiki-view.js)、[arena-shell.js](../../dist/arena-shell.js) | [根因和修正](../references/arena-viewport-controls.md)、[真實 renderer 回歸](../../tests/arena_graph_restore.cjs) |
| 完整關係快取／顯示預算各自獨立 | [graph_cache.py](../../news_atlas/graph_cache.py)、[圖譜快取教訓](../references/lesson-20261102-rendering-cache-settings.md) | 文中冷／暖樣本與邊界；不是通用效能目標 |

目前 `glow.js` 是 **Canvas 2D 覆蓋層與 WebGL 同幀投影**，不是 GPU bloom，也沒有沿每條 edge 流動的粒子模擬。它用 `lighter` 疊加線，再以 `source-over` 畫節點光暈，避免高密度白斑。真正需要深度遮擋的光效必須另選管線。

既有 adapter 使用固定 vendor 版本的 `node.__threeObj`、`edge.__lineObj` 及 renderer 包裝。這些是相依實作細節，不是可放心跨版本呼叫的公開契約；方法文件推薦的渲染 hook／adapter 是移植邊界，不能原樣複製私有欄位。現行建構 API 另核對 [3d-force-graph 官方文件](https://github.com/vasturiano/3d-force-graph)。

## 場景、切片與動作的實際關係

| 工序／功能 | 現行入口 | 證明與限制 |
| --- | --- | --- |
| 家具、書本、布墊、藤葉的幾何與材質 | [build_arena_cosmos.py](../../scripts/build_arena_cosmos.py)、[arena_cosmos_materials.py](../../scripts/arena_cosmos_materials.py) | [.blend 原檔](../../design/arena-cosmos-v4/cosmos-scene.blend) 保留可編輯幾何；匯出時按材質合併與簡化 |
| 場景、碰撞、鏡頭共用配置 | [layout.json](../../design/arena-cosmos-v4/layout.json)、[arena-layout.js](../../dist/arena-layout.js) | builder 生成 layout JS；不要直接改生成檔而忘記來源 |
| 核准毛絨方向圖與生成紀錄 | [atelier-prompts.json](../../design/arena-cosmos-v4/atelier-prompts.json)、[runtime-provenance.json](../../design/arena-cosmos-v4/runtime-provenance.json) | 核對實際載入資產；舊 `cosmos-cast` 是被替代試作 |
| 方向圖、UV、alpha picking、角色 pose | [arena-models.js](../../dist/arena-models.js) | 六種外形，各八方向，4 × 2 atlas；世界 heading 和 camera angle 分開 |
| 動作分鏡匯出 | [render_arena_cosmos_frames.cjs](../../scripts/render_arena_cosmos_frames.cjs)、[atelier-motion.json](../../dist/arena-models/atelier-motion.json) | 八方向 × 七動作 × 四時間點，每款 224 格，六款共 1,344 格；這是匯出數量 |
| 角色工作、拖放、導航、續作 | [arena-scene.js](../../dist/arena-scene.js)、[arena-spatial.js](../../dist/arena-spatial.js)、[arena-motion.js](../../dist/arena-motion.js) | [拖放／落點／俯視根因](../references/arena-interaction-recovery.md)、[連通落點與控制](../references/arena-viewport-controls.md) |
| 固定步長、品質恢復、背景排版 | [arena-performance.js](../../dist/arena-performance.js)、[arena-graph-layout.js](../../dist/arena-graph-layout.js) | [latency 證據](../../design/arena-cosmos-v4/latency/README.md)、[品質與時序測試](../../tests/arena_performance.test.cjs) |

**runtime 沒有載入 1,344 格大動作表播放。** 它重用八方向圖，以共用 `pose` 程式製作 Idle／Walk／Read／Talk／Agree／Drag／Settle 的漂移、跳動、傾斜和壓縮。匯出程式使用相同 renderer 和 pose controller 擷取時間點，所以分鏡能對應實際動作。增加動作名稱或診斷 frame counter，不代表已有新的逐格肢體動畫。

角色面材質目前使用 cutout 與 depth write；`alphaTest` 的數值是這批素材的調校，不能當作半透明毛絨的普遍設定。`orient` 加上 elevation 後避免俯視薄邊，角色仍是平面多方向切片，沒有完整實體毛髮或真正頭頂素材。[表示方式與目前資產](../../design/arena-cosmos-v4/README.md)

## 從跌倒到驗收的證據鏈

| 事故 | 根因／改動 | 可查的驗證與保留限制 |
| --- | --- | --- |
| 精細 C 試作反而變慢 | 無 DB／模型呼叫的受控繪圖也失敗；簡化材質改善，單刪場景不足 | [失敗量測](../../design/arena-cosmos-v4/replan/PERFORMANCE.md)。舊候選是失敗歷史，數字不代表現在速度或硬體 FPS |
| 切頁錯位小角色、拖過桌子受阻、畫質回不來、俯視消失 | loading／first-frame、空中 preview、idle restore、pitch 各自重現 | [interaction-recovery](../references/arena-interaction-recovery.md)、[reentry](../../tests/arena_reentry.cjs)、[拖曳](../../tests/arena_drag_constraints.cjs)、[俯視](../../tests/arena_top_view.cjs) |
| 安全空地仍走不回原工作 | 精確點與 snap 不同；或落在不連通外圍 | [motion 測試](../../tests/arena_motion.test.cjs) 與 [viewport 契約](../references/arena-viewport-controls.md) |
| 快速切資料、工具遮住按鈕、中途拖放後資源飢餓 | 分開 pending／completed；正常排版；讓中斷工作先續作 | [三項紅／綠重現](../../design/arena-user-journeys-20261201/reproductions.json)、[實際旅程](../references/arena-user-journeys.md) |

最近一輪已保存 **69 個隔離使用者操作通過／11 個時間警示**，以及 **24 個正式資料唯讀操作通過／3 個時間警示**。這些是之前執行的證據，本次寫文件沒有重跑，也不是跨瀏覽器與長時記憶體驗收。[持久紀錄與剩餘缺口](../../design/arena-user-journeys-20261201/README.md)

仍未解決的體感包含冷啟動、首次視圖往返、回 home 路程與工作站佔用到回席造成的額外等待。已修插隊不能寫成等待已消失；同理，像素可見／互動通過不能宣稱使用者接受資產的精細度。核心方法中「提早釋放資源、完整公平佇列、真實網格或俯仰 atlas」是可選的後續設計，不是現行完成事項。

## 下次定位與本次文件驗證

以 [狀態持有者查詢表](../codegraph/QUERIES.md) 找程式 owner，再回這兩套方法理解邊界。先用精確檔名、`maxFiles: 1–2`；圖不回傳 CSS、JSON 或 Markdown 需要的細節時，再範圍限定讀檔。目前使用者指定 Graphify-first，依 [維護契約](../references/project-graph.md) 檢查 freshness；舊 CodeGraph 保留相容。不把圖的即時統計寫進固定文件。

本次方法範例是從上述經驗重新寫的通用 ESM，不是從應用複製出的 runtime 模組。用 [verify.mjs](examples/verify.mjs) 驗證資料隔離、端點／預算錯誤、晚回應、投影、方向、UV 與時間行為；本機文件連結由 [verify_docs.py](../scripts/verify_docs.py) 查核。應用 BDD 的完成狀態仍以上述歷史報告與最新 CURRENT_STATE 為準。

## 查核的外部技術資料

- [MDN：Canvas 合成](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/globalCompositeOperation)、[Canvas 尺寸與效能](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas)、[動畫時間](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame)：核心方法只引用合成、座標和時間語義。
- [Three.js：Billboards](https://threejs.org/manual/pages/billboards.html)、[資源釋放](https://threejs.org/manual/pages/how-to-dispose-of-objects.html)：表示法與資源 owner 的 API 邊界。
- [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance)：本次查閱 `large-scene-rendering` 與 `performance`，採用量測後選型、合併重複繪圖工作、先給 UI 回饋再背景計算的原則。未導入 WebGPU 或尚需 opt-in 的 canvas-html；原生 HTML 控制與現有 Canvas／WebGL 足以表達本次方法。

外部 API 仍會演進；移植時依目標瀏覽器和固定版本重新核對。教學範例避開引擎私有欄位，不等於免除整合驗測。
