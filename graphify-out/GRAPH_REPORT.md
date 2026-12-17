# Graph Report - stocknexus-wiki  (2026-12-17)

## Corpus Check
- Large corpus: 508 files · ~256,746 words. Semantic extraction will be expensive (many Claude tokens). Consider running on a subfolder.

## Summary
- 4860 nodes · 13983 edges · 227 communities (177 shown, 50 thin omitted)
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 1425 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `10e5919d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pathlib
- wiki-view.js
- WikiService
- Projects
- server.py
- run
- threading
- service.mjs
- ref_node_fs
- Regression tests and acceptance records
- spec/PROJECT_MAP.md
- projects.js
- research.py
- tempfile
- json
- proposal
- now
- .plan
- encode
- deduplicate
- ref_node_assert
- normalize_request
- test_relation_settings.cjs
- project_graph.py
- row
- Store
- ref_node_path
- arena_user_journeys.cjs
- app.js
- Research
- arena_browser.cjs
- article
- price_lens.py
- README.md
- test_document_pdf.py
- instrument
- README.zh-TW.md
- arena.mjs
- .for_ticker
- Runtime startup, deployment and storage operations
- build_arena_cosmos.py
- arena.test.mjs
- atlas
- document-preview.js
- store.py
- test_progressive_relations.cjs
- verify.mjs
- guide/README.md
- docs/guide/README.en.md
- spec/references/operation-guide.md
- Current state chronology
- argparse
- Evidence-sealed Information Debate Arena
- forest.py
- HTTPTests
- Cross-machine database union and conflict preservation
- ProjectWorkflow
- explorer-ui.js
- hashlib
- snapshots.py
- build_cached
- WikiTests
- parallel.py
- mount
- DocumentJobs
- rebuild
- arena.js
- mount
- research-view.js
- arena_ui.cjs
- .store
- view_sync.py
- renderNetwork
- docking.js
- resolve
- test_wiki_classification_batches.py
- chat-research-bdd-bridge.mjs
- fusion
- main
- adaptive_poll.cjs
- up
- initializeGraph
- timeline.js
- .ingest
- mount
- mount
- graph-view.js
- .do_POST
- relocate
- test_time_lens.cjs
- test_presentation.cjs
- arena-characters.js
- test_stream.cjs
- Async language lifecycle
- test_graph_view.cjs
- test_time_focus.cjs
- handle
- arena-scene.js
- price-chart.test.cjs
- Page
- test_exploration.cjs
- test_graph_performance.cjs
- test_interaction.cjs
- glow.js
- Full-scope relations and usable time-aware evidence contract
- test_source_panel.cjs
- test_dates.cjs
- initWindow
- project_uploads_dom.cjs
- browser_project_live.cjs
- Element
- renderTimeline
- time-lens.js
- guide.js
- server.mjs
- DocumentImportTests
- .test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote
- test_sticky.cjs
- Element
- arena-motion.js
- arena_performance.test.cjs
- attach
- interaction.js
- APIContractTests
- document_records.py
- test_graph_failure.cjs
- ProjectWorkQueue
- view
- News 3D 批次渲染 WebGL2 InstancedMesh
- Main docs Pages publication
- view.js
- test_glow_sync.cjs
- Temporal research implementation roadmap and evidence gates
- create
- arena-panels.js
- initHeaderResize
- attach
- create
- skills/stocknexus-document-import/SKILL.md
- project_wiki_mode_dom.cjs
- projects_dom.cjs
- research_workbench_dom.cjs
- arena-shell.js
- i18n.js
- Shared source and spec graph maintenance contract
- Source grouping preserves node identities
- browser_live_interactions.py
- document_scope_dom.cjs
- OperationGuideTests
- test_timeline.cjs
- focusRoot
- courtProps
- StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout
- init
- create
- Historical L2 implementation proposal
- main
- Element
- background-tasks.js
- document-shell.js
- create
- run
- wiki_trace_report.py
- News 3D recovery without timeline fallback
- main
- main
- l1_range_bdd.cjs
- test_render_budget.cjs
- test_search_draft.cjs
- saveSnapshot
- arena-updates.js
- workbench-help.js
- enable_tailscale
- copy_verified
- Latest deployment verification 20261210
- main
- main
- Vector
- Element
- WikiResponsivenessTests
- Dwell-activated binary split docking
- test_healthcheck.py
- create_server
- interface
- Cache-only research API skill
- main
- call
- main
- main
- main
- main
- Color
- renderMarkdown
- News API and workbench reference
- Historical price and time node-size lens
- Saved Chat and stopped annual research 20261120
- run_l1_bdd.sh
- TerminalTests
- stableFocus
- workspace.js
- Authorized smoke reset 20261109
- News Graph rule-based relevance
- field
- Document scope and unknown dates 20261204
- Fourteen stock annual batch 20261114
- L2 argument reading and Chat 20261110
- do_POST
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
- `galaxy()` --implements--> `Arena volumetric evidence books 書堆圖譜`  [INFERRED]
  dist/arena-scene.js → spec/DEBATE_ARENA.md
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

## Communities (227 total, 50 thin omitted)

### Community 0 - "pathlib"
Cohesion: 0.06
Nodes (27): manage(), host_checks(), main(), startup_lock(), choose(), read_key(), publish_file(), publish() (+19 more)

### Community 1 - "wiki-view.js"
Cohesion: 0.05
Nodes (104): act(), activity(), alignedInstrument(), api(), applyState(), browse(), buttonAction(), categoryDetail() (+96 more)

### Community 2 - "WikiService"
Cohesion: 0.06
Nodes (12): active_nodes(), has_bindings(), query(), GraphRepository, news_snapshot(), WikiService, _source_snapshot(), capture() (+4 more)

### Community 3 - "Projects"
Cohesion: 0.06
Nodes (17): copy_content(), differences(), relative(), scan(), HostFolders, Projects, HostFolderBDD, SemanticProjects (+9 more)

### Community 4 - "server.py"
Cohesion: 0.05
Nodes (22): handle(), local_peer(), loopback_origins(), UnixConnection, _connect(), lookup_cached(), _read(), _write() (+14 more)

### Community 5 - "run"
Cohesion: 0.07
Nodes (39): Graph, report(), merge(), view_revision_triggers(), archive(), auto_row(), aux(), busy() (+31 more)

### Community 6 - "threading"
Cohesion: 0.07
Nodes (42): main(), do_GET(), PDF import, pinned revisions and mixed document scope, Project selection, uploads, file status, shared workers and graph exploration, Workbench controls, timeline, price chart and workspace restoration, main(), do_POST(), main() (+34 more)

### Community 7 - "service.mjs"
Cohesion: 0.05
Nodes (44): createDocumentSegmenter(), schema, modelCatalog(), readModels(), WIKI_DEFAULT_MODEL, hostFolders(), createModelGate(), createProjectSemantic() (+36 more)

### Community 8 - "ref_node_fs"
Cohesion: 0.03
Nodes (48): assert, fs, {JSDOM}, assert, {chromium}, fs, assert, fs (+40 more)

### Community 9 - "Regression tests and acceptance records"
Cohesion: 0.06
Nodes (34): Architecture illustration provenance, Bilingual README architecture figures, User-confirmed development preferences, HTTP API ownership and operation contracts, Progressive Project publication API, Application architecture and module ownership, Graph and research calculation definitions, Dated implementation and verification history (+26 more)

### Community 10 - "spec/PROJECT_MAP.md"
Cohesion: 0.03
Nodes (54): ../docs/API.md, ../graphify-out/spec-graph.html, ../README.md, .atlas-storage.json, ai-dev-experience-preferences.md, API.md, ARCHITECTURE.md, arena.css (+46 more)

### Community 11 - "projects.js"
Cohesion: 0.07
Nodes (71): action(), api(), attach(), refresh(), baseEdgeColor(), bindPicker(), browseFolder(), changeViewPreferences() (+63 more)

### Community 12 - "research.py"
Cohesion: 0.07
Nodes (31): edit(), assignments(), enqueue(), enrich(), groups(), InvalidBatch, OversizeOpinion, process() (+23 more)

### Community 13 - "tempfile"
Cohesion: 0.06
Nodes (35): atomic_write(), main(), main(), Browser, main(), main(), do_GET(), main() (+27 more)

### Community 14 - "json"
Cohesion: 0.06
Nodes (35): handle(), snapshot(), archive(), encode(), handle(), handle_bind(), handle_import(), import_records() (+27 more)

### Community 15 - "proposal"
Cohesion: 0.06
Nodes (34): WikiBridgeError, settings(), runner(), runner(), runner(), runner(), wiki_run(), separate() (+26 more)

### Community 16 - "now"
Cohesion: 0.08
Nodes (30): build(), evidence(), extract(), ProjectCompiler, store_for(), atomic(), candidates(), terms() (+22 more)

### Community 17 - ".plan"
Cohesion: 0.10
Nodes (11): signature(), workload(), prepare(), tree_coverage(), main(), js(), wait(), FairnessTests (+3 more)

### Community 18 - "encode"
Cohesion: 0.09
Nodes (14): prune(), history_store(), record_membership(), encode(), WikiStore, content(), label(), timed() (+6 more)

### Community 19 - "deduplicate"
Cohesion: 0.08
Nodes (17): _build_relations(), evaluate(), take(), deduplicate(), title_tokens(), stream(), emit(), work() (+9 more)

### Community 20 - "ref_node_assert"
Cohesion: 0.08
Nodes (33): assert, assert, assert, assert, assert, assert, {chromium}, fs (+25 more)

### Community 21 - "normalize_request"
Cohesion: 0.08
Nodes (16): Batch, normalize_request(), search_source(), contiguous(), dates(), retain_known_edges(), search_events(), search() (+8 more)

### Community 22 - "test_relation_settings.cjs"
Cohesion: 0.06
Nodes (42): blend(), init(), changed(), fingerprint(), load(), paint(), schedule(), parts() (+34 more)

### Community 23 - "project_graph.py"
Cohesion: 0.08
Nodes (21): changed_sources(), display_hashes(), ensure_interpreter(), main(), maintain(), scan(), status(), category() (+13 more)

### Community 24 - "row"
Cohesion: 0.07
Nodes (17): root_groups(), validate_proposal(), batches(), score(), CompoundScenarios, row(), WikiHTTPTests, RevisionRecoveryTests (+9 more)

### Community 25 - "Store"
Cohesion: 0.09
Nodes (10): _copy_rows(), mark_stock(), migrate_graph(), assign(), ticker_name(), Store, RegionTests, save() (+2 more)

### Community 26 - "ref_node_path"
Cohesion: 0.05
Nodes (34): {chromium}, forms, fs, out, path, root, assert, assert (+26 more)

### Community 27 - "arena_user_journeys.cjs"
Cohesion: 0.06
Nodes (31): assert, {chromium}, court(), {createHash}, fs, helpers, journeys, navigation() (+23 more)

### Community 28 - "app.js"
Cohesion: 0.05
Nodes (40): activeTrace, articles, autoQuerySymbol, basePayload, candidateTrace, categoryTrace, channelCatalog, channelDefinitions (+32 more)

### Community 29 - "Research"
Cohesion: 0.14
Nodes (5): handle_research(), obj(), Research, ResearchTests, runner()

### Community 30 - "arena_browser.cjs"
Cohesion: 0.05
Nodes (33): Arena acceptance from a clean Git checkout, Task resumption after dragging, camera orientation, occlusion, board, books and six character previews, Arena assets, HTTP delivery, shared geometry and seats, assert, avatars, {createHash}, cwd, {execFileSync} (+25 more)

### Community 31 - "article"
Cohesion: 0.10
Nodes (21): annotate(), _classification(), classify(), _classify(), definitions(), version(), graph_payload(), relations_for() (+13 more)

### Community 32 - "price_lens.py"
Cohesion: 0.08
Nodes (16): instant(), load(), measurements(), acquire(), Budget, fetch(), in_range(), massive_window() (+8 more)

### Community 33 - "README.md"
Cohesion: 0.08
Nodes (13): dist/webui_1.png, dist/webui_2.png, docs/API.md, docs/media/stocknexus-architecture-en.png, Host folder picker setup, One-time upload from another device, LLM Wiki and 3D news screenshot strip, skills/stocknexus-document-import/ (+5 more)

### Community 34 - "test_document_pdf.py"
Cohesion: 0.11
Nodes (15): handle(), service(), bookmarks(), extract_pdf(), identity(), merge_passages(), normalized(), semantic_groups() (+7 more)

### Community 35 - "instrument"
Cohesion: 0.10
Nodes (23): evidence_packet(), archived_sources(), include_news(), include_wiki(), source(), library(), news_book(), topic_clues() (+15 more)

### Community 36 - "README.zh-TW.md"
Cohesion: 0.08
Nodes (10): First Docker installation, First stock search, dist/webui_2.png, docs/API.md, docs/media/stocknexus-architecture-zh-TW.png, skills/stocknexus-document-import/, spec/DATA_MERGE.md, spec/DOCUMENT_IMPORT.md (+2 more)

### Community 37 - "arena.mjs"
Cohesion: 0.15
Nodes (35): bad(), ballot(), benches, createArena(), accessed(), cancel(), close(), event() (+27 more)

### Community 38 - ".for_ticker"
Cohesion: 0.10
Nodes (5): main(), js(), wait(), GraphStorageTests, WikiNewsCatalogTests

### Community 39 - "Runtime startup, deployment and storage operations"
Cohesion: 0.07
Nodes (34): Docker PDF extraction, spec/RUNTIME.md, spec/RUNTIME.md, LANG, LC_ALL, run.sh script, usage(), ../data/README.md (+26 more)

### Community 40 - "build_arena_cosmos.py"
Cohesion: 0.15
Nodes (22): apply_map(), maps(), uv_project(), box(), curve(), cylinder(), ellipsoid(), finish() (+14 more)

### Community 41 - "arena.test.mjs"
Cohesion: 0.09
Nodes (23): accountEnv(), claudeAccess(), cliReply(), createArenaAdapters(), catalog(), turn(), exec, executable() (+15 more)

### Community 42 - "atlas"
Cohesion: 0.06
Nodes (34): build, cap_drop, environment, image, logging, ports, read_only, restart (+26 more)

### Community 43 - "document-preview.js"
Cohesion: 0.15
Nodes (32): activeDocument(), addExtracted(), changed(), extract(), follow(), jobRequest(), loadModels(), members() (+24 more)

### Community 44 - "store.py"
Cohesion: 0.10
Nodes (19): topic(), inactive_nodes(), instant(), load(), known(), membership(), additional_sources(), consolidate() (+11 more)

### Community 45 - "test_progressive_relations.cjs"
Cohesion: 0.06
Nodes (27): Reported isolated suites, 35 Chromium checks and one authorized model sample, assert, test, assert, context, edges, fs, nodes (+19 more)

### Community 46 - "verify.mjs"
Cohesion: 0.11
Nodes (21): atlasFrame(), directionIndex(), positiveInteger(), sampleFrame(), stepHeading(), wrap(), clipToCss(), latestRequestGate() (+13 more)

### Community 47 - "guide/README.md"
Cohesion: 0.07
Nodes (8): /guide/, dataflow-en.html, dataflow.html, docs/, docs/guide/media/, index.html, media/dataflow.svg, source/dataflow.json

### Community 48 - "docs/guide/README.en.md"
Cohesion: 0.07
Nodes (12): /guide/, /guide/en.html, dataflow-en.html, dataflow.html, docs/, en/, en.html, media/dataflow-en.svg (+4 more)

### Community 49 - "spec/references/operation-guide.md"
Cohesion: 0.09
Nodes (20): docs/guide/, /api/, .archify/dataflow-operation-guide-20261209-142310/, /guide/, BDD bilingual position preservation, BDD dataflow node navigation, BDD dialog keyboard restoration, BDD offline use (+12 more)

### Community 50 - "Current state chronology"
Cohesion: 0.06
Nodes (20): Arena placards and graph freshness 20261210, Bilingual operation guide 20261209, Codex bridge and real PDF research 20261206, Cross computer delivery 20261206, Cross machine merge and Wiki reading 20261118, Current state chronology, L2 locale completion 20261110, Native Project shared workbench 20261204 (+12 more)

### Community 51 - "argparse"
Cohesion: 0.10
Nodes (17): main(), main(), audit(), citations(), fail(), read(), main(), main() (+9 more)

### Community 52 - "Evidence-sealed Information Debate Arena"
Cohesion: 0.10
Nodes (19): Arena book viewer and camera reset, Arena gavel button and readiness, create(), acquire(), trim(), Arena hearing workbench, Support and opposition side placards, Arena stock library and frozen hearing indexes (+11 more)

### Community 53 - "forest.py"
Cohesion: 0.14
Nodes (19): dispatch(), adjacency_index(), explore(), filter_graph(), graph_input(), settings(), timeline(), trace() (+11 more)

### Community 54 - "HTTPTests"
Cohesion: 0.12
Nodes (15): main(), call(), check(), frame(), js(), mouse(), wait_for(), generate() (+7 more)

### Community 55 - "Cross-machine database union and conflict preservation"
Cohesion: 0.08
Nodes (25): Project multilevel exploration and Agent scope, Project shared worker pool, Document multilevel exploration and Agent context, Project-only L1 classification, Project L2 pinned news references, Project workbench and project dropdown, Document knowledge trees and per-file progress, Project host folder selection dialog (+17 more)

### Community 56 - "ProjectWorkflow"
Cohesion: 0.10
Nodes (3): ProjectWorkflow, semantic(), delayed()

### Community 57 - "explorer-ui.js"
Cohesion: 0.10
Nodes (22): arrowStep(), bindWindowDrag(), end(), travel(), fitPoint(), icon(), initFloatingPanel(), constrain() (+14 more)

### Community 58 - "hashlib"
Cohesion: 0.12
Nodes (9): make_server(), origin(), sha(), Handler, CosmosAcceptance, ArenaModelAcceptance, glb(), values() (+1 more)

### Community 59 - "snapshots.py"
Cohesion: 0.13
Nodes (12): validate_custom(), canonical_url(), validate_edges(), validate_price_focus(), validate_snapshot(), graph_options(), handle(), path() (+4 more)

### Community 60 - "build_cached"
Cohesion: 0.12
Nodes (10): build_cached(), _encode(), _identity(), key(), overlay(), parse(), without_tags(), GraphCacheTests (+2 more)

### Community 61 - "WikiTests"
Cohesion: 0.16
Nodes (3): WikiTests, run(), late()

### Community 62 - "parallel.py"
Cohesion: 0.20
Nodes (13): groups(), process(), lane(), running(), state(), admitted(), emit(), error_fields() (+5 more)

### Community 63 - "mount"
Cohesion: 0.15
Nodes (21): mount(), action(), board(), changed(), home(), key(), mount(), aim() (+13 more)

### Community 64 - "DocumentJobs"
Cohesion: 0.23
Nodes (6): DocumentJobs, manifests(), DocumentJobTests, bridge(), interrupted(), cancel_during_call()

### Community 65 - "rebuild"
Cohesion: 0.19
Nodes (23): date(), deleteChannel(), el(), evidenceText(), loadChannels(), loadSnapshots(), rebuild(), reclassifyCurrent() (+15 more)

### Community 66 - "arena.js"
Cohesion: 0.21
Nodes (21): adapterMenu(), admit(), card(), citations(), drag(), drawConnections(), drawPalette(), drawSeats() (+13 more)

### Community 67 - "mount"
Cohesion: 0.19
Nodes (22): mount(), attention(), contentVisibility(), fallback(), finish(), frame(), lift(), next() (+14 more)

### Community 68 - "research-view.js"
Cohesion: 0.25
Nodes (22): api(), availability(), availabilityMessage(), availabilityOnce(), busyReason(), clearTip(), explain(), finishProgress() (+14 more)

### Community 69 - "arena_ui.cjs"
Cohesion: 0.10
Nodes (14): createHistory(), fail(), assert, court(), fs, {JSDOM}, {randomUUID}, test (+6 more)

### Community 71 - "view_sync.py"
Cohesion: 0.14
Nodes (7): disk_stamp(), graph_delta(), graph_epoch(), GraphViews, manifest(), migrate_view_revision(), ViewSyncTests

### Community 72 - "renderNetwork"
Cohesion: 0.14
Nodes (21): acceptSearchGraph(), acquireRoot(), clearFocus(), clearGraphSelection(), fitNews(), focusTraceCache, newsVisible(), previewTraceCache (+13 more)

### Community 73 - "docking.js"
Cohesion: 0.26
Nodes (20): branch(), changed(), clear(), finish(), floatFromSlot(), hit(), init(), restore() (+12 more)

### Community 74 - "resolve"
Cohesion: 0.23
Nodes (6): bind_source(), folder(), snapshot(), resolve(), ResearchWorkspaces, runner()

### Community 75 - "test_wiki_classification_batches.py"
Cohesion: 0.18
Nodes (8): classification_batch(), pack(), ClassificationBatchTests, runner(), runner(), runner(), succeed(), runner()

### Community 76 - "chat-research-bdd-bridge.mjs"
Cohesion: 0.11
Nodes (16): dependencies, @modelcontextprotocol/sdk@^1.27.1, @openai/codex@0.166.0, @openai/codex-sdk@0.166.0, engines, node, name, private (+8 more)

### Community 77 - "fusion"
Cohesion: 0.13
Nodes (11): runner(), runner(), runner(), AgentWorkflowTests, publish(), run(), runner(), fusion() (+3 more)

### Community 78 - "main"
Cohesion: 0.16
Nodes (10): available(), candidates(), choose_port(), main(), port_number(), run_server(), serve_ports(), stop_process() (+2 more)

### Community 79 - "adaptive_poll.cjs"
Cohesion: 0.10
Nodes (18): Adaptive polling, idle readiness and stale replies, assert, fixture(), advance(), flush(), fs, {JSDOM}, {test} (+10 more)

### Community 80 - "up"
Cohesion: 0.17
Nodes (4): configure_tailscale(), merge_help(), up(), DockerLaunchTests

### Community 81 - "initializeGraph"
Cohesion: 0.20
Nodes (19): act(), applyMode(), disposeGraph(), edgeKey(), highlightTarget(), initializeGraph(), isSeparate(), rememberNetwork() (+11 more)

### Community 82 - "timeline.js"
Cohesion: 0.20
Nodes (17): day(), density(), filter(), layout(), profileGain(), range(), relationPriority(), render() (+9 more)

### Community 83 - ".ingest"
Cohesion: 0.17
Nodes (8): joint(), L1Scenario, MemoryScenarios, corroborate(), revise(), repeat(), result(), quote()

### Community 84 - "mount"
Cohesion: 0.22
Nodes (13): graph(), add(), addSource(), layout(), mount(), drawChat(), drawGalaxy(), flash() (+5 more)

### Community 85 - "mount"
Cohesion: 0.30
Nodes (17): mount(), api, connect(), message(), payload(), refreshHistory(), refreshLanguage(), refreshModels() (+9 more)

### Community 86 - "graph-view.js"
Cohesion: 0.19
Nodes (12): createTraceCache(), filterEdges(), groups(), mergeTags(), renderLimit(), renderSlice(), select(), settings() (+4 more)

### Community 87 - ".do_POST"
Cohesion: 0.18
Nodes (8): capabilities(), forget_key(), key_path(), load_key(), save_key(), validate_key(), work(), CredentialsTests

### Community 88 - "relocate"
Cohesion: 0.16
Nodes (6): ancestor(), choose_path(), disk_candidates(), walk(), relocate(), StorageTests

### Community 89 - "test_time_lens.cjs"
Cohesion: 0.11
Nodes (14): assert, attached, camera, config, control, custom, dates, els (+6 more)

### Community 90 - "test_presentation.cjs"
Cohesion: 0.11
Nodes (15): assert, camera, controls, ctl, data, g, graph, handlers (+7 more)

### Community 91 - "arena-characters.js"
Cohesion: 0.17
Nodes (11): Shared Arena plush-character motion preview, play(), render(), stop(), tick(), update(), wake(), actor() (+3 more)

### Community 92 - "test_stream.cjs"
Cohesion: 0.12
Nodes (12): Provider tags remain separate from News and Wiki classifications, Background search identity follows the submitted ticker, article, assert, context, data, document, elements (+4 more)

### Community 93 - "Async language lifecycle"
Cohesion: 0.15
Nodes (7): 2026-12-11 — Wiki 與四個主頁的非同步語系, Async language lifecycle, AtlasI18n, BDD 與驗證, lesson-20261106-language-runtime.md, 現行契約與修正, 症狀與原因

### Community 94 - "test_graph_view.cjs"
Cohesion: 0.12
Nodes (15): annual, article(), assert, before, both, dated(), hidden, payload (+7 more)

### Community 95 - "test_time_focus.cjs"
Cohesion: 0.12
Nodes (14): assert, bounds, container, defs, doc, filtered, focus, forest (+6 more)

### Community 96 - "handle"
Cohesion: 0.23
Nodes (4): handle(), ChatBoundaryTests, Fake, TailscaleChatTests

### Community 97 - "arena-scene.js"
Cohesion: 0.19
Nodes (11): evidence(), finishMaterials(), galaxy(), draw(), fit(), hideTip(), invalidate(), reset() (+3 more)

### Community 98 - "price-chart.test.cjs"
Cohesion: 0.16
Nodes (13): colors(), init(), align(), paint(), model(), zoom(), assert, bars (+5 more)

### Community 99 - "Page"
Cohesion: 0.22
Nodes (3): prerequisites(), Page, ChatLauncherTests

### Community 100 - "test_exploration.cjs"
Cohesion: 0.12
Nodes (14): articles, assert, before, edges, forest, form, layout, memory (+6 more)

### Community 101 - "test_graph_performance.cjs"
Cohesion: 0.12
Nodes (15): assert, before, cache, capped, context, dense, edges, first (+7 more)

### Community 102 - "test_interaction.cjs"
Cohesion: 0.12
Nodes (13): assert, changes, controls, ctl, element, focus, graph, handlers (+5 more)

### Community 103 - "glow.js"
Cohesion: 0.17
Nodes (9): appearance(), attach(), draw(), renderWithGlow(), level(), settings(), assert, first (+1 more)

### Community 104 - "Full-scope relations and usable time-aware evidence contract"
Cohesion: 0.18
Nodes (8): BDD acceptance, Evidence and temporal projection, Evidence chain: quote fidelity, original support label, horizons, time and dependencies, Full-scope relations and usable, time-aware evidence, Full-scope relations and usable time-aware evidence contract, Interaction contract, Useful debate material, Validation evidence

### Community 105 - "test_source_panel.cjs"
Cohesion: 0.16
Nodes (9): build(), assert, before, separate(), {ui,$,drag}, assert, expanded, f (+1 more)

### Community 106 - "test_dates.cjs"
Cohesion: 0.23
Nodes (10): init(), bounds(), paint(), refresh(), setMode(), quickRange(), assert, elements (+2 more)

### Community 107 - "initWindow"
Cohesion: 0.22
Nodes (13): activate(), fold(), labels(), minimize(), renderMode(), initWindow(), display(), finish() (+5 more)

### Community 108 - "project_uploads_dom.cjs"
Cohesion: 0.15
Nodes (9): Portable merge BDD acceptance, assert, file(), fixture(), fs, {JSDOM}, {test}, tick() (+1 more)

### Community 109 - "browser_project_live.cjs"
Cohesion: 0.18
Nodes (11): assert, {chromium}, fs, openWiki(), path, reportPath, save(), snapshot() (+3 more)

### Community 111 - "renderTimeline"
Cohesion: 0.27
Nodes (13): attachGraphBehaviors(), displaySizeBounds(), layoutTimeBar(), positionPreview(), previewBucket(), renderTimeline(), setHovered(), sizeBounds() (+5 more)

### Community 112 - "time-lens.js"
Cohesion: 0.28
Nodes (12): attach(), refresh(), render(), curve(), depthScale(), init(), begin(), change() (+4 more)

### Community 113 - "guide.js"
Cohesion: 0.26
Nodes (11): English document and news dataflow navigation, English full-page and magnified-control tour, captures, flow(), languageLinks(), rectangle(), render(), route() (+3 more)

### Community 114 - "server.mjs"
Cohesion: 0.26
Nodes (9): APP_DIRECTORY, createChatServer(), explainError(), HttpError, main(), openBrowser(), readJson(), sendJson() (+1 more)

### Community 115 - "DocumentImportTests"
Cohesion: 0.27
Nodes (4): DocumentImportTests, run(), validate(), upload()

### Community 116 - ".test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote"
Cohesion: 0.32
Nodes (3): DocumentScenarios, revise(), thesis()

### Community 117 - "test_sticky.cjs"
Cohesion: 0.17
Nodes (10): assert, controls, ctl, emitted, focus, graph, handlers, idle (+2 more)

### Community 119 - "arena-motion.js"
Cohesion: 0.24
Nodes (6): heightAt(), initialLayout(), layout(), layoutSteps(), route(), safePlacement()

### Community 120 - "arena_performance.test.cjs"
Cohesion: 0.17
Nodes (4): clock(), quality(), assert, test

### Community 121 - "attach"
Cohesion: 0.30
Nodes (10): ready(), Global evidence views and News 3D batch assets, attach(), advance(), fallback(), force(), reset(), send() (+2 more)

### Community 122 - "interaction.js"
Cohesion: 0.30
Nodes (10): adaptiveRadius(), attach(), down(), end(), location(), move(), pick(), project() (+2 more)

### Community 123 - "APIContractTests"
Cohesion: 0.26
Nodes (3): rank_roots(), APIContractTests, walk()

### Community 124 - "document_records.py"
Cohesion: 0.32
Nodes (8): node_id(), read_records(), slug(), string(), validate(), check_files(), check_hierarchy(), main()

### Community 125 - "test_graph_failure.cjs"
Cohesion: 0.18
Nodes (8): assert, context, elements, fs, get(), logs, stays3D(), vm

### Community 127 - "view"
Cohesion: 0.31
Nodes (11): able(), api(), checkAdapters(), closeBoard(), history(), paintBoard(), readiness(), selectStock() (+3 more)

### Community 129 - "Main docs Pages publication"
Cohesion: 0.22
Nodes (3): docs/.nojekyll, docs/.nojekyll, docs/.nojekyll

### Community 130 - "view.js"
Cohesion: 0.51
Nodes (10): activeEdges(), button(), draw(), el(), evidence(), render(), scope(), search() (+2 more)

### Community 131 - "test_glow_sync.cjs"
Cohesion: 0.18
Nodes (7): assert, camera, canvas, graph, layer, renderer, scene

### Community 132 - "Temporal research implementation roadmap and evidence gates"
Cohesion: 0.22
Nodes (5): Proposed bitemporal evidence and immutable forecast contract, November 4 read-only Temporal Wiki readiness audit, Temporal research implementation roadmap and evidence gates, Historical Temporal Wiki design validation evidence, Temporal Wiki research design

### Community 133 - "create"
Cohesion: 0.29
Nodes (6): create(), clear(), interval(), run(), schedule(), Live Wiki catalog refresh after CLI merge

### Community 134 - "arena-panels.js"
Cohesion: 0.33
Nodes (6): announce(), finish(), move(), onFinish(), onMove(), place()

### Community 135 - "initHeaderResize"
Cohesion: 0.31
Nodes (8): frameBrand(), initHeaderResize(), finish(), fitRows(), refresh(), render(), save(), initResize()

### Community 136 - "attach"
Cohesion: 0.40
Nodes (9): attach(), dispose(), fill(), finish(), prepare(), release(), restore(), createBatch() (+1 more)

### Community 137 - "create"
Cohesion: 0.33
Nodes (8): applyDelta(), create(), catalog(), graph(), snapshot(), remember(), share(), state()

### Community 139 - "project_wiki_mode_dom.cjs"
Cohesion: 0.20
Nodes (4): assert, fs, {JSDOM}, test

### Community 140 - "projects_dom.cjs"
Cohesion: 0.20
Nodes (6): assert, calls, dom, fs, {JSDOM}, pending

### Community 141 - "research_workbench_dom.cjs"
Cohesion: 0.22
Nodes (6): assert, fs, {JSDOM}, {test}, tick(), until()

### Community 142 - "arena-shell.js"
Cohesion: 0.31
Nodes (4): activate(), fit(), leave(), markMode()

### Community 143 - "i18n.js"
Cohesion: 0.36
Nodes (6): refresh(), setLanguage(), start(), t(), termLabel(), translateNode()

### Community 146 - "browser_live_interactions.py"
Cohesion: 0.56
Nodes (7): call(), check(), choose(), click(), js(), measure(), wait()

### Community 147 - "document_scope_dom.cjs"
Cohesion: 0.28
Nodes (8): assert, fixture(), fs, {JSDOM}, read(), {test}, tick(), until()

### Community 149 - "test_timeline.cjs"
Cohesion: 0.22
Nodes (7): assert, byId, defs, filtered, result, view, zones

### Community 150 - "focusRoot"
Cohesion: 0.50
Nodes (8): edgeLight(), edgeStyle(), focusRoot(), glowState(), graphHasHighlight(), graphTrace(), linkColor(), nodeColor()

### Community 151 - "courtProps"
Cohesion: 0.29
Nodes (6): courtProps(), draw(), pin(), plaque(), paint(), strike()

### Community 152 - "StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout"
Cohesion: 0.25
Nodes (7): Rule-based Channel editor, article detail and JSON Schema inspector, Movable resizable source tools and time/price curve editor, News search form: ticker, UTC dates, Google/Yahoo/Massive and private key preferences, Relation controls separate exploration thresholds from rule recomputation, Snapshot/export controls and separate node/calculation/render/status counters, Timeline and 3D recovery interface retain news and relation access, StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout

### Community 153 - "init"
Cohesion: 0.46
Nodes (7): init(), finish(), limits(), persist(), refresh(), schedule(), set()

### Community 154 - "create"
Cohesion: 0.43
Nodes (6): create(), draw(), interval(), navigate(), update(), zoom()

### Community 155 - "Historical L2 implementation proposal"
Cohesion: 0.29
Nodes (5): Historical L2 implementation proposal, Proposed QueryRun and SavedLens distinction, Proposed multi-axis Taxonomy, Proposed snapshot-consistent EvidenceBundle, Proposed L2 acceptance scenarios A01–A24

### Community 156 - "main"
Cohesion: 0.75
Nodes (8): main(), call(), check(), click(), drag_element(), js(), measure_feedback(), slow_action()

### Community 158 - "background-tasks.js"
Cohesion: 0.48
Nodes (5): draw(), line(), poll(), remove(), set()

### Community 159 - "document-shell.js"
Cohesion: 0.67
Nodes (6): hide(), mark(), mount(), selector(), show(), sync()

### Community 160 - "create"
Cohesion: 0.38
Nodes (5): create(), idle(), remember(), run(), tooltip()

### Community 161 - "run"
Cohesion: 0.38
Nodes (4): containers(), json_run(), preflight(), run()

### Community 163 - "News 3D recovery without timeline fallback"
Cohesion: 0.33
Nodes (4): references/bugfix-20261029-webgl-fallback.md, references/lesson-20261102-rendering-cache-settings.md, News 3D recovery without timeline fallback, WebGL diagnostics and retry

### Community 164 - "main"
Cohesion: 0.62
Nodes (7): main(), choose(), click(), input_event(), js(), measure(), wait()

### Community 165 - "main"
Cohesion: 0.57
Nodes (7): main(), call(), check(), click(), frame(), js(), settle()

### Community 166 - "l1_range_bdd.cjs"
Cohesion: 0.33
Nodes (6): assert, fs, {JSDOM}, {test}, tick(), until()

### Community 167 - "test_render_budget.cjs"
Cohesion: 0.29
Nodes (6): articles, assert, ids, payload, relations, slice

### Community 168 - "test_search_draft.cjs"
Cohesion: 0.29
Nodes (5): assert, draft, memory, {$,range}, reloaded

### Community 169 - "saveSnapshot"
Cohesion: 0.40
Nodes (6): handleEvent(), paintProgress(), saveSnapshot(), syncSnapshotButton(), syncSourceColors(), updateDB()

### Community 170 - "arena-updates.js"
Cohesion: 0.47
Nodes (4): apply(), watch(), close(), fail()

### Community 171 - "workbench-help.js"
Cohesion: 0.53
Nodes (3): hide(), schedule(), show()

### Community 172 - "enable_tailscale"
Cohesion: 0.67
Nodes (5): enable_tailscale(), marker_path(), stop_owned_tailscale(), serves(), tailscale_json()

### Community 175 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), drag(), js()

### Community 176 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), js(), wait_for()

### Community 180 - "Dwell-activated binary split docking"
Cohesion: 0.50
Nodes (3): attach(), constrain(), end()

### Community 183 - "interface"
Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 186 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 187 - "call"
Cohesion: 0.90
Nodes (5): call(), choose_stock(), click(), js(), wait()

### Community 188 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), click(), js(), ready()

### Community 189 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), click(), drag(), js()

### Community 190 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 191 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 194 - "News API and workbench reference"
Cohesion: 0.50
Nodes (4): Self-hosted Swagger API documentation, News API and workbench reference, Source-provided tags separate from Channels and Wiki categories, Wiki frozen graph versions and root coverage

### Community 195 - "Historical price and time node-size lens"
Cohesion: 0.50
Nodes (3): Wiki forest coverage uses complete target revisions, Historical price and time node-size lens, Shared time and price-chart viewport

### Community 196 - "Saved Chat and stopped annual research 20261120"
Cohesion: 0.50
Nodes (4): Checkpoint limitation 20261116, NVDA annual acquisition 20261120, Saved Chat and stopped annual research 20261120, Three NVDA tree workers 20261120

### Community 198 - "run_l1_bdd.sh"
Cohesion: 0.67
Nodes (3): PYTHONPATH, run_group(), run_l1_bdd.sh script

### Community 200 - "stableFocus"
Cohesion: 1.00
Nodes (3): stableFocus(), clear(), commit()

## Knowledge Gaps
- **137 isolated node(s):** `PYTHONPATH`, `LANG`, `LC_ALL`, `../graphify-out/spec-graph.html`, `arena.css` (+132 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1431 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **50 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.