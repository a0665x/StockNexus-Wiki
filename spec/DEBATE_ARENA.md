# 資訊辯論場 — 2026-12-19

## 全員入席、語言與階段提示

- 在草稿按「全員入席」即可安排支持方 4 席、反對方 4 席與評審 3 席。已有角色時「補齊空席」只填空位，使用「模型連線」目前選定的可用模型，保留既有名稱、模型、提示詞和權重。沒有可用模型時先打開連線設定。排席本身不執行推論，仍可只安排雙方各一位。
- `dist/arena.js` 的 `seatEveryone` 依股票寫草稿。`awaiting_review` 時只補這一庭的評審草稿。`readiness` 只在草稿能開庭時指向法槌。結辯完成後另按「開始評審」，即使三席已滿也不自動計費。送出、進行中、等候、停止及完成時，法槌上都沒有箭頭。停留在歷史庭次時選單跟隨該庭的即時狀態。
- `profileLabel` 依 `nameOrigin` 區分預設席名和自訂名稱。舊紀錄僅辨識確切相符的預設名稱。切換語言時同步更新席位、代理人、編輯框、對話雲與庭次署名，保留使用者正在輸入的名字、原始發言與引文。
- `dist/background-tasks.js` 依實際工作更新頁首的模式按鈕。場內以 `aria-busy` 與按鈕內的漸層水波標示當前操作及進行中的階段。等候使用者按鈕時停止水波。偏好減少動態效果時保留靜態高亮與文字。

## 模型要求的資料編號超出範圍

舊版 `readPacket` 一次拒絕整批無效或超過 8 筆的調閱。即使已經成功取材，立論時的一次補查仍可能使整席失敗。舊紀錄未保存被拒絕的編號，不能反推是哪一筆，也不會追改或自動重跑。

`chat/arena-protocol.mjs` 的 `selectLookup` 在查閱前先比對本庭封存目錄，去除外圍空白、統一大小寫、去重，依序保留最多 8 個有效編號。K 觀點展開的原始 E 資料不占額外名額。`readPacket` 仍拒絕越界輸入。`chat/arena.mjs` 的 `play` 只把實際讀到的資料記成事件。`lookupAdjustment` 在庭次紀錄列出修正統計。全部無效時不傳遞虛假的研究筆記，發言者以既有原文完成或明確保留。補查和格式修正各最多一次，原文逐字驗證與回合期限不變。

驗收涵蓋 `tests/arena.test.mjs` 的混合編號、空資料及捏造引文，`tests/arena_ui.cjs` 的自訂名稱、斷線與部分席位，`tests/arena_workbench.cjs` 的實際點擊、切換股票與語言，以及 `ARENA_EDITION_ONLY=1 node tests/arena_browser.cjs` 的結辯、等待、評審、終刊與減少動態效果。

正式 UI 改名為「資訊辯論場 / Information Debate Arena」，移除可見視角切換、動畫展示／暫停等控制項。排席時只提示下一步。保留原生鼠鍵互動、角色／黑板直接點擊及無 3D 備援。[現行契約](references/arena-viewport-controls.md) · [驗測證據](../design/workbench-interactions-20261205/README.md)。

# Interaction recovery — November 29, 2026

## Workbench navigation and seat assignment

News, LLM Wiki and Debate Arena share the same mode bar below the resizable header. Switching views preserves the mounted renderers. News keeps its 3D view and exposes retry/status on rendering failure; it never automatically switches to the historical channel timeline. Arena retains its own native seat/book fallback when WebGL is unavailable. Custom channel rules are managed in the News search sidebar, and the category highlight selector uses those rules in 3D.

In a seat's configuration dialog, choose an agent provider, check the bridge connection, then select or enter a model. Codex and Claude Code use their host accounts. Ollama lists local completion models. Google seats use the bridge user's Antigravity CLI account session. The connection check reads the adapter catalog. A successful model turn also depends on model access and quota.

跨專案重用角色／資產／互動時，讀 [3D 場景與角色方法](methods/scene-characters/README.md)。包含核准外觀、網格與切片的取捨、atlas／動作製作、中斷續作、遮擋與視角避坑；[來源附錄](methods/source-notes.md) 區分現行實作、舊失敗和未完成改善。本頁仍是 Arena 的業務契約。

目前 follow-up 契約：[切頁鏡頭、連通落點、模型／進度與事件視窗](references/arena-viewport-controls.md)。部署與驗測以 CURRENT_STATE 最新段落為準。

最新回報：切換 News/Arena 時的備援小角色閃現、被提起角色受到地面避障限制、畫質降級後恢復過慢，以及俯視切片變成薄邊。[原因、修正契約、表示方式限制與驗測](references/arena-interaction-recovery.md)。保留原任務、席位配置、真實資料與所選角色；切片視角修正不能宣稱完整 3D 建模。

# Latency tuning — November 29, 2026

User approved the measured tuning plan after the glass deployment (`96c3715`):

- Fixed simulation steps preserve travel time at 10/30/60 FPS; retain collision checks and interrupted-task resumption. Paused/hidden time does not cause catch-up jumps.
- First graph open paints an interactive graph immediately; expensive refinement runs in a worker with yielding fallback. Position caches include stock, frozen run/version, book/filter and topology; stale or closed views cannot publish results.
- Adapt backing resolution during sustained slow interaction frames, with bounded degradation and gradual recovery. Preserve geometry, selected assets, DOM text readability and reduced-motion/offscreen behavior.
- Push persisted hearing changes over a read-only event stream. Incremental updates retain existing source/turn DOM where unchanged; reconnect resyncs, unsupported/failed streams fall back to polling. Closing a viewer never cancels model work.
- Press/lift/drop feedback is immediate; background work must not gate input. Existing stock/language, truthful source graphs, reserve admission, model settings and sealed archives remain invariant. No additional paid inference is needed for acceptance.

Acceptance: deterministic frame-rate navigation; worker responsiveness/cancel/cache isolation; live push/reconnect/unchanged DOM; existing camera/drag suites; actual TSLA deployment and immutable archived-record hashes. GPU hardware FPS remains distinct from software-renderer measurements.

# Debate Arena 實作計畫與第一版操作規格

**目標**　讓正反兩組代理人對同一個研究命題交換論證，讓多位評審檢閱每條主張的原始引文。使用者可以重看某次辯論當時有哪些材料、哪些席位發言失敗、哪一段推論仍有爭議。新聞圖譜、L1、L2 和庭次各自保有來源與版本。

## 玻璃星河與 protocol 3（2026-11-29）

最新契約與實作：無地磚、無主場景連線的連續玻璃／流動星河；選定毛絨外貌的八方向切片；左右各四席及三個評審。左右廣域入席、可拖回席庫、封存庭次明確複製草稿、臨時拖動保留原任務和事件佇列。[資產、表示方式、互動與效能邊界](methods/source-notes.md)。

protocol 3 允許左右各一位，使用在席角色兼任空缺的立論、駁論、規劃、答辯職責，事件 recipient 與觀察員使用實際存在的席位。攻防完成後持久化 `awaiting_review`。POST `/api/arena/review` 只接受一至三個評審與獨立 `requestId`；再次驗證模型、封存評審設定、開始評審，相同請求不會重複模型呼叫。保存失敗回復待評審狀態；取消不能在 catalog 回應後被重新啟動。舊 protocol 2 與封存紀錄維持原義。

拖動只暫停空間表現，保留原 home、task、dwell 與 queue。放到地面重新找原目的地，交談使用對象當前位置；放到席庫才退出可編輯席位。歷史或正在執行的答辯不能改配置；待評審階段只允許編輯評審。角色之間維持安全距離、家具碰撞與資料區排隊。相同 seq 去重，不按書堆刪掉不同事件。無引文、資料不足、未達最終一致的 finding 不觸發共識慶祝。

## 1. 從 Paperclip 借用什麼

本次核對 Paperclip 提交 `635ed5a36480dc1886e6d18ee7eeb96f7486a81b`。下表把上游實作位置與本案採用方式對在一起。

| 上游元件 | 程式裡的行為 | StockNexus 的對應決策 |
| --- | --- | --- |
| Agent 資料與 adapter registry | Agent 存有 `adapterType`、`adapterConfig`。Server registry 依 type 選到對應的執行模組，模組可提供環境測試及執行能力。 | 使用者把角色放到席位後指定 runtime、模型、自訂角色指示。角色外觀、席位職責、模型各自獨立。[Agent schema](https://github.com/paperclipai/paperclip/blob/635ed5a36480dc1886e6d18ee7eeb96f7486a81b/packages/db/src/schema/agents.ts) · [Registry](https://github.com/paperclipai/paperclip/blob/635ed5a36480dc1886e6d18ee7eeb96f7486a81b/server/src/adapters/registry.ts) |
| 任務分派與 heartbeat | Issue 指派到 agent 後，assignment wakeup 服務排入喚醒，heartbeat 管理獨立執行、狀態和輸出。同一個模型可受不同 agent 使用。 | 庭次分派給座位。例：`con-challenger → Iris → claude / sonnet`。主持流程將題目、角色、前一輪發言與證據包交給該 adapter。後續用 turn ID 接入排程與恢復。[Issue routes](https://github.com/paperclipai/paperclip/blob/635ed5a36480dc1886e6d18ee7eeb96f7486a81b/server/src/routes/issues.ts) · [Assignment wakeup](https://github.com/paperclipai/paperclip/blob/635ed5a36480dc1886e6d18ee7eeb96f7486a81b/server/src/services/issue-assignment-wakeup.ts) · [Heartbeat](https://github.com/paperclipai/paperclip/blob/635ed5a36480dc1886e6d18ee7eeb96f7486a81b/server/src/services/heartbeat.ts) |
| Runtime 與認證 | Codex、Claude Code、Gemini 各自有接合程式，入口、配置、登入錯誤與 session 語意由該 adapter 處理。Registry 也有 HTTP、process 類型。 | 先提供四個具名 runtime。席位表單只處理配置，服務主機管理憑證。自訂 HTTP agent 在後續階段加入來源與權限清單。[Adapters](https://github.com/paperclipai/paperclip/tree/635ed5a36480dc1886e6d18ee7eeb96f7486a81b/packages/adapters) |
| 預算保留、結算 | 建立執行與實際用量入帳是不同事件。 | 第一版限制發言次數並保存可取得的 token。下一階段才用價格表、預留與結算建立金額硬上限。[Budget reservations](https://github.com/paperclipai/paperclip/blob/635ed5a36480dc1886e6d18ee7eeb96f7486a81b/server/src/services/budget-reservations.ts) |

## 2. 如何開庭

1. 從工作台頂部開啟 **資訊辯論場**。首次開啟為空庭。選定研究標的，在中央黑板填寫可受證據檢驗的命題，例如「NVDA 本季資料中心收入成長主要由出貨量增加帶動」。
2. 將左側角色拖到場景中的支持方或反對方立牌，也能先點角色再點立牌或指定席位。雙方各有立論員、駁論員、推論規劃員、總答辯員。上方一至三個評審席可各選不同環境、模型及權重。角色可以跨色、跨職務入席，以席位所示職責為準。
3. 在配置視窗填入代理人名稱、runtime、模型及額外角色指示。確認後，代理人會進入此瀏覽器可重用的席庫。點已入席角色可編輯；拖回席庫或按「移出席位」即可離席。設定另一個席位時按關閉可放棄該次變更。
4. 正反雙方各有至少一席配置完成，且主機可偵測所選環境與模型後，點 **審判台上的法槌**，選擇繁體中文或 English，按 **確認並敲槌** 開始辯論。畫面上方會列出本庭的發言呼叫上限。每個已選服務都會收到本庭封存材料，可能包括綁定到該股票的研究文件原文。
5. 從「庭次紀錄」檢視來源、每席回應、回合失敗、引用、判決與個別票。重大爭點可留下未決結果。既有庭次保留當時的席位配置，後續改動瀏覽器的草稿不會改寫已開庭紀錄。

### 場內操作與驗收

- 辯題空白時指向黑板。有辯題後，半透明箭頭只標出還缺人的一方。雙方各有一位並且模型可用後，箭頭指向法槌。模型未連線時提示檢查設定。
- 點法槌只開啟語言確認視窗。取消或按 Esc 保留草稿，不敲槌也不呼叫模型。確認後敲擊一次並送出一次請求。送出中鎖定，拖動不開庭。敲完後法槌回到原位，槌座持續可見。底座前後保留取書走道，滿席也能通行。待評審時引導使用者確認一至三位評審，再按「開始評審」。鍵盤可用相同控制項，減少動態效果時省略敲擊動畫。WebGL 不可用時保留文字操作。
- 滑鼠移到分隔線時，分隔線亮起並顯示調整方向。左右拖動可調整席庫與右側欄寬度。上下拖動可調整場景與庭次紀錄、標的設定與角色、角色與我的代理人、本庭來源與已儲存觀點，以及 Chat 訊息與輸入區的高度。沒有相鄰內容時隱藏對應分隔線。
- Chat 輸入區往上拉時，輸入框增高，訊息區等量縮小並可獨立捲動。保留草稿和送出按鈕。手機沿用抽屜式側欄，仍能上下調整。Arena 在本機獨立記住各個尺寸，視窗縮小時限制範圍。鍵盤聚焦分隔線後按方向鍵微調，雙擊或 Home 恢復該處預設。
- 審判台上方看板依庭次階段顯示四輪攻防（立論、攻防、深化、總答辯）。準備、第二輪後重整、等待評審、評審進度及結束狀態另列，不能把模型工作次數當輪數。
- 頁首列出實際背景工作。查看已停止或中斷的庭次時，看板保留停止階段，進度列只計成功完成的工作，另列取消數。法槌鎖定，場景上方提示「沿用本庭配置」。沿用只複製題目與席位到草稿，清除舊對話雲。再次敲槌才開新庭，舊庭次及證據保持唯讀。
- 角色頭頂顯示最新已完成的簡報、主張或評核。最近兩位以短句預覽，其他角色及窄畫面只顯示省略號。滑鼠停留、鍵盤聚焦或觸控可讀內容，Escape 關閉。執行中的回覆只提示處理中，切換庭次清除舊內容，下方保留完整紀錄。
- 手寫命題以漢字與英文字詞估計語言，單一股票代碼不作判斷。確認視窗預選命題語言，無法判斷時沿用介面語言。使用者可改選，切換介面不改寫手寫草稿。範本命題直接使用所選語言的內建文字。
- 確認後，庭次的 `language`（`zh-Hant` 或 `en`）固定黑板、準備、攻防、評審和整份公報的語言。評審即使在切換介面或重啟後才加入，也沿用原庭次語言。重新選擇輸出語言需沿用配置另開新庭。操作按鈕與操作提示跟隨介面。來源引文保持原文。
- 選擇與手寫命題不同的語言時，開庭請求附上原題語言 `topicLanguage`。先發方的立論員在原有準備回合提供單一譯題 `boardTopic`，僅供黑板與公報使用。檢索、舉證、重新編輯及存檔保留 `topic` 原題。譯題缺漏或格式無效時標示原題，不追加模型呼叫。新庭次不要求或儲存另一語言的 `caption`。未綁定語言的舊紀錄仍可按介面語言顯示公報欄位及既有摘要，不重跑模型。
- 3D 畫面直接點左、右書堆分別檢視新聞及 Wiki，隱藏重複圖譜按鈕，鍵盤及無 WebGL 的操作入口保留。預設為標的資料庫，從庭次事件進入則顯示封存證據。共享新聞的三維力導向引擎，在背景排列既有節點及連線。旋轉、縮放、重設視角、懸停讀標題與選取高亮直接鄰居都不改寫來源或加入開庭材料。沒有快照時不補造新聞關聯，位置與距離不代表因果。
- 驗收指令為 `ARENA_PANES_ONLY=1 node tests/arena_browser.cjs`（分隔線、看板與對話雲）、 `ARENA_GUIDE_ONLY=1 node tests/arena_browser.cjs`（入席與法槌）、`ARENA_ATELIER_ONLY=1 node tests/arena_browser.cjs`（取書與圖譜）和 `node --test tests/arena_motion.test.cjs tests/arena_ui.cjs tests/arena_controls.cjs`（路徑、深度、分階段送出）。

| Runtime | 模型與認證方式 | 可用性判讀 |
| --- | --- | --- |
| Codex | 使用專案現有 Codex SDK 與主機登入。從橋接目錄選模型。 | 可讀到模型目錄。實際登入狀態及模型配額仍以模型回應為準。 |
| Claude Code | 主機 `claude auth login` 或主機 API 憑證，透過 `claude auth status` 查核。席位填寫該帳號可用的模型或別名。 | 讀取 CLI 的登入狀態，只將可用與否傳回瀏覽器。個別模型權限在呼叫時確認。 |
| Ollama | 在橋接主機啟動 Ollama、下載模型，清單讀自本機 `127.0.0.1:11434/api/tags`。 | 必須能讀到已安裝模型，推論走 `/api/chat`。 |
| Google Antigravity CLI（席位 ID 仍為 `gemini`） | 在橋接主機以同一使用者執行 `agy` 登入 Google，使用 `agy models` 顯示的模型 ID。 | 連線檢查列出帳號模型。每回合在暫存工作區啟動無工具的讀取角色，從標準輸入接收封存材料。 |

首次安裝沿用專案的 `./run.sh chat setup`。既有 Docker 安裝在方便中斷作業時執行 `./run.sh up` 載入更新；該流程也會依模組版本更新主機橋接。入口為 `/arena`。草稿可在橋接離線時編輯。不同席位選相同 runtime 時共用該主機已授權的帳號，角色指示與每次呼叫的上下文獨立。目前支援單一受信任工作台；多人部署的帳號與庭次隔離列在階段 3。

## 3. 辯論、證據與裁決

| 階段 | 誰參與、看得到什麼 | 留下的紀錄 |
| --- | --- | --- |
| 資料準備 | 兩隊平行。立論員先看封存來源目錄，自選 E 原文與 K 背景節點。規劃員讀同隊簡報與選取的材料，預判反方假設。 | 實際讀取的索引、交給隊友的簡報與攻防路線。 |
| 立論、駁論 | 每庭隨機決定先手，雙方輪流說話。只要已有對方發言，每一席必須回應最近的對方 Claim。 | 命題 ID、回應哪一條、論據與逐字引用。 |
| 隊內重整 | 任一方在前兩輪發言請求重整，駁論結束後由該隊總答辯員檢視新材料與對手攻防。雙方都有需要時平行執行。 | 各隊更新策略的簡報，在下一輪送交隊友。 |
| 深化、總答辯 | 兩方繼續交替發言。規劃員檢驗替代解釋，總答辯員說明哪些推論仍然站得住腳。每次公開發言最多主動補查一次封存索引。 | 新命題、回應鏈、補查對象及實際通過比對的引文。 |
| 獨立評審 | 評審平行查看完整發言及相同封存材料，逐條核對原文、評分與說明。 | 個別判斷、加權裁決、優勝方或平手／未決。 |

準備四席、公開交替八席、評審一至三席。加上至多兩席隊內重整與八次補查後的追加呼叫，每庭上限為 32–36 次席位模型呼叫，含每次發言／評核至多一次格式修正。每席 180 秒期限涵蓋補查與格式修正。逾時或失敗會記錄於該席，下一席可接續已成功的論點。觀察員只在使用者提問時另行呼叫，並行讀取當時的庭次快照。

**法庭工作台**　保留原頁首、圖譜模式按鈕和已載入的背景工作區。左欄排席，中欄觀看法庭，右欄在「索引來源」和「Chat Agent」之間切換。角色沿用席位選定的毛絨外貌。實際的調閱、引文核對與簡報交接事件會驅動席位與書堆動作；偏好減少動畫時保留文字與高亮。點書堆可查閱所選股票的新聞圖或 Wiki。點歷史調閱事件則只顯示本庭封存的節點、關聯與引用，並高亮當時的選取。沒有節點或快照邊時如實顯示。

**上層 Chat Agent**　使用該庭支持方總答辯席的 runtime 和模型，另開唯讀詢問。可讀取雙方簡報、命題、正在執行的席位、查證紀錄及裁決。回答依送出問題時的紀錄，無法更動發言、排程與票數。

**什麼算證據**　新聞如果只說「公司提高資本支出」，原句可以支持「公司公告提高資本支出」。若辯手進一步主張「因此次季每股盈餘會上升」，評審須檢查支出如何影響盈餘、時點及替代解釋。兩方都缺少這些材料時，兩方都可以得到「目前材料不足」。研究材料的覆蓋、引文存在與命題成立是三件可以分開檢驗的事。

**第一版證據包**　由 Web 服務端在開庭時唯讀擷取，前端提交的來源包會被服務端重建。最新 30 日新聞最多 8 篇；最新已儲存新聞圖譜快照最多 3 條邊與端點文章；最多 4 段當時可用、經股票綁定的文件；已發布 L1 最多 6 個節點，每節點最多 2 條核過位置的封存引文；近 30 日內最新一份既存 L2 取最多 3 條命題，各自從該 L2 的原始快照解析最多 6 個被引用的 L1 節點，保留較早觀點的連結。每個可引用原文片段最多 1,600 字元。L2 推論及圖譜關聯以背景資料提供，正式判決須回到新聞或文件。初版取樣依時間與固定上限，擴大到封存範圍外的題目搜尋、跨標的及選擇特定歷史版本留到階段 2。

**票怎麼算**　每位評審對每條 Claim 給出支持、反證、材料不足或棄權，記錄理由與可信度、邏輯、反駁、完整性四項 0–4 分。支持與反證至少須附一段可在封存材料逐字找到的引文。評分讓研究者理解分歧；裁決採評審預設權重 1、可調 1–5 的絕對過半。分母包含所有配置的評審；格式錯誤或失敗的整張評審票視為棄權。以權重 2、1、1 為例，兩票權重合計 2 仍是未決，合計 3 才通過。相同 runtime 與模型的評審在紀錄裡有共同偏誤提示。精確引文檢查只證明文字出現在該版本；引文與結論的關聯留給獨立評審及人類查閱。

**如何選出優勝方**　每位評審對每一方的命題取平均論證分。支持得 1 分再加四項品質總分除以 16，有反證扣 1 分，其他項目計 0 分。兩方均有受評命題且至少有一項獲支持時，較高平均分的一方得到該評審的票，分數相同投平手，其他情形棄權。總票數依配置權重計算，支持、反對或平手需取得全體權重過半，否則未決。可展開紀錄查看每位評審的雙方平均分與投向。

### 庭次流程與議庭公報

- 下方流程依封存材料、準備、立論、攻防、深化、結辯、評審、終刊排序。發生隊內重整才插入該節點。執行中有帶光尾的光點沿連線流向目前節點，該節點輕跳。點選時，節點、紀錄與對應的場內書堆或發言席同步亮起。等待入席、停止、已完成時不持續流動。偏好減少動態時保留靜態標記。點選節點聚焦該階段，後續即時更新保留選擇，可回到目前階段或查看全部紀錄。
- 評審在同一次獨立評核中可提交 `edition.focus`（已評核的命題 ID）與 `edition.chart`（逐項分布 findings、加權票 votes、四輪裁決 rounds、免圖表 none）。無效建議忽略。各席編排建議各計一次，平票或缺少建議時優先採有引文的命題、已記錄的加權票或逐項分布。票數、分數與裁決沿用封存資料，編排不參與計分，顯示報紙也不再請求模型。
- 3D 木製印刷機從草稿起常駐前排中央，拖曳機身可在前排移動，按 Escape 取消移動。放下時保留角色的取書通道與工作，拖動不開報紙、不轉動相機。切換庭次保留位置，重新載入回到中央。
- 結案或部分完成且至少一位評審成功評核已裁決的實際命題後，印刷機才循環出紙並在出紙處提示可閱讀與另存。點擊紙張、機身、提示或下方終刊開啟同一份公報，按 Escape 關閉。減少動態時靜態展示，無 WebGL 仍能讀終刊。未分勝負可刊出，舊庭次若無總票只列逐項判斷。全部評審失敗、取消、中斷和等候評審都不出刊。換庭或沿用配置即撤下舊報。
- 「另存 HTML」以敲槌確認的語言下載單一離線公報，檔名及 HTML 語言標記一致，內含圖表、裁決與可展開的引用。只封裝公報，不含腳本、席位設定或整份證據包。離線檔保留外部原文連結，造訪原始網站仍需連線。
- 公報列出命題、焦點論證、評審理由與不同意見、可用的圖表和評分表。展開命題查閱回應關係、評核及逐字引文。瀏覽器驗收用 `ARENA_EDITION_ONLY=1 node tests/arena_browser.cjs`，評核與編排隔離用 `node --test tests/arena.test.mjs`。

## 4. 工程分期與驗收門檻

| 階段 | 實作範圍 | 可接受的完成結果 |
| --- | --- | --- |
| 1 · 已實作，待實機帶帳號驗收 | 空庭、角色與拖放、每席模型設定、唯讀證據快照、固定回合、逐項評審、庭次保存與回放。採用專案既有 Python API + Node bridge。 | 使用者能從空席開庭。固定測試可重現雙方均不足、失敗席位與棄權、不實引文及重啟中斷。上線時另以有權限的帳號執行一次短庭。 |
| 2 · 擴充證據與交互詰問 | 擴充 Knowledge Gateway 提供限定範圍的 REST/MCP 工具，依黑板題目檢索、去除同源轉載，回傳真實 DB 邊、原文範圍、available_at。支援 NVDA + VIX、研究者勾選來源與結束日期。允許評審要求補證、辯方答覆一次。 | 固定案例含晚到文件、重複轉載、L2 推論及矛盾報導。鎖定時間後可重播，清楚顯示缺哪一類材料、補查了哪些來源。 |
| 3 · 多帳號與可靠排程 | Registry 持久 ID 與版本，認證引用存在主機 credential store。增加 provider 登入狀態及連線測試、自訂 HTTP adapter 白名單、每個角色的工具權限。排程加 turn ID、租約、心跳、發言輸出事件、對單席重試、金額預留及用量結算。 | 不同帳號與庭次資料隔離；同一發言重送不重複立項。可分別診斷等待席位、認證、限流、模型生成與解析失敗。超出預留金額會在下一次派送前停止。 |
| 4 · 評審校準與反偏誤 | 盲化發言人與正反順序，明示同一模型家族、同源新聞及共享假設；聚合同家族票重。建立有人類標註的支持、反證、未決與兩方均不足校準集。 | 對調左右席位、複製相同模型評審，記錄逐條判決的變動率。按標註報告引文不相干率、未決率、評審分歧及權重敏感度，校準結果隨版本保存。 |
| 5 · 研究回寫與演化 | Debate Memory 增加已證實、待追蹤、反駁與延伸關係。把候選 Claim 與既有 Wiki 觀點比對，產生預覽差異，由研究者審核，核准後單向寫入帶來源的 Wiki 新版本。 | 新聞原文可追至版本及片段，庭次可追至評審與模型。拒絕候選不改 Wiki，同一決議再次送審不重複建點。下一庭可同時看到舊裁決與新反例，且能區分研究產物與原始資料。 |

## 5. 儲存與介面契約

- `dist/arena.html`、`arena.js`、`arena.css` 管理席庫、銀河知識樹場景、主題白板與逐項裁決顯示。首次入席時把角色指示、runtime 與 model 存入本機席庫，可重用至其他標的。股票的題目與席位分開保存。
- `news_atlas/arena.py` 是知識與來源邊界。沿用同源檢查及唯讀 SQLite 連線，經私有 Unix socket 派給 `chat/service.mjs`。所選股票是資料邊界。未指定股票時庭次使用空證據包。
- `chat/arena-adapters.mjs` 對外提供 `catalog()` 與 `turn(profile, prompt, signal)`。後者回傳文字及實際可取得的用量。新 runtime 的測試須涵蓋可用性、失敗、取消及結果擷取。
- `chat/arena.mjs` 按席位建構上下文、分派回合、驗證 Schema、比對引文及彙總權重。逐庭檔案存於橋接資料目錄的 `private/arena/<uuid>.json`，以暫存檔原子更名保存。第一版一次接一庭，所有已授權使用此本機工作台的人共用庭次歷史。
- `GET /api/arena/catalog` 讀執行環境；`GET /api/arena/runs` 列出庭次；`GET /api/arena/run?id=<uuid>` 讀含配置、證據包、回合與票的完整紀錄；`POST /api/arena/start` 接受 `id, instrument, topic, seats`；`POST /api/arena/cancel` 接受庭次 ID。`POST /api/arena/observe` 接受庭次 ID、問題與近期對話，回傳答案及快照時間。同一 ID 與同一配置可安全重送。變更同一 ID 的配置回應 409。
- 自動驗證分為證據閘道、辯論與投票、adapter 契約、介面操作四組。Python 執行 `python -m unittest discover -s tests -p test_arena.py`；Node 執行 `node --test tests/arena.test.mjs`；介面測試使用 jsdom，在 Debian 安裝 node-jsdom 的環境執行 `NODE_PATH=/usr/share/nodejs node --test tests/arena_ui.cjs`。測試資料與正式資料隔離。

## 6. 研究資料與工作台操作

### Stock, language and evidence

- Direct entry uses the explicit stock, otherwise the saved Arena stock, NVDA if available, then a stock in the real local catalog. A stock-specific editable question is created without inventing research findings. Existing drafts remain per stock.
- Selecting a stock immediately clears the old background graph and loads cached News plus the saved Wiki. News reads an inclusive 365-day window, with no provider search. Wiki uses its version-aware cache and can load while hidden. Both owners reject stale responses. Empty Wiki means empty opinions, not the previous stock. Failures leave an explicit retry control.
- The shared workbench language preference reaches the iframe immediately, including already-open controls. Original news, model statements, user questions and quotations stay verbatim. Textarea placeholders are translated without modifying values.
- `GET /api/arena/library?instrument=...` returns all stored article identities, bound document passages, the union of saved news snapshot pairs, the published L1 graph and completed local L2 claims linked to their pinned L1 revisions. The book opens this catalog even during replay. The graph draws the full catalog while the searchable node list pages by 60. Hearing events open the separately frozen packet.
- Loading, genuinely empty and failed reads have different states. Opening a book shows a modal 3D inspector, a native node list, original content, quotations and source links. The selected hearing continues to display its **sealed packet**, separate from the broader current library.
- History is filtered by stock, a recent completed/running discussion is discoverable below the board, and `/arena?instrument=...&run=...` reopens a specific hearing across reloads.

### Models and whiteboard

The visible Model connections control explains all four runtimes, host setup and availability. Each seat can choose a different runtime/model. Quick setup fills empty seats up to four per side and three reviewers. It never starts inference. Local Ollama does not require authentication; cloud models require Ollama sign-in. Claude Code uses host `claude auth login`; Codex reuses host login. Google uses the Antigravity CLI account session and reads available models with `agy models`.

The board edits through a labeled textarea and renders its unchanged text in a real handwritten typeface after blur or Ctrl/Command+Enter. Clicking the text resumes editing; drafts survive stock switches. LXGW WenKai TC Regular is self-hosted as WOFF2, with `font-display: swap` and the upstream OFL license. Source: Google Fonts commit `590eaaa6aa9447b4b7165d7768511a3ace35af5a`; full CJK coverage costs approximately 4.9 MB. No font/CDN request leaves the application at runtime.

### Real-model defect and correction

The first authorized NVDA execution (`bb1fb3d8-3280-48d8-9a85-e9b541a36f59`) completed preparation but rejected all eight speeches: the prompt omitted citation-count/length limits and did not sufficiently distinguish raw E text from K interpretations. The validator remains strict. Prompts now give every applicable schema limit, require unchanged contiguous source-language quotations and explain the E/K boundary. A speech or ballot may make one format-correction request under the same deadline; its rejected response never becomes evidence. Repeated fabricated quotes still fail. A hearing is bounded by `30 + 2 × reviewer count` model calls including optional lookups, regrouping and corrections.

The second authorized run (`ed8ebfda-70f5-462a-b697-4ad9c1b2ec14`) used Codex `gpt-6.1-sol`, eight debate seats and one reviewer. It completed 13 turns, eight claims and eight reviews with no failed turn or format correction; all 47 speech/review citations passed a fresh exact-text audit. Its one reviewer voted against by a narrow aggregate score. This is an observed model decision over the sealed evidence, not an independently validated investment conclusion or multi-reviewer consensus. Both histories remain saved; nothing was rewritten to disguise the first failure.

### Remaining checks

- Physical Jetson FPS/power, touch hardware, Safari and Firefox remain unmeasured. Chromium verifies functionality and rendering budgets. Stationary geometry is batched by material, graph nodes are instanced, and the idle/hidden scene stops rendering.
- Actor routes avoid furniture, but simultaneous actors do not reserve shared aisles. Directional sprite sheets may improve turning; the existing eight-pose gait remains procedural.
- Claude/Gemini authentication and real inference have not been performed on this host; they currently report unavailable. A successful Codex hearing does not prove cross-provider quality or quota.
- Topic matching uses title and text terms. A user can pin older or differently worded material in the draft before opening the hearing.
- The sample has one reviewer. Judge diversity, calibration, shared-source/model bias and semantic relevance of technically valid quotations still need research evaluation.

## Side placards and gavel

The bench signs and reviewer plaque use translated button labels on 3D surfaces. Their click and drop targets follow the camera. Native buttons remain available to keyboard users and as the fallback without WebGL. The gavel only starts a new debate from a ready draft. Start review is a separate action after the four rounds. Readiness, model use and the next target are shown together.

Given a new court with a question, dragging a character onto one sign leaves only the other sign highlighted. Once both sides have a configured character, clicking the gavel opens a language check. Only confirmation starts the hearing, once. The hearing language also governs the review and archived issue. The review step requires a separate click. Opening a saved hearing preserves the sealed record.

## 2026-12-19　恢復原庭次與啟動評審

- `dist/arena.js` 的 `resumeHearing` 優先讀取網址指定且符合股票的庭次。只提供股票時，沿用該股票選取的進行中或待評審庭次，其次檢查最新一庭是否進行中或待評審。兩者都沒有時，保留曾在此股票查看的已結束或部分完成庭次，避免回到舊的待評審場次。若已選「返回排席」或編輯草稿，重整後保留草稿。換股、編輯及手動選庭優先於延遲的清單回應。不同股票不共用草稿選擇。
- `dist/arena-shell.js` 從新聞或 Wiki 回到同股票時保留庭次網址。顯示舊程式的長開分頁會透過既有庭次列表請求比對 `X-Arena-Revision`，部署後顯示手動重新載入提示。更新提示不會自動中斷編輯或發起推論。尚未包含這項偵測的舊分頁需先重新整理一次。
- `awaiting_review` 表示四輪結束，等待使用者確認。隱藏已跑滿的攻防進度條，顯示「評審尚未開始」、入席人數和呼叫上限。法槌停用，只有「開始評審」可讓 `submitHearing` 送出該庭的評審請求。重新整理、切頁、補席和語言切換均不能代替此動作。進入 `judge` 後依實際席數計算結束數，報告失敗席位。原立論失敗時仍可評核其他有效主張，三位評審都交卷時進度列標示評審完成和先前失敗的階段，整庭仍標為部分完成，保留原始缺漏與評審結果。
- 執行 `node --test --test-force-exit tests/arena_ui.cjs tests/arena_controls.cjs` 檢查延遲、跨股、草稿、回上一頁和三席進度。以 `ARENA_EDITION_ONLY=1 node tests/arena_browser.cjs` 檢查等待、執行與終刊的箭頭和水波。以 `BDD_SCENARIO=hearing node tests/arena_user_journeys.cjs` 在隔離伺服器操作四輪、切頁、只用股票重開、連按評審、查看裁決。分開記錄功能是否通過及等待是否超時。
