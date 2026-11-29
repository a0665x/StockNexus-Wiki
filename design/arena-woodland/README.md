# B 系列林間研究小院

**後續校正（2026-11-29）：** 使用者保留寬闊配置，要求更細緻的銀河星圖環境、無衣無腳角色及直接空間互動。[v4 校樣與未完成事項](../arena-cosmos-v4/README.md) 尚待選擇；本文件描述目前正式服務的 woodland 基準，不代表新方向已實作。

2026-11-29，Asia/Taipei。使用者以 [B 系列原圖](../../dist/arena-assets/B.png) 取代 D01 環境：低矮木質家具、藤葉與星燈，開放延展的平面、左右座椅、中央三階審查平台、三個審查官席位、旁邊的大黑板，以及兩疊可點擊的大書。角色仍沿用[已選定的六款服裝布偶](../arena-plush-v3/README.md)；沒有換成 B10 兔子。

## 場景與操作

- [woodland.blend](woodland.blend) 是保留物件名稱的可編輯 Blender 原檔；[woodland.glb](../../dist/arena-models/woodland.glb) 是實際立體網格，依材質合批。沒有把概念圖當成背景或聲稱使用付費 image-to-3D。
- [layout.json](layout.json) 同時提供模型配置、相機位置、三階高度、黑板與書堆尺寸；建模腳本產出 [arena-layout.js](../../dist/arena-layout.js)。地面延展 200 × 200 世界單位，沒有圓形基座、外圈圍欄或懸空島。
- 三階每階高 0.3，三位審查官位於 0.9 高的平台。路徑會檢查相鄰格的高差，不能直接從高平台側面走下；角色仍有原本的借閱、短暫閱讀、返回和共享書堆排隊。
- 兩疊書各有九本大書，約 2.65 高。書本數量是家具造型；節點與關聯計數只取自實際資料。直接點擊 3D 書堆或下方原生按鈕，開啟同一個 News / Wiki 圖譜彈窗，可選節點閱讀來源。
- 拖曳空地旋轉、滾輪縮放、右鍵拖曳平移；觸控雙指縮放／平移。`看命題` 對準黑板，`全景` 回到適合視窗的構圖。`視角控制` 提供所有手勢的點按替代。鍵盤方向鍵旋轉，Shift＋方向鍵平移，＋／− 縮放，Home 回全景，B 看命題。
- 黑板同步實際研究命題，以本機 [jf open 粉圓 2.1](https://github.com/justfont/open-huninn-font/releases/tag/v2.1) 呈現，按文字長度換行與縮放；完整原文仍可在下方原生白板讀取／編輯。字體為 [OFL 授權](../../dist/arena-rounded.LICENSE)，不依賴 Google Fonts 或其他執行時 CDN。

## 重建與效能

`blender -b -t 2 --factory-startup --python-exit-code 1 --python scripts/build_arena_woodland.py`

已以 Blender 3.0.1 的 glTF exporter 驗證。[模型腳本](../../scripts/build_arena_woodland.py) 與[網格輔助函式](../../scripts/arena_mesh_helpers.py) 不載入外部模型；材質、幾何均在 GLB 中。Three.js 固定版本 0.182.0 的 [OrbitControls](https://threejs.org/docs/pages/OrbitControls) 與主程式打包在同一個本地 vendor bundle，重建方式見 [vendor 說明](../../dist/vendor/arena-three.README.md)。

相機直接跟隨手勢，不啟用自動旋轉或阻尼迴圈。攝影機移動、角色動作及資料變動才重畫；停下、隱藏、使用者暫停及減少動態效果保留既有行為。家具接觸陰影共用一張小貼圖及一批實例，沒有即時陰影貼圖或全螢幕 bloom。角色仍是共享 RGBA 動作切片的 3D 定位平面，行走方向依相機角度選擇，並非完整體積角色模型。

## 實際畫面

[桌面](desktop.png)、[手機](mobile.png)、[全部手機席位](mobile-scene.png)、[場景](scene.png)、[放大命題板](board.png) 是隔離測試 fixture 的實際 WebGL 擷取（11 位角色，3 個新聞節點、2 個 Wiki 節點），用於構圖和操作驗收；不是 NVDA 研究結果。[部署映像與 24 個 served asset 雜湊](deployment.json)。

[正式服務的 NVDA 場景](runtime-live.png) 來自既有已完成討論 `ed8ebfda-70f5-462a-b697-4ad9c1b2ec14`，保留當場封存的證據與九位角色；三個評審位置中有一位已入座。正式資料的相機、直接點書、Graph 彈窗、股票／語言連動及討論重載驗證已通過，沒有新增模型呼叫。[完整驗證與資料範圍](../../spec/CURRENT_STATE.md)。

## 驗收與後續邊界

[測試紀錄](../../spec/TESTING.md) 記錄實際執行結果；[資產測試](../../tests/test_arena_woodland.py) 檢查 GLB 頂點與正式 HTTP bytes，[導航測試](../../tests/arena_motion.test.cjs) 檢查上下階路徑，[相機 BDD](../../tests/arena_camera.cjs) 使用真實滑鼠／鍵盤操作、直接點書堆、關閉彈窗與回復焦點。

功能測試和本機圖形檢查不等於使用者審美驗收。仍應在使用者的 GPU／觸控裝置確認 FPS、耗電與手勢；本次 Chromium 軟體 WebGL 只能證明功能與幾何成本。四方向切片轉向仍有離散切換，閱讀／討論動作以正面呈現；共享目的地排隊不代表完整人群避讓。極長命題會縮小字級，可用「看命題」或下方完整文字閱讀。
