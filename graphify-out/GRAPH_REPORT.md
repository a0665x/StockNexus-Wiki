# Graph Report - stocknexus-wiki  (2026-12-10)

## Corpus Check
- Large corpus: 502 files · ~265,510 words. Semantic extraction will be expensive (many Claude tokens). Consider running on a subfolder.

## Summary
- 4466 nodes · 13001 edges · 221 communities (169 shown, 52 thin omitted)
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 1364 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9cb2f46c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Current project map and source navigation
- wiki-view.js
- Projects
- json
- pathlib
- docker_launch.py
- hashlib
- tempfile
- projects.js
- math
- service.mjs
- proposal
- encode
- compiler.py
- deduplicate
- Store
- test_server.py
- ref_jsdom
- digest
- now
- ref_node_assert
- search.py
- WikiService
- test_relation_settings.cjs
- taxonomy
- arena_browser.cjs
- arena_user_journeys.cjs
- row
- datetime
- app.js
- graph_cache.py
- model.py
- .plan
- spec_graph.py
- Current state chronology
- ref_node_fs
- GraphRepository
- browser_wiki_timeline.py
- arena.mjs
- atlas
- document-preview.js
- verify.mjs
- prepare_arena_sprites.cjs
- storage_paths.py
- research.py
- article
- api.py
- parallel.py
- ProjectWorkflow
- explorer-ui.js
- guide.js
- docking.js
- WikiTests
- instrument
- test_graph_failure.cjs
- argparse
- mount
- store.py
- arena.test.mjs
- rebuild
- arena.js
- research-view.js
- writable
- HTTPTests
- mount
- mount
- merge_data.py
- .do_POST
- refreshFocus
- specification
- chat-research-bdd-bridge.mjs
- initializeGraph
- timeline.js
- ClassificationBatchTests
- mount
- graph-view.js
- view_sync.py
- project_exploration.cjs
- test_time_lens.cjs
- .ingest
- test_presentation.cjs
- background-tasks.js
- test_graph_view.cjs
- test_time_focus.cjs
- WorkbenchTests
- arena-models.js
- price-chart.test.cjs
- test_arena_models.py
- Page
- Full-scope relations and usable time-aware evidence contract
- test_exploration.cjs
- test_graph_performance.cjs
- test_interaction.cjs
- arena_performance.test.cjs
- arena-scene.js
- interaction.js
- test_stream.cjs
- test_source_panel.cjs
- test_dates.cjs
- initWindow
- glow.js
- handle
- browser_project_live.cjs
- renderTimeline
- time-lens.js
- server.mjs
- project_uploads_dom.cjs
- ContextTests
- .test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote
- test_progressive_relations.cjs
- test_sticky.cjs
- Element
- arena-motion.js
- wiki_trace_report.py
- document_records.py
- ProjectWorkQueue
- arena-adapters.mjs
- view
- StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout
- view.js
- Temporal Wiki research design
- project_selection_dom.cjs
- DocumentImportTests
- arena-panels.js
- initHeaderResize
- create
- projects_dom.cjs
- research_workbench_dom.cjs
- test_glow_sync.cjs
- arena-shell.js
- i18n.js
- browser_live_interactions.py
- main
- document_scope_dom.cjs
- OperationGuideTests
- test_timeline.cjs
- focusRoot
- arena-characters.js
- init
- create
- Historical L2 implementation proposal
- adaptive_poll.cjs
- browser_price_dock.py
- main
- AgentWorkflowTests
- Element
- document-shell.js
- create
- main
- main
- browser_wiki_live_feedback.py
- l1_range_bdd.cjs
- project_picker_dom.cjs
- test_render_budget.cjs
- test_search_draft.cjs
- ViewSyncTests
- wiki_polling_dom.cjs
- saveSnapshot
- arena-updates.js
- workbench-help.js
- Latest deployment verification 20261210
- main
- main
- main
- project_file_summary_dom.cjs
- Vector
- Element
- WikiResponsivenessTests
- run.sh
- create_server
- interface
- benchmark_wiki_reads.py
- main
- main
- main
- main
- main
- Color
- News API and workbench reference
- News 3D recovery without timeline fallback
- Saved Chat and stopped annual research 20261120
- arena_motion.test.cjs
- run_l1_bdd.sh
- TerminalTests
- workspace.js
- English README redirect
- Authorized smoke reset 20261109
- News Graph rule-based relevance
- Project document graph, L1 and L2 boundaries
- field
- merge_data.sh
- Arena 3D and data merge 20261128
- Arena asset cleanup 20261209
- D series models 20261128
- Document scope and unknown dates 20261204
- Fourteen stock annual batch 20261114
- Glass galaxy replan 20261129
- L2 argument reading and Chat 20261110
- start-tailscale.sh
- Arena character MIT license notices
- LXGW WenKai SIL Open Font License 1.1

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
- `Saved L2 snapshots and current observations have different time semantics` --semantically_similar_to--> `Recent evidence versus historical context and unavailable forecasts`  [INFERRED] [semantically similar]
  skills/stocknexus-research-api/references/routes.md → spec/CHAT_RESEARCH_BDD.md
- `Document multilevel exploration and Agent context` --semantically_similar_to--> `Project multilevel exploration and Agent scope`  [INFERRED] [semantically similar]
  dist/projects.html → CONTEXT.md
- `Document processing shared worker pool` --semantically_similar_to--> `Project shared worker pool`  [INFERRED] [semantically similar]
  dist/projects.html → CONTEXT.md
- `main()` --uses--> `Browser`  [INFERRED]
  scripts/capture_operation_guide.py → tests/browser_chat_language.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Document graph to fixed L1 to Project L2** — spec_current_state_project_research_pools_20261204, spec_current_state_wiki_source_authorization_20261205, spec_current_state_real_cross_pdf_acceptance_20261207, spec_current_state_bilingual_operation_guide_20261209 [EXTRACTED 1.00]
- **Deployed temporal evidence lifecycle** — spec_current_state_l1_evidence_reasoning_20261210, spec_current_state_l2_branch_validity_20261210, spec_current_state_project_temporal_membership_20261210 [EXTRACTED 1.00]
- **Full-universe computation, early usable results and scoped completion** — spec_references_global_relations_evidence_20261210_collection_scope, spec_references_global_relations_evidence_20261210_progressive_relation_jobs, spec_references_global_relations_evidence_20261210_complete_collection_snapshot [EXTRACTED 1.00]
- **Traceable temporal evidence for L2 and Arena** — spec_references_global_relations_evidence_20261210_evidence_chain, spec_references_global_relations_evidence_20261210_temporal_status, spec_references_global_relations_evidence_20261210_historical_project_membership, spec_references_global_relations_evidence_20261210_l2_evidence_selection, spec_references_global_relations_evidence_20261210_useful_debate_material [EXTRACTED 1.00]
- **Dated News relation scope and recovery corrections** — spec_changelog_december_10_full_scope_relations_and_temporal_evidence_release, spec_changelog_december_9_independent_data_access_and_explicit_3d_recovery, spec_changelog_october_29_through_december_9_graph_fallback_corrections, spec_changelog_november_2_explainable_relations_and_adaptive_rule_consolidation, spec_changelog_november_2_complete_data_restoration_and_gpu_only_budgets, spec_changelog_november_2_persistent_relation_caching_and_early_warm_edges, spec_changelog_november_4_historical_view_first_relations_and_lifecycle_repair [INFERRED 0.85]
- **Dated Project ownership publication and input evolution** — spec_changelog_december_10_historical_project_membership_and_qualified_evidence, spec_changelog_december_7_project_task_pool_and_multilevel_exploration, spec_changelog_december_7_progressive_project_l1_and_pinned_news_l1_research, spec_changelog_december_6_live_document_recovery_and_portable_handoff, spec_changelog_december_5_native_folder_uploads_and_source_workbench, spec_changelog_december_5_news_selected_wiki_and_historical_unified_input_plan, spec_changelog_december_4_project_research_pool_design_and_implementation, spec_changelog_december_4_native_project_workbench_integration [INFERRED 0.85]
- **Dated Wiki bounded execution and research provenance evolution** — spec_changelog_november_20_parallel_l1_trees_and_finite_nvda_research, spec_changelog_november_9_and_10_published_results_and_frozen_tree_reading, spec_changelog_november_7_root_capacity_publication_conflicts_and_precise_repair, spec_changelog_november_7_read_locking_audit_and_fair_stock_scheduling, spec_changelog_november_6_full_news_root_scope_supersedes_manual_root_sampling, spec_changelog_november_5_and_6_bounded_wiki_updates_model_reuse_and_price_context, spec_changelog_november_5_incremental_wiki_initial_implementation_and_removed_quotas, spec_changelog_november_6_historical_manual_graph_scope_and_workspace_recovery, spec_changelog_november_7_shared_l1_and_fixed_evidence_l2_vertical_workflow, spec_changelog_november_10_and_11_saved_argument_branches_chat_evidence_and_questions [INFERRED 0.85]
- **Arena concept runtime and bounded acceptance lifecycle** — spec_current_state_arena_asset_selection_20261128, spec_current_state_glass_galaxy_replan_20261129, spec_current_state_glass_galaxy_runtime_20261129, spec_current_state_arena_measured_journeys_20261201 [INFERRED 0.85]
- **Fixtures, live models and actual browser observations have distinct acceptance boundaries** — spec_references_news_3d_recovery_gpu_evidence_boundary, spec_references_project_workflow_validation_20261207_citation_acceptance, spec_references_temporal_wiki_validation_design_validation, spec_references_operation_guide_screenshot_provenance [INFERRED 0.85]
- **Pinned evidence preserves reproducible research across reading and transfer** — spec_data_merge_per_database_atomicity, spec_document_import_original_provenance, spec_research_layers_pinned_inputs, spec_chat_research_bdd_research_chat [INFERRED 0.85]

## Communities (221 total, 52 thin omitted)

### Community 0 - "Current project map and source navigation"
Cohesion: 0.04
Nodes (53): Architecture illustration provenance, Bilingual README architecture figures, Validated document JSONL handoff, Read-only context resource routes, Cache-only research API skill, User-confirmed development preferences, HTTP API ownership and operation contracts, Progressive Project publication API (+45 more)

### Community 1 - "wiki-view.js"
Cohesion: 0.05
Nodes (103): act(), activity(), alignedInstrument(), api(), applyState(), browse(), buttonAction(), categoryDetail() (+95 more)

### Community 2 - "Projects"
Cohesion: 0.07
Nodes (14): differences(), relative(), HostFolders, Projects, HostFolderBDD, SemanticProjects, cancel(), related() (+6 more)

### Community 3 - "json"
Cohesion: 0.06
Nodes (16): handle(), main(), do_GET(), main(), do_GET(), do_POST(), select_files(), fill() (+8 more)

### Community 4 - "pathlib"
Cohesion: 0.08
Nodes (17): main(), manage(), display_hashes(), ensure_interpreter(), main(), scan(), status(), call() (+9 more)

### Community 5 - "docker_launch.py"
Cohesion: 0.06
Nodes (31): check_host_ready(), configure_tailscale(), containers(), enable_tailscale(), host_checks(), json_run(), main(), marker_path() (+23 more)

### Community 6 - "hashlib"
Cohesion: 0.06
Nodes (23): DocumentJobs, manifests(), service(), bookmarks(), extract_pdf(), identity(), merge_passages(), normalized() (+15 more)

### Community 7 - "tempfile"
Cohesion: 0.06
Nodes (30): main(), main(), Browser, main(), do_POST(), main(), do_GET(), generate() (+22 more)

### Community 8 - "projects.js"
Cohesion: 0.07
Nodes (71): action(), api(), attach(), refresh(), baseEdgeColor(), bindPicker(), browseFolder(), changeViewPreferences() (+63 more)

### Community 9 - "math"
Cohesion: 0.08
Nodes (48): apply_map(), maps(), uv_project(), box(), curve(), cylinder(), ellipsoid(), finish() (+40 more)

### Community 10 - "service.mjs"
Cohesion: 0.05
Nodes (42): createDocumentSegmenter(), schema, modelCatalog(), readModels(), WIKI_DEFAULT_MODEL, hostFolders(), createModelGate(), createProjectSemantic() (+34 more)

### Community 11 - "proposal"
Cohesion: 0.05
Nodes (41): WikiBridgeError, runner(), runner(), runner(), runner(), runner(), runner(), runner() (+33 more)

### Community 12 - "encode"
Cohesion: 0.07
Nodes (22): prune(), history_store(), pin_news(), ProjectResearch, read(), inactive_nodes(), instant(), load() (+14 more)

### Community 13 - "compiler.py"
Cohesion: 0.08
Nodes (36): active_nodes(), archive(), bind_source(), encode(), folder(), handle_import(), has_bindings(), import_stream() (+28 more)

### Community 14 - "deduplicate"
Cohesion: 0.07
Nodes (22): relations_for(), build_relations(), _build_relations(), evaluate(), take(), deduplicate(), stream(), emit() (+14 more)

### Community 15 - "Store"
Cohesion: 0.08
Nodes (15): Batch, search_source(), contiguous(), dates(), Store, search(), OfflineSearchTests, RegionTests (+7 more)

### Community 16 - "test_server.py"
Cohesion: 0.07
Nodes (5): capture(), validate_proposal(), CompoundScenarios, L1Scenario, ResearchTraceTests

### Community 17 - "ref_jsdom"
Cohesion: 0.03
Nodes (37): assert, fs, {JSDOM}, assert, fs, {JSDOM}, test, assert (+29 more)

### Community 18 - "digest"
Cohesion: 0.08
Nodes (25): build(), evidence(), extract(), ProjectCompiler, store_for(), atomic(), copy_content(), scan() (+17 more)

### Community 19 - "now"
Cohesion: 0.12
Nodes (9): complete(), handle_research(), obj(), put(), Research, now(), ResearchTests, runner() (+1 more)

### Community 20 - "ref_node_assert"
Cohesion: 0.07
Nodes (33): assert, assert, assert, assert, assert, assert, {chromium}, fs (+25 more)

### Community 21 - "search.py"
Cohesion: 0.07
Nodes (18): instant(), load(), measurements(), acquire(), Budget, fetch(), in_range(), massive_window() (+10 more)

### Community 22 - "WikiService"
Cohesion: 0.08
Nodes (5): WikiService, signature(), ResearchWorkspaces, runner(), WikiNewsCatalogTests

### Community 23 - "test_relation_settings.cjs"
Cohesion: 0.06
Nodes (42): blend(), init(), changed(), fingerprint(), load(), paint(), schedule(), parts() (+34 more)

### Community 24 - "taxonomy"
Cohesion: 0.08
Nodes (19): edit(), seed(), assignments(), enqueue(), enrich(), groups(), InvalidBatch, OversizeOpinion (+11 more)

### Community 25 - "arena_browser.cjs"
Cohesion: 0.05
Nodes (32): assert, {chromium}, fs, {spawn}, assert, {chromium}, fs, os (+24 more)

### Community 26 - "arena_user_journeys.cjs"
Cohesion: 0.06
Nodes (31): assert, {chromium}, court(), {createHash}, fs, helpers, journeys, navigation() (+23 more)

### Community 27 - "row"
Cohesion: 0.12
Nodes (8): run(), MergeDataTests, row(), WikiHTTPTests, RevisionRecoveryTests, runner(), concurrent(), RetentionTests

### Community 28 - "datetime"
Cohesion: 0.10
Nodes (22): evidence_packet(), archived_sources(), include_news(), include_wiki(), source(), handle(), library(), news_book() (+14 more)

### Community 29 - "app.js"
Cohesion: 0.05
Nodes (40): activeTrace, articles, autoQuerySymbol, basePayload, candidateTrace, categoryTrace, channelCatalog, channelDefinitions (+32 more)

### Community 30 - "graph_cache.py"
Cohesion: 0.09
Nodes (17): build_cached(), _connect(), _encode(), _identity(), lookup_cached(), _read(), _write(), key() (+9 more)

### Community 31 - "model.py"
Cohesion: 0.10
Nodes (17): Relation controls separate exploration thresholds from rule recomputation, annotate(), _classification(), classify(), _classify(), definitions(), version(), graph_payload() (+9 more)

### Community 32 - ".plan"
Cohesion: 0.15
Nodes (4): FairnessTests, runner(), runner(), ForestTests

### Community 33 - "spec_graph.py"
Cohesion: 0.10
Nodes (16): Spec Graph HTML evidence-reading template, maintain(), atomic_write(), category(), checkpoint(), digest(), export_views(), git_context() (+8 more)

### Community 34 - "Current state chronology"
Cohesion: 0.05
Nodes (24): Arena asset selection 20261128, Arena measured journeys 20261201, Arena placards and graph freshness 20261210, Clothed plush sprites 20261129, Codex bridge and real PDF research 20261206, Cosmos concept correction 20261129, Cross computer delivery 20261206, Cross machine merge and Wiki reading 20261118 (+16 more)

### Community 35 - "ref_node_fs"
Cohesion: 0.06
Nodes (29): createWikiTrace(), {chromium}, forms, fs, out, path, root, assert (+21 more)

### Community 36 - "GraphRepository"
Cohesion: 0.12
Nodes (14): _copy_rows(), GraphRepository, mark_stock(), migrate_graph(), assign(), ticker_name(), query_key(), main() (+6 more)

### Community 37 - "browser_wiki_timeline.py"
Cohesion: 0.15
Nodes (26): Bilingual read-only operation guide, main(), do_POST(), centered_glyph(), click(), docked_launchers(), drag(), key() (+18 more)

### Community 38 - "arena.mjs"
Cohesion: 0.15
Nodes (35): bad(), ballot(), benches, createArena(), accessed(), cancel(), close(), event() (+27 more)

### Community 39 - "atlas"
Cohesion: 0.06
Nodes (34): build, cap_drop, environment, image, logging, ports, read_only, restart (+26 more)

### Community 40 - "document-preview.js"
Cohesion: 0.15
Nodes (32): activeDocument(), addExtracted(), changed(), extract(), follow(), jobRequest(), loadModels(), members() (+24 more)

### Community 41 - "verify.mjs"
Cohesion: 0.11
Nodes (21): atlasFrame(), directionIndex(), positiveInteger(), sampleFrame(), stepHeading(), wrap(), clipToCss(), latestRequestGate() (+13 more)

### Community 42 - "prepare_arena_sprites.cjs"
Cohesion: 0.06
Nodes (24): createHistory(), fail(), {chromium}, crypto, forms, fs, http, out (+16 more)

### Community 43 - "storage_paths.py"
Cohesion: 0.10
Nodes (13): import_records(), main(), ancestor(), choose_path(), copy_verified(), copy_file(), disk_candidates(), walk() (+5 more)

### Community 44 - "research.py"
Cohesion: 0.12
Nodes (17): handle(), service(), news_catalog(), candidates(), enqueue(), material(), allowed(), bundle() (+9 more)

### Community 45 - "article"
Cohesion: 0.11
Nodes (9): article(), timestamp(), normalize_request(), retain_known_edges(), search_events(), row(), ProgressiveSearchTests, InputTests (+1 more)

### Community 46 - "api.py"
Cohesion: 0.12
Nodes (16): dispatch(), validate_custom(), adjacency_index(), explore(), filter_graph(), graph_input(), rank_roots(), timeline() (+8 more)

### Community 47 - "parallel.py"
Cohesion: 0.16
Nodes (16): groups(), groups(), process(), lane(), running(), state(), admitted(), emit() (+8 more)

### Community 48 - "ProjectWorkflow"
Cohesion: 0.10
Nodes (3): ProjectWorkflow, semantic(), delayed()

### Community 49 - "explorer-ui.js"
Cohesion: 0.10
Nodes (22): arrowStep(), bindWindowDrag(), end(), travel(), fitPoint(), icon(), initFloatingPanel(), constrain() (+14 more)

### Community 50 - "guide.js"
Cohesion: 0.10
Nodes (25): Project multilevel exploration and Agent scope, Project shared worker pool, Document multilevel exploration and Agent context, Project-only L1 classification, Project L2 pinned news references, Project workbench and project dropdown, Document processing shared worker pool, English document and news dataflow navigation (+17 more)

### Community 51 - "docking.js"
Cohesion: 0.18
Nodes (23): branch(), changed(), clear(), finish(), floatFromSlot(), hit(), init(), restore() (+15 more)

### Community 52 - "WikiTests"
Cohesion: 0.16
Nodes (3): WikiTests, run(), late()

### Community 53 - "instrument"
Cohesion: 0.13
Nodes (10): local_peer(), handle(), folder_name(), instrument(), audit(), citations(), fail(), read() (+2 more)

### Community 54 - "test_graph_failure.cjs"
Cohesion: 0.08
Nodes (9): assert, context, Element, elements, fs, get(), logs, stays3D() (+1 more)

### Community 55 - "argparse"
Cohesion: 0.13
Nodes (12): main(), main(), audit(), main(), convert(), identity(), main(), call() (+4 more)

### Community 56 - "mount"
Cohesion: 0.15
Nodes (21): mount(), action(), board(), changed(), home(), key(), mount(), aim() (+13 more)

### Community 57 - "store.py"
Cohesion: 0.12
Nodes (11): additional_sources(), keywords(), node_evidence_and_lineage(), same_proposition(), timestamp(), validate_lineage(), vix_sources(), candidates() (+3 more)

### Community 58 - "arena.test.mjs"
Cohesion: 0.12
Nodes (13): delta(), streamArena(), send(), server, tools, arena, catalog(), server (+5 more)

### Community 59 - "rebuild"
Cohesion: 0.19
Nodes (23): date(), deleteChannel(), el(), evidenceText(), loadChannels(), loadSnapshots(), rebuild(), reclassifyCurrent() (+15 more)

### Community 60 - "arena.js"
Cohesion: 0.21
Nodes (21): adapterMenu(), admit(), card(), citations(), drag(), drawConnections(), drawPalette(), drawSeats() (+13 more)

### Community 61 - "research-view.js"
Cohesion: 0.25
Nodes (22): api(), availability(), availabilityMessage(), availabilityOnce(), busyReason(), clearTip(), explain(), finishProgress() (+14 more)

### Community 62 - "writable"
Cohesion: 0.17
Nodes (11): handle(), snapshot(), handle(), handle_bind(), writable(), label(), handle(), path() (+3 more)

### Community 63 - "HTTPTests"
Cohesion: 0.15
Nodes (8): generate(), generate(), served_document(), image(), script(), stylesheet(), HTTPTests, __init__()

### Community 64 - "mount"
Cohesion: 0.20
Nodes (21): mount(), attention(), contentVisibility(), fallback(), finish(), frame(), lift(), next() (+13 more)

### Community 65 - "mount"
Cohesion: 0.22
Nodes (18): mount(), api, connect(), message(), payload(), refreshHistory(), refreshLanguage(), refreshModels() (+10 more)

### Community 66 - "merge_data.py"
Cohesion: 0.25
Nodes (19): report(), view_revision_triggers(), archive(), auto_row(), aux(), busy(), connect(), destination_entries() (+11 more)

### Community 67 - ".do_POST"
Cohesion: 0.16
Nodes (9): capabilities(), forget_key(), key_path(), load_key(), save_key(), validate_key(), Handler, ArenaStreamTests (+1 more)

### Community 68 - "refreshFocus"
Cohesion: 0.14
Nodes (21): acceptSearchGraph(), acquireRoot(), clearFocus(), clearGraphSelection(), fitNews(), focusTraceCache, newsVisible(), previewTraceCache (+13 more)

### Community 69 - "specification"
Cohesion: 0.16
Nodes (10): arr(), obj(), ref(), specification(), convert(), operation(), param(), string() (+2 more)

### Community 70 - "chat-research-bdd-bridge.mjs"
Cohesion: 0.11
Nodes (16): dependencies, @modelcontextprotocol/sdk@^1.27.1, @openai/codex@0.166.0, @openai/codex-sdk@0.166.0, engines, node, name, private (+8 more)

### Community 71 - "initializeGraph"
Cohesion: 0.20
Nodes (19): act(), applyMode(), disposeGraph(), edgeKey(), highlightTarget(), initializeGraph(), isSeparate(), rememberNetwork() (+11 more)

### Community 72 - "timeline.js"
Cohesion: 0.20
Nodes (17): day(), density(), filter(), layout(), profileGain(), range(), relationPriority(), render() (+9 more)

### Community 73 - "ClassificationBatchTests"
Cohesion: 0.21
Nodes (8): classification_batch(), pack(), ClassificationBatchTests, runner(), runner(), runner(), succeed(), runner()

### Community 74 - "mount"
Cohesion: 0.22
Nodes (13): graph(), add(), addSource(), layout(), mount(), drawChat(), drawGalaxy(), flash() (+5 more)

### Community 75 - "graph-view.js"
Cohesion: 0.19
Nodes (12): createTraceCache(), filterEdges(), groups(), mergeTags(), renderLimit(), renderSlice(), select(), settings() (+4 more)

### Community 76 - "view_sync.py"
Cohesion: 0.16
Nodes (8): compact_jobs(), disk_stamp(), graph_delta(), graph_epoch(), GraphViews, manifest(), migrate_view_revision(), view_state()

### Community 77 - "project_exploration.cjs"
Cohesion: 0.11
Nodes (14): assert, context, edges, fs, nodes, test, vm, assert (+6 more)

### Community 78 - "test_time_lens.cjs"
Cohesion: 0.11
Nodes (14): assert, attached, camera, config, control, custom, dates, els (+6 more)

### Community 79 - ".ingest"
Cohesion: 0.17
Nodes (8): joint(), MemoryScenarios, corroborate(), revise(), repeat(), result(), quote(), observed()

### Community 80 - "test_presentation.cjs"
Cohesion: 0.11
Nodes (15): assert, camera, controls, ctl, data, g, graph, handlers (+7 more)

### Community 81 - "background-tasks.js"
Cohesion: 0.18
Nodes (11): create(), clear(), interval(), run(), schedule(), draw(), line(), poll() (+3 more)

### Community 82 - "test_graph_view.cjs"
Cohesion: 0.12
Nodes (15): annual, article(), assert, before, both, dated(), hidden, payload (+7 more)

### Community 83 - "test_time_focus.cjs"
Cohesion: 0.12
Nodes (14): assert, bounds, container, defs, doc, filtered, focus, forest (+6 more)

### Community 84 - "WorkbenchTests"
Cohesion: 0.21
Nodes (5): WorkbenchTests, run(), run(), run(), run()

### Community 85 - "arena-models.js"
Cohesion: 0.14
Nodes (7): Shared Arena plush-character motion preview, actor(), characters(), contactShadow(), load(), clock(), quality()

### Community 86 - "price-chart.test.cjs"
Cohesion: 0.16
Nodes (13): colors(), init(), align(), paint(), model(), zoom(), assert, bars (+5 more)

### Community 87 - "test_arena_models.py"
Cohesion: 0.20
Nodes (4): CosmosAcceptance, ArenaModelAcceptance, glb(), values()

### Community 88 - "Page"
Cohesion: 0.22
Nodes (3): prerequisites(), Page, ChatLauncherTests

### Community 89 - "Full-scope relations and usable time-aware evidence contract"
Cohesion: 0.17
Nodes (9): BDD acceptance, Evidence and temporal projection, Evidence chain: quote fidelity, original support label, horizons, time and dependencies, Full-scope relations and usable, time-aware evidence, Full-scope relations and usable time-aware evidence contract, Interaction contract, Reported isolated suites, 35 Chromium checks and one authorized model sample, Useful debate material (+1 more)

### Community 90 - "test_exploration.cjs"
Cohesion: 0.12
Nodes (14): articles, assert, before, edges, forest, form, layout, memory (+6 more)

### Community 91 - "test_graph_performance.cjs"
Cohesion: 0.12
Nodes (15): assert, before, cache, capped, context, dense, edges, first (+7 more)

### Community 92 - "test_interaction.cjs"
Cohesion: 0.12
Nodes (13): assert, changes, controls, ctl, element, focus, graph, handlers (+5 more)

### Community 93 - "arena_performance.test.cjs"
Cohesion: 0.16
Nodes (5): create(), acquire(), trim(), assert, test

### Community 94 - "arena-scene.js"
Cohesion: 0.19
Nodes (13): Arena hearing workbench, dispose(), evidence(), finishMaterials(), galaxy(), draw(), invalidate(), zoom() (+5 more)

### Community 95 - "interaction.js"
Cohesion: 0.24
Nodes (13): adaptiveRadius(), attach(), down(), end(), location(), move(), pick(), project() (+5 more)

### Community 96 - "test_stream.cjs"
Cohesion: 0.13
Nodes (11): Background search identity follows the submitted ticker, article, assert, context, data, document, elements, fs (+3 more)

### Community 97 - "test_source_panel.cjs"
Cohesion: 0.16
Nodes (9): build(), assert, before, separate(), {ui,$,drag}, assert, expanded, f (+1 more)

### Community 98 - "test_dates.cjs"
Cohesion: 0.23
Nodes (10): init(), bounds(), paint(), refresh(), setMode(), quickRange(), assert, elements (+2 more)

### Community 99 - "initWindow"
Cohesion: 0.22
Nodes (13): activate(), fold(), labels(), minimize(), renderMode(), initWindow(), display(), finish() (+5 more)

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

### Community 104 - "time-lens.js"
Cohesion: 0.28
Nodes (12): attach(), refresh(), render(), curve(), depthScale(), init(), begin(), change() (+4 more)

### Community 105 - "server.mjs"
Cohesion: 0.26
Nodes (9): APP_DIRECTORY, createChatServer(), explainError(), HttpError, main(), openBrowser(), readJson(), sendJson() (+1 more)

### Community 106 - "project_uploads_dom.cjs"
Cohesion: 0.17
Nodes (8): assert, file(), fixture(), fs, {JSDOM}, {test}, tick(), until()

### Community 108 - ".test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote"
Cohesion: 0.32
Nodes (3): DocumentScenarios, revise(), thesis()

### Community 109 - "test_progressive_relations.cjs"
Cohesion: 0.15
Nodes (10): assert, calls, ctx, events, fs, gate, job, painted (+2 more)

### Community 110 - "test_sticky.cjs"
Cohesion: 0.17
Nodes (10): assert, controls, ctl, emitted, focus, graph, handlers, idle (+2 more)

### Community 112 - "arena-motion.js"
Cohesion: 0.24
Nodes (6): heightAt(), initialLayout(), layout(), layoutSteps(), route(), safePlacement()

### Community 113 - "wiki_trace_report.py"
Cohesion: 0.20
Nodes (3): summarize(), TraceTests, runner()

### Community 114 - "document_records.py"
Cohesion: 0.32
Nodes (8): node_id(), read_records(), slug(), string(), validate(), check_files(), check_hierarchy(), main()

### Community 116 - "arena-adapters.mjs"
Cohesion: 0.38
Nodes (9): accountEnv(), claudeAccess(), cliReply(), createArenaAdapters(), catalog(), turn(), exec, executable() (+1 more)

### Community 117 - "view"
Cohesion: 0.31
Nodes (11): able(), api(), checkAdapters(), closeBoard(), history(), paintBoard(), readiness(), selectStock() (+3 more)

### Community 118 - "StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout"
Cohesion: 0.18
Nodes (8): Rule-based Channel editor, article detail and JSON Schema inspector, Movable resizable source tools and time/price curve editor, Global evidence asset versions: app, view-relations and wiki-view 20261210-global-evidence, Graph text search, Top N roots, source grouping and independent GPU display budget, News search form: ticker, UTC dates, Google/Yahoo/Massive and private key preferences, Snapshot/export controls and separate node/calculation/render/status counters, Timeline and 3D recovery interface retain news and relation access, StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout

### Community 119 - "view.js"
Cohesion: 0.51
Nodes (10): activeEdges(), button(), draw(), el(), evidence(), render(), scope(), search() (+2 more)

### Community 120 - "Temporal Wiki research design"
Cohesion: 0.22
Nodes (5): Proposed bitemporal evidence and immutable forecast contract, November 4 read-only Temporal Wiki readiness audit, Temporal research implementation roadmap and evidence gates, Historical Temporal Wiki design validation evidence, Temporal Wiki research design

### Community 121 - "project_selection_dom.cjs"
Cohesion: 0.18
Nodes (4): assert, fs, {JSDOM}, test

### Community 122 - "DocumentImportTests"
Cohesion: 0.35
Nodes (3): DocumentImportTests, run(), validate()

### Community 123 - "arena-panels.js"
Cohesion: 0.33
Nodes (6): announce(), finish(), move(), onFinish(), onMove(), place()

### Community 124 - "initHeaderResize"
Cohesion: 0.31
Nodes (8): frameBrand(), initHeaderResize(), finish(), fitRows(), refresh(), render(), save(), initResize()

### Community 125 - "create"
Cohesion: 0.33
Nodes (8): applyDelta(), create(), catalog(), graph(), snapshot(), remember(), share(), state()

### Community 126 - "projects_dom.cjs"
Cohesion: 0.20
Nodes (6): assert, calls, dom, fs, {JSDOM}, pending

### Community 127 - "research_workbench_dom.cjs"
Cohesion: 0.22
Nodes (6): assert, fs, {JSDOM}, {test}, tick(), until()

### Community 128 - "test_glow_sync.cjs"
Cohesion: 0.20
Nodes (7): assert, camera, canvas, graph, layer, renderer, scene

### Community 129 - "arena-shell.js"
Cohesion: 0.31
Nodes (4): activate(), fit(), leave(), markMode()

### Community 130 - "i18n.js"
Cohesion: 0.36
Nodes (6): refresh(), setLanguage(), start(), t(), termLabel(), translateNode()

### Community 131 - "browser_live_interactions.py"
Cohesion: 0.56
Nodes (7): call(), check(), choose(), click(), js(), measure(), wait()

### Community 132 - "main"
Cohesion: 0.28
Nodes (6): main(), choose_workers(), click(), do_GET(), evidence(), publish()

### Community 133 - "document_scope_dom.cjs"
Cohesion: 0.28
Nodes (8): assert, fixture(), fs, {JSDOM}, read(), {test}, tick(), until()

### Community 135 - "test_timeline.cjs"
Cohesion: 0.22
Nodes (7): assert, byId, defs, filtered, result, view, zones

### Community 136 - "focusRoot"
Cohesion: 0.50
Nodes (8): edgeLight(), edgeStyle(), focusRoot(), glowState(), graphHasHighlight(), graphTrace(), linkColor(), nodeColor()

### Community 137 - "arena-characters.js"
Cohesion: 0.43
Nodes (6): play(), render(), stop(), tick(), update(), wake()

### Community 138 - "init"
Cohesion: 0.46
Nodes (7): init(), finish(), limits(), persist(), refresh(), schedule(), set()

### Community 139 - "create"
Cohesion: 0.43
Nodes (6): create(), draw(), interval(), navigate(), update(), zoom()

### Community 140 - "Historical L2 implementation proposal"
Cohesion: 0.29
Nodes (5): Historical L2 implementation proposal, Proposed QueryRun and SavedLens distinction, Proposed multi-axis Taxonomy, Proposed snapshot-consistent EvidenceBundle, Proposed L2 acceptance scenarios A01–A24

### Community 141 - "adaptive_poll.cjs"
Cohesion: 0.29
Nodes (7): assert, fixture(), advance(), flush(), fs, {JSDOM}, {test}

### Community 142 - "browser_price_dock.py"
Cohesion: 0.54
Nodes (6): call(), click(), drag_to(), js(), rect(), wait()

### Community 143 - "main"
Cohesion: 0.75
Nodes (8): main(), call(), check(), click(), drag_element(), js(), measure_feedback(), slow_action()

### Community 146 - "document-shell.js"
Cohesion: 0.62
Nodes (6): hide(), mark(), mount(), selector(), show(), sync()

### Community 147 - "create"
Cohesion: 0.38
Nodes (5): create(), idle(), remember(), run(), tooltip()

### Community 148 - "main"
Cohesion: 0.62
Nodes (7): main(), choose(), click(), input_event(), js(), measure(), wait()

### Community 149 - "main"
Cohesion: 0.57
Nodes (7): main(), call(), check(), click(), frame(), js(), settle()

### Community 150 - "browser_wiki_live_feedback.py"
Cohesion: 0.62
Nodes (5): call(), click(), js(), measure(), wait()

### Community 151 - "l1_range_bdd.cjs"
Cohesion: 0.33
Nodes (6): assert, fs, {JSDOM}, {test}, tick(), until()

### Community 152 - "project_picker_dom.cjs"
Cohesion: 0.29
Nodes (4): assert, fs, {JSDOM}, test

### Community 153 - "test_render_budget.cjs"
Cohesion: 0.29
Nodes (6): articles, assert, ids, payload, relations, slice

### Community 154 - "test_search_draft.cjs"
Cohesion: 0.29
Nodes (5): assert, draft, memory, {$,range}, reloaded

### Community 156 - "wiki_polling_dom.cjs"
Cohesion: 0.33
Nodes (6): advance(), assert, flush(), fs, {JSDOM}, {test}

### Community 157 - "saveSnapshot"
Cohesion: 0.40
Nodes (6): handleEvent(), paintProgress(), saveSnapshot(), syncSnapshotButton(), syncSourceColors(), updateDB()

### Community 158 - "arena-updates.js"
Cohesion: 0.47
Nodes (4): apply(), watch(), close(), fail()

### Community 159 - "workbench-help.js"
Cohesion: 0.53
Nodes (3): hide(), schedule(), show()

### Community 161 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), drag(), js()

### Community 162 - "main"
Cohesion: 0.67
Nodes (6): main(), call(), check(), click(), frame(), js()

### Community 163 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), js(), wait_for()

### Community 164 - "project_file_summary_dom.cjs"
Cohesion: 0.33
Nodes (4): assert, fs, {JSDOM}, test

### Community 168 - "run.sh"
Cohesion: 0.50
Nodes (4): LANG, LC_ALL, run.sh script, usage()

### Community 170 - "interface"
Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 172 - "benchmark_wiki_reads.py"
Cohesion: 0.60
Nodes (3): historical_module(), main(), measure()

### Community 173 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 174 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), click(), js(), ready()

### Community 175 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), click(), drag(), js()

### Community 176 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 177 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 179 - "News API and workbench reference"
Cohesion: 0.50
Nodes (4): Self-hosted Swagger API documentation, News API and workbench reference, Source-provided tags separate from Channels and Wiki categories, Wiki frozen graph versions and root coverage

### Community 181 - "Saved Chat and stopped annual research 20261120"
Cohesion: 0.50
Nodes (4): Checkpoint limitation 20261116, NVDA annual acquisition 20261120, Saved Chat and stopped annual research 20261120, Three NVDA tree workers 20261120

### Community 184 - "run_l1_bdd.sh"
Cohesion: 0.67
Nodes (3): PYTHONPATH, run_group(), run_l1_bdd.sh script

### Community 187 - "English README redirect"
Cohesion: 1.00
Nodes (3): English README redirect, Stock news to L1 and question-driven L2, 股票新聞、共享 L1 與問題導向 L2

## Knowledge Gaps
- **53 isolated node(s):** `LANG`, `LC_ALL`, `PYTHONPATH`, `Proposed QueryRun and SavedLens distinction`, `Proposed multi-axis Taxonomy` (+48 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1299 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **52 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Current project map and source navigation` connect `Current project map and source navigation` to `spec_graph.py`, `wiki-view.js`, `browser_wiki_timeline.py`, `verify.mjs`, `service.mjs`, `encode`, `research.py`, `background-tasks.js`, `digest`, `create`, `StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout`, `Temporal Wiki research design`, `Full-scope relations and usable time-aware evidence contract`, `datetime`, `graph_cache.py`, `model.py`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Are the 25 inferred relationships involving `WikiService` (e.g. with `UnixConnection` and `Research`) actually correct?**
  _`WikiService` has 25 INFERRED edges - model-reasoned connections that need verification._
- **What connects `LANG`, `LC_ALL`, `PYTHONPATH` to the rest of the system?**
  _53 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Current project map and source navigation` be split into smaller, more focused modules?**
  _Cohesion score 0.03536693191865606 - nodes in this community are weakly interconnected._
- **Why does `Fixture, production, model and visual evidence boundaries` connect `datetime` to `test_server.py`, `Current project map and source navigation`, `arena_user_journeys.cjs`, `json`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Should `wiki-view.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05453667953667954 - nodes in this community are weakly interconnected._
- **Why does `Reported isolated suites, 35 Chromium checks and one authorized model sample` connect `Full-scope relations and usable time-aware evidence contract` to `pathlib`, `encode`, `project_exploration.cjs`, `test_progressive_relations.cjs`, `deduplicate`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._