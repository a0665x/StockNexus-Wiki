# Graph Report - stocknexus-wiki  (2026-12-17)

## Corpus Check
- Large corpus: 508 files · ~257,910 words. Semantic extraction will be expensive (many Claude tokens). Consider running on a subfolder.

## Summary
- 4892 nodes · 14108 edges · 232 communities (184 shown, 48 thin omitted)
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 1471 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `19237d21`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- WikiService
- wiki-view.js
- Projects
- projects.js
- Store
- ref_node_fs
- service.mjs
- tempfile
- graph_cache.py
- spec/PROJECT_MAP.md
- json
- model.py
- mount
- sqlite3
- re
- now
- encode
- Regression tests and acceptance records
- proposal
- ref_node_assert
- instrument
- .plan
- digest
- arena_user_journeys.cjs
- article
- row
- app.js
- arena_browser.cjs
- docker_launch.py
- forest.py
- test_time_lens.cjs
- arena.mjs
- ref_playwright
- launch.py
- README.md
- build_arena_cosmos.py
- GraphRepository
- README.zh-TW.md
- atlas
- document-preview.js
- classifier.py
- .store
- HTTPTests
- arena.js
- guide/README.md
- docs/guide/README.en.md
- storage_paths.py
- ResearchTests
- test_progressive_relations.cjs
- spec/references/operation-guide.md
- Current state chronology
- spec_graph.py
- arena.test.mjs
- main
- project_graph.py
- merge_data.py
- Runtime startup, deployment and storage operations
- ProjectWorkflow
- WikiTests
- view_sync.py
- Evidence-sealed Information Debate Arena
- argparse
- docking.js
- test_glow_sync.cjs
- validate_proposal
- test_graph_failure.cjs
- mount
- DocumentJobs
- arena-panels.js
- arena_performance.test.cjs
- research-view.js
- main
- verify.mjs
- test_presentation.cjs
- rebuild
- merge_projects.py
- opinions.py
- resolve
- chat-research-bdd-bridge.mjs
- fusion
- adaptive_poll.cjs
- explorer-ui.js
- timeline.js
- ClassificationBatchTests
- arena_ui.cjs
- mount
- graph-view.js
- test_stream.cjs
- test_graph_view.cjs
- test_time_focus.cjs
- Portable Project migration and pinned L1 snapshots
- price-chart.test.cjs
- Full-scope relations and usable time-aware evidence contract
- Graph and Arena ownership lookup
- test_exploration.cjs
- test_graph_performance.cjs
- test_interaction.cjs
- WorkbenchTests
- renderTimeline
- interaction.js
- test_source_panel.cjs
- showArticle
- test_dates.cjs
- test_arena_models.py
- Cross-machine database union and conflict preservation
- project_uploads_dom.cjs
- browser_project_live.cjs
- Handler
- initFloatingPanel
- guide.js
- server.mjs
- DocumentImportTests
- .test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote
- test_sticky.cjs
- Element
- arena-motion.js
- init
- attach
- init
- specification
- First Docker installation
- document_records.py
- ContextTests
- ProjectWorkQueue
- test_relation_settings.cjs
- refreshFocus
- News 3D 批次渲染 WebGL2 InstancedMesh
- Main docs Pages publication
- view.js
- Contextual Chat session and UI command architecture
- Temporal research implementation roadmap and evidence gates
- project_selection_dom.cjs
- APIContractTests
- handle
- create
- initHeaderResize
- attach
- create
- credentials.py
- skills/stocknexus-document-import/SKILL.md
- research_workbench_dom.cjs
- arena-models.js
- arena-shell.js
- i18n.js
- Source grouping preserves node identities
- main
- document_scope_dom.cjs
- OperationGuideTests
- test_timeline.cjs
- RevisionRecoveryTests
- focusRoot
- arena-characters.js
- arena-progress.js
- StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout
- relation-settings.js
- init
- initWindow
- create
- Historical L2 implementation proposal
- audit
- browser_price_dock.py
- main
- reclassifyCurrent
- renderNetwork
- background-tasks.js
- create
- error
- wiki_trace_report.py
- News 3D recovery without timeline fallback
- browser_live_research_availability.py
- main
- main
- browser_wiki_live_feedback.py
- l1_range_bdd.cjs
- run_project_live_sample.py
- test_render_budget.cjs
- test_search_draft.cjs
- saveSnapshot
- workbench-help.js
- Latest deployment verification 20261210
- main
- main
- TailscaleChatTests
- Vector
- Element
- WikiHTTPTests
- WikiResponsivenessTests
- create_server
- interface
- main
- main
- main
- main
- main
- price-lens.test.cjs
- News API and workbench reference
- work
- Historical price and time node-size lens
- Saved Chat and stopped annual research 20261120
- run_l1_bdd.sh
- ArenaModelAcceptance
- test_key_persistence.cjs
- workspace.js
- Authorized smoke reset 20261109
- News Graph rule-based relevance
- Architecture illustration provenance
- Document scope and unknown dates 20261204
- Fourteen stock annual batch 20261114
- L2 argument reading and Chat 20261110
- Article identity and distinct persistence lifecycles
- Project document graph, L1 and L2 boundaries
- Arena character MIT license notices
- LXGW WenKai SIL Open Font License 1.1
- English README redirect

## God Nodes (most connected - your core abstractions)
1. `row()` - 209 edges
2. `WikiService` - 148 edges
3. `proposal()` - 132 edges
4. `GraphRepository` - 113 edges
5. `Store` - 98 edges
6. `now()` - 85 edges
7. `encode()` - 79 edges
8. `digest()` - 73 edges
9. `Projects` - 70 edges
10. `Current state chronology` - 65 edges

## Surprising Connections (you probably didn't know these)
- `BDD 與驗證` --references--> `HTTPTests`  [INFERRED]
  spec/references/workbench-language-state-20261211.md → tests/test_server.py
- `strike()` --implements--> `Arena in-scene gavel 法槌`  [INFERRED]
  dist/arena-scene.js → spec/DEBATE_ARENA.md
- `症狀與原因` --references--> `translate()`  [INFERRED]
  spec/references/workbench-language-state-20261211.md → dist/wiki-view.js
- `readiness()` --implements--> `Debate and review language 開庭與評審語言`  [INFERRED]
  dist/arena.js → spec/DEBATE_ARENA.md
- `readiness()` --implements--> `Arena step cues 入席引導`  [INFERRED]
  dist/arena.js → spec/DEBATE_ARENA.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Persisted hearing event delivery to browser** — chat_arena, chat_arena_stream, news_atlas_arena, dist_arena_updates [EXTRACTED 1.00]
- **Full-universe computation, early usable results and scoped completion** — spec_references_global_relations_evidence_20261210_collection_scope, spec_references_global_relations_evidence_20261210_progressive_relation_jobs, spec_references_global_relations_evidence_20261210_complete_collection_snapshot [EXTRACTED 1.00]
- **Traceable temporal evidence for L2 and Arena** — spec_references_global_relations_evidence_20261210_evidence_chain, spec_references_global_relations_evidence_20261210_temporal_status, spec_references_global_relations_evidence_20261210_historical_project_membership, spec_references_global_relations_evidence_20261210_l2_evidence_selection, spec_references_global_relations_evidence_20261210_useful_debate_material [EXTRACTED 1.00]
- **Fixtures, live models and actual browser observations have distinct acceptance boundaries** — spec_references_news_3d_recovery_gpu_evidence_boundary, spec_references_project_workflow_validation_20261207_citation_acceptance, spec_references_temporal_wiki_validation_design_validation [INFERRED 0.85]
- **Pinned evidence preserves reproducible research across reading and transfer** — spec_data_merge_per_database_atomicity, spec_document_import_original_provenance, spec_research_layers_pinned_inputs, spec_chat_research_bdd_research_chat [INFERRED 0.85]

## Communities (232 total, 48 thin omitted)

### Community 0 - "WikiService"
Cohesion: 0.05
Nodes (12): news_snapshot(), WikiService, tree_coverage(), capture(), usage_summary(), News, progressive search, relation cache and WebGL recovery, L2 research recovery, bilingual Chat, citations and stored context, Startup, storage, launchers and online merge (+4 more)

### Community 1 - "wiki-view.js"
Cohesion: 0.05
Nodes (104): act(), activity(), alignedInstrument(), api(), applyState(), browse(), buttonAction(), categoryDetail() (+96 more)

### Community 2 - "Projects"
Cohesion: 0.06
Nodes (17): ProjectCompiler, relative(), HostFolders, ProjectResearch, read(), Projects, SemanticProjects, cancel() (+9 more)

### Community 3 - "projects.js"
Cohesion: 0.05
Nodes (84): hide(), mark(), mount(), selector(), show(), sync(), action(), api() (+76 more)

### Community 4 - "Store"
Cohesion: 0.05
Nodes (23): Batch, normalize_request(), query_key(), search_source(), contiguous(), dates(), Store, retain_known_edges() (+15 more)

### Community 5 - "ref_node_fs"
Cohesion: 0.03
Nodes (54): assert, fs, {JSDOM}, assert, {chromium}, fs, assert, fs (+46 more)

### Community 6 - "service.mjs"
Cohesion: 0.05
Nodes (49): delta(), streamArena(), send(), createDocumentSegmenter(), schema, createHistory(), fail(), modelCatalog() (+41 more)

### Community 7 - "tempfile"
Cohesion: 0.08
Nodes (18): publish_file(), publish(), call(), main(), main(), js(), wait(), call() (+10 more)

### Community 8 - "graph_cache.py"
Cohesion: 0.05
Nodes (34): dispatch(), annotate(), _classification(), classify(), _classify(), definitions(), version(), explore() (+26 more)

### Community 9 - "spec/PROJECT_MAP.md"
Cohesion: 0.03
Nodes (54): ../docs/API.md, ../graphify-out/spec-graph.html, ../README.md, .atlas-storage.json, ai-dev-experience-preferences.md, API.md, ARCHITECTURE.md, arena.css (+46 more)

### Community 10 - "json"
Cohesion: 0.08
Nodes (48): main(), PDF import, pinned revisions and mixed document scope, Project selection, uploads, file status, shared workers and graph exploration, Workbench controls, timeline, price chart and workspace restoration, Browser, main(), do_POST(), main() (+40 more)

### Community 11 - "model.py"
Cohesion: 0.06
Nodes (25): relations_for(), build_relations(), _build_relations(), evaluate(), take(), _cached_relations(), clean(), deduplicate() (+17 more)

### Community 12 - "mount"
Cohesion: 0.05
Nodes (64): courtProps(), draw(), locate(), pin(), plaque(), paint(), strike(), evidence() (+56 more)

### Community 13 - "sqlite3"
Cohesion: 0.06
Nodes (33): handle(), service(), bookmarks(), extract_pdf(), identity(), merge_passages(), normalized(), semantic_groups() (+25 more)

### Community 14 - "re"
Cohesion: 0.06
Nodes (24): validate_custom(), select(), canonical_url(), instant(), load(), measurements(), handle(), service() (+16 more)

### Community 15 - "now"
Cohesion: 0.09
Nodes (28): pin_news(), edit(), seed(), candidates(), complete(), enqueue(), material(), additional_sources() (+20 more)

### Community 16 - "encode"
Cohesion: 0.09
Nodes (11): prune(), history_store(), record_membership(), encode(), RevisionConflict, WikiStore, content(), label() (+3 more)

### Community 17 - "Regression tests and acceptance records"
Cohesion: 0.09
Nodes (29): Bilingual README architecture figures, User-confirmed development preferences, HTTP API ownership and operation contracts, Progressive Project publication API, Application architecture and module ownership, Graph and research calculation definitions, Dated implementation and verification history, Graphify-first access and legacy CodeGraph guide (+21 more)

### Community 18 - "proposal"
Cohesion: 0.07
Nodes (29): WikiBridgeError, runner(), runner(), runner(), wiki_run(), runner(), runner(), fail_second() (+21 more)

### Community 19 - "ref_node_assert"
Cohesion: 0.08
Nodes (36): assert, assert, assert, assert, assert, assert, assert, {chromium} (+28 more)

### Community 20 - "instrument"
Cohesion: 0.08
Nodes (26): evidence_packet(), archived_sources(), include_news(), include_wiki(), source(), handle(), library(), news_book() (+18 more)

### Community 21 - ".plan"
Cohesion: 0.12
Nodes (8): prepare(), main(), js(), wait(), FairnessTests, runner(), runner(), ForestTests

### Community 22 - "digest"
Cohesion: 0.10
Nodes (24): build(), evidence(), extract(), store_for(), atomic(), copy_content(), differences(), scan() (+16 more)

### Community 23 - "arena_user_journeys.cjs"
Cohesion: 0.06
Nodes (31): assert, {chromium}, court(), {createHash}, fs, helpers, journeys, navigation() (+23 more)

### Community 24 - "article"
Cohesion: 0.08
Nodes (17): article(), acquire(), Budget, fetch(), in_range(), massive_window(), next_massive_url(), rss_window() (+9 more)

### Community 25 - "row"
Cohesion: 0.12
Nodes (6): run(), MergeDataTests, PortableProjects, row(), result(), RetentionTests

### Community 26 - "app.js"
Cohesion: 0.05
Nodes (40): activeTrace, articles, autoQuerySymbol, basePayload, candidateTrace, categoryTrace, channelCatalog, channelDefinitions (+32 more)

### Community 27 - "arena_browser.cjs"
Cohesion: 0.05
Nodes (33): Arena acceptance from a clean Git checkout, Task resumption after dragging, camera orientation, occlusion, board, books and six character previews, Arena assets, HTTP delivery, shared geometry and seats, assert, avatars, {createHash}, cwd, {execFileSync} (+25 more)

### Community 28 - "docker_launch.py"
Cohesion: 0.10
Nodes (15): check_host_ready(), containers(), enable_tailscale(), host_checks(), json_run(), main(), marker_path(), merge_help() (+7 more)

### Community 29 - "forest.py"
Cohesion: 0.11
Nodes (23): adjacency_index(), trace(), groups(), bounded_groups(), groups(), in_range(), _prepare(), universe_rows() (+15 more)

### Community 30 - "test_time_lens.cjs"
Cohesion: 0.07
Nodes (27): attach(), refresh(), render(), curve(), depthScale(), init(), begin(), change() (+19 more)

### Community 31 - "arena.mjs"
Cohesion: 0.15
Nodes (35): bad(), ballot(), benches, createArena(), accessed(), cancel(), close(), event() (+27 more)

### Community 32 - "ref_playwright"
Cohesion: 0.05
Nodes (29): {chromium}, forms, fs, out, path, root, assert, {chromium} (+21 more)

### Community 33 - "launch.py"
Cohesion: 0.11
Nodes (17): configure_tailscale(), available(), candidates(), choose(), choose_port(), main(), make_server(), port_number() (+9 more)

### Community 34 - "README.md"
Cohesion: 0.09
Nodes (10): dist/webui_2.png, docs/API.md, docs/media/stocknexus-architecture-en.png, Host folder picker setup, One-time upload from another device, skills/stocknexus-document-import/, spec/DATA_MERGE.md, spec/DOCUMENT_IMPORT.md (+2 more)

### Community 35 - "build_arena_cosmos.py"
Cohesion: 0.15
Nodes (22): apply_map(), maps(), uv_project(), box(), curve(), cylinder(), ellipsoid(), finish() (+14 more)

### Community 36 - "GraphRepository"
Cohesion: 0.11
Nodes (8): _copy_rows(), GraphRepository, mark_stock(), migrate_graph(), assign(), ticker_name(), migrate_legacy(), GraphStorageTests

### Community 37 - "README.zh-TW.md"
Cohesion: 0.09
Nodes (11): dist/webui_1.png, LLM Wiki and 3D news screenshot strip, dist/webui_1.png, dist/webui_2.png, docs/API.md, docs/media/stocknexus-architecture-zh-TW.png, skills/stocknexus-document-import/, spec/DATA_MERGE.md (+3 more)

### Community 38 - "atlas"
Cohesion: 0.06
Nodes (34): build, cap_drop, environment, image, logging, ports, read_only, restart (+26 more)

### Community 39 - "document-preview.js"
Cohesion: 0.15
Nodes (32): activeDocument(), addExtracted(), changed(), extract(), follow(), jobRequest(), loadModels(), members() (+24 more)

### Community 40 - "classifier.py"
Cohesion: 0.11
Nodes (16): assignments(), enqueue(), enrich(), groups(), InvalidBatch, OversizeOpinion, process(), save() (+8 more)

### Community 41 - ".store"
Cohesion: 0.10
Nodes (5): signature(), main(), js(), wait(), WikiNewsCatalogTests

### Community 42 - "HTTPTests"
Cohesion: 0.11
Nodes (15): main(), call(), check(), frame(), js(), mouse(), wait_for(), generate() (+7 more)

### Community 43 - "arena.js"
Cohesion: 0.16
Nodes (32): able(), adapterMenu(), admit(), api(), card(), checkAdapters(), citations(), closeBoard() (+24 more)

### Community 44 - "guide/README.md"
Cohesion: 0.07
Nodes (8): /guide/, dataflow-en.html, dataflow.html, docs/, docs/guide/media/, index.html, media/dataflow.svg, source/dataflow.json

### Community 45 - "docs/guide/README.en.md"
Cohesion: 0.07
Nodes (12): /guide/, /guide/en.html, dataflow-en.html, dataflow.html, docs/, en/, en.html, media/dataflow-en.svg (+4 more)

### Community 46 - "storage_paths.py"
Cohesion: 0.09
Nodes (14): import_records(), main(), ancestor(), choose_path(), copy_verified(), copy_file(), disk_candidates(), walk() (+6 more)

### Community 47 - "ResearchTests"
Cohesion: 0.17
Nodes (3): research_facets(), ResearchTests, runner()

### Community 48 - "test_progressive_relations.cjs"
Cohesion: 0.06
Nodes (26): assert, test, assert, context, edges, fs, nodes, test (+18 more)

### Community 49 - "spec/references/operation-guide.md"
Cohesion: 0.09
Nodes (20): docs/guide/, /api/, .archify/dataflow-operation-guide-20261209-142310/, /guide/, BDD bilingual position preservation, BDD dataflow node navigation, BDD dialog keyboard restoration, BDD offline use (+12 more)

### Community 50 - "Current state chronology"
Cohesion: 0.06
Nodes (20): Arena placards and graph freshness 20261210, Bilingual operation guide 20261209, Codex bridge and real PDF research 20261206, Cross computer delivery 20261206, Cross machine merge and Wiki reading 20261118, Current state chronology, L2 locale completion 20261110, Native Project shared workbench 20261204 (+12 more)

### Community 51 - "spec_graph.py"
Cohesion: 0.13
Nodes (15): maintain(), atomic_write(), category(), checkpoint(), digest(), export_views(), git_context(), git() (+7 more)

### Community 52 - "arena.test.mjs"
Cohesion: 0.10
Nodes (20): accountEnv(), claudeAccess(), cliReply(), createArenaAdapters(), catalog(), turn(), exec, executable() (+12 more)

### Community 53 - "main"
Cohesion: 0.07
Nodes (17): main(), do_GET(), main(), do_POST(), main(), confirm(), evidence(), publish() (+9 more)

### Community 54 - "project_graph.py"
Cohesion: 0.12
Nodes (9): Spec Graph HTML evidence-reading template, changed_sources(), display_hashes(), ensure_interpreter(), main(), scan(), status(), Shared source and spec graph maintenance contract (+1 more)

### Community 55 - "merge_data.py"
Cohesion: 0.18
Nodes (24): report(), view_revision_triggers(), archive(), auto_row(), aux(), busy(), check_dependencies(), destination_entries() (+16 more)

### Community 56 - "Runtime startup, deployment and storage operations"
Cohesion: 0.09
Nodes (27): Docker PDF extraction, spec/RUNTIME.md, spec/RUNTIME.md, ../data/README.md, references/bugfix-20261029-frontend-asset-startup.md, Chat bridge startup, Single SQLite Compose service, Docker startup checks (+19 more)

### Community 57 - "ProjectWorkflow"
Cohesion: 0.10
Nodes (3): ProjectWorkflow, semantic(), delayed()

### Community 58 - "WikiTests"
Cohesion: 0.14
Nodes (5): WikiTests, run(), late(), bad(), bad()

### Community 59 - "view_sync.py"
Cohesion: 0.11
Nodes (12): compact_jobs(), disk_stamp(), graph_delta(), graph_epoch(), GraphViews, manifest(), migrate_view_revision(), view_state() (+4 more)

### Community 60 - "Evidence-sealed Information Debate Arena"
Cohesion: 0.17
Nodes (22): Arena book viewer and camera reset, Arena gavel button and readiness, Arena hearing workbench, Arena roundBoard hearing sign, Support and opposition side placards, Arena stock library and frozen hearing indexes, Arena speechLayer actor overlay, Arena court, speech and evidence BDD (+14 more)

### Community 61 - "argparse"
Cohesion: 0.14
Nodes (14): main(), main(), main(), main(), convert(), identity(), main(), call() (+6 more)

### Community 62 - "docking.js"
Cohesion: 0.19
Nodes (23): branch(), changed(), clear(), finish(), floatFromSlot(), hit(), init(), restore() (+15 more)

### Community 63 - "test_glow_sync.cjs"
Cohesion: 0.09
Nodes (16): appearance(), attach(), draw(), renderWithGlow(), level(), settings(), assert, first (+8 more)

### Community 64 - "validate_proposal"
Cohesion: 0.12
Nodes (9): validate_proposal(), CompoundScenarios, joint(), MemoryScenarios, corroborate(), revise(), repeat(), result() (+1 more)

### Community 65 - "test_graph_failure.cjs"
Cohesion: 0.08
Nodes (9): assert, context, Element, elements, fs, get(), logs, stays3D() (+1 more)

### Community 66 - "mount"
Cohesion: 0.15
Nodes (21): mount(), action(), board(), changed(), home(), key(), mount(), aim() (+13 more)

### Community 67 - "DocumentJobs"
Cohesion: 0.23
Nodes (6): DocumentJobs, manifests(), DocumentJobTests, bridge(), interrupted(), cancel_during_call()

### Community 68 - "arena-panels.js"
Cohesion: 0.17
Nodes (19): Arena keyboard and pointer dividers, announce(), apply(), bind(), bounds(), finish(), fit(), move() (+11 more)

### Community 69 - "arena_performance.test.cjs"
Cohesion: 0.10
Nodes (9): create(), acquire(), trim(), assert, test, assert, {chromium}, fs (+1 more)

### Community 70 - "research-view.js"
Cohesion: 0.25
Nodes (22): api(), availability(), availabilityMessage(), availabilityOnce(), busyReason(), clearTip(), explain(), finishProgress() (+14 more)

### Community 71 - "main"
Cohesion: 0.15
Nodes (8): manage(), prerequisites(), Page, main(), do_GET(), do_POST(), test_origin(), ChatLauncherTests

### Community 72 - "verify.mjs"
Cohesion: 0.15
Nodes (13): atlasFrame(), directionIndex(), positiveInteger(), sampleFrame(), stepHeading(), wrap(), clipToCss(), latestRequestGate() (+5 more)

### Community 73 - "test_presentation.cjs"
Cohesion: 0.09
Nodes (16): assert, camera, Color, controls, ctl, data, g, graph (+8 more)

### Community 74 - "rebuild"
Cohesion: 0.19
Nodes (22): act(), applyMode(), disposeGraph(), edgeKey(), highlightTarget(), initializeGraph(), isSeparate(), rebuild() (+14 more)

### Community 75 - "merge_projects.py"
Cohesion: 0.22
Nodes (14): Graph, inventory(), safe_path(), check(), copy_database(), discover(), generation(), history_imported() (+6 more)

### Community 76 - "opinions.py"
Cohesion: 0.14
Nodes (15): inactive_nodes(), instant(), load(), known(), membership(), consolidate(), keywords(), same_proposition() (+7 more)

### Community 77 - "resolve"
Cohesion: 0.21
Nodes (6): handle(), snapshot(), label(), resolve(), ResearchWorkspaces, runner()

### Community 78 - "chat-research-bdd-bridge.mjs"
Cohesion: 0.11
Nodes (16): dependencies, @modelcontextprotocol/sdk@^1.27.1, @openai/codex@0.166.0, @openai/codex-sdk@0.166.0, engines, node, name, private (+8 more)

### Community 79 - "fusion"
Cohesion: 0.13
Nodes (11): runner(), runner(), runner(), AgentWorkflowTests, publish(), run(), runner(), fusion() (+3 more)

### Community 80 - "adaptive_poll.cjs"
Cohesion: 0.10
Nodes (18): Adaptive polling, idle readiness and stale replies, assert, fixture(), advance(), flush(), fs, {JSDOM}, {test} (+10 more)

### Community 81 - "explorer-ui.js"
Cohesion: 0.12
Nodes (15): arrowStep(), bindWindowDrag(), end(), travel(), fitPoint(), icon(), initKey(), initSearch() (+7 more)

### Community 82 - "timeline.js"
Cohesion: 0.20
Nodes (17): day(), density(), filter(), layout(), profileGain(), range(), relationPriority(), render() (+9 more)

### Community 83 - "ClassificationBatchTests"
Cohesion: 0.21
Nodes (8): classification_batch(), pack(), ClassificationBatchTests, runner(), runner(), runner(), succeed(), runner()

### Community 84 - "arena_ui.cjs"
Cohesion: 0.11
Nodes (12): assert, court(), fs, {JSDOM}, {randomUUID}, test, tick(), assert (+4 more)

### Community 85 - "mount"
Cohesion: 0.22
Nodes (13): graph(), add(), addSource(), layout(), mount(), drawChat(), drawGalaxy(), flash() (+5 more)

### Community 86 - "graph-view.js"
Cohesion: 0.19
Nodes (12): createTraceCache(), filterEdges(), groups(), mergeTags(), renderLimit(), renderSlice(), select(), settings() (+4 more)

### Community 87 - "test_stream.cjs"
Cohesion: 0.12
Nodes (12): Provider tags remain separate from News and Wiki classifications, Background search identity follows the submitted ticker, article, assert, context, data, document, elements (+4 more)

### Community 88 - "test_graph_view.cjs"
Cohesion: 0.12
Nodes (15): annual, article(), assert, before, both, dated(), hidden, payload (+7 more)

### Community 89 - "test_time_focus.cjs"
Cohesion: 0.12
Nodes (14): assert, bounds, container, defs, doc, filtered, focus, forest (+6 more)

### Community 90 - "Portable Project migration and pinned L1 snapshots"
Cohesion: 0.14
Nodes (14): Project multilevel exploration and Agent scope, Project shared worker pool, Document multilevel exploration and Agent context, Project-only L1 classification, Project L2 pinned news references, Project workbench and project dropdown, Document knowledge trees and per-file progress, Project host folder selection dialog (+6 more)

### Community 91 - "price-chart.test.cjs"
Cohesion: 0.16
Nodes (13): colors(), init(), align(), paint(), model(), zoom(), assert, bars (+5 more)

### Community 92 - "Full-scope relations and usable time-aware evidence contract"
Cohesion: 0.17
Nodes (9): BDD acceptance, Evidence and temporal projection, Evidence chain: quote fidelity, original support label, horizons, time and dependencies, Full-scope relations and usable, time-aware evidence, Full-scope relations and usable time-aware evidence contract, Interaction contract, Reported isolated suites, 35 Chromium checks and one authorized model sample, Useful debate material (+1 more)

### Community 93 - "Graph and Arena ownership lookup"
Cohesion: 0.25
Nodes (11): Graph and Arena ownership lookup, Glass galaxy and direct character manipulation, Graph failure diagnosis and BDD, Explorable graph architecture method, Graph glow and rendering method, Reusable web visualization methods, Traceable scene asset pipeline, Scene interaction failure lessons and BDD (+3 more)

### Community 94 - "test_exploration.cjs"
Cohesion: 0.12
Nodes (14): articles, assert, before, edges, forest, form, layout, memory (+6 more)

### Community 95 - "test_graph_performance.cjs"
Cohesion: 0.12
Nodes (15): assert, before, cache, capped, context, dense, edges, first (+7 more)

### Community 96 - "test_interaction.cjs"
Cohesion: 0.12
Nodes (13): assert, changes, controls, ctl, element, focus, graph, handlers (+5 more)

### Community 97 - "WorkbenchTests"
Cohesion: 0.23
Nodes (5): WorkbenchTests, run(), run(), run(), run()

### Community 98 - "renderTimeline"
Cohesion: 0.23
Nodes (15): attachGraphBehaviors(), displaySizeBounds(), layoutTimeBar(), positionPreview(), previewBucket(), renderTimeline(), rootFeedback(), searchRuntimeRoots() (+7 more)

### Community 99 - "interaction.js"
Cohesion: 0.24
Nodes (13): adaptiveRadius(), attach(), down(), end(), location(), move(), pick(), project() (+5 more)

### Community 100 - "test_source_panel.cjs"
Cohesion: 0.16
Nodes (9): build(), assert, before, separate(), {ui,$,drag}, assert, expanded, f (+1 more)

### Community 101 - "showArticle"
Cohesion: 0.30
Nodes (14): date(), el(), evidenceText(), loadSnapshots(), renderArticleList(), renderNodeJson(), renderRootResults(), restoreSnapshot() (+6 more)

### Community 102 - "test_dates.cjs"
Cohesion: 0.23
Nodes (10): init(), bounds(), paint(), refresh(), setMode(), quickRange(), assert, elements (+2 more)

### Community 103 - "test_arena_models.py"
Cohesion: 0.24
Nodes (4): origin(), sha(), glb(), values()

### Community 104 - "Cross-machine database union and conflict preservation"
Cohesion: 0.18
Nodes (11): merge_data.sh script, Cross-machine database union and conflict preservation, Document collection revisions and originals, Exchange and ticker identity preflight, Wiki version remapping and imported evidence time, Project conflict policy and blocked_projects, Mixed Wiki research_inputs and deferred_l1_revisions, Portable data scope and --stock-only preview (+3 more)

### Community 105 - "project_uploads_dom.cjs"
Cohesion: 0.15
Nodes (9): Portable merge BDD acceptance, assert, file(), fixture(), fs, {JSDOM}, {test}, tick() (+1 more)

### Community 106 - "browser_project_live.cjs"
Cohesion: 0.18
Nodes (11): assert, {chromium}, fs, openWiki(), path, reportPath, save(), snapshot() (+3 more)

### Community 107 - "Handler"
Cohesion: 0.21
Nodes (4): capabilities(), Handler, CosmosAcceptance, ArenaStreamTests

### Community 108 - "initFloatingPanel"
Cohesion: 0.29
Nodes (13): initFloatingPanel(), activate(), constrain(), defaultPoint(), fold(), labels(), layout(), minimize() (+5 more)

### Community 109 - "guide.js"
Cohesion: 0.26
Nodes (11): English document and news dataflow navigation, English full-page and magnified-control tour, captures, flow(), languageLinks(), rectangle(), render(), route() (+3 more)

### Community 110 - "server.mjs"
Cohesion: 0.26
Nodes (9): APP_DIRECTORY, createChatServer(), explainError(), HttpError, main(), openBrowser(), readJson(), sendJson() (+1 more)

### Community 111 - "DocumentImportTests"
Cohesion: 0.27
Nodes (4): DocumentImportTests, run(), validate(), upload()

### Community 112 - ".test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote"
Cohesion: 0.32
Nodes (3): DocumentScenarios, revise(), thesis()

### Community 113 - "test_sticky.cjs"
Cohesion: 0.17
Nodes (10): assert, controls, ctl, emitted, focus, graph, handlers, idle (+2 more)

### Community 115 - "arena-motion.js"
Cohesion: 0.24
Nodes (6): heightAt(), initialLayout(), layout(), layoutSteps(), route(), safePlacement()

### Community 116 - "init"
Cohesion: 0.24
Nodes (7): clock(), quality(), init(), apply(), busy(), cancel(), paint()

### Community 117 - "attach"
Cohesion: 0.30
Nodes (10): ready(), Global evidence views and News 3D batch assets, attach(), advance(), fallback(), force(), reset(), send() (+2 more)

### Community 118 - "init"
Cohesion: 0.35
Nodes (11): blend(), init(), changed(), fingerprint(), load(), paint(), schedule(), parts() (+3 more)

### Community 119 - "specification"
Cohesion: 0.27
Nodes (9): loopback_origins(), arr(), obj(), ref(), specification(), convert(), operation(), param() (+1 more)

### Community 120 - "First Docker installation"
Cohesion: 0.18
Nodes (7): First Docker installation, First stock search, LANG, LC_ALL, run.sh script, usage(), Local Python launcher

### Community 121 - "document_records.py"
Cohesion: 0.32
Nodes (8): node_id(), read_records(), slug(), string(), validate(), check_files(), check_hierarchy(), main()

### Community 124 - "test_relation_settings.cjs"
Cohesion: 0.17
Nodes (9): a, assert, b, base, elements, group, isolate, memory (+1 more)

### Community 125 - "refreshFocus"
Cohesion: 0.22
Nodes (11): acceptSearchGraph(), acquireRoot(), clearFocus(), clearGraphSelection(), previewTraceCache, refreshCategory(), refreshFocus(), setHighlightMode() (+3 more)

### Community 127 - "Main docs Pages publication"
Cohesion: 0.22
Nodes (3): docs/.nojekyll, docs/.nojekyll, docs/.nojekyll

### Community 128 - "view.js"
Cohesion: 0.51
Nodes (10): activeEdges(), button(), draw(), el(), evidence(), render(), scope(), search() (+2 more)

### Community 129 - "Contextual Chat session and UI command architecture"
Cohesion: 0.20
Nodes (5): Read-only context resource routes, Cache-only research API skill, Contextual Chat session and UI command architecture, Owner-scoped persistent Chat conversation history, Research Chat evidence-chain BDD

### Community 130 - "Temporal research implementation roadmap and evidence gates"
Cohesion: 0.22
Nodes (5): Proposed bitemporal evidence and immutable forecast contract, November 4 read-only Temporal Wiki readiness audit, Temporal research implementation roadmap and evidence gates, Historical Temporal Wiki design validation evidence, Temporal Wiki research design

### Community 131 - "project_selection_dom.cjs"
Cohesion: 0.18
Nodes (4): assert, fs, {JSDOM}, test

### Community 133 - "handle"
Cohesion: 0.33
Nodes (3): handle(), ChatBoundaryTests, Fake

### Community 134 - "create"
Cohesion: 0.29
Nodes (6): create(), clear(), interval(), run(), schedule(), Live Wiki catalog refresh after CLI merge

### Community 135 - "initHeaderResize"
Cohesion: 0.31
Nodes (8): frameBrand(), initHeaderResize(), finish(), fitRows(), refresh(), render(), save(), initResize()

### Community 136 - "attach"
Cohesion: 0.40
Nodes (9): attach(), dispose(), fill(), finish(), prepare(), release(), restore(), createBatch() (+1 more)

### Community 137 - "create"
Cohesion: 0.33
Nodes (8): applyDelta(), create(), catalog(), graph(), snapshot(), remember(), share(), state()

### Community 138 - "credentials.py"
Cohesion: 0.31
Nodes (6): forget_key(), key_path(), load_key(), save_key(), validate_key(), CredentialsTests

### Community 140 - "research_workbench_dom.cjs"
Cohesion: 0.22
Nodes (6): assert, fs, {JSDOM}, {test}, tick(), until()

### Community 141 - "arena-models.js"
Cohesion: 0.28
Nodes (5): Shared Arena plush-character motion preview, actor(), characters(), contactShadow(), load()

### Community 142 - "arena-shell.js"
Cohesion: 0.31
Nodes (4): activate(), fit(), leave(), markMode()

### Community 143 - "i18n.js"
Cohesion: 0.36
Nodes (6): refresh(), setLanguage(), start(), t(), termLabel(), translateNode()

### Community 145 - "main"
Cohesion: 0.28
Nodes (6): main(), choose_workers(), click(), do_GET(), evidence(), publish()

### Community 146 - "document_scope_dom.cjs"
Cohesion: 0.28
Nodes (8): assert, fixture(), fs, {JSDOM}, read(), {test}, tick(), until()

### Community 148 - "test_timeline.cjs"
Cohesion: 0.22
Nodes (7): assert, byId, defs, filtered, result, view, zones

### Community 149 - "RevisionRecoveryTests"
Cohesion: 0.22
Nodes (4): RevisionRecoveryTests, observed(), runner(), concurrent()

### Community 150 - "focusRoot"
Cohesion: 0.50
Nodes (8): edgeLight(), edgeStyle(), focusRoot(), glowState(), graphHasHighlight(), graphTrace(), linkColor(), nodeColor()

### Community 151 - "arena-characters.js"
Cohesion: 0.43
Nodes (6): play(), render(), stop(), tick(), update(), wake()

### Community 152 - "arena-progress.js"
Cohesion: 0.57
Nodes (7): closeCloud(), cloudText(), expand(), makeCloud(), leave(), render(), speech()

### Community 153 - "StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout"
Cohesion: 0.25
Nodes (7): Rule-based Channel editor, article detail and JSON Schema inspector, Movable resizable source tools and time/price curve editor, News search form: ticker, UTC dates, Google/Yahoo/Massive and private key preferences, Relation controls separate exploration thresholds from rule recomputation, Snapshot/export controls and separate node/calculation/render/status counters, Timeline and 3D recovery interface retain news and relation access, StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout

### Community 154 - "relation-settings.js"
Cohesion: 0.43
Nodes (7): evidence(), explain(), tooltip(), content(), hide(), show(), display()

### Community 155 - "init"
Cohesion: 0.46
Nodes (7): init(), finish(), limits(), persist(), refresh(), schedule(), set()

### Community 156 - "initWindow"
Cohesion: 0.43
Nodes (7): initWindow(), display(), finish(), labels(), persist(), place(), placeIcon()

### Community 157 - "create"
Cohesion: 0.43
Nodes (6): create(), draw(), interval(), navigate(), update(), zoom()

### Community 158 - "Historical L2 implementation proposal"
Cohesion: 0.29
Nodes (5): Historical L2 implementation proposal, Proposed QueryRun and SavedLens distinction, Proposed multi-axis Taxonomy, Proposed snapshot-consistent EvidenceBundle, Proposed L2 acceptance scenarios A01–A24

### Community 159 - "audit"
Cohesion: 0.39
Nodes (5): audit(), citations(), fail(), read(), WikiDataAuditTests

### Community 160 - "browser_price_dock.py"
Cohesion: 0.54
Nodes (6): call(), click(), drag_to(), js(), rect(), wait()

### Community 161 - "main"
Cohesion: 0.75
Nodes (8): main(), call(), check(), click(), drag_element(), js(), measure_feedback(), slow_action()

### Community 162 - "reclassifyCurrent"
Cohesion: 0.33
Nodes (7): deleteChannel(), loadChannels(), reclassifyCurrent(), renderChannelFilter(), renderChannelManager(), resetChannelForm(), tagText()

### Community 163 - "renderNetwork"
Cohesion: 0.38
Nodes (7): fitNews(), focusTraceCache, newsVisible(), readingRenderBudget(), renderNetwork(), resumeNews(), viewPriority()

### Community 164 - "background-tasks.js"
Cohesion: 0.48
Nodes (5): draw(), line(), poll(), remove(), set()

### Community 165 - "create"
Cohesion: 0.38
Nodes (5): create(), idle(), remember(), run(), tooltip()

### Community 166 - "error"
Cohesion: 0.67
Nodes (6): api(), error(), load(), paint(), refreshHistory(), showReport()

### Community 168 - "News 3D recovery without timeline fallback"
Cohesion: 0.33
Nodes (4): references/bugfix-20261029-webgl-fallback.md, references/lesson-20261102-rendering-cache-settings.md, News 3D recovery without timeline fallback, WebGL diagnostics and retry

### Community 169 - "browser_live_research_availability.py"
Cohesion: 0.71
Nodes (5): call(), choose_stock(), click(), js(), wait()

### Community 170 - "main"
Cohesion: 0.62
Nodes (7): main(), choose(), click(), input_event(), js(), measure(), wait()

### Community 171 - "main"
Cohesion: 0.57
Nodes (7): main(), call(), check(), click(), frame(), js(), settle()

### Community 172 - "browser_wiki_live_feedback.py"
Cohesion: 0.62
Nodes (5): call(), click(), js(), measure(), wait()

### Community 173 - "l1_range_bdd.cjs"
Cohesion: 0.33
Nodes (6): assert, fs, {JSDOM}, {test}, tick(), until()

### Community 174 - "run_project_live_sample.py"
Cohesion: 0.33
Nodes (4): browser(), Handler, status(), wait_job()

### Community 175 - "test_render_budget.cjs"
Cohesion: 0.29
Nodes (6): articles, assert, ids, payload, relations, slice

### Community 176 - "test_search_draft.cjs"
Cohesion: 0.29
Nodes (5): assert, draft, memory, {$,range}, reloaded

### Community 177 - "saveSnapshot"
Cohesion: 0.40
Nodes (6): handleEvent(), paintProgress(), saveSnapshot(), syncSnapshotButton(), syncSourceColors(), updateDB()

### Community 178 - "workbench-help.js"
Cohesion: 0.53
Nodes (3): hide(), schedule(), show()

### Community 180 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), drag(), js()

### Community 181 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), js(), wait_for()

### Community 188 - "interface"
Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 190 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 191 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), click(), js(), ready()

### Community 192 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), click(), drag(), js()

### Community 193 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 194 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 195 - "price-lens.test.cjs"
Cohesion: 0.40
Nodes (4): assert, data, outlier, part

### Community 196 - "News API and workbench reference"
Cohesion: 0.50
Nodes (4): Self-hosted Swagger API documentation, News API and workbench reference, Source-provided tags separate from Channels and Wiki categories, Wiki frozen graph versions and root coverage

### Community 197 - "work"
Cohesion: 0.83
Nodes (3): emit(), work(), progress()

### Community 198 - "Historical price and time node-size lens"
Cohesion: 0.50
Nodes (3): Wiki forest coverage uses complete target revisions, Historical price and time node-size lens, Shared time and price-chart viewport

### Community 199 - "Saved Chat and stopped annual research 20261120"
Cohesion: 0.50
Nodes (4): Checkpoint limitation 20261116, NVDA annual acquisition 20261120, Saved Chat and stopped annual research 20261120, Three NVDA tree workers 20261120

### Community 201 - "run_l1_bdd.sh"
Cohesion: 0.67
Nodes (3): PYTHONPATH, run_group(), run_l1_bdd.sh script

## Knowledge Gaps
- **137 isolated node(s):** `PYTHONPATH`, `LANG`, `LC_ALL`, `Rule-based Channel editor, article detail and JSON Schema inspector`, `Movable resizable source tools and time/price curve editor` (+132 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1429 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **48 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.