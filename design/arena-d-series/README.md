# D01 星象館與 D10 短身學者

**環境更新（2026-11-29）：** D01 已由使用者指定的 [B 系列林間研究小院](../arena-woodland/README.md) 取代；六款服裝布偶的角色選擇維持不變。下文的 D01 場景驗收屬歷史紀錄。

**後續修正：** 使用者否定本版 D10 的金屬機器人風格，改以柔軟布偶、不同身形與漸層透明材質發想。[最新角色提案](../arena-plush-v2/README.md) 取代 D10 的美術方向；D01 環境選擇仍有效。下文保存當時實作與測試，不代表角色外觀通過使用者驗收。

2026-11-28（Asia/Taipei）。使用者以附件左上角明確選定 D01，指定沿用 D 系列人物，並允許將 D10 改成大頭、短身、較可愛的原創機器人。此選定取代「等待使用者選樣」的狀態；最終頁面美感仍以使用者後續檢視為準。

[正式 NVDA 庭次實際畫面](runtime-live.png)（九位角色；原有 13 回合已完成討論，這次只讀驗證）。

## 實際交付

- [核定範圍及生成提示](selection.json)、[檔案雜湊與產製紀錄](provenance.json)、[原始 D 系列](../../dist/arena-assets/D.png)、[D10 短身多視角參考](d10-short-reference.png)。多視角圖由原生 image_gen 依 D 系列參考生成；原圖保留於 Codex generated_images，未作為場景貼圖。
- [星象館可編輯原檔](planetarium.blend)、[角色與骨架原檔](scholar.blend)。模型為本機 Blender 3.0.1 程式化建模；沒有將概念圖聲稱為網格，也沒有使用付費 image-to-3D 服務。
- [場景 GLB](../../dist/arena-models/planetarium.glb)、[角色 GLB](../../dist/arena-models/scholar.glb)、[同模型渲染縮圖](../../dist/arena-models/scholar.png)。GLB 自含材質、幾何與動作，不依賴 CDN 或外部材質網址。
- [重建腳本](../../scripts/build_arena_models.py)：`blender -b -t 2 --factory-startup --python scripts/build_arena_models.py`。需 Blender 的 glTF exporter；Blender 3.0.1 已驗證，新版 Python API 差異尚未驗證。只重建本目錄和 `dist/arena-models/` 的模型產物。

| 資產 | 網頁中的處理 |
| --- | --- |
| D01 | 石質平台、羅盤鑲線、星象圓窗、黃銅拱廊、低欄杆、花槽與球燈；深藍背景沿用工作台色調。 |
| D02 / D03 | 十一組曲枝書桌與深藍軟墊椅。角色站在桌旁，避免小體型被桌面完全遮住。 |
| D04 / D05 | 縮成檯式新聞／Wiki 藏書架，給真實節點圖保留空間；沒有裝飾用假關聯。 |
| D06 | 黃銅白板框，表面同步顯示當前股票／庭次的真實主題；下方原生白板仍負責完整編輯及鍵盤操作。 |
| D07 / D08 / D09 | 中央討論桌與凳、評閱席閱讀燈、後方星象吊燈；不放大型燈具遮擋研究資料。 |
| D10 | 大頭短身、圓手腳、黃銅鏡框、深藍學者背心與星環天線；15 骨架、4 材質網格（可編輯原檔保留 8 材質），五個命名動作 Idle / Walk / Read / Talk / Drag。 |
| D11 / D12 | 幾何書本、筆記本與白板筆；拖曳角色影像、星光與腳下選取環，事件結束停止重畫。 |

## 動作、資料及成本

[載入與角色](../../dist/arena-models.js) 使用一次 GLTF 載入、共享幾何及材質、SkeletonUtils.clone 的獨立骨架；AnimationMixer 混合動作。參考 CLI_Pixelverse 的共享網格、獨立骨架、路徑剩餘步長及接觸陰影作法，沒有複製該專案的資產或程式。

[導航](../../dist/arena-motion.js) 避開書桌、椅子、藏書架和討論桌，跨轉角保留當幀剩餘移動距離，長幀最多計 50ms。移動、停下查閱、返回席位使用同一個角色實例；轉向逐步收斂，角色不再靠複製 PNG 表示分身。站定後不持續渲染，頁面隱藏／零尺寸立即停畫。使用者可暫停動作；減少動態效果偏好會保留事件內容並使用靜止角色。

十一位角色的隔離場景約 23 萬 triangles；上限 30 萬、125 draw calls、120 萬 backing pixels。完整房間與角色 GLB 合計約 3.24 MB，15 骨架／每人；取代選樣階段 4k–8k triangles 的暫定角色預算（實際角色 12,816 triangles）。沒有即時陰影貼圖、全屏 bloom 或物理引擎。軟體 WebGL 驗證不能代表 Jetson 實機 FPS／耗電。

所有席位保留原生按鈕。桌面以角色位置作為點擊／拖曳目標、文字在側邊；窄視窗顯示 3D 預覽及下方至少 44px 高的席位清單。模型載入失敗或 WebGL 中斷，恢復可操作的平面席位及資料書籍。

研究資料、登入與既有 NVDA 庭次不因視覺更新改寫；此輪沒有再次執行付費股票討論。背景 News / Wiki 與書籍仍使用實際選股資料；保存庭次使用其原始封存材料。

## 驗證與後續檢查

[模型驗收](../../tests/test_arena_models.py) 檢查二進位 GLB、非平面幾何、成本、逐頂點骨架權重、真正不同的動作影格及正式 HTTP bytes。 [互動 BDD](../../tests/arena_browser.cjs) 驗證角色身分、骨架移動、拖曳、停畫、觸控尺寸、失敗降級、原始引文閱讀。[完整工作台](../../tests/arena_workbench.cjs) 驗證語言、股票、背景圖譜與模型配置；[正式資料檢查](../../tests/arena_production.cjs) 僅開啟已完成 NVDA 討論。

實作階段修正了標籤遮擋機器人、手機書籍互相重疊，以及隱藏場景的 ResizeObserver／動畫回呼競態。尚待使用者確認 D01 的質感與角色比例；實機 FPS／功耗、真實觸控、Safari／Firefox、多人同時借閱時的避讓與等候、讀書持物姿勢可再深化。此次的閱讀動作是姿態動畫，沒有把真實文件當成手持裝飾。

技術參考：[Three.js SkeletonUtils](https://threejs.org/docs/pages/module-SkeletonUtils)、[Blender 3.0 glTF](https://docs.blender.org/manual/en/3.0/addons/import_export/scene_gltf2.html)。Modern Web Guidance `motion` 的「Provide a pause mechanism」用於明確暫停控制；減少動態效果不取代使用者的暫停按鈕。
