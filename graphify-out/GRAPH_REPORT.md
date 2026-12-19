# Graph Report - StockNexus-Wiki  (2026-12-19)

## Corpus Check
- Large corpus: 514 files · ~262,378 words. Use scoped queries for individual features.

## Summary
- 4814 nodes · 14345 edges · 221 communities (171 shown, 50 thin omitted)
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 1566 edges (avg confidence: 0.87)
- Host-agent token counts unavailable.

## Graph Freshness
- Built from commit: `1fa55917`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `python scripts/project_graph.py update` after code changes (no API cost).

## Community Hubs (Navigation)
- arena_user_journeys.cjs
- Projects
- main
- project_host.py
- encode
- test_stream.cjs
- wiki_trace_report.py
- ProjectWorkQueue
- classifier.py
- docker_launch.py
- glb
- wiki_data_audit.py
- Element
- WikiNewsCatalogTests
- project_graph.py
- OperationGuideTests
- Store
- .process
- Vector
- WikiHTTPTests
- Graph
- launch.py
- Color
- Element
- WikiResponsivenessTests
- create_server
- ContextTests
- TerminalTests
- DockerLaunchTests
- Research
- os
- build_arena_cosmos.py
- now
- server.py
- .start
- providers.py
- storage_paths.py
- instrument
- WikiService
- .process
- Handler
- document_jobs.py
- .plan
- sqlite3
- APIContractTests
- test_graph_failure.cjs
- ProjectWorkflow
- deduplicate
- normalize_request
- model.py
- HTTPTests
- query
- ViewSyncTests
- server.mjs
- DocumentScenarios
- row
- WorkbenchTests
- ClassificationBatchTests
- price_lens.py
- now
- run
- json
- wiki.mjs
- arena-scene.js
- interaction.js
- test_exploration.cjs
- test_graph_performance.cjs
- test_interaction.cjs
- paintLivePanel
- test_source_panel.cjs
- test_dates.cjs
- time-lens.js
- projects_dom.cjs
- arena_performance.test.cjs
- browser_project_live.cjs
- renderTimeline
- initFloatingPanel
- guide.js
- refreshFocus
- create
- arena-adapters.mjs
- test_sticky.cjs
- arena-motion.js
- document_records.py
- attach
- document-shell.js
- hashlib
- view.js
- create
- initHeaderResize
- restoreRuntime
- attach
- browser_live_research_availability.py
- view
- browser_price_dock.py
- arena-models.js
- i18n.js
- browser_live_interactions.py
- test_timeline.cjs
- test_search_draft.cjs
- saveSnapshot
- searchRuntimeRoots
- main
- init
- initWindow
- create
- main
- newsVisible
- createTraceCache
- background-tasks.js
- create
- main
- workbench-help.js
- main
- main
- main
- main
- main
- test_relation_settings.cjs
- main
- main
- js
- wiki-view.js
- workspace.js
- ref_node_assert
- browser_wiki_timeline.py
- research-view.js
- render
- app.js
- store.py
- arena.mjs
- openWiki
- document-preview.js
- arena.js
- price-chart.test.cjs
- translate
- Evidence-sealed Information Debate Arena
- service.mjs
- re
- docking.js
- arena_assets.cjs
- mount
- ref_node_fs
- News reading and evidence 新聞閱讀與查證
- verify.mjs
- arena_browser.cjs
- Worker, stream and renderer dynamic boundaries
- arena_journey_bridge.mjs
- details
- chat-research-bdd-bridge.mjs
- forest.py
- explorer-ui.js
- test_glow_sync.cjs
- initializeGraph
- timeline.js
- mount
- mount
- projects.js
- graph-view.js
- restoreSnapshot
- api.py
- test_presentation.cjs
- mount
- Always-present draggable 3D wooden printing press 常駐木製印刷機
- test_graph_view.cjs
- test_time_focus.cjs
- test_time_lens.cjs
- Full-scope relations and usable time-aware evidence contract
- News 3D 批次渲染 WebGL2 InstancedMesh
- 2026-12-11 — Wiki 與四個主頁的非同步語系
- run.sh
- test_render_budget.cjs
- interface
- run_l1_bdd.sh
- Runtime startup, deployment and storage operations
- atlas
- guide/README.md
- docs/guide/README.en.md
- Cross-machine database union and conflict preservation
- Regression tests and acceptance records
- Async language lifecycle
- spec/PROJECT_MAP.md
- Main docs Pages publication
- skills/stocknexus-document-import/SKILL.md
- Temporal research implementation roadmap and evidence gates
- Historical L2 implementation proposal
- Latest deployment verification 20261210
- ../data/README.md
- references/bugfix-20261029-frontend-asset-startup.md
- News API and workbench reference
- Saved Chat and stopped annual research 20261120
- Authorized smoke reset 20261109
- News Graph rule-based relevance
- Document scope and unknown dates 20261204
- Fourteen stock annual batch 20261114
- L2 argument reading and Chat 20261110
- Project document graph, L1 and L2 boundaries
- Arena character MIT license notices
- LXGW WenKai SIL Open Font License 1.1
- English README redirect
- README.md
- README.zh-TW.md
- Current state chronology
- spec/references/operation-guide.md

## God Nodes (most connected - your core abstractions)
1. `row()` - 210 edges
2. `WikiService` - 150 edges
3. `GraphRepository` - 118 edges
4. `proposal()` - 107 edges
5. `Store` - 98 edges
6. `now()` - 83 edges
7. `encode()` - 76 edges
8. `digest()` - 74 edges
9. `Projects` - 69 edges
10. `capture()` - 69 edges

## Surprising Connections (you probably didn't know these)
- `BDD 與驗證` --references--> `HTTPTests`  [INFERRED]
  spec/references/workbench-language-state-20261211.md → tests/test_server.py
- `P2　追查來源與判讀證據` --references--> `citation_sources()`  [INFERRED]
  spec/references/news-reading-20261219.md → news_atlas/wiki/evidence.py
- `plaque()` --implements--> `Bilingual For / Against side placards`  [INFERRED]
  dist/arena-scene.js → spec/DEBATE_ARENA.md
- `strike()` --implements--> `Arena in-scene gavel 法槌`  [INFERRED]
  dist/arena-scene.js → spec/DEBATE_ARENA.md
- `galaxy()` --implements--> `Arena volumetric evidence books 書堆圖譜`  [INFERRED]
  dist/arena-scene.js → spec/DEBATE_ARENA.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Persisted hearing event delivery to browser** — chat_arena, chat_arena_stream, news_atlas_arena, dist_arena_updates [EXTRACTED 1.00]
- **Publication, reading and offline saving of one hearing report** — spec_debate_arena_publication_gate, spec_debate_arena_printed_prompt, spec_debate_arena_final_report, spec_debate_arena_offline_html [EXTRACTED 1.00]
- **Full-universe computation, early usable results and scoped completion** — spec_references_global_relations_evidence_20261210_collection_scope, spec_references_global_relations_evidence_20261210_progressive_relation_jobs, spec_references_global_relations_evidence_20261210_complete_collection_snapshot [EXTRACTED 1.00]
- **Traceable temporal evidence for L2 and Arena** — spec_references_global_relations_evidence_20261210_evidence_chain, spec_references_global_relations_evidence_20261210_temporal_status, spec_references_global_relations_evidence_20261210_historical_project_membership, spec_references_global_relations_evidence_20261210_l2_evidence_selection, spec_references_global_relations_evidence_20261210_useful_debate_material [EXTRACTED 1.00]
- **Synchronized hearing record and courtroom selection** — spec_debate_arena_stage_pulse, spec_debate_arena_actor_echoes, dist_arena_hearing_flow, dist_arena_edition_pulse, dist_arena_scene_mount_highlight [INFERRED 0.95]
- **Fixtures, live models and actual browser observations have distinct acceptance boundaries** — spec_references_news_3d_recovery_gpu_evidence_boundary, spec_references_project_workflow_validation_20261207_citation_acceptance, spec_references_temporal_wiki_validation_design_validation [INFERRED 0.85]
- **Pinned evidence preserves reproducible research across reading and transfer** — spec_data_merge_per_database_atomicity, spec_document_import_original_provenance, spec_research_layers_pinned_inputs, spec_chat_research_bdd_research_chat [INFERRED 0.85]

## Communities (221 total, 50 thin omitted)

### Community 26 - "arena_user_journeys.cjs"
Cohesion: 0.12
Nodes (16): JourneyRecorder, court(), navigation(), open(), shown(), step(), delay(), escape() (+8 more)

### Community 1 - "Projects"
Cohesion: 0.07
Nodes (17): Projects, SemanticProjects, ProjectHTTP, ProjectBDD, copy_content(), differences(), relative(), scan() (+9 more)

### Community 110 - "main"
Cohesion: 0.13
Nodes (12): Page, ChatLauncherTests, manage(), prerequisites(), main(), check(), click(), do_GET() (+4 more)

### Community 114 - "project_host.py"
Cohesion: 0.19
Nodes (4): HostFolders, PortableProjects, HostFolderBDD, main()

### Community 12 - "encode"
Cohesion: 0.07
Nodes (22): ProjectResearch, RevisionConflict, WikiStore, EvidenceChainTests, PortableData, history_store(), pin_news(), read() (+14 more)

### Community 124 - "test_stream.cjs"
Cohesion: 0.08
Nodes (10): Element, get(), article, context, data, document, elements, graph (+2 more)

### Community 127 - "wiki_trace_report.py"
Cohesion: 0.16
Nodes (3): TraceTests, summarize(), runner()

### Community 13 - "classifier.py"
Cohesion: 0.07
Nodes (33): InvalidBatch, OversizeOpinion, ClassifierTests, RootBudgetTests, assignments(), classification_batch(), pack(), enqueue() (+25 more)

### Community 14 - "docker_launch.py"
Cohesion: 0.22
Nodes (14): HealthcheckTests, check_host_ready(), containers(), enable_tailscale(), host_checks(), json_run(), main(), marker_path() (+6 more)

### Community 140 - "glb"
Cohesion: 0.22
Nodes (3): CosmosAcceptance, ArenaModelAcceptance, glb()

### Community 143 - "wiki_data_audit.py"
Cohesion: 0.22
Nodes (6): WikiDataAuditTests, audit(), citations(), fail(), read(), main()

### Community 15 - "project_graph.py"
Cohesion: 0.07
Nodes (23): GraphFreshnessTests, SpecGraphTests, changed_sources(), display_hashes(), ensure_interpreter(), main(), maintain(), scan() (+15 more)

### Community 16 - "Store"
Cohesion: 0.06
Nodes (22): Batch, Store, OfflineSearchTests, RegionTests, CacheTests, SnapshotCatalogTests, SnapshotTests, WorkspaceTests (+14 more)

### Community 17 - ".process"
Cohesion: 0.12
Nodes (13): WikiBridgeError, ParallelTests, runner(), runner(), bridge(), runner(), resume(), runner() (+5 more)

### Community 18 - "launch.py"
Cohesion: 0.14
Nodes (15): LauncherTests, configure_tailscale(), available(), candidates(), choose(), choose_port(), main(), make_server() (+7 more)

### Community 29 - "Research"
Cohesion: 0.11
Nodes (10): Research, ResearchTests, enabled(), handle_research(), instant(), obj(), research_facets(), validate_fusion() (+2 more)

### Community 3 - "os"
Cohesion: 0.07
Nodes (26): Browser, atomic_write(), call(), main(), main(), js(), wait(), call() (+18 more)

### Community 30 - "build_arena_cosmos.py"
Cohesion: 0.11
Nodes (24): PriceLensTests, validate_price_focus(), apply_map(), maps(), uv_project(), box(), curve(), cylinder() (+16 more)

### Community 33 - "now"
Cohesion: 0.06
Nodes (30): ProjectCompiler, SemanticProjects, build(), evidence(), extract(), prune(), store_for(), atomic() (+22 more)

### Community 34 - "server.py"
Cohesion: 0.05
Nodes (20): Handler, main(), do_GET(), do_POST(), select_files(), fill(), main(), open_project_wiki() (+12 more)

### Community 35 - ".start"
Cohesion: 0.11
Nodes (10): WikiTests, run(), all_types(), late(), run(), run(), run(), bad() (+2 more)

### Community 37 - "providers.py"
Cohesion: 0.09
Nodes (14): Budget, SafeRedirect, SourceError, ProviderTests, SourceTags, YearBoundaryTests, acquire(), fetch() (+6 more)

### Community 4 - "storage_paths.py"
Cohesion: 0.11
Nodes (10): StorageTests, ancestor(), choose_path(), copy_verified(), copy_file(), disk_candidates(), walk(), mountpoint() (+2 more)

### Community 42 - "instrument"
Cohesion: 0.13
Nodes (22): ArenaGatewayTests, evidence_packet(), archived_sources(), include_news(), include_wiki(), source(), handle(), library() (+14 more)

### Community 43 - "WikiService"
Cohesion: 0.03
Nodes (45): GraphRepository, WikiService, AgentWorkflowTests, GraphStorageTests, MergeComparisonTests, FairnessTests, mark_stock(), query_key() (+37 more)

### Community 5 - "Handler"
Cohesion: 0.16
Nodes (9): Handler, ArenaStreamTests, CredentialsTests, capabilities(), forget_key(), key_path(), load_key(), save_key() (+1 more)

### Community 50 - "document_jobs.py"
Cohesion: 0.07
Nodes (23): UnixConnection, ChatBoundaryTests, Fake, TailscaleChatTests, handle(), local_peer(), loopback_origins(), handle() (+15 more)

### Community 51 - ".plan"
Cohesion: 0.16
Nodes (6): ForestTests, tree_coverage(), usage_summary(), runner(), fail_second(), success()

### Community 52 - "sqlite3"
Cohesion: 0.08
Nodes (23): DocumentImportTests, active_nodes(), archive(), bind_source(), encode(), folder(), handle(), has_bindings() (+15 more)

### Community 54 - "test_graph_failure.cjs"
Cohesion: 0.08
Nodes (7): Element, get(), stays3D(), context, elements, logs, News 3D recovery without timeline fallback

### Community 55 - "ProjectWorkflow"
Cohesion: 0.11
Nodes (3): ProjectWorkflow, semantic(), delayed()

### Community 59 - "deduplicate"
Cohesion: 0.07
Nodes (22): PairCache, PairCacheTests, RelationCacheTests, RuleAPITests, RuleTests, ModelTests, ViewRelationsTests, relations_for() (+14 more)

### Community 62 - "normalize_request"
Cohesion: 0.06
Nodes (20): GraphCacheTests, ProgressiveSearchTests, InputTests, SourceWorkflowTests, definitions(), build_cached(), _connect(), _encode() (+12 more)

### Community 64 - "model.py"
Cohesion: 0.09
Nodes (17): ChannelTests, FeatureCacheTests, annotate(), _classification(), classify(), _classify(), version(), article() (+9 more)

### Community 66 - "HTTPTests"
Cohesion: 0.13
Nodes (15): HTTPTests, main(), call(), check(), frame(), js(), mouse(), wait_for() (+7 more)

### Community 68 - "query"
Cohesion: 0.10
Nodes (15): DocumentJobs, DocumentJobTests, PDFTests, manifests(), bookmarks(), extract_pdf(), identity(), merge_passages() (+7 more)

### Community 70 - "server.mjs"
Cohesion: 0.15
Nodes (9): HttpError, createChatServer(), explainError(), main(), openBrowser(), readJson(), sendJson(), toolStatus() (+1 more)

### Community 78 - "DocumentScenarios"
Cohesion: 0.14
Nodes (9): DocumentScenarios, MemoryScenarios, revise(), thesis(), corroborate(), revise(), repeat(), result() (+1 more)

### Community 8 - "row"
Cohesion: 0.04
Nodes (23): CompoundScenarios, L1Scenario, RevisionRecoveryTests, ResearchTraceTests, RetentionTests, dates(), capture(), validate_proposal() (+15 more)

### Community 80 - "WorkbenchTests"
Cohesion: 0.19
Nodes (5): WorkbenchTests, run(), run(), run(), run()

### Community 85 - "ClassificationBatchTests"
Cohesion: 0.33
Nodes (6): ClassificationBatchTests, runner(), runner(), runner(), succeed(), runner()

### Community 86 - "price_lens.py"
Cohesion: 0.19
Nodes (6): GraphReturnTests, instant(), load(), measurements(), Historical price and time node-size lens, Stock return attribution 跨股報酬與交易日基準

### Community 87 - "now"
Cohesion: 0.11
Nodes (20): UpgradeTests, TaxonomyViewTests, edit(), seed(), candidates(), complete(), enqueue(), material() (+12 more)

### Community 0 - "json"
Cohesion: 0.07
Nodes (26): handle(), snapshot(), _copy_rows(), migrate_graph(), assign(), ticker_name(), news_snapshot(), handle() (+18 more)

### Community 100 - "wiki.mjs"
Cohesion: 0.10
Nodes (18): createDocumentSegmenter(), object(), runWikiTurn(), schemaFor(), schema, citation, citations, classificationFields (+10 more)

### Community 101 - "arena-scene.js"
Cohesion: 0.12
Nodes (18): courtProps(), draw(), locate(), pin(), plaque(), paint(), strike(), evidence() (+10 more)

### Community 102 - "interaction.js"
Cohesion: 0.24
Nodes (13): adaptiveRadius(), attach(), down(), end(), location(), move(), pick(), project() (+5 more)

### Community 105 - "test_exploration.cjs"
Cohesion: 0.13
Nodes (13): articles, before, edges, forest, form, layout, memory, path (+5 more)

### Community 106 - "test_graph_performance.cjs"
Cohesion: 0.06
Nodes (26): context, edges, nodes, calls, code, context, rows, before (+18 more)

### Community 107 - "test_interaction.cjs"
Cohesion: 0.13
Nodes (12): changes, controls, ctl, element, focus, graph, handlers, jobs (+4 more)

### Community 108 - "paintLivePanel"
Cohesion: 0.22
Nodes (14): hide(), inputDefinition(), jobProgress(), meter(), miningIcon(), paintLivePanel(), reconcileProgress(), remainingMs() (+6 more)

### Community 109 - "test_source_panel.cjs"
Cohesion: 0.18
Nodes (6): build(), before, {ui,$,drag}, expanded, f, memory

### Community 111 - "test_dates.cjs"
Cohesion: 0.26
Nodes (9): init(), bounds(), paint(), refresh(), setMode(), quickRange(), elements, now (+1 more)

### Community 112 - "time-lens.js"
Cohesion: 0.25
Nodes (12): attach(), refresh(), render(), curve(), depthScale(), init(), begin(), change() (+4 more)

### Community 113 - "projects_dom.cjs"
Cohesion: 0.29
Nodes (3): calls, dom, pending

### Community 115 - "arena_performance.test.cjs"
Cohesion: 0.12
Nodes (5): clock(), quality(), forms, out, root

### Community 116 - "browser_project_live.cjs"
Cohesion: 0.27
Nodes (7): openWiki(), save(), snapshot(), start(), waitFor(), reportPath, statePath

### Community 117 - "renderTimeline"
Cohesion: 0.16
Nodes (22): attachGraphBehaviors(), displaySizeBounds(), edgeLight(), edgeStyle(), focusRoot(), glowState(), graphHasHighlight(), graphTrace() (+14 more)

### Community 118 - "initFloatingPanel"
Cohesion: 0.29
Nodes (13): initFloatingPanel(), activate(), constrain(), defaultPoint(), fold(), labels(), layout(), minimize() (+5 more)

### Community 119 - "guide.js"
Cohesion: 0.26
Nodes (11): flow(), languageLinks(), rectangle(), render(), route(), zoom(), captures, English document and news dataflow navigation (+3 more)

### Community 120 - "refreshFocus"
Cohesion: 0.15
Nodes (15): acceptSearchGraph(), acquireRoot(), clearFocus(), refreshFocus(), resetKeyword(), resetReading(), selectResearchStock(), showTrace() (+7 more)

### Community 121 - "create"
Cohesion: 0.33
Nodes (8): applyDelta(), create(), catalog(), graph(), snapshot(), remember(), share(), state()

### Community 122 - "arena-adapters.mjs"
Cohesion: 0.38
Nodes (9): accountEnv(), claudeAccess(), cliReply(), createArenaAdapters(), catalog(), turn(), executable(), googleAccess() (+1 more)

### Community 123 - "test_sticky.cjs"
Cohesion: 0.17
Nodes (9): controls, ctl, emitted, focus, graph, handlers, idle, node (+1 more)

### Community 125 - "arena-motion.js"
Cohesion: 0.24
Nodes (6): heightAt(), initialLayout(), layout(), layoutSteps(), route(), safePlacement()

### Community 126 - "document_records.py"
Cohesion: 0.16
Nodes (11): main(), main(), main(), node_id(), read_records(), slug(), string(), validate() (+3 more)

### Community 129 - "attach"
Cohesion: 0.30
Nodes (10): ready(), attach(), advance(), fallback(), force(), reset(), send(), start() (+2 more)

### Community 132 - "document-shell.js"
Cohesion: 0.67
Nodes (6): hide(), mark(), mount(), selector(), show(), sync()

### Community 133 - "hashlib"
Cohesion: 0.22
Nodes (6): fingerprint(), origin(), sha(), convert(), identity(), main()

### Community 134 - "view.js"
Cohesion: 0.23
Nodes (16): mount(), action(), board(), changed(), home(), key(), activeEdges(), button() (+8 more)

### Community 135 - "create"
Cohesion: 0.29
Nodes (6): create(), clear(), interval(), run(), schedule(), Live Wiki catalog refresh after CLI merge

### Community 136 - "initHeaderResize"
Cohesion: 0.16
Nodes (13): bindWindowDrag(), end(), travel(), frameBrand(), initHeaderResize(), finish(), fitRows(), refresh() (+5 more)

### Community 137 - "restoreRuntime"
Cohesion: 0.52
Nodes (7): datesFromHandles(), lastYear(), lockDates(), preset(), restoreRuntime(), sliderLabel(), sliders()

### Community 138 - "attach"
Cohesion: 0.40
Nodes (9): attach(), dispose(), fill(), finish(), prepare(), release(), restore(), createBatch() (+1 more)

### Community 141 - "browser_live_research_availability.py"
Cohesion: 0.71
Nodes (5): call(), choose_stock(), click(), js(), wait()

### Community 142 - "view"
Cohesion: 0.26
Nodes (12): able(), api(), citations(), closeBoard(), history(), paintBoard(), readiness(), safeLink() (+4 more)

### Community 144 - "browser_price_dock.py"
Cohesion: 0.54
Nodes (6): call(), click(), drag_to(), js(), rect(), wait()

### Community 145 - "arena-models.js"
Cohesion: 0.17
Nodes (11): play(), render(), stop(), tick(), update(), wake(), actor(), characters() (+3 more)

### Community 148 - "i18n.js"
Cohesion: 0.36
Nodes (6): refresh(), setLanguage(), start(), t(), termLabel(), translateNode()

### Community 150 - "browser_live_interactions.py"
Cohesion: 0.56
Nodes (7): call(), check(), choose(), click(), js(), measure(), wait()

### Community 153 - "test_timeline.cjs"
Cohesion: 0.25
Nodes (6): byId, defs, filtered, result, view, zones

### Community 154 - "test_search_draft.cjs"
Cohesion: 0.33
Nodes (4): draft, memory, {$,range}, reloaded

### Community 155 - "saveSnapshot"
Cohesion: 0.40
Nodes (6): handleEvent(), paintProgress(), saveSnapshot(), syncSnapshotButton(), syncSourceColors(), updateDB()

### Community 156 - "searchRuntimeRoots"
Cohesion: 0.43
Nodes (7): rankKeyword(), rootFeedback(), searchRuntimeRoots(), showMiss(), updateKeywordStatus(), rankRoots(), Keyword search scope 搜尋與來源切換

### Community 157 - "main"
Cohesion: 0.62
Nodes (7): main(), choose(), click(), input_event(), js(), measure(), wait()

### Community 158 - "init"
Cohesion: 0.46
Nodes (7): init(), finish(), limits(), persist(), refresh(), schedule(), set()

### Community 159 - "initWindow"
Cohesion: 0.43
Nodes (7): initWindow(), display(), finish(), labels(), persist(), place(), placeIcon()

### Community 160 - "create"
Cohesion: 0.43
Nodes (6): create(), draw(), interval(), navigate(), update(), zoom()

### Community 162 - "main"
Cohesion: 0.75
Nodes (8): main(), call(), check(), click(), drag_element(), js(), measure_feedback(), slow_action()

### Community 163 - "newsVisible"
Cohesion: 0.40
Nodes (6): newsVisible(), resumeNews(), selectionCaption(), visible(), 工作區先於 Wiki 啟動, 3D graph startup before Wiki 啟動順序

### Community 164 - "createTraceCache"
Cohesion: 0.53
Nodes (6): createTraceCache(), filterEdges(), settings(), trace(), traceIndex(), traceMany()

### Community 165 - "background-tasks.js"
Cohesion: 0.33
Nodes (7): draw(), line(), poll(), remove(), set(), publicationState(), Wiki readiness and citation sources 觀點發布與媒體計數

### Community 167 - "create"
Cohesion: 0.38
Nodes (5): create(), idle(), remember(), run(), tooltip()

### Community 170 - "main"
Cohesion: 0.57
Nodes (7): main(), call(), check(), click(), frame(), js(), settle()

### Community 174 - "workbench-help.js"
Cohesion: 0.53
Nodes (3): hide(), schedule(), show()

### Community 177 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), drag(), js()

### Community 178 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), js(), wait_for()

### Community 187 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 188 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), click(), js(), ready()

### Community 189 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), click(), drag(), js()

### Community 19 - "test_relation_settings.cjs"
Cohesion: 0.06
Nodes (46): blend(), init(), bind(), changed(), describe(), fingerprint(), load(), observation() (+38 more)

### Community 190 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 191 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 195 - "js"
Cohesion: 0.70
Nodes (5): call(), click(), js(), measure(), wait()

### Community 2 - "wiki-view.js"
Cohesion: 0.13
Nodes (17): alignedInstrument(), fitVisible(), instrumentChoices(), nodeHeading(), nodeTooltip(), preload(), refreshCatalog(), refreshInputChoices() (+9 more)

### Community 22 - "ref_node_assert"
Cohesion: 0.13
Nodes (17): cameraKey(), clickBoard(), clickBook(), toggleMotion(), actorPoint(), admit(), dropAt(), pickup() (+9 more)

### Community 23 - "browser_wiki_timeline.py"
Cohesion: 0.14
Nodes (29): main(), do_POST(), main(), do_GET(), frame_click(), centered_glyph(), click(), docked_launchers() (+21 more)

### Community 24 - "research-view.js"
Cohesion: 0.10
Nodes (41): announce(), apply(), bind(), bounds(), finish(), fit(), move(), onFinish() (+33 more)

### Community 27 - "render"
Cohesion: 0.15
Nodes (28): nodeColor(), categoryDetail(), chartTerms(), classificationChoices(), classificationStamp(), classificationTags(), classificationTerms(), clearGalaxy() (+20 more)

### Community 28 - "app.js"
Cohesion: 0.05
Nodes (46): act(), deleteChannel(), highlightTarget(), loadChannels(), reclassifyCurrent(), renderChannelManager(), renderNodeJson(), resetChannelForm() (+38 more)

### Community 31 - "store.py"
Cohesion: 0.15
Nodes (7): keywords(), same_proposition(), timestamp(), validate_lineage(), vix_sources(), candidates(), migrate_view_revision()

### Community 38 - "arena.mjs"
Cohesion: 0.15
Nodes (35): bad(), ballot(), createArena(), accessed(), cancel(), close(), event(), execute() (+27 more)

### Community 39 - "openWiki"
Cohesion: 0.24
Nodes (21): activity(), applyState(), changeInputs(), clearStock(), dateSelectionChanged(), dirtySettings(), draftSettings(), invalidate() (+13 more)

### Community 41 - "document-preview.js"
Cohesion: 0.15
Nodes (32): activeDocument(), addExtracted(), changed(), extract(), follow(), jobRequest(), loadModels(), members() (+24 more)

### Community 45 - "arena.js"
Cohesion: 0.23
Nodes (20): adapterMenu(), admit(), card(), checkAdapters(), drag(), drawConnections(), drawPalette(), drawSeats() (+12 more)

### Community 56 - "price-chart.test.cjs"
Cohesion: 0.15
Nodes (14): colors(), init(), align(), paint(), model(), zoom(), bars, full (+6 more)

### Community 57 - "translate"
Cohesion: 0.60
Nodes (5): choices(), modelChoices(), paintStatus(), translate(), versionChoices()

### Community 58 - "Evidence-sealed Information Debate Arena"
Cohesion: 0.11
Nodes (36): closeCloud(), cloudText(), expand(), makeCloud(), leave(), render(), speech(), Arena book viewer and camera reset (+28 more)

### Community 6 - "service.mjs"
Cohesion: 0.06
Nodes (28): createHistory(), fail(), modelCatalog(), readModels(), hostFolders(), createModelGate(), createProjectSemantic(), body() (+20 more)

### Community 60 - "re"
Cohesion: 0.12
Nodes (39): view_revision_triggers(), archive(), auto_row(), aux(), busy(), check_dependencies(), destination_entries(), ensure_schema() (+31 more)

### Community 63 - "docking.js"
Cohesion: 0.19
Nodes (23): branch(), changed(), clear(), finish(), floatFromSlot(), hit(), init(), restore() (+15 more)

### Community 65 - "arena_assets.cjs"
Cohesion: 0.09
Nodes (17): file(), fixture(), select(), start(), tick(), until(), avatars, cwd (+9 more)

### Community 67 - "mount"
Cohesion: 0.16
Nodes (27): mount(), attention(), clearEchoes(), contentVisibility(), fallback(), finish(), frame(), highlight() (+19 more)

### Community 7 - "ref_node_fs"
Cohesion: 0.04
Nodes (27): fixture(), advance(), flush(), court(), tick(), fixture(), read(), tick() (+19 more)

### Community 71 - "News reading and evidence 新聞閱讀與查證"
Cohesion: 0.10
Nodes (25): rememberArticle(), returnToList(), setSnapshotTarget(), toggleHitList(), visitReading(), distinctSummary(), P2　追查來源與判讀證據, 新聞閱讀與查證 (+17 more)

### Community 72 - "verify.mjs"
Cohesion: 0.11
Nodes (21): atlasFrame(), directionIndex(), positiveInteger(), sampleFrame(), stepHeading(), wrap(), clipToCss(), latestRequestGate() (+13 more)

### Community 73 - "arena_browser.cjs"
Cohesion: 0.17
Nodes (21): chart(), compose(), editorial(), filter(), illustration(), open(), publishable(), pulse() (+13 more)

### Community 74 - "Worker, stream and renderer dynamic boundaries"
Cohesion: 0.09
Nodes (13): create(), acquire(), trim(), apply(), reconcile(), watch(), close(), fail() (+5 more)

### Community 75 - "arena_journey_bridge.mjs"
Cohesion: 0.21
Nodes (8): delta(), streamArena(), send(), catalog(), server, tools, arena, server

### Community 76 - "details"
Cohesion: 0.19
Nodes (14): act(), api(), browse(), buttonAction(), details(), evidenceChainDetails(), intervalBar(), marketDetails() (+6 more)

### Community 77 - "chat-research-bdd-bridge.mjs"
Cohesion: 0.11
Nodes (16): record(), dependencies, @modelcontextprotocol/sdk@^1.27.1, @openai/codex@0.166.0, @openai/codex-sdk@0.166.0, engines, node, name (+8 more)

### Community 79 - "forest.py"
Cohesion: 0.18
Nodes (11): adjacency_index(), trace(), select(), signature(), selected_graph_rows(), in_range(), prepare(), _prepare() (+3 more)

### Community 81 - "explorer-ui.js"
Cohesion: 0.14
Nodes (11): arrowStep(), fitPoint(), icon(), jsonTree(), field(), labelIcon(), pagedRows(), show() (+3 more)

### Community 82 - "test_glow_sync.cjs"
Cohesion: 0.11
Nodes (14): appearance(), attach(), draw(), renderWithGlow(), level(), settings(), first, settings (+6 more)

### Community 83 - "initializeGraph"
Cohesion: 0.17
Nodes (26): applyMode(), clearGraphSelection(), disposeGraph(), edgeKey(), fitNews(), initializeGraph(), isSeparate(), readingRenderBudget() (+18 more)

### Community 84 - "timeline.js"
Cohesion: 0.19
Nodes (17): day(), density(), filter(), layout(), profileGain(), range(), relationPriority(), render() (+9 more)

### Community 88 - "mount"
Cohesion: 0.13
Nodes (18): graph(), add(), addSource(), layout(), mount(), drawChat(), drawGalaxy(), flash() (+10 more)

### Community 89 - "mount"
Cohesion: 0.23
Nodes (18): mount(), connect(), message(), payload(), refreshHistory(), refreshLanguage(), refreshModels(), renderContext() (+10 more)

### Community 9 - "projects.js"
Cohesion: 0.07
Nodes (71): action(), api(), attach(), refresh(), baseEdgeColor(), bindPicker(), browseFolder(), changeViewPreferences() (+63 more)

### Community 90 - "graph-view.js"
Cohesion: 0.22
Nodes (10): groups(), headlineTerms(), mergeTags(), relatedNews(), renderLimit(), renderSlice(), select(), sessionMove() (+2 more)

### Community 91 - "restoreSnapshot"
Cohesion: 0.21
Nodes (24): articleScope(), date(), el(), evidenceText(), graphSymbol(), loadSnapshots(), publication(), publisher() (+16 more)

### Community 92 - "api.py"
Cohesion: 0.12
Nodes (18): dispatch(), validate_custom(), explore(), filter_graph(), graph_input(), rank_roots(), settings(), timeline() (+10 more)

### Community 93 - "test_presentation.cjs"
Cohesion: 0.12
Nodes (14): camera, controls, ctl, data, g, graph, handlers, line (+6 more)

### Community 94 - "mount"
Cohesion: 0.24
Nodes (17): mount(), aim(), allowed(), cancel(), down(), dropPress(), end(), escape() (+9 more)

### Community 96 - "Always-present draggable 3D wooden printing press 常駐木製印刷機"
Cohesion: 0.23
Nodes (8): build(), draw(), mount(), change(), paperPoint(), preview(), Printed paper and read-and-save prompt 出紙閱讀提示, Always-present draggable 3D wooden printing press 常駐木製印刷機

### Community 97 - "test_graph_view.cjs"
Cohesion: 0.13
Nodes (14): article(), dated(), annual, before, both, hidden, payload, restored (+6 more)

### Community 98 - "test_time_focus.cjs"
Cohesion: 0.12
Nodes (13): bounds, container, defs, doc, filtered, focus, forest, opts (+5 more)

### Community 99 - "test_time_lens.cjs"
Cohesion: 0.12
Nodes (13): attached, camera, config, control, custom, dates, els, graph (+5 more)

### Community 104 - "Full-scope relations and usable time-aware evidence contract"
Cohesion: 0.17
Nodes (9): BDD acceptance, Evidence and temporal projection, Full-scope relations and usable, time-aware evidence, Interaction contract, Useful debate material, Validation evidence, Evidence chain: quote fidelity, original support label, horizons, time and dependencies, Full-scope relations and usable time-aware evidence contract (+1 more)

### Community 151 - "2026-12-11 — Wiki 與四個主頁的非同步語系"
Cohesion: 0.40
Nodes (4): 2026-12-11 — Wiki 與四個主頁的非同步語系, BDD 與驗證, 現行契約與修正, 症狀與原因

### Community 166 - "run.sh"
Cohesion: 0.40
Nodes (5): LANG, LC_ALL, run.sh script, usage(), Local Python launcher

### Community 171 - "test_render_budget.cjs"
Cohesion: 0.33
Nodes (5): articles, ids, payload, relations, slice

### Community 184 - "interface"
Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 200 - "run_l1_bdd.sh"
Cohesion: 0.67
Nodes (3): PYTHONPATH, run_group(), run_l1_bdd.sh script

### Community 21 - "Runtime startup, deployment and storage operations"
Cohesion: 0.07
Nodes (32): start-tailscale.sh script, Offline search, News graph cache and timeouts, Chat bridge startup, Docker Tailscale routes, Python PORT and fallback, Launcher diagnostics, Legacy Project source folders (+24 more)

### Community 40 - "atlas"
Cohesion: 0.06
Nodes (34): build, cap_drop, environment, image, logging, ports, read_only, restart (+26 more)

### Community 46 - "guide/README.md"
Cohesion: 0.07
Nodes (9): dataflow-en.html, dataflow.html, index.html, /guide/, docs/, media/en/captures.json, source/, source/dataflow.json (+1 more)

### Community 47 - "docs/guide/README.en.md"
Cohesion: 0.07
Nodes (11): /guide/en.html, dataflow-en.html, dataflow.html, en.html, docs/guide/media/, /guide/, docs/, en/ (+3 more)

### Community 61 - "Cross-machine database union and conflict preservation"
Cohesion: 0.08
Nodes (25): merge_data.sh script, Add USB data after startup, Project multilevel exploration and Agent scope, Project shared worker pool, Document multilevel exploration and Agent context, Project-only L1 classification, Project L2 pinned news references, Project workbench and project dropdown (+17 more)

### Community 10 - "Regression tests and acceptance records"
Cohesion: 0.05
Nodes (32): Progressive Project publication API, Owner-scoped persistent Chat conversation history, Glass galaxy and direct character manipulation, Architecture illustration provenance, Bilingual README architecture figures, Read-only context resource routes, Cache-only research API skill, User-confirmed development preferences (+24 more)

### Community 103 - "Async language lifecycle"
Cohesion: 0.24
Nodes (3): AtlasI18n, Async language lifecycle, lesson-20261106-language-runtime.md

### Community 11 - "spec/PROJECT_MAP.md"
Cohesion: 0.03
Nodes (53): ../graphify-out/spec-graph.html, arena.css, dist/arena.html, dist/index.html, docs/.nojekyll, graphify-out/graph.html, .atlas-storage.json, graph.json (+45 more)

### Community 131 - "Main docs Pages publication"
Cohesion: 0.22
Nodes (3): docs/.nojekyll, docs/.nojekyll, docs/.nojekyll

### Community 149 - "Temporal research implementation roadmap and evidence gates"
Cohesion: 0.25
Nodes (4): Proposed bitemporal evidence and immutable forecast contract, November 4 read-only Temporal Wiki readiness audit, Temporal research implementation roadmap and evidence gates, Temporal Wiki research design

### Community 161 - "Historical L2 implementation proposal"
Cohesion: 0.29
Nodes (5): Historical L2 implementation proposal, Proposed QueryRun and SavedLens distinction, Proposed multi-axis Taxonomy, Proposed snapshot-consistent EvidenceBundle, Proposed L2 acceptance scenarios A01–A24

### Community 197 - "News API and workbench reference"
Cohesion: 0.50
Nodes (4): Self-hosted Swagger API documentation, News API and workbench reference, Source-provided tags separate from Channels and Wiki categories, Wiki frozen graph versions and root coverage

### Community 198 - "Saved Chat and stopped annual research 20261120"
Cohesion: 0.50
Nodes (4): Checkpoint limitation 20261116, NVDA annual acquisition 20261120, Saved Chat and stopped annual research 20261120, Three NVDA tree workers 20261120

### Community 32 - "README.md"
Cohesion: 0.07
Nodes (13): dist/webui_2.png, First stock search, First Docker installation, Docker PDF extraction, PDF extraction with Poppler, docs/API.md, skills/stocknexus-document-import/, spec/DATA_MERGE.md (+5 more)

### Community 36 - "README.zh-TW.md"
Cohesion: 0.08
Nodes (15): dist/webui_2.png, One-time upload from another device, dist/webui_1.png, dist/webui_1.png, LLM Wiki and 3D news screenshot strip, Host Project folder synchronization without AI, Host folder picker setup, docs/API.md (+7 more)

### Community 48 - "Current state chronology"
Cohesion: 0.06
Nodes (20): News graph and price lens baseline 20261107, Wiki Chat and workspace baseline 20261107, Arena placards and graph freshness 20261210, Bilingual operation guide 20261209, Codex bridge and real PDF research 20261206, Cross computer delivery 20261206, Cross machine merge and Wiki reading 20261118, Current state chronology (+12 more)

### Community 49 - "spec/references/operation-guide.md"
Cohesion: 0.09
Nodes (20): BDD dialog keyboard restoration, Bilingual README screenshot strip, BDD Pages project subpath, BDD read-only navigation, BDD public README image links, BDD bilingual position preservation, BDD route escape rejection, BDD dataflow node navigation (+12 more)

## Knowledge Gaps
- **135 isolated node(s):** `LANG`, `LC_ALL`, `PYTHONPATH`, `Progressive Project publication API`, `Owner-scoped persistent Chat conversation history` (+130 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1224 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **50 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Evidence-sealed Information Debate Arena` connect `Evidence-sealed Information Debate Arena` to `Always-present draggable 3D wooden printing press 常駐木製印刷機`, `arena.mjs`, `verify.mjs`, `arena_browser.cjs`, `Regression tests and acceptance records`, `instrument`, `Worker, stream and renderer dynamic boundaries`, `arena.js`, `arena_performance.test.cjs`, `research-view.js`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Are the 26 inferred relationships involving `WikiService` (e.g. with `UnixConnection` and `Research`) actually correct?**
  _`WikiService` has 26 INFERRED edges - model-reasoned connections that need verification._
- **What connects `LANG`, `LC_ALL`, `PYTHONPATH` to the rest of the system?**
  _135 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `arena_user_journeys.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.12433862433862433 - nodes in this community are weakly interconnected._
- **Why does `Graph and Arena ownership lookup` connect `Regression tests and acceptance records` to `now`, `wiki-view.js`, `server.py`, `row`, `document-preview.js`, `Worker, stream and renderer dynamic boundaries`, `verify.mjs`, `project_graph.py`, `Evidence-sealed Information Debate Arena`, `store.py`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Should `Projects` be split into smaller, more focused modules?**
  _Cohesion score 0.06699649556792414 - nodes in this community are weakly interconnected._
- **Why does `Arena court, speech and evidence BDD` connect `Evidence-sealed Information Debate Arena` to `server.mjs`, `ref_node_fs`, `row`, `arena_browser.cjs`, `Worker, stream and renderer dynamic boundaries`, `ref_node_assert`, `research-view.js`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._