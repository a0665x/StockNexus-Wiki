# Arena 使用者旅程與等待紀錄 — 2026-12-01

使用者要求以一般人的操作習慣驗收：連續點擊、換頁、換股、拖放、取消及重試；每一步需記錄等待時間、當下頁面變動、預期與實際結果。這份契約補足既有功能測試，不以最後一個 PASS 代替整段體驗。

## 執行與證據

[執行入口](../../tests/arena_user_journeys.cjs) 直接使用 Playwright 操作真實 Chromium。Given／When／Then 和可觀測結果在各旅程檔中一起維護；不另放一份沒有執行的 `.feature` 副本。

```sh
NODE_PATH=/tmp/arena-browser-tools/node_modules \
BDD_OUTPUT=/tmp/arena-user-journeys \
node tests/arena_user_journeys.cjs

# 可重播單一或多個旅程；此例包含慢回覆與原文內容核對
NODE_PATH=/tmp/arena-browser-tools/node_modules \
BDD_SCENARIO=network,stocks BDD_OUTPUT=/tmp/arena-stock-journeys \
node tests/arena_user_journeys.cjs

# 真實服務的安全操作：不呼叫模型、不修改伺服器工作區偏好
NODE_PATH=/tmp/arena-browser-tools/node_modules \
BDD_BASE_URL=http://127.0.0.1:8765 BDD_STOCK=NASDAQ:TSLA \
BDD_SCENARIO=navigation,explore BDD_OUTPUT=/tmp/arena-live-journeys \
node tests/arena_user_journeys.cjs
```

依賴沿用專案瀏覽器測試：`playwright` 與 `/usr/bin/chromium`，可用 `CHROME_BIN` 指定。`BDD_SCENARIO` 預設 `all`；`BDD_SEED` 預設 `20261201`。`BDD_TRACE=1` 額外輸出每個旅程的 Playwright trace；`BDD_STRICT_UX=1` 讓等待預算警示也回傳非零退出碼。一般模式中，功能失敗仍必定非零；功能成功與體驗預算各有獨立狀態。

本輪環境為 Node 22.19.0、Playwright **1.65.1**、Chromium **156.0.8078.73**（Ubuntu 22.04.5）。其他 checkout 若尚未準備瀏覽器測試依賴，可用 `npm install --prefix /tmp/arena-browser-tools playwright@1.65.1` 建立相同 Node 套件位置，並安裝 Chromium 或以 `CHROME_BIN` 指定已有的執行檔；不把 `/tmp` 已有工具當作永久專案依賴。

每次輸出 `report.html`、`report.json`、`steps.jsonl`、逐步前後／失敗 PNG，以及隔離服務的 `fixture.log`。HTML 可直接開啟並展開事件時序、HTTP、長任務和狀態差異。`BDD_REPORT` 在瀏覽器與 fixture 清理完畢後才印出；未完成清理時報告維持 running，清理失敗或未知旅程記為失敗，不能把中斷的命令當通過。輸出可能含新聞及自訂命題，屬本機診斷資料；不要整包當公開 telemetry。預設放 `/tmp`，需長期保存時指定自己的目錄。

## 可執行行為

| 旅程 | Given／使用者動作 | 必須看到的結果 | 程式入口 |
| --- | --- | --- | --- |
| `navigation` | 同一股票 Arena → News → Wiki → Arena，連續三次 | 保留股票、圖與資料可見、沒有錯位的備援角色列 | [runner](../../tests/arena_user_journeys.cjs) |
| `network` | 背景 News 讀取遇到一次 503，按重試 | 明示同步失敗；重試後成功且 News 與 Arena 同股 | [arena-core](../../tests/journeys/arena-core.cjs) |
| `stocks` | 開書／讀節點、Escape、TSLA → AMD → NVDA；延後真實 TSLA HTTP 回覆 | 最後選股優先；Arena、Wiki 書及 News 原文都為 NVDA；無 Wiki 的 AMD 不殘留舊節點 | 同上 |
| `editor` | 快速排席、修改名稱／prompt／模型、Escape 取消、Codex → Ollama、重新載入 | 草稿取消保留舊值；模型屬於新執行環境；已儲存設定可重開 | 同上 |
| `spatial` | 提起實際 3D 角色、Escape、放在空地、左右提回預備區、拖入另一側；旋轉後配置規劃員 | 真正取得拖曳狀態；回到原位置；預備庫保留設定；席位入口不被視角控制蓋住 | [arena-interactions](../../tests/journeys/arena-interactions.cjs) |
| `windows` | 事件窗拖動／縮放／關閉重開、點 3D 黑板、中文輸入、切語系後取消、390px 手機寬度 | 位置尺寸保留、非 modal、焦點可返回；未儲存命題不覆蓋舊值；關閉按鈕在視窗內 | 同上 |
| `explore` | 固定 seed 的十二次 News／Wiki／事件／縮放與資料書操作 | 可返回 Arena、沒有殘留對話框或失效入口；seed 可重播 | 同上 |
| `hearing` | 兩位答辯人開庭、連點、提起真正正在工作的角色再放下、切頁、讀第一及第四輪、後加入評審、連點、沿用配置 | 一次開庭／評審請求；拖放保留原任務與席位；真實四輪進度、雙方引用與裁決、草稿可再編輯 | [arena-hearing](../../tests/journeys/arena-hearing.cjs) |
| `recovery` | 慢模型中停止；模型失敗後查看原因、回排席再編輯 | 已停止／失敗清楚可見，沒有假完成或假勝負，設定可繼續使用 | 同上 |

## 量測的意思

- `elapsedMs`：整步操作開始至預期結果成立，包含 Playwright 等待控制項可操作及連續動作時間。`actionMs` 與 `outcomeWaitMs` 分開列出；長手勢不應直接被解讀為伺服器延遲。
- `lastInputToOutcomeMs`：最後一個輸入事件至本步結果被觀測的時間，適合與拖曳本身所花的時間分開看。自動選單操作的事件會保留 `trusted` 標記，不冒充真人測量。
- `firstDomChangeMs`：第一個輸入之後首次觀測到的 DOM 變動；只是時間上的相關性，不保證是該操作的視覺回饋。Canvas 變動靠結果與截圖驗證，不能把沒觀測到 DOM 當作零毫秒。
- 前後截圖與狀態擷取在計時之外。報告保留 iframe 可見性、URL、語言、股票、來源、對話框、焦點、席位、進度，以及有界的 DOM 事件；失敗時保留最後實際值。消失的狀態記為 `after: null`，DOM 屬性取實際變動的元素，另列最近有 ID 的 `scope`，不拿父層屬性冒充子項變更。
- HTTP 紀錄有狀態碼、收到 headers 和完整回應時間，以及本步結束仍 pending 的請求。SSE pending 不等於失敗。不記錄認證 headers 或 request bodies。`longtask`／Event Timing 是瀏覽器診斷，不能當作實際使用者 INP 或 DB-only 時間。
- 冷啟動預算 15 秒、一般複合步驟預算 2.5 秒；涉及動畫或模型 fixture 的步驟另列明確預算，DOM 回饋檢視門檻 2 秒。預算警示保留供評估，不為了綠燈而調高。預設 SwiftShader／DPR 0.7，不能宣稱為硬體 FPS、真實模型速度或所有人的等待時間。

## 隔離與可維護邊界

[Python fixture](../../tests/arena_workbench_server.py) 建立暫存 SQLite，提供真實 HTTP／來源／工作區；`--journey` 啟動 [隔離 bridge](../../tests/arena_journey_bridge.mjs)，直接使用正式 `createArena`、持久化與 `streamArena`。只有外部 model adapter 使用固定且有原文引述的輸出；`[SLOW]` 與 `[FAIL]` 讓模型邊界可重播。這不是對模型品質或正式登入的驗證。

旅程透過滑鼠、鍵盤、原生表單與公開頁面操作，**不呼叫應用內部 action、不改 localStorage／角色 queue 來安排成功結果**。3D diagnostic 只讀螢幕位置與動作／落點，配合真實 pointer pickup/drop；不以內部 `returning` 旗標取代已抵達、閒置的使用者可見結果。

正式模式只執行 `navigation`、`explore`；其他旅程明確記錄 skipped。正式模式攔截 workspace 寫入，保留真實資料讀取及既有唯讀 cache 計算；任何嘗試呼叫模型／搜尋的行為會阻止並讓測試失敗。兩種模式都阻止 Wiki／Chat 寫入（包括實際啟動用的 `/api/wiki/jobs`）與新聞搜尋；只有 fixture 可啟動測試庭次。Wiki 的 POST `/api/wiki/range-counts` 是 `plan(counts_only=True)` 的本地唯讀統計，明確放行，不能因 HTTP method 把正常切頁計數擋掉。

[記錄器自身測試](../../tests/journey_recorder.cjs) 用真實按鈕與延後畫面，確認成功、預算警示及故意不成立的預期都能誠實記錄。場景／快照只是證據，不能取代結果判斷。

## 本輪重現與修正

1. **快速切回上次股票，背景 News 留在中途股票**：原 `arena-shell.js` 只比較 `syncedStock`，沒有考慮另一股票正在同步。新增 `syncingStock`，以最新進行中的選擇決定是否發起同步，舊 ticket 不得發送完成狀態。`stocks` 已先重現 News=AMD／Arena=NVDA，再驗證同一操作改為 NVDA。
2. **視角控制蓋住角色席位**：展開的 `details` 使用絕對定位，覆蓋場景右上角入口；真實點擊被 `tiltDown` 攔截。讓展開內容保留在 toolbar 正常排版中，維持原生 summary 鍵盤操作，使用相同 `spatial` 流程驗收。
3. **中途拖放後原任務被後續工作插隊**：`lift` 釋放書堆使用權，另一位角色在 `release → next` 的同一更新中反覆取得下一項工作；真正開庭的 pointer 測試觀測到原任務等待超過 60 秒。`next` 現在讓已放下、正在等待接續的原任務先取得資源。驗收同時核對原工作／角色／席位、離開落點的距離和 Walk 動畫，不能只看 task 存在。另一位讀者尚未結束時仍需等待；功能成功與 8 秒的體感預算分開判定。

最新執行結果和未解等待警示以 [TESTING](../TESTING.md)、[CURRENT_STATE](../CURRENT_STATE.md) 為準；未跑的瀏覽器／觸控／硬體環境不能宣稱通過。維護入口見 [CodeGraph 查詢表](../codegraph/QUERIES.md)。
