# Graph Report - stocknexus-wiki  (2026-12-11)

## Corpus Check
- Large corpus: 502 files · ~265,631 words. Semantic extraction will be expensive (many Claude tokens). Consider running on a subfolder.

## Summary
- 4702 nodes · 13368 edges · 235 communities (178 shown, 57 thin omitted)
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 1362 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0da8e76c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pathlib
- wiki-view.js
- Projects
- compiler.py
- os
- service.mjs
- spec/PROJECT_MAP.md
- ref_node_assert
- now
- projects.js
- hashlib
- tempfile
- browser_projects.py
- json
- proposal
- math
- docker_launch.py
- deduplicate
- project_graph.py
- mount
- ref_jsdom
- ref_node_fs
- encode
- providers.py
- WikiService
- WikiStore
- Store
- arena_user_journeys.cjs
- app.js
- .plan
- Current state chronology
- row
- arena.mjs
- GraphRepository
- atlas
- datetime
- document-preview.js
- project_compile.py
- User-confirmed development preferences
- guide/README.md
- docs/guide/README.en.md
- Regression and historical acceptance records
- storage_paths.py
- ResearchTests
- README.zh-TW.md
- server.mjs
- test_progressive_relations.cjs
- .test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote
- arena.test.mjs
- document_evidence.py
- spec/references/operation-guide.md
- test_stream.cjs
- store.py
- ProjectWorkflow
- .save
- docking.js
- WikiTests
- merge_data.py
- Full-scope relations and usable time-aware evidence contract
- view_sync.py
- README.md
- test_graph_failure.cjs
- normalize_request
- mount
- DocumentJobs
- HTTPTests
- argparse
- rebuild
- arena.js
- research-view.js
- verify.mjs
- refreshFocus
- resolve
- explorer-ui.js
- Contextual Chat session and UI command architecture
- Wiki maintenance runtime
- Reusable web visualization methods
- initializeGraph
- timeline.js
- article
- mount
- graph-view.js
- graph_payload
- test_time_lens.cjs
- test_presentation.cjs
- main
- test_graph_view.cjs
- test_time_focus.cjs
- WorkbenchTests
- price-chart.test.cjs
- test_exploration.cjs
- test_graph_performance.cjs
- test_interaction.cjs
- wiki_data_audit.py
- arena_performance.test.cjs
- interaction.js
- re
- test_source_panel.cjs
- ClassificationBatchTests
- test_dates.cjs
- glow.js
- handle
- browser_project_live.cjs
- renderTimeline
- initFloatingPanel
- time-lens.js
- guide.js
- workspace.py
- project_uploads_dom.cjs
- test_sticky.cjs
- arena-motion.js
- init
- init
- prepare_arena_sprites.cjs
- document_records.py
- ProjectWorkQueue
- test_relation_settings.cjs
- .do_POST
- view
- arena-models.js
- Main docs Pages publication
- specification
- view.js
- Page
- APIContractTests
- DocumentImportTests
- arena-panels.js
- initHeaderResize
- create
- credentials.py
- View-first relation preview and deferred completion
- arena_ui.cjs
- project_wiki_mode_dom.cjs
- research_workbench_dom.cjs
- test_glow_sync.cjs
- create
- arena-shell.js
- i18n.js
- test_arena_models.py
- document_scope_dom.cjs
- OperationGuideTests
- test_timeline.cjs
- focusRoot
- arena-characters.js
- relation-settings.js
- init
- initWindow
- create
- Historical L2 implementation proposal
- wiki_trace_report.py
- adaptive_poll.cjs
- arena_controls.cjs
- main
- project_graph_failure_dom.cjs
- Element
- Project workbench and project dropdown
- background-tasks.js
- document-shell.js
- create
- error
- browser_live_research_availability.py
- main
- main
- l1_range_bdd.cjs
- test_render_budget.cjs
- test_search_draft.cjs
- wiki_polling_dom.cjs
- saveSnapshot
- arena-updates.js
- Latest deployment verification 20261210
- arena_board_language_dom.cjs
- arena_drag_constraints.cjs
- main
- main
- main
- project_file_summary_dom.cjs
- spec_graph_dom.cjs
- Vector
- Element
- run.sh
- create_server
- interface
- main
- main
- main
- main
- main
- price-lens.test.cjs
- Color
- News API and workbench reference
- News 3D recovery without timeline fallback
- Saved Chat and stopped annual research 20261120
- arena_motion.test.cjs
- run_l1_bdd.sh
- ArenaModelAcceptance
- test_key_persistence.cjs
- TerminalTests
- workspace.js
- Exact original passages and revision-pinned document citations
- Authorized smoke reset 20261109
- ArenaStreamTests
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
- `lookup()` --indirect_call--> `record()`  [INFERRED]
  chat/arena.mjs → tests/chat-research-bdd-bridge.mjs
- `git()` --indirect_call--> `root()`  [INFERRED]
  scripts/spec_graph.py → news_atlas/wiki/trace.py
- `Saved L2 snapshots and current observations have different time semantics` --semantically_similar_to--> `Recent evidence versus historical context and unavailable forecasts`  [INFERRED] [semantically similar]
  skills/stocknexus-research-api/references/routes.md → spec/CHAT_RESEARCH_BDD.md
- `Document multilevel exploration and Agent context` --semantically_similar_to--> `Project multilevel exploration and Agent scope`  [INFERRED] [semantically similar]
  dist/projects.html → CONTEXT.md
- `Document processing shared worker pool` --semantically_similar_to--> `Project shared worker pool`  [INFERRED] [semantically similar]
  dist/projects.html → CONTEXT.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Explicit Project document graph, independent L1, pinned L2 and contextual discussion** — readme_explicit_document_graph_update, readme_independent_project_l1, readme_project_l2_pinned_news_publications, readme_document_exploration_and_agent_scope [EXTRACTED 1.00]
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

## Communities (235 total, 57 thin omitted)

### Community 1 - "wiki-view.js"
Cohesion: 0.06
Nodes (103): act(), activity(), alignedInstrument(), api(), applyState(), browse(), buttonAction(), categoryDetail() (+95 more)

### Community 2 - "Projects"
Cohesion: 0.06
Nodes (18): ProjectCompiler, copy_content(), differences(), relative(), scan(), HostFolders, Projects, HostFolderBDD (+10 more)

### Community 3 - "compiler.py"
Cohesion: 0.05
Nodes (34): adjacency_index(), trace(), select(), without_tags(), bounded_groups(), cached_market(), graph_options(), root_groups() (+26 more)

### Community 4 - "os"
Cohesion: 0.07
Nodes (27): main(), manage(), prerequisites(), host_checks(), read_key(), call(), js(), wait() (+19 more)

### Community 5 - "service.mjs"
Cohesion: 0.04
Nodes (48): createDocumentSegmenter(), schema, createHistory(), fail(), modelCatalog(), readModels(), WIKI_DEFAULT_MODEL, hostFolders() (+40 more)

### Community 6 - "spec/PROJECT_MAP.md"
Cohesion: 0.02
Nodes (58): ../data/README.md, ../docs/API.md, ../graphify-out/spec-graph.html, ../README.md, .atlas-storage.json, ai-dev-experience-preferences.md, API.md, ARCHITECTURE.md (+50 more)

### Community 7 - "ref_node_assert"
Cohesion: 0.05
Nodes (52): assert, {chromium}, fs, {spawn}, assert, assert, {chromium}, fs (+44 more)

### Community 8 - "now"
Cohesion: 0.08
Nodes (32): history_store(), pin_news(), ProjectResearch, read(), edit(), seed(), save(), candidates() (+24 more)

### Community 9 - "projects.js"
Cohesion: 0.07
Nodes (71): action(), api(), attach(), refresh(), baseEdgeColor(), bindPicker(), browseFolder(), changeViewPreferences() (+63 more)

### Community 10 - "hashlib"
Cohesion: 0.06
Nodes (35): handle(), local_peer(), UnixConnection, handle(), service(), bookmarks(), extract_pdf(), identity() (+27 more)

### Community 11 - "tempfile"
Cohesion: 0.06
Nodes (36): main(), main(), Browser, main(), main(), do_GET(), generate(), main() (+28 more)

### Community 12 - "browser_projects.py"
Cohesion: 0.08
Nodes (42): main(), do_GET(), runner(), main(), do_POST(), main(), do_GET(), do_POST() (+34 more)

### Community 13 - "json"
Cohesion: 0.06
Nodes (27): annotate(), _classification(), classify(), _classify(), definitions(), version(), build_cached(), _connect() (+19 more)

### Community 14 - "proposal"
Cohesion: 0.06
Nodes (36): WikiBridgeError, runner(), runner(), runner(), runner(), wiki_run(), runner(), runner() (+28 more)

### Community 15 - "math"
Cohesion: 0.09
Nodes (45): apply_map(), maps(), uv_project(), box(), curve(), cylinder(), ellipsoid(), finish() (+37 more)

### Community 16 - "docker_launch.py"
Cohesion: 0.07
Nodes (29): check_host_ready(), configure_tailscale(), containers(), enable_tailscale(), json_run(), main(), marker_path(), merge_help() (+21 more)

### Community 17 - "deduplicate"
Cohesion: 0.07
Nodes (22): relations_for(), build_relations(), _build_relations(), evaluate(), take(), deduplicate(), title_tokens(), stream() (+14 more)

### Community 18 - "project_graph.py"
Cohesion: 0.07
Nodes (24): Spec Graph HTML evidence-reading template, changed_sources(), display_hashes(), ensure_interpreter(), main(), maintain(), scan(), status() (+16 more)

### Community 19 - "mount"
Cohesion: 0.07
Nodes (52): Arena hearing workbench, dispose(), evidence(), finishMaterials(), galaxy(), draw(), invalidate(), zoom() (+44 more)

### Community 20 - "ref_jsdom"
Cohesion: 0.04
Nodes (35): assert, fs, {JSDOM}, test, assert, fs, {JSDOM}, {test} (+27 more)

### Community 21 - "ref_node_fs"
Cohesion: 0.04
Nodes (37): createWikiTrace(), {chromium}, forms, fs, out, path, root, assert (+29 more)

### Community 22 - "encode"
Cohesion: 0.07
Nodes (23): prune(), assignments(), classification_batch(), pack(), enqueue(), enrich(), groups(), InvalidBatch (+15 more)

### Community 23 - "providers.py"
Cohesion: 0.07
Nodes (18): instant(), load(), measurements(), acquire(), Budget, fetch(), in_range(), massive_window() (+10 more)

### Community 24 - "WikiService"
Cohesion: 0.07
Nodes (6): WikiService, signature(), AgentWorkflowTests, publish(), ArenaGatewayTests, ContextTests

### Community 25 - "WikiStore"
Cohesion: 0.08
Nodes (12): enqueue(), plan_relations(), publish_file(), migrate(), WikiStore, content(), label(), timed() (+4 more)

### Community 26 - "Store"
Cohesion: 0.10
Nodes (11): _copy_rows(), mark_stock(), migrate_graph(), assign(), ticker_name(), Store, ChannelTests, RegionTests (+3 more)

### Community 27 - "arena_user_journeys.cjs"
Cohesion: 0.06
Nodes (31): assert, {chromium}, court(), {createHash}, fs, helpers, journeys, navigation() (+23 more)

### Community 28 - "app.js"
Cohesion: 0.05
Nodes (40): activeTrace, articles, autoQuerySymbol, basePayload, candidateTrace, categoryTrace, channelCatalog, channelDefinitions (+32 more)

### Community 29 - ".plan"
Cohesion: 0.15
Nodes (5): FairnessTests, runner(), runner(), ForestTests, checked()

### Community 30 - "Current state chronology"
Cohesion: 0.05
Nodes (24): Arena asset selection 20261128, Arena measured journeys 20261201, Arena placards and graph freshness 20261210, Clothed plush sprites 20261129, Codex bridge and real PDF research 20261206, Cosmos concept correction 20261129, Cross computer delivery 20261206, Cross machine merge and Wiki reading 20261118 (+16 more)

### Community 31 - "row"
Cohesion: 0.15
Nodes (5): run(), MergeDataTests, row(), WikiHTTPTests, RetentionTests

### Community 32 - "arena.mjs"
Cohesion: 0.15
Nodes (35): bad(), ballot(), benches, createArena(), accessed(), cancel(), close(), event() (+27 more)

### Community 33 - "GraphRepository"
Cohesion: 0.12
Nodes (7): GraphRepository, main(), js(), wait(), GraphStorageTests, MergeComparisonTests, runner()

### Community 34 - "atlas"
Cohesion: 0.06
Nodes (34): build, cap_drop, environment, image, logging, ports, read_only, restart (+26 more)

### Community 35 - "datetime"
Cohesion: 0.13
Nodes (20): evidence_packet(), archived_sources(), include_news(), include_wiki(), source(), library(), news_book(), topic_clues() (+12 more)

### Community 36 - "document-preview.js"
Cohesion: 0.15
Nodes (32): activeDocument(), addExtracted(), changed(), extract(), follow(), jobRequest(), loadModels(), members() (+24 more)

### Community 37 - "project_compile.py"
Cohesion: 0.11
Nodes (16): build(), evidence(), extract(), store_for(), atomic(), candidates(), batches(), Graph (+8 more)

### Community 38 - "User-confirmed development preferences"
Cohesion: 0.09
Nodes (20): User-confirmed development preferences, Application architecture and module ownership, Graph and research calculation definitions, Wiki forest coverage uses complete target revisions, Graphify-first access and legacy CodeGraph guide, Cross-machine database union and conflict preservation, Article identity and distinct persistence lifecycles, Request-scoped stock database routing (+12 more)

### Community 39 - "guide/README.md"
Cohesion: 0.07
Nodes (8): /guide/, dataflow-en.html, dataflow.html, docs/, index.html, media/dataflow.svg, source/, source/dataflow.json

### Community 40 - "docs/guide/README.en.md"
Cohesion: 0.07
Nodes (12): docs/guide/media/, /guide/, /guide/en.html, dataflow-en.html, dataflow.html, docs/, en/, en.html (+4 more)

### Community 41 - "Regression and historical acceptance records"
Cohesion: 0.11
Nodes (14): Validated document JSONL handoff, HTTP API ownership and operation contracts, Progressive Project publication API, Dated implementation and verification history, Versioned document collections and PDF preparation, Historical NVDA annual research controller handoff, Historical Project research pool and isolation contract, Historical integration of Project into the shared News workbench (+6 more)

### Community 42 - "storage_paths.py"
Cohesion: 0.10
Nodes (13): import_records(), main(), ancestor(), choose_path(), copy_verified(), copy_file(), disk_candidates(), walk() (+5 more)

### Community 43 - "ResearchTests"
Cohesion: 0.17
Nodes (3): ResearchTests, runner(), runner()

### Community 44 - "README.zh-TW.md"
Cohesion: 0.08
Nodes (8): docs/API.md, docs/media/stocknexus-architecture-zh-TW.png, skills/stocknexus-document-import/, spec/DATA_MERGE.md, spec/DOCUMENT_IMPORT.md, spec/PROJECT_MAP.md, spec/RESEARCH_LAYERS.md, spec/RUNTIME.md

### Community 45 - "server.mjs"
Cohesion: 0.09
Nodes (25): server, tools, dependencies, @modelcontextprotocol/sdk@^1.27.1, @openai/codex@0.166.0, @openai/codex-sdk@0.166.0, engines, node (+17 more)

### Community 46 - "test_progressive_relations.cjs"
Cohesion: 0.06
Nodes (25): Reported isolated suites, 35 Chromium checks and one authorized model sample, assert, context, edges, fs, nodes, test, vm (+17 more)

### Community 47 - ".test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote"
Cohesion: 0.11
Nodes (12): DocumentScenarios, revise(), thesis(), joint(), L1Scenario, MemoryScenarios, corroborate(), revise() (+4 more)

### Community 48 - "arena.test.mjs"
Cohesion: 0.11
Nodes (20): accountEnv(), claudeAccess(), cliReply(), createArenaAdapters(), catalog(), turn(), exec, executable() (+12 more)

### Community 49 - "document_evidence.py"
Cohesion: 0.15
Nodes (14): groups(), workload(), process(), lane(), running(), state(), admitted(), emit() (+6 more)

### Community 50 - "spec/references/operation-guide.md"
Cohesion: 0.10
Nodes (19): docs/guide/, /api/, .archify/dataflow-operation-guide-20261209-142310/, /guide/, BDD bilingual position preservation, BDD dataflow node navigation, BDD dialog keyboard restoration, BDD offline use (+11 more)

### Community 51 - "test_stream.cjs"
Cohesion: 0.07
Nodes (14): Provider tags remain separate from News and Wiki classifications, Background search identity follows the submitted ticker, article, assert, context, data, document, Element (+6 more)

### Community 52 - "store.py"
Cohesion: 0.12
Nodes (12): instant(), load(), known(), membership(), consolidate(), keywords(), same_proposition(), timestamp() (+4 more)

### Community 53 - "ProjectWorkflow"
Cohesion: 0.11
Nodes (3): ProjectWorkflow, semantic(), delayed()

### Community 54 - ".save"
Cohesion: 0.15
Nodes (10): Batch, search_source(), contiguous(), dates(), search(), OfflineSearchTests, CacheTests, acquire() (+2 more)

### Community 55 - "docking.js"
Cohesion: 0.18
Nodes (23): branch(), changed(), clear(), finish(), floatFromSlot(), hit(), init(), restore() (+15 more)

### Community 56 - "WikiTests"
Cohesion: 0.16
Nodes (3): WikiTests, run(), late()

### Community 57 - "merge_data.py"
Cohesion: 0.20
Nodes (22): news_snapshot(), _source_snapshot(), folder_name(), view_revision_triggers(), archive(), auto_row(), aux(), busy() (+14 more)

### Community 58 - "Full-scope relations and usable time-aware evidence contract"
Cohesion: 0.10
Nodes (17): Rule-based Channel editor, article detail and JSON Schema inspector, Movable resizable source tools and time/price curve editor, Global evidence asset versions: app, view-relations and wiki-view 20261210-global-evidence, Graph text search, Top N roots, source grouping and independent GPU display budget, News search form: ticker, UTC dates, Google/Yahoo/Massive and private key preferences, Relation controls separate exploration thresholds from rule recomputation, Snapshot/export controls and separate node/calculation/render/status counters, Timeline and 3D recovery interface retain news and relation access (+9 more)

### Community 59 - "view_sync.py"
Cohesion: 0.12
Nodes (9): compact_jobs(), disk_stamp(), graph_delta(), graph_epoch(), GraphViews, manifest(), migrate_view_revision(), view_state() (+1 more)

### Community 60 - "README.md"
Cohesion: 0.08
Nodes (8): docs/API.md, docs/media/stocknexus-architecture-en.png, skills/stocknexus-document-import/, spec/DATA_MERGE.md, spec/DOCUMENT_IMPORT.md, spec/PROJECT_MAP.md, spec/RESEARCH_LAYERS.md, spec/RUNTIME.md

### Community 61 - "test_graph_failure.cjs"
Cohesion: 0.08
Nodes (9): assert, context, Element, elements, fs, get(), logs, stays3D() (+1 more)

### Community 62 - "normalize_request"
Cohesion: 0.11
Nodes (7): normalize_request(), retain_known_edges(), search_events(), work(), ProgressiveSearchTests, InputTests, SourceWorkflowTests

### Community 63 - "mount"
Cohesion: 0.15
Nodes (21): mount(), action(), board(), changed(), home(), key(), mount(), aim() (+13 more)

### Community 64 - "DocumentJobs"
Cohesion: 0.23
Nodes (6): DocumentJobs, manifests(), DocumentJobTests, bridge(), interrupted(), cancel_during_call()

### Community 65 - "HTTPTests"
Cohesion: 0.14
Nodes (8): generate(), generate(), served_document(), image(), script(), stylesheet(), HTTPTests, __init__()

### Community 66 - "argparse"
Cohesion: 0.16
Nodes (13): main(), main(), main(), convert(), identity(), main(), call(), check() (+5 more)

### Community 67 - "rebuild"
Cohesion: 0.19
Nodes (23): date(), deleteChannel(), el(), evidenceText(), loadChannels(), loadSnapshots(), rebuild(), reclassifyCurrent() (+15 more)

### Community 68 - "arena.js"
Cohesion: 0.21
Nodes (21): adapterMenu(), admit(), card(), citations(), drag(), drawConnections(), drawPalette(), drawSeats() (+13 more)

### Community 69 - "research-view.js"
Cohesion: 0.25
Nodes (22): api(), availability(), availabilityMessage(), availabilityOnce(), busyReason(), clearTip(), explain(), finishProgress() (+14 more)

### Community 70 - "verify.mjs"
Cohesion: 0.16
Nodes (13): atlasFrame(), directionIndex(), positiveInteger(), sampleFrame(), stepHeading(), wrap(), clipToCss(), latestRequestGate() (+5 more)

### Community 71 - "refreshFocus"
Cohesion: 0.14
Nodes (21): acceptSearchGraph(), acquireRoot(), clearFocus(), clearGraphSelection(), fitNews(), focusTraceCache, newsVisible(), previewTraceCache (+13 more)

### Community 72 - "resolve"
Cohesion: 0.21
Nodes (6): handle(), snapshot(), label(), resolve(), ResearchWorkspaces, runner()

### Community 73 - "explorer-ui.js"
Cohesion: 0.12
Nodes (15): arrowStep(), bindWindowDrag(), end(), travel(), fitPoint(), icon(), initKey(), initSearch() (+7 more)

### Community 74 - "Contextual Chat session and UI command architecture"
Cohesion: 0.12
Nodes (9): hide(), schedule(), show(), Read-only context resource routes, Cache-only research API skill, Contextual Chat session and UI command architecture, Owner-scoped persistent Chat conversation history, Research Chat evidence-chain BDD (+1 more)

### Community 75 - "Wiki maintenance runtime"
Cohesion: 0.13
Nodes (8): Architecture illustration provenance, Bilingual README architecture figures, Proposed bitemporal evidence and immutable forecast contract, November 4 read-only Temporal Wiki readiness audit, Temporal research implementation roadmap and evidence gates, Historical Temporal Wiki design validation evidence, Temporal Wiki research design, Wiki maintenance runtime

### Community 76 - "Reusable web visualization methods"
Cohesion: 0.19
Nodes (13): Graph and Arena ownership lookup, Evidence-sealed Information Debate Arena, Protocol 3 partial seating and later reviewer admission, Bilingual For / Against side placards, Graph failure diagnosis and BDD, Explorable graph architecture method, Graph glow and rendering method, Reusable web visualization methods (+5 more)

### Community 77 - "initializeGraph"
Cohesion: 0.20
Nodes (19): act(), applyMode(), disposeGraph(), edgeKey(), highlightTarget(), initializeGraph(), isSeparate(), rememberNetwork() (+11 more)

### Community 78 - "timeline.js"
Cohesion: 0.20
Nodes (17): day(), density(), filter(), layout(), profileGain(), range(), relationPriority(), render() (+9 more)

### Community 79 - "article"
Cohesion: 0.20
Nodes (10): dispatch(), validate_custom(), article(), canonical_url(), timestamp(), edition(), validate_region(), validate_edges() (+2 more)

### Community 80 - "mount"
Cohesion: 0.22
Nodes (13): graph(), add(), addSource(), layout(), mount(), drawChat(), drawGalaxy(), flash() (+5 more)

### Community 81 - "graph-view.js"
Cohesion: 0.19
Nodes (12): createTraceCache(), filterEdges(), groups(), mergeTags(), renderLimit(), renderSlice(), select(), settings() (+4 more)

### Community 82 - "graph_payload"
Cohesion: 0.23
Nodes (7): graph_payload(), key(), merge(), overlay(), parse(), validate(), SourceTags

### Community 83 - "test_time_lens.cjs"
Cohesion: 0.11
Nodes (14): assert, attached, camera, config, control, custom, dates, els (+6 more)

### Community 84 - "test_presentation.cjs"
Cohesion: 0.11
Nodes (15): assert, camera, controls, ctl, data, g, graph, handlers (+7 more)

### Community 85 - "main"
Cohesion: 0.21
Nodes (4): main(), js(), wait(), WikiNewsCatalogTests

### Community 86 - "test_graph_view.cjs"
Cohesion: 0.12
Nodes (15): annual, article(), assert, before, both, dated(), hidden, payload (+7 more)

### Community 87 - "test_time_focus.cjs"
Cohesion: 0.12
Nodes (14): assert, bounds, container, defs, doc, filtered, focus, forest (+6 more)

### Community 88 - "WorkbenchTests"
Cohesion: 0.21
Nodes (5): WorkbenchTests, run(), run(), run(), run()

### Community 89 - "price-chart.test.cjs"
Cohesion: 0.16
Nodes (13): colors(), init(), align(), paint(), model(), zoom(), assert, bars (+5 more)

### Community 90 - "test_exploration.cjs"
Cohesion: 0.12
Nodes (14): articles, assert, before, edges, forest, form, layout, memory (+6 more)

### Community 91 - "test_graph_performance.cjs"
Cohesion: 0.12
Nodes (15): assert, before, cache, capped, context, dense, edges, first (+7 more)

### Community 92 - "test_interaction.cjs"
Cohesion: 0.12
Nodes (13): assert, changes, controls, ctl, element, focus, graph, handlers (+5 more)

### Community 93 - "wiki_data_audit.py"
Cohesion: 0.20
Nodes (6): audit(), citations(), fail(), read(), main(), WikiDataAuditTests

### Community 94 - "arena_performance.test.cjs"
Cohesion: 0.16
Nodes (5): create(), acquire(), trim(), assert, test

### Community 95 - "interaction.js"
Cohesion: 0.24
Nodes (13): adaptiveRadius(), attach(), down(), end(), location(), move(), pick(), project() (+5 more)

### Community 96 - "re"
Cohesion: 0.25
Nodes (9): explore(), filter_graph(), graph_input(), rank_roots(), settings(), timeline(), mention(), terms() (+1 more)

### Community 97 - "test_source_panel.cjs"
Cohesion: 0.16
Nodes (9): build(), assert, before, separate(), {ui,$,drag}, assert, expanded, f (+1 more)

### Community 98 - "ClassificationBatchTests"
Cohesion: 0.30
Nodes (6): ClassificationBatchTests, runner(), runner(), runner(), succeed(), runner()

### Community 99 - "test_dates.cjs"
Cohesion: 0.23
Nodes (10): init(), bounds(), paint(), refresh(), setMode(), quickRange(), assert, elements (+2 more)

### Community 100 - "glow.js"
Cohesion: 0.19
Nodes (9): appearance(), attach(), draw(), renderWithGlow(), level(), settings(), assert, first (+1 more)

### Community 101 - "handle"
Cohesion: 0.25
Nodes (4): handle(), ChatBoundaryTests, Fake, TailscaleChatTests

### Community 102 - "browser_project_live.cjs"
Cohesion: 0.18
Nodes (11): assert, {chromium}, fs, openWiki(), path, reportPath, save(), snapshot() (+3 more)

### Community 103 - "renderTimeline"
Cohesion: 0.27
Nodes (13): attachGraphBehaviors(), displaySizeBounds(), layoutTimeBar(), positionPreview(), previewBucket(), renderTimeline(), setHovered(), sizeBounds() (+5 more)

### Community 104 - "initFloatingPanel"
Cohesion: 0.29
Nodes (13): initFloatingPanel(), activate(), constrain(), defaultPoint(), fold(), labels(), layout(), minimize() (+5 more)

### Community 105 - "time-lens.js"
Cohesion: 0.28
Nodes (12): attach(), refresh(), render(), curve(), depthScale(), init(), begin(), change() (+4 more)

### Community 106 - "guide.js"
Cohesion: 0.26
Nodes (11): English document and news dataflow navigation, English full-page and magnified-control tour, captures, flow(), languageLinks(), rectangle(), render(), route() (+3 more)

### Community 107 - "workspace.py"
Cohesion: 0.33
Nodes (5): handle(), path(), read(), save(), WorkspaceTests

### Community 108 - "project_uploads_dom.cjs"
Cohesion: 0.17
Nodes (8): assert, file(), fixture(), fs, {JSDOM}, {test}, tick(), until()

### Community 109 - "test_sticky.cjs"
Cohesion: 0.17
Nodes (10): assert, controls, ctl, emitted, focus, graph, handlers, idle (+2 more)

### Community 110 - "arena-motion.js"
Cohesion: 0.24
Nodes (6): heightAt(), initialLayout(), layout(), layoutSteps(), route(), safePlacement()

### Community 111 - "init"
Cohesion: 0.24
Nodes (7): clock(), quality(), init(), apply(), busy(), cancel(), paint()

### Community 112 - "init"
Cohesion: 0.35
Nodes (11): blend(), init(), changed(), fingerprint(), load(), paint(), schedule(), parts() (+3 more)

### Community 113 - "prepare_arena_sprites.cjs"
Cohesion: 0.17
Nodes (10): {chromium}, crypto, forms, fs, http, out, path, root (+2 more)

### Community 114 - "document_records.py"
Cohesion: 0.32
Nodes (8): node_id(), read_records(), slug(), string(), validate(), check_files(), check_hierarchy(), main()

### Community 116 - "test_relation_settings.cjs"
Cohesion: 0.17
Nodes (9): a, assert, b, base, elements, group, isolate, memory (+1 more)

### Community 117 - ".do_POST"
Cohesion: 0.29
Nodes (3): capabilities(), Handler, CosmosAcceptance

### Community 118 - "view"
Cohesion: 0.31
Nodes (11): able(), api(), checkAdapters(), closeBoard(), history(), paintBoard(), readiness(), selectStock() (+3 more)

### Community 119 - "arena-models.js"
Cohesion: 0.22
Nodes (5): Shared Arena plush-character motion preview, actor(), characters(), contactShadow(), load()

### Community 120 - "Main docs Pages publication"
Cohesion: 0.22
Nodes (3): docs/.nojekyll, docs/.nojekyll, docs/.nojekyll

### Community 121 - "specification"
Cohesion: 0.29
Nodes (8): arr(), obj(), ref(), specification(), convert(), operation(), param(), string()

### Community 122 - "view.js"
Cohesion: 0.51
Nodes (10): activeEdges(), button(), draw(), el(), evidence(), render(), scope(), search() (+2 more)

### Community 125 - "DocumentImportTests"
Cohesion: 0.35
Nodes (3): DocumentImportTests, run(), validate()

### Community 126 - "arena-panels.js"
Cohesion: 0.33
Nodes (6): announce(), finish(), move(), onFinish(), onMove(), place()

### Community 127 - "initHeaderResize"
Cohesion: 0.31
Nodes (8): frameBrand(), initHeaderResize(), finish(), fitRows(), refresh(), render(), save(), initResize()

### Community 128 - "create"
Cohesion: 0.33
Nodes (8): applyDelta(), create(), catalog(), graph(), snapshot(), remember(), share(), state()

### Community 129 - "credentials.py"
Cohesion: 0.31
Nodes (6): forget_key(), key_path(), load_key(), save_key(), validate_key(), CredentialsTests

### Community 131 - "arena_ui.cjs"
Cohesion: 0.20
Nodes (5): assert, fs, {JSDOM}, {randomUUID}, test

### Community 132 - "project_wiki_mode_dom.cjs"
Cohesion: 0.20
Nodes (4): assert, fs, {JSDOM}, test

### Community 133 - "research_workbench_dom.cjs"
Cohesion: 0.22
Nodes (6): assert, fs, {JSDOM}, {test}, tick(), until()

### Community 134 - "test_glow_sync.cjs"
Cohesion: 0.20
Nodes (7): assert, camera, canvas, graph, layer, renderer, scene

### Community 135 - "create"
Cohesion: 0.33
Nodes (5): create(), clear(), interval(), run(), schedule()

### Community 136 - "arena-shell.js"
Cohesion: 0.31
Nodes (4): activate(), fit(), leave(), markMode()

### Community 137 - "i18n.js"
Cohesion: 0.36
Nodes (6): refresh(), setLanguage(), start(), t(), termLabel(), translateNode()

### Community 139 - "document_scope_dom.cjs"
Cohesion: 0.28
Nodes (8): assert, fixture(), fs, {JSDOM}, read(), {test}, tick(), until()

### Community 141 - "test_timeline.cjs"
Cohesion: 0.22
Nodes (7): assert, byId, defs, filtered, result, view, zones

### Community 142 - "focusRoot"
Cohesion: 0.50
Nodes (8): edgeLight(), edgeStyle(), focusRoot(), glowState(), graphHasHighlight(), graphTrace(), linkColor(), nodeColor()

### Community 143 - "arena-characters.js"
Cohesion: 0.43
Nodes (6): play(), render(), stop(), tick(), update(), wake()

### Community 144 - "relation-settings.js"
Cohesion: 0.43
Nodes (7): evidence(), explain(), tooltip(), content(), hide(), show(), display()

### Community 145 - "init"
Cohesion: 0.46
Nodes (7): init(), finish(), limits(), persist(), refresh(), schedule(), set()

### Community 146 - "initWindow"
Cohesion: 0.43
Nodes (7): initWindow(), display(), finish(), labels(), persist(), place(), placeIcon()

### Community 147 - "create"
Cohesion: 0.43
Nodes (6): create(), draw(), interval(), navigate(), update(), zoom()

### Community 148 - "Historical L2 implementation proposal"
Cohesion: 0.29
Nodes (5): Historical L2 implementation proposal, Proposed QueryRun and SavedLens distinction, Proposed multi-axis Taxonomy, Proposed snapshot-consistent EvidenceBundle, Proposed L2 acceptance scenarios A01–A24

### Community 150 - "adaptive_poll.cjs"
Cohesion: 0.29
Nodes (7): assert, fixture(), advance(), flush(), fs, {JSDOM}, {test}

### Community 151 - "arena_controls.cjs"
Cohesion: 0.29
Nodes (7): assert, court(), fs, {JSDOM}, {randomUUID}, test, tick()

### Community 152 - "main"
Cohesion: 0.75
Nodes (8): main(), call(), check(), click(), drag_element(), js(), measure_feedback(), slow_action()

### Community 153 - "project_graph_failure_dom.cjs"
Cohesion: 0.25
Nodes (4): assert, fs, {JSDOM}, test

### Community 155 - "Project workbench and project dropdown"
Cohesion: 0.29
Nodes (7): Project multilevel exploration and Agent scope, Project shared worker pool, Document multilevel exploration and Agent context, Project-only L1 classification, Project L2 pinned news references, Project workbench and project dropdown, Document processing shared worker pool

### Community 156 - "background-tasks.js"
Cohesion: 0.48
Nodes (5): draw(), line(), poll(), remove(), set()

### Community 157 - "document-shell.js"
Cohesion: 0.62
Nodes (6): hide(), mark(), mount(), selector(), show(), sync()

### Community 158 - "create"
Cohesion: 0.38
Nodes (5): create(), idle(), remember(), run(), tooltip()

### Community 159 - "error"
Cohesion: 0.67
Nodes (6): api(), error(), load(), paint(), refreshHistory(), showReport()

### Community 161 - "browser_live_research_availability.py"
Cohesion: 0.71
Nodes (5): call(), choose_stock(), click(), js(), wait()

### Community 162 - "main"
Cohesion: 0.62
Nodes (7): main(), choose(), click(), input_event(), js(), measure(), wait()

### Community 163 - "main"
Cohesion: 0.57
Nodes (7): main(), call(), check(), click(), frame(), js(), settle()

### Community 164 - "l1_range_bdd.cjs"
Cohesion: 0.33
Nodes (6): assert, fs, {JSDOM}, {test}, tick(), until()

### Community 165 - "test_render_budget.cjs"
Cohesion: 0.29
Nodes (6): articles, assert, ids, payload, relations, slice

### Community 166 - "test_search_draft.cjs"
Cohesion: 0.29
Nodes (5): assert, draft, memory, {$,range}, reloaded

### Community 167 - "wiki_polling_dom.cjs"
Cohesion: 0.33
Nodes (6): advance(), assert, flush(), fs, {JSDOM}, {test}

### Community 168 - "saveSnapshot"
Cohesion: 0.40
Nodes (6): handleEvent(), paintProgress(), saveSnapshot(), syncSnapshotButton(), syncSourceColors(), updateDB()

### Community 169 - "arena-updates.js"
Cohesion: 0.47
Nodes (4): apply(), watch(), close(), fail()

### Community 171 - "arena_board_language_dom.cjs"
Cohesion: 0.33
Nodes (3): assert, fs, {JSDOM}

### Community 172 - "arena_drag_constraints.cjs"
Cohesion: 0.33
Nodes (3): assert, {chromium}, path

### Community 173 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), drag(), js()

### Community 174 - "main"
Cohesion: 0.67
Nodes (6): main(), call(), check(), click(), frame(), js()

### Community 175 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), js(), wait_for()

### Community 176 - "project_file_summary_dom.cjs"
Cohesion: 0.33
Nodes (4): assert, fs, {JSDOM}, test

### Community 177 - "spec_graph_dom.cjs"
Cohesion: 0.33
Nodes (5): assert, dom, fs, html, {JSDOM}

### Community 180 - "run.sh"
Cohesion: 0.50
Nodes (4): LANG, LC_ALL, run.sh script, usage()

### Community 182 - "interface"
Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 184 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 185 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), click(), js(), ready()

### Community 186 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), click(), drag(), js()

### Community 187 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 188 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 189 - "price-lens.test.cjs"
Cohesion: 0.40
Nodes (4): assert, data, outlier, part

### Community 191 - "News API and workbench reference"
Cohesion: 0.50
Nodes (4): Self-hosted Swagger API documentation, News API and workbench reference, Source-provided tags separate from Channels and Wiki categories, Wiki frozen graph versions and root coverage

### Community 193 - "Saved Chat and stopped annual research 20261120"
Cohesion: 0.50
Nodes (4): Checkpoint limitation 20261116, NVDA annual acquisition 20261120, Saved Chat and stopped annual research 20261120, Three NVDA tree workers 20261120

### Community 196 - "run_l1_bdd.sh"
Cohesion: 0.67
Nodes (3): PYTHONPATH, run_group(), run_l1_bdd.sh script

## Knowledge Gaps
- **144 isolated node(s):** `LANG`, `LC_ALL`, `PYTHONPATH`, `Progressive Project publication API`, `Host Project folder synchronization without AI` (+139 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1452 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **57 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `row()` connect `row` to `pathlib`, `Projects`, `compiler.py`, `os`, `now`, `tempfile`, `browser_projects.py`, `proposal`, `deduplicate`, `encode`, `providers.py`, `WikiService`, `.plan`, `GraphRepository`, `main`, `datetime`, `ResearchTests`, `.test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote`, `ProjectWorkflow`, `.save`, `WikiTests`, `view_sync.py`, `normalize_request`, `HTTPTests`, `resolve`, `article`, `main`, `WorkbenchTests`, `APIContractTests`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Are the 25 inferred relationships involving `WikiService` (e.g. with `UnixConnection` and `Research`) actually correct?**
  _`WikiService` has 25 INFERRED edges - model-reasoned connections that need verification._
- **What connects `LANG`, `LC_ALL`, `PYTHONPATH` to the rest of the system?**
  _144 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pathlib` be split into smaller, more focused modules?**
  _Cohesion score 0.05622188905547226 - nodes in this community are weakly interconnected._
- **Why does `Store` connect `Store` to `pathlib`, `compiler.py`, `now`, `json`, `proposal`, `deduplicate`, `providers.py`, `WikiService`, `.plan`, `row`, `GraphRepository`, `ResearchTests`, `.test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote`, `.save`, `WikiTests`, `merge_data.py`, `normalize_request`, `HTTPTests`, `graph_payload`, `WorkbenchTests`, `workspace.py`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Should `wiki-view.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05536445536445536 - nodes in this community are weakly interconnected._
- **Why does `Fixture, production, model and visual evidence boundaries` connect `datetime` to `compiler.py`, `Regression and historical acceptance records`, `arena_user_journeys.cjs`, `browser_projects.py`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._