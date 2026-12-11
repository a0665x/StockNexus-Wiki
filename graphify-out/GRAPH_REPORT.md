# Graph Report - stocknexus-wiki  (2026-12-11)

## Corpus Check
- Large corpus: 502 files · ~266,282 words. Semantic extraction will be expensive (many Claude tokens). Consider running on a subfolder.

## Summary
- 4727 nodes · 13377 edges · 245 communities (187 shown, 58 thin omitted)
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 1366 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `321b87a4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pathlib
- wiki-view.js
- Projects
- tempfile
- browser_projects.py
- spec/PROJECT_MAP.md
- service.mjs
- projects.js
- math
- ref_node_fs
- ref_jsdom
- project_graph.py
- now
- model.py
- json
- proposal
- deduplicate
- store.py
- encode
- .do_POST
- test_relation_settings.cjs
- digest
- ref_node_assert
- app.js
- .start
- Current state chronology
- research.py
- arena_user_journeys.cjs
- arena.mjs
- Store
- Regression and historical acceptance records
- instrument
- .plan
- README.md
- README.zh-TW.md
- atlas
- document-preview.js
- query_key
- guide/README.md
- docs/guide/README.en.md
- row
- sqlite3
- validate_proposal
- docker_launch.py
- acquire
- document_pdf.py
- forest.py
- spec/references/operation-guide.md
- api.py
- article
- test_stream.cjs
- ProjectWorkflow
- .for_ticker
- storage_paths.py
- argparse
- merge_data.py
- normalize_request
- docking.js
- main
- .store
- arena_browser.cjs
- test_graph_failure.cjs
- view_sync.py
- DocumentJobs
- WorkbenchTests
- launch.py
- rebuild
- arena.js
- mount
- research-view.js
- HTTPTests
- .ingest
- prepare_arena_sprites.cjs
- mount
- main
- arena.test.mjs
- refreshFocus
- chat-research-bdd-bridge.mjs
- Dated implementation and verification history
- explorer-ui.js
- Contextual Chat session and UI command architecture
- verify.mjs
- initializeGraph
- timeline.js
- ClassificationBatchTests
- arena_ui.cjs
- mount
- graph-view.js
- project_exploration.cjs
- test_time_lens.cjs
- test_presentation.cjs
- test_graph_view.cjs
- test_time_focus.cjs
- arena-motion.js
- mount
- interaction.js
- price-chart.test.cjs
- Page
- Full-scope relations and usable time-aware evidence contract
- Wiki maintenance runtime
- test_exploration.cjs
- test_graph_performance.cjs
- test_interaction.cjs
- arena_performance.test.cjs
- Shared L1 and question-specific L2 research contract
- skills/stocknexus-document-import/SKILL.md
- Evidence-sealed Information Debate Arena
- test_source_panel.cjs
- arena-models.js
- test_dates.cjs
- handle_import
- resolve
- save
- browser_project_live.cjs
- renderTimeline
- initFloatingPanel
- glow.js
- time-lens.js
- create
- guide.js
- server.mjs
- spec/references/arena-asset-cleanup.md
- project_uploads_dom.cjs
- .test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote
- test_progressive_relations.cjs
- test_sticky.cjs
- test_arena_models.py
- document_jobs.py
- wiki_data_audit.py
- Conditional Wiki graph synchronization and warm navigation
- document_records.py
- ProjectWorkQueue
- view
- StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout
- Main docs Pages publication
- enable_tailscale
- view.js
- test_glow_sync.cjs
- project_selection_dom.cjs
- arena-panels.js
- arena-scene.js
- initHeaderResize
- APIContractTests
- View-first relation preview and deferred completion
- research_workbench_dom.cjs
- create
- mount
- arena-shell.js
- i18n.js
- browser_live_interactions.py
- document_scope_dom.cjs
- OperationGuideTests
- test_timeline.cjs
- RevisionRecoveryTests
- focusRoot
- arena-characters.js
- init
- initWindow
- create
- Historical L2 implementation proposal
- adaptive_poll.cjs
- browser_price_dock.py
- main
- Element
- Project workbench and project dropdown
- background-tasks.js
- document-shell.js
- create
- main
- main
- l1_range_bdd.cjs
- project_picker_dom.cjs
- AgentWorkflowTests
- test_render_budget.cjs
- test_search_draft.cjs
- wiki_polling_dom.cjs
- saveSnapshot
- arena-updates.js
- Latest deployment verification 20261210
- main
- main
- main
- main
- project_file_summary_dom.cjs
- Vector
- Element
- .workspace
- WikiHTTPTests
- WikiResponsivenessTests
- run.sh
- create_server
- interface
- main
- main
- main
- main
- main
- Color
- Arena hearing workbench
- News API and workbench reference
- Historical price and time node-size lens
- News 3D recovery without timeline fallback
- Saved Chat and stopped annual research 20261120
- run_l1_bdd.sh
- test_key_persistence.cjs
- TerminalTests
- workspace.js
- check_host_ready
- Authorized smoke reset 20261109
- l1_timeline_bdd.cjs
- News Graph rule-based relevance
- merge_data.sh
- Arena 3D and data merge 20261128
- Arena asset cleanup 20261209
- D series models 20261128
- Document scope and unknown dates 20261204
- Fourteen stock annual batch 20261114
- Glass galaxy replan 20261129
- L2 argument reading and Chat 20261110
- start-tailscale.sh
- do_POST
- ResearchTraceTests
- Project document graph, L1 and L2 boundaries
- Arena character MIT license notices
- LXGW WenKai SIL Open Font License 1.1
- English README redirect

## God Nodes (most connected - your core abstractions)
1. `row()` - 205 edges
2. `WikiService` - 143 edges
3. `proposal()` - 130 edges
4. `GraphRepository` - 106 edges
5. `Store` - 98 edges
6. `now()` - 85 edges
7. `Current state chronology` - 80 edges
8. `encode()` - 78 edges
9. `digest()` - 68 edges
10. `Projects` - 64 edges

## Surprising Connections (you probably didn't know these)
- `git()` --indirect_call--> `root()`  [INFERRED]
  scripts/spec_graph.py → news_atlas/wiki/trace.py
- `lookup()` --indirect_call--> `record()`  [INFERRED]
  chat/arena.mjs → tests/chat-research-bdd-bridge.mjs
- `Document multilevel exploration and Agent context` --semantically_similar_to--> `Project multilevel exploration and Agent scope`  [INFERRED] [semantically similar]
  dist/projects.html → CONTEXT.md
- `Document processing shared worker pool` --semantically_similar_to--> `Project shared worker pool`  [INFERRED] [semantically similar]
  dist/projects.html → CONTEXT.md
- `Saved L2 snapshots and current observations have different time semantics` --semantically_similar_to--> `Recent evidence versus historical context and unavailable forecasts`  [INFERRED] [semantically similar]
  skills/stocknexus-research-api/references/routes.md → spec/CHAT_RESEARCH_BDD.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Explicit document graph, Project L1 and pinned L2 workflow** — readme_project_creation_and_folder_ownership, readme_explicit_document_graph_update, readme_independent_project_l1, readme_project_l2_pinned_news_publications [EXTRACTED 1.00]
- **Explicit document graph, Project L1 and pinned L2 workflow** — readme_zh_tw_project_creation_and_folder_ownership, readme_zh_tw_explicit_document_graph_update, readme_zh_tw_independent_project_l1, readme_zh_tw_project_l2_pinned_news_publications [EXTRACTED 1.00]
- **Document graph to fixed L1 to Project L2** — spec_current_state_project_research_pools_20261204, spec_current_state_wiki_source_authorization_20261205, spec_current_state_real_cross_pdf_acceptance_20261207, spec_current_state_bilingual_operation_guide_20261209 [EXTRACTED 1.00]
- **Deployed temporal evidence lifecycle** — spec_current_state_l1_evidence_reasoning_20261210, spec_current_state_l2_branch_validity_20261210, spec_current_state_project_temporal_membership_20261210 [EXTRACTED 1.00]
- **Full-universe computation, early usable results and scoped completion** — spec_references_global_relations_evidence_20261210_collection_scope, spec_references_global_relations_evidence_20261210_progressive_relation_jobs, spec_references_global_relations_evidence_20261210_complete_collection_snapshot [EXTRACTED 1.00]
- **Traceable temporal evidence for L2 and Arena** — spec_references_global_relations_evidence_20261210_evidence_chain, spec_references_global_relations_evidence_20261210_temporal_status, spec_references_global_relations_evidence_20261210_historical_project_membership, spec_references_global_relations_evidence_20261210_l2_evidence_selection, spec_references_global_relations_evidence_20261210_useful_debate_material [EXTRACTED 1.00]
- **Public Pages, local service and offline static-guide delivery** — spec_references_operation_guide_public_pages_replaces_localhost_only_entry, spec_references_operation_guide_main_docs_pages_publication, spec_references_operation_guide_static_guide_publication_boundary, spec_references_operation_guide_local_and_offline_continuity [EXTRACTED 1.00]
- **Dated News relation scope and recovery corrections** — spec_changelog_december_10_full_scope_relations_and_temporal_evidence_release, spec_changelog_december_9_independent_data_access_and_explicit_3d_recovery, spec_changelog_october_29_through_december_9_graph_fallback_corrections, spec_changelog_november_2_explainable_relations_and_adaptive_rule_consolidation, spec_changelog_november_2_complete_data_restoration_and_gpu_only_budgets, spec_changelog_november_2_persistent_relation_caching_and_early_warm_edges, spec_changelog_november_4_historical_view_first_relations_and_lifecycle_repair [INFERRED 0.85]
- **Dated Project ownership publication and input evolution** — spec_changelog_december_10_historical_project_membership_and_qualified_evidence, spec_changelog_december_7_project_task_pool_and_multilevel_exploration, spec_changelog_december_7_progressive_project_l1_and_pinned_news_l1_research, spec_changelog_december_6_live_document_recovery_and_portable_handoff, spec_changelog_december_5_native_folder_uploads_and_source_workbench, spec_changelog_december_5_news_selected_wiki_and_historical_unified_input_plan, spec_changelog_december_4_project_research_pool_design_and_implementation, spec_changelog_december_4_native_project_workbench_integration [INFERRED 0.85]
- **Dated Wiki bounded execution and research provenance evolution** — spec_changelog_november_20_parallel_l1_trees_and_finite_nvda_research, spec_changelog_november_9_and_10_published_results_and_frozen_tree_reading, spec_changelog_november_7_root_capacity_publication_conflicts_and_precise_repair, spec_changelog_november_7_read_locking_audit_and_fair_stock_scheduling, spec_changelog_november_6_full_news_root_scope_supersedes_manual_root_sampling, spec_changelog_november_5_and_6_bounded_wiki_updates_model_reuse_and_price_context, spec_changelog_november_5_incremental_wiki_initial_implementation_and_removed_quotas, spec_changelog_november_6_historical_manual_graph_scope_and_workspace_recovery, spec_changelog_november_7_shared_l1_and_fixed_evidence_l2_vertical_workflow, spec_changelog_november_10_and_11_saved_argument_branches_chat_evidence_and_questions [INFERRED 0.85]
- **Arena concept runtime and bounded acceptance lifecycle** — spec_current_state_arena_asset_selection_20261128, spec_current_state_glass_galaxy_replan_20261129, spec_current_state_glass_galaxy_runtime_20261129, spec_current_state_arena_measured_journeys_20261201 [INFERRED 0.85]
- **Fixtures, live models and actual browser observations have distinct acceptance boundaries** — spec_references_news_3d_recovery_gpu_evidence_boundary, spec_references_project_workflow_validation_20261207_citation_acceptance, spec_references_temporal_wiki_validation_design_validation [INFERRED 0.85]
- **Pinned evidence preserves reproducible research across reading and transfer** — spec_data_merge_per_database_atomicity, spec_document_import_original_provenance, spec_research_layers_pinned_inputs, spec_chat_research_bdd_research_chat [INFERRED 0.85]

## Communities (245 total, 58 thin omitted)

### Community 0 - "pathlib"
Cohesion: 0.06
Nodes (5): GraphRepository, WikiService, capture(), runner(), fusion()

### Community 1 - "wiki-view.js"
Cohesion: 0.06
Nodes (103): act(), activity(), alignedInstrument(), api(), applyState(), browse(), buttonAction(), categoryDetail() (+95 more)

### Community 2 - "Projects"
Cohesion: 0.06
Nodes (18): copy_content(), differences(), relative(), scan(), HostFolders, Projects, HostFolderBDD, SemanticProjects (+10 more)

### Community 3 - "tempfile"
Cohesion: 0.08
Nodes (23): manage(), call(), main(), main(), js(), Browser, wait(), call() (+15 more)

### Community 4 - "browser_projects.py"
Cohesion: 0.07
Nodes (42): main(), do_GET(), runner(), main(), do_POST(), main(), do_GET(), do_POST() (+34 more)

### Community 5 - "spec/PROJECT_MAP.md"
Cohesion: 0.03
Nodes (58): ../data/README.md, ../docs/API.md, ../graphify-out/spec-graph.html, ../README.md, .atlas-storage.json, ai-dev-experience-preferences.md, API.md, ARCHITECTURE.md (+50 more)

### Community 6 - "service.mjs"
Cohesion: 0.05
Nodes (45): delta(), streamArena(), send(), createDocumentSegmenter(), schema, modelCatalog(), readModels(), WIKI_DEFAULT_MODEL (+37 more)

### Community 7 - "projects.js"
Cohesion: 0.07
Nodes (71): action(), api(), attach(), refresh(), baseEdgeColor(), bindPicker(), browseFolder(), changeViewPreferences() (+63 more)

### Community 8 - "math"
Cohesion: 0.08
Nodes (48): apply_map(), maps(), uv_project(), box(), curve(), cylinder(), ellipsoid(), finish() (+40 more)

### Community 9 - "ref_node_fs"
Cohesion: 0.04
Nodes (50): createHistory(), fail(), createWikiTrace(), {chromium}, forms, fs, out, path (+42 more)

### Community 10 - "ref_jsdom"
Cohesion: 0.03
Nodes (43): assert, fs, {JSDOM}, assert, fs, {JSDOM}, test, assert (+35 more)

### Community 11 - "project_graph.py"
Cohesion: 0.07
Nodes (24): Spec Graph HTML evidence-reading template, changed_sources(), display_hashes(), ensure_interpreter(), main(), maintain(), scan(), status() (+16 more)

### Community 12 - "now"
Cohesion: 0.09
Nodes (16): edit(), seed(), candidates(), complete(), enqueue(), material(), handle_research(), instant() (+8 more)

### Community 13 - "model.py"
Cohesion: 0.06
Nodes (25): annotate(), _classification(), classify(), _classify(), definitions(), version(), build_cached(), _connect() (+17 more)

### Community 14 - "json"
Cohesion: 0.06
Nodes (14): local_peer(), measurements(), main(), handle(), service(), news_catalog(), cached_market(), handle() (+6 more)

### Community 15 - "proposal"
Cohesion: 0.07
Nodes (30): WikiBridgeError, runner(), runner(), runner(), runner(), wiki_run(), separate(), runner() (+22 more)

### Community 16 - "deduplicate"
Cohesion: 0.08
Nodes (17): _build_relations(), evaluate(), take(), deduplicate(), title_tokens(), stream(), emit(), work() (+9 more)

### Community 17 - "store.py"
Cohesion: 0.07
Nodes (18): assignments(), enqueue(), enrich(), groups(), InvalidBatch, OversizeOpinion, process(), save() (+10 more)

### Community 18 - "encode"
Cohesion: 0.10
Nodes (12): history_store(), pin_news(), record_membership(), encode(), WikiStore, content(), label(), timed() (+4 more)

### Community 19 - ".do_POST"
Cohesion: 0.06
Nodes (23): capabilities(), handle(), forget_key(), key_path(), load_key(), save_key(), validate_key(), arr() (+15 more)

### Community 20 - "test_relation_settings.cjs"
Cohesion: 0.06
Nodes (42): blend(), init(), changed(), fingerprint(), load(), paint(), schedule(), parts() (+34 more)

### Community 21 - "digest"
Cohesion: 0.09
Nodes (23): build(), evidence(), extract(), ProjectCompiler, prune(), store_for(), atomic(), candidates() (+15 more)

### Community 22 - "ref_node_assert"
Cohesion: 0.09
Nodes (30): assert, assert, assert, assert, assert, assert, assert, {chromium} (+22 more)

### Community 23 - "app.js"
Cohesion: 0.05
Nodes (40): activeTrace, articles, autoQuerySymbol, basePayload, candidateTrace, categoryTrace, channelCatalog, channelDefinitions (+32 more)

### Community 24 - ".start"
Cohesion: 0.11
Nodes (8): main(), js(), wait(), WikiTests, run(), late(), bad(), bad()

### Community 25 - "Current state chronology"
Cohesion: 0.05
Nodes (24): Arena asset selection 20261128, Arena measured journeys 20261201, Arena placards and graph freshness 20261210, Clothed plush sprites 20261129, Codex bridge and real PDF research 20261206, Cosmos concept correction 20261129, Cross computer delivery 20261206, Cross machine merge and Wiki reading 20261118 (+16 more)

### Community 26 - "research.py"
Cohesion: 0.09
Nodes (25): terms(), instant(), load(), known(), membership(), additional_sources(), consolidate(), keywords() (+17 more)

### Community 27 - "arena_user_journeys.cjs"
Cohesion: 0.08
Nodes (25): assert, {chromium}, court(), {createHash}, fs, helpers, journeys, navigation() (+17 more)

### Community 28 - "arena.mjs"
Cohesion: 0.15
Nodes (35): bad(), ballot(), benches, createArena(), accessed(), cancel(), close(), event() (+27 more)

### Community 29 - "Store"
Cohesion: 0.13
Nodes (5): Store, ChannelTests, RegionTests, SnapshotCatalogTests, SnapshotTests

### Community 30 - "Regression and historical acceptance records"
Cohesion: 0.10
Nodes (22): User-confirmed development preferences, Application architecture and module ownership, Graph and research calculation definitions, Graphify-first access and legacy CodeGraph guide, Graph and Arena ownership lookup, Article identity and distinct persistence lifecycles, Graph failure diagnosis and BDD, Explorable graph architecture method (+14 more)

### Community 31 - "instrument"
Cohesion: 0.12
Nodes (21): evidence_packet(), archived_sources(), include_news(), include_wiki(), source(), handle(), library(), news_book() (+13 more)

### Community 32 - ".plan"
Cohesion: 0.14
Nodes (5): signature(), selected_graph_rows(), prepare(), ForestTests, runner()

### Community 33 - "README.md"
Cohesion: 0.09
Nodes (8): docs/API.md, docs/media/stocknexus-architecture-en.png, skills/stocknexus-document-import/, spec/DATA_MERGE.md, spec/DOCUMENT_IMPORT.md, spec/PROJECT_MAP.md, spec/RESEARCH_LAYERS.md, spec/RUNTIME.md

### Community 34 - "README.zh-TW.md"
Cohesion: 0.09
Nodes (8): docs/API.md, docs/media/stocknexus-architecture-zh-TW.png, skills/stocknexus-document-import/, spec/DATA_MERGE.md, spec/DOCUMENT_IMPORT.md, spec/PROJECT_MAP.md, spec/RESEARCH_LAYERS.md, spec/RUNTIME.md

### Community 35 - "atlas"
Cohesion: 0.06
Nodes (34): build, cap_drop, environment, image, logging, ports, read_only, restart (+26 more)

### Community 36 - "document-preview.js"
Cohesion: 0.15
Nodes (32): activeDocument(), addExtracted(), changed(), extract(), follow(), jobRequest(), loadModels(), members() (+24 more)

### Community 37 - "query_key"
Cohesion: 0.12
Nodes (14): Batch, edition(), validate_region(), query_key(), search_source(), contiguous(), dates(), search() (+6 more)

### Community 38 - "guide/README.md"
Cohesion: 0.07
Nodes (9): /guide/, dataflow-en.html, dataflow.html, docs/, docs/guide/media/, index.html, media/dataflow.svg, media/en/captures.json (+1 more)

### Community 39 - "docs/guide/README.en.md"
Cohesion: 0.07
Nodes (11): /guide/, /guide/en.html, dataflow-en.html, dataflow.html, docs/, en/, en.html, media/dataflow-en.svg (+3 more)

### Community 40 - "row"
Cohesion: 0.17
Nodes (4): run(), MergeDataTests, row(), RetentionTests

### Community 41 - "sqlite3"
Cohesion: 0.15
Nodes (17): active_nodes(), archive(), bind_source(), encode(), folder(), handle(), has_bindings(), import_records() (+9 more)

### Community 42 - "validate_proposal"
Cohesion: 0.14
Nodes (17): groups(), workload(), process(), lane(), running(), state(), tree_coverage(), validate_proposal() (+9 more)

### Community 43 - "docker_launch.py"
Cohesion: 0.12
Nodes (10): containers(), host_checks(), json_run(), main(), merge_help(), preflight(), run(), startup_lock() (+2 more)

### Community 44 - "acquire"
Cohesion: 0.09
Nodes (11): load(), acquire(), Budget, fetch(), next_massive_url(), SafeRedirect, SourceError, payload() (+3 more)

### Community 45 - "document_pdf.py"
Cohesion: 0.12
Nodes (13): UnixConnection, bookmarks(), extract_pdf(), identity(), merge_passages(), normalized(), semantic_groups(), visual_headings() (+5 more)

### Community 46 - "forest.py"
Cohesion: 0.11
Nodes (18): select(), bounded_groups(), graph_options(), root_groups(), topic(), groups(), in_range(), _prepare() (+10 more)

### Community 47 - "spec/references/operation-guide.md"
Cohesion: 0.09
Nodes (19): docs/guide/, /api/, .archify/dataflow-operation-guide-20261209-142310/, /guide/, BDD bilingual position preservation, BDD dataflow node navigation, BDD dialog keyboard restoration, BDD offline use (+11 more)

### Community 48 - "api.py"
Cohesion: 0.12
Nodes (18): dispatch(), validate_custom(), adjacency_index(), explore(), filter_graph(), graph_input(), settings(), timeline() (+10 more)

### Community 49 - "article"
Cohesion: 0.14
Nodes (14): graph_payload(), relations_for(), article(), build_relations(), in_range(), massive_window(), rss_window(), parse() (+6 more)

### Community 50 - "test_stream.cjs"
Cohesion: 0.07
Nodes (14): Provider tags remain separate from News and Wiki classifications, Background search identity follows the submitted ticker, article, assert, context, data, document, Element (+6 more)

### Community 51 - "ProjectWorkflow"
Cohesion: 0.10
Nodes (3): ProjectWorkflow, semantic(), delayed()

### Community 52 - ".for_ticker"
Cohesion: 0.11
Nodes (6): _copy_rows(), mark_stock(), migrate_graph(), assign(), ticker_name(), GraphStorageTests

### Community 53 - "storage_paths.py"
Cohesion: 0.11
Nodes (11): ancestor(), choose_path(), copy_verified(), copy_file(), disk_candidates(), walk(), load(), mountpoint() (+3 more)

### Community 54 - "argparse"
Cohesion: 0.13
Nodes (16): main(), main(), main(), convert(), identity(), main(), call(), choose_stock() (+8 more)

### Community 55 - "merge_data.py"
Cohesion: 0.18
Nodes (23): report(), merge(), without_tags(), folder_name(), view_revision_triggers(), archive(), auto_row(), aux() (+15 more)

### Community 56 - "normalize_request"
Cohesion: 0.10
Nodes (8): normalize_request(), key(), retain_known_edges(), search_events(), work(), ProgressiveSearchTests, InputTests, SourceWorkflowTests

### Community 57 - "docking.js"
Cohesion: 0.18
Nodes (23): branch(), changed(), clear(), finish(), floatFromSlot(), hit(), init(), restore() (+15 more)

### Community 58 - "main"
Cohesion: 0.09
Nodes (15): main(), main(), confirm(), evidence(), publish(), main(), do_GET(), evidence() (+7 more)

### Community 59 - ".store"
Cohesion: 0.12
Nodes (4): ContextTests, FairnessTests, runner(), runner()

### Community 60 - "arena_browser.cjs"
Cohesion: 0.08
Nodes (18): assert, {chromium}, fs, {spawn}, assert, {chromium}, fs, os (+10 more)

### Community 61 - "test_graph_failure.cjs"
Cohesion: 0.08
Nodes (9): assert, context, Element, elements, fs, get(), logs, stays3D() (+1 more)

### Community 62 - "view_sync.py"
Cohesion: 0.12
Nodes (10): migrate_legacy(), compact_jobs(), disk_stamp(), graph_delta(), graph_epoch(), GraphViews, manifest(), migrate_view_revision() (+2 more)

### Community 63 - "DocumentJobs"
Cohesion: 0.25
Nodes (5): DocumentJobs, DocumentJobTests, bridge(), interrupted(), cancel_during_call()

### Community 64 - "WorkbenchTests"
Cohesion: 0.15
Nodes (5): WorkbenchTests, run(), run(), run(), run()

### Community 65 - "launch.py"
Cohesion: 0.16
Nodes (11): available(), candidates(), choose(), choose_port(), main(), make_server(), port_number(), read_key() (+3 more)

### Community 66 - "rebuild"
Cohesion: 0.19
Nodes (23): date(), deleteChannel(), el(), evidenceText(), loadChannels(), loadSnapshots(), rebuild(), reclassifyCurrent() (+15 more)

### Community 67 - "arena.js"
Cohesion: 0.20
Nodes (21): adapterMenu(), admit(), card(), checkAdapters(), citations(), drag(), drawConnections(), drawPalette() (+13 more)

### Community 68 - "mount"
Cohesion: 0.19
Nodes (22): mount(), attention(), contentVisibility(), fallback(), finish(), frame(), lift(), next() (+14 more)

### Community 69 - "research-view.js"
Cohesion: 0.25
Nodes (22): api(), availability(), availabilityMessage(), availabilityOnce(), busyReason(), clearTip(), explain(), finishProgress() (+14 more)

### Community 70 - "HTTPTests"
Cohesion: 0.16
Nodes (8): generate(), generate(), served_document(), image(), script(), stylesheet(), HTTPTests, __init__()

### Community 71 - ".ingest"
Cohesion: 0.13
Nodes (9): CompoundScenarios, joint(), L1Scenario, MemoryScenarios, corroborate(), revise(), repeat(), result() (+1 more)

### Community 72 - "prepare_arena_sprites.cjs"
Cohesion: 0.10
Nodes (15): server, tools, {chromium}, crypto, forms, fs, http, out (+7 more)

### Community 73 - "mount"
Cohesion: 0.22
Nodes (18): mount(), api, connect(), message(), payload(), refreshHistory(), refreshLanguage(), refreshModels() (+10 more)

### Community 74 - "main"
Cohesion: 0.15
Nodes (4): main(), js(), wait(), WikiNewsCatalogTests

### Community 75 - "arena.test.mjs"
Cohesion: 0.16
Nodes (14): accountEnv(), claudeAccess(), cliReply(), createArenaAdapters(), catalog(), turn(), exec, executable() (+6 more)

### Community 76 - "refreshFocus"
Cohesion: 0.14
Nodes (21): acceptSearchGraph(), acquireRoot(), clearFocus(), clearGraphSelection(), fitNews(), focusTraceCache, newsVisible(), previewTraceCache (+13 more)

### Community 77 - "chat-research-bdd-bridge.mjs"
Cohesion: 0.11
Nodes (16): dependencies, @modelcontextprotocol/sdk@^1.27.1, @openai/codex@0.166.0, @openai/codex-sdk@0.166.0, engines, node, name, private (+8 more)

### Community 78 - "Dated implementation and verification history"
Cohesion: 0.17
Nodes (10): HTTP API ownership and operation contracts, Progressive Project publication API, Dated implementation and verification history, Versioned document collections and PDF preparation, Historical Project research pool and isolation contract, Historical integration of Project into the shared News workbench, Progressive document-only Project L1 with pinned News L1 for L2, Project workflow and cross-PDF edge acceptance record (+2 more)

### Community 79 - "explorer-ui.js"
Cohesion: 0.12
Nodes (15): arrowStep(), bindWindowDrag(), end(), travel(), fitPoint(), icon(), initKey(), initSearch() (+7 more)

### Community 80 - "Contextual Chat session and UI command architecture"
Cohesion: 0.12
Nodes (9): hide(), schedule(), show(), Read-only context resource routes, Cache-only research API skill, Contextual Chat session and UI command architecture, Owner-scoped persistent Chat conversation history, Research Chat evidence-chain BDD (+1 more)

### Community 81 - "verify.mjs"
Cohesion: 0.18
Nodes (13): atlasFrame(), directionIndex(), positiveInteger(), sampleFrame(), stepHeading(), wrap(), clipToCss(), latestRequestGate() (+5 more)

### Community 82 - "initializeGraph"
Cohesion: 0.20
Nodes (19): act(), applyMode(), disposeGraph(), edgeKey(), highlightTarget(), initializeGraph(), isSeparate(), rememberNetwork() (+11 more)

### Community 83 - "timeline.js"
Cohesion: 0.20
Nodes (17): day(), density(), filter(), layout(), profileGain(), range(), relationPriority(), render() (+9 more)

### Community 84 - "ClassificationBatchTests"
Cohesion: 0.21
Nodes (8): classification_batch(), pack(), ClassificationBatchTests, runner(), runner(), runner(), succeed(), runner()

### Community 85 - "arena_ui.cjs"
Cohesion: 0.11
Nodes (12): assert, court(), fs, {JSDOM}, {randomUUID}, test, tick(), assert (+4 more)

### Community 86 - "mount"
Cohesion: 0.22
Nodes (13): graph(), add(), addSource(), layout(), mount(), drawChat(), drawGalaxy(), flash() (+5 more)

### Community 87 - "graph-view.js"
Cohesion: 0.19
Nodes (12): createTraceCache(), filterEdges(), groups(), mergeTags(), renderLimit(), renderSlice(), select(), settings() (+4 more)

### Community 88 - "project_exploration.cjs"
Cohesion: 0.11
Nodes (14): assert, context, edges, fs, nodes, test, vm, assert (+6 more)

### Community 89 - "test_time_lens.cjs"
Cohesion: 0.11
Nodes (14): assert, attached, camera, config, control, custom, dates, els (+6 more)

### Community 90 - "test_presentation.cjs"
Cohesion: 0.11
Nodes (15): assert, camera, controls, ctl, data, g, graph, handlers (+7 more)

### Community 91 - "test_graph_view.cjs"
Cohesion: 0.12
Nodes (15): annual, article(), assert, before, both, dated(), hidden, payload (+7 more)

### Community 92 - "test_time_focus.cjs"
Cohesion: 0.12
Nodes (14): assert, bounds, container, defs, doc, filtered, focus, forest (+6 more)

### Community 93 - "arena-motion.js"
Cohesion: 0.17
Nodes (8): heightAt(), initialLayout(), layout(), layoutSteps(), route(), safePlacement(), assert, test

### Community 94 - "mount"
Cohesion: 0.25
Nodes (15): mount(), aim(), allowed(), cancel(), down(), escape(), floorPoint(), focusBoard() (+7 more)

### Community 95 - "interaction.js"
Cohesion: 0.22
Nodes (13): adaptiveRadius(), attach(), down(), end(), location(), move(), pick(), project() (+5 more)

### Community 96 - "price-chart.test.cjs"
Cohesion: 0.16
Nodes (13): colors(), init(), align(), paint(), model(), zoom(), assert, bars (+5 more)

### Community 97 - "Page"
Cohesion: 0.22
Nodes (3): prerequisites(), Page, ChatLauncherTests

### Community 98 - "Full-scope relations and usable time-aware evidence contract"
Cohesion: 0.17
Nodes (9): BDD acceptance, Evidence and temporal projection, Evidence chain: quote fidelity, original support label, horizons, time and dependencies, Full-scope relations and usable, time-aware evidence, Full-scope relations and usable time-aware evidence contract, Interaction contract, Reported isolated suites, 35 Chromium checks and one authorized model sample, Useful debate material (+1 more)

### Community 99 - "Wiki maintenance runtime"
Cohesion: 0.17
Nodes (6): Proposed bitemporal evidence and immutable forecast contract, November 4 read-only Temporal Wiki readiness audit, Temporal research implementation roadmap and evidence gates, Historical Temporal Wiki design validation evidence, Temporal Wiki research design, Wiki maintenance runtime

### Community 100 - "test_exploration.cjs"
Cohesion: 0.12
Nodes (14): articles, assert, before, edges, forest, form, layout, memory (+6 more)

### Community 101 - "test_graph_performance.cjs"
Cohesion: 0.12
Nodes (15): assert, before, cache, capped, context, dense, edges, first (+7 more)

### Community 102 - "test_interaction.cjs"
Cohesion: 0.12
Nodes (13): assert, changes, controls, ctl, element, focus, graph, handlers (+5 more)

### Community 103 - "arena_performance.test.cjs"
Cohesion: 0.16
Nodes (5): create(), acquire(), trim(), assert, test

### Community 104 - "Shared L1 and question-specific L2 research contract"
Cohesion: 0.13
Nodes (6): Architecture illustration provenance, Bilingual README architecture figures, Cross-machine database union and conflict preservation, Exact original passages and revision-pinned document citations, Request-scoped stock database routing, Shared L1 and question-specific L2 research contract

### Community 106 - "Evidence-sealed Information Debate Arena"
Cohesion: 0.17
Nodes (7): Evidence-sealed Information Debate Arena, Protocol 3 partial seating and later reviewer admission, Bilingual For / Against side placards, Traceable scene asset pipeline, Scene interaction failure lessons and BDD, Interactive character scene method, Scene runtime and interaction method

### Community 107 - "test_source_panel.cjs"
Cohesion: 0.16
Nodes (9): build(), assert, before, separate(), {ui,$,drag}, assert, expanded, f (+1 more)

### Community 108 - "arena-models.js"
Cohesion: 0.16
Nodes (7): Shared Arena plush-character motion preview, actor(), characters(), contactShadow(), load(), clock(), quality()

### Community 109 - "test_dates.cjs"
Cohesion: 0.23
Nodes (10): init(), bounds(), paint(), refresh(), setMode(), quickRange(), assert, elements (+2 more)

### Community 110 - "handle_import"
Cohesion: 0.25
Nodes (5): handle_import(), DocumentImportTests, run(), validate(), upload()

### Community 111 - "resolve"
Cohesion: 0.33
Nodes (3): resolve(), ResearchWorkspaces, runner()

### Community 112 - "save"
Cohesion: 0.30
Nodes (5): handle(), path(), read(), save(), WorkspaceTests

### Community 113 - "browser_project_live.cjs"
Cohesion: 0.18
Nodes (11): assert, {chromium}, fs, openWiki(), path, reportPath, save(), snapshot() (+3 more)

### Community 114 - "renderTimeline"
Cohesion: 0.27
Nodes (13): attachGraphBehaviors(), displaySizeBounds(), layoutTimeBar(), positionPreview(), previewBucket(), renderTimeline(), setHovered(), sizeBounds() (+5 more)

### Community 115 - "initFloatingPanel"
Cohesion: 0.29
Nodes (13): initFloatingPanel(), activate(), constrain(), defaultPoint(), fold(), labels(), layout(), minimize() (+5 more)

### Community 116 - "glow.js"
Cohesion: 0.21
Nodes (9): appearance(), attach(), draw(), renderWithGlow(), level(), settings(), assert, first (+1 more)

### Community 117 - "time-lens.js"
Cohesion: 0.28
Nodes (12): attach(), refresh(), render(), curve(), depthScale(), init(), begin(), change() (+4 more)

### Community 118 - "create"
Cohesion: 0.23
Nodes (10): applyDelta(), create(), catalog(), graph(), snapshot(), remember(), share(), state() (+2 more)

### Community 119 - "guide.js"
Cohesion: 0.26
Nodes (11): English document and news dataflow navigation, English full-page and magnified-control tour, captures, flow(), languageLinks(), rectangle(), render(), route() (+3 more)

### Community 120 - "server.mjs"
Cohesion: 0.26
Nodes (9): APP_DIRECTORY, createChatServer(), explainError(), HttpError, main(), openBrowser(), readJson(), sendJson() (+1 more)

### Community 122 - "project_uploads_dom.cjs"
Cohesion: 0.17
Nodes (8): assert, file(), fixture(), fs, {JSDOM}, {test}, tick(), until()

### Community 123 - ".test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote"
Cohesion: 0.32
Nodes (3): DocumentScenarios, revise(), thesis()

### Community 124 - "test_progressive_relations.cjs"
Cohesion: 0.15
Nodes (10): assert, calls, ctx, events, fs, gate, job, painted (+2 more)

### Community 125 - "test_sticky.cjs"
Cohesion: 0.17
Nodes (10): assert, controls, ctl, emitted, focus, graph, handlers, idle (+2 more)

### Community 126 - "test_arena_models.py"
Cohesion: 0.29
Nodes (3): CosmosAcceptance, glb(), values()

### Community 127 - "document_jobs.py"
Cohesion: 0.24
Nodes (8): handle(), snapshot(), handle(), manifests(), service(), handle_bind(), writable(), label()

### Community 128 - "wiki_data_audit.py"
Cohesion: 0.24
Nodes (6): audit(), citations(), fail(), read(), main(), WikiDataAuditTests

### Community 129 - "Conditional Wiki graph synchronization and warm navigation"
Cohesion: 0.20
Nodes (3): summarize(), Conditional Wiki graph synchronization and warm navigation, Wiki execution tracing

### Community 130 - "document_records.py"
Cohesion: 0.32
Nodes (8): node_id(), read_records(), slug(), string(), validate(), check_files(), check_hierarchy(), main()

### Community 132 - "view"
Cohesion: 0.35
Nodes (11): able(), api(), closeBoard(), history(), paintBoard(), readiness(), restore(), selectStock() (+3 more)

### Community 133 - "StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout"
Cohesion: 0.18
Nodes (9): Rule-based Channel editor, article detail and JSON Schema inspector, Movable resizable source tools and time/price curve editor, Global evidence asset versions: app, view-relations and wiki-view 20261210-global-evidence, Graph text search, Top N roots, source grouping and independent GPU display budget, News search form: ticker, UTC dates, Google/Yahoo/Massive and private key preferences, Relation controls separate exploration thresholds from rule recomputation, Snapshot/export controls and separate node/calculation/render/status counters, Timeline and 3D recovery interface retain news and relation access (+1 more)

### Community 134 - "Main docs Pages publication"
Cohesion: 0.22
Nodes (3): docs/.nojekyll, docs/.nojekyll, docs/.nojekyll

### Community 135 - "enable_tailscale"
Cohesion: 0.35
Nodes (8): configure_tailscale(), enable_tailscale(), marker_path(), stop_owned_tailscale(), serve_ports(), serves(), tailnet_name(), tailscale_json()

### Community 136 - "view.js"
Cohesion: 0.51
Nodes (10): activeEdges(), button(), draw(), el(), evidence(), render(), scope(), search() (+2 more)

### Community 137 - "test_glow_sync.cjs"
Cohesion: 0.18
Nodes (7): assert, camera, canvas, graph, layer, renderer, scene

### Community 138 - "project_selection_dom.cjs"
Cohesion: 0.18
Nodes (4): assert, fs, {JSDOM}, test

### Community 139 - "arena-panels.js"
Cohesion: 0.33
Nodes (6): announce(), finish(), move(), onFinish(), onMove(), place()

### Community 140 - "arena-scene.js"
Cohesion: 0.31
Nodes (9): dispose(), evidence(), finishMaterials(), galaxy(), draw(), invalidate(), zoom(), glassGalaxy() (+1 more)

### Community 141 - "initHeaderResize"
Cohesion: 0.31
Nodes (8): frameBrand(), initHeaderResize(), finish(), fitRows(), refresh(), render(), save(), initResize()

### Community 144 - "research_workbench_dom.cjs"
Cohesion: 0.22
Nodes (6): assert, fs, {JSDOM}, {test}, tick(), until()

### Community 145 - "create"
Cohesion: 0.33
Nodes (5): create(), clear(), interval(), run(), schedule()

### Community 146 - "mount"
Cohesion: 0.39
Nodes (6): mount(), action(), board(), changed(), home(), key()

### Community 147 - "arena-shell.js"
Cohesion: 0.31
Nodes (4): activate(), fit(), leave(), markMode()

### Community 148 - "i18n.js"
Cohesion: 0.36
Nodes (6): refresh(), setLanguage(), start(), t(), termLabel(), translateNode()

### Community 149 - "browser_live_interactions.py"
Cohesion: 0.56
Nodes (7): call(), check(), choose(), click(), js(), measure(), wait()

### Community 150 - "document_scope_dom.cjs"
Cohesion: 0.28
Nodes (8): assert, fixture(), fs, {JSDOM}, read(), {test}, tick(), until()

### Community 152 - "test_timeline.cjs"
Cohesion: 0.22
Nodes (7): assert, byId, defs, filtered, result, view, zones

### Community 153 - "RevisionRecoveryTests"
Cohesion: 0.22
Nodes (4): RevisionRecoveryTests, observed(), runner(), concurrent()

### Community 154 - "focusRoot"
Cohesion: 0.50
Nodes (8): edgeLight(), edgeStyle(), focusRoot(), glowState(), graphHasHighlight(), graphTrace(), linkColor(), nodeColor()

### Community 155 - "arena-characters.js"
Cohesion: 0.43
Nodes (6): play(), render(), stop(), tick(), update(), wake()

### Community 156 - "init"
Cohesion: 0.46
Nodes (7): init(), finish(), limits(), persist(), refresh(), schedule(), set()

### Community 157 - "initWindow"
Cohesion: 0.43
Nodes (7): initWindow(), display(), finish(), labels(), persist(), place(), placeIcon()

### Community 158 - "create"
Cohesion: 0.43
Nodes (6): create(), draw(), interval(), navigate(), update(), zoom()

### Community 159 - "Historical L2 implementation proposal"
Cohesion: 0.29
Nodes (5): Historical L2 implementation proposal, Proposed QueryRun and SavedLens distinction, Proposed multi-axis Taxonomy, Proposed snapshot-consistent EvidenceBundle, Proposed L2 acceptance scenarios A01–A24

### Community 160 - "adaptive_poll.cjs"
Cohesion: 0.29
Nodes (7): assert, fixture(), advance(), flush(), fs, {JSDOM}, {test}

### Community 161 - "browser_price_dock.py"
Cohesion: 0.54
Nodes (6): call(), click(), drag_to(), js(), rect(), wait()

### Community 162 - "main"
Cohesion: 0.75
Nodes (8): main(), call(), check(), click(), drag_element(), js(), measure_feedback(), slow_action()

### Community 164 - "Project workbench and project dropdown"
Cohesion: 0.29
Nodes (7): Project multilevel exploration and Agent scope, Project shared worker pool, Document multilevel exploration and Agent context, Project-only L1 classification, Project L2 pinned news references, Project workbench and project dropdown, Document processing shared worker pool

### Community 165 - "background-tasks.js"
Cohesion: 0.48
Nodes (5): draw(), line(), poll(), remove(), set()

### Community 166 - "document-shell.js"
Cohesion: 0.62
Nodes (6): hide(), mark(), mount(), selector(), show(), sync()

### Community 167 - "create"
Cohesion: 0.38
Nodes (5): create(), idle(), remember(), run(), tooltip()

### Community 168 - "main"
Cohesion: 0.62
Nodes (7): main(), choose(), click(), input_event(), js(), measure(), wait()

### Community 169 - "main"
Cohesion: 0.57
Nodes (7): main(), call(), check(), click(), frame(), js(), settle()

### Community 170 - "l1_range_bdd.cjs"
Cohesion: 0.33
Nodes (6): assert, fs, {JSDOM}, {test}, tick(), until()

### Community 171 - "project_picker_dom.cjs"
Cohesion: 0.29
Nodes (4): assert, fs, {JSDOM}, test

### Community 173 - "test_render_budget.cjs"
Cohesion: 0.29
Nodes (6): articles, assert, ids, payload, relations, slice

### Community 174 - "test_search_draft.cjs"
Cohesion: 0.29
Nodes (5): assert, draft, memory, {$,range}, reloaded

### Community 175 - "wiki_polling_dom.cjs"
Cohesion: 0.33
Nodes (6): advance(), assert, flush(), fs, {JSDOM}, {test}

### Community 176 - "saveSnapshot"
Cohesion: 0.40
Nodes (6): handleEvent(), paintProgress(), saveSnapshot(), syncSnapshotButton(), syncSourceColors(), updateDB()

### Community 177 - "arena-updates.js"
Cohesion: 0.47
Nodes (4): apply(), watch(), close(), fail()

### Community 179 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), drag(), js()

### Community 180 - "main"
Cohesion: 0.67
Nodes (6): main(), call(), check(), click(), frame(), js()

### Community 181 - "main"
Cohesion: 0.47
Nodes (5): main(), do_GET(), do_POST(), runner(), test_origin()

### Community 182 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), js(), wait_for()

### Community 183 - "project_file_summary_dom.cjs"
Cohesion: 0.33
Nodes (4): assert, fs, {JSDOM}, test

### Community 189 - "run.sh"
Cohesion: 0.50
Nodes (4): LANG, LC_ALL, run.sh script, usage()

### Community 191 - "interface"
Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 193 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 194 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), click(), js(), ready()

### Community 195 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), click(), drag(), js()

### Community 196 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 197 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 199 - "Arena hearing workbench"
Cohesion: 0.50
Nodes (3): Arena hearing workbench, Support and opposition side placards, Arena stock library and frozen hearing indexes

### Community 200 - "News API and workbench reference"
Cohesion: 0.50
Nodes (4): Self-hosted Swagger API documentation, News API and workbench reference, Source-provided tags separate from Channels and Wiki categories, Wiki frozen graph versions and root coverage

### Community 201 - "Historical price and time node-size lens"
Cohesion: 0.50
Nodes (3): Wiki forest coverage uses complete target revisions, Historical price and time node-size lens, Shared time and price-chart viewport

### Community 203 - "Saved Chat and stopped annual research 20261120"
Cohesion: 0.50
Nodes (4): Checkpoint limitation 20261116, NVDA annual acquisition 20261120, Saved Chat and stopped annual research 20261120, Three NVDA tree workers 20261120

### Community 205 - "run_l1_bdd.sh"
Cohesion: 0.67
Nodes (3): PYTHONPATH, run_group(), run_l1_bdd.sh script

## Knowledge Gaps
- **147 isolated node(s):** `LANG`, `LC_ALL`, `PYTHONPATH`, `English document and news dataflow navigation`, `繁中文件與新聞資料流導覽` (+142 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1435 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **58 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Fixture, production, model and visual evidence boundaries` connect `pathlib` to `arena_user_journeys.cjs`, `browser_projects.py`, `Regression and historical acceptance records`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Are the 25 inferred relationships involving `WikiService` (e.g. with `UnixConnection` and `Research`) actually correct?**
  _`WikiService` has 25 INFERRED edges - model-reasoned connections that need verification._
- **What connects `LANG`, `LC_ALL`, `PYTHONPATH` to the rest of the system?**
  _147 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pathlib` be split into smaller, more focused modules?**
  _Cohesion score 0.06015037593984962 - nodes in this community are weakly interconnected._
- **Why does `Reported isolated suites, 35 Chromium checks and one authorized model sample` connect `Full-scope relations and usable time-aware evidence contract` to `tempfile`, `deduplicate`, `encode`, `project_exploration.cjs`, `test_progressive_relations.cjs`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `wiki-view.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05708460754332314 - nodes in this community are weakly interconnected._
- **Why does `Parallel tree workers and transactional segment checkpoints` connect `validate_proposal` to `pathlib`, `wiki-view.js`, `Wiki maintenance runtime`, `service.mjs`, `store.py`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._