# Graph Report - StockNexus-Wiki  (2026-12-20)

## Corpus Check
- Large corpus: 517 files · ~266,136 words. Semantic extraction will be expensive (many Claude tokens). Consider running on a subfolder.

## Summary
- 4922 nodes · 14786 edges · 218 communities (169 shown, 49 thin omitted)
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 1645 edges (avg confidence: 0.87)
- Host-agent token counts unavailable.

## Graph Freshness
- Built from commit: `a8f490d7`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `python scripts/project_graph.py update` after code changes (no API cost).

## Community Hubs (Navigation)
- arena_user_journeys.cjs
- now
- Projects
- document_pdf.py
- GraphFreshnessTests
- main
- HostFolders
- encode
- test_stream.cjs
- collections
- ProjectWorkQueue
- classifier.py
- ProjectHTTP
- Element
- model.py
- WikiReferenceBDD
- argparse
- Graph
- DocumentImportTests
- WikiService
- maintain
- OperationGuideTests
- graph_cache.py
- Store
- specification
- .process
- Vector
- DockerLaunchTests
- WikiResponsivenessTests
- create_server
- RevisionRecoveryTests
- storage_paths.py
- ContextTests
- TerminalTests
- json
- .save
- launch.py
- Research
- os
- build_arena_cosmos.py
- store.py
- digest
- evidence.py
- WikiTests
- acquire
- instrument
- GraphRepository
- resolve
- .plan
- sqlite3
- .get
- test_graph_failure.cjs
- ProjectWorkflow
- GraphCacheTests
- HTTPTests
- DocumentJobs
- view_sync.py
- server.mjs
- docker_launch.py
- DocumentScenarios
- pathlib
- WorkbenchTests
- ClassificationBatchTests
- .process
- research.py
- forest.py
- test_presentation.cjs
- ProjectResearch
- row
- test_time_lens.cjs
- arena-shell.js
- interaction.js
- test_exploration.cjs
- test_graph_performance.cjs
- test_interaction.cjs
- spec_graph.py
- test_source_panel.cjs
- test_dates.cjs
- highlight
- Worker, stream and renderer dynamic boundaries
- browser_project_live.cjs
- renderTimeline
- initFloatingPanel
- guide.js
- refreshFocus
- create
- main
- test_sticky.cjs
- arena-motion.js
- document_records.py
- document-shell.js
- test_search_draft.cjs
- view.js
- create
- initHeaderResize
- project_files.py
- arena.js
- i18n.js
- browser_live_interactions.py
- root
- test_timeline.cjs
- news-price-context.test.cjs
- focusRoot
- main
- init
- initWindow
- create
- main
- News reading and evidence 新聞閱讀與查證
- main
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
- workspace.js
- main
- ref_node_assert
- Evidence-sealed Information Debate Arena
- research-view.js
- app.js
- arena.mjs
- wiki-view.js
- main
- document-preview.js
- wiki.mjs
- project_graph.py
- re
- price-chart.test.cjs
- speech
- Arena hearing workbench
- work
- service.mjs
- merge_data.py
- docking.js
- merge_projects.py
- arena_assets.cjs
- mount
- ref_node_fs
- showArticle
- verify.mjs
- Arena Ledger final report 議庭公報
- arena-updates.js
- arena.test.mjs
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
- ref_node_path
- test_graph_view.cjs
- test_time_focus.cjs
- Full-scope relations and usable time-aware evidence contract
- 2026-12-11 — Wiki 與四個主頁的非同步語系
- test_render_budget.cjs
- interface
- run_l1_bdd.sh
- Runtime startup, deployment and storage operations
- atlas
- guide/README.md
- Cross-machine database union and conflict preservation
- Regression tests and acceptance records
- Async language lifecycle
- spec/PROJECT_MAP.md
- Work results and timing · 實測、驗收與逾時分列
- Main docs Pages publication
- skills/stocknexus-document-import/SKILL.md
- Cache-only research API skill
- Temporal research implementation roadmap and evidence gates
- Historical L2 implementation proposal
- ../data/README.md
- Latest deployment verification 20261210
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
- docs/guide/README.en.md
- Current state chronology
- spec/references/operation-guide.md

## God Nodes (most connected - your core abstractions)
1. `row()` - 214 edges
2. `WikiService` - 153 edges
3. `GraphRepository` - 118 edges
4. `proposal()` - 107 edges
5. `Store` - 101 edges
6. `now()` - 83 edges
7. `encode()` - 77 edges
8. `digest()` - 74 edges
9. `capture()` - 72 edges
10. `Projects` - 69 edges

## Surprising Connections (you probably didn't know these)
- `BDD 與驗證` --references--> `HTTPTests`  [INFERRED]
  spec/references/workbench-language-state-20261211.md → tests/test_server.py
- `reconcile()` --implements--> `Read-only hearing event stream`  [INFERRED]
  dist/arena-updates.js → spec/DEBATE_ARENA.md
- `route()` --implements--> `Hearing URL across News, Wiki and Arena · 同股票切頁`  [INFERRED]
  dist/arena-shell.js → spec/DEBATE_ARENA.md
- `route()` --implements--> `Always-present draggable 3D wooden printing press 常駐木製印刷機`  [INFERRED]
  dist/arena-motion.js → spec/DEBATE_ARENA.md
- `cancel()` --implements--> `Always-present draggable 3D wooden printing press 常駐木製印刷機`  [INFERRED]
  dist/arena-spatial.js → spec/DEBATE_ARENA.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Persisted hearing event delivery to browser** — chat_arena, chat_arena_stream, news_atlas_arena, dist_arena_updates [EXTRACTED 1.00]
- **Publication, reading and offline saving of one hearing report** — spec_debate_arena_publication_gate, spec_debate_arena_printed_prompt, spec_debate_arena_final_report, spec_debate_arena_offline_html [EXTRACTED 1.00]
- **Full-universe computation, early usable results and scoped completion** — spec_references_global_relations_evidence_20261210_collection_scope, spec_references_global_relations_evidence_20261210_progressive_relation_jobs, spec_references_global_relations_evidence_20261210_complete_collection_snapshot [EXTRACTED 1.00]
- **Traceable temporal evidence for L2 and Arena** — spec_references_global_relations_evidence_20261210_evidence_chain, spec_references_global_relations_evidence_20261210_temporal_status, spec_references_global_relations_evidence_20261210_historical_project_membership, spec_references_global_relations_evidence_20261210_l2_evidence_selection, spec_references_global_relations_evidence_20261210_useful_debate_material [EXTRACTED 1.00]
- **Parallel publication and explicit recovery** — spec_wiki_runtime_tree_scheduling, spec_wiki_runtime_publication_conflicts, spec_wiki_runtime_transactional_tree_checkpoints, spec_wiki_runtime_interruption_boundary [EXTRACTED 1.00]
- **Range selection through final tree credit** — spec_wiki_runtime_utc_revision_selection, spec_wiki_runtime_graph_universe, spec_wiki_runtime_frozen_revision_ids, spec_wiki_runtime_root_segments, spec_wiki_runtime_tree_coverage [EXTRACTED 1.00]
- **Call-local L1 references through validation and bounded repair** — spec_wiki_runtime_batch_references, spec_wiki_runtime_reference_isolation, spec_wiki_runtime_reference_restoration, spec_wiki_runtime_reference_repair [EXTRACTED 1.00]
- **Separate draft seating, debate submission and paid reviewer admission** — spec_debate_arena_seat_everyone, spec_debate_arena_partial_seating, spec_debate_arena_in_scene_gavel, spec_debate_arena_start_review, dist_arena_startreview, spec_debate_arena_awaiting_review, dist_arena_submithearing, spec_debate_arena_judge_progress [INFERRED 0.95]
- **Synchronized hearing record and courtroom selection** — spec_debate_arena_stage_pulse, spec_debate_arena_actor_echoes, dist_arena_hearing_flow, dist_arena_edition_pulse, dist_arena_scene_mount_highlight [INFERRED 0.95]
- **Fixtures, live models and actual browser observations have distinct acceptance boundaries** — spec_references_news_3d_recovery_gpu_evidence_boundary, spec_references_project_workflow_validation_20261207_citation_acceptance, spec_references_temporal_wiki_validation_design_validation [INFERRED 0.85]
- **Pinned evidence preserves reproducible research across reading and transfer** — spec_data_merge_per_database_atomicity, spec_document_import_original_provenance, spec_research_layers_pinned_inputs, spec_chat_research_bdd_research_chat [INFERRED 0.85]

## Communities (218 total, 49 thin omitted)

### Community 26 - "arena_user_journeys.cjs"
Cohesion: 0.12
Nodes (16): JourneyRecorder, court(), navigation(), open(), shown(), step(), delay(), escape() (+8 more)

### Community 0 - "now"
Cohesion: 0.14
Nodes (15): Research, UpgradeTests, pin_news(), edit(), seed(), candidates(), complete(), enqueue() (+7 more)

### Community 101 - "document_pdf.py"
Cohesion: 0.15
Nodes (9): PDFTests, bookmarks(), extract_pdf(), identity(), merge_passages(), normalized(), semantic_groups(), visual_headings() (+1 more)

### Community 104 - "GraphFreshnessTests"
Cohesion: 0.23
Nodes (3): GraphFreshnessTests, changed_sources(), display_hashes()

### Community 110 - "main"
Cohesion: 0.17
Nodes (9): Page, main(), check(), click(), do_GET(), do_POST(), fill(), observe() (+1 more)

### Community 12 - "encode"
Cohesion: 0.10
Nodes (10): WikiStore, EvidenceChainTests, PortableData, prune(), history_store(), record_membership(), encode(), content() (+2 more)

### Community 124 - "test_stream.cjs"
Cohesion: 0.07
Nodes (11): Element, get(), article, context, data, document, elements, graph (+3 more)

### Community 127 - "collections"
Cohesion: 0.18
Nodes (3): TraceTests, summarize(), runner()

### Community 13 - "classifier.py"
Cohesion: 0.14
Nodes (21): InvalidBatch, OversizeOpinion, process(), save(), _save_progress(), _unresolved(), validate(), _validate_batch() (+13 more)

### Community 14 - "model.py"
Cohesion: 0.07
Nodes (33): FeatureCacheTests, RelationCacheTests, RuleAPITests, RuleTests, ModelTests, dispatch(), annotate(), _classification() (+25 more)

### Community 143 - "argparse"
Cohesion: 0.07
Nodes (17): WikiDataAuditTests, _copy_rows(), mark_stock(), migrate_graph(), assign(), ticker_name(), quality_terms(), migrate_legacy() (+9 more)

### Community 146 - "DocumentImportTests"
Cohesion: 0.27
Nodes (4): DocumentImportTests, run(), validate(), upload()

### Community 147 - "WikiService"
Cohesion: 0.08
Nodes (6): WikiService, WikiNewsCatalogTests, check_target_count(), signature(), runner(), runner()

### Community 15 - "maintain"
Cohesion: 0.20
Nodes (9): SpecGraphTests, maintain(), atomic_write(), checkpoint(), digest(), export_views(), read_json(), render_spec() (+1 more)

### Community 156 - "graph_cache.py"
Cohesion: 0.08
Nodes (14): Handler, CosmosAcceptance, ArenaModelAcceptance, ArenaStreamTests, build_cached(), _connect(), _encode(), _identity() (+6 more)

### Community 16 - "Store"
Cohesion: 0.05
Nodes (23): Store, ChannelTests, OfflineSearchTests, ProgressiveSearchTests, RegionTests, InputTests, SnapshotCatalogTests, SourceTags (+15 more)

### Community 164 - "specification"
Cohesion: 0.06
Nodes (23): ChatBoundaryTests, Fake, TailscaleChatTests, CredentialsTests, capabilities(), handle(), loopback_origins(), forget_key() (+15 more)

### Community 17 - ".process"
Cohesion: 0.12
Nodes (13): WikiBridgeError, ParallelTests, runner(), runner(), bridge(), runner(), resume(), runner() (+5 more)

### Community 18 - "DockerLaunchTests"
Cohesion: 0.13
Nodes (3): DockerLaunchTests, configure_tailscale(), merge_help()

### Community 194 - "RevisionRecoveryTests"
Cohesion: 0.22
Nodes (4): RevisionRecoveryTests, observed(), runner(), concurrent()

### Community 2 - "storage_paths.py"
Cohesion: 0.11
Nodes (12): StorageTests, ancestor(), choose_path(), copy_verified(), copy_file(), disk_candidates(), walk(), load() (+4 more)

### Community 23 - "json"
Cohesion: 0.06
Nodes (54): Browser, main(), do_GET(), runner(), main(), main(), main(), do_POST() (+46 more)

### Community 25 - ".save"
Cohesion: 0.13
Nodes (9): Batch, AgentWorkflowTests, CacheTests, contiguous(), dates(), publish(), acquire(), run() (+1 more)

### Community 27 - "launch.py"
Cohesion: 0.14
Nodes (14): LauncherTests, available(), candidates(), choose(), choose_port(), main(), make_server(), port_number() (+6 more)

### Community 29 - "Research"
Cohesion: 0.16
Nodes (4): ResearchTests, research_facets(), runner(), runner()

### Community 3 - "os"
Cohesion: 0.08
Nodes (28): Handler, ChatLauncherTests, manage(), prerequisites(), call(), js(), wait(), call() (+20 more)

### Community 30 - "build_arena_cosmos.py"
Cohesion: 0.07
Nodes (31): APIContractTests, PriceLensTests, explore(), filter_graph(), graph_input(), rank_roots(), settings(), timeline() (+23 more)

### Community 31 - "store.py"
Cohesion: 0.09
Nodes (18): RevisionConflict, inactive_nodes(), instant(), load(), known(), membership(), consolidate(), keywords() (+10 more)

### Community 33 - "digest"
Cohesion: 0.13
Nodes (19): SemanticProjects, build(), evidence(), extract(), store_for(), atomic(), batches(), graph_store() (+11 more)

### Community 34 - "evidence.py"
Cohesion: 0.08
Nodes (18): SafeRedirect, SourceError, GraphReturnTests, select(), instant(), load(), measurements(), fetch() (+10 more)

### Community 35 - "WikiTests"
Cohesion: 0.11
Nodes (10): WikiTests, run(), all_types(), late(), run(), run(), run(), bad() (+2 more)

### Community 37 - "acquire"
Cohesion: 0.12
Nodes (6): Budget, ProviderTests, YearBoundaryTests, acquire(), payload(), get()

### Community 42 - "instrument"
Cohesion: 0.14
Nodes (18): ArenaGatewayTests, evidence_packet(), archived_sources(), include_news(), include_wiki(), source(), library(), news_book() (+10 more)

### Community 43 - "GraphRepository"
Cohesion: 0.06
Nodes (23): GraphRepository, GraphStorageTests, MergeComparisonTests, main(), do_POST(), main(), js(), wait() (+15 more)

### Community 51 - ".plan"
Cohesion: 0.12
Nodes (10): FairnessTests, ForestTests, workload(), tree_coverage(), runner(), runner(), runner(), checked() (+2 more)

### Community 52 - "sqlite3"
Cohesion: 0.05
Nodes (39): UnixConnection, handle(), handle(), snapshot(), local_peer(), handle(), service(), bridge() (+31 more)

### Community 53 - ".get"
Cohesion: 0.13
Nodes (8): SemanticProjects, differences(), wiki_run(), cancel(), related(), related(), transient(), restart()

### Community 54 - "test_graph_failure.cjs"
Cohesion: 0.06
Nodes (12): Element, get(), stays3D(), context, elements, logs, WebGL diagnostics and retry, references/bugfix-20261029-webgl-fallback.md (+4 more)

### Community 55 - "ProjectWorkflow"
Cohesion: 0.11
Nodes (3): ProjectWorkflow, semantic(), delayed()

### Community 66 - "HTTPTests"
Cohesion: 0.06
Nodes (23): PairCache, PairCacheTests, HTTPTests, ViewRelationsTests, _build_relations(), evaluate(), take(), title_tokens() (+15 more)

### Community 68 - "DocumentJobs"
Cohesion: 0.25
Nodes (6): DocumentJobs, DocumentJobTests, manifests(), bridge(), interrupted(), cancel_during_call()

### Community 69 - "view_sync.py"
Cohesion: 0.11
Nodes (12): GraphViews, ViewSyncTests, compact_jobs(), disk_stamp(), graph_delta(), graph_epoch(), manifest(), migrate_view_revision() (+4 more)

### Community 70 - "server.mjs"
Cohesion: 0.26
Nodes (9): HttpError, createChatServer(), explainError(), main(), openBrowser(), readJson(), sendJson(), toolStatus() (+1 more)

### Community 76 - "docker_launch.py"
Cohesion: 0.22
Nodes (14): HealthcheckTests, check_host_ready(), containers(), enable_tailscale(), host_checks(), json_run(), main(), marker_path() (+6 more)

### Community 78 - "DocumentScenarios"
Cohesion: 0.13
Nodes (10): DocumentScenarios, L1Scenario, MemoryScenarios, revise(), thesis(), corroborate(), revise(), repeat() (+2 more)

### Community 8 - "pathlib"
Cohesion: 0.05
Nodes (20): CompoundScenarios, ResearchTraceTests, in_range(), rss_window(), edition(), validate_region(), query_key(), search_source() (+12 more)

### Community 80 - "WorkbenchTests"
Cohesion: 0.21
Nodes (5): WorkbenchTests, run(), run(), run(), run()

### Community 85 - "ClassificationBatchTests"
Cohesion: 0.18
Nodes (8): ClassificationBatchTests, classification_batch(), pack(), runner(), runner(), runner(), succeed(), runner()

### Community 86 - ".process"
Cohesion: 0.30
Nodes (3): ProjectBDD, cancel_late(), separate()

### Community 87 - "research.py"
Cohesion: 0.09
Nodes (18): ClassifierTests, TaxonomyViewTests, assignments(), enqueue(), enrich(), groups(), additional_sources(), allowed() (+10 more)

### Community 92 - "forest.py"
Cohesion: 0.22
Nodes (10): RootBudgetTests, adjacency_index(), trace(), without_tags(), bounded_groups(), groups(), in_range(), prepare() (+2 more)

### Community 93 - "test_presentation.cjs"
Cohesion: 0.09
Nodes (15): Color, camera, controls, ctl, data, g, graph, handlers (+7 more)

### Community 94 - "ProjectResearch"
Cohesion: 0.15
Nodes (4): ProjectCompiler, ProjectResearch, read(), run()

### Community 95 - "row"
Cohesion: 0.12
Nodes (6): MergeDataTests, PortableProjects, WikiHTTPTests, RetentionTests, run(), row()

### Community 99 - "test_time_lens.cjs"
Cohesion: 0.07
Nodes (26): Element, attach(), refresh(), render(), curve(), depthScale(), init(), begin() (+18 more)

### Community 100 - "arena-shell.js"
Cohesion: 0.23
Nodes (10): pane(), activate(), checkRevision(), fit(), leave(), markMode(), route(), updateLabel() (+2 more)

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

### Community 108 - "spec_graph.py"
Cohesion: 0.27
Nodes (5): category(), maintenance_lock(), projection(), safe_source(), Spec Graph HTML evidence-reading template

### Community 109 - "test_source_panel.cjs"
Cohesion: 0.18
Nodes (6): build(), before, {ui,$,drag}, expanded, f, memory

### Community 111 - "test_dates.cjs"
Cohesion: 0.26
Nodes (9): init(), bounds(), paint(), refresh(), setMode(), quickRange(), elements, now (+1 more)

### Community 114 - "highlight"
Cohesion: 0.43
Nodes (7): layout(), render(), highlight(), highlight(), selectionCount(), selectionSummary(), selectionTrace()

### Community 115 - "Worker, stream and renderer dynamic boundaries"
Cohesion: 0.09
Nodes (8): create(), acquire(), trim(), clock(), quality(), forms, out, root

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

### Community 120 - "refreshFocus"
Cohesion: 0.21
Nodes (13): acquireRoot(), clearGraphSelection(), refreshCategory(), refreshFocus(), resetKeyword(), setHighlightMode(), showTrace(), showWikiRoot() (+5 more)

### Community 121 - "create"
Cohesion: 0.33
Nodes (8): applyDelta(), create(), catalog(), graph(), snapshot(), remember(), share(), state()

### Community 122 - "main"
Cohesion: 0.29
Nodes (5): main(), do_GET(), evidence(), publish(), runner()

### Community 123 - "test_sticky.cjs"
Cohesion: 0.17
Nodes (9): controls, ctl, emitted, focus, graph, handlers, idle, node (+1 more)

### Community 125 - "arena-motion.js"
Cohesion: 0.24
Nodes (6): heightAt(), initialLayout(), layout(), layoutSteps(), route(), safePlacement()

### Community 126 - "document_records.py"
Cohesion: 0.32
Nodes (8): node_id(), read_records(), slug(), string(), validate(), check_files(), check_hierarchy(), main()

### Community 132 - "document-shell.js"
Cohesion: 0.67
Nodes (6): hide(), mark(), mount(), selector(), show(), sync()

### Community 133 - "test_search_draft.cjs"
Cohesion: 0.33
Nodes (4): draft, memory, {$,range}, reloaded

### Community 134 - "view.js"
Cohesion: 0.12
Nodes (33): mount(), action(), board(), changed(), home(), key(), mount(), aim() (+25 more)

### Community 135 - "create"
Cohesion: 0.29
Nodes (6): create(), clear(), interval(), run(), schedule(), Live Wiki catalog refresh after CLI merge

### Community 136 - "initHeaderResize"
Cohesion: 0.16
Nodes (13): bindWindowDrag(), end(), travel(), frameBrand(), initHeaderResize(), finish(), fitRows(), refresh() (+5 more)

### Community 138 - "project_files.py"
Cohesion: 0.43
Nodes (3): copy_content(), relative(), scan()

### Community 142 - "arena.js"
Cohesion: 0.15
Nodes (42): able(), activity(), adapterMenu(), admit(), api(), card(), checkAdapters(), citations() (+34 more)

### Community 148 - "i18n.js"
Cohesion: 0.36
Nodes (6): refresh(), setLanguage(), start(), t(), termLabel(), translateNode()

### Community 150 - "browser_live_interactions.py"
Cohesion: 0.56
Nodes (7): call(), check(), choose(), click(), js(), measure(), wait()

### Community 151 - "root"
Cohesion: 0.50
Nodes (4): root(), git_context(), git(), browser()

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

### Community 163 - "News reading and evidence 新聞閱讀與查證"
Cohesion: 0.17
Nodes (11): setSnapshotTarget(), distinctSummary(), 新聞閱讀與查證, 正式資料的跨分庫讀取, 重現和計時, Historical price and time node-size lens, Result to article 新聞詳情與原文, Headline-only stories 媒體與收錄管道 (+3 more)

### Community 166 - "main"
Cohesion: 0.24
Nodes (7): main(), choose_workers(), click(), do_GET(), evidence(), publish(), runner()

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
Cohesion: 0.10
Nodes (27): evidence(), explain(), init(), apply(), busy(), cancel(), paint(), read() (+19 more)

### Community 190 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 191 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 209 - "main"
Cohesion: 0.60
Nodes (4): main(), do_GET(), do_POST(), test_origin()

### Community 22 - "ref_node_assert"
Cohesion: 0.13
Nodes (17): cameraKey(), clickBoard(), clickBook(), toggleMotion(), actorPoint(), admit(), dropAt(), pickup() (+9 more)

### Community 222 - "Evidence-sealed Information Debate Arena"
Cohesion: 0.15
Nodes (31): render(), Support and opposition side placards, Arena speechLayer actor overlay, awaiting_review · 評審尚未開始, Arena court, speech and evidence BDD, Arena hearing API and persistence, BDD_SCENARIO=hearing · 恢復庭次與連按評審驗收, Debate and review language 開庭與評審語言 (+23 more)

### Community 24 - "research-view.js"
Cohesion: 0.10
Nodes (41): announce(), apply(), bind(), bounds(), finish(), fit(), move(), onFinish() (+33 more)

### Community 28 - "app.js"
Cohesion: 0.05
Nodes (46): deleteChannel(), loadChannels(), reclassifyCurrent(), renderChannelFilter(), renderChannelManager(), resetChannelForm(), syncTickerQuery(), tickerSymbol() (+38 more)

### Community 38 - "arena.mjs"
Cohesion: 0.14
Nodes (38): asksForLookup(), bad(), ballot(), createArena(), accessed(), cancel(), close(), event() (+30 more)

### Community 39 - "wiki-view.js"
Cohesion: 0.05
Nodes (108): act(), activity(), alignedInstrument(), api(), applyState(), browse(), buttonAction(), categoryDetail() (+100 more)

### Community 4 - "main"
Cohesion: 0.29
Nodes (4): main(), do_GET(), do_POST(), select_files()

### Community 41 - "document-preview.js"
Cohesion: 0.15
Nodes (32): activeDocument(), addExtracted(), changed(), extract(), follow(), jobRequest(), loadModels(), members() (+24 more)

### Community 45 - "wiki.mjs"
Cohesion: 0.08
Nodes (18): object(), indexWikiReferences(), contextId(), register(), rewriteProposal(), schemaFor(), citation, citations (+10 more)

### Community 5 - "project_graph.py"
Cohesion: 0.23
Nodes (5): ensure_interpreter(), main(), scan(), status(), Shared source and spec graph maintenance contract

### Community 50 - "re"
Cohesion: 0.12
Nodes (14): candidates(), terms(), fingerprint(), key(), merge(), overlay(), parse(), validate() (+6 more)

### Community 56 - "price-chart.test.cjs"
Cohesion: 0.15
Nodes (14): colors(), init(), align(), paint(), model(), zoom(), bars, full (+6 more)

### Community 57 - "speech"
Cohesion: 0.67
Nodes (6): closeCloud(), cloudText(), expand(), makeCloud(), leave(), speech()

### Community 58 - "Arena hearing workbench"
Cohesion: 0.18
Nodes (16): draw(), line(), markButtons(), poll(), remove(), set(), boardCue · 場內操作箭頭, Arena gavel button and readiness (+8 more)

### Community 59 - "work"
Cohesion: 0.83
Nodes (3): emit(), work(), progress()

### Community 6 - "service.mjs"
Cohesion: 0.06
Nodes (30): createDocumentSegmenter(), createHistory(), fail(), modelCatalog(), readModels(), hostFolders(), createModelGate(), createProjectSemantic() (+22 more)

### Community 60 - "merge_data.py"
Cohesion: 0.19
Nodes (23): folder_name(), view_revision_triggers(), archive(), auto_row(), aux(), busy(), destination_entries(), ensure_schema() (+15 more)

### Community 63 - "docking.js"
Cohesion: 0.09
Nodes (42): branch(), changed(), clear(), finish(), floatFromSlot(), hit(), init(), restore() (+34 more)

### Community 64 - "merge_projects.py"
Cohesion: 0.18
Nodes (17): check_dependencies(), attachments(), merge_documents(), publish_file(), safe_path(), validate_schema(), check(), discover() (+9 more)

### Community 65 - "arena_assets.cjs"
Cohesion: 0.11
Nodes (16): file(), fixture(), select(), start(), tick(), until(), avatars, cwd (+8 more)

### Community 67 - "mount"
Cohesion: 0.05
Nodes (56): play(), render(), stop(), tick(), update(), wake(), actor(), characters() (+48 more)

### Community 7 - "ref_node_fs"
Cohesion: 0.04
Nodes (28): fixture(), advance(), flush(), court(), tick(), load(), tick(), fixture() (+20 more)

### Community 71 - "showArticle"
Cohesion: 0.19
Nodes (21): act(), articleScope(), evidenceText(), graphSymbol(), publication(), publisher(), readingNav(), rememberArticle() (+13 more)

### Community 72 - "verify.mjs"
Cohesion: 0.10
Nodes (21): atlasFrame(), directionIndex(), positiveInteger(), sampleFrame(), stepHeading(), wrap(), clipToCss(), latestRequestGate() (+13 more)

### Community 73 - "Arena Ledger final report 議庭公報"
Cohesion: 0.11
Nodes (28): chart(), compose(), editorial(), filter(), illustration(), open(), publishable(), pulse() (+20 more)

### Community 74 - "arena-updates.js"
Cohesion: 0.47
Nodes (5): apply(), reconcile(), watch(), close(), fail()

### Community 75 - "arena.test.mjs"
Cohesion: 0.09
Nodes (22): accountEnv(), claudeAccess(), cliReply(), createArenaAdapters(), catalog(), turn(), executable(), googleAccess() (+14 more)

### Community 77 - "chat-research-bdd-bridge.mjs"
Cohesion: 0.12
Nodes (15): dependencies, @modelcontextprotocol/sdk@^1.27.1, @openai/codex@0.166.0, @openai/codex-sdk@0.166.0, engines, node, name, private (+7 more)

### Community 79 - "init"
Cohesion: 0.16
Nodes (20): blend(), init(), bind(), changed(), describe(), fingerprint(), load(), observation() (+12 more)

### Community 81 - "explorer-ui.js"
Cohesion: 0.14
Nodes (11): arrowStep(), fitPoint(), icon(), jsonTree(), field(), labelIcon(), pagedRows(), show() (+3 more)

### Community 82 - "test_glow_sync.cjs"
Cohesion: 0.11
Nodes (14): appearance(), attach(), draw(), renderWithGlow(), level(), settings(), first, settings (+6 more)

### Community 83 - "initializeGraph"
Cohesion: 0.13
Nodes (29): applyMode(), disposeGraph(), edgeKey(), fitNews(), highlightTarget(), initializeGraph(), isSeparate(), newsVisible() (+21 more)

### Community 84 - "timeline.js"
Cohesion: 0.32
Nodes (10): day(), density(), filter(), profileGain(), range(), relationPriority(), renderDensity(), timeEvaluator() (+2 more)

### Community 88 - "mount"
Cohesion: 0.19
Nodes (17): graph(), add(), addSource(), layout(), mount(), drawChat(), drawGalaxy(), flash() (+9 more)

### Community 89 - "mount"
Cohesion: 0.23
Nodes (18): mount(), connect(), message(), payload(), refreshHistory(), refreshLanguage(), refreshModels(), renderContext() (+10 more)

### Community 9 - "projects.js"
Cohesion: 0.07
Nodes (71): action(), api(), attach(), refresh(), baseEdgeColor(), bindPicker(), browseFolder(), changeViewPreferences() (+63 more)

### Community 90 - "graph-view.js"
Cohesion: 0.16
Nodes (17): createTraceCache(), filterEdges(), groups(), headlineTerms(), mergeTags(), rankRoots(), relatedNews(), renderLimit() (+9 more)

### Community 91 - "rebuild"
Cohesion: 0.18
Nodes (25): acceptSearchGraph(), clearFocus(), date(), el(), handleEvent(), loadSnapshots(), paintProgress(), rankKeyword() (+17 more)

### Community 96 - "ref_node_path"
Cohesion: 0.15
Nodes (6): createWikiTrace(), preview, root, preview, root, input

### Community 97 - "test_graph_view.cjs"
Cohesion: 0.13
Nodes (14): article(), dated(), annual, before, both, hidden, payload, restored (+6 more)

### Community 98 - "test_time_focus.cjs"
Cohesion: 0.12
Nodes (13): bounds, container, defs, doc, filtered, focus, forest, opts (+5 more)

### Community 129 - "Full-scope relations and usable time-aware evidence contract"
Cohesion: 0.07
Nodes (19): BDD acceptance, Evidence and temporal projection, Full-scope relations and usable, time-aware evidence, Interaction contract, Useful debate material, Validation evidence, Rule-based Channel editor, article detail and JSON Schema inspector, Movable resizable source tools and time/price curve editor (+11 more)

### Community 140 - "2026-12-11 — Wiki 與四個主頁的非同步語系"
Cohesion: 0.40
Nodes (4): 2026-12-11 — Wiki 與四個主頁的非同步語系, BDD 與驗證, 現行契約與修正, 症狀與原因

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
Cohesion: 0.09
Nodes (28): LANG, LC_ALL, run.sh script, usage(), start-tailscale.sh script, Offline search, News graph cache and timeouts, Chat bridge startup (+20 more)

### Community 40 - "atlas"
Cohesion: 0.06
Nodes (34): build, cap_drop, environment, image, logging, ports, read_only, restart (+26 more)

### Community 46 - "guide/README.md"
Cohesion: 0.07
Nodes (8): dataflow-en.html, dataflow.html, index.html, /guide/, docs/, docs/guide/media/, source/dataflow.json, media/dataflow.svg

### Community 61 - "Cross-machine database union and conflict preservation"
Cohesion: 0.08
Nodes (26): merge_data.sh script, Add USB data after startup, Project multilevel exploration and Agent scope, Project shared worker pool, Document multilevel exploration and Agent context, Project-only L1 classification, Project L2 pinned news references, Project workbench and project dropdown (+18 more)

### Community 10 - "Regression tests and acceptance records"
Cohesion: 0.04
Nodes (44): Progressive Project publication API, Owner-scoped persistent Chat conversation history, Glass galaxy and direct character manipulation, Architecture illustration provenance, Bilingual README architecture figures, User-confirmed development preferences, HTTP API ownership and operation contracts, Application architecture and module ownership (+36 more)

### Community 103 - "Async language lifecycle"
Cohesion: 0.24
Nodes (3): AtlasI18n, Async language lifecycle, lesson-20261106-language-runtime.md

### Community 11 - "spec/PROJECT_MAP.md"
Cohesion: 0.03
Nodes (54): ../graphify-out/spec-graph.html, arena.css, dist/arena.html, dist/index.html, docs/.nojekyll, graphify-out/graph.html, .atlas-storage.json, graph.json (+46 more)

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
Cohesion: 0.09
Nodes (12): dist/webui_2.png, dist/webui_1.png, dist/webui_1.png, LLM Wiki and 3D news screenshot strip, Host folder picker setup, docs/API.md, skills/stocknexus-document-import/, spec/DATA_MERGE.md (+4 more)

### Community 36 - "README.zh-TW.md"
Cohesion: 0.08
Nodes (11): dist/webui_2.png, First stock search, First Docker installation, One-time upload from another device, docs/API.md, skills/stocknexus-document-import/, spec/DATA_MERGE.md, spec/DOCUMENT_IMPORT.md (+3 more)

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
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1228 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **49 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Evidence-sealed Information Debate Arena` connect `Evidence-sealed Information Debate Arena` to `arena-shell.js`, `arena.mjs`, `verify.mjs`, `Arena Ledger final report 議庭公報`, `Regression tests and acceptance records`, `arena.js`, `Worker, stream and renderer dynamic boundaries`, `sqlite3`, `ref_node_assert`, `mount`, `research-view.js`, `Arena hearing workbench`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Are the 27 inferred relationships involving `WikiService` (e.g. with `UnixConnection` and `Research`) actually correct?**
  _`WikiService` has 27 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PYTHONPATH`, `LANG`, `LC_ALL` to the rest of the system?**
  _135 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `arena_user_journeys.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.12433862433862433 - nodes in this community are weakly interconnected._
- **Why does `Graph and Arena ownership lookup` connect `Regression tests and acceptance records` to `view_sync.py`, `project_graph.py`, `wiki-view.js`, `pathlib`, `document-preview.js`, `verify.mjs`, `Worker, stream and renderer dynamic boundaries`, `Evidence-sealed Information Debate Arena`, `store.py`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Should `now` be split into smaller, more focused modules?**
  _Cohesion score 0.14393939393939395 - nodes in this community are weakly interconnected._
- **Why does `Arena court, speech and evidence BDD` connect `Evidence-sealed Information Debate Arena` to `ref_node_fs`, `pathlib`, `Arena Ledger final report 議庭公報`, `arena.test.mjs`, `ref_node_assert`, `research-view.js`, `arena_user_journeys.cjs`, `mount`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._