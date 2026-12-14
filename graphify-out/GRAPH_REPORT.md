# Graph Report - stocknexus-wiki  (2026-12-14)

## Corpus Check
- Large corpus: 504 files · ~267,658 words. Semantic extraction will be expensive (many Claude tokens). Consider running on a subfolder.

## Summary
- 4804 nodes · 13638 edges · 237 communities (178 shown, 59 thin omitted)
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 1380 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `43b7b7a0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pathlib
- wiki-view.js
- Projects
- os
- ref_node_test
- now
- spec/PROJECT_MAP.md
- projects.js
- math
- proposal
- service.mjs
- ref_node_fs
- compiler.py
- encode
- deduplicate
- project_graph.py
- sqlite3
- ref_node_assert
- browser_projects.py
- browser_chat_language.py
- re
- WikiService
- docker_launch.py
- digest
- test_relation_settings.cjs
- GraphRepository
- json
- Store
- app.js
- Dated implementation and verification history
- .plan
- ResearchTests
- docs/guide/README.en.md
- README.zh-TW.md
- Current state chronology
- specification
- arena_user_journeys.cjs
- Runtime startup, deployment and storage operations
- row
- arena.mjs
- guide/README.md
- README.md
- model.py
- graph_cache.py
- main
- atlas
- document-preview.js
- spec/references/operation-guide.md
- arena.js
- providers.py
- arena.test.mjs
- article
- store.py
- Shared L1 and question-specific L2 research contract
- ProjectWorkflow
- WikiTests
- prepare_arena_sprites.cjs
- .test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote
- .do_POST
- explorer-ui.js
- .save
- view_sync.py
- argparse
- DocumentJobs
- rebuild
- mount
- research-view.js
- merge_data.py
- test_progressive_relations.cjs
- mount
- docking.js
- normalize_request
- refreshFocus
- graph-view.js
- chat-research-bdd-bridge.mjs
- DockerLaunchTests
- verify.mjs
- acquire
- initializeGraph
- mount
- test_time_lens.cjs
- arena_ui.cjs
- HTTPTests
- test_presentation.cjs
- WorkbenchTests
- spec/references/arena-asset-cleanup.md
- test_stream.cjs
- Async language lifecycle
- test_graph_view.cjs
- test_time_focus.cjs
- arena-motion.js
- mount
- price-chart.test.cjs
- test_exploration.cjs
- test_graph_performance.cjs
- test_interaction.cjs
- arena_performance.test.cjs
- interaction.js
- save
- Full-scope relations and usable time-aware evidence contract
- Page
- test_source_panel.cjs
- arena-models.js
- test_dates.cjs
- initWindow
- glow.js
- timeline.js
- browser_project_live.cjs
- Element
- ClassificationBatchTests
- arena_assets.cjs
- renderTimeline
- time-lens.js
- create
- guide.js
- Reusable web visualization methods
- project_uploads_dom.cjs
- DocumentImportTests
- test_sticky.cjs
- Element
- document_records.py
- test_graph_failure.cjs
- ProjectWorkQueue
- StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout
- APIContractTests
- view.js
- Contextual Chat session and UI command architecture
- Temporal research implementation roadmap and evidence gates
- arena-panels.js
- arena-scene.js
- initHeaderResize
- skills/stocknexus-document-import/SKILL.md
- main
- projects_dom.cjs
- research_workbench_dom.cjs
- test_glow_sync.cjs
- create
- mount
- arena-shell.js
- i18n.js
- document_scope_dom.cjs
- project_exploration.cjs
- OperationGuideTests
- test_timeline.cjs
- RevisionRecoveryTests
- focusRoot
- arena-characters.js
- init
- create
- Historical L2 implementation proposal
- audit
- Cross-machine database union and conflict preservation
- main
- main
- Element
- Project workbench and project dropdown
- view
- background-tasks.js
- document-shell.js
- create
- wiki_trace_report.py
- News 3D recovery without timeline fallback
- main
- main
- l1_range_bdd.cjs
- test_render_budget.cjs
- test_search_draft.cjs
- wiki_polling_dom.cjs
- saveSnapshot
- arena-updates.js
- workbench-help.js
- arena_graph_restore.cjs
- Latest deployment verification 20261210
- arena_board_language_dom.cjs
- main
- main
- main
- Vector
- Element
- WikiResponsivenessTests
- Dwell-activated binary split docking
- create_server
- interface
- main
- main
- main
- main
- main
- main
- Color
- Arena hearing workbench
- News API and workbench reference
- Saved Chat and stopped annual research 20261120
- run_l1_bdd.sh
- test_key_persistence.cjs
- TerminalTests
- workspace.js
- November 28 and 29 rejected and selected Arena visual iterations
- Authorized smoke reset 20261109
- News Graph rule-based relevance
- Architecture illustration provenance
- merge_data.sh
- Bilingual For / Against side placards
- Arena 3D and data merge 20261128
- Arena asset cleanup 20261209
- D series models 20261128
- Document scope and unknown dates 20261204
- Fourteen stock annual batch 20261114
- Glass galaxy replan 20261129
- L2 argument reading and Chat 20261110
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
- `症狀與原因` --references--> `localize()`  [INFERRED]
  spec/references/workbench-language-state-20261211.md → dist/projects.js
- `症狀與原因` --references--> `translate()`  [INFERRED]
  spec/references/workbench-language-state-20261211.md → dist/wiki-view.js
- `Explicit viewpoint authorization` --semantically_similar_to--> `Explicit Project workflow`  [INFERRED] [semantically similar]
  skills/stocknexus-document-import/SKILL.md → spec/PROJECT_MAP.md
- `Document links require original-text rationale` --semantically_similar_to--> `Rules and classifier distinction`  [INFERRED] [semantically similar]
  skills/stocknexus-document-import/SKILL.md → spec/PROJECT_MAP.md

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
- **Fixtures, live models and actual browser observations have distinct acceptance boundaries** — spec_references_news_3d_recovery_gpu_evidence_boundary, spec_references_project_workflow_validation_20261207_citation_acceptance, spec_references_temporal_wiki_validation_design_validation [INFERRED 0.85]
- **Pinned evidence preserves reproducible research across reading and transfer** — spec_data_merge_per_database_atomicity, spec_document_import_original_provenance, spec_research_layers_pinned_inputs, spec_chat_research_bdd_research_chat [INFERRED 0.85]

## Communities (237 total, 59 thin omitted)

### Community 0 - "pathlib"
Cohesion: 0.06
Nodes (3): capture(), release_api(), ResearchTraceTests

### Community 1 - "wiki-view.js"
Cohesion: 0.06
Nodes (104): act(), activity(), alignedInstrument(), api(), applyState(), browse(), buttonAction(), categoryDetail() (+96 more)

### Community 2 - "Projects"
Cohesion: 0.06
Nodes (18): ProjectCompiler, copy_content(), differences(), relative(), scan(), HostFolders, Projects, main() (+10 more)

### Community 3 - "os"
Cohesion: 0.05
Nodes (36): main(), manage(), prerequisites(), host_checks(), ensure_interpreter(), ancestor(), choose_path(), copy_verified() (+28 more)

### Community 4 - "ref_node_test"
Cohesion: 0.03
Nodes (53): assert, fixture(), advance(), flush(), fs, {JSDOM}, {test}, assert (+45 more)

### Community 5 - "now"
Cohesion: 0.07
Nodes (38): edit(), seed(), assignments(), enqueue(), enrich(), groups(), InvalidBatch, OversizeOpinion (+30 more)

### Community 6 - "spec/PROJECT_MAP.md"
Cohesion: 0.03
Nodes (54): ../docs/API.md, ../graphify-out/spec-graph.html, ../README.md, .atlas-storage.json, ai-dev-experience-preferences.md, API.md, ARCHITECTURE.md, arena.css (+46 more)

### Community 7 - "projects.js"
Cohesion: 0.07
Nodes (71): action(), api(), attach(), refresh(), baseEdgeColor(), bindPicker(), browseFolder(), changeViewPreferences() (+63 more)

### Community 8 - "math"
Cohesion: 0.08
Nodes (48): apply_map(), maps(), uv_project(), box(), curve(), cylinder(), ellipsoid(), finish() (+40 more)

### Community 9 - "proposal"
Cohesion: 0.05
Nodes (36): WikiBridgeError, runner(), runner(), runner(), CompoundScenarios, joint(), wiki_run(), run() (+28 more)

### Community 10 - "service.mjs"
Cohesion: 0.05
Nodes (44): createDocumentSegmenter(), schema, createHistory(), fail(), modelCatalog(), readModels(), WIKI_DEFAULT_MODEL, hostFolders() (+36 more)

### Community 11 - "ref_node_fs"
Cohesion: 0.04
Nodes (49): createWikiTrace(), {chromium}, forms, fs, out, path, root, assert (+41 more)

### Community 12 - "compiler.py"
Cohesion: 0.07
Nodes (33): select(), groups(), workload(), bounded_groups(), root_groups(), selected_graph_rows(), topic(), groups() (+25 more)

### Community 13 - "encode"
Cohesion: 0.08
Nodes (17): prune(), history_store(), ProjectResearch, classification_batch(), pack(), record_membership(), Research, encode() (+9 more)

### Community 14 - "deduplicate"
Cohesion: 0.07
Nodes (20): build_relations(), _build_relations(), evaluate(), take(), deduplicate(), stream(), emit(), work() (+12 more)

### Community 15 - "project_graph.py"
Cohesion: 0.07
Nodes (23): Spec Graph HTML evidence-reading template, changed_sources(), display_hashes(), main(), maintain(), scan(), status(), atomic_write() (+15 more)

### Community 16 - "sqlite3"
Cohesion: 0.08
Nodes (27): evidence_packet(), archived_sources(), include_news(), include_wiki(), source(), library(), news_book(), topic_clues() (+19 more)

### Community 17 - "ref_node_assert"
Cohesion: 0.06
Nodes (40): assert, assert, {chromium}, fs, os, packet, path, roles (+32 more)

### Community 18 - "browser_projects.py"
Cohesion: 0.09
Nodes (38): main(), do_GET(), main(), do_POST(), main(), do_GET(), do_POST(), select_files() (+30 more)

### Community 19 - "browser_chat_language.py"
Cohesion: 0.08
Nodes (19): main(), main(), Browser, main(), do_GET(), generate(), main(), generate() (+11 more)

### Community 20 - "re"
Cohesion: 0.07
Nodes (24): handle(), local_peer(), loopback_origins(), UnixConnection, handle(), service(), bookmarks(), extract_pdf() (+16 more)

### Community 21 - "WikiService"
Cohesion: 0.07
Nodes (10): WikiService, signature(), main(), js(), wait(), AgentWorkflowTests, publish(), ArenaGatewayTests (+2 more)

### Community 22 - "docker_launch.py"
Cohesion: 0.09
Nodes (28): check_host_ready(), configure_tailscale(), containers(), enable_tailscale(), json_run(), main(), marker_path(), preflight() (+20 more)

### Community 23 - "digest"
Cohesion: 0.09
Nodes (26): build(), evidence(), extract(), news_snapshot(), store_for(), atomic(), candidates(), terms() (+18 more)

### Community 24 - "test_relation_settings.cjs"
Cohesion: 0.06
Nodes (42): blend(), init(), changed(), fingerprint(), load(), paint(), schedule(), parts() (+34 more)

### Community 25 - "GraphRepository"
Cohesion: 0.09
Nodes (15): GraphRepository, query_key(), main(), do_POST(), main(), confirm(), evidence(), publish() (+7 more)

### Community 26 - "json"
Cohesion: 0.09
Nodes (20): archive(), encode(), handle_import(), import_records(), import_stream(), validate_graph(), validate_stock_binding(), fingerprint() (+12 more)

### Community 27 - "Store"
Cohesion: 0.10
Nodes (10): _copy_rows(), mark_stock(), migrate_graph(), assign(), ticker_name(), Store, RegionTests, save() (+2 more)

### Community 28 - "app.js"
Cohesion: 0.05
Nodes (40): activeTrace, articles, autoQuerySymbol, basePayload, candidateTrace, categoryTrace, channelCatalog, channelDefinitions (+32 more)

### Community 29 - "Dated implementation and verification history"
Cohesion: 0.12
Nodes (23): Bilingual README architecture figures, User-confirmed development preferences, HTTP API ownership and operation contracts, Progressive Project publication API, Dated implementation and verification history, Graphify-first access and legacy CodeGraph guide, Graph and Arena ownership lookup, Evidence-sealed Information Debate Arena (+15 more)

### Community 30 - ".plan"
Cohesion: 0.15
Nodes (4): FairnessTests, runner(), runner(), ForestTests

### Community 31 - "ResearchTests"
Cohesion: 0.13
Nodes (5): research_facets(), validate_fusion(), ResearchTests, runner(), runner()

### Community 32 - "docs/guide/README.en.md"
Cohesion: 0.06
Nodes (13): /guide/, /guide/en.html, dataflow-en.html, dataflow.html, docs/, docs/.nojekyll, en/, en.html (+5 more)

### Community 33 - "README.zh-TW.md"
Cohesion: 0.08
Nodes (11): First Docker installation, First stock search, One-time upload from another device, dist/webui_2.png, docs/API.md, docs/media/stocknexus-architecture-zh-TW.png, skills/stocknexus-document-import/, spec/DATA_MERGE.md (+3 more)

### Community 34 - "Current state chronology"
Cohesion: 0.05
Nodes (24): Arena asset selection 20261128, Arena measured journeys 20261201, Arena placards and graph freshness 20261210, Clothed plush sprites 20261129, Codex bridge and real PDF research 20261206, Cosmos concept correction 20261129, Cross computer delivery 20261206, Cross machine merge and Wiki reading 20261118 (+16 more)

### Community 35 - "specification"
Cohesion: 0.08
Nodes (14): handle(), arr(), obj(), ref(), specification(), convert(), operation(), param() (+6 more)

### Community 36 - "arena_user_journeys.cjs"
Cohesion: 0.08
Nodes (25): assert, {chromium}, court(), {createHash}, fs, helpers, journeys, navigation() (+17 more)

### Community 37 - "Runtime startup, deployment and storage operations"
Cohesion: 0.07
Nodes (34): Docker PDF extraction, spec/RUNTIME.md, spec/RUNTIME.md, LANG, LC_ALL, run.sh script, usage(), ../data/README.md (+26 more)

### Community 38 - "row"
Cohesion: 0.15
Nodes (5): run(), MergeDataTests, row(), WikiHTTPTests, RetentionTests

### Community 39 - "arena.mjs"
Cohesion: 0.15
Nodes (35): bad(), ballot(), benches, createArena(), accessed(), cancel(), close(), event() (+27 more)

### Community 40 - "guide/README.md"
Cohesion: 0.07
Nodes (10): /guide/, dataflow-en.html, dataflow.html, docs/, docs/.nojekyll, docs/guide/media/, index.html, media/dataflow.svg (+2 more)

### Community 41 - "README.md"
Cohesion: 0.09
Nodes (12): dist/webui_1.png, dist/webui_2.png, docs/API.md, docs/media/stocknexus-architecture-en.png, Host folder picker setup, LLM Wiki and 3D news screenshot strip, skills/stocknexus-document-import/, spec/DATA_MERGE.md (+4 more)

### Community 42 - "model.py"
Cohesion: 0.11
Nodes (17): annotate(), _classification(), classify(), _classify(), definitions(), version(), graph_payload(), relations_for() (+9 more)

### Community 43 - "graph_cache.py"
Cohesion: 0.10
Nodes (14): build_cached(), _connect(), _encode(), _identity(), lookup_cached(), _read(), _write(), merge() (+6 more)

### Community 44 - "main"
Cohesion: 0.11
Nodes (14): handle(), snapshot(), bind_source(), folder(), query(), label(), resolve(), main() (+6 more)

### Community 45 - "atlas"
Cohesion: 0.06
Nodes (34): build, cap_drop, environment, image, logging, ports, read_only, restart (+26 more)

### Community 46 - "document-preview.js"
Cohesion: 0.15
Nodes (32): activeDocument(), addExtracted(), changed(), extract(), follow(), jobRequest(), loadModels(), members() (+24 more)

### Community 47 - "spec/references/operation-guide.md"
Cohesion: 0.09
Nodes (20): docs/guide/, /api/, .archify/dataflow-operation-guide-20261209-142310/, /guide/, BDD bilingual position preservation, BDD dataflow node navigation, BDD dialog keyboard restoration, BDD offline use (+12 more)

### Community 48 - "arena.js"
Cohesion: 0.17
Nodes (30): able(), adapterMenu(), admit(), api(), card(), checkAdapters(), citations(), closeBoard() (+22 more)

### Community 49 - "providers.py"
Cohesion: 0.11
Nodes (13): instant(), load(), measurements(), Budget, fetch(), in_range(), massive_window(), next_massive_url() (+5 more)

### Community 50 - "arena.test.mjs"
Cohesion: 0.11
Nodes (20): accountEnv(), claudeAccess(), cliReply(), createArenaAdapters(), catalog(), turn(), exec, executable() (+12 more)

### Community 51 - "article"
Cohesion: 0.13
Nodes (19): dispatch(), validate_custom(), adjacency_index(), explore(), filter_graph(), graph_input(), settings(), timeline() (+11 more)

### Community 52 - "store.py"
Cohesion: 0.11
Nodes (14): inactive_nodes(), instant(), load(), known(), membership(), consolidate(), keywords(), same_proposition() (+6 more)

### Community 53 - "Shared L1 and question-specific L2 research contract"
Cohesion: 0.09
Nodes (14): Application architecture and module ownership, Graph and research calculation definitions, Wiki forest coverage uses complete target revisions, Article identity and distinct persistence lifecycles, Historical price and time node-size lens, Shared time and price-chart viewport, Cross-feature behavior invariants, View-first relation preview and deferred completion (+6 more)

### Community 54 - "ProjectWorkflow"
Cohesion: 0.10
Nodes (3): ProjectWorkflow, semantic(), delayed()

### Community 55 - "WikiTests"
Cohesion: 0.14
Nodes (5): WikiTests, run(), late(), bad(), bad()

### Community 56 - "prepare_arena_sprites.cjs"
Cohesion: 0.09
Nodes (21): server, tools, {chromium}, crypto, forms, fs, http, out (+13 more)

### Community 57 - ".test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote"
Cohesion: 0.13
Nodes (10): DocumentScenarios, revise(), thesis(), L1Scenario, MemoryScenarios, corroborate(), revise(), repeat() (+2 more)

### Community 58 - ".do_POST"
Cohesion: 0.11
Nodes (11): capabilities(), forget_key(), key_path(), load_key(), save_key(), validate_key(), Handler, work() (+3 more)

### Community 59 - "explorer-ui.js"
Cohesion: 0.11
Nodes (22): arrowStep(), bindWindowDrag(), end(), travel(), fitPoint(), icon(), initFloatingPanel(), constrain() (+14 more)

### Community 60 - ".save"
Cohesion: 0.15
Nodes (10): Batch, search_source(), contiguous(), dates(), search(), OfflineSearchTests, CacheTests, acquire() (+2 more)

### Community 61 - "view_sync.py"
Cohesion: 0.11
Nodes (10): migrate_legacy(), compact_jobs(), disk_stamp(), graph_delta(), graph_epoch(), GraphViews, manifest(), migrate_view_revision() (+2 more)

### Community 62 - "argparse"
Cohesion: 0.16
Nodes (15): main(), main(), main(), call(), check(), choose(), click(), js() (+7 more)

### Community 63 - "DocumentJobs"
Cohesion: 0.25
Nodes (6): DocumentJobs, manifests(), DocumentJobTests, bridge(), interrupted(), cancel_during_call()

### Community 64 - "rebuild"
Cohesion: 0.19
Nodes (23): date(), deleteChannel(), el(), evidenceText(), loadChannels(), loadSnapshots(), rebuild(), reclassifyCurrent() (+15 more)

### Community 65 - "mount"
Cohesion: 0.19
Nodes (22): mount(), attention(), contentVisibility(), fallback(), finish(), frame(), lift(), next() (+14 more)

### Community 66 - "research-view.js"
Cohesion: 0.25
Nodes (22): api(), availability(), availabilityMessage(), availabilityOnce(), busyReason(), clearTip(), explain(), finishProgress() (+14 more)

### Community 67 - "merge_data.py"
Cohesion: 0.24
Nodes (20): folder_name(), view_revision_triggers(), archive(), auto_row(), aux(), busy(), connect(), destination_entries() (+12 more)

### Community 68 - "test_progressive_relations.cjs"
Cohesion: 0.09
Nodes (18): Reported isolated suites, 35 Chromium checks and one authorized model sample, assert, calls, code, context, fs, rows, vm (+10 more)

### Community 69 - "mount"
Cohesion: 0.22
Nodes (18): mount(), api, connect(), message(), payload(), refreshHistory(), refreshLanguage(), refreshModels() (+10 more)

### Community 70 - "docking.js"
Cohesion: 0.24
Nodes (20): branch(), changed(), clear(), finish(), floatFromSlot(), hit(), init(), restore() (+12 more)

### Community 71 - "normalize_request"
Cohesion: 0.14
Nodes (6): normalize_request(), retain_known_edges(), search_events(), ProgressiveSearchTests, InputTests, SourceWorkflowTests

### Community 72 - "refreshFocus"
Cohesion: 0.14
Nodes (21): acceptSearchGraph(), acquireRoot(), clearFocus(), clearGraphSelection(), fitNews(), focusTraceCache, newsVisible(), previewTraceCache (+13 more)

### Community 73 - "graph-view.js"
Cohesion: 0.15
Nodes (14): createTraceCache(), filterEdges(), groups(), mergeTags(), renderLimit(), renderSlice(), select(), settings() (+6 more)

### Community 74 - "chat-research-bdd-bridge.mjs"
Cohesion: 0.11
Nodes (16): dependencies, @modelcontextprotocol/sdk@^1.27.1, @openai/codex@0.166.0, @openai/codex-sdk@0.166.0, engines, node, name, private (+8 more)

### Community 76 - "verify.mjs"
Cohesion: 0.17
Nodes (13): atlasFrame(), directionIndex(), positiveInteger(), sampleFrame(), stepHeading(), wrap(), clipToCss(), latestRequestGate() (+5 more)

### Community 77 - "acquire"
Cohesion: 0.15
Nodes (5): acquire(), payload(), ProviderTests, get(), YearBoundaryTests

### Community 78 - "initializeGraph"
Cohesion: 0.20
Nodes (19): act(), applyMode(), disposeGraph(), edgeKey(), highlightTarget(), initializeGraph(), isSeparate(), rememberNetwork() (+11 more)

### Community 79 - "mount"
Cohesion: 0.22
Nodes (13): graph(), add(), addSource(), layout(), mount(), drawChat(), drawGalaxy(), flash() (+5 more)

### Community 80 - "test_time_lens.cjs"
Cohesion: 0.11
Nodes (14): assert, attached, camera, config, control, custom, dates, els (+6 more)

### Community 81 - "arena_ui.cjs"
Cohesion: 0.11
Nodes (12): assert, court(), fs, {JSDOM}, {randomUUID}, test, tick(), assert (+4 more)

### Community 82 - "HTTPTests"
Cohesion: 0.17
Nodes (5): image(), script(), stylesheet(), HTTPTests, __init__()

### Community 83 - "test_presentation.cjs"
Cohesion: 0.11
Nodes (15): assert, camera, controls, ctl, data, g, graph, handlers (+7 more)

### Community 84 - "WorkbenchTests"
Cohesion: 0.19
Nodes (5): WorkbenchTests, run(), run(), run(), run()

### Community 85 - "spec/references/arena-asset-cleanup.md"
Cohesion: 0.25
Nodes (7): Arena public asset routes, Arena release scope, Historical Arena gallery, Paperclip and ClipLab avatars, Retained brand logo, Retired Arena candidates, Selected Arena design references

### Community 86 - "test_stream.cjs"
Cohesion: 0.12
Nodes (12): Provider tags remain separate from News and Wiki classifications, Background search identity follows the submitted ticker, article, assert, context, data, document, elements (+4 more)

### Community 87 - "Async language lifecycle"
Cohesion: 0.15
Nodes (7): 2026-12-11 — Wiki 與四個主頁的非同步語系, Async language lifecycle, AtlasI18n, BDD 與驗證, lesson-20261106-language-runtime.md, 現行契約與修正, 症狀與原因

### Community 88 - "test_graph_view.cjs"
Cohesion: 0.12
Nodes (15): annual, article(), assert, before, both, dated(), hidden, payload (+7 more)

### Community 89 - "test_time_focus.cjs"
Cohesion: 0.12
Nodes (14): assert, bounds, container, defs, doc, filtered, focus, forest (+6 more)

### Community 90 - "arena-motion.js"
Cohesion: 0.17
Nodes (8): heightAt(), initialLayout(), layout(), layoutSteps(), route(), safePlacement(), assert, test

### Community 91 - "mount"
Cohesion: 0.25
Nodes (15): mount(), aim(), allowed(), cancel(), down(), escape(), floorPoint(), focusBoard() (+7 more)

### Community 92 - "price-chart.test.cjs"
Cohesion: 0.16
Nodes (13): colors(), init(), align(), paint(), model(), zoom(), assert, bars (+5 more)

### Community 93 - "test_exploration.cjs"
Cohesion: 0.12
Nodes (14): articles, assert, before, edges, forest, form, layout, memory (+6 more)

### Community 94 - "test_graph_performance.cjs"
Cohesion: 0.12
Nodes (15): assert, before, cache, capped, context, dense, edges, first (+7 more)

### Community 95 - "test_interaction.cjs"
Cohesion: 0.12
Nodes (13): assert, changes, controls, ctl, element, focus, graph, handlers (+5 more)

### Community 96 - "arena_performance.test.cjs"
Cohesion: 0.16
Nodes (5): create(), acquire(), trim(), assert, test

### Community 97 - "interaction.js"
Cohesion: 0.24
Nodes (13): adaptiveRadius(), attach(), down(), end(), location(), move(), pick(), project() (+5 more)

### Community 98 - "save"
Cohesion: 0.28
Nodes (6): graph_options(), handle(), path(), read(), save(), WorkspaceTests

### Community 99 - "Full-scope relations and usable time-aware evidence contract"
Cohesion: 0.18
Nodes (8): BDD acceptance, Evidence and temporal projection, Evidence chain: quote fidelity, original support label, horizons, time and dependencies, Full-scope relations and usable, time-aware evidence, Full-scope relations and usable time-aware evidence contract, Interaction contract, Useful debate material, Validation evidence

### Community 101 - "test_source_panel.cjs"
Cohesion: 0.16
Nodes (9): build(), assert, before, separate(), {ui,$,drag}, assert, expanded, f (+1 more)

### Community 102 - "arena-models.js"
Cohesion: 0.16
Nodes (7): Shared Arena plush-character motion preview, actor(), characters(), contactShadow(), load(), clock(), quality()

### Community 103 - "test_dates.cjs"
Cohesion: 0.23
Nodes (10): init(), bounds(), paint(), refresh(), setMode(), quickRange(), assert, elements (+2 more)

### Community 104 - "initWindow"
Cohesion: 0.22
Nodes (13): activate(), fold(), labels(), minimize(), renderMode(), initWindow(), display(), finish() (+5 more)

### Community 105 - "glow.js"
Cohesion: 0.19
Nodes (9): appearance(), attach(), draw(), renderWithGlow(), level(), settings(), assert, first (+1 more)

### Community 106 - "timeline.js"
Cohesion: 0.26
Nodes (12): day(), density(), filter(), layout(), profileGain(), range(), relationPriority(), render() (+4 more)

### Community 107 - "browser_project_live.cjs"
Cohesion: 0.18
Nodes (11): assert, {chromium}, fs, openWiki(), path, reportPath, save(), snapshot() (+3 more)

### Community 109 - "ClassificationBatchTests"
Cohesion: 0.33
Nodes (6): ClassificationBatchTests, runner(), runner(), runner(), succeed(), runner()

### Community 110 - "arena_assets.cjs"
Cohesion: 0.15
Nodes (10): assert, avatars, {createHash}, cwd, {execFileSync}, files, index, models (+2 more)

### Community 111 - "renderTimeline"
Cohesion: 0.27
Nodes (13): attachGraphBehaviors(), displaySizeBounds(), layoutTimeBar(), positionPreview(), previewBucket(), renderTimeline(), setHovered(), sizeBounds() (+5 more)

### Community 112 - "time-lens.js"
Cohesion: 0.28
Nodes (12): attach(), refresh(), render(), curve(), depthScale(), init(), begin(), change() (+4 more)

### Community 113 - "create"
Cohesion: 0.23
Nodes (10): applyDelta(), create(), catalog(), graph(), snapshot(), remember(), share(), state() (+2 more)

### Community 114 - "guide.js"
Cohesion: 0.26
Nodes (11): English document and news dataflow navigation, English full-page and magnified-control tour, captures, flow(), languageLinks(), rectangle(), render(), route() (+3 more)

### Community 115 - "Reusable web visualization methods"
Cohesion: 0.29
Nodes (8): Graph failure diagnosis and BDD, Explorable graph architecture method, Graph glow and rendering method, Reusable web visualization methods, Traceable scene asset pipeline, Scene interaction failure lessons and BDD, Interactive character scene method, Scene runtime and interaction method

### Community 116 - "project_uploads_dom.cjs"
Cohesion: 0.17
Nodes (8): assert, file(), fixture(), fs, {JSDOM}, {test}, tick(), until()

### Community 117 - "DocumentImportTests"
Cohesion: 0.27
Nodes (4): DocumentImportTests, run(), validate(), upload()

### Community 118 - "test_sticky.cjs"
Cohesion: 0.17
Nodes (10): assert, controls, ctl, emitted, focus, graph, handlers, idle (+2 more)

### Community 120 - "document_records.py"
Cohesion: 0.32
Nodes (8): node_id(), read_records(), slug(), string(), validate(), check_files(), check_hierarchy(), main()

### Community 121 - "test_graph_failure.cjs"
Cohesion: 0.18
Nodes (8): assert, context, elements, fs, get(), logs, stays3D(), vm

### Community 123 - "StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout"
Cohesion: 0.18
Nodes (9): Rule-based Channel editor, article detail and JSON Schema inspector, Movable resizable source tools and time/price curve editor, Global evidence asset versions: app, view-relations and wiki-view 20261210-global-evidence, Graph text search, Top N roots, source grouping and independent GPU display budget, News search form: ticker, UTC dates, Google/Yahoo/Massive and private key preferences, Relation controls separate exploration thresholds from rule recomputation, Snapshot/export controls and separate node/calculation/render/status counters, Timeline and 3D recovery interface retain news and relation access (+1 more)

### Community 125 - "view.js"
Cohesion: 0.51
Nodes (10): activeEdges(), button(), draw(), el(), evidence(), render(), scope(), search() (+2 more)

### Community 126 - "Contextual Chat session and UI command architecture"
Cohesion: 0.20
Nodes (5): Read-only context resource routes, Cache-only research API skill, Contextual Chat session and UI command architecture, Owner-scoped persistent Chat conversation history, Research Chat evidence-chain BDD

### Community 127 - "Temporal research implementation roadmap and evidence gates"
Cohesion: 0.22
Nodes (5): Proposed bitemporal evidence and immutable forecast contract, November 4 read-only Temporal Wiki readiness audit, Temporal research implementation roadmap and evidence gates, Historical Temporal Wiki design validation evidence, Temporal Wiki research design

### Community 128 - "arena-panels.js"
Cohesion: 0.33
Nodes (6): announce(), finish(), move(), onFinish(), onMove(), place()

### Community 129 - "arena-scene.js"
Cohesion: 0.31
Nodes (9): dispose(), evidence(), finishMaterials(), galaxy(), draw(), invalidate(), zoom(), glassGalaxy() (+1 more)

### Community 130 - "initHeaderResize"
Cohesion: 0.31
Nodes (8): frameBrand(), initHeaderResize(), finish(), fitRows(), refresh(), render(), save(), initResize()

### Community 132 - "main"
Cohesion: 0.24
Nodes (7): main(), choose_workers(), click(), do_GET(), evidence(), publish(), runner()

### Community 133 - "projects_dom.cjs"
Cohesion: 0.20
Nodes (6): assert, calls, dom, fs, {JSDOM}, pending

### Community 134 - "research_workbench_dom.cjs"
Cohesion: 0.22
Nodes (6): assert, fs, {JSDOM}, {test}, tick(), until()

### Community 135 - "test_glow_sync.cjs"
Cohesion: 0.20
Nodes (7): assert, camera, canvas, graph, layer, renderer, scene

### Community 136 - "create"
Cohesion: 0.33
Nodes (5): create(), clear(), interval(), run(), schedule()

### Community 137 - "mount"
Cohesion: 0.39
Nodes (6): mount(), action(), board(), changed(), home(), key()

### Community 138 - "arena-shell.js"
Cohesion: 0.31
Nodes (4): activate(), fit(), leave(), markMode()

### Community 139 - "i18n.js"
Cohesion: 0.36
Nodes (6): refresh(), setLanguage(), start(), t(), termLabel(), translateNode()

### Community 140 - "document_scope_dom.cjs"
Cohesion: 0.28
Nodes (8): assert, fixture(), fs, {JSDOM}, read(), {test}, tick(), until()

### Community 141 - "project_exploration.cjs"
Cohesion: 0.22
Nodes (7): assert, context, edges, fs, nodes, test, vm

### Community 143 - "test_timeline.cjs"
Cohesion: 0.22
Nodes (7): assert, byId, defs, filtered, result, view, zones

### Community 144 - "RevisionRecoveryTests"
Cohesion: 0.22
Nodes (4): RevisionRecoveryTests, observed(), runner(), concurrent()

### Community 145 - "focusRoot"
Cohesion: 0.50
Nodes (8): edgeLight(), edgeStyle(), focusRoot(), glowState(), graphHasHighlight(), graphTrace(), linkColor(), nodeColor()

### Community 146 - "arena-characters.js"
Cohesion: 0.43
Nodes (6): play(), render(), stop(), tick(), update(), wake()

### Community 147 - "init"
Cohesion: 0.46
Nodes (7): init(), finish(), limits(), persist(), refresh(), schedule(), set()

### Community 148 - "create"
Cohesion: 0.43
Nodes (6): create(), draw(), interval(), navigate(), update(), zoom()

### Community 149 - "Historical L2 implementation proposal"
Cohesion: 0.29
Nodes (5): Historical L2 implementation proposal, Proposed QueryRun and SavedLens distinction, Proposed multi-axis Taxonomy, Proposed snapshot-consistent EvidenceBundle, Proposed L2 acceptance scenarios A01–A24

### Community 150 - "audit"
Cohesion: 0.39
Nodes (5): audit(), citations(), fail(), read(), WikiDataAuditTests

### Community 151 - "Cross-machine database union and conflict preservation"
Cohesion: 0.25
Nodes (4): Cross-machine database union and conflict preservation, Exact original passages and revision-pinned document citations, Request-scoped stock database routing, Add USB data after startup

### Community 152 - "main"
Cohesion: 0.75
Nodes (8): main(), call(), check(), click(), drag_element(), js(), measure_feedback(), slow_action()

### Community 153 - "main"
Cohesion: 0.29
Nodes (5): main(), do_GET(), evidence(), publish(), runner()

### Community 155 - "Project workbench and project dropdown"
Cohesion: 0.29
Nodes (7): Project multilevel exploration and Agent scope, Project shared worker pool, Document multilevel exploration and Agent context, Project-only L1 classification, Project L2 pinned news references, Project workbench and project dropdown, Document processing shared worker pool

### Community 156 - "view"
Cohesion: 0.43
Nodes (7): stopUpdates(), view(), highlight(), highlight(), selectionCount(), selectionSummary(), selectionTrace()

### Community 157 - "background-tasks.js"
Cohesion: 0.48
Nodes (5): draw(), line(), poll(), remove(), set()

### Community 158 - "document-shell.js"
Cohesion: 0.67
Nodes (6): hide(), mark(), mount(), selector(), show(), sync()

### Community 159 - "create"
Cohesion: 0.38
Nodes (5): create(), idle(), remember(), run(), tooltip()

### Community 161 - "News 3D recovery without timeline fallback"
Cohesion: 0.33
Nodes (4): references/bugfix-20261029-webgl-fallback.md, references/lesson-20261102-rendering-cache-settings.md, News 3D recovery without timeline fallback, WebGL diagnostics and retry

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

### Community 170 - "workbench-help.js"
Cohesion: 0.53
Nodes (3): hide(), schedule(), show()

### Community 171 - "arena_graph_restore.cjs"
Cohesion: 0.33
Nodes (3): assert, {chromium}, {spawn}

### Community 173 - "arena_board_language_dom.cjs"
Cohesion: 0.33
Nodes (3): assert, fs, {JSDOM}

### Community 174 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), drag(), js()

### Community 175 - "main"
Cohesion: 0.67
Nodes (6): main(), call(), check(), click(), frame(), js()

### Community 176 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), js(), wait_for()

### Community 180 - "Dwell-activated binary split docking"
Cohesion: 0.50
Nodes (3): attach(), constrain(), end()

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
Cohesion: 0.60
Nodes (4): main(), do_GET(), do_POST(), test_origin()

### Community 188 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 189 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 191 - "Arena hearing workbench"
Cohesion: 0.50
Nodes (3): Arena hearing workbench, Support and opposition side placards, Arena stock library and frozen hearing indexes

### Community 192 - "News API and workbench reference"
Cohesion: 0.50
Nodes (4): Self-hosted Swagger API documentation, News API and workbench reference, Source-provided tags separate from Channels and Wiki categories, Wiki frozen graph versions and root coverage

### Community 193 - "Saved Chat and stopped annual research 20261120"
Cohesion: 0.50
Nodes (4): Checkpoint limitation 20261116, NVDA annual acquisition 20261120, Saved Chat and stopped annual research 20261120, Three NVDA tree workers 20261120

### Community 195 - "run_l1_bdd.sh"
Cohesion: 0.67
Nodes (3): PYTHONPATH, run_group(), run_l1_bdd.sh script

## Knowledge Gaps
- **142 isolated node(s):** `PYTHONPATH`, `LANG`, `LC_ALL`, `Progressive Project publication API`, `Owner-scoped persistent Chat conversation history` (+137 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1437 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **59 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `row()` connect `row` to `pathlib`, `Projects`, `os`, `main`, `now`, `proposal`, `compiler.py`, `deduplicate`, `sqlite3`, `RevisionRecoveryTests`, `browser_projects.py`, `browser_chat_language.py`, `WikiService`, `main`, `GraphRepository`, `Store`, `.plan`, `ResearchTests`, `main`, `main`, `article`, `store.py`, `ProjectWorkflow`, `WikiTests`, `.test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote`, `main`, `.save`, `view_sync.py`, `normalize_request`, `acquire`, `HTTPTests`, `WorkbenchTests`, `save`, `APIContractTests`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Are the 25 inferred relationships involving `WikiService` (e.g. with `UnixConnection` and `Research`) actually correct?**
  _`WikiService` has 25 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PYTHONPATH`, `LANG`, `LC_ALL` to the rest of the system?**
  _142 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pathlib` be split into smaller, more focused modules?**
  _Cohesion score 0.05785123966942149 - nodes in this community are weakly interconnected._
- **Why does `Async language lifecycle` connect `Async language lifecycle` to `pathlib`, `wiki-view.js`, `spec/PROJECT_MAP.md`, `projects.js`, `arena.test.mjs`, `browser_chat_language.py`, `document-shell.js`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Should `wiki-view.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05654712260216847 - nodes in this community are weakly interconnected._
- **Why does `Historical cleanup acceptance` connect `spec/references/arena-asset-cleanup.md` to `pathlib`, `arena_assets.cjs`, `spec/references/operation-guide.md`, `ref_node_assert`, `json`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._