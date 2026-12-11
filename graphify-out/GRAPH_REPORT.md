# Graph Report - stocknexus-wiki  (2026-12-11)

## Corpus Check
- Large corpus: 504 files · ~267,225 words. Semantic extraction will be expensive (many Claude tokens). Consider running on a subfolder.

## Summary
- 4752 nodes · 13475 edges · 233 communities (176 shown, 57 thin omitted)
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 1377 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4fcd9605`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- row
- pathlib
- wiki-view.js
- Projects
- server.py
- threading
- ref_node_assert
- ref_node_test
- spec/PROJECT_MAP.md
- now
- projects.js
- service.mjs
- math
- Store
- ref_node_fs
- encode
- test_relation_settings.cjs
- GraphRepository
- classifier.py
- digest
- arena_user_journeys.cjs
- prepare_arena_sprites.cjs
- .start
- app.js
- deduplicate
- Regression and historical acceptance records
- instrument
- documents.py
- Current state chronology
- test_time_lens.cjs
- json
- arena.mjs
- .process
- README.md
- README.zh-TW.md
- atlas
- docking.js
- document-preview.js
- guide/README.md
- docs/guide/README.en.md
- .plan
- ResearchTests
- storage_paths.py
- arena.js
- test_progressive_relations.cjs
- spec_graph.py
- spec/references/operation-guide.md
- arena.test.mjs
- snapshots.py
- graph_cache.py
- sqlite3
- run
- store.py
- test_stream.cjs
- ProjectWorkflow
- explorer-ui.js
- document_pdf.py
- HTTPTests
- _build_relations
- view_sync.py
- Full-scope relations and usable time-aware evidence contract
- test_graph_failure.cjs
- merge_data.py
- rebuild
- mount
- DocumentJobs
- main
- renderTimeline
- mount
- research-view.js
- WorkbenchTests
- main
- project_graph.py
- Dated implementation and verification history
- verify.mjs
- test_presentation.cjs
- mount
- chat_proxy.py
- graph-view.js
- .store
- up
- test_arena_models.py
- acquire
- showArticle
- .do_POST
- Conditional Wiki graph synchronization and warm navigation
- mount
- hashlib
- channels.py
- exploration.py
- Async language lifecycle
- test_graph_view.cjs
- test_time_focus.cjs
- arena-motion.js
- price-chart.test.cjs
- docker_launch.py
- Page
- Wiki maintenance runtime
- projects_dom.cjs
- test_exploration.cjs
- test_graph_performance.cjs
- test_interaction.cjs
- arena_performance.test.cjs
- interaction.js
- Shared L1 and question-specific L2 research contract
- WikiNewsCatalogTests
- test_source_panel.cjs
- ClassificationBatchTests
- Handler
- arena-models.js
- test_dates.cjs
- initWindow
- glow.js
- timeline.js
- skills/stocknexus-document-import/SKILL.md
- browser_project_live.cjs
- create
- guide.js
- specification
- spec/references/arena-asset-cleanup.md
- project_uploads_dom.cjs
- .test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote
- test_sticky.cjs
- document_records.py
- project_graph_failure_dom.cjs
- ContextTests
- ProjectWorkQueue
- Main docs Pages publication
- view.js
- Contextual Chat session and UI command architecture
- test_glow_sync.cjs
- DocumentImportTests
- arena-panels.js
- arena-scene.js
- initHeaderResize
- parse
- GraphFreshnessTests
- main
- research_workbench_dom.cjs
- create
- focusRoot
- arena-shell.js
- i18n.js
- Research workbench presentation and interaction provenance
- browser_live_interactions.py
- document_scope_dom.cjs
- APIContractTests
- OperationGuideTests
- test_timeline.cjs
- arena-characters.js
- init
- create
- Historical L2 implementation proposal
- adaptive_poll.cjs
- arena_controls.cjs
- main
- Project workbench and project dropdown
- reclassifyCurrent
- renderNetwork
- view
- background-tasks.js
- document-shell.js
- create
- Cross-machine database union and conflict preservation
- main
- main
- browser_workbench_language.py
- test_render_budget.cjs
- test_search_draft.cjs
- wiki_polling_dom.cjs
- arena-updates.js
- Wiki citation timeline and display-only comparison navigation
- Latest deployment verification 20261210
- arena_board_language_dom.cjs
- main
- Vector
- Element
- WikiHTTPTests
- WikiResponsivenessTests
- run.sh
- create_server
- interface
- main
- call
- main
- main
- main
- main
- .workspace
- read_prices.py
- Arena hearing workbench
- News API and workbench reference
- News 3D recovery without timeline fallback
- Saved Chat and stopped annual research 20261120
- run_l1_bdd.sh
- TerminalTests
- .tree
- workspace.js
- check_host_ready
- Authorized smoke reset 20261109
- News Graph rule-based relevance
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
- do_POST
- Project document graph, L1 and L2 boundaries
- Arena character MIT license notices
- LXGW WenKai SIL Open Font License 1.1
- English README redirect

## God Nodes (most connected - your core abstractions)
1. `row()` - 207 edges
2. `WikiService` - 145 edges
3. `proposal()` - 132 edges
4. `GraphRepository` - 108 edges
5. `Store` - 98 edges
6. `now()` - 85 edges
7. `Current state chronology` - 80 edges
8. `encode()` - 78 edges
9. `digest()` - 68 edges
10. `Projects` - 66 edges

## Surprising Connections (you probably didn't know these)
- `BDD 與驗證` --references--> `HTTPTests`  [INFERRED]
  spec/references/workbench-language-state-20261211.md → tests/test_server.py
- `症狀與原因` --references--> `translate()`  [INFERRED]
  spec/references/workbench-language-state-20261211.md → dist/wiki-view.js
- `症狀與原因` --references--> `localize()`  [INFERRED]
  spec/references/workbench-language-state-20261211.md → dist/projects.js
- `git()` --indirect_call--> `root()`  [INFERRED]
  scripts/spec_graph.py → news_atlas/wiki/trace.py
- `lookup()` --indirect_call--> `record()`  [INFERRED]
  chat/arena.mjs → tests/chat-research-bdd-bridge.mjs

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

## Communities (233 total, 57 thin omitted)

### Community 0 - "row"
Cohesion: 0.04
Nodes (27): WikiService, capture(), runner(), runner(), runner(), CompoundScenarios, joint(), L1Scenario (+19 more)

### Community 1 - "pathlib"
Cohesion: 0.05
Nodes (36): main(), manage(), host_checks(), choose(), read_key(), call(), main(), main() (+28 more)

### Community 2 - "wiki-view.js"
Cohesion: 0.05
Nodes (104): act(), activity(), alignedInstrument(), api(), applyState(), browse(), buttonAction(), categoryDetail() (+96 more)

### Community 3 - "Projects"
Cohesion: 0.06
Nodes (19): ProjectCompiler, differences(), relative(), HostFolders, Projects, HostFolderBDD, SemanticProjects, wiki_run() (+11 more)

### Community 4 - "server.py"
Cohesion: 0.05
Nodes (25): article(), clean(), enrich(), _enrich(), _enrichment(), timestamp(), Budget, fetch() (+17 more)

### Community 5 - "threading"
Cohesion: 0.06
Nodes (41): main(), do_GET(), main(), do_POST(), main(), do_GET(), do_POST(), select_files() (+33 more)

### Community 6 - "ref_node_assert"
Cohesion: 0.04
Nodes (56): hostFolders(), assert, {chromium}, fs, {spawn}, assert, assert, {chromium} (+48 more)

### Community 7 - "ref_node_test"
Cohesion: 0.03
Nodes (48): assert, fs, {JSDOM}, {randomUUID}, test, assert, fs, {JSDOM} (+40 more)

### Community 8 - "spec/PROJECT_MAP.md"
Cohesion: 0.03
Nodes (58): ../data/README.md, ../docs/API.md, ../graphify-out/spec-graph.html, ../README.md, .atlas-storage.json, ai-dev-experience-preferences.md, API.md, ARCHITECTURE.md (+50 more)

### Community 9 - "now"
Cohesion: 0.07
Nodes (32): edit(), seed(), assignments(), enqueue(), enrich(), groups(), save(), candidates() (+24 more)

### Community 10 - "projects.js"
Cohesion: 0.07
Nodes (71): action(), api(), attach(), refresh(), baseEdgeColor(), bindPicker(), browseFolder(), changeViewPreferences() (+63 more)

### Community 11 - "service.mjs"
Cohesion: 0.05
Nodes (43): createDocumentSegmenter(), schema, createHistory(), fail(), modelCatalog(), readModels(), WIKI_DEFAULT_MODEL, createModelGate() (+35 more)

### Community 12 - "math"
Cohesion: 0.09
Nodes (45): apply_map(), maps(), uv_project(), box(), curve(), cylinder(), ellipsoid(), finish() (+37 more)

### Community 13 - "Store"
Cohesion: 0.07
Nodes (14): Batch, search_source(), contiguous(), dates(), Store, search(), RegionTests, save() (+6 more)

### Community 14 - "ref_node_fs"
Cohesion: 0.04
Nodes (37): createWikiTrace(), {chromium}, forms, fs, out, path, root, assert (+29 more)

### Community 15 - "encode"
Cohesion: 0.10
Nodes (11): prune(), record_membership(), encode(), WikiStore, content(), label(), timed(), historical_module() (+3 more)

### Community 16 - "test_relation_settings.cjs"
Cohesion: 0.06
Nodes (42): blend(), init(), changed(), fingerprint(), load(), paint(), schedule(), parts() (+34 more)

### Community 17 - "GraphRepository"
Cohesion: 0.08
Nodes (19): _copy_rows(), GraphRepository, mark_stock(), migrate_graph(), assign(), ticker_name(), main(), main() (+11 more)

### Community 18 - "classifier.py"
Cohesion: 0.10
Nodes (24): classification_batch(), pack(), InvalidBatch, OversizeOpinion, process(), _save_progress(), _unresolved(), validate() (+16 more)

### Community 19 - "digest"
Cohesion: 0.10
Nodes (23): build(), evidence(), extract(), store_for(), atomic(), candidates(), terms(), batches() (+15 more)

### Community 20 - "arena_user_journeys.cjs"
Cohesion: 0.06
Nodes (31): assert, {chromium}, court(), {createHash}, fs, helpers, journeys, navigation() (+23 more)

### Community 21 - "prepare_arena_sprites.cjs"
Cohesion: 0.06
Nodes (35): server, tools, dependencies, @modelcontextprotocol/sdk@^1.27.1, @openai/codex@0.166.0, @openai/codex-sdk@0.166.0, engines, node (+27 more)

### Community 22 - ".start"
Cohesion: 0.11
Nodes (10): WikiTests, run(), all_types(), late(), run(), run(), run(), bad() (+2 more)

### Community 23 - "app.js"
Cohesion: 0.05
Nodes (40): activeTrace, articles, autoQuerySymbol, basePayload, candidateTrace, categoryTrace, channelCatalog, channelDefinitions (+32 more)

### Community 24 - "deduplicate"
Cohesion: 0.10
Nodes (14): graph_payload(), relations_for(), build_relations(), deduplicate(), stream(), validate(), settings(), RelationCacheTests (+6 more)

### Community 25 - "Regression and historical acceptance records"
Cohesion: 0.09
Nodes (22): User-confirmed development preferences, HTTP API ownership and operation contracts, Progressive Project publication API, Application architecture and module ownership, Graphify-first access and legacy CodeGraph guide, Versioned document collections and PDF preparation, Cross-feature behavior invariants, Source grouping preserves node identities (+14 more)

### Community 26 - "instrument"
Cohesion: 0.10
Nodes (24): evidence_packet(), archived_sources(), include_news(), include_wiki(), source(), handle(), library(), news_book() (+16 more)

### Community 27 - "documents.py"
Cohesion: 0.09
Nodes (23): handle(), snapshot(), handle(), service(), active_nodes(), archive(), bind_source(), encode() (+15 more)

### Community 28 - "Current state chronology"
Cohesion: 0.05
Nodes (24): Arena asset selection 20261128, Arena measured journeys 20261201, Arena placards and graph freshness 20261210, Clothed plush sprites 20261129, Codex bridge and real PDF research 20261206, Cosmos concept correction 20261129, Cross computer delivery 20261206, Cross machine merge and Wiki reading 20261118 (+16 more)

### Community 29 - "test_time_lens.cjs"
Cohesion: 0.07
Nodes (27): attach(), refresh(), render(), curve(), depthScale(), init(), begin(), change() (+19 more)

### Community 30 - "json"
Cohesion: 0.13
Nodes (23): select(), instant(), load(), measurements(), bounded_groups(), cached_market(), root_groups(), selected_graph_rows() (+15 more)

### Community 31 - "arena.mjs"
Cohesion: 0.15
Nodes (35): bad(), ballot(), benches, createArena(), accessed(), cancel(), close(), event() (+27 more)

### Community 32 - ".process"
Cohesion: 0.11
Nodes (13): WikiBridgeError, ParallelTests, runner(), runner(), bridge(), runner(), resume(), runner() (+5 more)

### Community 33 - "README.md"
Cohesion: 0.09
Nodes (8): docs/API.md, docs/media/stocknexus-architecture-en.png, skills/stocknexus-document-import/, spec/DATA_MERGE.md, spec/DOCUMENT_IMPORT.md, spec/PROJECT_MAP.md, spec/RESEARCH_LAYERS.md, spec/RUNTIME.md

### Community 34 - "README.zh-TW.md"
Cohesion: 0.09
Nodes (8): docs/API.md, docs/media/stocknexus-architecture-zh-TW.png, skills/stocknexus-document-import/, spec/DATA_MERGE.md, spec/DOCUMENT_IMPORT.md, spec/PROJECT_MAP.md, spec/RESEARCH_LAYERS.md, spec/RUNTIME.md

### Community 35 - "atlas"
Cohesion: 0.06
Nodes (34): build, cap_drop, environment, image, logging, ports, read_only, restart (+26 more)

### Community 36 - "docking.js"
Cohesion: 0.13
Nodes (29): branch(), changed(), clear(), finish(), floatFromSlot(), hit(), init(), restore() (+21 more)

### Community 37 - "document-preview.js"
Cohesion: 0.15
Nodes (32): activeDocument(), addExtracted(), changed(), extract(), follow(), jobRequest(), loadModels(), members() (+24 more)

### Community 38 - "guide/README.md"
Cohesion: 0.07
Nodes (9): /guide/, dataflow-en.html, dataflow.html, docs/, docs/guide/media/, index.html, media/dataflow.svg, media/en/captures.json (+1 more)

### Community 39 - "docs/guide/README.en.md"
Cohesion: 0.07
Nodes (11): /guide/, /guide/en.html, dataflow-en.html, dataflow.html, docs/, en/, en.html, media/dataflow-en.svg (+3 more)

### Community 40 - ".plan"
Cohesion: 0.14
Nodes (5): signature(), ForestTests, runner(), fail_second(), success()

### Community 41 - "ResearchTests"
Cohesion: 0.17
Nodes (3): ResearchTests, runner(), runner()

### Community 42 - "storage_paths.py"
Cohesion: 0.10
Nodes (13): import_records(), main(), ancestor(), choose_path(), copy_verified(), copy_file(), disk_candidates(), walk() (+5 more)

### Community 43 - "arena.js"
Cohesion: 0.17
Nodes (30): able(), adapterMenu(), admit(), api(), card(), checkAdapters(), citations(), closeBoard() (+22 more)

### Community 44 - "test_progressive_relations.cjs"
Cohesion: 0.06
Nodes (25): Reported isolated suites, 35 Chromium checks and one authorized model sample, assert, context, edges, fs, nodes, test, vm (+17 more)

### Community 45 - "spec_graph.py"
Cohesion: 0.13
Nodes (15): maintain(), atomic_write(), category(), checkpoint(), digest(), export_views(), git_context(), git() (+7 more)

### Community 46 - "spec/references/operation-guide.md"
Cohesion: 0.09
Nodes (19): docs/guide/, /api/, .archify/dataflow-operation-guide-20261209-142310/, /guide/, BDD bilingual position preservation, BDD dataflow node navigation, BDD dialog keyboard restoration, BDD offline use (+11 more)

### Community 47 - "arena.test.mjs"
Cohesion: 0.11
Nodes (20): accountEnv(), claudeAccess(), cliReply(), createArenaAdapters(), catalog(), turn(), exec, executable() (+12 more)

### Community 48 - "snapshots.py"
Cohesion: 0.11
Nodes (13): validate_custom(), canonical_url(), validate_edges(), validate_price_focus(), validate_snapshot(), graph_options(), handle(), path() (+5 more)

### Community 49 - "graph_cache.py"
Cohesion: 0.11
Nodes (13): build_cached(), _connect(), _encode(), _identity(), lookup_cached(), _read(), _write(), key() (+5 more)

### Community 50 - "sqlite3"
Cohesion: 0.11
Nodes (15): news_snapshot(), handle(), service(), history_store(), news_catalog(), pin_news(), ProjectResearch, read() (+7 more)

### Community 52 - "store.py"
Cohesion: 0.11
Nodes (14): inactive_nodes(), instant(), load(), known(), membership(), consolidate(), keywords(), same_proposition() (+6 more)

### Community 53 - "test_stream.cjs"
Cohesion: 0.07
Nodes (14): Provider tags remain separate from News and Wiki classifications, Background search identity follows the submitted ticker, article, assert, context, data, document, Element (+6 more)

### Community 54 - "ProjectWorkflow"
Cohesion: 0.10
Nodes (3): ProjectWorkflow, semantic(), delayed()

### Community 55 - "explorer-ui.js"
Cohesion: 0.10
Nodes (22): arrowStep(), bindWindowDrag(), end(), travel(), fitPoint(), icon(), initFloatingPanel(), constrain() (+14 more)

### Community 56 - "document_pdf.py"
Cohesion: 0.13
Nodes (12): bookmarks(), extract_pdf(), identity(), merge_passages(), normalized(), semantic_groups(), visual_headings(), xml_output() (+4 more)

### Community 57 - "HTTPTests"
Cohesion: 0.13
Nodes (8): generate(), generate(), served_document(), image(), script(), stylesheet(), HTTPTests, __init__()

### Community 58 - "_build_relations"
Cohesion: 0.13
Nodes (11): _build_relations(), evaluate(), take(), _cached_relations(), title_tokens(), emit(), work(), progress() (+3 more)

### Community 59 - "view_sync.py"
Cohesion: 0.11
Nodes (10): migrate_legacy(), compact_jobs(), disk_stamp(), graph_delta(), graph_epoch(), GraphViews, manifest(), migrate_view_revision() (+2 more)

### Community 60 - "Full-scope relations and usable time-aware evidence contract"
Cohesion: 0.10
Nodes (17): Rule-based Channel editor, article detail and JSON Schema inspector, Movable resizable source tools and time/price curve editor, Global evidence asset versions: app, view-relations and wiki-view 20261210-global-evidence, Graph text search, Top N roots, source grouping and independent GPU display budget, News search form: ticker, UTC dates, Google/Yahoo/Massive and private key preferences, Relation controls separate exploration thresholds from rule recomputation, Snapshot/export controls and separate node/calculation/render/status counters, Timeline and 3D recovery interface retain news and relation access (+9 more)

### Community 61 - "test_graph_failure.cjs"
Cohesion: 0.08
Nodes (9): assert, context, Element, elements, fs, get(), logs, stays3D() (+1 more)

### Community 62 - "merge_data.py"
Cohesion: 0.21
Nodes (21): folder_name(), view_revision_triggers(), archive(), auto_row(), aux(), busy(), connect(), destination_entries() (+13 more)

### Community 63 - "rebuild"
Cohesion: 0.16
Nodes (25): act(), applyMode(), clearGraphSelection(), disposeGraph(), edgeKey(), highlightTarget(), initializeGraph(), isSeparate() (+17 more)

### Community 64 - "mount"
Cohesion: 0.15
Nodes (21): mount(), action(), board(), changed(), home(), key(), mount(), aim() (+13 more)

### Community 65 - "DocumentJobs"
Cohesion: 0.23
Nodes (6): DocumentJobs, manifests(), DocumentJobTests, bridge(), interrupted(), cancel_during_call()

### Community 66 - "main"
Cohesion: 0.17
Nodes (25): main(), call(), check(), click(), frame(), js(), main(), call() (+17 more)

### Community 67 - "renderTimeline"
Cohesion: 0.15
Nodes (23): acquireRoot(), attachGraphBehaviors(), clearFocus(), displaySizeBounds(), layoutTimeBar(), positionPreview(), previewBucket(), previewTraceCache (+15 more)

### Community 68 - "mount"
Cohesion: 0.19
Nodes (22): mount(), attention(), contentVisibility(), fallback(), finish(), frame(), lift(), next() (+14 more)

### Community 69 - "research-view.js"
Cohesion: 0.25
Nodes (22): api(), availability(), availabilityMessage(), availabilityOnce(), busyReason(), clearTip(), explain(), finishProgress() (+14 more)

### Community 70 - "WorkbenchTests"
Cohesion: 0.16
Nodes (5): WorkbenchTests, run(), run(), run(), run()

### Community 71 - "main"
Cohesion: 0.15
Nodes (12): configure_tailscale(), available(), candidates(), choose_port(), main(), port_number(), run_server(), serve_ports() (+4 more)

### Community 72 - "project_graph.py"
Cohesion: 0.16
Nodes (7): Spec Graph HTML evidence-reading template, display_hashes(), ensure_interpreter(), main(), scan(), status(), Shared source and spec graph maintenance contract

### Community 73 - "Dated implementation and verification history"
Cohesion: 0.17
Nodes (14): Dated implementation and verification history, Graph and Arena ownership lookup, Evidence-sealed Information Debate Arena, Protocol 3 partial seating and later reviewer admission, Bilingual For / Against side placards, Graph failure diagnosis and BDD, Explorable graph architecture method, Graph glow and rendering method (+6 more)

### Community 74 - "verify.mjs"
Cohesion: 0.15
Nodes (13): atlasFrame(), directionIndex(), positiveInteger(), sampleFrame(), stepHeading(), wrap(), clipToCss(), latestRequestGate() (+5 more)

### Community 75 - "test_presentation.cjs"
Cohesion: 0.09
Nodes (16): assert, camera, Color, controls, ctl, data, g, graph (+8 more)

### Community 76 - "mount"
Cohesion: 0.22
Nodes (18): mount(), api, connect(), message(), payload(), refreshHistory(), refreshLanguage(), refreshModels() (+10 more)

### Community 77 - "chat_proxy.py"
Cohesion: 0.16
Nodes (6): handle(), local_peer(), UnixConnection, ChatBoundaryTests, Fake, TailscaleChatTests

### Community 78 - "graph-view.js"
Cohesion: 0.15
Nodes (14): createTraceCache(), filterEdges(), groups(), mergeTags(), renderLimit(), renderSlice(), select(), settings() (+6 more)

### Community 79 - ".store"
Cohesion: 0.20
Nodes (5): snapshot(), ResearchWorkspaces, FairnessTests, runner(), runner()

### Community 80 - "up"
Cohesion: 0.15
Nodes (3): merge_help(), up(), DockerLaunchTests

### Community 81 - "test_arena_models.py"
Cohesion: 0.15
Nodes (6): origin(), sha(), CosmosAcceptance, ArenaModelAcceptance, glb(), values()

### Community 82 - "acquire"
Cohesion: 0.15
Nodes (4): acquire(), payload(), ProviderTests, YearBoundaryTests

### Community 83 - "showArticle"
Cohesion: 0.21
Nodes (19): acceptSearchGraph(), date(), el(), evidenceText(), handleEvent(), loadSnapshots(), paintProgress(), renderArticleList() (+11 more)

### Community 84 - ".do_POST"
Cohesion: 0.16
Nodes (9): capabilities(), forget_key(), key_path(), load_key(), save_key(), validate_key(), handle_bind(), work() (+1 more)

### Community 85 - "Conditional Wiki graph synchronization and warm navigation"
Cohesion: 0.12
Nodes (5): summarize(), Conditional Wiki graph synchronization and warm navigation, Wiki execution tracing, TraceTests, runner()

### Community 86 - "mount"
Cohesion: 0.22
Nodes (13): graph(), add(), addSource(), layout(), mount(), drawChat(), drawGalaxy(), flash() (+5 more)

### Community 87 - "hashlib"
Cohesion: 0.18
Nodes (8): copy_content(), scan(), check(), main(), read(), convert(), identity(), main()

### Community 88 - "channels.py"
Cohesion: 0.20
Nodes (8): annotate(), _classification(), classify(), _classify(), definitions(), version(), ChannelTests, row()

### Community 89 - "exploration.py"
Cohesion: 0.24
Nodes (12): dispatch(), adjacency_index(), explore(), filter_graph(), graph_input(), rank_roots(), settings(), timeline() (+4 more)

### Community 90 - "Async language lifecycle"
Cohesion: 0.15
Nodes (7): 2026-12-11 — Wiki 與四個主頁的非同步語系, Async language lifecycle, AtlasI18n, BDD 與驗證, lesson-20261106-language-runtime.md, 現行契約與修正, 症狀與原因

### Community 91 - "test_graph_view.cjs"
Cohesion: 0.12
Nodes (15): annual, article(), assert, before, both, dated(), hidden, payload (+7 more)

### Community 92 - "test_time_focus.cjs"
Cohesion: 0.12
Nodes (14): assert, bounds, container, defs, doc, filtered, focus, forest (+6 more)

### Community 93 - "arena-motion.js"
Cohesion: 0.17
Nodes (8): heightAt(), initialLayout(), layout(), layoutSteps(), route(), safePlacement(), assert, test

### Community 94 - "price-chart.test.cjs"
Cohesion: 0.16
Nodes (13): colors(), init(), align(), paint(), model(), zoom(), assert, bars (+5 more)

### Community 95 - "docker_launch.py"
Cohesion: 0.28
Nodes (10): containers(), enable_tailscale(), json_run(), main(), marker_path(), preflight(), run(), startup_lock() (+2 more)

### Community 96 - "Page"
Cohesion: 0.22
Nodes (3): prerequisites(), Page, ChatLauncherTests

### Community 97 - "Wiki maintenance runtime"
Cohesion: 0.17
Nodes (6): Proposed bitemporal evidence and immutable forecast contract, November 4 read-only Temporal Wiki readiness audit, Temporal research implementation roadmap and evidence gates, Historical Temporal Wiki design validation evidence, Temporal Wiki research design, Wiki maintenance runtime

### Community 98 - "projects_dom.cjs"
Cohesion: 0.12
Nodes (11): assert, calls, dom, fs, {JSDOM}, pending, assert, dom (+3 more)

### Community 99 - "test_exploration.cjs"
Cohesion: 0.12
Nodes (14): articles, assert, before, edges, forest, form, layout, memory (+6 more)

### Community 100 - "test_graph_performance.cjs"
Cohesion: 0.12
Nodes (15): assert, before, cache, capped, context, dense, edges, first (+7 more)

### Community 101 - "test_interaction.cjs"
Cohesion: 0.12
Nodes (13): assert, changes, controls, ctl, element, focus, graph, handlers (+5 more)

### Community 102 - "arena_performance.test.cjs"
Cohesion: 0.16
Nodes (5): create(), acquire(), trim(), assert, test

### Community 103 - "interaction.js"
Cohesion: 0.24
Nodes (13): adaptiveRadius(), attach(), down(), end(), location(), move(), pick(), project() (+5 more)

### Community 104 - "Shared L1 and question-specific L2 research contract"
Cohesion: 0.15
Nodes (8): Architecture illustration provenance, Bilingual README architecture figures, Graph and research calculation definitions, Wiki forest coverage uses complete target revisions, Historical price and time node-size lens, Shared time and price-chart viewport, Shared L1 and question-specific L2 research contract, Historical empty-data smoke-test procedure

### Community 106 - "test_source_panel.cjs"
Cohesion: 0.16
Nodes (9): build(), assert, before, separate(), {ui,$,drag}, assert, expanded, f (+1 more)

### Community 107 - "ClassificationBatchTests"
Cohesion: 0.30
Nodes (6): ClassificationBatchTests, runner(), runner(), runner(), succeed(), runner()

### Community 108 - "Handler"
Cohesion: 0.20
Nodes (5): make_server(), Handler, AgentWorkflowTests, publish(), ArenaStreamTests

### Community 109 - "arena-models.js"
Cohesion: 0.16
Nodes (7): Shared Arena plush-character motion preview, actor(), characters(), contactShadow(), load(), clock(), quality()

### Community 110 - "test_dates.cjs"
Cohesion: 0.23
Nodes (10): init(), bounds(), paint(), refresh(), setMode(), quickRange(), assert, elements (+2 more)

### Community 111 - "initWindow"
Cohesion: 0.22
Nodes (13): activate(), fold(), labels(), minimize(), renderMode(), initWindow(), display(), finish() (+5 more)

### Community 112 - "glow.js"
Cohesion: 0.19
Nodes (9): appearance(), attach(), draw(), renderWithGlow(), level(), settings(), assert, first (+1 more)

### Community 113 - "timeline.js"
Cohesion: 0.26
Nodes (12): day(), density(), filter(), layout(), profileGain(), range(), relationPriority(), render() (+4 more)

### Community 115 - "browser_project_live.cjs"
Cohesion: 0.18
Nodes (11): assert, {chromium}, fs, openWiki(), path, reportPath, save(), snapshot() (+3 more)

### Community 116 - "create"
Cohesion: 0.23
Nodes (10): applyDelta(), create(), catalog(), graph(), snapshot(), remember(), share(), state() (+2 more)

### Community 117 - "guide.js"
Cohesion: 0.26
Nodes (11): English document and news dataflow navigation, English full-page and magnified-control tour, captures, flow(), languageLinks(), rectangle(), render(), route() (+3 more)

### Community 118 - "specification"
Cohesion: 0.23
Nodes (9): arr(), obj(), ref(), specification(), convert(), operation(), param(), string() (+1 more)

### Community 120 - "project_uploads_dom.cjs"
Cohesion: 0.17
Nodes (8): assert, file(), fixture(), fs, {JSDOM}, {test}, tick(), until()

### Community 121 - ".test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote"
Cohesion: 0.32
Nodes (3): DocumentScenarios, revise(), thesis()

### Community 122 - "test_sticky.cjs"
Cohesion: 0.17
Nodes (10): assert, controls, ctl, emitted, focus, graph, handlers, idle (+2 more)

### Community 123 - "document_records.py"
Cohesion: 0.32
Nodes (8): node_id(), read_records(), slug(), string(), validate(), check_files(), check_hierarchy(), main()

### Community 124 - "project_graph_failure_dom.cjs"
Cohesion: 0.17
Nodes (4): assert, fs, {JSDOM}, test

### Community 127 - "Main docs Pages publication"
Cohesion: 0.22
Nodes (3): docs/.nojekyll, docs/.nojekyll, docs/.nojekyll

### Community 128 - "view.js"
Cohesion: 0.51
Nodes (10): activeEdges(), button(), draw(), el(), evidence(), render(), scope(), search() (+2 more)

### Community 129 - "Contextual Chat session and UI command architecture"
Cohesion: 0.20
Nodes (5): Read-only context resource routes, Cache-only research API skill, Contextual Chat session and UI command architecture, Owner-scoped persistent Chat conversation history, Research Chat evidence-chain BDD

### Community 130 - "test_glow_sync.cjs"
Cohesion: 0.18
Nodes (7): assert, camera, canvas, graph, layer, renderer, scene

### Community 131 - "DocumentImportTests"
Cohesion: 0.35
Nodes (3): DocumentImportTests, run(), validate()

### Community 132 - "arena-panels.js"
Cohesion: 0.33
Nodes (6): announce(), finish(), move(), onFinish(), onMove(), place()

### Community 133 - "arena-scene.js"
Cohesion: 0.31
Nodes (9): dispose(), evidence(), finishMaterials(), galaxy(), draw(), invalidate(), zoom(), glassGalaxy() (+1 more)

### Community 134 - "initHeaderResize"
Cohesion: 0.31
Nodes (8): frameBrand(), initHeaderResize(), finish(), fitRows(), refresh(), render(), save(), initResize()

### Community 135 - "parse"
Cohesion: 0.40
Nodes (3): parse(), SourceTags, get()

### Community 137 - "main"
Cohesion: 0.24
Nodes (7): main(), choose_workers(), click(), do_GET(), evidence(), publish(), runner()

### Community 138 - "research_workbench_dom.cjs"
Cohesion: 0.22
Nodes (6): assert, fs, {JSDOM}, {test}, tick(), until()

### Community 139 - "create"
Cohesion: 0.33
Nodes (5): create(), clear(), interval(), run(), schedule()

### Community 140 - "focusRoot"
Cohesion: 0.42
Nodes (9): edgeLight(), edgeStyle(), focusRoot(), glowState(), graphHasHighlight(), graphTrace(), linkColor(), nodeColor() (+1 more)

### Community 141 - "arena-shell.js"
Cohesion: 0.31
Nodes (4): activate(), fit(), leave(), markMode()

### Community 142 - "i18n.js"
Cohesion: 0.36
Nodes (6): refresh(), setLanguage(), start(), t(), termLabel(), translateNode()

### Community 143 - "Research workbench presentation and interaction provenance"
Cohesion: 0.31
Nodes (4): hide(), schedule(), show(), Research workbench presentation and interaction provenance

### Community 144 - "browser_live_interactions.py"
Cohesion: 0.56
Nodes (7): call(), check(), choose(), click(), js(), measure(), wait()

### Community 145 - "document_scope_dom.cjs"
Cohesion: 0.28
Nodes (8): assert, fixture(), fs, {JSDOM}, read(), {test}, tick(), until()

### Community 148 - "test_timeline.cjs"
Cohesion: 0.22
Nodes (7): assert, byId, defs, filtered, result, view, zones

### Community 149 - "arena-characters.js"
Cohesion: 0.43
Nodes (6): play(), render(), stop(), tick(), update(), wake()

### Community 150 - "init"
Cohesion: 0.46
Nodes (7): init(), finish(), limits(), persist(), refresh(), schedule(), set()

### Community 151 - "create"
Cohesion: 0.43
Nodes (6): create(), draw(), interval(), navigate(), update(), zoom()

### Community 152 - "Historical L2 implementation proposal"
Cohesion: 0.29
Nodes (5): Historical L2 implementation proposal, Proposed QueryRun and SavedLens distinction, Proposed multi-axis Taxonomy, Proposed snapshot-consistent EvidenceBundle, Proposed L2 acceptance scenarios A01–A24

### Community 153 - "adaptive_poll.cjs"
Cohesion: 0.29
Nodes (7): assert, fixture(), advance(), flush(), fs, {JSDOM}, {test}

### Community 154 - "arena_controls.cjs"
Cohesion: 0.29
Nodes (7): assert, court(), fs, {JSDOM}, {randomUUID}, test, tick()

### Community 155 - "main"
Cohesion: 0.29
Nodes (5): main(), do_GET(), evidence(), publish(), runner()

### Community 156 - "Project workbench and project dropdown"
Cohesion: 0.29
Nodes (7): Project multilevel exploration and Agent scope, Project shared worker pool, Document multilevel exploration and Agent context, Project-only L1 classification, Project L2 pinned news references, Project workbench and project dropdown, Document processing shared worker pool

### Community 157 - "reclassifyCurrent"
Cohesion: 0.33
Nodes (7): deleteChannel(), loadChannels(), reclassifyCurrent(), renderChannelFilter(), renderChannelManager(), resetChannelForm(), tagText()

### Community 158 - "renderNetwork"
Cohesion: 0.38
Nodes (7): fitNews(), focusTraceCache, newsVisible(), readingRenderBudget(), renderNetwork(), resumeNews(), viewPriority()

### Community 159 - "view"
Cohesion: 0.43
Nodes (7): stopUpdates(), view(), highlight(), highlight(), selectionCount(), selectionSummary(), selectionTrace()

### Community 160 - "background-tasks.js"
Cohesion: 0.48
Nodes (5): draw(), line(), poll(), remove(), set()

### Community 161 - "document-shell.js"
Cohesion: 0.67
Nodes (6): hide(), mark(), mount(), selector(), show(), sync()

### Community 162 - "create"
Cohesion: 0.38
Nodes (5): create(), idle(), remember(), run(), tooltip()

### Community 163 - "Cross-machine database union and conflict preservation"
Cohesion: 0.29
Nodes (3): Cross-machine database union and conflict preservation, Exact original passages and revision-pinned document citations, Request-scoped stock database routing

### Community 164 - "main"
Cohesion: 0.62
Nodes (7): main(), choose(), click(), input_event(), js(), measure(), wait()

### Community 165 - "main"
Cohesion: 0.57
Nodes (7): main(), call(), check(), click(), frame(), js(), settle()

### Community 166 - "browser_workbench_language.py"
Cohesion: 0.38
Nodes (4): check_english(), main(), do_POST(), release_api()

### Community 167 - "test_render_budget.cjs"
Cohesion: 0.29
Nodes (6): articles, assert, ids, payload, relations, slice

### Community 168 - "test_search_draft.cjs"
Cohesion: 0.29
Nodes (5): assert, draft, memory, {$,range}, reloaded

### Community 169 - "wiki_polling_dom.cjs"
Cohesion: 0.33
Nodes (6): advance(), assert, flush(), fs, {JSDOM}, {test}

### Community 170 - "arena-updates.js"
Cohesion: 0.47
Nodes (4): apply(), watch(), close(), fail()

### Community 173 - "arena_board_language_dom.cjs"
Cohesion: 0.33
Nodes (3): assert, fs, {JSDOM}

### Community 174 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), drag(), js()

### Community 179 - "run.sh"
Cohesion: 0.50
Nodes (4): LANG, LC_ALL, run.sh script, usage()

### Community 181 - "interface"
Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 183 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 184 - "call"
Cohesion: 0.90
Nodes (5): call(), choose_stock(), click(), js(), wait()

### Community 185 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), click(), js(), ready()

### Community 186 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), click(), drag(), js()

### Community 187 - "main"
Cohesion: 0.60
Nodes (4): main(), do_GET(), do_POST(), test_origin()

### Community 188 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 191 - "Arena hearing workbench"
Cohesion: 0.50
Nodes (3): Arena hearing workbench, Support and opposition side placards, Arena stock library and frozen hearing indexes

### Community 192 - "News API and workbench reference"
Cohesion: 0.50
Nodes (4): Self-hosted Swagger API documentation, News API and workbench reference, Source-provided tags separate from Channels and Wiki categories, Wiki frozen graph versions and root coverage

### Community 194 - "Saved Chat and stopped annual research 20261120"
Cohesion: 0.50
Nodes (4): Checkpoint limitation 20261116, NVDA annual acquisition 20261120, Saved Chat and stopped annual research 20261120, Three NVDA tree workers 20261120

### Community 195 - "run_l1_bdd.sh"
Cohesion: 0.67
Nodes (3): PYTHONPATH, run_group(), run_l1_bdd.sh script

## Knowledge Gaps
- **148 isolated node(s):** `LANG`, `LC_ALL`, `PYTHONPATH`, `English document and news dataflow navigation`, `繁中文件與新聞資料流導覽` (+143 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1441 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **57 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `row()` connect `row` to `pathlib`, `Projects`, `server.py`, `threading`, `main`, `now`, `Store`, `GraphRepository`, `APIContractTests`, `classifier.py`, `.start`, `deduplicate`, `instrument`, `main`, `.process`, `main`, `browser_workbench_language.py`, `.plan`, `ResearchTests`, `WikiHTTPTests`, `run`, `ProjectWorkflow`, `HTTPTests`, `_build_relations`, `main`, `view_sync.py`, `.workspace`, `.tree`, `WorkbenchTests`, `.store`, `acquire`, `exploration.py`, `WikiNewsCatalogTests`, `Handler`, `.test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Are the 25 inferred relationships involving `WikiService` (e.g. with `UnixConnection` and `Research`) actually correct?**
  _`WikiService` has 25 INFERRED edges - model-reasoned connections that need verification._
- **What connects `LANG`, `LC_ALL`, `PYTHONPATH` to the rest of the system?**
  _148 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `row` be split into smaller, more focused modules?**
  _Cohesion score 0.04201855906579085 - nodes in this community are weakly interconnected._
- **Why does `Fixture, production, model and visual evidence boundaries` connect `row` to `Regression and historical acceptance records`, `arena_user_journeys.cjs`, `threading`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Should `pathlib` be split into smaller, more focused modules?**
  _Cohesion score 0.05262576008844665 - nodes in this community are weakly interconnected._
- **Why does `Async language lifecycle` connect `Async language lifecycle` to `document-shell.js`, `wiki-view.js`, `pathlib`, `browser_workbench_language.py`, `spec/PROJECT_MAP.md`, `projects.js`, `arena.test.mjs`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._