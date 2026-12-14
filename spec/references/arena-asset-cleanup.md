# Arena 資產清理與 README 入口

## 2026-12-14 發佈範圍

- 議庭及角色預覽沿用玻璃星河場景、六款角色、星河貼圖、動作表、索引與授權。選樣階段的 A、C、E、F 圖、五張 Paperclip／ClipLab 舊角色圖（scout、planner、challenger、lead、judge）、兩張未選星河場景、兩張未選透明材質圖與已否決的試作圖退出主分支。舊版可由 Git 提交 `2c8270b` 查閱。
- B、D 兩張曾選用的原圖移到 `design/arena-assets-v1/`。保留後來選定的 C-deepsky、六人設計、P 系列及替代身形原圖、可編輯來源和驗收紀錄。這些設計檔不隨 Docker 映像發佈。
- 開啟 `/arena/characters` 時仍可預覽與下載動作。請求舊選樣頁 `/arena/assets`、選樣檔或舊角色 PNG 時一律回 404。以 `tests/test_arena_models.py` 驗證 HTTP 邊界，`node tests/arena_assets.cjs` 驗證 Git 素材清單。
- README 入口以[操作導覽契約](operation-guide.md)為準。以下為當時紀錄，選樣頁及原圖發佈規則已由本節取代。

## 2026-12-09 歷史紀錄

以目前議庭與角色預覽實際載入／提供下載的素材為準。使用者確認：原本中英 README 架構示意圖、Arena 原始角色及場景設計參考圖必須保留；README 點原圖才進入互動資料流。標誌只裁切上下留白，不重新生成。

## 保留與移除

| 資產 | 決定與依據 |
| --- | --- |
| `dist/arena-models/cosmos-scene.glb` | 保留：`arena-models.js` 載入的目前玻璃星河家具場景；內嵌貼圖與 buffer，沒有外部歷史模型依賴 |
| `atelier-{round,egg,triangle,pillow,cloud,pear}.png`、`atelier-galaxy.png` | 保留：議庭與角色預覽目前使用的六款八方向角色及星河材質 |
| 六張 `atelier-*-motions.png`、`atelier-motion.json` | 保留：角色預覽頁仍提供下載，不能只依主場景的網路請求判為無用 |
| `dist/arena-assets/`、`dist/arena-characters/` | 保留：原始六組選樣圖、角色參考圖、目錄、授權及選樣頁。參考圖不必是 runtime 貼圖才值得保留 |
| `design/`、`docs/media/` | 全部保留：原始設計圖、可編輯來源、製作提示、驗證紀錄，以及 README 中英示意圖與視覺母版 |
| `planetarium.glb`、`woodland.glb`、`scholar.glb`、`scholar.png` | 移除：被現行場景／角色取代的四個衍生輸出 |
| `cosmos-cast.glb`、`cosmos-motion.json`、六張 `cosmos-*.png` 與六張 `cosmos-*-motions.png` | 移除：已被 atelier 方向切片取代的 14 個衍生輸出 |
| `plush-slices.json`、六張 `plush-*.png` 與六張 `plush-*-atlas.png` | 移除：已被 atelier 取代的 13 個舊角色輸出 |

合計移除 **31 個檔案、31,524,821 bytes（約 30.1 MiB）**，同步移除其公開路由。歷史產物仍可從 Git `812f3d5` 取得，不搬到另一個打包目錄繼續佔用體積；歷史製作腳本與設計來源保留，日常啟動不執行它們。舊設計紀錄中提及的歷史輸出是當時成果，不代表目前套件仍含該檔案。

## README 與標誌

2026-12-11 更新：中英示意圖入口已改為 GitHub Pages，見 [目前操作導覽契約](operation-guide.md)。使用者另指定只保留 `dist/stocknexus-wiki.png` 作為品牌 logo；刪除根目錄的 `stocknexus-wiki.png`、`stocknexus-wiki_v1.png`、`stocknexus-wiki_v2.png`，以及 `dist/stocknexus-wiki_v1.png`、`dist/stocknexus-wiki_v2.png`。README、工作台與 HTTP 路由已使用保留的同一份圖，無需改路徑；原始架構示意圖及角色／場景參考圖仍保留。README 新增的是可複製的技能提示詞，不恢復先前移除的操作截圖區塊。

以下為 2026-12-09 當時的入口與裁切紀錄：

- `README.md` → 原始英文示意圖 → `http://127.0.0.1:8765/guide/en.html#dataflow`。
- `README.zh-TW.md` → 原始繁中示意圖 → `http://127.0.0.1:8765/guide/#dataflow`。
- 移除 README 的「Follow the interface／跟著畫面操作」介紹、例圖和參數表，完整教學及雙語截圖仍保留在 `/guide/`。
- `dist/stocknexus-wiki.png` 從 2172 × 724 裁為 2172 × 252；保留原圖 y=239…490 的全部像素，不改字樣、透明度或顏色。頁首既有可見範圍計算仍適用。

## 驗證情境

| Given | When | Then |
| --- | --- | --- |
| 目前議庭 | 載入場景與六款角色 | 使用現行資產，沒有遺失檔案或重新執行模型 |
| 角色預覽頁 | 切動作、方向、語言與下載 | 六款角色與現行動作表仍可用 |
| 原始概念選樣 | 開啟 `/arena/assets` | 六組原圖與選樣操作仍完整，沒有 API 寫入 |
| 被淘汰的輸出 URL | 請求該檔案 | 回 404，不留下指向不存在檔案的路由 |
| 中英 README | 點原始示意圖 | 開啟對應語言資料流；README 本身不自動啟動教學 |
| 裁切後標誌 | README 與工作台顯示 | 上下空白縮減、字樣完整、透明背景保留 |

`tests/test_arena_models.py` 驗證現行角色索引、內嵌場景依賴、HTTP 原件與 31 個淘汰路由；`tests/test_arena_cosmos.py` 保留現行場景幾何與動作表驗收。僅針對淘汰產物的 woodland／plush 舊測試隨其輸出退休，不取消現行場景或角色互動測試。

## 本次驗證

- `PYTHONPATH=.:tests python -m unittest test_arena_models test_arena_cosmos test_operation_guide test_server`：46 項通過。
- `tests/arena_browser.cjs`：實際 WebGL 場景、角色提起／續作、六款預覽、動作、語言、縮小畫面及暫停通過；沒有瀏覽器錯誤或模型請求。
- `tests/arena_assets.cjs`：原始六張選樣圖、鍵盤、復原、匯出與手機頁面通過；沒有 API 請求或寫入。
- 中英 Markdown 的瀏覽器預覽各只含標誌與原始示意圖；實際點擊後進入相應語言的 `#dataflow`。裁切 PNG 與原圖指定區域逐像素相同；297 份保護範圍內的參考檔 SHA-256 不變。
- 完整舊 `browser_workbench_header.py` 不能報為通過：它仍假設窄螢幕側欄貼齊 header 而未計入模式分頁列；局部修正該假設後，又發現原有 320px English「關聯設定」按鈕超出約 7px。裁切前原 PNG 也重現兩項問題，屬既有問題，未變更該測試或產品布局。本次另外驗證四種寬度（1223／690／390／320）與兩語系的標誌可見像素均完整位於圖框內；1223／690／390px 均不超出視窗，320px 英文整個頁首既有橫向溢出仍存在，標誌約超出 6px，不能宣稱該寬度完整無溢出。
- 本機驗證記錄與截圖：`/tmp/stocknexus-cleanup-20261209/`，不納入 Git。
- 8765 部署：healthy image `107a6a7566da492f236b29226b452a7c3481c12164da1532190db02bb92eaf7b`，沿用既有資料掛載。37 個路由內容逐位元相同、31 個退休路由回 404、297 份原始參考檔不變，前後 14 份新聞／Wiki DB 與 8 份原 PDF 指紋相同，工作清單為空。映像只使用本次提交內容，沒有納入原先存在的其他標誌刪檔或 `worktrees/`。
