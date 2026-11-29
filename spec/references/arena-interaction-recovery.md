# Arena 切頁、拖曳與畫質恢復

使用者在延遲版本上回報四件事：News Graph 切回 Arena 時出現錯位的小角色排列；提起角色後拖到某處就卡住；降低解析度後恢復過慢；俯視角色會像紙片。修正以所選毛絨外貌、原任務／席位、真實資料與模型配置保持完整為前提。

## 可重現的原因與驗收

| 情境 | 已重現的原因 | 修正契約與測試 |
| --- | --- | --- |
| 模型仍在載入時，News → Arena | 第一個 WebGL frame 前顯示了原生平面配置；延遲 GLB 的實際工作台測試看到 9 個備援小角色。載入後重複切換，iframe 與角色 ID 均保留，未重現重複建立模型。 | 第一個 3D frame 完成才揭露席位；載入失敗仍能使用原生備援。`tests/arena_reentry.cjs` 檢查載入中、三次切換與真正載入失敗。這是本次重現的原因，不是全站記憶體洩漏稽核。 |
| 滑鼠保持按住，拖過家具 | Pointer capture 仍有效，但預覽使用地面 `walkable` 條件，停在家具邊界。無 WebGL renderer 的實際 pointer/raycast 測試仍會失敗，可排除解析度 resize 是此案例的必要原因。 | 提起過程可穿過障礙上方，放下才找安全落點；正常深度在放下後恢復，原 home/task/queue 不變。`tests/arena_drag_constraints.cjs` 加完整 `arena_atelier.cjs`。 |
| 桌邊放下後反覆等待 | 真實落點 `x=-5.78,z=0` 可站立，但導航四捨五入成 `x=-6,z=0` 後落進桌子排除區，`route=[]`。滿席時第一候選被別的角色擋住，也會挑到另一個同類問題落點。 | `safePlacement` 與 `route` 共用 `snap`；精確位置及網格位置都必須可走且與其他角色保持距離。`arena_motion.test.cjs` 覆蓋左右／空席／滿席並實際走回 home；pointer 測試也使用全席佔用，檢查放下後可恢復路徑。 |
| 持續慢影格後停止操作 | `quality.sample` 在非 active 狀態只清計數，不能提高 scale，依賴快速 active frames 才能恢復。 | 約 700 ms 的 idle samples 後恢復基準解析度；互動注意窗口結束後才開始 idle 計時。暫停／黑板編輯的安靜畫面立即恢復。`tests/arena_performance.test.cjs` 的兩秒 idle 回歸。受瀏覽器排程阻塞時，不保證牆鐘時間上限。 |
| 鏡頭升到俯視 | 角色是八方向切片，原本只依鏡頭 yaw 轉向。實際像素測試從正面 4,987 降至近垂直 0。 | 額外依相機 elevation 調整切片，保留世界 heading 與原 atlas；同一測試三個角度均約 4,999 像素。`tests/arena_top_view.cjs` 及既有方向／深度像素測試。 |

## 表達方式與邊界

角色仍是相機俯仰感知的多方向動畫切片，沒有新增真正的身體俯視貼圖或完整立體雕刻模型。這次修正「切片被側著看」的消失／薄邊，不把它描述為完整 3D 建模。相機不改角色的任務朝向；通常仍使用 alpha test 與深度寫入，只有被提起時優先呈現，避免家具遮住拖曳回饋。家具和地面維持既有實體場景。

## 驗證與交接

從 repo 根目錄執行：

```sh
NODE_PATH=/tmp/arena-browser-tools/node_modules node --test tests/arena.test.mjs tests/arena_ui.cjs tests/arena_motion.test.cjs tests/arena_performance.test.cjs
NODE_PATH=/tmp/arena-browser-tools/node_modules node tests/arena_reentry.cjs
NODE_PATH=/tmp/arena-browser-tools/node_modules node tests/arena_drag_constraints.cjs
NODE_PATH=/tmp/arena-browser-tools/node_modules node tests/arena_top_view.cjs
NODE_PATH=/tmp/arena-browser-tools/node_modules node design/arena-cosmos-v4/probe-orientation.cjs
NODE_PATH=/tmp/arena-browser-tools/node_modules node tests/arena_browser.cjs
PYTHONPATH=.:tests python3 -m unittest test_server test_arena_cosmos -q
```

紅／綠測試已重現載入閃現、拖曳截斷、落點無路可走、idle 無法恢復畫質與俯視薄邊。實際執行結果及部署狀態以 [TESTING](../TESTING.md) 與 [CURRENT_STATE](../CURRENT_STATE.md) 的最新段落為準，查碼入口見 [CodeGraph 定位](../codegraph/QUERIES.md)。隔離測試使用測試資料；正式驗收僅讀取既有庭次、改動瀏覽器本機草稿，不因空間互動啟動付費推論。
