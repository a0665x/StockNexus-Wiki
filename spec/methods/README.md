# 可重用的 Web 視覺開發方法

這裡保存兩套可移植到其他領域的方法：**可探索的發光 3D 關係圖**，以及 **具有角色、資產與可中斷互動的 3D 場景**。它們從實際開發與使用者修正經驗整理而來；核心文件不依賴股票、新聞、辯論、特定後端或模型供應商。

## 選擇閱讀路徑

| 想完成的事 | 從這裡開始 | 接著讀 |
| --- | --- | --- |
| 把資料關係畫成可探索的星塵節點圖 | [Graph 架構與實作順序](graph-3d/README.md) | [光效與渲染](graph-3d/rendering.md) → [教訓與驗收](graph-3d/lessons-and-acceptance.md) |
| 製作一致的角色、家具與場景 | [場景與角色的選型](scene-characters/README.md) | [資產製作流程](scene-characters/asset-pipeline.md) → [執行與互動](scene-characters/runtime-and-interaction.md) → [教訓與驗收](scene-characters/lessons-and-acceptance.md) |
| 找出原專案的實作、歷史失敗和測試 | [來源與證據附錄](source-notes.md) | 附錄中的程式、測試與事故紀錄；這一份才與原專案綁定 |

「星塵感」在第一套指可解釋的節點光暈、關係漸層與焦點淡入淡出；不代表資料天然具有方向、因果或粒子流。第二套的角色可以是網格，也可以是方向切片。**切片放入 3D 世界不會自動成為完整立體模型。**

## 帶到另一個專案

複製兩個方法資料夾及 `examples/` 即可保留核心方法與範例。此目錄的索引與 `source-notes.md` 是選讀；後者的相對連結需要原專案，不屬於可獨立搬移的核心。沒有必要複製原應用、資料庫或整包美術資產。

先填寫自己的需求，再按每套指南的順序實作：

```text
呈現的實體／關係：
關係來源、方向與證據：
使用者最常做的三個操作：
資料量／同時可見物件量：
允許的鏡頭範圍與最低支援裝置：
角色外觀、動作、可否被中斷：
視覺參考與不可改變的外觀特徵：
首次可操作／輸入回饋／任務完成的時間預算：
真實資料、隔離測試與外部服務的界線：
版本、資產授權、重建與發布方式：
```

| 通用概念 | 可以替換成 |
| --- | --- |
| node / edge | 文件與引用、設備與依賴、人物與合作、課程與先修關係 |
| focus / selection | 要探索的主題／正在閱讀的單一項目；兩者分開 |
| actor / role / appearance | 角色實例／目前職責／外觀，不互相綁死 |
| task / resource / home | 工作／共享工作站或資料／固定返回位置 |

本系列的流程、限制與驗收是可移植的設計建議；不宣稱所有建議都已在原專案實作。附錄另列「已核對實作」「歷史失敗」「未完成限制」，避免把方法論誤讀成產品完成清單。

## 範例的使用邊界

兩份無外部依賴的 ESM 範例展示容易寫錯的邊界，不是一個新的渲染 SDK：

- [graph-contract.mjs](examples/graph-contract.mjs)：資料驗證、渲染副本、顯示預算、同次請求保護與齊次座標投影。
- [directional-sprite.mjs](examples/directional-sprite.mjs)：世界方向到切片索引、atlas UV、時間取樣與最短轉向。
- [verify.mjs](examples/verify.mjs)：可離線執行的案例，包含拒絕無效資料、相機旋轉、atlas 邊界與不同更新頻率。

在複製後的資料夾執行 `node examples/verify.mjs`；在本儲存庫根目錄則執行 `node spec/methods/examples/verify.mjs`。使用支援 ESM 與 `structuredClone` 的 Node.js。這只驗證範例契約，不取代實際瀏覽器、GPU、視覺或無障礙驗收。

實作前固定渲染器與 addon 版本，核對該版本的官方 API。特別是力導向圖套件的建構方式、內部物件欄位和 Three.js 貼圖設定，不能因為曾經可用，就直接跨版本複製。
