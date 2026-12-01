# 角色與場景資產製作流程

[選型](README.md) · [執行與互動](runtime-and-interaction.md)

## 1. 建立可追溯的美術契約

保留已選 reference、完整 prompt／生成工具與日期、允許的變化、禁止改動的特徵、素材來源與授權。使用者選定樣本後，把它當作新基準；已被否決的舊版本標為歷史，不再讓 runtime 預設載入。

角色規格至少包含：輪廓／比例、眼睛、表情、材質、色階、手腳／配件、正面方向與浮空高度。家具包含：尺寸、圓角、木紋／布紋方向、金屬比例、接縫、細節層級和同一光照下的實際截圖。重要外形用幾何保留；細小凹凸用材質表達，別把大量微小 mesh 當成唯一細緻化方法。

可重用的生成描述骨架：

```text
以核准的角色參考維持輪廓、臉部比例、表面材質與色彩。
只改變指定的觀看方向或動作；不要新增配件、改變身體比例。
固定相機、焦距／正交設定、光源與物件比例。
透明背景，完整輪廓保留在安全邊界內，不含文字、格線、陰影底板。
輸出方向順序、格數與動作時間點依資產 manifest。
每格角色的根部 pivot 對齊，動作位移與世界移動分開。
```

這是需求骨架，不保證生成器能精準輸出一致 atlas。逐格檢查外貌、方向、手臂和輪廓，錯格需要修正；不能只看縮小後的整張圖。需要穩定多角度時，先建立模型，再從同一場景離線渲染方向圖通常更可控。

## 2. 明確選擇動畫管線

**網格路線：** reference → 模型／UV／材質 → rig 或程序動作 → GLB → Web renderer 驗收。若還要切片，使用同一模型、光源、姿勢控制器和相機批次離線渲染。

**切片路線：** reference → 方向圖 → 對齊／去背／打包 → runtime 依相對方向選格 → 程序漂移／跳動。若姿勢變化超過整張圖的 squash／tilt 能力，另外製作 action frames。

**完整動作表路線：** 每個 action × view × time frame 有真正的圖像 → atlas manifest → runtime 播放。需要控制時間連續性、方向切換和動作切換時的相位。不要把每個動作獨立生成的相似角色當成同一模型的連續動畫。

從程序動作匯出的分鏡圖可以提供下載或移植，但如果 runtime 仍然只讀方向圖，就必須如此記錄。不能因為輸出了上千格，就說即時場景正在播放那些格；也不能把 2D atlas 說成可旋轉的 rigged mesh。

## 3. Atlas 與 manifest

一個可沿用的 manifest 範例（欄位是本方法的建議格式，非任何引擎的內建 schema）：

```json
{
  "schemaVersion": 1,
  "assetId": "soft-character-v1",
  "representation": "directional-slices",
  "world": {"up": "+Y", "forward": "+Z", "unit": "meter"},
  "atlas": {
    "file": "character-views.png",
    "width": 2048,
    "height": 1024,
    "columns": 4,
    "rows": 2,
    "rowOrigin": "top",
    "paddingPx": 8,
    "pivot": [0.5, 0.92]
  },
  "viewYawDegrees": [0, 45, 90, 135, 180, 225, 270, 315],
  "viewConvention": "actorHeading-minus-cameraAzimuth",
  "motion": {"mode": "procedural", "actions": ["idle", "move", "work", "talk", "agree", "held", "settle"]},
  "provenance": {"reference": "approved-reference.png", "license": "record-the-actual-license"}
}
```

這裡的尺寸、padding、pivot 是示意值，要由實際資產校準。`viewYawDegrees` 描述取樣角，不以容易混淆的「左視圖」猜方向。真正使用時加入檔案 hash、生成參數與圖像驗證；示意授權文字必須換成實際權利資訊。

切圖規則：

- 所有格採同一尺度和根部 pivot；不要各自緊密裁切後再把矩形中心當角色中心，否則播放會晃動、落地會漂移。
- 保留毛邊與動作安全範圍；檢查真正 alpha，不把棋盤格背景當透明。
- Padding／邊緣延展與 mipmap 策略一起決定，避免縮小後串到鄰格。單純縮 UV 並不能保證所有 mip 層都不滲色；必要時用分張貼圖、texture array 或專門 atlas 處理。
- 記錄影像 row origin、UV origin 與 loader 的 flip 設定；只在一個邊界轉換。鏡像會顛倒文字、配件和左右手，未經驗收不能直接補缺方向。
- 顏色貼圖與資料貼圖分別設定 color space；材質 roughness、光照和 tone mapping 以真正 renderer 校對。

完整動作表可以用 `column = viewIndex`、`row = actionOffset + frameIndex`；各 action 的 frameCount／duration／loop 必須有記錄。均勻方向圖則直接依索引換 UV。計算範例在 [directional-sprite.mjs](../examples/directional-sprite.mjs)，明確限定均勻格、不旋轉打包、不裁切。

## 4. 場景細節與資產成本

原始 `.blend` 或等價編輯檔保留獨立物件與命名，匯出版本再合併靜態同材質 mesh／簡化幾何。先看剪影和近景關鍵細節，再調三角形數，不按固定比例一刀切。保留互動物件的 ID 或獨立 hit proxy，避免合併後無法點選。

一次定義座標軸、單位、正面和原點。Blender 與 Web 引擎的 up 軸可能不同，轉換集中在 exporter。幾何、導航、home、碰撞與內容面板位置從同一 layout 產生；物件縮放後同步更新碰撞尺寸。

玻璃、星河、雲霧等連續背景可用低成本平面材質、UV／shader 動畫或循環影片；依需求選擇，不必直接使用高解析 GIF 或即時折射。控制過度疊畫、透明層次和更新頻率；靜態替代要保留內容可讀性。

估算未壓縮 RGBA8 貼圖記憶體約為 `width × height × 4` bytes，完整 mip chain 再約乘 `4/3`；實際 GPU 格式、壓縮與 driver 配置另量測。PNG 下載大小不等於顯存使用量。先只載必要方向／動作，選配匯出表按需下載。

## 5. 出貨前的資產驗收

| 檢查 | 可交付證據 |
| --- | --- |
| 風格是否符合核准樣本 | 同角度、同尺度的實際 renderer 對照；美感仍需人工確認 |
| 方向與分鏡一致 | 每個 view/action 的 contact sheet，背面不錯貼正臉，pivot 不跳 |
| 真正立體或切片 | manifest 明示 representation，俯視與近景錄影揭露限制 |
| Alpha／遮擋／picking | 深淺背景、角色交疊、家具遮擋、透明空白處點擊 |
| 成本與生命週期 | 下載 bytes、解碼、顯存估算、draw calls、frame time、卸載／重入 |
| 可重建與可使用 | 原檔、prompt、版本、hash、授權、匯出命令、實際 HTTP 路徑 |

不能用概念圖取代實際場景截圖，也不能把像素測試通過解讀為使用者已接受外觀。
