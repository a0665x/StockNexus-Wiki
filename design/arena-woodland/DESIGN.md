---
name: "Arena woodland renderer"
description: "StockNexus Arena 的 B 系列林間研究小院；僅限局部場景、原生操作與其材質。"
colors:
  honey-oak: "#A56D40"
  oak-endgrain: "#754A31"
  carved-oak-grain: "#BD8856"
  sage-velvet: "#899366"
  linen-piping: "#C9C19A"
  living-olive-leaves: "#71875A"
  young-sage-leaves: "#9BA976"
  quiet-antique-gold: "#C29B57"
  warm-star-lantern: "#FFE1A0"
  deep-green-chalkboard: "#283F38"
  warm-page-edges: "#E0CEAB"
  dusty-rose-bookcloth: "#AB7972"
  slate-bookcloth: "#637A87"
  limestone-0: "#989B8B"
  limestone-1: "#AAA998"
  limestone-2: "#B5B09E"
  limestone-3: "#9FA293"
  limestone-4: "#BCB6A3"
  scene-background: "#293530"
  chalk-ink: "#fff1cc"
  topic-action-surface: "#343c30"
  topic-action-ink: "#e7d4a9"
  compact-seat-surface: "#1c2329e8"
  caption-surface: "#24352eed"
  book-control-surface: "#202830ed"
  board-paper: "#e3e7de"
  board-editor-paper: "#f0f3ec"
  board-ui-ink: "#243b37"
  topic-ui-ink: "#263e39"
  board-placeholder: "#526559"
  workbench-panel: "#1a1d1e"
  workbench-raised: "#242829"
  workbench-line: "#323738"
  workbench-text: "#eceeed"
  workbench-muted: "#a2abaa"
  support-ink: "#86d5bf"
  opposition-ink: "#d5a9c4"
  reviewer-ink: "#e4cb98"
typography:
  headline:
    fontFamily: '"Segoe UI", "Noto Sans TC", system-ui, sans-serif'
    fontSize: "18px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: ".04em"
  body:
    fontFamily: '"Segoe UI", "Noto Sans TC", system-ui, sans-serif'
    fontSize: "13px"
    lineHeight: 1.5
  control:
    fontFamily: '"Segoe UI", "Noto Sans TC", system-ui, sans-serif'
    fontSize: "12px"
    fontWeight: 500
    lineHeight: 1.4
  seat-label:
    fontFamily: '"Segoe UI", "Noto Sans TC", system-ui, sans-serif'
    fontSize: "11px"
    lineHeight: 1.2
  topic:
    fontFamily: '"Arena Rounded", "Arena Hand", sans-serif'
    fontSize: "clamp(23px,2vw,30px)"
    fontWeight: 400
    lineHeight: 1.6
  topic-editor:
    fontFamily: '"Segoe UI", "Noto Sans TC", system-ui, sans-serif'
    fontSize: "16px"
    lineHeight: 1.4
rounded:
  scene-control: "3px"
  camera-disclosure: "4px"
  workbench-control: "8px"
spacing:
  camera-gap: "6px"
  compact-gap: "8px"
  caption-padding: "5px"
  toolbar-inline: "14px"
components:
  camera-button:
    backgroundColor: "{colors.workbench-raised}"
    textColor: "{colors.workbench-text}"
    typography: "{typography.control}"
    rounded: "{rounded.workbench-control}"
    padding: "8px 12px"
  camera-topic-button:
    backgroundColor: "{colors.topic-action-surface}"
    textColor: "{colors.topic-action-ink}"
    typography: "{typography.control}"
    rounded: "{rounded.workbench-control}"
    padding: "8px 12px"
  camera-disclosure:
    typography: "{typography.control}"
    rounded: "{rounded.camera-disclosure}"
    padding: "5px 10px"
  compact-seat:
    backgroundColor: "{colors.compact-seat-surface}"
    typography: "{typography.seat-label}"
    rounded: "{rounded.scene-control}"
    height: "44px"
  book-control:
    backgroundColor: "{colors.book-control-surface}"
    textColor: "{colors.workbench-text}"
    rounded: "{rounded.scene-control}"
  topic-ink:
    textColor: "{colors.topic-ui-ink}"
    typography: "{typography.topic}"
    padding: "5px 0 9px"
  topic-editor:
    backgroundColor: "{colors.board-editor-paper}"
    textColor: "{colors.board-ui-ink}"
    typography: "{typography.topic-editor}"
    rounded: "{rounded.workbench-control}"
    padding: "10px"
---

# Design System: Arena woodland renderer

## Overview

**Creative North Star: "B 系列林間研究小院"**

這是既有 StockNexus News／Wiki 工作台內，Arena 的局部環境契約。木質、藤葉、綠椅墊與暖星光承接使用者選定的 [B 系列參考](../../dist/arena-assets/B.png)；低矮家具排列在延展平面上，中央三階承載三位評審，側邊黑板同步研究命題，兩疊大書通往既有資料圖譜。參考圖提供材料與造型方向；執行時環境是本地 Blender 製作的網格。

本文件只適用 `woodland-forum` renderer、場景內 DOM 操作與相鄰相機／命題控制。工作台的導航、News、Wiki、聊天、圖譜彈窗與整站品牌仍由現有樣式和功能持有；此處的 `workbench-*` 與陣營色是沿用值的紀錄，不是新增全站 tokens。沒有建立根目錄 DESIGN.md 或 PRODUCT.md，也沒有把此次場景構圖升格成全站規則。

**Key Characteristics:**

- 低矮橡木家具、鼠尾草綠軟墊、藤葉與小型暖星燈。
- 連續平地、中央三階、左右席位、側邊大黑板與兩疊九本大書。
- 六款已選服裝布偶，以共享動作切片定位在 3D 空間；保留小腳與非鈕扣眼睛。
- 手勢、鍵盤與原生點按操作並存；資料、命題與來源仍可透過 DOM 讀取。

維護來源以 [layout.json](layout.json)、[材質與建模腳本](../../scripts/build_arena_woodland.py)、[arena.css](../../dist/arena.css)、[相機](../../dist/arena-camera.js)、[場景](../../dist/arena-scene.js)、[角色](../../dist/arena-models.js) 與[導航](../../dist/arena-motion.js)為準。[README](README.md) 說明重建與限制，[provenance.json](provenance.json) 保存資產來源與雜湊；此文件及 [sidecar](.impeccable/design.json) 記錄從現有實作抽取的規則。

本次文件核對了上述來源、GLB 結構、[桌面場景](scene.png)、[窄場景](mobile-scene.png) 與 B 系列參考。接收的驗證紀錄為 42 項 Python、7 項導航、4 項 DOM、9 組 Chromium 場景 BDD 與 7 組完整工作台 BDD 通過。正式唯讀 NVDA 研究驗證亦已完成，讀取既有 completed run，沒有新增模型呼叫；這是既有結果，文件工作沒有重跑。此處 NVDA 指股票研究對象，不是螢幕閱讀器驗證。finish reviewer 對上一輪必修項的同組截圖複評為 resolved／ship，僅代表該輪範圍。後續結果以 [TESTING.md](../../spec/TESTING.md) 為準。

## Colors

橡木與偏暖灰石提供大面積材料，綠軟墊與葉片承接林間感；星燈和古金只落在實際燈具、飾帶與細節。前置 tokens 是來源色值，並非螢幕截圖取色。

### Primary

| Token | 實際用途 | Roughness |
| --- | --- | --- |
| `honey-oak` | 桌面、椅框、樹枝拱與階緣 | 0.72 |
| `oak-endgrain` | 桌裙、椅腳、藤幹、板背及花槽 | 0.80 |
| `carved-oak-grain` | 桌面與根形桌腳的雕刻木紋網格 | 0.78 |
| `sage-velvet` | 椅墊、矮背軟墊及部分書封 | 0.95 |
| `linen-piping` | 縫邊星紋與書頁分層細線 | 0.95 |

### Secondary

| Token | 實際用途 | Roughness |
| --- | --- | --- |
| `living-olive-leaves`, `young-sage-leaves` | 藤葉與開放花槽中的交錯葉片 | 0.85 |
| `quiet-antique-gold` | 燈框、繫線、書脊飾帶及書頂星紋；metallic 0.48 | 0.43 |
| `warm-star-lantern` | 星燈網格；emission strength 1.5 | 0.65 |
| `dusty-rose-bookcloth`, `slate-bookcloth` | 書堆與桌上書本的布封 | 0.92 |

### Neutral

| Token | 實際用途 | Roughness |
| --- | --- | --- |
| `limestone-0`…`limestone-4` | 地面五色鋪石；平台使用 `limestone-2` | 0.96 |
| `deep-green-chalkboard` | 黑板網格與同步文字貼圖底色 | 0.96 |
| `warm-page-edges` | 書本紙頁塊 | 0.95 |
| `scene-background`, `chalk-ink` | 場景背景／霧與黑板文字；非 PBR 材料 | — |

除古金外，以上材料的 metallic 均為 0；除星燈外，emission strength 均為 0。建模輔助函式把 sRGB hex 轉為線性 RGB 後寫入 Principled BSDF，GLB 保留材料；不要把上述 hex 當作已照明的最終像素色。材質名稱與 PBR 數值也保存在 sidecar，並引用前置色彩 tokens。

原生按鈕、席位與命題編輯器使用前置的介面色組。支持方、反對方與評審色沿用既有 `--pro`、`--con`、`--gold`；可見文字名稱同時保留角色辨識，不只依靠顏色。

**The Local Material Rule.** 木材、葉片、石材與燈光只構成 woodland 場景的材料；不據此重設工作台或其他頁面的配色。

## Typography

**Display Font:** 本機 `Arena Rounded`，來源為 jf open 粉圓 2.1；fallback 為 `Arena Hand`、sans-serif。它只承擔研究命題的圓潤中文字，不接管整個介面。

**Body Font:** 既有工作台的 Segoe UI、Noto Sans TC、system-ui、sans-serif；表單與相機按鈕繼承此堆疊。字體檔、版本與 OFL 授權由 provenance 及 README 管理，執行時不向字體 CDN 請求。

### Hierarchy

- **Headline:** `headline` 是既有 Arena 標題；視窗不寬於 800px 時降為 16px。它是工作台標題，不是 woodland 新增品牌字體。
- **Body:** `body` 是 Arena 對工作台正文的既有覆寫；其餘頁面的正文尺寸不在本契約內。
- **Control / Label:** `control` 用於相機操作；席位名稱、書堆計數與場景狀態的可見字至少 11px。不要把歷史 CSS 中的 10px 功能字當作新規則。
- **Topic:** DOM 命題使用 `topic`，保留換行並允許任意長字換行。編輯框使用 `topic-editor`，原生輸入上限為 360 字元。
- **Canvas topic:** 文字貼圖為 1536 × 810px；從 148px 開始、每次減少 2px，依可用寬度換行，行距倍率 1.28。左右各留 64px，頂部至少 52px；演算法最小可降到 14px 的貼圖字級。這些是離屏 raster 尺寸，不是可直接套用到 UI 的字級階梯；極長命題仍需以「看命題」或下方全文閱讀。

**The Readable Topic Rule.** 場景黑板只呈現同一份實際命題；完整原文與編輯入口保留在原生白板，不能以畫布文字取代。

## Layout

單位分開：模型與相機使用世界單位，DOM 控制使用 CSS px。`layout.json` 是模型、執行時高度、相機和 picking 共用的配置來源；重建腳本產出 `dist/arena-layout.js`。下表是目前配置快照，修改時應更新來源並重建，不要獨立調整副本。

| 組件 | 已實作比例與位置 |
| --- | --- |
| 地面 | 200 × 200 的連續平面；可走路區另限 x ∈ [−12,12]、z ∈ [−10,12] |
| 中央平台 | 寬 10.8；back z = −10、front z = −4.5；三階，riser 0.3、tread 0.65；頂面 y = 0.9 |
| 三位評審 | (x,z) = (−3,−6.5)、(0,−6.5)、(3,−6.5)；各自桌在 z − 1.5、椅在 z − 2.8 |
| 左右桌椅 | 桌 x = ±6.8，z = 0、3、6、9；每張椅在對應桌後 z − 1.3；旁聽椅 x = ±10.7，z = 2.7、6.2 |
| 矮家具 | 桌面 2.5 × 1.18 × 0.22，中心高 1.15；椅框 1.4 × 1.06 × 0.17，中心高 0.7；軟墊 1.22 × 0.96 × 0.25，中心高 0.86；椅背拱頂約 1.95 |
| 黑板 | 中心 (9,3.7,−7)，寬 7.2、高 3.8；在平台旁，不覆蓋中央評審 |
| News／Wiki 書堆 | 中心 (x,z) = (−2,1)、(2,1)，配置高 2.65；各九本，基本書本寬 2.25、深 1.45、厚 0.23，每層高差 0.27；九本是造型，與資料筆數無關 |

場景高度使用 `clamp(480px,49vw,620px)`；視窗不寬於 1170px 時現有 cascade 改為 490px，不寬於 800px 時改為 450px。**compact 的判斷是場景容器寬度小於 600px，不是視窗寬度**：此時容器高 660px，WebGL 畫面高 330px，下方安排原生操作。

桌面模型 hit area 為 44 × 44px；席位文字獨立置於左右邊緣，評審標籤置於上方，避免遮住布偶。書堆原生入口寬 108px，放在下緣中央。compact 版依序是三欄評審、兩欄四列雙方席位、兩欄書堆；全部至少 44px 高、列距 48px。評審欄寬 `(width − 40) / 3`，雙方與書堆欄寬 `(width − 36) / 2`，維持外側 12px 與欄間 8px。

相機工具列可換行，控制最小為 36 × 36px；視窗不寬於 800px 時為 44 × 44px，提示獨占下一行。展開的「視角控制」寬度不超過 `min(340px, calc(100% − 28px))`。桌面命題聚焦時隱藏場景席位 overlay，compact 下方按鈕仍保留。

**The Shared Layout Rule.** 平台高度、家具障礙、角色路線、黑板與書堆 picking 必須使用同一份配置；視覺修改不能造成角色穿階、穿桌或點擊範圍漂移。

## Elevation & Depth

深度來自可編輯網格、低矮比例、木紋和石縫幾何、PBR 材質、環境／方向光與柔和接觸陰影。場景採 ACES filmic tone mapping（exposure 0.85），同色霧從距離 48 延至 100。暖星燈是有 emission 的小型實物，沒有全螢幕 bloom；B 系列參考不是場景背景貼圖。

家具共用 64 × 64px 接觸陰影貼圖及一批 InstancedMesh，中心透明度 0.5，平面置於接觸高度上方 0.018。角色共用另一張 64 × 64px 貼圖，中心透明度 0.32，陰影平面 1.6 × 1.25、y = 0.055。這些接觸陰影不代表即時光源投影；renderer 沒有開啟即時 shadow maps。

### Shadow Vocabulary

- **視角控制浮層:** `0 12px 28px #0005`，只標示展開工具的位置。
- **原生命題板內框:** `inset 0 0 0 3px #d4ddd2`，呈現工作台內可讀、可編輯的板面。
- **場景席位:** woodland override 明確移除 box shadow；桌面 hit area 使用透明背景，文字牌另有深綠底。

**The Resting Scene Rule.** 相機停止、角色與資料沒有變化時停止排程重畫；不為裝飾保留自轉、阻尼或持續渲染。

## Shapes

家具沿用圓鈍的木框、低背軟墊、彎曲桌腳及開放樹枝拱；葉片與星紋由實際幾何構成。桌面 bevel 為 0.16 世界單位、座框／座墊為 0.12，椅背軟墊為 0.25；書封 bevel 為 0.035、書脊為 0.04，平台為 0.055。這些是各部件比例，不是通用 DOM 圓角尺度。

原生場景控制使用 `scene-control` 小圓角，沿用的工作台按鈕與編輯器使用 `workbench-control`，「視角控制」summary 使用 `camera-disclosure`。不新增圓形場景基座、外圈圍欄、護城河或浮空島。六種布偶外形為胖圓、橢圓、弧邊三角、圓角方枕、雲朵、胖梨；角色資產沿用[已選服裝版本](../arena-plush-v3/README.md)，B10 兔子不在此替換範圍。

## Components

### Camera controls

直接、可預測的相機操作，配合可辨認的「看命題」與「全景」文字按鈕。

- **手勢:** 空地拖曳 orbit、滾輪縮放、右鍵拖曳地面平移；觸控雙指縮放／平移。沒有 damping 或 auto-rotate。
- **相機:** PerspectiveCamera，fov 42°、near 0.1、far 180；初始 position `[1.5,16,25]`、target `[1.5,1.2,−0.5]`。全景按寬 28 世界單位與 aspect 計算必要距離；命題視角依黑板寬高與 aspect 留邊，因此窄畫面也看到完整木框。
- **界限:** 距離 7…65；polar angle 0.15…`π/2 − 0.08`；target x、z 夾在 −24…24；rotateSpeed 0.7。點按縮放倍率為 0.85／1.18，水平旋轉每次 0.18rad、俯仰 0.13rad、平移 1 世界單位。
- **鍵盤:** 畫布可聚焦，方向鍵旋轉／俯仰，Shift＋方向鍵平移，＋（或 =）／− 縮放，Home 全景，B 命題；Ctrl／Meta／Alt 組合不攔截。`視角控制` 提供所有動作的文字按鈕。
- **Focus / feedback:** 畫布以 2px 可見外框、向內 4px 標示焦點；原生操作沿用工作台 focus ring。畫布為具名稱的 `group`，說明由 `cameraHelp` 提供；點按／鍵盤操作更新 `aria-live="polite"`。這是源碼行為紀錄；正式 NVDA 研究驗證不構成螢幕閱讀器驗證。

### Live topic board

深綠大黑板負責情境，原生板面負責完整閱讀與編輯。

畫布貼圖監聽 `topicInk` 文字變動，字體載入完成後重新測量；沒有另存一份展示用命題。DOM 命題按鈕保留 hover 背景與焦點外框，編輯器有可見 label、placeholder 與操作提示；Ctrl／⌘＋Enter 完成書寫。「看命題」只改變相機，不替換文字。超長命題縮小 raster 字級的限制不應被描述為閱讀保證。

### Book stacks and graph access

兩疊大書是可點的資料入口，來源閱讀沿用既有圖譜彈窗。

主指標按下／放開且移動不超過 5px 才視為點擊；拖曳超過門檻不開圖譜。Raycast 會檢查實體家具遮擋。命中後先聚焦對應的原生 `newsBook`／`wikiBook` 按鈕，再觸發同一開啟流程；鍵盤與點按原生入口不依賴 3D picking。計數只呈現實際節點與關聯數；各堆九本書不能被用作證據數量或假節點。關閉彈窗與回復焦點由既有流程／BDD 管理。

### Plush actors and seats

保留六款服裝與外形，以動作輔助研究狀態辨識。

每個 actor 在世界座標中持續存在，使用面向相機的 2.8 × 2.8 平面與共享 RGBA atlas；256px cell 的腳底 pivot 是 `(128,232)`。四向 Walk 依相機相對角度切換，方向 hysteresis 為 `π/4 + 0.12`；Read／Talk／Drag 以正面呈現。這是 3D 定位的動態切片，不是新建的體積角色或全向骨架動畫。

行走上限為 1.6 世界單位／秒，dt 上限為 0.05 秒；路線使用 0.5 格，阻擋相鄰格高差超過 0.31，因此走三階而非直接從平台側邊落下。角色借閱或會面後停留 1.6 秒再回座；共用目的地有 reservation 與排隊。每位角色的 queue 最多六筆，重複目的地合併；它不代表完整人群避讓。步行切片 7fps、Idle 2fps、其他動作 4fps；沒有任務時不因 Idle 本身維持 render loop。

### Accessibility, fallback and rendering budget

原生控制與文字是互動契約的一部分。支持方、評審席、反對方均使用 h2，左右標題有各自固定錨點；選座與拖放的既有原生流程保留。prefers-reduced-motion 會把角色放回座位、清除移動與佇列並顯示 Idle；使用者暫停時停止角色動作，但仍允許明確的相機與資料重畫。畫面不可見、分頁隱藏或 content-visibility skipped 時取消 frame。

WebGL 不可用、模型載入失敗或 context lost 時切回原生平面配置，隱藏畫布和相機工具並顯示原因；失敗時仍可進行資料／命題操作。此契約不把既有 fallback 的裝飾樣式升格為 woodland 材料。

目前 GLB 為 2,431,204 bytes、18 材質／18 網格／18 primitive、81,440 triangles；這是文件建立時量到的基線，不是新承諾的 FPS 門檻。渲染像素比為 `min(devicePixelRatio, 1.5, sqrt(1200000 / (width × height)))`，因此 drawing buffer 不超過約 120 萬像素。renderer 要求 low-power，資產載入 Promise 與角色 atlas 共用，atlas 關閉 mipmaps 避免相鄰切片混色。家具依材質合批，接觸陰影共用貼圖；不能以增加常駐動畫、即時 shadow maps 或全螢幕 bloom 作為無成本改動。Chromium 軟體 WebGL 驗證不等同使用者 GPU、觸控裝置的耗電或 FPS 驗收。

## Do's and Don'ts

### Do:

- **Do** 只在 Arena woodland renderer 內沿用木質、藤葉、綠軟墊與暖星燈；其他工作台頁面維持既有規則。
- **Do** 同步維護 layout.json、模型重建、路徑高度與 picking，並保留連續平地、中央三階及低矮家具比例。
- **Do** 保留命題全文、書堆原生入口、相機鍵盤／點按替代、可見焦點、暫停與減少動態效果。
- **Do** 保留六款已選服裝布偶、小腳與非鈕扣眼睛，並如實稱為 3D 定位的動態切片。
- **Do** 從真實資料產生圖譜與計數；以來源、截圖及實際測試結果分別記錄視覺、功能和效能證據。

### Don't:

- **Don't** 把 B 系列概念圖貼成場景背景，或把本地 Blender 幾何描述成付費 image-to-3D 成果。
- **Don't** 引入圓形基座、封閉外圈、護城河或浮空島，或改用 B10 兔子替換已選角色。
- **Don't** 把九本書造型當成節點數、製造假關聯，或為此建立另一套圖譜彈窗。
- **Don't** 用黑板 raster 文字、顏色或手勢取代原生全文與替代操作，也不要把 10px 功能文字記成新字級。
- **Don't** 宣稱體積角色、完整人群避讓、使用者 GPU 效能，或把已完成的功能測試等同螢幕閱讀器／實機效能驗收。

未納入規範／未修復：單次 detector 報告中的歷史 fallback 螢光、條紋、厚邊與既有彈窗廣陰影屬既有／跨範圍建議，不授予 woodland 新規則地位，也不在文件工作中修改。placeholder 對比、已作用的 10px 場景功能字及 h2 層級／左右錨點已由主工作修正；此文件只記錄現況，不把修正前值合法化。
