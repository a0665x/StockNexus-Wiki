# 場景執行、方向、拖放與續作

[選型](README.md) · [資產流程](asset-pipeline.md) · [驗收](lessons-and-acceptance.md)

## 座標、方向和時間先統一

以下以 Y 向上、XZ 平面行走、角色正面朝 +Z 為例。其他專案可換約定，但資產、導航、相機和 picking 必須一致。

角色 heading 來自前進方向或正在互動的目標，與相機獨立。若位移為 `(dx, dz)`，目標 heading 為 `atan2(dx, dz)`。角色到相機的水平向量得到 cameraAzimuth；`relative = wrap(heading − cameraAzimuth)`，再以相對角度選方向圖。

`viewIndex = round(relative / (2π / views)) mod views` 適用於等角度圖。manifest 必須採相同符號約定；移動相機只改選圖和貼片朝向，不改角色任務的 heading。正上方水平向量接近零時，沿用上一個穩定 azimuth，避免浮點雜訊讓角色亂跳方向。切換邊界可加入小幅遲滯，但需保留真正轉身的回應。

貼片朝向可跟隨相機 yaw／pitch 以保持可見；世界 heading 仍單獨保存。從高角度看到正面是表示法的限制；需要頭頂細節時必須補素材或換網格。[directional-sprite.mjs](../examples/directional-sprite.mjs) 示範相對方向、UV、最短角度插值和時間取樣。

模擬採固定步長累積器，畫面在前後狀態間插值；限制每幀追趕次數，避免慢 frame 造成無限補算。對超長停頓重設基準並記錄丟棄的累積時間，不能一回背景就瞬移。較低但可追趕的 FPS 應保留相近移動時間；低到超過追趕上限時，要承認模擬可能落後。外部任務時間／完成狀態不以這個動畫時鐘計算。

## 深度、透明與點擊

對具實心輪廓的角色，可先選 alpha cutout：透明像素丟棄，實心部分 depth test／depth write。它能減少透明排序錯誤，但過高 cutoff 會剪掉柔軟毛邊。半透明身體、玻璃和軟毛需要另外評估 blending、排序、透明深度策略或更完整材質；不能直接沿用 cutout 假裝支援透光。

Raycast 命中的是矩形面，不一定是角色輪廓。透過同一格、同一 UV 轉換／鏡像讀 alpha 再確認命中。alpha 可在載入時讀一次；避免每次 pointermove 都從 GPU 回讀。需要 CORS 可讀素材，否則 Canvas 會被污染而不能讀像素。

畫面與 picking 一律使用 CSS 尺寸，不因 backing resolution 降低而改變操作範圍。被家具正常遮住的角色不必畫穿家具，但設定／移出操作要有穩定的原生列表入口，不能只剩可能被遮住的 3D 錨點。

## 拖動是一個可取消的狀態機

```mermaid
stateDiagram-v2
  [*] --> Working
  Working --> Pressed: pointerdown
  Pressed --> Working: click 開啟設定
  Pressed --> Held: 位移超過拖動門檻
  Held --> Landing: pointerup
  Held --> Restoring: cancel／lost capture／blur／切頁
  Landing --> Returning: 可達安全落點
  Landing --> Restoring: 無安全落點
  Landing --> Reserve: 明確放入預備區且允許離席
  Returning --> Waiting: 目標資源忙碌
  Returning --> Working: 可續作
  Waiting --> Working: 取得資源
  Restoring --> Working: 恢復可行位置與原工作
```

確認按到可操作角色後，記錄 pointerId、原位置和操作狀態並 capture pointer，避免越出元素邊界就失聯；超過拖動門檻才進入提起狀態。相機在這次候選手勢期間讓出控制，未拖動的放開才當 click。`pointerup`、`pointercancel`、`lostpointercapture`、blur、unmount 都交給同一個冪等收尾路徑，解除 capture 並恢復相機。取消回到原位置若已被佔用，也要走安全落點規則。[Pointer capture](https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture)

提起後的 preview 是在家具上方搬移，不是地面行走，因此不拿 walking collision 阻擋它。可以在提起期間暫時提高呈現優先權；放下必須恢復正常深度和 scale。鏡頭能否在拖動中改變由產品明定，不能讓兩個手勢 owner 同時修改座標。

拖放坐標先由 ray 與拖動平面求交；接近平行、超出合理範圍時保留最後有效位置。落點驗證至少包括：

1. 精確位置與導航 snap 後的格點都可站立。
2. 按角色半徑膨脹障礙，與其他角色保留空間。
3. 候選點與續作目標位於同一連通區；不是空白地面就一定走得回去。
4. 找不到可達位置時回復可行的原位置，並給可理解回饋；不要留下永遠 `route=[]` 的角色。

格網場景可用 BFS 建連通區、A*／BFS 找路。導航只在必要時更新，不對每個 pointermove 重算全世界。複雜多層場景改用 navmesh／樓層連接，不能讓 XZ 平面演算法穿越樓板。

## 工作和資源比動畫更重要

暫時搬動保存 `actorId / home / taskId / target / dwellProgress / queue / waitSince`；角色返回後接續同一件工作。目標若是移動中的另一角色，要重新取對方現在的位置。明確放回預備區才改可編輯配置，不能把一般落地解讀成離席。

角色被提起時如何處理工作站 reservation 要有明確規則：釋放可避免其他角色被無限阻擋；若採保留，必須有可取消／到期機制。放下後已中斷工作應有穩定的排隊票號或等價優先序。新任務不能在每次釋放後搶先重新取得資源。

資源 owner、等待佇列與角色動作分開；定義「工作完成即釋放」還是「離開站位才釋放」。若等走回 home 才釋放，後面的人可能多等很久。公平排程需要測多個等待者、取消、被拖起和移除；只加一個 `resumePending` 判斷不能宣稱整個系統已具 FIFO 公平性。

外部任務完成／失敗／共識是可驗證事件；空間動畫只是呈現。不要因角色剛好聚集或原地跳躍就宣稱任務成功。相同事件 ID 去重，尚未呈現的新事件保留順序；拖動不應重送模型、付款或其他外部工作。

## 載入、切頁與資源所有權

```text
loading → assets decoded → first complete frame → ready
        ↘ actual failure → usable fallback → explicit retry
```

載入中顯示穩定 loading 介面。備援角色若尚未取得 3D 投影位置，應等成功 frame 後切換，或在真正失敗時使用獨立的原生排版，避免短暫出現錯位的小圖列。明確區分保留場景和銷毀場景，不要切頁時重建一半又沿用舊事件監聽。

| 資源 | Owner 與釋放時機 |
| --- | --- |
| 原始 atlas、共用 geometry、資產 promise | Asset manager；引用計數／頁面生命週期；失敗 promise 可重試 |
| 每角色 UV 狀態、獨立材質、動作狀態 | Actor；移除角色時釋放自己的副本 |
| renderer、RAF、controls、observer、pointer listeners | Scene；隱藏暫停，銷毀解除 |
| Worker、layout 結果、等待中的 request | 工作 owner；generation 核對，關閉時取消或釋放引用 |
| 真實資料與進度 | 應用資料層；不因銷毀畫面而取消業務工作 |

Three.js 的 geometry、material 與 texture 需要各自適當 dispose；移除 mesh 或 dispose material 不會自動釋放它使用的共用貼圖。先查 ownership，不能每個 actor 都 dispose 同一張原圖。[Three.js 資源清理](https://threejs.org/manual/pages/how-to-dispose-of-objects.html)

## 效能與文字互動

先量測 CPU／GPU／資料／排隊四種成本。顯示中的緩慢背景動畫仍會繪圖；真正的 idle、hidden 和 reduced-motion 才可以停。動態解析度只改 backing buffer，不改 CSS、角色大小或路徑；持續慢 frame 才降低，恢復使用不同門檻與冷卻時間防止振盪。**恢復必須包含 idle／pause 路徑**，不能只等快速 active frames，否則停止操作後仍模糊。

降低 draw calls 優先共用材質、合併靜態物件與 instancing；不能為降低數字破壞選定輪廓。光效和陰影有預算，保留輸入回饋和內容可讀性。主執行緒重工作先讓回饋有機會繪製，再交 Worker／分段運算；單純改為 async 不會變成背景執行。

若物件表面可以寫字，3D 命中後開原生輸入介面，保留焦點／IME／Esc／儲存與取消；內容變更再更新 CanvasTexture。等待字型可用後重繪，且只在文字／尺寸／語系改變時更新。中文換行、字級和對比以實際可讀距離驗收；使用 `textContent` 或 Canvas 文字繪製，不將使用者文字當 HTML。鏡頭聚焦方便閱讀，但不能是唯一可開啟編輯的途徑。
