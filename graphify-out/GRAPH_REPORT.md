# Graph Report - stocknexus-wiki  (2026-12-16)

## Corpus Check
- Large corpus: 508 files · ~256,216 words. Semantic extraction will be expensive (many Claude tokens). Consider running on a subfolder.

## Summary
- 4840 nodes · 13932 edges · 228 communities (176 shown, 52 thin omitted)
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 1409 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `af2a0acf`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- WikiService
- wiki-view.js
- tempfile
- Projects
- json
- browser_projects.py
- mount
- service.mjs
- Regression tests and acceptance records
- projects.js
- spec/PROJECT_MAP.md
- ref_node_fs
- pathlib
- deduplicate
- encode
- project_graph.py
- classifier.py
- ref_jsdom
- Page
- research.py
- test_relation_settings.cjs
- Graph and Arena ownership lookup
- .process
- ref_node_assert
- forest.py
- arena_user_journeys.cjs
- app.js
- build_arena_cosmos.py
- README.md
- row
- arena_browser.cjs
- .start
- Store
- now
- .plan
- .for_ticker
- README.zh-TW.md
- arena.mjs
- server.mjs
- arena.js
- ResearchTests
- atlas
- document-preview.js
- digest
- Runtime startup, deployment and storage operations
- model.py
- guide/README.md
- docs/guide/README.en.md
- spec/references/operation-guide.md
- Current state chronology
- acquire
- instrument
- hashlib
- arena.test.mjs
- contextlib
- HTTPTests
- Cross-machine database union and conflict preservation
- test_stream.cjs
- ProjectWorkflow
- storage_paths.py
- documents.py
- merge_data.py
- .save
- test_graph_failure.cjs
- mount
- arena-motion.js
- http.py
- DocumentJobs
- .store
- normalize_request
- rebuild
- research-view.js
- view_sync.py
- verify.mjs
- timeline.js
- renderNetwork
- docking.js
- graph_payload
- WorkbenchTests
- explorer-ui.js
- initializeGraph
- StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout
- docker_launch.py
- ClassificationBatchTests
- mount
- graph-view.js
- parse
- main
- test_time_lens.cjs
- DockerLaunchTests
- test_presentation.cjs
- Async language lifecycle
- test_graph_view.cjs
- test_time_focus.cjs
- price-chart.test.cjs
- test_arena_models.py
- Full-scope relations and usable time-aware evidence contract
- test_exploration.cjs
- test_graph_performance.cjs
- test_interaction.cjs
- glow.js
- interaction.js
- test_source_panel.cjs
- test_dates.cjs
- wiki_trace_report.py
- project_uploads_dom.cjs
- browser_project_live.cjs
- .ingest
- renderTimeline
- initFloatingPanel
- time-lens.js
- guide.js
- specification
- .test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote
- test_progressive_relations.cjs
- test_sticky.cjs
- attach
- document_records.py
- ProjectWorkQueue
- Main docs Pages publication
- enable_tailscale
- view.js
- test_glow_sync.cjs
- project_selection_dom.cjs
- ContextTests
- DocumentImportTests
- Handler
- handle
- create
- arena-panels.js
- initHeaderResize
- attach
- credentials.py
- skills/stocknexus-document-import/SKILL.md
- arena_ui.cjs
- main
- project_wiki_mode_dom.cjs
- projects_dom.cjs
- research_workbench_dom.cjs
- arena-shell.js
- i18n.js
- test_global_relation_scope.cjs
- Source grouping preserves node identities
- Temporal research implementation roadmap and evidence gates
- browser_live_interactions.py
- document_scope_dom.cjs
- project_exploration.cjs
- APIContractTests
- OperationGuideTests
- test_timeline.cjs
- focusRoot
- init
- initWindow
- create
- Historical L2 implementation proposal
- adaptive_poll.cjs
- arena_controls.cjs
- browser_price_dock.py
- main
- Element
- background-tasks.js
- document-shell.js
- create
- main
- l1_range_bdd.cjs
- run_project_live_sample.py
- test_render_budget.cjs
- test_search_draft.cjs
- wiki_polling_dom.cjs
- saveSnapshot
- workbench-help.js
- Latest deployment verification 20261210
- main
- TailscaleChatTests
- Vector
- Element
- WikiHTTPTests
- WikiResponsivenessTests
- Dwell-activated binary split docking
- background_tasks.py
- create_server
- interface
- Cache-only research API skill
- call
- main
- Color
- .workspace
- News API and workbench reference
- Historical price and time node-size lens
- News 3D recovery without timeline fallback
- Saved Chat and stopped annual research 20261120
- run_l1_bdd.sh
- test_key_persistence.cjs
- TerminalTests
- workspace.js
- Authorized smoke reset 20261109
- WebGL diagnostics and retry
- do_GET
- main
- News Graph rule-based relevance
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
- `症狀與原因` --references--> `translate()`  [INFERRED]
  spec/references/workbench-language-state-20261211.md → dist/wiki-view.js
- `症狀與原因` --references--> `localize()`  [INFERRED]
  spec/references/workbench-language-state-20261211.md → dist/projects.js
- `merge_help()` --implements--> `Portable data scope and --stock-only preview`  [INFERRED]
  scripts/docker_launch.py → spec/DATA_MERGE.md
- `Explicit viewpoint authorization` --semantically_similar_to--> `Explicit Project workflow`  [INFERRED] [semantically similar]
  skills/stocknexus-document-import/SKILL.md → spec/PROJECT_MAP.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Persisted hearing event delivery to browser** — chat_arena, chat_arena_stream, news_atlas_arena, dist_arena_updates [EXTRACTED 1.00]
- **Full-universe computation, early usable results and scoped completion** — spec_references_global_relations_evidence_20261210_collection_scope, spec_references_global_relations_evidence_20261210_progressive_relation_jobs, spec_references_global_relations_evidence_20261210_complete_collection_snapshot [EXTRACTED 1.00]
- **Traceable temporal evidence for L2 and Arena** — spec_references_global_relations_evidence_20261210_evidence_chain, spec_references_global_relations_evidence_20261210_temporal_status, spec_references_global_relations_evidence_20261210_historical_project_membership, spec_references_global_relations_evidence_20261210_l2_evidence_selection, spec_references_global_relations_evidence_20261210_useful_debate_material [EXTRACTED 1.00]
- **Fixtures, live models and actual browser observations have distinct acceptance boundaries** — spec_references_news_3d_recovery_gpu_evidence_boundary, spec_references_project_workflow_validation_20261207_citation_acceptance, spec_references_temporal_wiki_validation_design_validation [INFERRED 0.85]
- **Pinned evidence preserves reproducible research across reading and transfer** — spec_data_merge_per_database_atomicity, spec_document_import_original_provenance, spec_research_layers_pinned_inputs, spec_chat_research_bdd_research_chat [INFERRED 0.85]

## Communities (228 total, 52 thin omitted)

### Community 0 - "WikiService"
Cohesion: 0.05
Nodes (26): GraphRepository, news_snapshot(), query_key(), WikiService, tree_coverage(), capture(), validate_proposal(), usage_summary() (+18 more)

### Community 1 - "wiki-view.js"
Cohesion: 0.05
Nodes (104): act(), activity(), alignedInstrument(), api(), applyState(), browse(), buttonAction(), categoryDetail() (+96 more)

### Community 2 - "tempfile"
Cohesion: 0.06
Nodes (27): manage(), prerequisites(), choose(), read_key(), publish_file(), call(), main(), main() (+19 more)

### Community 3 - "Projects"
Cohesion: 0.06
Nodes (21): ProjectCompiler, differences(), relative(), HostFolders, ProjectResearch, read(), Projects, HostFolderBDD (+13 more)

### Community 4 - "json"
Cohesion: 0.04
Nodes (43): handle(), UnixConnection, handle(), service(), bridge(), handle(), original_path(), _copy_rows() (+35 more)

### Community 5 - "browser_projects.py"
Cohesion: 0.06
Nodes (48): main(), do_GET(), Project selection, uploads, file status, shared workers and graph exploration, Workbench controls, timeline, price chart and workspace restoration, main(), do_POST(), main(), do_GET() (+40 more)

### Community 6 - "mount"
Cohesion: 0.05
Nodes (64): Shared Arena plush-character motion preview, play(), render(), stop(), tick(), update(), wake(), actor() (+56 more)

### Community 7 - "service.mjs"
Cohesion: 0.05
Nodes (44): createDocumentSegmenter(), schema, createHistory(), fail(), modelCatalog(), readModels(), WIKI_DEFAULT_MODEL, hostFolders() (+36 more)

### Community 8 - "Regression tests and acceptance records"
Cohesion: 0.06
Nodes (34): Architecture illustration provenance, Bilingual README architecture figures, User-confirmed development preferences, HTTP API ownership and operation contracts, Progressive Project publication API, Application architecture and module ownership, Graph and research calculation definitions, Dated implementation and verification history (+26 more)

### Community 9 - "projects.js"
Cohesion: 0.07
Nodes (71): action(), api(), attach(), refresh(), baseEdgeColor(), bindPicker(), browseFolder(), changeViewPreferences() (+63 more)

### Community 10 - "spec/PROJECT_MAP.md"
Cohesion: 0.03
Nodes (54): ../docs/API.md, ../graphify-out/spec-graph.html, ../README.md, .atlas-storage.json, ai-dev-experience-preferences.md, API.md, ARCHITECTURE.md, arena.css (+46 more)

### Community 11 - "ref_node_fs"
Cohesion: 0.04
Nodes (49): createWikiTrace(), {chromium}, forms, fs, out, path, root, Adaptive polling, idle readiness and stale replies (+41 more)

### Community 12 - "pathlib"
Cohesion: 0.07
Nodes (3): News, progressive search, relation cache and WebGL recovery, Startup, storage, launchers and online merge, Wiki cache, parallel tree checkpoints, taxonomy and publication recovery

### Community 13 - "deduplicate"
Cohesion: 0.07
Nodes (23): relations_for(), build_relations(), _build_relations(), evaluate(), take(), _cached_relations(), deduplicate(), stream() (+15 more)

### Community 14 - "encode"
Cohesion: 0.08
Nodes (18): history_store(), pin_news(), record_membership(), encode(), RevisionConflict, WikiStore, content(), label() (+10 more)

### Community 15 - "project_graph.py"
Cohesion: 0.07
Nodes (24): Spec Graph HTML evidence-reading template, changed_sources(), display_hashes(), ensure_interpreter(), main(), maintain(), scan(), status() (+16 more)

### Community 16 - "classifier.py"
Cohesion: 0.08
Nodes (30): assignments(), enqueue(), enrich(), groups(), InvalidBatch, OversizeOpinion, process(), _save_progress() (+22 more)

### Community 17 - "ref_jsdom"
Cohesion: 0.03
Nodes (41): assert, fs, {JSDOM}, assert, fs, {JSDOM}, test, assert (+33 more)

### Community 18 - "Page"
Cohesion: 0.06
Nodes (48): Page, main(), call(), check(), click(), js(), main(), call() (+40 more)

### Community 19 - "research.py"
Cohesion: 0.07
Nodes (33): terms(), graph_options(), root_groups(), topic(), inactive_nodes(), instant(), load(), known() (+25 more)

### Community 20 - "test_relation_settings.cjs"
Cohesion: 0.06
Nodes (42): blend(), init(), changed(), fingerprint(), load(), paint(), schedule(), parts() (+34 more)

### Community 21 - "Graph and Arena ownership lookup"
Cohesion: 0.07
Nodes (24): create(), acquire(), trim(), clock(), quality(), Graphify-first access and legacy CodeGraph guide, Graph and Arena ownership lookup, Evidence-sealed Information Debate Arena (+16 more)

### Community 22 - ".process"
Cohesion: 0.09
Nodes (15): WikiBridgeError, ResearchWorkspaces, runner(), ParallelTests, runner(), runner(), bridge(), runner() (+7 more)

### Community 23 - "ref_node_assert"
Cohesion: 0.09
Nodes (29): assert, assert, assert, assert, assert, assert, {chromium}, fs (+21 more)

### Community 24 - "forest.py"
Cohesion: 0.08
Nodes (26): adjacency_index(), explore(), filter_graph(), graph_input(), rank_roots(), settings(), timeline(), trace() (+18 more)

### Community 25 - "arena_user_journeys.cjs"
Cohesion: 0.06
Nodes (31): assert, {chromium}, court(), {createHash}, fs, helpers, journeys, navigation() (+23 more)

### Community 26 - "app.js"
Cohesion: 0.05
Nodes (40): activeTrace, articles, autoQuerySymbol, basePayload, candidateTrace, categoryTrace, channelCatalog, channelDefinitions (+32 more)

### Community 27 - "build_arena_cosmos.py"
Cohesion: 0.11
Nodes (24): validate_price_focus(), apply_map(), maps(), uv_project(), box(), curve(), cylinder(), ellipsoid() (+16 more)

### Community 28 - "README.md"
Cohesion: 0.08
Nodes (12): dist/webui_2.png, docs/API.md, docs/media/stocknexus-architecture-en.png, First Docker installation, First stock search, Host folder picker setup, skills/stocknexus-document-import/, spec/DATA_MERGE.md (+4 more)

### Community 29 - "row"
Cohesion: 0.13
Nodes (5): run(), MergeDataTests, PortableProjects, row(), RetentionTests

### Community 30 - "arena_browser.cjs"
Cohesion: 0.05
Nodes (30): Arena acceptance from a clean Git checkout, Task resumption after dragging, camera orientation, occlusion, board, books and six character previews, Arena assets, HTTP delivery, shared geometry and seats, assert, avatars, {createHash}, cwd, {execFileSync} (+22 more)

### Community 31 - ".start"
Cohesion: 0.10
Nodes (10): WikiTests, run(), all_types(), late(), run(), run(), run(), bad() (+2 more)

### Community 32 - "Store"
Cohesion: 0.11
Nodes (5): Store, RegionTests, save(), SnapshotCatalogTests, SnapshotTests

### Community 33 - "now"
Cohesion: 0.12
Nodes (16): edit(), seed(), save(), candidates(), complete(), enqueue(), material(), classify() (+8 more)

### Community 34 - ".plan"
Cohesion: 0.13
Nodes (7): signature(), selected_graph_rows(), prepare(), ForestTests, runner(), fail_second(), success()

### Community 35 - ".for_ticker"
Cohesion: 0.10
Nodes (5): main(), js(), wait(), GraphStorageTests, WikiNewsCatalogTests

### Community 36 - "README.zh-TW.md"
Cohesion: 0.09
Nodes (13): dist/webui_1.png, One-time upload from another device, LLM Wiki and 3D news screenshot strip, dist/webui_1.png, dist/webui_2.png, docs/API.md, docs/media/stocknexus-architecture-zh-TW.png, skills/stocknexus-document-import/ (+5 more)

### Community 37 - "arena.mjs"
Cohesion: 0.15
Nodes (35): bad(), ballot(), benches, createArena(), accessed(), cancel(), close(), event() (+27 more)

### Community 38 - "server.mjs"
Cohesion: 0.07
Nodes (27): server, tools, dependencies, @modelcontextprotocol/sdk@^1.27.1, @openai/codex@0.166.0, @openai/codex-sdk@0.166.0, engines, node (+19 more)

### Community 39 - "arena.js"
Cohesion: 0.13
Nodes (35): able(), adapterMenu(), admit(), api(), card(), checkAdapters(), citations(), closeBoard() (+27 more)

### Community 40 - "ResearchTests"
Cohesion: 0.15
Nodes (4): instant(), ResearchTests, runner(), runner()

### Community 41 - "atlas"
Cohesion: 0.06
Nodes (34): build, cap_drop, environment, image, logging, ports, read_only, restart (+26 more)

### Community 42 - "document-preview.js"
Cohesion: 0.15
Nodes (32): activeDocument(), addExtracted(), changed(), extract(), follow(), jobRequest(), loadModels(), members() (+24 more)

### Community 43 - "digest"
Cohesion: 0.14
Nodes (19): build(), evidence(), extract(), prune(), store_for(), atomic(), candidates(), batches() (+11 more)

### Community 44 - "Runtime startup, deployment and storage operations"
Cohesion: 0.08
Nodes (31): Docker PDF extraction, LANG, LC_ALL, run.sh script, usage(), ../data/README.md, references/bugfix-20261029-frontend-asset-startup.md, Chat bridge startup (+23 more)

### Community 45 - "model.py"
Cohesion: 0.11
Nodes (17): dispatch(), validate_custom(), article(), canonical_url(), clean(), enrich(), _enrich(), _enrichment() (+9 more)

### Community 46 - "guide/README.md"
Cohesion: 0.07
Nodes (8): /guide/, dataflow-en.html, dataflow.html, docs/, docs/guide/media/, index.html, media/dataflow.svg, source/dataflow.json

### Community 47 - "docs/guide/README.en.md"
Cohesion: 0.07
Nodes (12): /guide/, /guide/en.html, dataflow-en.html, dataflow.html, docs/, en/, en.html, media/dataflow-en.svg (+4 more)

### Community 48 - "spec/references/operation-guide.md"
Cohesion: 0.09
Nodes (20): docs/guide/, /api/, .archify/dataflow-operation-guide-20261209-142310/, /guide/, BDD bilingual position preservation, BDD dataflow node navigation, BDD dialog keyboard restoration, BDD offline use (+12 more)

### Community 49 - "Current state chronology"
Cohesion: 0.06
Nodes (20): Arena placards and graph freshness 20261210, Bilingual operation guide 20261209, Codex bridge and real PDF research 20261206, Cross computer delivery 20261206, Cross machine merge and Wiki reading 20261118, Current state chronology, L2 locale completion 20261110, Native Project shared workbench 20261204 (+12 more)

### Community 50 - "acquire"
Cohesion: 0.10
Nodes (12): acquire(), Budget, in_range(), massive_window(), next_massive_url(), rss_window(), SafeRedirect, SourceError (+4 more)

### Community 51 - "instrument"
Cohesion: 0.12
Nodes (20): evidence_packet(), archived_sources(), include_news(), include_wiki(), source(), library(), news_book(), topic_clues() (+12 more)

### Community 52 - "hashlib"
Cohesion: 0.11
Nodes (12): bookmarks(), extract_pdf(), identity(), merge_passages(), normalized(), semantic_groups(), visual_headings(), xml_output() (+4 more)

### Community 53 - "arena.test.mjs"
Cohesion: 0.11
Nodes (21): accountEnv(), claudeAccess(), cliReply(), createArenaAdapters(), catalog(), turn(), exec, executable() (+13 more)

### Community 54 - "contextlib"
Cohesion: 0.16
Nodes (19): Graph, folder_name(), inputs(), check_dependencies(), destination_entries(), inventory(), safe_path(), check() (+11 more)

### Community 55 - "HTTPTests"
Cohesion: 0.12
Nodes (15): main(), call(), check(), frame(), js(), mouse(), wait_for(), generate() (+7 more)

### Community 56 - "Cross-machine database union and conflict preservation"
Cohesion: 0.08
Nodes (25): Project multilevel exploration and Agent scope, Project shared worker pool, Document multilevel exploration and Agent context, Project-only L1 classification, Project L2 pinned news references, Project workbench and project dropdown, Document knowledge trees and per-file progress, Project host folder selection dialog (+17 more)

### Community 57 - "test_stream.cjs"
Cohesion: 0.07
Nodes (14): Provider tags remain separate from News and Wiki classifications, Background search identity follows the submitted ticker, article, assert, context, data, document, Element (+6 more)

### Community 58 - "ProjectWorkflow"
Cohesion: 0.10
Nodes (3): ProjectWorkflow, semantic(), delayed()

### Community 59 - "storage_paths.py"
Cohesion: 0.11
Nodes (11): ancestor(), choose_path(), copy_verified(), copy_file(), disk_candidates(), walk(), load(), mountpoint() (+3 more)

### Community 60 - "documents.py"
Cohesion: 0.16
Nodes (17): active_nodes(), archive(), bind_source(), encode(), folder(), handle(), handle_import(), has_bindings() (+9 more)

### Community 61 - "merge_data.py"
Cohesion: 0.20
Nodes (22): report(), view_revision_triggers(), archive(), auto_row(), aux(), busy(), ensure_schema(), merge() (+14 more)

### Community 62 - ".save"
Cohesion: 0.15
Nodes (10): Batch, search_source(), contiguous(), dates(), search(), OfflineSearchTests, CacheTests, acquire() (+2 more)

### Community 63 - "test_graph_failure.cjs"
Cohesion: 0.08
Nodes (9): assert, context, Element, elements, fs, get(), logs, stays3D() (+1 more)

### Community 64 - "mount"
Cohesion: 0.15
Nodes (21): mount(), action(), board(), changed(), home(), key(), mount(), aim() (+13 more)

### Community 65 - "arena-motion.js"
Cohesion: 0.11
Nodes (16): heightAt(), initialLayout(), layout(), layoutSteps(), route(), safePlacement(), applyDelta(), create() (+8 more)

### Community 66 - "http.py"
Cohesion: 0.15
Nodes (11): local_peer(), loopback_origins(), handle_bind(), handle(), writable(), node_evidence_and_lineage(), handle(), path() (+3 more)

### Community 67 - "DocumentJobs"
Cohesion: 0.23
Nodes (6): DocumentJobs, manifests(), DocumentJobTests, bridge(), interrupted(), cancel_during_call()

### Community 68 - ".store"
Cohesion: 0.11
Nodes (5): AgentWorkflowTests, publish(), FairnessTests, runner(), runner()

### Community 69 - "normalize_request"
Cohesion: 0.13
Nodes (6): normalize_request(), retain_known_edges(), search_events(), ProgressiveSearchTests, InputTests, SourceWorkflowTests

### Community 70 - "rebuild"
Cohesion: 0.19
Nodes (23): date(), deleteChannel(), el(), evidenceText(), loadChannels(), loadSnapshots(), rebuild(), reclassifyCurrent() (+15 more)

### Community 71 - "research-view.js"
Cohesion: 0.25
Nodes (22): api(), availability(), availabilityMessage(), availabilityOnce(), busyReason(), clearTip(), explain(), finishProgress() (+14 more)

### Community 72 - "view_sync.py"
Cohesion: 0.13
Nodes (9): compact_jobs(), disk_stamp(), graph_delta(), graph_epoch(), GraphViews, manifest(), migrate_view_revision(), view_state() (+1 more)

### Community 73 - "verify.mjs"
Cohesion: 0.15
Nodes (13): atlasFrame(), directionIndex(), positiveInteger(), sampleFrame(), stepHeading(), wrap(), clipToCss(), latestRequestGate() (+5 more)

### Community 74 - "timeline.js"
Cohesion: 0.16
Nodes (19): day(), density(), filter(), layout(), profileGain(), range(), relationPriority(), render() (+11 more)

### Community 75 - "renderNetwork"
Cohesion: 0.14
Nodes (21): acceptSearchGraph(), acquireRoot(), clearFocus(), clearGraphSelection(), fitNews(), focusTraceCache, newsVisible(), previewTraceCache (+13 more)

### Community 76 - "docking.js"
Cohesion: 0.26
Nodes (20): branch(), changed(), clear(), finish(), floatFromSlot(), hit(), init(), restore() (+12 more)

### Community 77 - "graph_payload"
Cohesion: 0.21
Nodes (8): annotate(), _classification(), classify(), _classify(), definitions(), version(), graph_payload(), ChannelTests

### Community 78 - "WorkbenchTests"
Cohesion: 0.19
Nodes (5): WorkbenchTests, run(), run(), run(), run()

### Community 79 - "explorer-ui.js"
Cohesion: 0.12
Nodes (15): arrowStep(), bindWindowDrag(), end(), travel(), fitPoint(), icon(), initKey(), initSearch() (+7 more)

### Community 80 - "initializeGraph"
Cohesion: 0.20
Nodes (19): act(), applyMode(), disposeGraph(), edgeKey(), highlightTarget(), initializeGraph(), isSeparate(), rememberNetwork() (+11 more)

### Community 81 - "StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout"
Cohesion: 0.11
Nodes (9): Rule-based Channel editor, article detail and JSON Schema inspector, Movable resizable source tools and time/price curve editor, Graph text search, Top N roots, source grouping and independent GPU display budget, News search form: ticker, UTC dates, Google/Yahoo/Massive and private key preferences, Relation controls separate exploration thresholds from rule recomputation, Snapshot/export controls and separate node/calculation/render/status counters, Timeline and 3D recovery interface retain news and relation access, StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout (+1 more)

### Community 82 - "docker_launch.py"
Cohesion: 0.21
Nodes (11): check_host_ready(), containers(), host_checks(), json_run(), main(), merge_help(), preflight(), run() (+3 more)

### Community 83 - "ClassificationBatchTests"
Cohesion: 0.21
Nodes (8): classification_batch(), pack(), ClassificationBatchTests, runner(), runner(), runner(), succeed(), runner()

### Community 84 - "mount"
Cohesion: 0.22
Nodes (13): graph(), add(), addSource(), layout(), mount(), drawChat(), drawGalaxy(), flash() (+5 more)

### Community 85 - "graph-view.js"
Cohesion: 0.19
Nodes (12): createTraceCache(), filterEdges(), groups(), mergeTags(), renderLimit(), renderSlice(), select(), settings() (+4 more)

### Community 86 - "parse"
Cohesion: 0.19
Nodes (6): key(), merge(), overlay(), parse(), work(), SourceTags

### Community 87 - "main"
Cohesion: 0.18
Nodes (9): available(), candidates(), choose_port(), main(), make_server(), port_number(), run_server(), stop_process() (+1 more)

### Community 88 - "test_time_lens.cjs"
Cohesion: 0.11
Nodes (14): assert, attached, camera, config, control, custom, dates, els (+6 more)

### Community 90 - "test_presentation.cjs"
Cohesion: 0.11
Nodes (15): assert, camera, controls, ctl, data, g, graph, handlers (+7 more)

### Community 91 - "Async language lifecycle"
Cohesion: 0.15
Nodes (7): 2026-12-11 — Wiki 與四個主頁的非同步語系, Async language lifecycle, AtlasI18n, BDD 與驗證, lesson-20261106-language-runtime.md, 現行契約與修正, 症狀與原因

### Community 92 - "test_graph_view.cjs"
Cohesion: 0.12
Nodes (15): annual, article(), assert, before, both, dated(), hidden, payload (+7 more)

### Community 93 - "test_time_focus.cjs"
Cohesion: 0.12
Nodes (14): assert, bounds, container, defs, doc, filtered, focus, forest (+6 more)

### Community 94 - "price-chart.test.cjs"
Cohesion: 0.16
Nodes (13): colors(), init(), align(), paint(), model(), zoom(), assert, bars (+5 more)

### Community 95 - "test_arena_models.py"
Cohesion: 0.20
Nodes (4): CosmosAcceptance, ArenaModelAcceptance, glb(), values()

### Community 96 - "Full-scope relations and usable time-aware evidence contract"
Cohesion: 0.17
Nodes (9): BDD acceptance, Evidence and temporal projection, Evidence chain: quote fidelity, original support label, horizons, time and dependencies, Full-scope relations and usable, time-aware evidence, Full-scope relations and usable time-aware evidence contract, Interaction contract, Reported isolated suites, 35 Chromium checks and one authorized model sample, Useful debate material (+1 more)

### Community 97 - "test_exploration.cjs"
Cohesion: 0.12
Nodes (14): articles, assert, before, edges, forest, form, layout, memory (+6 more)

### Community 98 - "test_graph_performance.cjs"
Cohesion: 0.12
Nodes (15): assert, before, cache, capped, context, dense, edges, first (+7 more)

### Community 99 - "test_interaction.cjs"
Cohesion: 0.12
Nodes (13): assert, changes, controls, ctl, element, focus, graph, handlers (+5 more)

### Community 100 - "glow.js"
Cohesion: 0.17
Nodes (9): appearance(), attach(), draw(), renderWithGlow(), level(), settings(), assert, first (+1 more)

### Community 101 - "interaction.js"
Cohesion: 0.24
Nodes (13): adaptiveRadius(), attach(), down(), end(), location(), move(), pick(), project() (+5 more)

### Community 102 - "test_source_panel.cjs"
Cohesion: 0.16
Nodes (9): build(), assert, before, separate(), {ui,$,drag}, assert, expanded, f (+1 more)

### Community 103 - "test_dates.cjs"
Cohesion: 0.23
Nodes (10): init(), bounds(), paint(), refresh(), setMode(), quickRange(), assert, elements (+2 more)

### Community 104 - "wiki_trace_report.py"
Cohesion: 0.16
Nodes (3): summarize(), TraceTests, runner()

### Community 105 - "project_uploads_dom.cjs"
Cohesion: 0.15
Nodes (9): Portable merge BDD acceptance, assert, file(), fixture(), fs, {JSDOM}, {test}, tick() (+1 more)

### Community 106 - "browser_project_live.cjs"
Cohesion: 0.18
Nodes (11): assert, {chromium}, fs, openWiki(), path, reportPath, save(), snapshot() (+3 more)

### Community 107 - ".ingest"
Cohesion: 0.24
Nodes (6): MemoryScenarios, corroborate(), revise(), repeat(), result(), quote()

### Community 108 - "renderTimeline"
Cohesion: 0.27
Nodes (13): attachGraphBehaviors(), displaySizeBounds(), layoutTimeBar(), positionPreview(), previewBucket(), renderTimeline(), setHovered(), sizeBounds() (+5 more)

### Community 109 - "initFloatingPanel"
Cohesion: 0.29
Nodes (13): initFloatingPanel(), activate(), constrain(), defaultPoint(), fold(), labels(), layout(), minimize() (+5 more)

### Community 110 - "time-lens.js"
Cohesion: 0.28
Nodes (12): attach(), refresh(), render(), curve(), depthScale(), init(), begin(), change() (+4 more)

### Community 111 - "guide.js"
Cohesion: 0.26
Nodes (11): English document and news dataflow navigation, English full-page and magnified-control tour, captures, flow(), languageLinks(), rectangle(), render(), route() (+3 more)

### Community 112 - "specification"
Cohesion: 0.23
Nodes (9): arr(), obj(), ref(), specification(), convert(), operation(), param(), string() (+1 more)

### Community 113 - ".test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote"
Cohesion: 0.32
Nodes (3): DocumentScenarios, revise(), thesis()

### Community 114 - "test_progressive_relations.cjs"
Cohesion: 0.15
Nodes (10): assert, calls, ctx, events, fs, gate, job, painted (+2 more)

### Community 115 - "test_sticky.cjs"
Cohesion: 0.17
Nodes (10): assert, controls, ctl, emitted, focus, graph, handlers, idle (+2 more)

### Community 116 - "attach"
Cohesion: 0.30
Nodes (10): ready(), Global evidence views and News 3D batch assets, attach(), advance(), fallback(), force(), reset(), send() (+2 more)

### Community 117 - "document_records.py"
Cohesion: 0.32
Nodes (8): node_id(), read_records(), slug(), string(), validate(), check_files(), check_hierarchy(), main()

### Community 119 - "Main docs Pages publication"
Cohesion: 0.22
Nodes (3): docs/.nojekyll, docs/.nojekyll, docs/.nojekyll

### Community 120 - "enable_tailscale"
Cohesion: 0.35
Nodes (8): configure_tailscale(), enable_tailscale(), marker_path(), stop_owned_tailscale(), serve_ports(), serves(), tailnet_name(), tailscale_json()

### Community 121 - "view.js"
Cohesion: 0.51
Nodes (10): activeEdges(), button(), draw(), el(), evidence(), render(), scope(), search() (+2 more)

### Community 122 - "test_glow_sync.cjs"
Cohesion: 0.18
Nodes (7): assert, camera, canvas, graph, layer, renderer, scene

### Community 123 - "project_selection_dom.cjs"
Cohesion: 0.18
Nodes (4): assert, fs, {JSDOM}, test

### Community 125 - "DocumentImportTests"
Cohesion: 0.35
Nodes (3): DocumentImportTests, run(), validate()

### Community 126 - "Handler"
Cohesion: 0.29
Nodes (3): capabilities(), Handler, ArenaStreamTests

### Community 127 - "handle"
Cohesion: 0.33
Nodes (3): handle(), ChatBoundaryTests, Fake

### Community 128 - "create"
Cohesion: 0.29
Nodes (6): create(), clear(), interval(), run(), schedule(), Live Wiki catalog refresh after CLI merge

### Community 129 - "arena-panels.js"
Cohesion: 0.33
Nodes (6): announce(), finish(), move(), onFinish(), onMove(), place()

### Community 130 - "initHeaderResize"
Cohesion: 0.31
Nodes (8): frameBrand(), initHeaderResize(), finish(), fitRows(), refresh(), render(), save(), initResize()

### Community 131 - "attach"
Cohesion: 0.40
Nodes (9): attach(), dispose(), fill(), finish(), prepare(), release(), restore(), createBatch() (+1 more)

### Community 132 - "credentials.py"
Cohesion: 0.31
Nodes (6): forget_key(), key_path(), load_key(), save_key(), validate_key(), CredentialsTests

### Community 134 - "arena_ui.cjs"
Cohesion: 0.20
Nodes (5): assert, fs, {JSDOM}, {randomUUID}, test

### Community 135 - "main"
Cohesion: 0.24
Nodes (7): main(), choose_workers(), click(), do_GET(), evidence(), publish(), runner()

### Community 136 - "project_wiki_mode_dom.cjs"
Cohesion: 0.20
Nodes (4): assert, fs, {JSDOM}, test

### Community 137 - "projects_dom.cjs"
Cohesion: 0.20
Nodes (6): assert, calls, dom, fs, {JSDOM}, pending

### Community 138 - "research_workbench_dom.cjs"
Cohesion: 0.22
Nodes (6): assert, fs, {JSDOM}, {test}, tick(), until()

### Community 139 - "arena-shell.js"
Cohesion: 0.31
Nodes (4): activate(), fit(), leave(), markMode()

### Community 140 - "i18n.js"
Cohesion: 0.36
Nodes (6): refresh(), setLanguage(), start(), t(), termLabel(), translateNode()

### Community 141 - "test_global_relation_scope.cjs"
Cohesion: 0.22
Nodes (7): assert, calls, code, context, fs, rows, vm

### Community 143 - "Temporal research implementation roadmap and evidence gates"
Cohesion: 0.25
Nodes (4): Proposed bitemporal evidence and immutable forecast contract, November 4 read-only Temporal Wiki readiness audit, Temporal research implementation roadmap and evidence gates, Temporal Wiki research design

### Community 144 - "browser_live_interactions.py"
Cohesion: 0.56
Nodes (7): call(), check(), choose(), click(), js(), measure(), wait()

### Community 145 - "document_scope_dom.cjs"
Cohesion: 0.28
Nodes (8): assert, fixture(), fs, {JSDOM}, read(), {test}, tick(), until()

### Community 146 - "project_exploration.cjs"
Cohesion: 0.22
Nodes (7): assert, context, edges, fs, nodes, test, vm

### Community 149 - "test_timeline.cjs"
Cohesion: 0.22
Nodes (7): assert, byId, defs, filtered, result, view, zones

### Community 150 - "focusRoot"
Cohesion: 0.50
Nodes (8): edgeLight(), edgeStyle(), focusRoot(), glowState(), graphHasHighlight(), graphTrace(), linkColor(), nodeColor()

### Community 151 - "init"
Cohesion: 0.46
Nodes (7): init(), finish(), limits(), persist(), refresh(), schedule(), set()

### Community 152 - "initWindow"
Cohesion: 0.43
Nodes (7): initWindow(), display(), finish(), labels(), persist(), place(), placeIcon()

### Community 153 - "create"
Cohesion: 0.43
Nodes (6): create(), draw(), interval(), navigate(), update(), zoom()

### Community 154 - "Historical L2 implementation proposal"
Cohesion: 0.29
Nodes (5): Historical L2 implementation proposal, Proposed QueryRun and SavedLens distinction, Proposed multi-axis Taxonomy, Proposed snapshot-consistent EvidenceBundle, Proposed L2 acceptance scenarios A01–A24

### Community 155 - "adaptive_poll.cjs"
Cohesion: 0.29
Nodes (7): assert, fixture(), advance(), flush(), fs, {JSDOM}, {test}

### Community 156 - "arena_controls.cjs"
Cohesion: 0.29
Nodes (7): assert, court(), fs, {JSDOM}, {randomUUID}, test, tick()

### Community 157 - "browser_price_dock.py"
Cohesion: 0.54
Nodes (6): call(), click(), drag_to(), js(), rect(), wait()

### Community 158 - "main"
Cohesion: 0.29
Nodes (5): main(), do_GET(), evidence(), publish(), runner()

### Community 160 - "background-tasks.js"
Cohesion: 0.48
Nodes (5): draw(), line(), poll(), remove(), set()

### Community 161 - "document-shell.js"
Cohesion: 0.67
Nodes (6): hide(), mark(), mount(), selector(), show(), sync()

### Community 162 - "create"
Cohesion: 0.38
Nodes (5): create(), idle(), remember(), run(), tooltip()

### Community 163 - "main"
Cohesion: 0.62
Nodes (7): main(), choose(), click(), input_event(), js(), measure(), wait()

### Community 164 - "l1_range_bdd.cjs"
Cohesion: 0.33
Nodes (6): assert, fs, {JSDOM}, {test}, tick(), until()

### Community 165 - "run_project_live_sample.py"
Cohesion: 0.33
Nodes (4): browser(), Handler, status(), wait_job()

### Community 166 - "test_render_budget.cjs"
Cohesion: 0.29
Nodes (6): articles, assert, ids, payload, relations, slice

### Community 167 - "test_search_draft.cjs"
Cohesion: 0.29
Nodes (5): assert, draft, memory, {$,range}, reloaded

### Community 168 - "wiki_polling_dom.cjs"
Cohesion: 0.33
Nodes (6): advance(), assert, flush(), fs, {JSDOM}, {test}

### Community 169 - "saveSnapshot"
Cohesion: 0.40
Nodes (6): handleEvent(), paintProgress(), saveSnapshot(), syncSnapshotButton(), syncSourceColors(), updateDB()

### Community 170 - "workbench-help.js"
Cohesion: 0.53
Nodes (3): hide(), schedule(), show()

### Community 172 - "main"
Cohesion: 0.47
Nodes (5): main(), confirm(), evidence(), publish(), runner()

### Community 178 - "Dwell-activated binary split docking"
Cohesion: 0.50
Nodes (3): attach(), constrain(), end()

### Community 179 - "background_tasks.py"
Cohesion: 0.60
Nodes (3): handle(), snapshot(), label()

### Community 181 - "interface"
Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 184 - "call"
Cohesion: 0.90
Nodes (5): call(), choose_stock(), click(), js(), wait()

### Community 185 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 188 - "News API and workbench reference"
Cohesion: 0.50
Nodes (4): Self-hosted Swagger API documentation, News API and workbench reference, Source-provided tags separate from Channels and Wiki categories, Wiki frozen graph versions and root coverage

### Community 189 - "Historical price and time node-size lens"
Cohesion: 0.50
Nodes (3): Wiki forest coverage uses complete target revisions, Historical price and time node-size lens, Shared time and price-chart viewport

### Community 191 - "Saved Chat and stopped annual research 20261120"
Cohesion: 0.50
Nodes (4): Checkpoint limitation 20261116, NVDA annual acquisition 20261120, Saved Chat and stopped annual research 20261120, Three NVDA tree workers 20261120

### Community 193 - "run_l1_bdd.sh"
Cohesion: 0.67
Nodes (3): PYTHONPATH, run_group(), run_l1_bdd.sh script

### Community 202 - "WebGL diagnostics and retry"
Cohesion: 0.67
Nodes (3): references/bugfix-20261029-webgl-fallback.md, references/lesson-20261102-rendering-cache-settings.md, WebGL diagnostics and retry

### Community 204 - "do_GET"
Cohesion: 0.67
Nodes (3): do_GET(), do_POST(), test_origin()

### Community 205 - "main"
Cohesion: 1.00
Nodes (3): main(), js(), wait()

## Knowledge Gaps
- **138 isolated node(s):** `PYTHONPATH`, `LANG`, `LC_ALL`, `English document and news dataflow navigation`, `繁中文件與新聞資料流導覽` (+133 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1427 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **52 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.