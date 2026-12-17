# Graph Report - stocknexus-wiki  (2026-12-17)

## Corpus Check
- Large corpus: 508 files · ~257,574 words. Semantic extraction will be expensive (many Claude tokens). Consider running on a subfolder.

## Summary
- 4887 nodes · 14075 edges · 233 communities (179 shown, 54 thin omitted)
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 1460 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6a0690f0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- WikiService
- wiki-view.js
- Projects
- os
- service.mjs
- ref_node_fs
- json
- projects.js
- docker_launch.py
- Store
- now
- spec/PROJECT_MAP.md
- deduplicate
- Regression tests and acceptance records
- project_graph.py
- tempfile
- merge_data.py
- encode
- ref_node_assert
- digest
- providers.py
- test_relation_settings.cjs
- Research
- hashlib
- arena_user_journeys.cjs
- app.js
- .start
- re
- .process
- test_time_lens.cjs
- sqlite3
- .for_ticker
- run
- arena.mjs
- normalize_request
- arena_browser.cjs
- store.py
- storage_paths.py
- ref_playwright
- atlas
- document-preview.js
- .plan
- validate_proposal
- arena.js
- guide/README.md
- docs/guide/README.en.md
- document_jobs.py
- test_progressive_relations.cjs
- spec/references/operation-guide.md
- Current state chronology
- argparse
- arena.test.mjs
- README.md
- HTTPTests
- Evidence-sealed Information Debate Arena
- context_api.py
- view_sync.py
- build_arena_cosmos.py
- arena.py
- row
- README.zh-TW.md
- ProjectWorkflow
- channels.py
- specification
- documents.py
- Runtime startup, deployment and storage operations
- test_stream.cjs
- test_glow_sync.cjs
- test_graph_failure.cjs
- mount
- .store
- main
- server.mjs
- arena-panels.js
- DocumentJobs
- rebuild
- research-view.js
- verify.mjs
- test_presentation.cjs
- ClassificationBatchTests
- renderNetwork
- docking.js
- chat-research-bdd-bridge.mjs
- adaptive_poll.cjs
- explorer-ui.js
- Application architecture and module ownership
- initializeGraph
- timeline.js
- test_arena_models.py
- Cross-machine database union and conflict preservation
- arena_ui.cjs
- mount
- mount
- graph-view.js
- arena-characters.js
- test_graph_view.cjs
- test_time_focus.cjs
- arena_performance.test.cjs
- arena-scene.js
- mount
- price-chart.test.cjs
- Full-scope relations and usable time-aware evidence contract
- Source grouping preserves node identities
- Graph and Arena ownership lookup
- test_exploration.cjs
- test_graph_performance.cjs
- test_interaction.cjs
- interaction.js
- query
- test_source_panel.cjs
- .ingest
- test_dates.cjs
- wiki_trace_report.py
- project_uploads_dom.cjs
- browser_project_live.cjs
- renderTimeline
- initFloatingPanel
- guide.js
- skills/stocknexus-document-import/SKILL.md
- .test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote
- test_sticky.cjs
- arena-motion.js
- attach
- document_records.py
- Async language lifecycle
- ContextTests
- ProjectWorkQueue
- News 3D 批次渲染 WebGL2 InstancedMesh
- Main docs Pages publication
- document_evidence.py
- view.js
- Temporal research implementation roadmap and evidence gates
- Page
- Project workbench and project dropdown
- create
- initHeaderResize
- attach
- create
- credentials.py
- project_wiki_mode_dom.cjs
- projects_dom.cjs
- research_workbench_dom.cjs
- mount
- courtProps
- arena-shell.js
- i18n.js
- browser_live_interactions.py
- document_scope_dom.cjs
- APIContractTests
- OperationGuideTests
- test_timeline.cjs
- focusRoot
- StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout
- init
- initWindow
- create
- Historical L2 implementation proposal
- Host folder picker setup
- audit
- main
- test_wiki_responsiveness.py
- background-tasks.js
- document-shell.js
- create
- main
- main
- test_render_budget.cjs
- test_search_draft.cjs
- saveSnapshot
- arena-updates.js
- workbench-help.js
- LLM Wiki and 3D news screenshot strip
- First Docker installation
- Latest deployment verification 20261210
- main
- main
- Vector
- Element
- WikiHTTPTests
- Directional sprite assets and procedural poses
- Dwell-activated binary split docking
- background_tasks.py
- create_server
- interface
- 2026-12-11 — Wiki 與四個主頁的非同步語系
- main
- main
- main
- main
- main
- renderMarkdown
- News API and workbench reference
- batches
- Saved Chat and stopped annual research 20261120
- run_l1_bdd.sh
- test_key_persistence.cjs
- TerminalTests
- workspace.js
- Authorized smoke reset 20261109
- main
- News Graph rule-based relevance
- Docker PDF extraction
- Document scope and unknown dates 20261204
- Fourteen stock annual batch 20261114
- L2 argument reading and Chat 20261110
- ../data/README.md
- references/bugfix-20261029-frontend-asset-startup.md
- do_POST
- ResearchTraceTests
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
- `resize()` --implements--> `Arena chat composer resize 對話輸入區高度`  [INFERRED]
  dist/arena-panels.js → spec/DEBATE_ARENA.md
- `readiness()` --implements--> `Arena step cues 入席引導`  [INFERRED]
  dist/arena.js → spec/DEBATE_ARENA.md
- `plaque()` --implements--> `Bilingual For / Against side placards`  [INFERRED]
  dist/arena-scene.js → spec/DEBATE_ARENA.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Persisted hearing event delivery to browser** — chat_arena, chat_arena_stream, news_atlas_arena, dist_arena_updates [EXTRACTED 1.00]
- **Full-universe computation, early usable results and scoped completion** — spec_references_global_relations_evidence_20261210_collection_scope, spec_references_global_relations_evidence_20261210_progressive_relation_jobs, spec_references_global_relations_evidence_20261210_complete_collection_snapshot [EXTRACTED 1.00]
- **Traceable temporal evidence for L2 and Arena** — spec_references_global_relations_evidence_20261210_evidence_chain, spec_references_global_relations_evidence_20261210_temporal_status, spec_references_global_relations_evidence_20261210_historical_project_membership, spec_references_global_relations_evidence_20261210_l2_evidence_selection, spec_references_global_relations_evidence_20261210_useful_debate_material [EXTRACTED 1.00]
- **Fixtures, live models and actual browser observations have distinct acceptance boundaries** — spec_references_news_3d_recovery_gpu_evidence_boundary, spec_references_project_workflow_validation_20261207_citation_acceptance, spec_references_temporal_wiki_validation_design_validation [INFERRED 0.85]
- **Pinned evidence preserves reproducible research across reading and transfer** — spec_data_merge_per_database_atomicity, spec_document_import_original_provenance, spec_research_layers_pinned_inputs, spec_chat_research_bdd_research_chat [INFERRED 0.85]

## Communities (233 total, 54 thin omitted)

### Community 0 - "WikiService"
Cohesion: 0.05
Nodes (20): GraphRepository, query_key(), WikiService, capture(), usage_summary(), L2 research recovery, bilingual Chat, citations and stored context, Wiki cache, parallel tree checkpoints, taxonomy and publication recovery, runner() (+12 more)

### Community 1 - "wiki-view.js"
Cohesion: 0.05
Nodes (104): act(), activity(), alignedInstrument(), api(), applyState(), browse(), buttonAction(), categoryDetail() (+96 more)

### Community 2 - "Projects"
Cohesion: 0.06
Nodes (20): news_snapshot(), copy_content(), differences(), relative(), scan(), HostFolders, Projects, HostFolderBDD (+12 more)

### Community 3 - "os"
Cohesion: 0.07
Nodes (34): main(), manage(), prerequisites(), publish_file(), choose_path(), disk_candidates(), walk(), call() (+26 more)

### Community 4 - "service.mjs"
Cohesion: 0.05
Nodes (49): delta(), streamArena(), send(), createDocumentSegmenter(), schema, createHistory(), fail(), modelCatalog() (+41 more)

### Community 5 - "ref_node_fs"
Cohesion: 0.03
Nodes (54): assert, fs, {JSDOM}, assert, {chromium}, fs, assert, fs (+46 more)

### Community 6 - "json"
Cohesion: 0.08
Nodes (42): PDF import, pinned revisions and mixed document scope, Project selection, uploads, file status, shared workers and graph exploration, Workbench controls, timeline, price chart and workspace restoration, main(), do_POST(), main(), do_GET(), do_POST() (+34 more)

### Community 7 - "projects.js"
Cohesion: 0.07
Nodes (71): action(), api(), attach(), refresh(), baseEdgeColor(), bindPicker(), browseFolder(), changeViewPreferences() (+63 more)

### Community 8 - "docker_launch.py"
Cohesion: 0.06
Nodes (31): check_host_ready(), configure_tailscale(), containers(), enable_tailscale(), host_checks(), json_run(), main(), marker_path() (+23 more)

### Community 9 - "Store"
Cohesion: 0.07
Nodes (18): _copy_rows(), mark_stock(), migrate_graph(), Batch, search_source(), contiguous(), dates(), Store (+10 more)

### Community 10 - "now"
Cohesion: 0.07
Nodes (32): edit(), seed(), assignments(), enqueue(), enrich(), groups(), InvalidBatch, process() (+24 more)

### Community 11 - "spec/PROJECT_MAP.md"
Cohesion: 0.03
Nodes (54): ../docs/API.md, ../graphify-out/spec-graph.html, ../README.md, .atlas-storage.json, ai-dev-experience-preferences.md, API.md, ARCHITECTURE.md, arena.css (+46 more)

### Community 12 - "deduplicate"
Cohesion: 0.07
Nodes (23): relations_for(), build_relations(), _build_relations(), evaluate(), take(), _cached_relations(), deduplicate(), stream() (+15 more)

### Community 13 - "Regression tests and acceptance records"
Cohesion: 0.06
Nodes (26): Architecture illustration provenance, Bilingual README architecture figures, Read-only context resource routes, Cache-only research API skill, User-confirmed development preferences, HTTP API ownership and operation contracts, Progressive Project publication API, Dated implementation and verification history (+18 more)

### Community 14 - "project_graph.py"
Cohesion: 0.07
Nodes (24): Spec Graph HTML evidence-reading template, changed_sources(), display_hashes(), ensure_interpreter(), main(), maintain(), scan(), status() (+16 more)

### Community 15 - "tempfile"
Cohesion: 0.09
Nodes (26): main(), main(), Browser, main(), do_GET(), generate(), main(), do_GET() (+18 more)

### Community 16 - "merge_data.py"
Cohesion: 0.10
Nodes (42): assign(), ticker_name(), Graph, report(), view_revision_triggers(), archive(), auto_row(), aux() (+34 more)

### Community 17 - "encode"
Cohesion: 0.09
Nodes (11): prune(), record_membership(), encode(), WikiStore, content(), label(), timed(), EvidenceChainTests (+3 more)

### Community 18 - "ref_node_assert"
Cohesion: 0.08
Nodes (36): assert, assert, assert, assert, assert, assert, assert, {chromium} (+28 more)

### Community 19 - "digest"
Cohesion: 0.08
Nodes (24): build(), evidence(), extract(), ProjectCompiler, store_for(), atomic(), candidates(), terms() (+16 more)

### Community 20 - "providers.py"
Cohesion: 0.07
Nodes (18): instant(), load(), measurements(), acquire(), Budget, fetch(), in_range(), massive_window() (+10 more)

### Community 21 - "test_relation_settings.cjs"
Cohesion: 0.06
Nodes (42): blend(), init(), changed(), fingerprint(), load(), paint(), schedule(), parts() (+34 more)

### Community 22 - "Research"
Cohesion: 0.12
Nodes (8): enabled(), handle_research(), obj(), Research, research_facets(), ResearchTests, runner(), runner()

### Community 23 - "hashlib"
Cohesion: 0.09
Nodes (19): build_cached(), _connect(), _encode(), _identity(), lookup_cached(), _read(), _write(), graph_payload() (+11 more)

### Community 24 - "arena_user_journeys.cjs"
Cohesion: 0.06
Nodes (31): assert, {chromium}, court(), {createHash}, fs, helpers, journeys, navigation() (+23 more)

### Community 25 - "app.js"
Cohesion: 0.05
Nodes (40): activeTrace, articles, autoQuerySymbol, basePayload, candidateTrace, categoryTrace, channelCatalog, channelDefinitions (+32 more)

### Community 26 - ".start"
Cohesion: 0.11
Nodes (10): WikiTests, run(), all_types(), late(), run(), run(), run(), bad() (+2 more)

### Community 27 - "re"
Cohesion: 0.11
Nodes (23): dispatch(), validate_custom(), explore(), filter_graph(), graph_input(), rank_roots(), settings(), timeline() (+15 more)

### Community 28 - ".process"
Cohesion: 0.09
Nodes (15): WikiBridgeError, tree_coverage(), settings(), ParallelTests, runner(), runner(), bridge(), runner() (+7 more)

### Community 29 - "test_time_lens.cjs"
Cohesion: 0.07
Nodes (27): attach(), refresh(), render(), curve(), depthScale(), init(), begin(), change() (+19 more)

### Community 30 - "sqlite3"
Cohesion: 0.11
Nodes (20): adjacency_index(), trace(), select(), cached_market(), graph_options(), selected_graph_rows(), in_range(), _prepare() (+12 more)

### Community 31 - ".for_ticker"
Cohesion: 0.10
Nodes (5): main(), js(), wait(), GraphStorageTests, WikiNewsCatalogTests

### Community 32 - "run"
Cohesion: 0.13
Nodes (3): run(), MergeDataTests, PortableProjects

### Community 33 - "arena.mjs"
Cohesion: 0.15
Nodes (35): bad(), ballot(), benches, createArena(), accessed(), cancel(), close(), event() (+27 more)

### Community 34 - "normalize_request"
Cohesion: 0.08
Nodes (10): capabilities(), normalize_request(), Handler, retain_known_edges(), search_events(), work(), ArenaStreamTests, ProgressiveSearchTests (+2 more)

### Community 35 - "arena_browser.cjs"
Cohesion: 0.06
Nodes (30): Arena acceptance from a clean Git checkout, Task resumption after dragging, camera orientation, occlusion, board, books and six character previews, Arena assets, HTTP delivery, shared geometry and seats, assert, avatars, {createHash}, cwd, {execFileSync} (+22 more)

### Community 36 - "store.py"
Cohesion: 0.09
Nodes (20): topic(), inactive_nodes(), instant(), load(), known(), membership(), additional_sources(), consolidate() (+12 more)

### Community 37 - "storage_paths.py"
Cohesion: 0.08
Nodes (12): import_records(), main(), ancestor(), copy_verified(), copy_file(), load(), mountpoint(), relocate() (+4 more)

### Community 38 - "ref_playwright"
Cohesion: 0.05
Nodes (27): {chromium}, forms, fs, out, path, root, assert, {chromium} (+19 more)

### Community 39 - "atlas"
Cohesion: 0.06
Nodes (34): build, cap_drop, environment, image, logging, ports, read_only, restart (+26 more)

### Community 40 - "document-preview.js"
Cohesion: 0.15
Nodes (32): activeDocument(), addExtracted(), changed(), extract(), follow(), jobRequest(), loadModels(), members() (+24 more)

### Community 41 - ".plan"
Cohesion: 0.14
Nodes (7): signature(), prepare(), ForestTests, runner(), checked(), fail_second(), success()

### Community 42 - "validate_proposal"
Cohesion: 0.14
Nodes (18): bounded_groups(), groups(), process(), lane(), running(), state(), validate_fusion(), validate_proposal() (+10 more)

### Community 43 - "arena.js"
Cohesion: 0.16
Nodes (32): able(), adapterMenu(), admit(), api(), card(), checkAdapters(), citations(), closeBoard() (+24 more)

### Community 44 - "guide/README.md"
Cohesion: 0.07
Nodes (8): /guide/, dataflow-en.html, dataflow.html, docs/, docs/guide/media/, index.html, media/dataflow.svg, source/dataflow.json

### Community 45 - "docs/guide/README.en.md"
Cohesion: 0.07
Nodes (12): /guide/, /guide/en.html, dataflow-en.html, dataflow.html, docs/, en/, en.html, media/dataflow-en.svg (+4 more)

### Community 46 - "document_jobs.py"
Cohesion: 0.11
Nodes (15): handle(), manifests(), service(), bookmarks(), extract_pdf(), identity(), merge_passages(), normalized() (+7 more)

### Community 47 - "test_progressive_relations.cjs"
Cohesion: 0.06
Nodes (26): assert, test, assert, context, edges, fs, nodes, test (+18 more)

### Community 48 - "spec/references/operation-guide.md"
Cohesion: 0.09
Nodes (20): docs/guide/, /api/, .archify/dataflow-operation-guide-20261209-142310/, /guide/, BDD bilingual position preservation, BDD dataflow node navigation, BDD dialog keyboard restoration, BDD offline use (+12 more)

### Community 49 - "Current state chronology"
Cohesion: 0.06
Nodes (20): Arena placards and graph freshness 20261210, Bilingual operation guide 20261209, Codex bridge and real PDF research 20261206, Cross computer delivery 20261206, Cross machine merge and Wiki reading 20261118, Current state chronology, L2 locale completion 20261110, Native Project shared workbench 20261204 (+12 more)

### Community 50 - "argparse"
Cohesion: 0.08
Nodes (16): quality_terms(), main(), main(), main(), audit(), main(), convert(), identity() (+8 more)

### Community 51 - "arena.test.mjs"
Cohesion: 0.10
Nodes (20): accountEnv(), claudeAccess(), cliReply(), createArenaAdapters(), catalog(), turn(), exec, executable() (+12 more)

### Community 52 - "README.md"
Cohesion: 0.10
Nodes (9): dist/webui_2.png, docs/API.md, docs/media/stocknexus-architecture-en.png, skills/stocknexus-document-import/, spec/DATA_MERGE.md, spec/DOCUMENT_IMPORT.md, spec/PROJECT_MAP.md, spec/RESEARCH_LAYERS.md (+1 more)

### Community 53 - "HTTPTests"
Cohesion: 0.12
Nodes (15): main(), call(), check(), frame(), js(), mouse(), wait_for(), generate() (+7 more)

### Community 54 - "Evidence-sealed Information Debate Arena"
Cohesion: 0.13
Nodes (24): Arena book viewer and camera reset, Arena gavel button and readiness, Arena hearing workbench, closeCloud(), expand(), makeCloud(), leave(), render() (+16 more)

### Community 55 - "context_api.py"
Cohesion: 0.13
Nodes (19): evidence_packet(), archived_sources(), include_news(), include_wiki(), source(), library(), news_book(), topic_clues() (+11 more)

### Community 56 - "view_sync.py"
Cohesion: 0.10
Nodes (12): compact_jobs(), disk_stamp(), graph_delta(), graph_epoch(), GraphViews, manifest(), migrate_view_revision(), view_state() (+4 more)

### Community 57 - "build_arena_cosmos.py"
Cohesion: 0.19
Nodes (19): apply_map(), maps(), uv_project(), box(), curve(), cylinder(), ellipsoid(), finish() (+11 more)

### Community 58 - "arena.py"
Cohesion: 0.12
Nodes (11): handle(), handle(), local_peer(), loopback_origins(), UnixConnection, handle(), handle_bind(), handle() (+3 more)

### Community 59 - "row"
Cohesion: 0.15
Nodes (8): row(), result(), WorkbenchTests, run(), run(), run(), run(), RetentionTests

### Community 60 - "README.zh-TW.md"
Cohesion: 0.11
Nodes (8): docs/API.md, docs/media/stocknexus-architecture-zh-TW.png, skills/stocknexus-document-import/, spec/DATA_MERGE.md, spec/DOCUMENT_IMPORT.md, spec/PROJECT_MAP.md, spec/RESEARCH_LAYERS.md, spec/RUNTIME.md

### Community 61 - "ProjectWorkflow"
Cohesion: 0.11
Nodes (3): ProjectWorkflow, semantic(), delayed()

### Community 62 - "channels.py"
Cohesion: 0.14
Nodes (11): annotate(), _classification(), classify(), _classify(), definitions(), version(), check(), main() (+3 more)

### Community 63 - "specification"
Cohesion: 0.12
Nodes (12): arr(), obj(), ref(), specification(), convert(), operation(), param(), string() (+4 more)

### Community 64 - "documents.py"
Cohesion: 0.17
Nodes (11): archive(), bind_source(), encode(), folder(), import_stream(), validate_graph(), validate_stock_binding(), snapshot() (+3 more)

### Community 65 - "Runtime startup, deployment and storage operations"
Cohesion: 0.10
Nodes (26): LANG, LC_ALL, run.sh script, usage(), Detached Project folder reattachment /api/projects/reconnect, Chat bridge startup, Single SQLite Compose service, Docker startup checks (+18 more)

### Community 66 - "test_stream.cjs"
Cohesion: 0.07
Nodes (13): Background search identity follows the submitted ticker, article, assert, context, data, document, Element, elements (+5 more)

### Community 67 - "test_glow_sync.cjs"
Cohesion: 0.09
Nodes (16): appearance(), attach(), draw(), renderWithGlow(), level(), settings(), assert, first (+8 more)

### Community 68 - "test_graph_failure.cjs"
Cohesion: 0.08
Nodes (9): assert, context, Element, elements, fs, get(), logs, stays3D() (+1 more)

### Community 69 - "mount"
Cohesion: 0.19
Nodes (24): mount(), attention(), contentVisibility(), fallback(), finish(), frame(), lift(), next() (+16 more)

### Community 70 - ".store"
Cohesion: 0.11
Nodes (6): AgentWorkflowTests, publish(), MergeComparisonTests, FairnessTests, runner(), runner()

### Community 71 - "main"
Cohesion: 0.08
Nodes (13): main(), do_GET(), runner(), main(), main(), do_GET(), evidence(), publish() (+5 more)

### Community 72 - "server.mjs"
Cohesion: 0.11
Nodes (18): APP_DIRECTORY, createChatServer(), explainError(), HttpError, main(), openBrowser(), readJson(), sendJson() (+10 more)

### Community 73 - "arena-panels.js"
Cohesion: 0.17
Nodes (19): Arena keyboard and pointer dividers, announce(), apply(), bind(), bounds(), finish(), fit(), move() (+11 more)

### Community 74 - "DocumentJobs"
Cohesion: 0.25
Nodes (5): DocumentJobs, DocumentJobTests, bridge(), interrupted(), cancel_during_call()

### Community 75 - "rebuild"
Cohesion: 0.19
Nodes (23): date(), deleteChannel(), el(), evidenceText(), loadChannels(), loadSnapshots(), rebuild(), reclassifyCurrent() (+15 more)

### Community 76 - "research-view.js"
Cohesion: 0.25
Nodes (22): api(), availability(), availabilityMessage(), availabilityOnce(), busyReason(), clearTip(), explain(), finishProgress() (+14 more)

### Community 77 - "verify.mjs"
Cohesion: 0.15
Nodes (13): atlasFrame(), directionIndex(), positiveInteger(), sampleFrame(), stepHeading(), wrap(), clipToCss(), latestRequestGate() (+5 more)

### Community 78 - "test_presentation.cjs"
Cohesion: 0.09
Nodes (16): assert, camera, Color, controls, ctl, data, g, graph (+8 more)

### Community 79 - "ClassificationBatchTests"
Cohesion: 0.17
Nodes (9): classification_batch(), pack(), OversizeOpinion, ClassificationBatchTests, runner(), runner(), runner(), succeed() (+1 more)

### Community 80 - "renderNetwork"
Cohesion: 0.14
Nodes (21): acceptSearchGraph(), acquireRoot(), clearFocus(), clearGraphSelection(), fitNews(), focusTraceCache, newsVisible(), previewTraceCache (+13 more)

### Community 81 - "docking.js"
Cohesion: 0.26
Nodes (20): branch(), changed(), clear(), finish(), floatFromSlot(), hit(), init(), restore() (+12 more)

### Community 82 - "chat-research-bdd-bridge.mjs"
Cohesion: 0.11
Nodes (16): dependencies, @modelcontextprotocol/sdk@^1.27.1, @openai/codex@0.166.0, @openai/codex-sdk@0.166.0, engines, node, name, private (+8 more)

### Community 83 - "adaptive_poll.cjs"
Cohesion: 0.10
Nodes (18): Adaptive polling, idle readiness and stale replies, assert, fixture(), advance(), flush(), fs, {JSDOM}, {test} (+10 more)

### Community 84 - "explorer-ui.js"
Cohesion: 0.12
Nodes (15): arrowStep(), bindWindowDrag(), end(), travel(), fitPoint(), icon(), initKey(), initSearch() (+7 more)

### Community 85 - "Application architecture and module ownership"
Cohesion: 0.14
Nodes (12): Application architecture and module ownership, Graph and research calculation definitions, Wiki forest coverage uses complete target revisions, Graphify-first access and legacy CodeGraph guide, Article identity and distinct persistence lifecycles, Historical price and time node-size lens, Shared time and price-chart viewport, Cross-feature behavior invariants (+4 more)

### Community 86 - "initializeGraph"
Cohesion: 0.20
Nodes (19): act(), applyMode(), disposeGraph(), edgeKey(), highlightTarget(), initializeGraph(), isSeparate(), rememberNetwork() (+11 more)

### Community 87 - "timeline.js"
Cohesion: 0.20
Nodes (17): day(), density(), filter(), layout(), profileGain(), range(), relationPriority(), render() (+9 more)

### Community 88 - "test_arena_models.py"
Cohesion: 0.16
Nodes (4): CosmosAcceptance, ArenaModelAcceptance, glb(), values()

### Community 89 - "Cross-machine database union and conflict preservation"
Cohesion: 0.13
Nodes (14): merge_data.sh script, Cross-machine database union and conflict preservation, Document collection revisions and originals, Exchange and ticker identity preflight, Wiki version remapping and imported evidence time, Project conflict policy and blocked_projects, Portable Project migration and pinned L1 snapshots, Project registry switch and directory recovery (+6 more)

### Community 90 - "arena_ui.cjs"
Cohesion: 0.11
Nodes (12): assert, court(), fs, {JSDOM}, {randomUUID}, test, tick(), assert (+4 more)

### Community 91 - "mount"
Cohesion: 0.22
Nodes (13): graph(), add(), addSource(), layout(), mount(), drawChat(), drawGalaxy(), flash() (+5 more)

### Community 92 - "mount"
Cohesion: 0.30
Nodes (17): mount(), api, connect(), message(), payload(), refreshHistory(), refreshLanguage(), refreshModels() (+9 more)

### Community 93 - "graph-view.js"
Cohesion: 0.19
Nodes (12): createTraceCache(), filterEdges(), groups(), mergeTags(), renderLimit(), renderSlice(), select(), settings() (+4 more)

### Community 94 - "arena-characters.js"
Cohesion: 0.17
Nodes (11): Shared Arena plush-character motion preview, play(), render(), stop(), tick(), update(), wake(), actor() (+3 more)

### Community 95 - "test_graph_view.cjs"
Cohesion: 0.12
Nodes (15): annual, article(), assert, before, both, dated(), hidden, payload (+7 more)

### Community 96 - "test_time_focus.cjs"
Cohesion: 0.12
Nodes (14): assert, bounds, container, defs, doc, filtered, focus, forest (+6 more)

### Community 97 - "arena_performance.test.cjs"
Cohesion: 0.15
Nodes (5): create(), acquire(), trim(), assert, test

### Community 98 - "arena-scene.js"
Cohesion: 0.19
Nodes (11): evidence(), finishMaterials(), galaxy(), draw(), fit(), hideTip(), invalidate(), reset() (+3 more)

### Community 99 - "mount"
Cohesion: 0.25
Nodes (15): mount(), aim(), allowed(), cancel(), down(), escape(), floorPoint(), focusBoard() (+7 more)

### Community 100 - "price-chart.test.cjs"
Cohesion: 0.16
Nodes (13): colors(), init(), align(), paint(), model(), zoom(), assert, bars (+5 more)

### Community 101 - "Full-scope relations and usable time-aware evidence contract"
Cohesion: 0.17
Nodes (9): BDD acceptance, Evidence and temporal projection, Evidence chain: quote fidelity, original support label, horizons, time and dependencies, Full-scope relations and usable, time-aware evidence, Full-scope relations and usable time-aware evidence contract, Interaction contract, Reported isolated suites, 35 Chromium checks and one authorized model sample, Useful debate material (+1 more)

### Community 102 - "Source grouping preserves node identities"
Cohesion: 0.14
Nodes (6): references/bugfix-20261029-webgl-fallback.md, references/lesson-20261102-rendering-cache-settings.md, News 3D recovery without timeline fallback, Source grouping preserves node identities, View-first relation preview and deferred completion, WebGL diagnostics and retry

### Community 103 - "Graph and Arena ownership lookup"
Cohesion: 0.25
Nodes (11): Graph and Arena ownership lookup, Glass galaxy and direct character manipulation, Graph failure diagnosis and BDD, Explorable graph architecture method, Graph glow and rendering method, Reusable web visualization methods, Traceable scene asset pipeline, Scene interaction failure lessons and BDD (+3 more)

### Community 104 - "test_exploration.cjs"
Cohesion: 0.12
Nodes (14): articles, assert, before, edges, forest, form, layout, memory (+6 more)

### Community 105 - "test_graph_performance.cjs"
Cohesion: 0.12
Nodes (15): assert, before, cache, capped, context, dense, edges, first (+7 more)

### Community 106 - "test_interaction.cjs"
Cohesion: 0.12
Nodes (13): assert, changes, controls, ctl, element, focus, graph, handlers (+5 more)

### Community 107 - "interaction.js"
Cohesion: 0.24
Nodes (13): adaptiveRadius(), attach(), down(), end(), location(), move(), pick(), project() (+5 more)

### Community 108 - "query"
Cohesion: 0.26
Nodes (6): handle_import(), query(), DocumentImportTests, run(), validate(), upload()

### Community 109 - "test_source_panel.cjs"
Cohesion: 0.16
Nodes (9): build(), assert, before, separate(), {ui,$,drag}, assert, expanded, f (+1 more)

### Community 110 - ".ingest"
Cohesion: 0.22
Nodes (6): MemoryScenarios, corroborate(), revise(), repeat(), result(), quote()

### Community 111 - "test_dates.cjs"
Cohesion: 0.23
Nodes (10): init(), bounds(), paint(), refresh(), setMode(), quickRange(), assert, elements (+2 more)

### Community 112 - "wiki_trace_report.py"
Cohesion: 0.16
Nodes (3): summarize(), TraceTests, runner()

### Community 113 - "project_uploads_dom.cjs"
Cohesion: 0.15
Nodes (9): Portable merge BDD acceptance, assert, file(), fixture(), fs, {JSDOM}, {test}, tick() (+1 more)

### Community 114 - "browser_project_live.cjs"
Cohesion: 0.18
Nodes (11): assert, {chromium}, fs, openWiki(), path, reportPath, save(), snapshot() (+3 more)

### Community 115 - "renderTimeline"
Cohesion: 0.27
Nodes (13): attachGraphBehaviors(), displaySizeBounds(), layoutTimeBar(), positionPreview(), previewBucket(), renderTimeline(), setHovered(), sizeBounds() (+5 more)

### Community 116 - "initFloatingPanel"
Cohesion: 0.29
Nodes (13): initFloatingPanel(), activate(), constrain(), defaultPoint(), fold(), labels(), layout(), minimize() (+5 more)

### Community 117 - "guide.js"
Cohesion: 0.26
Nodes (11): English document and news dataflow navigation, English full-page and magnified-control tour, captures, flow(), languageLinks(), rectangle(), render(), route() (+3 more)

### Community 119 - ".test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote"
Cohesion: 0.32
Nodes (3): DocumentScenarios, revise(), thesis()

### Community 120 - "test_sticky.cjs"
Cohesion: 0.17
Nodes (10): assert, controls, ctl, emitted, focus, graph, handlers, idle (+2 more)

### Community 121 - "arena-motion.js"
Cohesion: 0.24
Nodes (6): heightAt(), initialLayout(), layout(), layoutSteps(), route(), safePlacement()

### Community 122 - "attach"
Cohesion: 0.30
Nodes (10): ready(), Global evidence views and News 3D batch assets, attach(), advance(), fallback(), force(), reset(), send() (+2 more)

### Community 123 - "document_records.py"
Cohesion: 0.32
Nodes (8): node_id(), read_records(), slug(), string(), validate(), check_files(), check_hierarchy(), main()

### Community 124 - "Async language lifecycle"
Cohesion: 0.24
Nodes (3): Async language lifecycle, AtlasI18n, lesson-20261106-language-runtime.md

### Community 128 - "Main docs Pages publication"
Cohesion: 0.22
Nodes (3): docs/.nojekyll, docs/.nojekyll, docs/.nojekyll

### Community 129 - "document_evidence.py"
Cohesion: 0.25
Nodes (5): active_nodes(), has_bindings(), groups(), _source_snapshot(), workload()

### Community 130 - "view.js"
Cohesion: 0.51
Nodes (10): activeEdges(), button(), draw(), el(), evidence(), render(), scope(), search() (+2 more)

### Community 131 - "Temporal research implementation roadmap and evidence gates"
Cohesion: 0.22
Nodes (5): Proposed bitemporal evidence and immutable forecast contract, November 4 read-only Temporal Wiki readiness audit, Temporal research implementation roadmap and evidence gates, Historical Temporal Wiki design validation evidence, Temporal Wiki research design

### Community 133 - "Project workbench and project dropdown"
Cohesion: 0.22
Nodes (10): Project multilevel exploration and Agent scope, Project shared worker pool, Document multilevel exploration and Agent context, Project-only L1 classification, Project L2 pinned news references, Project workbench and project dropdown, Document knowledge trees and per-file progress, Project host folder selection dialog (+2 more)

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

### Community 139 - "project_wiki_mode_dom.cjs"
Cohesion: 0.20
Nodes (4): assert, fs, {JSDOM}, test

### Community 140 - "projects_dom.cjs"
Cohesion: 0.20
Nodes (6): assert, calls, dom, fs, {JSDOM}, pending

### Community 141 - "research_workbench_dom.cjs"
Cohesion: 0.22
Nodes (6): assert, fs, {JSDOM}, {test}, tick(), until()

### Community 142 - "mount"
Cohesion: 0.39
Nodes (6): mount(), action(), board(), changed(), home(), key()

### Community 143 - "courtProps"
Cohesion: 0.28
Nodes (7): courtProps(), draw(), locate(), pin(), plaque(), paint(), strike()

### Community 144 - "arena-shell.js"
Cohesion: 0.31
Nodes (4): activate(), fit(), leave(), markMode()

### Community 145 - "i18n.js"
Cohesion: 0.36
Nodes (6): refresh(), setLanguage(), start(), t(), termLabel(), translateNode()

### Community 146 - "browser_live_interactions.py"
Cohesion: 0.56
Nodes (7): call(), check(), choose(), click(), js(), measure(), wait()

### Community 147 - "document_scope_dom.cjs"
Cohesion: 0.28
Nodes (8): assert, fixture(), fs, {JSDOM}, read(), {test}, tick(), until()

### Community 150 - "test_timeline.cjs"
Cohesion: 0.22
Nodes (7): assert, byId, defs, filtered, result, view, zones

### Community 151 - "focusRoot"
Cohesion: 0.50
Nodes (8): edgeLight(), edgeStyle(), focusRoot(), glowState(), graphHasHighlight(), graphTrace(), linkColor(), nodeColor()

### Community 152 - "StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout"
Cohesion: 0.25
Nodes (7): Rule-based Channel editor, article detail and JSON Schema inspector, Movable resizable source tools and time/price curve editor, News search form: ticker, UTC dates, Google/Yahoo/Massive and private key preferences, Relation controls separate exploration thresholds from rule recomputation, Snapshot/export controls and separate node/calculation/render/status counters, Timeline and 3D recovery interface retain news and relation access, StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout

### Community 153 - "init"
Cohesion: 0.46
Nodes (7): init(), finish(), limits(), persist(), refresh(), schedule(), set()

### Community 154 - "initWindow"
Cohesion: 0.43
Nodes (7): initWindow(), display(), finish(), labels(), persist(), place(), placeIcon()

### Community 155 - "create"
Cohesion: 0.43
Nodes (6): create(), draw(), interval(), navigate(), update(), zoom()

### Community 156 - "Historical L2 implementation proposal"
Cohesion: 0.29
Nodes (5): Historical L2 implementation proposal, Proposed QueryRun and SavedLens distinction, Proposed multi-axis Taxonomy, Proposed snapshot-consistent EvidenceBundle, Proposed L2 acceptance scenarios A01–A24

### Community 158 - "audit"
Cohesion: 0.39
Nodes (5): audit(), citations(), fail(), read(), WikiDataAuditTests

### Community 159 - "main"
Cohesion: 0.75
Nodes (8): main(), call(), check(), click(), drag_element(), js(), measure_feedback(), slow_action()

### Community 161 - "background-tasks.js"
Cohesion: 0.48
Nodes (5): draw(), line(), poll(), remove(), set()

### Community 162 - "document-shell.js"
Cohesion: 0.67
Nodes (6): hide(), mark(), mount(), selector(), show(), sync()

### Community 163 - "create"
Cohesion: 0.38
Nodes (5): create(), idle(), remember(), run(), tooltip()

### Community 164 - "main"
Cohesion: 0.62
Nodes (7): main(), choose(), click(), input_event(), js(), measure(), wait()

### Community 165 - "main"
Cohesion: 0.57
Nodes (7): main(), call(), check(), click(), frame(), js(), settle()

### Community 166 - "test_render_budget.cjs"
Cohesion: 0.29
Nodes (6): articles, assert, ids, payload, relations, slice

### Community 167 - "test_search_draft.cjs"
Cohesion: 0.29
Nodes (5): assert, draft, memory, {$,range}, reloaded

### Community 168 - "saveSnapshot"
Cohesion: 0.40
Nodes (6): handleEvent(), paintProgress(), saveSnapshot(), syncSnapshotButton(), syncSourceColors(), updateDB()

### Community 169 - "arena-updates.js"
Cohesion: 0.47
Nodes (4): apply(), watch(), close(), fail()

### Community 170 - "workbench-help.js"
Cohesion: 0.53
Nodes (3): hide(), schedule(), show()

### Community 171 - "LLM Wiki and 3D news screenshot strip"
Cohesion: 0.33
Nodes (4): dist/webui_1.png, LLM Wiki and 3D news screenshot strip, dist/webui_1.png, dist/webui_2.png

### Community 174 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), drag(), js()

### Community 175 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), js(), wait_for()

### Community 180 - "Dwell-activated binary split docking"
Cohesion: 0.50
Nodes (3): attach(), constrain(), end()

### Community 181 - "background_tasks.py"
Cohesion: 0.60
Nodes (3): handle(), snapshot(), label()

### Community 183 - "interface"
Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 185 - "2026-12-11 — Wiki 與四個主頁的非同步語系"
Cohesion: 0.40
Nodes (4): 2026-12-11 — Wiki 與四個主頁的非同步語系, BDD 與驗證, 現行契約與修正, 症狀與原因

### Community 186 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 187 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), click(), js(), ready()

### Community 188 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), click(), drag(), js()

### Community 189 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 190 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 192 - "News API and workbench reference"
Cohesion: 0.50
Nodes (4): Self-hosted Swagger API documentation, News API and workbench reference, Source-provided tags separate from Channels and Wiki categories, Wiki frozen graph versions and root coverage

### Community 193 - "batches"
Cohesion: 0.50
Nodes (3): root_groups(), batches(), score()

### Community 194 - "Saved Chat and stopped annual research 20261120"
Cohesion: 0.50
Nodes (4): Checkpoint limitation 20261116, NVDA annual acquisition 20261120, Saved Chat and stopped annual research 20261120, Three NVDA tree workers 20261120

### Community 197 - "run_l1_bdd.sh"
Cohesion: 0.67
Nodes (3): PYTHONPATH, run_group(), run_l1_bdd.sh script

### Community 206 - "main"
Cohesion: 1.00
Nodes (3): main(), js(), wait()

## Knowledge Gaps
- **137 isolated node(s):** `PYTHONPATH`, `LANG`, `LC_ALL`, `English document and news dataflow navigation`, `繁中文件與新聞資料流導覽` (+132 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1429 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **54 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.