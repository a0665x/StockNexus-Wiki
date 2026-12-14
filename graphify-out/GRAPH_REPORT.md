# Graph Report - stocknexus-wiki  (2026-12-14)

## Corpus Check
- Large corpus: 504 files · ~267,626 words. Semantic extraction will be expensive (many Claude tokens). Consider running on a subfolder.

## Summary
- 4790 nodes · 13600 edges · 244 communities (179 shown, 65 thin omitted)
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 1380 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2c8270bc`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- json
- pathlib
- wiki-view.js
- Projects
- browser_projects.py
- service.mjs
- os
- ref_node_fs
- tempfile
- hashlib
- projects.js
- Regression and historical acceptance records
- Store
- spec/PROJECT_MAP.md
- math
- classifier.py
- deduplicate
- ref_node_assert
- encode
- proposal
- now
- test_relation_settings.cjs
- document_pdf.py
- .plan
- digest
- Runtime startup, deployment and storage operations
- arena_user_journeys.cjs
- app.js
- context_api.py
- .for_ticker
- ref_playwright
- graph_cache.py
- README.md
- Current state chronology
- row
- arena.mjs
- article
- README.zh-TW.md
- forest.py
- ResearchTests
- atlas
- model.py
- document-preview.js
- .test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote
- docs/guide/README.en.md
- guide/README.md
- spec/references/operation-guide.md
- server.mjs
- WikiTests
- ProjectWorkflow
- .store
- docking.js
- validate_proposal
- opinions.py
- Dated implementation and verification history
- test_stream.cjs
- .do_POST
- HTTPTests
- normalize_request
- rebuild
- arena.js
- mount
- research-view.js
- merge_data.py
- view_sync.py
- storage_paths.py
- verify.mjs
- prepare_arena_sprites.cjs
- mount
- providers.py
- arena.test.mjs
- refreshFocus
- specification
- explorer-ui.js
- initializeGraph
- timeline.js
- acquire
- ClassificationBatchTests
- mount
- graph-view.js
- DockerLaunchTests
- test_time_lens.cjs
- test_presentation.cjs
- Async language lifecycle
- test_graph_view.cjs
- test_time_focus.cjs
- handle
- arena-motion.js
- mount
- interaction.js
- price-chart.test.cjs
- Page
- test_exploration.cjs
- test_graph_performance.cjs
- test_interaction.cjs
- arena_performance.test.cjs
- Full-scope relations and usable time-aware evidence contract
- test_source_panel.cjs
- arena-models.js
- test_dates.cjs
- save
- package.json
- LauncherTests
- browser_project_live.cjs
- Element
- renderTimeline
- initFloatingPanel
- glow.js
- time-lens.js
- create
- guide.js
- project_uploads_dom.cjs
- test_progressive_relations.cjs
- test_sticky.cjs
- test_arena_models.py
- document_records.py
- test_graph_failure.cjs
- ProjectWorkQueue
- view
- StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout
- Main docs Pages publication
- up
- view.js
- Contextual Chat session and UI command architecture
- spec/references/arena-asset-cleanup.md
- test_glow_sync.cjs
- Temporal research implementation roadmap and evidence gates
- DocumentImportTests
- arena-panels.js
- arena-scene.js
- initHeaderResize
- test_global_relation_scope.cjs
- skills/stocknexus-document-import/SKILL.md
- arena_ui.cjs
- projects_dom.cjs
- research_workbench_dom.cjs
- create
- mount
- arena-shell.js
- i18n.js
- document_scope_dom.cjs
- project_exploration.cjs
- OperationGuideTests
- test_timeline.cjs
- focusRoot
- arena-characters.js
- init
- initWindow
- create
- Historical L2 implementation proposal
- enable_tailscale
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
- migrate_graph
- js
- main
- main
- l1_range_bdd.cjs
- AgentWorkflowTests
- test_render_budget.cjs
- test_search_draft.cjs
- wiki_polling_dom.cjs
- saveSnapshot
- arena-updates.js
- workbench-help.js
- copy_verified
- Latest deployment verification 20261210
- main
- main
- main
- Vector
- Element
- WikiHTTPTests
- WikiResponsivenessTests
- create_server
- interface
- main
- call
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
- Provider tags remain separate from News and Wiki classifications
- run_l1_bdd.sh
- ArenaModelAcceptance
- test_key_persistence.cjs
- TerminalTests
- workspace.js
- Authorized smoke reset 20261109
- WebGL diagnostics and retry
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

## Communities (244 total, 65 thin omitted)

### Community 0 - "json"
Cohesion: 0.04
Nodes (54): handle(), snapshot(), local_peer(), loopback_origins(), UnixConnection, handle(), service(), bridge() (+46 more)

### Community 1 - "pathlib"
Cohesion: 0.06
Nodes (7): GraphRepository, query_key(), WikiService, capture(), check_host_ready(), HealthcheckTests, ResearchTraceTests

### Community 2 - "wiki-view.js"
Cohesion: 0.05
Nodes (104): act(), activity(), alignedInstrument(), api(), applyState(), browse(), buttonAction(), categoryDetail() (+96 more)

### Community 3 - "Projects"
Cohesion: 0.07
Nodes (22): differences(), relative(), Projects, runner(), runner(), runner(), SemanticProjects, wiki_run() (+14 more)

### Community 4 - "browser_projects.py"
Cohesion: 0.06
Nodes (46): HostFolders, main(), do_GET(), main(), do_POST(), main(), do_GET(), do_POST() (+38 more)

### Community 5 - "service.mjs"
Cohesion: 0.04
Nodes (51): delta(), streamArena(), send(), createDocumentSegmenter(), schema, createHistory(), fail(), modelCatalog() (+43 more)

### Community 6 - "os"
Cohesion: 0.07
Nodes (31): manage(), host_checks(), choose(), main(), make_server(), read_key(), run_server(), stop_process() (+23 more)

### Community 7 - "ref_node_fs"
Cohesion: 0.03
Nodes (48): assert, fs, {JSDOM}, assert, {chromium}, fs, assert, fs (+40 more)

### Community 8 - "tempfile"
Cohesion: 0.06
Nodes (35): main(), main(), Browser, main(), main(), do_GET(), generate(), main() (+27 more)

### Community 9 - "hashlib"
Cohesion: 0.06
Nodes (29): Spec Graph HTML evidence-reading template, changed_sources(), display_hashes(), ensure_interpreter(), main(), maintain(), scan(), status() (+21 more)

### Community 10 - "projects.js"
Cohesion: 0.07
Nodes (71): action(), api(), attach(), refresh(), baseEdgeColor(), bindPicker(), browseFolder(), changeViewPreferences() (+63 more)

### Community 11 - "Regression and historical acceptance records"
Cohesion: 0.06
Nodes (29): Architecture illustration provenance, Bilingual README architecture figures, User-confirmed development preferences, HTTP API ownership and operation contracts, Progressive Project publication API, Application architecture and module ownership, Graph and research calculation definitions, Graphify-first access and legacy CodeGraph guide (+21 more)

### Community 12 - "Store"
Cohesion: 0.07
Nodes (15): Batch, search_source(), contiguous(), dates(), Store, search(), OfflineSearchTests, RegionTests (+7 more)

### Community 13 - "spec/PROJECT_MAP.md"
Cohesion: 0.03
Nodes (54): ../docs/API.md, ../graphify-out/spec-graph.html, ../README.md, .atlas-storage.json, ai-dev-experience-preferences.md, API.md, ARCHITECTURE.md, arena.css (+46 more)

### Community 14 - "math"
Cohesion: 0.09
Nodes (45): apply_map(), maps(), uv_project(), box(), curve(), cylinder(), ellipsoid(), finish() (+37 more)

### Community 15 - "classifier.py"
Cohesion: 0.07
Nodes (30): assignments(), enqueue(), InvalidBatch, OversizeOpinion, process(), save(), _save_progress(), _unresolved() (+22 more)

### Community 16 - "deduplicate"
Cohesion: 0.07
Nodes (21): relations_for(), build_relations(), _build_relations(), evaluate(), take(), deduplicate(), stream(), emit() (+13 more)

### Community 17 - "ref_node_assert"
Cohesion: 0.06
Nodes (41): assert, assert, {chromium}, fs, os, packet, path, roles (+33 more)

### Community 18 - "encode"
Cohesion: 0.09
Nodes (16): prune(), history_store(), pin_news(), ProjectResearch, read(), record_membership(), encode(), RevisionConflict (+8 more)

### Community 19 - "proposal"
Cohesion: 0.07
Nodes (31): WikiBridgeError, runner(), runner(), runner(), runner(), separate(), runner(), runner() (+23 more)

### Community 20 - "now"
Cohesion: 0.09
Nodes (29): edit(), seed(), enrich(), groups(), candidates(), complete(), enqueue(), material() (+21 more)

### Community 21 - "test_relation_settings.cjs"
Cohesion: 0.06
Nodes (42): blend(), init(), changed(), fingerprint(), load(), paint(), schedule(), parts() (+34 more)

### Community 22 - "document_pdf.py"
Cohesion: 0.10
Nodes (15): DocumentJobs, manifests(), bookmarks(), extract_pdf(), identity(), merge_passages(), normalized(), semantic_groups() (+7 more)

### Community 23 - ".plan"
Cohesion: 0.12
Nodes (8): graph_options(), main(), js(), wait(), FairnessTests, runner(), runner(), ForestTests

### Community 24 - "digest"
Cohesion: 0.09
Nodes (21): build(), evidence(), extract(), ProjectCompiler, store_for(), atomic(), copy_content(), scan() (+13 more)

### Community 25 - "Runtime startup, deployment and storage operations"
Cohesion: 0.05
Nodes (38): Docker PDF extraction, spec/RUNTIME.md, spec/RUNTIME.md, LANG, LC_ALL, run.sh script, usage(), Cross-machine database union and conflict preservation (+30 more)

### Community 26 - "arena_user_journeys.cjs"
Cohesion: 0.06
Nodes (31): assert, {chromium}, court(), {createHash}, fs, helpers, journeys, navigation() (+23 more)

### Community 27 - "app.js"
Cohesion: 0.05
Nodes (40): activeTrace, articles, autoQuerySymbol, basePayload, candidateTrace, categoryTrace, channelCatalog, channelDefinitions (+32 more)

### Community 28 - "context_api.py"
Cohesion: 0.09
Nodes (21): evidence_packet(), archived_sources(), include_news(), include_wiki(), source(), handle(), library(), news_book() (+13 more)

### Community 29 - ".for_ticker"
Cohesion: 0.08
Nodes (6): main(), js(), wait(), GraphStorageTests, MergeComparisonTests, WikiNewsCatalogTests

### Community 30 - "ref_playwright"
Cohesion: 0.05
Nodes (31): {chromium}, forms, fs, out, path, root, assert, {chromium} (+23 more)

### Community 31 - "graph_cache.py"
Cohesion: 0.09
Nodes (16): build_cached(), _connect(), _encode(), _identity(), lookup_cached(), _read(), _write(), key() (+8 more)

### Community 32 - "README.md"
Cohesion: 0.08
Nodes (11): dist/webui_2.png, docs/API.md, docs/media/stocknexus-architecture-en.png, First Docker installation, First stock search, Host folder picker setup, skills/stocknexus-document-import/, spec/DATA_MERGE.md (+3 more)

### Community 33 - "Current state chronology"
Cohesion: 0.05
Nodes (24): Arena asset selection 20261128, Arena measured journeys 20261201, Arena placards and graph freshness 20261210, Clothed plush sprites 20261129, Codex bridge and real PDF research 20261206, Cosmos concept correction 20261129, Cross computer delivery 20261206, Cross machine merge and Wiki reading 20261118 (+16 more)

### Community 34 - "row"
Cohesion: 0.14
Nodes (7): run(), MergeDataTests, row(), RevisionRecoveryTests, runner(), concurrent(), RetentionTests

### Community 35 - "arena.mjs"
Cohesion: 0.15
Nodes (36): bad(), ballot(), benches, createArena(), accessed(), cancel(), close(), event() (+28 more)

### Community 36 - "article"
Cohesion: 0.10
Nodes (22): dispatch(), validate_custom(), explore(), filter_graph(), graph_input(), rank_roots(), settings(), timeline() (+14 more)

### Community 37 - "README.zh-TW.md"
Cohesion: 0.09
Nodes (12): dist/webui_1.png, One-time upload from another device, LLM Wiki and 3D news screenshot strip, dist/webui_1.png, dist/webui_2.png, docs/API.md, docs/media/stocknexus-architecture-zh-TW.png, skills/stocknexus-document-import/ (+4 more)

### Community 38 - "forest.py"
Cohesion: 0.10
Nodes (20): adjacency_index(), trace(), select(), signature(), root_groups(), selected_graph_rows(), topic(), in_range() (+12 more)

### Community 40 - "atlas"
Cohesion: 0.06
Nodes (34): build, cap_drop, environment, image, logging, ports, read_only, restart (+26 more)

### Community 41 - "model.py"
Cohesion: 0.11
Nodes (15): annotate(), _classification(), classify(), _classify(), definitions(), version(), graph_payload(), _cached_relations() (+7 more)

### Community 42 - "document-preview.js"
Cohesion: 0.15
Nodes (32): activeDocument(), addExtracted(), changed(), extract(), follow(), jobRequest(), loadModels(), members() (+24 more)

### Community 43 - ".test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote"
Cohesion: 0.10
Nodes (12): DocumentScenarios, revise(), thesis(), joint(), L1Scenario, MemoryScenarios, corroborate(), revise() (+4 more)

### Community 44 - "docs/guide/README.en.md"
Cohesion: 0.07
Nodes (10): docs/guide/media/, /guide/, /guide/en.html, dataflow-en.html, dataflow.html, docs/, en/, en.html (+2 more)

### Community 45 - "guide/README.md"
Cohesion: 0.07
Nodes (10): /guide/, dataflow-en.html, dataflow.html, docs/, index.html, media/captures.json, media/dataflow.svg, media/en/captures.json (+2 more)

### Community 46 - "spec/references/operation-guide.md"
Cohesion: 0.09
Nodes (20): docs/guide/, /api/, .archify/dataflow-operation-guide-20261209-142310/, /guide/, BDD bilingual position preservation, BDD dataflow node navigation, BDD dialog keyboard restoration, BDD offline use (+12 more)

### Community 47 - "server.mjs"
Cohesion: 0.08
Nodes (22): APP_DIRECTORY, createChatServer(), explainError(), HttpError, main(), openBrowser(), readJson(), sendJson() (+14 more)

### Community 48 - "WikiTests"
Cohesion: 0.14
Nodes (5): WikiTests, run(), late(), bad(), bad()

### Community 49 - "ProjectWorkflow"
Cohesion: 0.11
Nodes (3): ProjectWorkflow, semantic(), delayed()

### Community 50 - ".store"
Cohesion: 0.16
Nodes (5): bind_source(), snapshot(), settings(), resolve(), ResearchWorkspaces

### Community 51 - "docking.js"
Cohesion: 0.18
Nodes (23): branch(), changed(), clear(), finish(), floatFromSlot(), hit(), init(), restore() (+15 more)

### Community 52 - "validate_proposal"
Cohesion: 0.12
Nodes (7): validate_proposal(), CompoundScenarios, WorkbenchTests, run(), run(), run(), run()

### Community 53 - "opinions.py"
Cohesion: 0.12
Nodes (15): candidates(), terms(), inactive_nodes(), instant(), load(), known(), membership(), consolidate() (+7 more)

### Community 54 - "Dated implementation and verification history"
Cohesion: 0.14
Nodes (15): Dated implementation and verification history, Graph and Arena ownership lookup, Evidence-sealed Information Debate Arena, Protocol 3 partial seating and later reviewer admission, Bilingual For / Against side placards, Graph failure diagnosis and BDD, Explorable graph architecture method, Graph glow and rendering method (+7 more)

### Community 55 - "test_stream.cjs"
Cohesion: 0.08
Nodes (12): article, assert, context, data, document, Element, elements, fs (+4 more)

### Community 56 - ".do_POST"
Cohesion: 0.13
Nodes (10): capabilities(), forget_key(), key_path(), load_key(), save_key(), validate_key(), Handler, CosmosAcceptance (+2 more)

### Community 57 - "HTTPTests"
Cohesion: 0.15
Nodes (8): generate(), generate(), served_document(), image(), script(), stylesheet(), HTTPTests, __init__()

### Community 58 - "normalize_request"
Cohesion: 0.13
Nodes (6): normalize_request(), retain_known_edges(), search_events(), ProgressiveSearchTests, InputTests, SourceWorkflowTests

### Community 59 - "rebuild"
Cohesion: 0.19
Nodes (23): date(), deleteChannel(), el(), evidenceText(), loadChannels(), loadSnapshots(), rebuild(), reclassifyCurrent() (+15 more)

### Community 60 - "arena.js"
Cohesion: 0.20
Nodes (21): adapterMenu(), admit(), card(), checkAdapters(), citations(), drag(), drawConnections(), drawPalette() (+13 more)

### Community 61 - "mount"
Cohesion: 0.19
Nodes (22): mount(), attention(), contentVisibility(), fallback(), finish(), frame(), lift(), next() (+14 more)

### Community 62 - "research-view.js"
Cohesion: 0.25
Nodes (22): api(), availability(), availabilityMessage(), availabilityOnce(), busyReason(), clearTip(), explain(), finishProgress() (+14 more)

### Community 63 - "merge_data.py"
Cohesion: 0.23
Nodes (20): report(), view_revision_triggers(), archive(), auto_row(), aux(), busy(), connect(), destination_entries() (+12 more)

### Community 64 - "view_sync.py"
Cohesion: 0.13
Nodes (9): compact_jobs(), disk_stamp(), graph_delta(), graph_epoch(), GraphViews, manifest(), migrate_view_revision(), view_state() (+1 more)

### Community 65 - "storage_paths.py"
Cohesion: 0.15
Nodes (9): ancestor(), choose_path(), disk_candidates(), walk(), load(), mountpoint(), relocate(), save() (+1 more)

### Community 66 - "verify.mjs"
Cohesion: 0.15
Nodes (13): atlasFrame(), directionIndex(), positiveInteger(), sampleFrame(), stepHeading(), wrap(), clipToCss(), latestRequestGate() (+5 more)

### Community 67 - "prepare_arena_sprites.cjs"
Cohesion: 0.10
Nodes (15): server, tools, {chromium}, crypto, forms, fs, http, out (+7 more)

### Community 68 - "mount"
Cohesion: 0.22
Nodes (18): mount(), api, connect(), message(), payload(), refreshHistory(), refreshLanguage(), refreshModels() (+10 more)

### Community 69 - "providers.py"
Cohesion: 0.16
Nodes (9): load(), measurements(), Budget, fetch(), in_range(), massive_window(), next_massive_url(), SafeRedirect (+1 more)

### Community 70 - "arena.test.mjs"
Cohesion: 0.16
Nodes (14): accountEnv(), claudeAccess(), cliReply(), createArenaAdapters(), catalog(), turn(), exec, executable() (+6 more)

### Community 71 - "refreshFocus"
Cohesion: 0.14
Nodes (21): acceptSearchGraph(), acquireRoot(), clearFocus(), clearGraphSelection(), fitNews(), focusTraceCache, newsVisible(), previewTraceCache (+13 more)

### Community 72 - "specification"
Cohesion: 0.15
Nodes (10): arr(), obj(), ref(), specification(), convert(), operation(), param(), string() (+2 more)

### Community 73 - "explorer-ui.js"
Cohesion: 0.12
Nodes (15): arrowStep(), bindWindowDrag(), end(), travel(), fitPoint(), icon(), initKey(), initSearch() (+7 more)

### Community 74 - "initializeGraph"
Cohesion: 0.20
Nodes (19): act(), applyMode(), disposeGraph(), edgeKey(), highlightTarget(), initializeGraph(), isSeparate(), rememberNetwork() (+11 more)

### Community 75 - "timeline.js"
Cohesion: 0.20
Nodes (17): day(), density(), filter(), layout(), profileGain(), range(), relationPriority(), render() (+9 more)

### Community 76 - "acquire"
Cohesion: 0.16
Nodes (5): acquire(), payload(), ProviderTests, get(), YearBoundaryTests

### Community 77 - "ClassificationBatchTests"
Cohesion: 0.21
Nodes (8): classification_batch(), pack(), ClassificationBatchTests, runner(), runner(), runner(), succeed(), runner()

### Community 78 - "mount"
Cohesion: 0.22
Nodes (13): graph(), add(), addSource(), layout(), mount(), drawChat(), drawGalaxy(), flash() (+5 more)

### Community 79 - "graph-view.js"
Cohesion: 0.19
Nodes (12): createTraceCache(), filterEdges(), groups(), mergeTags(), renderLimit(), renderSlice(), select(), settings() (+4 more)

### Community 80 - "DockerLaunchTests"
Cohesion: 0.16
Nodes (3): configure_tailscale(), merge_help(), DockerLaunchTests

### Community 81 - "test_time_lens.cjs"
Cohesion: 0.11
Nodes (14): assert, attached, camera, config, control, custom, dates, els (+6 more)

### Community 82 - "test_presentation.cjs"
Cohesion: 0.11
Nodes (15): assert, camera, controls, ctl, data, g, graph, handlers (+7 more)

### Community 83 - "Async language lifecycle"
Cohesion: 0.15
Nodes (7): 2026-12-11 — Wiki 與四個主頁的非同步語系, Async language lifecycle, AtlasI18n, BDD 與驗證, lesson-20261106-language-runtime.md, 現行契約與修正, 症狀與原因

### Community 84 - "test_graph_view.cjs"
Cohesion: 0.12
Nodes (15): annual, article(), assert, before, both, dated(), hidden, payload (+7 more)

### Community 85 - "test_time_focus.cjs"
Cohesion: 0.12
Nodes (14): assert, bounds, container, defs, doc, filtered, focus, forest (+6 more)

### Community 86 - "handle"
Cohesion: 0.23
Nodes (4): handle(), ChatBoundaryTests, Fake, TailscaleChatTests

### Community 87 - "arena-motion.js"
Cohesion: 0.17
Nodes (8): heightAt(), initialLayout(), layout(), layoutSteps(), route(), safePlacement(), assert, test

### Community 88 - "mount"
Cohesion: 0.25
Nodes (15): mount(), aim(), allowed(), cancel(), down(), escape(), floorPoint(), focusBoard() (+7 more)

### Community 89 - "interaction.js"
Cohesion: 0.22
Nodes (13): adaptiveRadius(), attach(), down(), end(), location(), move(), pick(), project() (+5 more)

### Community 90 - "price-chart.test.cjs"
Cohesion: 0.16
Nodes (13): colors(), init(), align(), paint(), model(), zoom(), assert, bars (+5 more)

### Community 91 - "Page"
Cohesion: 0.22
Nodes (3): prerequisites(), Page, ChatLauncherTests

### Community 92 - "test_exploration.cjs"
Cohesion: 0.12
Nodes (14): articles, assert, before, edges, forest, form, layout, memory (+6 more)

### Community 93 - "test_graph_performance.cjs"
Cohesion: 0.12
Nodes (15): assert, before, cache, capped, context, dense, edges, first (+7 more)

### Community 94 - "test_interaction.cjs"
Cohesion: 0.12
Nodes (13): assert, changes, controls, ctl, element, focus, graph, handlers (+5 more)

### Community 95 - "arena_performance.test.cjs"
Cohesion: 0.16
Nodes (5): create(), acquire(), trim(), assert, test

### Community 96 - "Full-scope relations and usable time-aware evidence contract"
Cohesion: 0.18
Nodes (8): BDD acceptance, Evidence and temporal projection, Evidence chain: quote fidelity, original support label, horizons, time and dependencies, Full-scope relations and usable, time-aware evidence, Full-scope relations and usable time-aware evidence contract, Interaction contract, Useful debate material, Validation evidence

### Community 97 - "test_source_panel.cjs"
Cohesion: 0.16
Nodes (9): build(), assert, before, separate(), {ui,$,drag}, assert, expanded, f (+1 more)

### Community 98 - "arena-models.js"
Cohesion: 0.16
Nodes (7): Shared Arena plush-character motion preview, actor(), characters(), contactShadow(), load(), clock(), quality()

### Community 99 - "test_dates.cjs"
Cohesion: 0.23
Nodes (10): init(), bounds(), paint(), refresh(), setMode(), quickRange(), assert, elements (+2 more)

### Community 100 - "save"
Cohesion: 0.31
Nodes (5): handle(), path(), read(), save(), WorkspaceTests

### Community 101 - "package.json"
Cohesion: 0.16
Nodes (13): dependencies, @modelcontextprotocol/sdk@^1.27.1, @openai/codex@0.166.0, @openai/codex-sdk@0.166.0, engines, node, name, private (+5 more)

### Community 102 - "LauncherTests"
Cohesion: 0.20
Nodes (5): available(), candidates(), choose_port(), port_number(), LauncherTests

### Community 103 - "browser_project_live.cjs"
Cohesion: 0.18
Nodes (11): assert, {chromium}, fs, openWiki(), path, reportPath, save(), snapshot() (+3 more)

### Community 105 - "renderTimeline"
Cohesion: 0.27
Nodes (13): attachGraphBehaviors(), displaySizeBounds(), layoutTimeBar(), positionPreview(), previewBucket(), renderTimeline(), setHovered(), sizeBounds() (+5 more)

### Community 106 - "initFloatingPanel"
Cohesion: 0.29
Nodes (13): initFloatingPanel(), activate(), constrain(), defaultPoint(), fold(), labels(), layout(), minimize() (+5 more)

### Community 107 - "glow.js"
Cohesion: 0.21
Nodes (9): appearance(), attach(), draw(), renderWithGlow(), level(), settings(), assert, first (+1 more)

### Community 108 - "time-lens.js"
Cohesion: 0.28
Nodes (12): attach(), refresh(), render(), curve(), depthScale(), init(), begin(), change() (+4 more)

### Community 109 - "create"
Cohesion: 0.23
Nodes (10): applyDelta(), create(), catalog(), graph(), snapshot(), remember(), share(), state() (+2 more)

### Community 110 - "guide.js"
Cohesion: 0.26
Nodes (11): English document and news dataflow navigation, English full-page and magnified-control tour, captures, flow(), languageLinks(), rectangle(), render(), route() (+3 more)

### Community 111 - "project_uploads_dom.cjs"
Cohesion: 0.17
Nodes (8): assert, file(), fixture(), fs, {JSDOM}, {test}, tick(), until()

### Community 112 - "test_progressive_relations.cjs"
Cohesion: 0.15
Nodes (10): assert, calls, ctx, events, fs, gate, job, painted (+2 more)

### Community 113 - "test_sticky.cjs"
Cohesion: 0.17
Nodes (10): assert, controls, ctl, emitted, focus, graph, handlers, idle (+2 more)

### Community 115 - "document_records.py"
Cohesion: 0.32
Nodes (8): node_id(), read_records(), slug(), string(), validate(), check_files(), check_hierarchy(), main()

### Community 116 - "test_graph_failure.cjs"
Cohesion: 0.18
Nodes (8): assert, context, elements, fs, get(), logs, stays3D(), vm

### Community 118 - "view"
Cohesion: 0.35
Nodes (11): able(), api(), closeBoard(), history(), paintBoard(), readiness(), restore(), selectStock() (+3 more)

### Community 119 - "StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout"
Cohesion: 0.18
Nodes (9): Rule-based Channel editor, article detail and JSON Schema inspector, Movable resizable source tools and time/price curve editor, Global evidence asset versions: app, view-relations and wiki-view 20261210-global-evidence, Graph text search, Top N roots, source grouping and independent GPU display budget, News search form: ticker, UTC dates, Google/Yahoo/Massive and private key preferences, Relation controls separate exploration thresholds from rule recomputation, Snapshot/export controls and separate node/calculation/render/status counters, Timeline and 3D recovery interface retain news and relation access (+1 more)

### Community 120 - "Main docs Pages publication"
Cohesion: 0.22
Nodes (3): docs/.nojekyll, docs/.nojekyll, docs/.nojekyll

### Community 121 - "up"
Cohesion: 0.31
Nodes (7): containers(), json_run(), main(), preflight(), run(), startup_lock(), up()

### Community 122 - "view.js"
Cohesion: 0.51
Nodes (10): activeEdges(), button(), draw(), el(), evidence(), render(), scope(), search() (+2 more)

### Community 123 - "Contextual Chat session and UI command architecture"
Cohesion: 0.20
Nodes (5): Read-only context resource routes, Cache-only research API skill, Contextual Chat session and UI command architecture, Owner-scoped persistent Chat conversation history, Research Chat evidence-chain BDD

### Community 125 - "test_glow_sync.cjs"
Cohesion: 0.18
Nodes (7): assert, camera, canvas, graph, layer, renderer, scene

### Community 126 - "Temporal research implementation roadmap and evidence gates"
Cohesion: 0.22
Nodes (5): Proposed bitemporal evidence and immutable forecast contract, November 4 read-only Temporal Wiki readiness audit, Temporal research implementation roadmap and evidence gates, Historical Temporal Wiki design validation evidence, Temporal Wiki research design

### Community 127 - "DocumentImportTests"
Cohesion: 0.35
Nodes (3): DocumentImportTests, run(), validate()

### Community 128 - "arena-panels.js"
Cohesion: 0.33
Nodes (6): announce(), finish(), move(), onFinish(), onMove(), place()

### Community 129 - "arena-scene.js"
Cohesion: 0.31
Nodes (9): dispose(), evidence(), finishMaterials(), galaxy(), draw(), invalidate(), zoom(), glassGalaxy() (+1 more)

### Community 130 - "initHeaderResize"
Cohesion: 0.31
Nodes (8): frameBrand(), initHeaderResize(), finish(), fitRows(), refresh(), render(), save(), initResize()

### Community 131 - "test_global_relation_scope.cjs"
Cohesion: 0.20
Nodes (8): Reported isolated suites, 35 Chromium checks and one authorized model sample, assert, calls, code, context, fs, rows, vm

### Community 133 - "arena_ui.cjs"
Cohesion: 0.20
Nodes (5): assert, fs, {JSDOM}, {randomUUID}, test

### Community 134 - "projects_dom.cjs"
Cohesion: 0.20
Nodes (6): assert, calls, dom, fs, {JSDOM}, pending

### Community 135 - "research_workbench_dom.cjs"
Cohesion: 0.22
Nodes (6): assert, fs, {JSDOM}, {test}, tick(), until()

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

### Community 144 - "focusRoot"
Cohesion: 0.50
Nodes (8): edgeLight(), edgeStyle(), focusRoot(), glowState(), graphHasHighlight(), graphTrace(), linkColor(), nodeColor()

### Community 145 - "arena-characters.js"
Cohesion: 0.43
Nodes (6): play(), render(), stop(), tick(), update(), wake()

### Community 146 - "init"
Cohesion: 0.46
Nodes (7): init(), finish(), limits(), persist(), refresh(), schedule(), set()

### Community 147 - "initWindow"
Cohesion: 0.43
Nodes (7): initWindow(), display(), finish(), labels(), persist(), place(), placeIcon()

### Community 148 - "create"
Cohesion: 0.43
Nodes (6): create(), draw(), interval(), navigate(), update(), zoom()

### Community 149 - "Historical L2 implementation proposal"
Cohesion: 0.29
Nodes (5): Historical L2 implementation proposal, Proposed QueryRun and SavedLens distinction, Proposed multi-axis Taxonomy, Proposed snapshot-consistent EvidenceBundle, Proposed L2 acceptance scenarios A01–A24

### Community 151 - "enable_tailscale"
Cohesion: 0.43
Nodes (5): enable_tailscale(), marker_path(), stop_owned_tailscale(), serve_ports(), serves()

### Community 153 - "adaptive_poll.cjs"
Cohesion: 0.29
Nodes (7): assert, fixture(), advance(), flush(), fs, {JSDOM}, {test}

### Community 154 - "arena_controls.cjs"
Cohesion: 0.29
Nodes (7): assert, court(), fs, {JSDOM}, {randomUUID}, test, tick()

### Community 155 - "main"
Cohesion: 0.75
Nodes (8): main(), call(), check(), click(), drag_element(), js(), measure_feedback(), slow_action()

### Community 156 - "project_graph_failure_dom.cjs"
Cohesion: 0.25
Nodes (4): assert, fs, {JSDOM}, test

### Community 158 - "Project workbench and project dropdown"
Cohesion: 0.29
Nodes (7): Project multilevel exploration and Agent scope, Project shared worker pool, Document multilevel exploration and Agent context, Project-only L1 classification, Project L2 pinned news references, Project workbench and project dropdown, Document processing shared worker pool

### Community 159 - "background-tasks.js"
Cohesion: 0.48
Nodes (5): draw(), line(), poll(), remove(), set()

### Community 160 - "document-shell.js"
Cohesion: 0.67
Nodes (6): hide(), mark(), mount(), selector(), show(), sync()

### Community 161 - "create"
Cohesion: 0.38
Nodes (5): create(), idle(), remember(), run(), tooltip()

### Community 162 - "migrate_graph"
Cohesion: 0.33
Nodes (5): _copy_rows(), mark_stock(), migrate_graph(), assign(), ticker_name()

### Community 163 - "js"
Cohesion: 0.57
Nodes (7): call(), check(), choose(), click(), js(), measure(), wait()

### Community 164 - "main"
Cohesion: 0.62
Nodes (7): main(), choose(), click(), input_event(), js(), measure(), wait()

### Community 165 - "main"
Cohesion: 0.57
Nodes (7): main(), call(), check(), click(), frame(), js(), settle()

### Community 166 - "l1_range_bdd.cjs"
Cohesion: 0.33
Nodes (6): assert, fs, {JSDOM}, {test}, tick(), until()

### Community 168 - "test_render_budget.cjs"
Cohesion: 0.29
Nodes (6): articles, assert, ids, payload, relations, slice

### Community 169 - "test_search_draft.cjs"
Cohesion: 0.29
Nodes (5): assert, draft, memory, {$,range}, reloaded

### Community 170 - "wiki_polling_dom.cjs"
Cohesion: 0.33
Nodes (6): advance(), assert, flush(), fs, {JSDOM}, {test}

### Community 171 - "saveSnapshot"
Cohesion: 0.40
Nodes (6): handleEvent(), paintProgress(), saveSnapshot(), syncSnapshotButton(), syncSourceColors(), updateDB()

### Community 172 - "arena-updates.js"
Cohesion: 0.47
Nodes (4): apply(), watch(), close(), fail()

### Community 173 - "workbench-help.js"
Cohesion: 0.53
Nodes (3): hide(), schedule(), show()

### Community 177 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), drag(), js()

### Community 178 - "main"
Cohesion: 0.67
Nodes (6): main(), call(), check(), click(), frame(), js()

### Community 179 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), js(), wait_for()

### Community 185 - "interface"
Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 187 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 188 - "call"
Cohesion: 0.90
Nodes (5): call(), choose_stock(), click(), js(), wait()

### Community 189 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), click(), js(), ready()

### Community 190 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), click(), drag(), js()

### Community 191 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 192 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 194 - "Arena hearing workbench"
Cohesion: 0.50
Nodes (3): Arena hearing workbench, Support and opposition side placards, Arena stock library and frozen hearing indexes

### Community 195 - "News API and workbench reference"
Cohesion: 0.50
Nodes (4): Self-hosted Swagger API documentation, News API and workbench reference, Source-provided tags separate from Channels and Wiki categories, Wiki frozen graph versions and root coverage

### Community 196 - "Historical price and time node-size lens"
Cohesion: 0.50
Nodes (3): Wiki forest coverage uses complete target revisions, Historical price and time node-size lens, Shared time and price-chart viewport

### Community 198 - "Saved Chat and stopped annual research 20261120"
Cohesion: 0.50
Nodes (4): Checkpoint limitation 20261116, NVDA annual acquisition 20261120, Saved Chat and stopped annual research 20261120, Three NVDA tree workers 20261120

### Community 201 - "run_l1_bdd.sh"
Cohesion: 0.67
Nodes (3): PYTHONPATH, run_group(), run_l1_bdd.sh script

### Community 211 - "WebGL diagnostics and retry"
Cohesion: 0.67
Nodes (3): references/bugfix-20261029-webgl-fallback.md, references/lesson-20261102-rendering-cache-settings.md, WebGL diagnostics and retry

## Knowledge Gaps
- **142 isolated node(s):** `LANG`, `LC_ALL`, `PYTHONPATH`, `Rule-based Channel editor, article detail and JSON Schema inspector`, `Movable resizable source tools and time/price curve editor` (+137 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1429 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **65 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `row()` connect `row` to `json`, `pathlib`, `Projects`, `browser_projects.py`, `tempfile`, `Store`, `classifier.py`, `deduplicate`, `proposal`, `now`, `.plan`, `context_api.py`, `.for_ticker`, `main`, `article`, `forest.py`, `AgentWorkflowTests`, `ResearchTests`, `.test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote`, `WikiTests`, `ProjectWorkflow`, `.store`, `validate_proposal`, `WikiHTTPTests`, `HTTPTests`, `normalize_request`, `view_sync.py`, `specification`, `acquire`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Are the 25 inferred relationships involving `WikiService` (e.g. with `UnixConnection` and `Research`) actually correct?**
  _`WikiService` has 25 INFERRED edges - model-reasoned connections that need verification._
- **What connects `LANG`, `LC_ALL`, `PYTHONPATH` to the rest of the system?**
  _142 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `json` be split into smaller, more focused modules?**
  _Cohesion score 0.0364741641337386 - nodes in this community are weakly interconnected._
- **Why does `Fixture, production, model and visual evidence boundaries` connect `pathlib` to `arena_user_journeys.cjs`, `Regression and historical acceptance records`, `browser_projects.py`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Should `pathlib` be split into smaller, more focused modules?**
  _Cohesion score 0.062257751937984496 - nodes in this community are weakly interconnected._
- **Why does `Reported isolated suites, 35 Chromium checks and one authorized model sample` connect `test_global_relation_scope.cjs` to `Full-scope relations and usable time-aware evidence contract`, `os`, `deduplicate`, `test_progressive_relations.cjs`, `encode`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._