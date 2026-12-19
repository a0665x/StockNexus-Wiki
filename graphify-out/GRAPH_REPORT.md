# Graph Report - StockNexus-Wiki  (2026-12-19)

## Corpus Check
- Large corpus: 514 files · ~263,532 words. Semantic extraction will be expensive (many Claude tokens). Consider running on a subfolder.

## Summary
- 4835 nodes · 14457 edges · 238 communities (188 shown, 50 thin omitted)
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 1597 edges (avg confidence: 0.87)
- Host-agent token counts unavailable.

## Graph Freshness
- Built from commit: `db01836e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `python scripts/project_graph.py update` after code changes (no API cost).

## Community Hubs (Navigation)
- arena_user_journeys.cjs
- tempfile
- Projects
- .store
- Page
- SourceError
- encode
- test_stream.cjs
- wiki_trace_report.py
- ProjectWorkQueue
- validate_proposal
- normalize_request
- ArenaModelAcceptance
- argparse
- DocumentImportTests
- main
- project_graph.py
- DocumentScenarios
- OperationGuideTests
- graph_payload
- Handler
- Store
- handle
- .process
- Vector
- re
- docker_launch.py
- Color
- WikiResponsivenessTests
- create_server
- RevisionRecoveryTests
- ContextTests
- TerminalTests
- AgentWorkflowTests
- TailscaleChatTests
- ArenaStreamTests
- .save
- Research
- pathlib
- store.py
- digest
- .start
- acquire
- storage_paths.py
- instrument
- .for_ticker
- resolve
- credentials.py
- news_atlas/__init__.py
- .plan
- json
- APIContractTests
- test_graph_failure.cjs
- ProjectWorkflow
- deduplicate
- graph_cache.py
- channels.py
- HTTPTests
- DocumentJobs
- view_sync.py
- server.mjs
- .ingest
- WikiService
- row
- ClassificationBatchTests
- load
- now
- run
- test_time_focus.cjs
- test_time_lens.cjs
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
- renderNetwork
- create
- arena-adapters.mjs
- test_sticky.cjs
- arena-motion.js
- document_records.py
- attach
- specification
- document-shell.js
- hashlib
- view.js
- create
- initHeaderResize
- restoreRuntime
- attach
- call
- arena.js
- browser_price_dock.py
- arena-models.js
- i18n.js
- browser_live_interactions.py
- test_timeline.cjs
- focusRoot
- main
- init
- initWindow
- create
- main
- newsVisible
- background-tasks.js
- main
- create
- main
- courtProps
- workbench-help.js
- main
- main
- viewpoints
- main
- main
- main
- test_relation_settings.cjs
- main
- main
- arena_cosmos_materials.py
- arena-characters.js
- wiki-view.js
- openSeat
- arena-updates.js
- workspace.js
- verify_wiki_design.py
- Dwell-activated binary split docking
- highlight
- renderMarkdown
- ref_node_assert
- relatedNews
- threading
- do_POST
- research-view.js
- render
- app.js
- build_arena_cosmos.py
- test_arena_models.py
- arena.mjs
- load
- document-preview.js
- drawSeats
- price-chart.test.cjs
- translate
- Evidence-sealed Information Debate Arena
- service.mjs
- merge_data.py
- docking.js
- arena_assets.cjs
- mount
- ref_node_assert
- showArticle
- verify.mjs
- arena-edition.js
- Sealed hearing packet and current stock library
- arena.test.mjs
- details
- chat-research-bdd-bridge.mjs
- init
- explorer-ui.js
- test_glow_sync.cjs
- initializeGraph
- timeline.js
- mount
- mount
- projects.js
- graph-view.js
- rebuild
- forest.py
- test_presentation.cjs
- mount
- Always-present draggable 3D wooden printing press 常駐木製印刷機
- test_graph_view.cjs
- Async language lifecycle
- Full-scope relations and usable time-aware evidence contract
- test_render_budget.cjs
- Source grouping preserves node identities
- interface
- run_l1_bdd.sh
- Runtime startup, deployment and storage operations
- atlas
- guide/README.md
- Cross-machine database union and conflict preservation
- Regression tests and acceptance records
- spec/PROJECT_MAP.md
- Main docs Pages publication
- skills/stocknexus-document-import/SKILL.md
- Temporal research implementation roadmap and evidence gates
- Historical L2 implementation proposal
- Latest deployment verification 20261210
- News API and workbench reference
- Saved Chat and stopped annual research 20261120
- Authorized smoke reset 20261109
- News Graph rule-based relevance
- Document scope and unknown dates 20261204
- Fourteen stock annual batch 20261114
- L2 argument reading and Chat 20261110
- Cache-only research API skill
- Arena hearing API and persistence
- Project document graph, L1 and L2 boundaries
- Arena character MIT license notices
- LXGW WenKai SIL Open Font License 1.1
- English README redirect
- WebGL diagnostics and retry
- README.md
- README.zh-TW.md
- docs/guide/README.en.md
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
- `galaxy()` --implements--> `Arena volumetric evidence books 書堆圖譜`  [INFERRED]
  dist/arena-scene.js → spec/DEBATE_ARENA.md
- `route()` --implements--> `Always-present draggable 3D wooden printing press 常駐木製印刷機`  [INFERRED]
  dist/arena-motion.js → spec/DEBATE_ARENA.md
- `activity()` --implements--> `Background work and active button indicators 背景工作與按鈕狀態`  [INFERRED]
  dist/arena.js → spec/DEBATE_ARENA.md
- `history()` --implements--> `lookupAdjustment · 調閱修正紀錄`  [INFERRED]
  dist/arena.js → spec/DEBATE_ARENA.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Persisted hearing event delivery to browser** — chat_arena, chat_arena_stream, news_atlas_arena, dist_arena_updates [EXTRACTED 1.00]
- **Publication, reading and offline saving of one hearing report** — spec_debate_arena_publication_gate, spec_debate_arena_printed_prompt, spec_debate_arena_final_report, spec_debate_arena_offline_html [EXTRACTED 1.00]
- **Full-universe computation, early usable results and scoped completion** — spec_references_global_relations_evidence_20261210_collection_scope, spec_references_global_relations_evidence_20261210_progressive_relation_jobs, spec_references_global_relations_evidence_20261210_complete_collection_snapshot [EXTRACTED 1.00]
- **Traceable temporal evidence for L2 and Arena** — spec_references_global_relations_evidence_20261210_evidence_chain, spec_references_global_relations_evidence_20261210_temporal_status, spec_references_global_relations_evidence_20261210_historical_project_membership, spec_references_global_relations_evidence_20261210_l2_evidence_selection, spec_references_global_relations_evidence_20261210_useful_debate_material [EXTRACTED 1.00]
- **Separate draft seating, debate submission and paid reviewer admission** — spec_debate_arena_seat_everyone, spec_debate_arena_partial_seating, spec_debate_arena_in_scene_gavel, spec_debate_arena_start_review, dist_arena_startreview [INFERRED 0.95]
- **Synchronized hearing record and courtroom selection** — spec_debate_arena_stage_pulse, spec_debate_arena_actor_echoes, dist_arena_hearing_flow, dist_arena_edition_pulse, dist_arena_scene_mount_highlight [INFERRED 0.95]
- **Fixtures, live models and actual browser observations have distinct acceptance boundaries** — spec_references_news_3d_recovery_gpu_evidence_boundary, spec_references_project_workflow_validation_20261207_citation_acceptance, spec_references_temporal_wiki_validation_design_validation [INFERRED 0.85]
- **Pinned evidence preserves reproducible research across reading and transfer** — spec_data_merge_per_database_atomicity, spec_document_import_original_provenance, spec_research_layers_pinned_inputs, spec_chat_research_bdd_research_chat [INFERRED 0.85]

## Communities (238 total, 50 thin omitted)

### Community 26 - "arena_user_journeys.cjs"
Cohesion: 0.12
Nodes (16): JourneyRecorder, court(), navigation(), open(), shown(), step(), delay(), escape() (+8 more)

### Community 0 - "tempfile"
Cohesion: 0.07
Nodes (34): Browser, main(), main(), main(), main(), do_GET(), do_POST(), main() (+26 more)

### Community 1 - "Projects"
Cohesion: 0.06
Nodes (19): HostFolders, Projects, PortableProjects, HostFolderBDD, SemanticProjects, ProjectHTTP, ProjectBDD, news_snapshot() (+11 more)

### Community 100 - ".store"
Cohesion: 0.11
Nodes (4): MergeComparisonTests, FairnessTests, runner(), runner()

### Community 110 - "Page"
Cohesion: 0.15
Nodes (8): Page, ChatLauncherTests, prerequisites(), check(), click(), fill(), observe(), search()

### Community 114 - "SourceError"
Cohesion: 0.16
Nodes (8): Budget, SafeRedirect, SourceError, fetch(), in_range(), massive_window(), next_massive_url(), rss_window()

### Community 12 - "encode"
Cohesion: 0.09
Nodes (13): WikiStore, EvidenceChainTests, PortableData, prune(), record_membership(), encode(), content(), label() (+5 more)

### Community 124 - "test_stream.cjs"
Cohesion: 0.08
Nodes (11): Element, get(), article, context, data, document, elements, graph (+3 more)

### Community 127 - "wiki_trace_report.py"
Cohesion: 0.16
Nodes (3): TraceTests, summarize(), runner()

### Community 13 - "validate_proposal"
Cohesion: 0.14
Nodes (17): RootBudgetTests, groups(), groups(), process(), lane(), running(), state(), validate_proposal() (+9 more)

### Community 14 - "normalize_request"
Cohesion: 0.09
Nodes (10): ProgressiveSearchTests, RegionTests, InputTests, SourceWorkflowTests, normalize_request(), retain_known_edges(), search_events(), work() (+2 more)

### Community 143 - "argparse"
Cohesion: 0.12
Nodes (14): WikiDataAuditTests, main(), main(), audit(), citations(), fail(), read(), main() (+6 more)

### Community 146 - "DocumentImportTests"
Cohesion: 0.27
Nodes (4): DocumentImportTests, run(), validate(), upload()

### Community 147 - "main"
Cohesion: 0.21
Nodes (4): WikiNewsCatalogTests, main(), js(), wait()

### Community 15 - "project_graph.py"
Cohesion: 0.07
Nodes (23): GraphFreshnessTests, SpecGraphTests, changed_sources(), display_hashes(), ensure_interpreter(), main(), maintain(), scan() (+15 more)

### Community 151 - "DocumentScenarios"
Cohesion: 0.32
Nodes (3): DocumentScenarios, revise(), thesis()

### Community 154 - "graph_payload"
Cohesion: 0.38
Nodes (4): SourceTags, graph_payload(), relations_for(), get()

### Community 156 - "Handler"
Cohesion: 0.29
Nodes (3): Handler, CosmosAcceptance, capabilities()

### Community 16 - "Store"
Cohesion: 0.12
Nodes (10): Store, SnapshotCatalogTests, SnapshotTests, WorkspaceTests, _ensure_state(), handle(), path(), read() (+2 more)

### Community 164 - "handle"
Cohesion: 0.33
Nodes (3): ChatBoundaryTests, Fake, handle()

### Community 17 - ".process"
Cohesion: 0.11
Nodes (14): WikiBridgeError, ParallelTests, settings(), runner(), runner(), bridge(), runner(), resume() (+6 more)

### Community 175 - "re"
Cohesion: 0.21
Nodes (16): Graph, safe_path(), check(), copy_database(), discover(), generation(), history_imported(), prepare() (+8 more)

### Community 18 - "docker_launch.py"
Cohesion: 0.06
Nodes (31): DockerLaunchTests, HealthcheckTests, LauncherTests, check_host_ready(), configure_tailscale(), containers(), enable_tailscale(), host_checks() (+23 more)

### Community 194 - "RevisionRecoveryTests"
Cohesion: 0.22
Nodes (4): RevisionRecoveryTests, observed(), runner(), concurrent()

### Community 25 - ".save"
Cohesion: 0.13
Nodes (9): Batch, OfflineSearchTests, CacheTests, search_source(), contiguous(), dates(), acquire(), run() (+1 more)

### Community 29 - "Research"
Cohesion: 0.12
Nodes (7): Research, ResearchTests, obj(), research_facets(), validate_fusion(), runner(), runner()

### Community 3 - "pathlib"
Cohesion: 0.05
Nodes (19): FeatureCacheTests, article(), clean(), enrich(), _enrich(), _enrichment(), measurements(), manage() (+11 more)

### Community 31 - "store.py"
Cohesion: 0.10
Nodes (18): RevisionConflict, inactive_nodes(), instant(), load(), known(), membership(), additional_sources(), consolidate() (+10 more)

### Community 33 - "digest"
Cohesion: 0.07
Nodes (29): ProjectCompiler, ProjectResearch, SemanticProjects, build(), evidence(), extract(), store_for(), atomic() (+21 more)

### Community 35 - ".start"
Cohesion: 0.11
Nodes (10): WikiTests, run(), all_types(), late(), run(), run(), run(), bad() (+2 more)

### Community 37 - "acquire"
Cohesion: 0.18
Nodes (4): ProviderTests, YearBoundaryTests, acquire(), payload()

### Community 4 - "storage_paths.py"
Cohesion: 0.11
Nodes (9): StorageTests, ancestor(), choose_path(), copy_verified(), copy_file(), load(), mountpoint(), relocate() (+1 more)

### Community 42 - "instrument"
Cohesion: 0.12
Nodes (22): ArenaGatewayTests, evidence_packet(), archived_sources(), include_news(), include_wiki(), source(), handle(), library() (+14 more)

### Community 43 - ".for_ticker"
Cohesion: 0.14
Nodes (4): GraphStorageTests, main(), js(), wait()

### Community 44 - "resolve"
Cohesion: 0.34
Nodes (3): ResearchWorkspaces, resolve(), runner()

### Community 5 - "credentials.py"
Cohesion: 0.31
Nodes (6): CredentialsTests, forget_key(), key_path(), load_key(), save_key(), validate_key()

### Community 50 - "news_atlas/__init__.py"
Cohesion: 0.06
Nodes (17): UnixConnection, PDFTests, local_peer(), handle(), service(), bookmarks(), extract_pdf(), identity() (+9 more)

### Community 51 - ".plan"
Cohesion: 0.11
Nodes (9): ForestTests, signature(), workload(), graph_options(), tree_coverage(), runner(), runner(), fail_second() (+1 more)

### Community 52 - "json"
Cohesion: 0.06
Nodes (36): Handler, handle(), snapshot(), active_nodes(), archive(), bind_source(), encode(), folder() (+28 more)

### Community 54 - "test_graph_failure.cjs"
Cohesion: 0.08
Nodes (7): Element, get(), stays3D(), context, elements, logs, News 3D recovery without timeline fallback

### Community 55 - "ProjectWorkflow"
Cohesion: 0.10
Nodes (3): ProjectWorkflow, semantic(), delayed()

### Community 59 - "deduplicate"
Cohesion: 0.07
Nodes (21): PairCache, PairCacheTests, RelationCacheTests, RuleAPITests, RuleTests, ModelTests, ViewRelationsTests, build_relations() (+13 more)

### Community 62 - "graph_cache.py"
Cohesion: 0.11
Nodes (13): GraphCacheTests, build_cached(), _connect(), _encode(), _identity(), lookup_cached(), _read(), _write() (+5 more)

### Community 64 - "channels.py"
Cohesion: 0.15
Nodes (9): ChannelTests, annotate(), _classification(), classify(), _classify(), definitions(), version(), mention() (+1 more)

### Community 66 - "HTTPTests"
Cohesion: 0.13
Nodes (15): HTTPTests, main(), call(), check(), frame(), js(), mouse(), wait_for() (+7 more)

### Community 68 - "DocumentJobs"
Cohesion: 0.23
Nodes (6): DocumentJobs, DocumentJobTests, manifests(), bridge(), interrupted(), cancel_during_call()

### Community 69 - "view_sync.py"
Cohesion: 0.13
Nodes (9): GraphViews, ViewSyncTests, compact_jobs(), disk_stamp(), graph_delta(), graph_epoch(), manifest(), migrate_view_revision() (+1 more)

### Community 70 - "server.mjs"
Cohesion: 0.15
Nodes (9): HttpError, createChatServer(), explainError(), main(), openBrowser(), readJson(), sendJson(), toolStatus() (+1 more)

### Community 78 - ".ingest"
Cohesion: 0.18
Nodes (7): L1Scenario, MemoryScenarios, corroborate(), revise(), repeat(), result(), quote()

### Community 8 - "WikiService"
Cohesion: 0.05
Nodes (33): GraphRepository, WikiService, CompoundScenarios, ResearchTraceTests, _copy_rows(), mark_stock(), migrate_graph(), assign() (+25 more)

### Community 80 - "row"
Cohesion: 0.13
Nodes (8): WikiHTTPTests, WorkbenchTests, RetentionTests, row(), run(), run(), run(), run()

### Community 85 - "ClassificationBatchTests"
Cohesion: 0.13
Nodes (9): OversizeOpinion, ClassificationBatchTests, classification_batch(), pack(), runner(), runner(), runner(), succeed() (+1 more)

### Community 86 - "load"
Cohesion: 0.19
Nodes (5): GraphReturnTests, PriceLensTests, instant(), load(), validate_price_focus()

### Community 87 - "now"
Cohesion: 0.08
Nodes (35): InvalidBatch, ClassifierTests, UpgradeTests, TaxonomyViewTests, edit(), seed(), assignments(), enqueue() (+27 more)

### Community 98 - "test_time_focus.cjs"
Cohesion: 0.09
Nodes (14): Element, bounds, container, defs, doc, filtered, focus, forest (+6 more)

### Community 99 - "test_time_lens.cjs"
Cohesion: 0.08
Nodes (14): Element, attached, camera, config, control, custom, dates, els (+6 more)

### Community 101 - "arena-scene.js"
Cohesion: 0.19
Nodes (11): evidence(), finishMaterials(), galaxy(), draw(), fit(), hideTip(), invalidate(), reset() (+3 more)

### Community 102 - "interaction.js"
Cohesion: 0.24
Nodes (13): adaptiveRadius(), attach(), down(), end(), location(), move(), pick(), project() (+5 more)

### Community 105 - "test_exploration.cjs"
Cohesion: 0.13
Nodes (13): articles, before, edges, forest, form, layout, memory, path (+5 more)

### Community 106 - "test_graph_performance.cjs"
Cohesion: 0.06
Nodes (27): context, edges, nodes, calls, code, context, rows, before (+19 more)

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
Cohesion: 0.15
Nodes (13): init(), bounds(), paint(), refresh(), setMode(), quickRange(), elements, now (+5 more)

### Community 112 - "time-lens.js"
Cohesion: 0.25
Nodes (12): attach(), refresh(), render(), curve(), depthScale(), init(), begin(), change() (+4 more)

### Community 113 - "projects_dom.cjs"
Cohesion: 0.29
Nodes (3): calls, dom, pending

### Community 115 - "arena_performance.test.cjs"
Cohesion: 0.15
Nodes (5): clock(), quality(), forms, out, root

### Community 116 - "browser_project_live.cjs"
Cohesion: 0.27
Nodes (7): openWiki(), save(), snapshot(), start(), waitFor(), reportPath, statePath

### Community 117 - "renderTimeline"
Cohesion: 0.27
Nodes (13): attachGraphBehaviors(), displaySizeBounds(), layoutTimeBar(), positionPreview(), previewBucket(), renderTimeline(), setHovered(), sizeBounds() (+5 more)

### Community 118 - "initFloatingPanel"
Cohesion: 0.29
Nodes (13): initFloatingPanel(), activate(), constrain(), defaultPoint(), fold(), labels(), layout(), minimize() (+5 more)

### Community 119 - "guide.js"
Cohesion: 0.26
Nodes (11): flow(), languageLinks(), rectangle(), render(), route(), zoom(), captures, English document and news dataflow navigation (+3 more)

### Community 120 - "renderNetwork"
Cohesion: 0.17
Nodes (19): acquireRoot(), clearFocus(), clearGraphSelection(), isSeparate(), readingRenderBudget(), refreshCategory(), refreshFocus(), renderNetwork() (+11 more)

### Community 121 - "create"
Cohesion: 0.23
Nodes (10): applyDelta(), create(), catalog(), graph(), snapshot(), remember(), share(), state() (+2 more)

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
Cohesion: 0.32
Nodes (8): node_id(), read_records(), slug(), string(), validate(), check_files(), check_hierarchy(), main()

### Community 129 - "attach"
Cohesion: 0.09
Nodes (19): attach(), advance(), fallback(), force(), reset(), send(), start(), constrain() (+11 more)

### Community 130 - "specification"
Cohesion: 0.22
Nodes (10): loopback_origins(), arr(), obj(), ref(), specification(), convert(), operation(), param() (+2 more)

### Community 132 - "document-shell.js"
Cohesion: 0.67
Nodes (6): hide(), mark(), mount(), selector(), show(), sync()

### Community 133 - "hashlib"
Cohesion: 0.16
Nodes (9): fingerprint(), key(), merge(), parse(), attachments(), publish_file(), convert(), identity() (+1 more)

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

### Community 141 - "call"
Cohesion: 0.90
Nodes (5): call(), choose_stock(), click(), js(), wait()

### Community 142 - "arena.js"
Cohesion: 0.24
Nodes (21): able(), activity(), api(), checkAdapters(), citations(), closeBoard(), drawConnections(), history() (+13 more)

### Community 144 - "browser_price_dock.py"
Cohesion: 0.54
Nodes (6): call(), click(), drag_to(), js(), rect(), wait()

### Community 145 - "arena-models.js"
Cohesion: 0.28
Nodes (5): actor(), characters(), contactShadow(), load(), Shared Arena plush-character motion preview

### Community 148 - "i18n.js"
Cohesion: 0.36
Nodes (6): refresh(), setLanguage(), start(), t(), termLabel(), translateNode()

### Community 150 - "browser_live_interactions.py"
Cohesion: 0.56
Nodes (7): call(), check(), choose(), click(), js(), measure(), wait()

### Community 153 - "test_timeline.cjs"
Cohesion: 0.25
Nodes (6): byId, defs, filtered, result, view, zones

### Community 155 - "focusRoot"
Cohesion: 0.42
Nodes (9): edgeLight(), edgeStyle(), focusRoot(), glowState(), graphHasHighlight(), graphTrace(), linkColor(), nodeColor() (+1 more)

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
Cohesion: 0.38
Nodes (7): fitNews(), newsVisible(), resumeNews(), selectionCaption(), visible(), 工作區先於 Wiki 啟動, 3D graph startup before Wiki 啟動順序

### Community 165 - "background-tasks.js"
Cohesion: 0.26
Nodes (10): draw(), line(), markButtons(), poll(), remove(), set(), paintSelection(), publicationState() (+2 more)

### Community 166 - "main"
Cohesion: 0.24
Nodes (7): main(), choose_workers(), click(), do_GET(), evidence(), publish(), runner()

### Community 167 - "create"
Cohesion: 0.38
Nodes (5): create(), idle(), remember(), run(), tooltip()

### Community 170 - "main"
Cohesion: 0.57
Nodes (7): main(), call(), check(), click(), frame(), js(), settle()

### Community 173 - "courtProps"
Cohesion: 0.28
Nodes (7): courtProps(), draw(), locate(), pin(), plaque(), paint(), strike()

### Community 174 - "workbench-help.js"
Cohesion: 0.53
Nodes (3): hide(), schedule(), show()

### Community 177 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), drag(), js()

### Community 178 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), js(), wait_for()

### Community 179 - "viewpoints"
Cohesion: 0.44
Nodes (9): categoryDetail(), chartTerms(), classificationTags(), classificationTerms(), overview(), selectedBounds(), timeline(), viewpointButtons() (+1 more)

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
Cohesion: 0.10
Nodes (27): evidence(), explain(), init(), apply(), busy(), cancel(), paint(), read() (+19 more)

### Community 190 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 191 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 195 - "arena_cosmos_materials.py"
Cohesion: 0.32
Nodes (3): apply_map(), maps(), uv_project()

### Community 196 - "arena-characters.js"
Cohesion: 0.43
Nodes (6): play(), render(), stop(), tick(), update(), wake()

### Community 2 - "wiki-view.js"
Cohesion: 0.14
Nodes (13): alignedInstrument(), fitVisible(), nodeHeading(), nodeTooltip(), openWiki(), preload(), rememberedView(), resumeGraph() (+5 more)

### Community 201 - "openSeat"
Cohesion: 0.43
Nodes (7): adapterMenu(), defaultName(), modelOptions(), openSeat(), profileLabel(), refreshNames(), seatLabel()

### Community 202 - "arena-updates.js"
Cohesion: 0.43
Nodes (5): apply(), reconcile(), watch(), close(), fail()

### Community 208 - "verify_wiki_design.py"
Cohesion: 0.47
Nodes (3): check(), main(), read()

### Community 216 - "Dwell-activated binary split docking"
Cohesion: 0.50
Nodes (3): attach(), constrain(), end()

### Community 218 - "highlight"
Cohesion: 0.83
Nodes (3): clearEchoes(), highlight(), ringAt()

### Community 22 - "ref_node_assert"
Cohesion: 0.13
Nodes (18): cameraKey(), clickBoard(), clickBook(), toggleMotion(), actorPoint(), admit(), dropAt(), pickup() (+10 more)

### Community 220 - "relatedNews"
Cohesion: 0.67
Nodes (4): headlineTerms(), relatedNews(), sessionMove(), Possible same event 同事件候選與圖譜連線

### Community 23 - "threading"
Cohesion: 0.07
Nodes (42): main(), do_GET(), main(), do_POST(), main(), do_GET(), do_POST(), select_files() (+34 more)

### Community 24 - "research-view.js"
Cohesion: 0.10
Nodes (41): announce(), apply(), bind(), bounds(), finish(), fit(), move(), onFinish() (+33 more)

### Community 27 - "render"
Cohesion: 0.24
Nodes (13): clearGalaxy(), combine(), filterTerm(), focusGalaxy(), installGlow(), paintShapeLegend(), render(), saveRuntime() (+5 more)

### Community 28 - "app.js"
Cohesion: 0.05
Nodes (47): deleteChannel(), loadChannels(), reclassifyCurrent(), renderChannelFilter(), renderChannelManager(), resetChannelForm(), selectResearchStock(), syncTickerQuery() (+39 more)

### Community 30 - "build_arena_cosmos.py"
Cohesion: 0.30
Nodes (16): box(), curve(), cylinder(), ellipsoid(), finish(), material(), p(), ring() (+8 more)

### Community 38 - "arena.mjs"
Cohesion: 0.15
Nodes (37): asksForLookup(), bad(), ballot(), createArena(), accessed(), cancel(), close(), event() (+29 more)

### Community 39 - "load"
Cohesion: 0.16
Nodes (24): activity(), applyState(), changeInputs(), classificationStamp(), clearStock(), dateSelectionChanged(), dirtySettings(), draftSettings() (+16 more)

### Community 41 - "document-preview.js"
Cohesion: 0.15
Nodes (32): activeDocument(), addExtracted(), changed(), extract(), follow(), jobRequest(), loadModels(), members() (+24 more)

### Community 45 - "drawSeats"
Cohesion: 0.30
Nodes (12): admit(), card(), drag(), drawPalette(), drawSeats(), drop(), markChanged(), removeSeat() (+4 more)

### Community 56 - "price-chart.test.cjs"
Cohesion: 0.15
Nodes (14): colors(), init(), align(), paint(), model(), zoom(), bars, full (+6 more)

### Community 57 - "translate"
Cohesion: 0.36
Nodes (10): choices(), classificationChoices(), instrumentChoices(), modelChoices(), paintSnapshot(), refreshInputChoices(), scopeNote(), selectInstrument() (+2 more)

### Community 58 - "Evidence-sealed Information Debate Arena"
Cohesion: 0.11
Nodes (30): publishable(), closeCloud(), cloudText(), expand(), makeCloud(), leave(), render(), speech() (+22 more)

### Community 6 - "service.mjs"
Cohesion: 0.04
Nodes (46): createDocumentSegmenter(), createHistory(), fail(), modelCatalog(), readModels(), hostFolders(), createModelGate(), createProjectSemantic() (+38 more)

### Community 60 - "merge_data.py"
Cohesion: 0.16
Nodes (24): folder_name(), migrate_legacy(), view_revision_triggers(), archive(), auto_row(), aux(), busy(), check_dependencies() (+16 more)

### Community 63 - "docking.js"
Cohesion: 0.26
Nodes (20): branch(), changed(), clear(), finish(), floatFromSlot(), hit(), init(), restore() (+12 more)

### Community 65 - "arena_assets.cjs"
Cohesion: 0.10
Nodes (17): file(), fixture(), select(), start(), tick(), until(), avatars, cwd (+9 more)

### Community 67 - "mount"
Cohesion: 0.19
Nodes (24): mount(), attention(), contentVisibility(), fallback(), finish(), frame(), lift(), next() (+16 more)

### Community 7 - "ref_node_assert"
Cohesion: 0.04
Nodes (25): fixture(), advance(), flush(), court(), tick(), fixture(), read(), tick() (+17 more)

### Community 71 - "showArticle"
Cohesion: 0.16
Nodes (23): act(), articleScope(), evidenceText(), graphSymbol(), publication(), publisher(), readingNav(), rememberArticle() (+15 more)

### Community 72 - "verify.mjs"
Cohesion: 0.11
Nodes (21): atlasFrame(), directionIndex(), positiveInteger(), sampleFrame(), stepHeading(), wrap(), clipToCss(), latestRequestGate() (+13 more)

### Community 73 - "arena-edition.js"
Cohesion: 0.19
Nodes (19): chart(), compose(), editorial(), filter(), illustration(), open(), pulse(), references() (+11 more)

### Community 74 - "Sealed hearing packet and current stock library"
Cohesion: 0.19
Nodes (8): create(), acquire(), trim(), Arena book viewer and camera reset, Arena stock library and frozen hearing indexes, Instrument library and sealed hearing scope, Sealed hearing packet and current stock library, Arena volumetric evidence books 書堆圖譜

### Community 75 - "arena.test.mjs"
Cohesion: 0.12
Nodes (13): delta(), streamArena(), send(), catalog(), response(), run(), turn(), server (+5 more)

### Community 76 - "details"
Cohesion: 0.20
Nodes (14): act(), api(), browse(), buttonAction(), details(), evidenceChainDetails(), intervalBar(), marketDetails() (+6 more)

### Community 77 - "chat-research-bdd-bridge.mjs"
Cohesion: 0.11
Nodes (16): record(), dependencies, @modelcontextprotocol/sdk@^1.27.1, @openai/codex@0.166.0, @openai/codex-sdk@0.166.0, engines, node, name (+8 more)

### Community 79 - "init"
Cohesion: 0.14
Nodes (21): blend(), init(), bind(), changed(), describe(), fingerprint(), load(), observation() (+13 more)

### Community 81 - "explorer-ui.js"
Cohesion: 0.14
Nodes (11): arrowStep(), fitPoint(), icon(), jsonTree(), field(), labelIcon(), pagedRows(), show() (+3 more)

### Community 82 - "test_glow_sync.cjs"
Cohesion: 0.11
Nodes (14): appearance(), attach(), draw(), renderWithGlow(), level(), settings(), first, settings (+6 more)

### Community 83 - "initializeGraph"
Cohesion: 0.24
Nodes (16): applyMode(), disposeGraph(), edgeKey(), highlightTarget(), initializeGraph(), rememberNetwork(), rememberNews(), reportGraphFailure() (+8 more)

### Community 84 - "timeline.js"
Cohesion: 0.19
Nodes (17): day(), density(), filter(), layout(), profileGain(), range(), relationPriority(), render() (+9 more)

### Community 88 - "mount"
Cohesion: 0.13
Nodes (18): graph(), add(), addSource(), layout(), mount(), drawChat(), drawGalaxy(), flash() (+10 more)

### Community 89 - "mount"
Cohesion: 0.31
Nodes (17): mount(), connect(), message(), payload(), refreshHistory(), refreshLanguage(), refreshModels(), renderContext() (+9 more)

### Community 9 - "projects.js"
Cohesion: 0.07
Nodes (71): action(), api(), attach(), refresh(), baseEdgeColor(), bindPicker(), browseFolder(), changeViewPreferences() (+63 more)

### Community 90 - "graph-view.js"
Cohesion: 0.19
Nodes (13): createTraceCache(), filterEdges(), groups(), mergeTags(), rankRoots(), renderLimit(), renderSlice(), select() (+5 more)

### Community 91 - "rebuild"
Cohesion: 0.12
Nodes (33): acceptSearchGraph(), date(), el(), handleEvent(), loadSnapshots(), paintProgress(), rankKeyword(), rebuild() (+25 more)

### Community 92 - "forest.py"
Cohesion: 0.13
Nodes (22): dispatch(), validate_custom(), adjacency_index(), explore(), filter_graph(), graph_input(), settings(), timeline() (+14 more)

### Community 93 - "test_presentation.cjs"
Cohesion: 0.12
Nodes (14): camera, controls, ctl, data, g, graph, handlers, line (+6 more)

### Community 94 - "mount"
Cohesion: 0.24
Nodes (17): mount(), aim(), allowed(), cancel(), down(), dropPress(), end(), escape() (+9 more)

### Community 96 - "Always-present draggable 3D wooden printing press 常駐木製印刷機"
Cohesion: 0.21
Nodes (9): build(), draw(), mount(), change(), paperPoint(), preview(), ready(), Printed paper and read-and-save prompt 出紙閱讀提示 (+1 more)

### Community 97 - "test_graph_view.cjs"
Cohesion: 0.13
Nodes (14): article(), dated(), annual, before, both, hidden, payload, restored (+6 more)

### Community 103 - "Async language lifecycle"
Cohesion: 0.15
Nodes (7): 2026-12-11 — Wiki 與四個主頁的非同步語系, BDD 與驗證, 現行契約與修正, 症狀與原因, AtlasI18n, Async language lifecycle, lesson-20261106-language-runtime.md

### Community 104 - "Full-scope relations and usable time-aware evidence contract"
Cohesion: 0.18
Nodes (8): BDD acceptance, Evidence and temporal projection, Full-scope relations and usable, time-aware evidence, Interaction contract, Useful debate material, Validation evidence, Evidence chain: quote fidelity, original support label, horizons, time and dependencies, Full-scope relations and usable time-aware evidence contract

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
Nodes (34): LANG, LC_ALL, run.sh script, usage(), start-tailscale.sh script, Offline search, News graph cache and timeouts, Chat bridge startup (+26 more)

### Community 40 - "atlas"
Cohesion: 0.06
Nodes (34): build, cap_drop, environment, image, logging, ports, read_only, restart (+26 more)

### Community 46 - "guide/README.md"
Cohesion: 0.07
Nodes (8): dataflow-en.html, dataflow.html, index.html, /guide/, docs/, docs/guide/media/, source/dataflow.json, media/dataflow.svg

### Community 61 - "Cross-machine database union and conflict preservation"
Cohesion: 0.08
Nodes (25): merge_data.sh script, Add USB data after startup, Project multilevel exploration and Agent scope, Project shared worker pool, Document multilevel exploration and Agent context, Project-only L1 classification, Project L2 pinned news references, Project workbench and project dropdown (+17 more)

### Community 10 - "Regression tests and acceptance records"
Cohesion: 0.05
Nodes (41): Progressive Project publication API, Owner-scoped persistent Chat conversation history, Architecture illustration provenance, Bilingual README architecture figures, User-confirmed development preferences, HTTP API ownership and operation contracts, Application architecture and module ownership, Graph and research calculation definitions (+33 more)

### Community 11 - "spec/PROJECT_MAP.md"
Cohesion: 0.03
Nodes (54): ../graphify-out/spec-graph.html, arena.css, dist/arena.html, dist/index.html, docs/.nojekyll, graphify-out/graph.html, .atlas-storage.json, graph.json (+46 more)

### Community 131 - "Main docs Pages publication"
Cohesion: 0.22
Nodes (3): docs/.nojekyll, docs/.nojekyll, docs/.nojekyll

### Community 149 - "Temporal research implementation roadmap and evidence gates"
Cohesion: 0.22
Nodes (5): Proposed bitemporal evidence and immutable forecast contract, November 4 read-only Temporal Wiki readiness audit, Temporal research implementation roadmap and evidence gates, Historical Temporal Wiki design validation evidence, Temporal Wiki research design

### Community 161 - "Historical L2 implementation proposal"
Cohesion: 0.29
Nodes (5): Historical L2 implementation proposal, Proposed QueryRun and SavedLens distinction, Proposed multi-axis Taxonomy, Proposed snapshot-consistent EvidenceBundle, Proposed L2 acceptance scenarios A01–A24

### Community 197 - "News API and workbench reference"
Cohesion: 0.50
Nodes (4): Self-hosted Swagger API documentation, News API and workbench reference, Source-provided tags separate from Channels and Wiki categories, Wiki frozen graph versions and root coverage

### Community 198 - "Saved Chat and stopped annual research 20261120"
Cohesion: 0.50
Nodes (4): Checkpoint limitation 20261116, NVDA annual acquisition 20261120, Saved Chat and stopped annual research 20261120, Three NVDA tree workers 20261120

### Community 222 - "Arena hearing API and persistence"
Cohesion: 0.20
Nodes (8): Arena hearing API and persistence, Read-only Chat Agent 法庭觀察員, Protocol 3 partial seating and later reviewer admission, seatEveryone · 全員入席與補齊空席, Explicit startReview action 開始評審, profileLabel and nameOrigin 角色名稱在地化, Background work and active button indicators 背景工作與按鈕狀態, lookupAdjustment · 調閱修正紀錄

### Community 234 - "WebGL diagnostics and retry"
Cohesion: 0.67
Nodes (3): WebGL diagnostics and retry, references/bugfix-20261029-webgl-fallback.md, references/lesson-20261102-rendering-cache-settings.md

### Community 32 - "README.md"
Cohesion: 0.08
Nodes (11): dist/webui_2.png, First stock search, First Docker installation, One-time upload from another device, docs/API.md, skills/stocknexus-document-import/, spec/DATA_MERGE.md, spec/DOCUMENT_IMPORT.md (+3 more)

### Community 36 - "README.zh-TW.md"
Cohesion: 0.08
Nodes (12): dist/webui_2.png, dist/webui_1.png, dist/webui_1.png, LLM Wiki and 3D news screenshot strip, Host folder picker setup, docs/API.md, skills/stocknexus-document-import/, spec/DATA_MERGE.md (+4 more)

### Community 47 - "docs/guide/README.en.md"
Cohesion: 0.07
Nodes (12): /guide/en.html, dataflow-en.html, dataflow.html, en.html, /guide/, docs/, en/, media/captures.json (+4 more)

### Community 48 - "Current state chronology"
Cohesion: 0.06
Nodes (20): News graph and price lens baseline 20261107, Wiki Chat and workspace baseline 20261107, Arena placards and graph freshness 20261210, Bilingual operation guide 20261209, Codex bridge and real PDF research 20261206, Cross computer delivery 20261206, Cross machine merge and Wiki reading 20261118, Current state chronology (+12 more)

### Community 49 - "spec/references/operation-guide.md"
Cohesion: 0.09
Nodes (20): BDD dialog keyboard restoration, Bilingual README screenshot strip, BDD Pages project subpath, BDD read-only navigation, BDD public README image links, BDD bilingual position preservation, BDD route escape rejection, BDD dataflow node navigation (+12 more)

## Knowledge Gaps
- **135 isolated node(s):** `PYTHONPATH`, `LANG`, `LC_ALL`, `Progressive Project publication API`, `Owner-scoped persistent Chat conversation history` (+130 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1222 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **50 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Graph and Arena ownership lookup` connect `Regression tests and acceptance records` to `digest`, `wiki-view.js`, `view_sync.py`, `WikiService`, `document-preview.js`, `verify.mjs`, `project_graph.py`, `store.py`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Are the 26 inferred relationships involving `WikiService` (e.g. with `UnixConnection` and `Research`) actually correct?**
  _`WikiService` has 26 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PYTHONPATH`, `LANG`, `LC_ALL` to the rest of the system?**
  _135 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `arena_user_journeys.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.12433862433862433 - nodes in this community are weakly interconnected._
- **Why does `Evidence-sealed Information Debate Arena` connect `Regression tests and acceptance records` to `Always-present draggable 3D wooden printing press 常駐木製印刷機`, `arena.mjs`, `verify.mjs`, `arena-edition.js`, `Sealed hearing packet and current stock library`, `instrument`, `arena-updates.js`, `arena.js`, `ref_node_assert`, `research-view.js`, `Evidence-sealed Information Debate Arena`, `Arena hearing API and persistence`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `tempfile` be split into smaller, more focused modules?**
  _Cohesion score 0.06516105146242132 - nodes in this community are weakly interconnected._
- **Why does `row()` connect `row` to `tempfile`, `Projects`, `pathlib`, `WikiService`, `validate_proposal`, `normalize_request`, `Store`, `.process`, `main`, `threading`, `DocumentScenarios`, `.save`, `Research`, `main`, `.start`, `acquire`, `main`, `instrument`, `.for_ticker`, `resolve`, `.plan`, `json`, `APIContractTests`, `ProjectWorkflow`, `deduplicate`, `HTTPTests`, `RevisionRecoveryTests`, `view_sync.py`, `.ingest`, `AgentWorkflowTests`, `ClassificationBatchTests`, `now`, `run`, `.store`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._