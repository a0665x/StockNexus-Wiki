# Graph Report - StockNexus-Wiki  (2026-12-19)

## Corpus Check
- Large corpus: 514 files · ~263,998 words. Semantic extraction will be expensive (many Claude tokens). Consider running on a subfolder.

## Summary
- 4856 nodes · 14565 edges · 223 communities (171 shown, 52 thin omitted)
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 1623 edges (avg confidence: 0.87)
- Host-agent token counts unavailable.

## Graph Freshness
- Built from commit: `8bd6f08a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `python scripts/project_graph.py update` after code changes (no API cost).

## Community Hubs (Navigation)
- arena_user_journeys.cjs
- Browser
- Projects
- PDFTests
- Page
- Element
- encode
- test_stream.cjs
- ProjectWorkQueue
- parallel.py
- Element
- model.py
- argparse
- DocumentImportTests
- WikiService
- project_graph.py
- Canonical chat presentation language
- OperationGuideTests
- graph_payload
- hashlib
- test_workspace.py
- handle
- .process
- Vector
- docker_launch.py
- WikiResponsivenessTests
- create_server
- RevisionRecoveryTests
- classifier.py
- ContextTests
- TerminalTests
- main
- .save
- deduplicate
- Research
- os
- digest
- proposal
- acquire
- instrument
- GraphRepository
- resolve
- SnapshotTests
- news_atlas/__init__.py
- .plan
- APIContractTests
- test_graph_failure.cjs
- ProjectWorkflow
- settings
- merge_data.py
- graph_cache.py
- definitions
- HTTPTests
- DocumentJobs
- view_sync.py
- server.mjs
- DocumentScenarios
- pathlib
- WorkbenchTests
- ClassificationBatchTests
- now
- test_presentation.cjs
- row
- main
- interaction.js
- test_exploration.cjs
- test_graph_performance.cjs
- test_interaction.cjs
- test_source_panel.cjs
- test_dates.cjs
- time-lens.js
- highlight
- arena_performance.test.cjs
- browser_project_live.cjs
- renderTimeline
- initFloatingPanel
- guide.js
- renderNetwork
- create
- test_sticky.cjs
- arena-motion.js
- document_records.py
- wiki_trace_report.py
- attach
- document-shell.js
- test_search_draft.cjs
- view.js
- create
- initHeaderResize
- attach
- call
- arena.js
- main
- main
- i18n.js
- browser_live_interactions.py
- test_timeline.cjs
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
- ref_node_assert
- browser_wiki_timeline.py
- main
- research-view.js
- app.js
- build_arena_cosmos.py
- opinions.py
- workbench.py
- arena.mjs
- wiki-view.js
- browser_projects.py
- document-preview.js
- json
- price-chart.test.cjs
- Arena speech clouds 角色對話雲
- Arena hearing workbench
- service.mjs
- docking.js
- arena_assets.cjs
- mount
- ref_node_assert
- showArticle
- verify.mjs
- arena-edition.js
- Worker, stream and renderer dynamic boundaries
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
- forest.py
- mount
- arena_ui.cjs
- test_graph_view.cjs
- test_time_focus.cjs
- test_time_lens.cjs
- Full-scope relations and usable time-aware evidence contract
- run.sh
- 2026-12-11 — Wiki 與四個主頁的非同步語系
- test_render_budget.cjs
- Source grouping preserves node identities
- interface
- run_l1_bdd.sh
- Runtime startup, deployment and storage operations
- atlas
- guide/README.md
- Cross-machine database union and conflict preservation
- Regression tests and acceptance records
- Async language lifecycle
- Host folder picker setup
- spec/PROJECT_MAP.md
- First Docker installation
- Main docs Pages publication
- skills/stocknexus-document-import/SKILL.md
- Temporal research implementation roadmap and evidence gates
- Historical L2 implementation proposal
- Docker PDF extraction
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
- Evidence-sealed Information Debate Arena
- Project document graph, L1 and L2 boundaries
- Arena character MIT license notices
- LXGW WenKai SIL Open Font License 1.1
- English README redirect
- README.md
- README.zh-TW.md
- docs/guide/README.en.md
- Current state chronology
- spec/references/operation-guide.md
- Graph and Arena ownership lookup
- Project workbench and project dropdown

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
- `reconcile()` --implements--> `Read-only hearing event stream`  [INFERRED]
  dist/arena-updates.js → spec/DEBATE_ARENA.md
- `route()` --implements--> `Hearing URL across News, Wiki and Arena · 同股票切頁`  [INFERRED]
  dist/arena-shell.js → spec/DEBATE_ARENA.md
- `route()` --implements--> `Always-present draggable 3D wooden printing press 常駐木製印刷機`  [INFERRED]
  dist/arena-motion.js → spec/DEBATE_ARENA.md
- `P0　報酬歸屬與驗算` --references--> `measurements()`  [INFERRED]
  spec/references/news-reading-20261219.md → news_atlas/price_lens.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Persisted hearing event delivery to browser** — chat_arena, chat_arena_stream, news_atlas_arena, dist_arena_updates [EXTRACTED 1.00]
- **Publication, reading and offline saving of one hearing report** — spec_debate_arena_publication_gate, spec_debate_arena_printed_prompt, spec_debate_arena_final_report, spec_debate_arena_offline_html [EXTRACTED 1.00]
- **Full-universe computation, early usable results and scoped completion** — spec_references_global_relations_evidence_20261210_collection_scope, spec_references_global_relations_evidence_20261210_progressive_relation_jobs, spec_references_global_relations_evidence_20261210_complete_collection_snapshot [EXTRACTED 1.00]
- **Traceable temporal evidence for L2 and Arena** — spec_references_global_relations_evidence_20261210_evidence_chain, spec_references_global_relations_evidence_20261210_temporal_status, spec_references_global_relations_evidence_20261210_historical_project_membership, spec_references_global_relations_evidence_20261210_l2_evidence_selection, spec_references_global_relations_evidence_20261210_useful_debate_material [EXTRACTED 1.00]
- **Separate draft seating, debate submission and paid reviewer admission** — spec_debate_arena_seat_everyone, spec_debate_arena_partial_seating, spec_debate_arena_in_scene_gavel, spec_debate_arena_start_review, dist_arena_startreview, spec_debate_arena_awaiting_review, dist_arena_submithearing, spec_debate_arena_judge_progress [INFERRED 0.95]
- **Synchronized hearing record and courtroom selection** — spec_debate_arena_stage_pulse, spec_debate_arena_actor_echoes, dist_arena_hearing_flow, dist_arena_edition_pulse, dist_arena_scene_mount_highlight [INFERRED 0.95]
- **Fixtures, live models and actual browser observations have distinct acceptance boundaries** — spec_references_news_3d_recovery_gpu_evidence_boundary, spec_references_project_workflow_validation_20261207_citation_acceptance, spec_references_temporal_wiki_validation_design_validation [INFERRED 0.85]
- **Pinned evidence preserves reproducible research across reading and transfer** — spec_data_merge_per_database_atomicity, spec_document_import_original_provenance, spec_research_layers_pinned_inputs, spec_chat_research_bdd_research_chat [INFERRED 0.85]

## Communities (223 total, 52 thin omitted)

### Community 26 - "arena_user_journeys.cjs"
Cohesion: 0.12
Nodes (16): JourneyRecorder, court(), navigation(), open(), shown(), step(), delay(), escape() (+8 more)

### Community 0 - "Browser"
Cohesion: 0.24
Nodes (16): Browser, main(), main(), main(), do_GET(), generate(), main(), main() (+8 more)

### Community 1 - "Projects"
Cohesion: 0.07
Nodes (14): ProjectCompiler, HostFolders, Projects, HostFolderBDD, SemanticProjects, ProjectHTTP, ProjectBDD, relative() (+6 more)

### Community 110 - "Page"
Cohesion: 0.22
Nodes (3): Page, ChatLauncherTests, prerequisites()

### Community 12 - "encode"
Cohesion: 0.08
Nodes (17): RevisionConflict, WikiStore, EvidenceChainTests, PortableData, prune(), history_store(), pin_news(), record_membership() (+9 more)

### Community 124 - "test_stream.cjs"
Cohesion: 0.08
Nodes (11): Element, get(), article, context, data, document, elements, graph (+3 more)

### Community 13 - "parallel.py"
Cohesion: 0.17
Nodes (16): RootBudgetTests, groups(), bounded_groups(), groups(), process(), lane(), running(), state() (+8 more)

### Community 14 - "model.py"
Cohesion: 0.04
Nodes (45): Budget, SafeRedirect, SourceError, FeatureCacheTests, GraphReturnTests, PriceLensTests, ProgressiveSearchTests, InputTests (+37 more)

### Community 143 - "argparse"
Cohesion: 0.11
Nodes (12): WikiDataAuditTests, main(), main(), audit(), citations(), fail(), read(), main() (+4 more)

### Community 146 - "DocumentImportTests"
Cohesion: 0.27
Nodes (4): DocumentImportTests, run(), validate(), upload()

### Community 147 - "WikiService"
Cohesion: 0.07
Nodes (12): WikiService, WikiNewsCatalogTests, signature(), selected_graph_rows(), main(), js(), wait(), main() (+4 more)

### Community 15 - "project_graph.py"
Cohesion: 0.07
Nodes (23): GraphFreshnessTests, SpecGraphTests, changed_sources(), display_hashes(), ensure_interpreter(), main(), maintain(), scan() (+15 more)

### Community 154 - "graph_payload"
Cohesion: 0.44
Nodes (3): SourceTags, graph_payload(), relations_for()

### Community 156 - "hashlib"
Cohesion: 0.06
Nodes (24): Handler, CosmosAcceptance, ArenaModelAcceptance, CredentialsTests, capabilities(), forget_key(), key_path(), load_key() (+16 more)

### Community 16 - "test_workspace.py"
Cohesion: 0.29
Nodes (7): WorkspaceTests, _ensure_state(), handle(), path(), read(), save(), Workspace autosave by section 工作區分區儲存

### Community 164 - "handle"
Cohesion: 0.23
Nodes (4): ChatBoundaryTests, Fake, TailscaleChatTests, handle()

### Community 17 - ".process"
Cohesion: 0.18
Nodes (5): WikiBridgeError, ParallelTests, bridge(), runner(), runner()

### Community 18 - "docker_launch.py"
Cohesion: 0.06
Nodes (24): DockerLaunchTests, HealthcheckTests, LauncherTests, check_host_ready(), configure_tailscale(), containers(), enable_tailscale(), host_checks() (+16 more)

### Community 194 - "RevisionRecoveryTests"
Cohesion: 0.22
Nodes (4): RevisionRecoveryTests, observed(), runner(), concurrent()

### Community 2 - "classifier.py"
Cohesion: 0.10
Nodes (17): InvalidBatch, OversizeOpinion, ClassifierTests, assignments(), classification_batch(), pack(), enqueue(), enrich() (+9 more)

### Community 209 - "main"
Cohesion: 0.09
Nodes (16): AgentWorkflowTests, main(), do_GET(), runner(), runner(), main(), do_GET(), do_POST() (+8 more)

### Community 25 - ".save"
Cohesion: 0.18
Nodes (4): Batch, CacheTests, contiguous(), acquire()

### Community 27 - "deduplicate"
Cohesion: 0.18
Nodes (7): RelationCacheTests, RuleAPITests, RuleTests, ModelTests, build_relations(), deduplicate(), rows()

### Community 29 - "Research"
Cohesion: 0.12
Nodes (6): Research, ResearchTests, candidates(), enabled(), handle_research(), runner()

### Community 3 - "os"
Cohesion: 0.04
Nodes (42): Handler, StorageTests, main(), manage(), main(), make_server(), read_key(), run_server() (+34 more)

### Community 33 - "digest"
Cohesion: 0.10
Nodes (22): SemanticProjects, build(), evidence(), extract(), store_for(), atomic(), copy_content(), differences() (+14 more)

### Community 35 - "proposal"
Cohesion: 0.05
Nodes (32): CompoundScenarios, TraceTests, WikiTests, validate_proposal(), runner(), joint(), wiki_run(), separate() (+24 more)

### Community 37 - "acquire"
Cohesion: 0.15
Nodes (5): ProviderTests, YearBoundaryTests, acquire(), payload(), get()

### Community 42 - "instrument"
Cohesion: 0.11
Nodes (22): UnixConnection, evidence_packet(), archived_sources(), include_news(), include_wiki(), source(), handle(), library() (+14 more)

### Community 43 - "GraphRepository"
Cohesion: 0.09
Nodes (10): GraphRepository, ArenaGatewayTests, GraphStorageTests, MergeComparisonTests, main(), confirm(), evidence(), publish() (+2 more)

### Community 44 - "resolve"
Cohesion: 0.31
Nodes (3): ResearchWorkspaces, resolve(), runner()

### Community 50 - "news_atlas/__init__.py"
Cohesion: 0.11
Nodes (11): ArenaStreamTests, local_peer(), loopback_origins(), arr(), obj(), ref(), specification(), convert() (+3 more)

### Community 51 - ".plan"
Cohesion: 0.13
Nodes (9): FairnessTests, ForestTests, workload(), tree_coverage(), main(), js(), wait(), runner() (+1 more)

### Community 53 - "APIContractTests"
Cohesion: 0.26
Nodes (3): APIContractTests, rank_roots(), walk()

### Community 54 - "test_graph_failure.cjs"
Cohesion: 0.09
Nodes (6): Element, get(), stays3D(), context, elements, logs

### Community 55 - "ProjectWorkflow"
Cohesion: 0.10
Nodes (3): ProjectWorkflow, semantic(), delayed()

### Community 59 - "settings"
Cohesion: 0.11
Nodes (13): PairCache, PairCacheTests, ViewRelationsTests, _build_relations(), evaluate(), take(), stream(), emit() (+5 more)

### Community 60 - "merge_data.py"
Cohesion: 0.12
Nodes (38): Graph, report(), view_revision_triggers(), archive(), auto_row(), aux(), busy(), check_dependencies() (+30 more)

### Community 62 - "graph_cache.py"
Cohesion: 0.12
Nodes (11): GraphCacheTests, build_cached(), _connect(), _encode(), _identity(), lookup_cached(), _read(), _write() (+3 more)

### Community 64 - "definitions"
Cohesion: 0.19
Nodes (3): ChannelTests, definitions(), row()

### Community 66 - "HTTPTests"
Cohesion: 0.11
Nodes (17): HTTPTests, main(), call(), check(), frame(), js(), mouse(), wait_for() (+9 more)

### Community 68 - "DocumentJobs"
Cohesion: 0.23
Nodes (6): DocumentJobs, DocumentJobTests, manifests(), bridge(), interrupted(), cancel_during_call()

### Community 69 - "view_sync.py"
Cohesion: 0.14
Nodes (9): GraphViews, ViewSyncTests, compact_jobs(), disk_stamp(), graph_delta(), graph_epoch(), manifest(), migrate_view_revision() (+1 more)

### Community 70 - "server.mjs"
Cohesion: 0.26
Nodes (9): HttpError, createChatServer(), explainError(), main(), openBrowser(), readJson(), sendJson(), toolStatus() (+1 more)

### Community 78 - "DocumentScenarios"
Cohesion: 0.13
Nodes (10): DocumentScenarios, L1Scenario, MemoryScenarios, revise(), thesis(), corroborate(), revise(), repeat() (+2 more)

### Community 8 - "pathlib"
Cohesion: 0.05
Nodes (14): Store, OfflineSearchTests, RegionTests, SnapshotCatalogTests, query_key(), search_source(), dates(), capture() (+6 more)

### Community 80 - "WorkbenchTests"
Cohesion: 0.23
Nodes (5): WorkbenchTests, run(), run(), run(), run()

### Community 85 - "ClassificationBatchTests"
Cohesion: 0.33
Nodes (6): ClassificationBatchTests, runner(), runner(), runner(), succeed(), runner()

### Community 87 - "now"
Cohesion: 0.09
Nodes (24): ProjectResearch, UpgradeTests, TaxonomyViewTests, read(), edit(), seed(), complete(), enqueue() (+16 more)

### Community 93 - "test_presentation.cjs"
Cohesion: 0.09
Nodes (15): Color, camera, controls, ctl, data, g, graph, handlers (+7 more)

### Community 95 - "row"
Cohesion: 0.12
Nodes (6): MergeDataTests, PortableProjects, WikiHTTPTests, RetentionTests, run(), row()

### Community 100 - "main"
Cohesion: 0.33
Nodes (8): main(), check(), click(), do_GET(), do_POST(), fill(), observe(), search()

### Community 102 - "interaction.js"
Cohesion: 0.22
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

### Community 109 - "test_source_panel.cjs"
Cohesion: 0.18
Nodes (6): build(), before, {ui,$,drag}, expanded, f, memory

### Community 111 - "test_dates.cjs"
Cohesion: 0.26
Nodes (9): init(), bounds(), paint(), refresh(), setMode(), quickRange(), elements, now (+1 more)

### Community 112 - "time-lens.js"
Cohesion: 0.25
Nodes (12): attach(), refresh(), render(), curve(), depthScale(), init(), begin(), change() (+4 more)

### Community 114 - "highlight"
Cohesion: 0.43
Nodes (7): layout(), render(), highlight(), highlight(), selectionCount(), selectionSummary(), selectionTrace()

### Community 115 - "arena_performance.test.cjs"
Cohesion: 0.12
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
Cohesion: 0.18
Nodes (18): acquireRoot(), clearFocus(), clearGraphSelection(), readingRenderBudget(), refreshCategory(), refreshFocus(), renderNetwork(), resetKeyword() (+10 more)

### Community 121 - "create"
Cohesion: 0.33
Nodes (8): applyDelta(), create(), catalog(), graph(), snapshot(), remember(), share(), state()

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
Cohesion: 0.10
Nodes (18): attach(), advance(), fallback(), force(), reset(), send(), start(), constrain() (+10 more)

### Community 132 - "document-shell.js"
Cohesion: 0.67
Nodes (6): hide(), mark(), mount(), selector(), show(), sync()

### Community 133 - "test_search_draft.cjs"
Cohesion: 0.33
Nodes (4): draft, memory, {$,range}, reloaded

### Community 134 - "view.js"
Cohesion: 0.23
Nodes (16): mount(), action(), board(), changed(), home(), key(), activeEdges(), button() (+8 more)

### Community 135 - "create"
Cohesion: 0.29
Nodes (6): create(), clear(), interval(), run(), schedule(), Live Wiki catalog refresh after CLI merge

### Community 136 - "initHeaderResize"
Cohesion: 0.16
Nodes (13): bindWindowDrag(), end(), travel(), frameBrand(), initHeaderResize(), finish(), fitRows(), refresh() (+5 more)

### Community 138 - "attach"
Cohesion: 0.40
Nodes (9): attach(), dispose(), fill(), finish(), prepare(), release(), restore(), createBatch() (+1 more)

### Community 141 - "call"
Cohesion: 0.90
Nodes (5): call(), choose_stock(), click(), js(), wait()

### Community 142 - "arena.js"
Cohesion: 0.14
Nodes (43): able(), activity(), adapterMenu(), admit(), api(), card(), checkAdapters(), citations() (+35 more)

### Community 145 - "main"
Cohesion: 0.40
Nodes (4): check_english(), main(), do_POST(), release_api()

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

### Community 163 - "News reading and evidence 新聞閱讀與查證"
Cohesion: 0.12
Nodes (18): fitNews(), newsVisible(), resumeNews(), selectionCaption(), setSnapshotTarget(), visible(), distinctSummary(), 工作區先於 Wiki 啟動 (+10 more)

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

### Community 22 - "ref_node_assert"
Cohesion: 0.12
Nodes (17): cameraKey(), clickBoard(), clickBook(), toggleMotion(), actorPoint(), admit(), dropAt(), pickup() (+9 more)

### Community 23 - "browser_wiki_timeline.py"
Cohesion: 0.21
Nodes (24): centered_glyph(), click(), docked_launchers(), drag(), key(), mouse(), news_windows(), point() (+16 more)

### Community 24 - "research-view.js"
Cohesion: 0.10
Nodes (41): announce(), apply(), bind(), bounds(), finish(), fit(), move(), onFinish() (+33 more)

### Community 28 - "app.js"
Cohesion: 0.05
Nodes (47): deleteChannel(), loadChannels(), reclassifyCurrent(), renderChannelFilter(), renderChannelManager(), resetChannelForm(), selectResearchStock(), syncTickerQuery() (+39 more)

### Community 30 - "build_arena_cosmos.py"
Cohesion: 0.15
Nodes (22): apply_map(), maps(), uv_project(), box(), curve(), cylinder(), ellipsoid(), finish() (+14 more)

### Community 31 - "opinions.py"
Cohesion: 0.18
Nodes (12): inactive_nodes(), instant(), load(), known(), membership(), consolidate(), keywords(), same_proposition() (+4 more)

### Community 34 - "workbench.py"
Cohesion: 0.19
Nodes (9): graph_options(), root_groups(), topic(), batches(), score(), enrich_graph(), dates(), visible() (+1 more)

### Community 38 - "arena.mjs"
Cohesion: 0.14
Nodes (38): asksForLookup(), bad(), ballot(), createArena(), accessed(), cancel(), close(), event() (+30 more)

### Community 39 - "wiki-view.js"
Cohesion: 0.05
Nodes (108): act(), activity(), alignedInstrument(), api(), applyState(), browse(), buttonAction(), categoryDetail() (+100 more)

### Community 4 - "browser_projects.py"
Cohesion: 0.13
Nodes (13): main(), do_GET(), do_POST(), select_files(), fill(), main(), open_project_wiki(), view() (+5 more)

### Community 41 - "document-preview.js"
Cohesion: 0.15
Nodes (32): activeDocument(), addExtracted(), changed(), extract(), follow(), jobRequest(), loadModels(), members() (+24 more)

### Community 52 - "json"
Cohesion: 0.05
Nodes (48): handle(), snapshot(), handle(), service(), merge_passages(), semantic_groups(), bridge(), handle() (+40 more)

### Community 56 - "price-chart.test.cjs"
Cohesion: 0.15
Nodes (14): colors(), init(), align(), paint(), model(), zoom(), bars, full (+6 more)

### Community 57 - "Arena speech clouds 角色對話雲"
Cohesion: 0.42
Nodes (10): closeCloud(), cloudText(), expand(), makeCloud(), leave(), render(), speech(), Arena speechLayer actor overlay (+2 more)

### Community 58 - "Arena hearing workbench"
Cohesion: 0.15
Nodes (17): draw(), line(), markButtons(), poll(), remove(), set(), boardCue · 場內操作箭頭, Arena gavel button and readiness (+9 more)

### Community 6 - "service.mjs"
Cohesion: 0.05
Nodes (46): createDocumentSegmenter(), createHistory(), fail(), modelCatalog(), readModels(), hostFolders(), createModelGate(), createProjectSemantic() (+38 more)

### Community 63 - "docking.js"
Cohesion: 0.19
Nodes (23): branch(), changed(), clear(), finish(), floatFromSlot(), hit(), init(), restore() (+15 more)

### Community 65 - "arena_assets.cjs"
Cohesion: 0.09
Nodes (17): file(), fixture(), select(), start(), tick(), until(), avatars, cwd (+9 more)

### Community 67 - "mount"
Cohesion: 0.05
Nodes (56): play(), render(), stop(), tick(), update(), wake(), actor(), characters() (+48 more)

### Community 7 - "ref_node_assert"
Cohesion: 0.04
Nodes (29): fixture(), advance(), flush(), fixture(), read(), tick(), until(), tick() (+21 more)

### Community 71 - "showArticle"
Cohesion: 0.19
Nodes (20): act(), articleScope(), evidenceText(), graphSymbol(), publication(), publisher(), readingNav(), rememberArticle() (+12 more)

### Community 72 - "verify.mjs"
Cohesion: 0.15
Nodes (13): atlasFrame(), directionIndex(), positiveInteger(), sampleFrame(), stepHeading(), wrap(), clipToCss(), latestRequestGate() (+5 more)

### Community 73 - "arena-edition.js"
Cohesion: 0.10
Nodes (30): chart(), compose(), editorial(), filter(), illustration(), open(), publishable(), pulse() (+22 more)

### Community 74 - "Worker, stream and renderer dynamic boundaries"
Cohesion: 0.15
Nodes (8): create(), acquire(), trim(), apply(), reconcile(), watch(), close(), fail()

### Community 75 - "arena.test.mjs"
Cohesion: 0.10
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
Cohesion: 0.22
Nodes (18): applyMode(), disposeGraph(), edgeKey(), highlightTarget(), initializeGraph(), isSeparate(), rememberNetwork(), rememberNews() (+10 more)

### Community 84 - "timeline.js"
Cohesion: 0.32
Nodes (10): day(), density(), filter(), profileGain(), range(), relationPriority(), renderDensity(), timeEvaluator() (+2 more)

### Community 88 - "mount"
Cohesion: 0.12
Nodes (21): graph(), add(), addSource(), layout(), mount(), drawChat(), drawGalaxy(), flash() (+13 more)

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
Nodes (25): acceptSearchGraph(), date(), el(), handleEvent(), loadSnapshots(), paintProgress(), rankKeyword(), rebuild() (+17 more)

### Community 92 - "forest.py"
Cohesion: 0.23
Nodes (16): dispatch(), adjacency_index(), explore(), filter_graph(), graph_input(), settings(), timeline(), trace() (+8 more)

### Community 94 - "mount"
Cohesion: 0.24
Nodes (17): mount(), aim(), allowed(), cancel(), down(), dropPress(), end(), escape() (+9 more)

### Community 96 - "arena_ui.cjs"
Cohesion: 0.24
Nodes (4): court(), tick(), load(), tick()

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
Cohesion: 0.15
Nodes (9): BDD acceptance, Evidence and temporal projection, Full-scope relations and usable, time-aware evidence, Interaction contract, Useful debate material, Validation evidence, Snapshot/export controls and separate node/calculation/render/status counters, Evidence chain: quote fidelity, original support label, horizons, time and dependencies (+1 more)

### Community 130 - "run.sh"
Cohesion: 0.40
Nodes (5): LANG, LC_ALL, run.sh script, usage(), Local Python launcher

### Community 140 - "2026-12-11 — Wiki 與四個主頁的非同步語系"
Cohesion: 0.40
Nodes (4): 2026-12-11 — Wiki 與四個主頁的非同步語系, BDD 與驗證, 現行契約與修正, 症狀與原因

### Community 171 - "test_render_budget.cjs"
Cohesion: 0.33
Nodes (5): articles, ids, payload, relations, slice

### Community 181 - "Source grouping preserves node identities"
Cohesion: 0.14
Nodes (6): WebGL diagnostics and retry, references/bugfix-20261029-webgl-fallback.md, references/lesson-20261102-rendering-cache-settings.md, News 3D recovery without timeline fallback, Source grouping preserves node identities, View-first relation preview and deferred completion

### Community 184 - "interface"
Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 200 - "run_l1_bdd.sh"
Cohesion: 0.67
Nodes (3): PYTHONPATH, run_group(), run_l1_bdd.sh script

### Community 21 - "Runtime startup, deployment and storage operations"
Cohesion: 0.09
Nodes (30): start-tailscale.sh script, Offline search, News graph cache and timeouts, Chat bridge startup, Docker Tailscale routes, Python PORT and fallback, Launcher diagnostics, Legacy Project source folders (+22 more)

### Community 40 - "atlas"
Cohesion: 0.06
Nodes (34): build, cap_drop, environment, image, logging, ports, read_only, restart (+26 more)

### Community 46 - "guide/README.md"
Cohesion: 0.07
Nodes (8): dataflow-en.html, dataflow.html, index.html, /guide/, docs/, docs/guide/media/, source/dataflow.json, media/dataflow.svg

### Community 61 - "Cross-machine database union and conflict preservation"
Cohesion: 0.13
Nodes (14): merge_data.sh script, Add USB data after startup, Cross-machine database union and conflict preservation, Document collection revisions and originals, Exchange and ticker identity preflight, Wiki version remapping and imported evidence time, Project conflict policy and blocked_projects, Portable Project migration and pinned L1 snapshots (+6 more)

### Community 10 - "Regression tests and acceptance records"
Cohesion: 0.06
Nodes (27): Progressive Project publication API, Owner-scoped persistent Chat conversation history, Architecture illustration provenance, Bilingual README architecture figures, Read-only context resource routes, Cache-only research API skill, HTTP API ownership and operation contracts, Dated implementation and verification history (+19 more)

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

### Community 222 - "Evidence-sealed Information Debate Arena"
Cohesion: 0.15
Nodes (30): Arena book viewer and camera reset, Arena stock library and frozen hearing indexes, lookupAdjustment · 調閱修正紀錄, Arena court, speech and evidence BDD, Arena hearing API and persistence, Debate and review language 開庭與評審語言, Arena in-scene gavel 法槌, Instrument library and sealed hearing scope (+22 more)

### Community 32 - "README.md"
Cohesion: 0.10
Nodes (12): dist/webui_2.png, dist/webui_1.png, dist/webui_1.png, LLM Wiki and 3D news screenshot strip, docs/API.md, skills/stocknexus-document-import/, spec/DATA_MERGE.md, spec/DOCUMENT_IMPORT.md (+4 more)

### Community 36 - "README.zh-TW.md"
Cohesion: 0.09
Nodes (9): dist/webui_2.png, docs/API.md, skills/stocknexus-document-import/, spec/DATA_MERGE.md, spec/DOCUMENT_IMPORT.md, spec/PROJECT_MAP.md, spec/RESEARCH_LAYERS.md, spec/RUNTIME.md (+1 more)

### Community 47 - "docs/guide/README.en.md"
Cohesion: 0.07
Nodes (12): /guide/en.html, dataflow-en.html, dataflow.html, en.html, /guide/, docs/, en/, media/captures.json (+4 more)

### Community 48 - "Current state chronology"
Cohesion: 0.06
Nodes (20): News graph and price lens baseline 20261107, Wiki Chat and workspace baseline 20261107, Arena placards and graph freshness 20261210, Bilingual operation guide 20261209, Codex bridge and real PDF research 20261206, Cross computer delivery 20261206, Cross machine merge and Wiki reading 20261118, Current state chronology (+12 more)

### Community 49 - "spec/references/operation-guide.md"
Cohesion: 0.09
Nodes (20): BDD dialog keyboard restoration, Bilingual README screenshot strip, BDD Pages project subpath, BDD read-only navigation, BDD public README image links, BDD bilingual position preservation, BDD route escape rejection, BDD dataflow node navigation (+12 more)

### Community 5 - "Graph and Arena ownership lookup"
Cohesion: 0.16
Nodes (13): Graphify-first access and legacy CodeGraph guide, Graph and Arena ownership lookup, Graph failure diagnosis and BDD, Explorable graph architecture method, Graph glow and rendering method, Reusable web visualization methods, Traceable scene asset pipeline, Scene interaction failure lessons and BDD (+5 more)

### Community 76 - "Project workbench and project dropdown"
Cohesion: 0.22
Nodes (10): Project multilevel exploration and Agent scope, Project shared worker pool, Document multilevel exploration and Agent context, Project-only L1 classification, Project L2 pinned news references, Project workbench and project dropdown, Document knowledge trees and per-file progress, Project host folder selection dialog (+2 more)

## Knowledge Gaps
- **135 isolated node(s):** `LANG`, `LC_ALL`, `PYTHONPATH`, `Progressive Project publication API`, `Owner-scoped persistent Chat conversation history` (+130 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1220 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **52 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Evidence-sealed Information Debate Arena` connect `Evidence-sealed Information Debate Arena` to `Graph and Arena ownership lookup`, `arena.mjs`, `arena-edition.js`, `Regression tests and acceptance records`, `instrument`, `arena.js`, `arena_performance.test.cjs`, `ref_node_assert`, `research-view.js`, `Arena speech clouds 角色對話雲`, `Arena hearing workbench`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Are the 26 inferred relationships involving `WikiService` (e.g. with `UnixConnection` and `Research`) actually correct?**
  _`WikiService` has 26 INFERRED edges - model-reasoned connections that need verification._
- **What connects `LANG`, `LC_ALL`, `PYTHONPATH` to the rest of the system?**
  _135 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `arena_user_journeys.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.11822660098522167 - nodes in this community are weakly interconnected._
- **Why does `Graph and Arena ownership lookup` connect `Graph and Arena ownership lookup` to `view_sync.py`, `wiki-view.js`, `pathlib`, `document-preview.js`, `Regression tests and acceptance records`, `Worker, stream and renderer dynamic boundaries`, `project_graph.py`, `Evidence-sealed Information Debate Arena`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Should `Projects` be split into smaller, more focused modules?**
  _Cohesion score 0.06720263863121007 - nodes in this community are weakly interconnected._
- **Why does `row()` connect `row` to `Projects`, `classifier.py`, `browser_projects.py`, `pathlib`, `parallel.py`, `model.py`, `test_workspace.py`, `main`, `.process`, `WikiService`, `.save`, `deduplicate`, `main`, `Research`, `workbench.py`, `proposal`, `acquire`, `main`, `instrument`, `GraphRepository`, `resolve`, `news_atlas/__init__.py`, `.plan`, `json`, `APIContractTests`, `ProjectWorkflow`, `settings`, `HTTPTests`, `RevisionRecoveryTests`, `view_sync.py`, `DocumentScenarios`, `WorkbenchTests`, `main`, `now`, `main`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._