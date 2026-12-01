# 星塵光效、同幀投影與效能

[架構入口](README.md) · [驗收](lessons-and-acceptance.md)

這個配方的重點是「細小明亮核心＋柔和色暈＋有層次的真實關係線」。可以搬到任何關係網，不需要星空背景，也不必先做昂貴的全畫面 bloom。

## 視覺配方

| 層 | 做法 | 控制目的 |
| --- | --- | --- |
| 背景 | 深色、低對比，未選節點仍可辨認 | 留空間給焦點；不要把未選資料完全抹掉 |
| 節點核心 | 小球／點，穩定的類別顏色 | 先看得清楚位置，再加光 |
| 節點光暈 | 徑向漸層：小範圍亮心 → 類別色 → 透明 | 建立星塵感；與節點投影半徑一致 |
| 關係線 | 真實 edge 的細線，兩端顏色做線性漸層 | 表示連結與群落，不增加假的拓撲 |
| 探索焦點 | 起點最亮，沿追蹤深度衰減 | 讓人看懂探索範圍 |
| 轉換 | 隨 elapsed time 平滑調亮／淡出 | 避免閃爍和 30／120 Hz 速度不同 |

可用 `light(depth) = brightness × decay^depth`，限制 brightness、radius、decay 的可接受範圍；透明度可用 `1 − exp(−k × light)` 防止亮度變化過硬。不同資料密度要重新校正，不把這組公式當作對所有底色都正確的色彩標準。

平滑過渡可採 `value += (target − value) × (1 − exp(−dt / tau))`。`dt`、`tau` 使用相同單位；恢復背景分頁時重設時間基準，減少動態模式直接採目標狀態。不要靠「每 frame 加固定值」決定速度。[requestAnimationFrame 時間語義](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame)

連線疊光可以用 Canvas `lighter`；高密度節點的大光暈若也全用加色，交疊處容易變成白斑。以 `source-over` 繪製節點光暈是已驗證的一種折衷，不是所有素材的唯一答案。用黑底、灰底、密集交疊與淡出四種情況校色。[Canvas 合成模式](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/globalCompositeOperation)

「沿邊移動的粒子」是可選擴充，與靜態星塵光暈不同。只有資料真的有傳遞方向時才讓粒子單向流動；其他情境用無方向脈動或不移動。限制可見粒子總數，避免一條邊建立一組永久計時器。

## 一個畫面只由一個繪圖時序負責

```text
輸入 → 更新相機／模擬 → 同步 mesh transforms／world matrices
    → 更新焦點材質 → 畫 WebGL → 使用同一相機投影 → 畫光效覆蓋層
```

Overlay 不另開一條自由運行的 `requestAnimationFrame`。即使兩個 loop 的 FPS 一樣，也可能讀到不同的相機或節點位置，造成線條與光暈拖尾、錯位。優先用渲染器公開的 before/after render hook；若現有套件只能包裝 renderer，放在單一 adapter，固定版本、保存原方法，卸載時僅撤掉自己仍擁有的包裝。

修改節點材質前確認是否共用。若每顆節點需要獨立亮度，使用 per-instance attribute 或受控的 material clone。移除效果時還原原材質並釋放自己建立的副本，不能 dispose 別的視圖仍在使用的材質。

## 座標契約

世界點先經 view／projection matrix 得到 clip 座標，再除以 `w` 得到 NDC。透視相機後方的點要排除；Three.js WebGL 使用的可見 NDC 深度區間為 `[-1, 1]`。若更換圖形後端，重新確認深度範圍。

```text
xCSS = (xNDC + 1) × cssWidth / 2
yCSS = (1 − yNDC) × cssHeight / 2
backingWidth  = round(cssWidth  × effectiveDPR)
backingHeight = round(cssHeight × effectiveDPR)
```

Overlay 與 WebGL canvas 必須共用同一 CSS 內容區，排除邊框／padding 差異。Resize 時重設 backing size 與 2D transform；避免反覆累乘 `scale`。讀取尺寸集中在 resize 或 frame 開頭，不在每條邊的迴圈反覆讀 DOM。一般 pointer 的 `clientX/Y` 先減去 canvas rect；不要再乘 DPR。[Canvas 尺寸與效能](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas)

[graph-contract.mjs](../examples/graph-contract.mjs) 有可測的 clip → CSS 點投影。範例拒絕畫面外的點；跨越視窗的線段需要另外裁切，不能因兩端都不在畫面就一律刪除。

**2D 覆蓋層沒有 WebGL 的 depth buffer。** 它能對齊節點，卻不能保證被前景物件正確遮擋。若近距離幾何遮擋是需求，改用受 depth test 控制的 3D 點／線／面或專門的深度合成方案。不要用提高 `z-index` 宣稱解決空間遮擋。

## 跨視圖生命週期

每個圖有自己的 `visible / size / layoutPending / fitPending / userInteracted / dataRevision`。只在可見、尺寸有效且目前資料位置已同步到 mesh 時 fit 相機。力學引擎宣告停止，不代表 mesh/world matrices 已更新；以渲染器的同步契約為準，必要時下一 frame 再核對資料世代並 fit。

使用者旋轉／縮放後取消待執行的自動 fit。保存鏡頭時包含資料範圍與格式版本；無效或被舊 bug 污染的鏡頭可以遷移一次，不能每次回頁都重設。離開視圖暫停其繪圖與計時；回來恢復既有視圖或明確重建，避免兩套 controller 同時寫相機。

## 逐層調校，先定位等待在哪裡

| 層 | 量測 | 對應做法 |
| --- | --- | --- |
| 來源／後端 | 傳輸、服務端計算、DB 查詢各自耗時 | 版本化完整輸入快取、合併相同請求；別用過期圖冒充最新結果 |
| 前端排版 | Worker／主執行緒耗時、第一次可操作時間 | 先呈現粗排，再背景細化；結果發布前核對 generation |
| JS 主執行緒 | long tasks、actionability、輸入到畫面 | 切分計算、Worker、合併一幀內更新，批次 DOM 讀寫 |
| 繪圖 | frame time、DPR、draw calls、可見物件、材質 | 顯示預算、共用幾何、批次／instancing，調整光暈半徑和模糊成本 |
| 快取生命週期 | cold／warm、hit／miss、revision、引用數 | 有上限、可取消、有明確 owner；不以取用時間當內容版本 |

主執行緒分段優先用支援偵測後的 `scheduler.yield()`，不支援時才用 Promise 包裝的 timer；如果一個單次運算本身就很重，仍應拆解或移到 Worker。不是把函式改成 `async` 就會讓出繪圖時間。實務上用小於影格預算的分段時間校準，不把 long task 的 50 ms 門檻誤當成流暢目標。[Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) 的 `performance` 指南據此查核。

重複同一 mesh 先考慮 instancing；靜態同材質物件可以合併，但保留獨立 picking 的 ID 對照。只有量測顯示大量不同 draw calls／GPU 計算需要時才評估 WebGPU；換 API 不會自動消除網路等待或不公平任務排隊。若導入 WebGPU，保留 WebGL 或可閱讀替代視圖，並測初始化失敗與 device loss。這是選型方法，不要求既有專案改寫渲染器。

靜止無動畫時採按需繪製；可見的持續動畫仍須排程。隱藏、暫停和減少動態模式各自定義何時停止。WebGL 故障保留資料與可用清單，提供明確重試；不要在錯誤中無限重建 context。
