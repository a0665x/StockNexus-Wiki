# 資訊辯論場 — December 5, 2026

正式 UI 改名為「資訊辯論場 / Information Debate Arena」，移除可見視角切換、動畫展示／暫停與操作提示。保留原生鼠鍵互動、角色／黑板直接點擊及無 3D 備援。此項優先於下方歷史工具列需求。[現行契約](references/arena-viewport-controls.md) · [驗測證據](../design/workbench-interactions-20261205/README.md)。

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

Implemented and deployed as `1dd5b23`; both production suites and the exact TSLA deep link pass. [Behavior-based verification, measurements and deployment proof](../design/arena-cosmos-v4/latency/README.md).

# Debate Arena 實作計畫與第一版操作規格

**目標**　讓正反兩組代理人對同一個研究命題交換論證，讓多位評審檢閱每條主張的原始引文。使用者可以重看某次辯論當時有哪些材料、哪些席位發言失敗、哪一段推論仍有爭議。新聞圖譜、L1、L2 和庭次各自保有來源與版本。

## 玻璃星河與 protocol 3（2026-11-29）

最新契約與實作：無地磚、無主場景連線的連續玻璃／流動星河；選定毛絨外貌的八方向切片；左右各四席及三個評審。左右廣域入席、可提回預備區、封存庭次明確複製草稿、臨時拖動保留原任務和事件佇列。[資產、表示方式、互動與效能邊界](../design/arena-cosmos-v4/README.md)。

protocol 3 允許左右各一位，使用在席角色兼任空缺的立論、駁論、規劃、答辯職責，事件 recipient 與觀察員使用實際存在的席位。攻防完成後持久化 `awaiting_review`。POST `/api/arena/review` 只接受一至三個評審與獨立 `requestId`；再次驗證模型、封存評審設定、開始評審，相同請求不會重複模型呼叫。保存失敗回復待評審狀態；取消不能在 catalog 回應後被重新啟動。舊 protocol 2 與封存紀錄維持原義。

拖動只暫停空間表現，保留原 home、task、dwell 與 queue。放到地面重新找原目的地，交談使用對象當前位置；放到預備區才退出可編輯席位。歷史或正在執行的答辯不能改配置；待評審階段只允許編輯評審。角色之間維持安全距離、家具碰撞與資料區排隊。相同 seq 去重，不按書堆刪掉不同事件。無引文、資料不足、未達最終一致的 finding 不觸發共識慶祝。

實際驗測與部署狀態見 [TESTING](TESTING.md)／[CURRENT_STATE](CURRENT_STATE.md)。以下內容是被替代的 C 試作與早期協定，不能代替最新完成證據。

## C 組空間互動試作（2026-11-29；未部署，外觀／效能審查未過）

使用者已選定 C — Deep Sky Atelier，取代早期 D/B 環境與有衣著、有腳的 sprites。六種外形使用不透明的實體 GLB、漸層和軟布表面；轉鏡頭會看見不同側面，角色朝向由移動、查閱或討論對象決定。四方向、七動作的 672 格 PNG 是從相同模型／動作程式匯出的資產，不是場景內的角色平面。

- 點可見角色設定 runtime、model、prompt；拖角色在世界地面搬位。抓取偏移、pointer capture、取消、家具與其他角色間距共同決定合法位置。草稿按股票保存；歷史角色可搬位觀看，設定仍唯讀，明確複製到下一場才編輯。
- 點實際黑板聚焦，在板面內的原生 textarea 輸入中文。完成後回到原視角並以粉圓字型呈現；Esc 取消，IME 選字不提交。場景外 Topic Board 已移除，鍵盤入口為「編輯命題」。
- 資料書堆呈現目前股票的真實 preview 或庭次封存 packet；點擊開 Graph 與原文。地面星系／遠景星圖只作裝飾，不能被敘述為真實邊或因果。
- A* 按角色安全間距規劃，資料區有保留與排隊；無路可走就等待重算，不假造已歸位。角色與接收討論者互相朝向。Agree 僅在同一 claim 有至少兩位不同 reviewer 的一致有效 finding 時觸發一次，不以單人結論或輪詢重播代替共識。
- 手機先呈現場景，透過「角色席位」展開 44px 原生控制；桌面側欄、書籍與鍵盤替代仍保留。閒置、隱藏、減少動態效果、手動暫停，以及 WebGL/GLB 載入失敗都有對應行為。

[資產與重建](../design/arena-cosmos-v4/README.md) · [當前驗測](TESTING.md) · [實際部署狀態](CURRENT_STATE.md)。以下第一版資料與歷史外觀描述保留演進脈絡；當前行為以本節及最新狀態為準。

## 1. 從 Paperclip 借用什麼

本次核對 Paperclip 提交 `635ed5a36480dc1886e6d18ee7eeb96f7486a81b`。下表把上游實作位置與本案採用方式對在一起。

| 上游元件 | 程式裡的行為 | StockNexus 的對應決策 |
| --- | --- | --- |
| Agent 資料與 adapter registry | Agent 存有 `adapterType`、`adapterConfig`。Server registry 依 type 選到對應的執行模組，模組可提供環境測試及執行能力。 | 使用者把角色放到席位後指定 runtime、模型、自訂角色指示。角色外觀、席位職責、模型各自獨立。[Agent schema](https://github.com/paperclipai/paperclip/blob/635ed5a36480dc1886e6d18ee7eeb96f7486a81b/packages/db/src/schema/agents.ts) · [Registry](https://github.com/paperclipai/paperclip/blob/635ed5a36480dc1886e6d18ee7eeb96f7486a81b/server/src/adapters/registry.ts) |
| 任務分派與 heartbeat | Issue 指派到 agent 後，assignment wakeup 服務排入喚醒，heartbeat 管理獨立執行、狀態和輸出。同一個模型可受不同 agent 使用。 | 庭次分派給座位。例：`con-challenger → Iris → claude / sonnet`。主持流程將題目、角色、前一輪發言與證據包交給該 adapter。後續用 turn ID 接入排程與恢復。[Issue routes](https://github.com/paperclipai/paperclip/blob/635ed5a36480dc1886e6d18ee7eeb96f7486a81b/server/src/routes/issues.ts) · [Assignment wakeup](https://github.com/paperclipai/paperclip/blob/635ed5a36480dc1886e6d18ee7eeb96f7486a81b/server/src/services/issue-assignment-wakeup.ts) · [Heartbeat](https://github.com/paperclipai/paperclip/blob/635ed5a36480dc1886e6d18ee7eeb96f7486a81b/server/src/services/heartbeat.ts) |
| Runtime 與認證 | Codex、Claude Code、Gemini 各自有接合程式，入口、配置、登入錯誤與 session 語意由該 adapter 處理。Registry 也有 HTTP、process 類型。 | 先提供四個具名 runtime。席位表單只處理配置，服務主機管理憑證。自訂 HTTP agent 在後續階段加入來源與權限清單。[Adapters](https://github.com/paperclipai/paperclip/tree/635ed5a36480dc1886e6d18ee7eeb96f7486a81b/packages/adapters) |
| 預算保留、結算 | 建立執行與實際用量入帳是不同事件。 | 第一版限制發言次數並保存可取得的 token。下一階段才用價格表、預留與結算建立金額硬上限。[Budget reservations](https://github.com/paperclipai/paperclip/blob/635ed5a36480dc1886e6d18ee7eeb96f7486a81b/server/src/services/budget-reservations.ts) |
| 半透明立體角色 | UI 讀取角色外觀；avatar worker 可由 ClipLab 的姿勢與色盤渲染靜態頭像。 | 五個角色使用相同上游造型系統離線繪製成透明 PNG，隨專案附 MIT 聲明。法庭拖曳使用靜態圖，一頁有十一席也無須為每席建立 WebGL 場景。[AgentAvatar](https://github.com/paperclipai/paperclip/blob/635ed5a36480dc1886e6d18ee7eeb96f7486a81b/ui/src/components/AgentAvatar.tsx) · [Avatar worker](https://github.com/paperclipai/paperclip/blob/635ed5a36480dc1886e6d18ee7eeb96f7486a81b/server/src/services/agent-avatar-worker.ts) · [ClipLab provenance](https://github.com/paperclipai/paperclip/blob/635ed5a36480dc1886e6d18ee7eeb96f7486a81b/packages/shared/src/cliplab/PROVENANCE.md) |

## 2. 第一版如何開庭

1. 從新聞工作台的 LLM Wiki 右側點 **Debate Arena**，或從 Wiki 工具列進入。首次開啟為空庭。選定研究標的，在中央黑板填寫可受證據檢驗的命題，例如「NVDA 本季資料中心收入成長主要由出貨量增加帶動」。
2. 將左側角色拖到空席，或先點角色再點席位。雙方各有立論員、駁論員、推論規劃員、總答辯員。上方一至三個評審席可各選不同環境、模型及權重。角色可以跨色、跨職務入席，以席位所示職責為準。
3. 在配置視窗填入代理人名稱、runtime、模型及額外角色指示。確認後，代理人會進入此瀏覽器可重用的席庫。點已入席角色可編輯；拖回席庫或按「移出席位」即可離席。設定另一個席位時按關閉可放棄該次變更。
4. 雙方各四席及至少一位評審配置完成，且主機可偵測所選環境與模型後，點 **敲槌開庭**。黑板下列出本庭的發言呼叫上限。每個已選服務都會收到本庭封存材料，可能包括綁定到該股票的研究文件原文。
5. 從「庭次紀錄」檢視來源、每席回應、回合失敗、引用、判決與個別票。重大爭點可留下未決結果。既有庭次保留當時的席位配置，後續改動瀏覽器的草稿不會改寫已開庭紀錄。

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

**法庭工作台**　保留原頁首、圖譜模式按鈕和已載入的背景工作區。左欄排席，中欄觀看法庭，右欄在「索引來源」和「Chat Agent」之間切換。角色以帽子、煙斗、書、領帶、評審假髮區分。實際的調閱、引文核對與簡報交接事件會驅動席位與書堆動作；偏好減少動畫時保留文字與高亮。點書堆顯示本庭封存的新聞快照邊、Wiki 節點／關係與引用。點某一條歷史調閱事件可看到當時的高亮。沒有節點或快照邊時如實顯示。

**上層 Chat Agent**　使用該庭支持方總答辯席的 runtime 和模型，另開唯讀詢問。可讀取雙方簡報、命題、正在執行的席位、查證紀錄及裁決。回答依送出問題時的紀錄，無法更動發言、排程與票數。

**什麼算證據**　新聞如果只說「公司提高資本支出」，原句可以支持「公司公告提高資本支出」。若辯手進一步主張「因此次季每股盈餘會上升」，評審須檢查支出如何影響盈餘、時點及替代解釋。兩方都缺少這些材料時，兩方都可以得到「目前材料不足」。研究材料的覆蓋、引文存在與命題成立是三件可以分開檢驗的事。

**第一版證據包**　由 Web 服務端在開庭時唯讀擷取，前端提交的來源包會被服務端重建。最新 30 日新聞最多 8 篇；最新已儲存新聞圖譜快照最多 3 條邊與端點文章；最多 4 段當時可用、經股票綁定的文件；已發布 L1 最多 6 個節點，每節點最多 2 條核過位置的封存引文；近 30 日內最新一份既存 L2 取最多 3 條命題，各自從該 L2 的原始快照解析最多 6 個被引用的 L1 節點，保留較早觀點的連結。每個可引用原文片段最多 1,600 字元。L2 推論及圖譜關聯以背景資料提供，正式判決須回到新聞或文件。初版取樣依時間與固定上限，擴大到封存範圍外的題目搜尋、跨標的及選擇特定歷史版本留到階段 2。

**票怎麼算**　每位評審對每條 Claim 給出支持、反證、材料不足或棄權，記錄理由與可信度、邏輯、反駁、完整性四項 0–4 分。支持與反證至少須附一段可在封存材料逐字找到的引文。評分讓研究者理解分歧；裁決採評審預設權重 1、可調 1–5 的絕對過半。分母包含所有配置的評審；格式錯誤或失敗的整張評審票視為棄權。以權重 2、1、1 為例，兩票權重合計 2 仍是未決，合計 3 才通過。相同 runtime 與模型的評審在紀錄裡有共同偏誤提示。精確引文檢查只證明文字出現在該版本；引文與結論的關聯留給獨立評審及人類查閱。

**如何選出優勝方**　每位評審對每一方的命題取平均論證分。支持得 1 分再加四項品質總分除以 16，有反證扣 1 分，其他項目計 0 分。兩方均有受評命題且至少有一項獲支持時，較高平均分的一方得到該評審的票，分數相同投平手，其他情形棄權。總票數依配置權重計算，支持、反對或平手需取得全體權重過半，否則未決。可展開紀錄查看每位評審的雙方平均分與投向。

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

## 6. 3D research court — November 28, 2026

Historical first implementation. Section 7 supersedes the room design, draft library and workbench integration below.

The court keeps the existing graphite workbench, teal evidence, mist-blue Wiki and restrained team colors. `dist/arena-scene.js` owns an orthographic, low-poly cutaway court and disposable 3D graph inspector. `dist/arena-motion.js` owns deterministic graph placement and obstacle-aware aisle navigation. Three.js r182 renders WebGL; native HTML seat buttons, forms and source lists stay keyboard accessible above the canvas. The local vendor and rebuild recipe are in [arena-three.README.md](../dist/vendor/arena-three.README.md).

An agent is the **same seat element throughout the journey**. Actual `read`, `verify` and `brief` events enqueue a walk, a 1.2-second visit and a walk home. Grid A* avoids furniture; bounded frame deltas prevent jumps after a suspended tab. Repeated destinations coalesce and a burst queues at most six visual visits per seat; the complete evidence event log is retained. Walking uses eight procedural pose frames on the existing licensed character image, with a reading pose at the archive. No duplicated flying visitor or generated bitmap sheet is needed. This is a visual itinerary, not the model's literal location or a wall-clock reconstruction of its work.

Drag feedback includes source lift/dimming, highlighted destinations and a settling pose after confirmed placement. Cancelling configuration preserves the original assignment. Touch and keyboard users can select a character, then select a seat. The court's DOM ordering remains jury → support → opposition regardless of projected position.

Books contain actual sampled node/link data from the selected evidence packet. Node position is a deterministic 3D layout, not a causal or semantic distance. No decorative edges are created. Selecting a node exposes the original archived text; read events highlight their exact E/K identifiers. The inspector supports mouse rotation/zoom, arrow-key rotation, +/- zoom and a native button list. Closing it disposes GPU resources; lack/loss of WebGL leaves a readable SVG graph and native court controls.

`GET /api/arena/packet?instrument=NASDAQ:NVDA` previews the current evidence packet directly from local SQLite, without contacting the model bridge or starting inference. It uses the existing evidence sampling limits described above. Draft preview is explicitly labeled; a hearing still rebuilds and seals its own packet at admission. Late responses from a previous stock cannot replace the newer selection. This is not a full-database graph export.

Rendering is demand-driven: idle rooms stop requesting frames; hidden/offscreen rooms pause, and movement resumes with a capped delta. DPR is at most 1.5 and the drawing buffer is capped at 1.2 million pixels. Static geometry has no realtime shadows or postprocessing. Reduced-motion keeps all text/read highlights and cancels travel and pose animations.

### Acceptance and observed results

| Given / When / Then | Executable boundary | Result, November 28 |
| --- | --- | --- |
| Given the same external data folder, merge twice; the second import adds no rows or conflicts and all DBs remain valid. | Existing `tests/test_merge_data.py` plus two actual `merge_data.sh` executions | First: 108,290 inserted, 37,002 duplicates, 15,578 conflicts archived. Second: 0 inserted, 141,336 duplicates, 0 new conflicts. Eight `PRAGMA quick_check` results were `ok`. |
| Given occupied desks, send every seat to either archive; all route segments remain walkable, and a long frame cannot teleport the actor. | `tests/arena_motion.test.cjs` | 3 tests passed, including deterministic non-flat graph placement. This new module had no prior behavioral red baseline. |
| Given local articles and no bridge, request a draft preview; return real source evidence and create no Wiki/model job. | `tests/test_arena.py` | The new preview test failed with HTTP 404 before implementation, then all 4 gateway tests passed. |
| Given overlapping stock requests, resolve the old one last; retain the newer graph. | `tests/arena_ui.cjs` | 4 tests passed, also preserving draft setup, cancellation, historical source reading and shell navigation. |
| Given a real browser and isolated model fixtures, drag/bind/cancel, inspect both 3D graphs, append a read, hide/show the scene, and resize to mobile. | `tests/arena_browser.cjs` | See the latest executed result in [TESTING.md](TESTING.md#arena-3d-acceptance). |

Python: `PYTHONPATH=.:tests python3 -m unittest test_merge_data test_arena -q`. Node: `node tests/arena.test.mjs`, `node tests/arena_motion.test.cjs`, and `NODE_PATH=/tmp/arena-browser-tools/node_modules node tests/arena_ui.cjs`. Install test-only tools outside the application with `npm install --prefix /tmp/arena-browser-tools playwright jsdom`; run `NODE_PATH=/tmp/arena-browser-tools/node_modules node tests/arena_browser.cjs`. The browser test starts and stops its own Python HTTP server with temporary data, uses system Chromium (or `CHROME_BIN`), and intercepts model APIs. No paid inference is part of these tests.

Modern Web Guidance was installed from the official GoogleChrome repository into the local Codex skill directory. Its `natural-interactions` guide informed visible focus, compositor-only movement and reduced-motion behavior. The experimental canvas-HTML guide was gated upstream; this implementation uses standard WebGL plus HTML overlays instead. On-demand rendering and bounded drawing buffers follow the [Three.js rendering guide](https://threejs.org/manual/pages/rendering-on-demand.html) and [responsive rendering guide](https://threejs.org/manual/pages/responsive.html).

### Follow-up checks

- Hearing packets include recent context, matches from the instrument-wide catalog, their verified citations, and up to eight draft selections. Event links always open the frozen packet.
- Independent agents avoid furniture but do not reserve shared aisles. Busy simultaneous teams may pass one another; add collision-aware waiting only if it obscures work in real sessions.
- Actual multi-provider login, quota, model quality and a paid hearing remain unverified by fixture tests. Verify those with an intentionally configured short hearing.
- Mobile uses tap-to-seat as the reliable alternative to desktop drag. Safari and Firefox and physical touch hardware still need device testing. Software Chromium rendering validates behavior, not Jetson hardware FPS or power usage.
- The scene uses procedural gait on existing character art; directional sprite sheets can improve turning later if the current readable, lightweight motion proves insufficient.


## 7. Galaxy forum and connected research — November 28 follow-up

Visual acceptance update: the user subsequently rejected this scene's appearance and requested per-element asset selection before advanced 3D production. The behavior contract below remains; the current furniture is not an approved visual direction. See [six-style asset catalog and CLI_Pixelverse evidence](../design/arena-assets-v1/README.md).

The user's correction requires one research journey across Arena, News and LLM Wiki. A standalone court screenshot or a fixture-only hearing cannot establish that integration. The new scene is a graphite observatory with eleven modeled knowledge-tree desks/chairs, restrained star lights, existing character art and actual evidence constellations. Three.js uses WebGL; these are complementary layers, not competing rendering options. Tree branches are decorative furniture. Only the two archive graphs represent data relationships.

### Stock, language and evidence

- Direct entry uses the explicit stock, otherwise the saved Arena stock, NVDA if available, then a stock in the real local catalog. A stock-specific editable question is created without inventing research findings. Existing drafts remain per stock.
- Selecting a stock immediately clears the old background graph and loads cached News plus the saved Wiki. News reads an inclusive 365-day window, with no provider search. Wiki uses its version-aware cache and can load while hidden. Both owners reject stale responses. Empty Wiki means empty opinions, not the previous stock. Failures leave an explicit retry control.
- The shared workbench language preference reaches the iframe immediately, including already-open controls. Original news, model statements, user questions and quotations stay verbatim. Textarea placeholders are translated without modifying values.
- `GET /api/arena/library?instrument=...` returns all stored article identities, bound document passages, the union of saved news snapshot pairs, the published L1 graph and completed local L2 claims linked to their pinned L1 revisions. The book opens this catalog even during replay. The graph draws the full catalog while the searchable node list pages by 60. Hearing events open the separately frozen packet.
- Loading, genuinely empty and failed reads have different states. Opening a book shows a modal 3D inspector, a native node list, original content, quotations and source links. The selected hearing continues to display its **sealed packet**, separate from the broader current library.
- History is filtered by stock, a recent completed/running discussion is discoverable below the board, and `/arena?instrument=...&run=...` reopens a specific hearing across reloads.

### Models and whiteboard

The visible Model connections control explains all four runtimes, host setup and availability. Each seat can choose a different runtime/model. Quick setup fills only empty debate seats and one reviewer; it never starts inference. Local Ollama does not require authentication; cloud models require Ollama sign-in. Claude Code uses host `claude auth login`; Codex reuses host login. Google uses the Antigravity CLI account session and reads available models with `agy models`.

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

See [current BDD and production evidence](TESTING.md#galaxy-forum-follow-up-acceptance).


## 8. Approved D-series models — November 28 selection

The user selected D01 and the D-series cast, explicitly allowing a cuter, shorter original D10. This supersedes the pending visual choice in the earlier asset-selection handoff. [Production sources, reference sheet, model adaptations and remaining checks](../design/arena-d-series/README.md).

The room is now a self-contained GLB, with an open astronomical cloister and tree writing desks. Each occupied seat gets one independent 15-bone scholar; geometry is shared, four runtime material meshes preserve the palette, and named walk/read/talk/drag clips replace animated cutout sprites. Existing native seating controls remain authoritative. An editable native whiteboard also updates the physical D06 board's handwritten topic texture. Geometry never supplies invented graph nodes, relationships or research content.

Desktop labels leave the models visible. Compact layouts put 44px native seating controls below the 3D preview. Explicit pause, reduced motion, idle/hidden stopping, model-load failure and lost WebGL preserve the original research and seating flows. Every seat/archive route is checked in both directions with per-frame speed and obstacle assertions; the browser exercises an actual short visit, independent skeleton motion, dwell, return and pause.

This visual work does not restart the completed NVDA hearing, run another model, modify the merge policy or change provider authentication. Hardware FPS/power and shared-aisle avoidance remain separate follow-up checks; software WebGL acceptance is not a hardware benchmark.

## Side placards — December 10, 2026

The two `h2.side-placard` headings in `dist/arena.html` identify For / Against (支持方／反對方). `dist/arena.css` renders a post and base beside each bench, below the top seat-control toolbar. Labels remain real translated DOM text, do not receive pointer input, and remain visible with seat controls open or closed. Compact courts place both signs above the expandable controls. The native fallback uses the same headings in document flow. No changes to seats, saved hearings, model calls or evidence.

BDD: open Arena → both side signs visible; open/close seat controls → neither label overlaps the toggle or seats; switch Chinese/English → both labels change; compact and desktop layouts → labels stay within the court; existing seat actions remain clickable.
