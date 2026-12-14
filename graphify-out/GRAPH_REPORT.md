# Graph Report - stocknexus-wiki  (2026-12-14)

## Corpus Check
- Large corpus: 500 files · ~251,546 words. Semantic extraction will be expensive (many Claude tokens). Consider running on a subfolder.

## Summary
- 4748 nodes · 13554 edges · 219 communities (173 shown, 46 thin omitted)
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 1374 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0d36f496`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- tempfile
- WikiService
- wiki-view.js
- json
- Projects
- os
- pathlib
- spec/PROJECT_MAP.md
- service.mjs
- Regression tests and acceptance records
- ref_node_fs
- now
- ref_node_assert
- deduplicate
- project_graph.py
- proposal
- arena_browser.cjs
- Runtime startup, deployment and storage operations
- research-view.js
- test_relation_settings.cjs
- store.py
- normalize_request
- project_compile.py
- document_pdf.py
- encode
- arena_user_journeys.cjs
- projects.js
- app.js
- build_arena_cosmos.py
- classifier.py
- .start
- graph_cache.py
- .plan
- Research
- evidence_packet
- README.zh-TW.md
- README.md
- arena.mjs
- server.mjs
- Store
- atlas
- document-preview.js
- forest.py
- row
- guide/README.md
- docs/guide/README.en.md
- spec/references/operation-guide.md
- Current state chronology
- arena.js
- arena.test.mjs
- .do_POST
- .store
- browser_wiki_timeline.py
- .test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote
- ProjectWorkflow
- Graph and Arena ownership lookup
- explorer-ui.js
- storage_paths.py
- docking.js
- launch.py
- snapshots.py
- providers.py
- mount
- view_sync.py
- main
- HTTPTests
- arena_performance.test.cjs
- graph_payload
- rebuild
- mount
- .for_ticker
- digest
- verify.mjs
- hashlib
- query
- refreshFocus
- graph-view.js
- acquire
- render_arena_cosmos_frames.cjs
- adaptive_poll.cjs
- initializeGraph
- Async language lifecycle
- ClassificationBatchTests
- arena_ui.cjs
- DockerLaunchTests
- mount
- mount
- project_exploration.cjs
- test_time_lens.cjs
- test_presentation.cjs
- draw
- Application architecture and module ownership
- test_stream.cjs
- test_graph_view.cjs
- test_time_focus.cjs
- WorkbenchTests
- handle
- Page
- Full-scope relations and usable time-aware evidence contract
- test_graph_failure.cjs
- test_exploration.cjs
- test_graph_performance.cjs
- test_interaction.cjs
- glow.js
- interaction.js
- test_source_panel.cjs
- arena-models.js
- test_dates.cjs
- initWindow
- timeline.js
- browser_project_live.cjs
- Element
- renderTimeline
- time-lens.js
- guide.js
- project_uploads_dom.cjs
- DocumentImportTests
- test_progressive_relations.cjs
- test_sticky.cjs
- Element
- up
- document_records.py
- ProjectWorkQueue
- StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout
- Main docs Pages publication
- view.js
- test_glow_sync.cjs
- project_selection_dom.cjs
- APIContractTests
- arena-panels.js
- arena-scene.js
- initHeaderResize
- graphFailed
- skills/stocknexus-document-import/SKILL.md
- main
- project_wiki_mode_dom.cjs
- research_workbench_dom.cjs
- create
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
- create
- Historical L2 implementation proposal
- main
- Element
- Project workbench and project dropdown
- view
- background-tasks.js
- api
- create
- wiki_trace_report.py
- main
- main
- l1_range_bdd.cjs
- test_render_budget.cjs
- test_search_draft.cjs
- saveSnapshot
- arena-updates.js
- workbench-help.js
- Latest deployment verification 20261210
- main
- main
- main
- Vector
- Element
- WikiHTTPTests
- WikiResponsivenessTests
- enrich
- enable_tailscale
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
- renderMarkdown
- News API and workbench reference
- Saved Chat and stopped annual research 20261120
- run_l1_bdd.sh
- TerminalTests
- workspace.js
- Authorized smoke reset 20261109
- News Graph rule-based relevance
- field
- merge_data.sh
- Document scope and unknown dates 20261204
- Fourteen stock annual batch 20261114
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
7. `encode()` - 78 edges
8. `digest()` - 68 edges
9. `Projects` - 66 edges
10. `Current state chronology` - 65 edges

## Surprising Connections (you probably didn't know these)
- `BDD 與驗證` --references--> `HTTPTests`  [INFERRED]
  spec/references/workbench-language-state-20261211.md → tests/test_server.py
- `症狀與原因` --references--> `translate()`  [INFERRED]
  spec/references/workbench-language-state-20261211.md → dist/wiki-view.js
- `Explicit viewpoint authorization` --semantically_similar_to--> `Explicit Project workflow`  [INFERRED] [semantically similar]
  skills/stocknexus-document-import/SKILL.md → spec/PROJECT_MAP.md
- `Document links require original-text rationale` --semantically_similar_to--> `Rules and classifier distinction`  [INFERRED] [semantically similar]
  skills/stocknexus-document-import/SKILL.md → spec/PROJECT_MAP.md
- `Host Project folder synchronization without AI` --semantically_similar_to--> `Folder monitoring and adaptive status`  [INFERRED] [semantically similar]
  spec/RUNTIME.md → README.zh-TW.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Persisted hearing event delivery to browser** — chat_arena, chat_arena_stream, news_atlas_arena, dist_arena_updates [EXTRACTED 1.00]
- **Full-universe computation, early usable results and scoped completion** — spec_references_global_relations_evidence_20261210_collection_scope, spec_references_global_relations_evidence_20261210_progressive_relation_jobs, spec_references_global_relations_evidence_20261210_complete_collection_snapshot [EXTRACTED 1.00]
- **Traceable temporal evidence for L2 and Arena** — spec_references_global_relations_evidence_20261210_evidence_chain, spec_references_global_relations_evidence_20261210_temporal_status, spec_references_global_relations_evidence_20261210_historical_project_membership, spec_references_global_relations_evidence_20261210_l2_evidence_selection, spec_references_global_relations_evidence_20261210_useful_debate_material [EXTRACTED 1.00]
- **Fixtures, live models and actual browser observations have distinct acceptance boundaries** — spec_references_news_3d_recovery_gpu_evidence_boundary, spec_references_project_workflow_validation_20261207_citation_acceptance, spec_references_temporal_wiki_validation_design_validation [INFERRED 0.85]
- **Pinned evidence preserves reproducible research across reading and transfer** — spec_data_merge_per_database_atomicity, spec_document_import_original_provenance, spec_research_layers_pinned_inputs, spec_chat_research_bdd_research_chat [INFERRED 0.85]

## Communities (219 total, 46 thin omitted)

### Community 0 - "tempfile"
Cohesion: 0.04
Nodes (46): main(), do_GET(), runner(), PDF import, pinned revisions and mixed document scope, Project selection, uploads, file status, shared workers and graph exploration, main(), main(), Browser (+38 more)

### Community 1 - "WikiService"
Cohesion: 0.05
Nodes (19): _copy_rows(), GraphRepository, mark_stock(), migrate_graph(), assign(), ticker_name(), query_key(), WikiService (+11 more)

### Community 2 - "wiki-view.js"
Cohesion: 0.05
Nodes (104): act(), activity(), alignedInstrument(), api(), applyState(), browse(), buttonAction(), categoryDetail() (+96 more)

### Community 3 - "json"
Cohesion: 0.05
Nodes (48): handle(), handle(), snapshot(), local_peer(), loopback_origins(), UnixConnection, handle(), handle() (+40 more)

### Community 4 - "Projects"
Cohesion: 0.06
Nodes (17): copy_content(), differences(), relative(), scan(), HostFolders, Projects, HostFolderBDD, SemanticProjects (+9 more)

### Community 5 - "os"
Cohesion: 0.07
Nodes (26): main(), manage(), host_checks(), atomic_write(), Startup, storage, launchers and online merge, call(), js(), wait() (+18 more)

### Community 6 - "pathlib"
Cohesion: 0.06
Nodes (16): article(), _cached_relations(), clean(), timestamp(), arr(), obj(), ref(), specification() (+8 more)

### Community 7 - "spec/PROJECT_MAP.md"
Cohesion: 0.03
Nodes (57): ../docs/API.md, ../graphify-out/spec-graph.html, ../README.md, .atlas-storage.json, ai-dev-experience-preferences.md, API.md, ARCHITECTURE.md, arena.css (+49 more)

### Community 8 - "service.mjs"
Cohesion: 0.05
Nodes (46): createDocumentSegmenter(), schema, createHistory(), fail(), modelCatalog(), readModels(), WIKI_DEFAULT_MODEL, hostFolders() (+38 more)

### Community 9 - "Regression tests and acceptance records"
Cohesion: 0.05
Nodes (32): Architecture illustration provenance, Bilingual README architecture figures, Read-only context resource routes, Cache-only research API skill, User-confirmed development preferences, HTTP API ownership and operation contracts, Progressive Project publication API, Dated implementation and verification history (+24 more)

### Community 10 - "ref_node_fs"
Cohesion: 0.03
Nodes (50): assert, fs, {JSDOM}, assert, {chromium}, fs, assert, fs (+42 more)

### Community 11 - "now"
Cohesion: 0.07
Nodes (29): edit(), seed(), assignments(), enqueue(), enrich(), groups(), candidates(), complete() (+21 more)

### Community 12 - "ref_node_assert"
Cohesion: 0.06
Nodes (39): assert, assert, assert, assert, assert, assert, {chromium}, path (+31 more)

### Community 13 - "deduplicate"
Cohesion: 0.08
Nodes (22): relations_for(), build_relations(), _build_relations(), evaluate(), take(), deduplicate(), title_tokens(), stream() (+14 more)

### Community 14 - "project_graph.py"
Cohesion: 0.06
Nodes (23): Spec Graph HTML evidence-reading template, changed_sources(), display_hashes(), ensure_interpreter(), main(), maintain(), scan(), status() (+15 more)

### Community 15 - "proposal"
Cohesion: 0.07
Nodes (30): WikiBridgeError, runner(), runner(), wiki_run(), separate(), runner(), runner(), fail_second() (+22 more)

### Community 16 - "arena_browser.cjs"
Cohesion: 0.04
Nodes (41): Arena acceptance from a clean Git checkout, Task resumption after dragging, camera orientation, occlusion, board, books and six character previews, Arena assets, HTTP delivery, shared geometry and seats, assert, avatars, {createHash}, cwd, {execFileSync} (+33 more)

### Community 17 - "Runtime startup, deployment and storage operations"
Cohesion: 0.05
Nodes (39): Docker PDF extraction, spec/RUNTIME.md, spec/RUNTIME.md, LANG, LC_ALL, run.sh script, usage(), Cross-machine database union and conflict preservation (+31 more)

### Community 18 - "research-view.js"
Cohesion: 0.07
Nodes (45): colors(), init(), align(), paint(), model(), zoom(), api(), availability() (+37 more)

### Community 19 - "test_relation_settings.cjs"
Cohesion: 0.06
Nodes (42): blend(), init(), changed(), fingerprint(), load(), paint(), schedule(), parts() (+34 more)

### Community 20 - "store.py"
Cohesion: 0.07
Nodes (23): pin_news(), ProjectResearch, read(), inactive_nodes(), instant(), load(), known(), membership() (+15 more)

### Community 21 - "normalize_request"
Cohesion: 0.08
Nodes (15): Batch, normalize_request(), search_source(), contiguous(), dates(), retain_known_edges(), search_events(), search() (+7 more)

### Community 22 - "project_compile.py"
Cohesion: 0.08
Nodes (22): build(), evidence(), extract(), ProjectCompiler, prune(), store_for(), atomic(), candidates() (+14 more)

### Community 23 - "document_pdf.py"
Cohesion: 0.10
Nodes (15): DocumentJobs, manifests(), bookmarks(), extract_pdf(), identity(), merge_passages(), normalized(), semantic_groups() (+7 more)

### Community 24 - "encode"
Cohesion: 0.12
Nodes (10): history_store(), encode(), WikiStore, content(), label(), timed(), historical_module(), main() (+2 more)

### Community 25 - "arena_user_journeys.cjs"
Cohesion: 0.06
Nodes (31): assert, {chromium}, court(), {createHash}, fs, helpers, journeys, navigation() (+23 more)

### Community 26 - "projects.js"
Cohesion: 0.11
Nodes (42): action(), bindPicker(), changeViewPreferences(), choose(), closeFileTip(), color(), createFileSegment(), entryMode() (+34 more)

### Community 27 - "app.js"
Cohesion: 0.05
Nodes (40): activeTrace, articles, autoQuerySymbol, basePayload, candidateTrace, categoryTrace, channelCatalog, channelDefinitions (+32 more)

### Community 28 - "build_arena_cosmos.py"
Cohesion: 0.11
Nodes (24): validate_price_focus(), apply_map(), maps(), uv_project(), box(), curve(), cylinder(), ellipsoid() (+16 more)

### Community 29 - "classifier.py"
Cohesion: 0.12
Nodes (24): InvalidBatch, OversizeOpinion, process(), save(), _save_progress(), _unresolved(), validate(), _validate_batch() (+16 more)

### Community 30 - ".start"
Cohesion: 0.12
Nodes (7): FairnessTests, runner(), runner(), WikiTests, run(), late(), bad()

### Community 31 - "graph_cache.py"
Cohesion: 0.09
Nodes (17): build_cached(), _connect(), _encode(), _identity(), lookup_cached(), _read(), _write(), key() (+9 more)

### Community 32 - ".plan"
Cohesion: 0.12
Nodes (5): signature(), workload(), prepare(), tree_coverage(), ForestTests

### Community 33 - "Research"
Cohesion: 0.15
Nodes (4): instant(), Research, ResearchTests, runner()

### Community 34 - "evidence_packet"
Cohesion: 0.09
Nodes (19): evidence_packet(), archived_sources(), include_news(), include_wiki(), source(), library(), news_book(), topic_clues() (+11 more)

### Community 35 - "README.zh-TW.md"
Cohesion: 0.08
Nodes (11): Host folder picker setup, One-time upload from another device, dist/webui_1.png, dist/webui_2.png, docs/API.md, docs/media/stocknexus-architecture-zh-TW.png, skills/stocknexus-document-import/, spec/DATA_MERGE.md (+3 more)

### Community 36 - "README.md"
Cohesion: 0.09
Nodes (12): dist/webui_1.png, dist/webui_2.png, docs/API.md, docs/media/stocknexus-architecture-en.png, First Docker installation, First stock search, LLM Wiki and 3D news screenshot strip, skills/stocknexus-document-import/ (+4 more)

### Community 37 - "arena.mjs"
Cohesion: 0.15
Nodes (35): bad(), ballot(), benches, createArena(), accessed(), cancel(), close(), event() (+27 more)

### Community 38 - "server.mjs"
Cohesion: 0.07
Nodes (27): server, tools, dependencies, @modelcontextprotocol/sdk@^1.27.1, @openai/codex@0.166.0, @openai/codex-sdk@0.166.0, engines, node (+19 more)

### Community 39 - "Store"
Cohesion: 0.12
Nodes (5): Store, RegionTests, save(), SnapshotCatalogTests, SnapshotTests

### Community 40 - "atlas"
Cohesion: 0.06
Nodes (34): build, cap_drop, environment, image, logging, ports, read_only, restart (+26 more)

### Community 41 - "document-preview.js"
Cohesion: 0.15
Nodes (32): activeDocument(), addExtracted(), changed(), extract(), follow(), jobRequest(), loadModels(), members() (+24 more)

### Community 42 - "forest.py"
Cohesion: 0.12
Nodes (23): dispatch(), adjacency_index(), explore(), filter_graph(), graph_input(), rank_roots(), settings(), timeline() (+15 more)

### Community 43 - "row"
Cohesion: 0.17
Nodes (4): run(), MergeDataTests, row(), RetentionTests

### Community 44 - "guide/README.md"
Cohesion: 0.07
Nodes (8): /guide/, dataflow-en.html, dataflow.html, docs/, docs/guide/media/, index.html, media/dataflow.svg, source/dataflow.json

### Community 45 - "docs/guide/README.en.md"
Cohesion: 0.07
Nodes (12): /guide/, /guide/en.html, dataflow-en.html, dataflow.html, docs/, en/, en.html, media/dataflow-en.svg (+4 more)

### Community 46 - "spec/references/operation-guide.md"
Cohesion: 0.09
Nodes (20): docs/guide/, /api/, .archify/dataflow-operation-guide-20261209-142310/, /guide/, BDD bilingual position preservation, BDD dataflow node navigation, BDD dialog keyboard restoration, BDD offline use (+12 more)

### Community 47 - "Current state chronology"
Cohesion: 0.06
Nodes (20): Arena placards and graph freshness 20261210, Bilingual operation guide 20261209, Codex bridge and real PDF research 20261206, Cross computer delivery 20261206, Cross machine merge and Wiki reading 20261118, Current state chronology, L2 locale completion 20261110, Native Project shared workbench 20261204 (+12 more)

### Community 48 - "arena.js"
Cohesion: 0.17
Nodes (30): able(), adapterMenu(), admit(), api(), card(), checkAdapters(), citations(), closeBoard() (+22 more)

### Community 49 - "arena.test.mjs"
Cohesion: 0.11
Nodes (21): accountEnv(), claudeAccess(), cliReply(), createArenaAdapters(), catalog(), turn(), exec, executable() (+13 more)

### Community 50 - ".do_POST"
Cohesion: 0.10
Nodes (12): capabilities(), forget_key(), key_path(), load_key(), save_key(), validate_key(), Handler, work() (+4 more)

### Community 51 - ".store"
Cohesion: 0.11
Nodes (4): main(), js(), wait(), WikiNewsCatalogTests

### Community 52 - "browser_wiki_timeline.py"
Cohesion: 0.22
Nodes (24): Workbench controls, timeline, price chart and workspace restoration, frame_click(), centered_glyph(), click(), docked_launchers(), drag(), key(), mouse() (+16 more)

### Community 53 - ".test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote"
Cohesion: 0.12
Nodes (10): DocumentScenarios, revise(), thesis(), joint(), MemoryScenarios, corroborate(), revise(), repeat() (+2 more)

### Community 54 - "ProjectWorkflow"
Cohesion: 0.10
Nodes (3): ProjectWorkflow, semantic(), delayed()

### Community 55 - "Graph and Arena ownership lookup"
Cohesion: 0.13
Nodes (16): Graph and Arena ownership lookup, Evidence-sealed Information Debate Arena, Glass galaxy and direct character manipulation, Protocol 3 partial seating and later reviewer admission, Sealed hearing packet and current stock library, Bilingual For / Against side placards, Weighted claim rulings and hearing verdict, Graph failure diagnosis and BDD (+8 more)

### Community 56 - "explorer-ui.js"
Cohesion: 0.10
Nodes (22): arrowStep(), bindWindowDrag(), end(), travel(), fitPoint(), icon(), initFloatingPanel(), constrain() (+14 more)

### Community 57 - "storage_paths.py"
Cohesion: 0.11
Nodes (11): ancestor(), choose_path(), copy_verified(), copy_file(), disk_candidates(), walk(), load(), mountpoint() (+3 more)

### Community 58 - "docking.js"
Cohesion: 0.18
Nodes (23): branch(), changed(), clear(), finish(), floatFromSlot(), hit(), init(), restore() (+15 more)

### Community 59 - "launch.py"
Cohesion: 0.16
Nodes (14): configure_tailscale(), candidates(), choose(), choose_port(), main(), make_server(), port_number(), read_key() (+6 more)

### Community 60 - "snapshots.py"
Cohesion: 0.14
Nodes (12): validate_custom(), canonical_url(), validate_edges(), validate_snapshot(), graph_options(), settings(), handle(), path() (+4 more)

### Community 61 - "providers.py"
Cohesion: 0.15
Nodes (12): instant(), load(), measurements(), fetch(), in_range(), massive_window(), next_massive_url(), rss_window() (+4 more)

### Community 62 - "mount"
Cohesion: 0.15
Nodes (21): mount(), action(), board(), changed(), home(), key(), mount(), aim() (+13 more)

### Community 63 - "view_sync.py"
Cohesion: 0.12
Nodes (9): compact_jobs(), disk_stamp(), graph_delta(), graph_epoch(), GraphViews, manifest(), migrate_view_revision(), view_state() (+1 more)

### Community 64 - "main"
Cohesion: 0.12
Nodes (14): runner(), main(), do_GET(), do_POST(), runner(), test_origin(), AgentWorkflowTests, publish() (+6 more)

### Community 65 - "HTTPTests"
Cohesion: 0.14
Nodes (8): generate(), generate(), served_document(), image(), script(), stylesheet(), HTTPTests, __init__()

### Community 66 - "arena_performance.test.cjs"
Cohesion: 0.11
Nodes (11): create(), acquire(), trim(), heightAt(), initialLayout(), layout(), layoutSteps(), route() (+3 more)

### Community 67 - "graph_payload"
Cohesion: 0.16
Nodes (9): annotate(), _classification(), classify(), _classify(), definitions(), version(), graph_payload(), ChannelTests (+1 more)

### Community 68 - "rebuild"
Cohesion: 0.19
Nodes (23): date(), deleteChannel(), el(), evidenceText(), loadChannels(), loadSnapshots(), rebuild(), reclassifyCurrent() (+15 more)

### Community 69 - "mount"
Cohesion: 0.19
Nodes (22): mount(), attention(), contentVisibility(), fallback(), finish(), frame(), lift(), next() (+14 more)

### Community 70 - ".for_ticker"
Cohesion: 0.14
Nodes (4): main(), js(), wait(), GraphStorageTests

### Community 71 - "digest"
Cohesion: 0.25
Nodes (20): digest(), view_revision_triggers(), archive(), auto_row(), aux(), busy(), connect(), destination_entries() (+12 more)

### Community 72 - "verify.mjs"
Cohesion: 0.15
Nodes (13): atlasFrame(), directionIndex(), positiveInteger(), sampleFrame(), stepHeading(), wrap(), clipToCss(), latestRequestGate() (+5 more)

### Community 73 - "hashlib"
Cohesion: 0.16
Nodes (8): fingerprint(), origin(), sha(), convert(), identity(), main(), glb(), values()

### Community 74 - "query"
Cohesion: 0.24
Nodes (7): bind_source(), folder(), query(), snapshot(), resolve(), ResearchWorkspaces, runner()

### Community 75 - "refreshFocus"
Cohesion: 0.14
Nodes (21): acceptSearchGraph(), acquireRoot(), clearFocus(), clearGraphSelection(), fitNews(), focusTraceCache, newsVisible(), previewTraceCache (+13 more)

### Community 76 - "graph-view.js"
Cohesion: 0.15
Nodes (14): createTraceCache(), filterEdges(), groups(), mergeTags(), renderLimit(), renderSlice(), select(), settings() (+6 more)

### Community 77 - "acquire"
Cohesion: 0.14
Nodes (5): acquire(), Budget, payload(), ProviderTests, YearBoundaryTests

### Community 78 - "render_arena_cosmos_frames.cjs"
Cohesion: 0.09
Nodes (18): {chromium}, forms, fs, out, path, root, assert, {chromium} (+10 more)

### Community 79 - "adaptive_poll.cjs"
Cohesion: 0.10
Nodes (18): Adaptive polling, idle readiness and stale replies, assert, fixture(), advance(), flush(), fs, {JSDOM}, {test} (+10 more)

### Community 80 - "initializeGraph"
Cohesion: 0.20
Nodes (19): act(), applyMode(), disposeGraph(), edgeKey(), highlightTarget(), initializeGraph(), isSeparate(), rememberNetwork() (+11 more)

### Community 81 - "Async language lifecycle"
Cohesion: 0.19
Nodes (9): hide(), mark(), mount(), selector(), show(), sync(), Async language lifecycle, AtlasI18n (+1 more)

### Community 82 - "ClassificationBatchTests"
Cohesion: 0.21
Nodes (8): classification_batch(), pack(), ClassificationBatchTests, runner(), runner(), runner(), succeed(), runner()

### Community 83 - "arena_ui.cjs"
Cohesion: 0.11
Nodes (12): assert, court(), fs, {JSDOM}, {randomUUID}, test, tick(), assert (+4 more)

### Community 85 - "mount"
Cohesion: 0.22
Nodes (13): graph(), add(), addSource(), layout(), mount(), drawChat(), drawGalaxy(), flash() (+5 more)

### Community 86 - "mount"
Cohesion: 0.30
Nodes (17): mount(), api, connect(), message(), payload(), refreshHistory(), refreshLanguage(), refreshModels() (+9 more)

### Community 87 - "project_exploration.cjs"
Cohesion: 0.11
Nodes (14): assert, context, edges, fs, nodes, test, vm, assert (+6 more)

### Community 88 - "test_time_lens.cjs"
Cohesion: 0.11
Nodes (14): assert, attached, camera, config, control, custom, dates, els (+6 more)

### Community 89 - "test_presentation.cjs"
Cohesion: 0.11
Nodes (15): assert, camera, controls, ctl, data, g, graph, handlers (+7 more)

### Community 90 - "draw"
Cohesion: 0.18
Nodes (17): attach(), refresh(), baseEdgeColor(), citationPage(), clearGraphSelection(), conversationScope(), currentReader(), details() (+9 more)

### Community 91 - "Application architecture and module ownership"
Cohesion: 0.17
Nodes (11): Application architecture and module ownership, Graph and research calculation definitions, Wiki forest coverage uses complete target revisions, Historical price and time node-size lens, Shared time and price-chart viewport, Cross-feature behavior invariants, Workspace recovery, Historical empty-data smoke-test procedure (+3 more)

### Community 92 - "test_stream.cjs"
Cohesion: 0.12
Nodes (12): Provider tags remain separate from News and Wiki classifications, Background search identity follows the submitted ticker, article, assert, context, data, document, elements (+4 more)

### Community 93 - "test_graph_view.cjs"
Cohesion: 0.12
Nodes (15): annual, article(), assert, before, both, dated(), hidden, payload (+7 more)

### Community 94 - "test_time_focus.cjs"
Cohesion: 0.12
Nodes (14): assert, bounds, container, defs, doc, filtered, focus, forest (+6 more)

### Community 95 - "WorkbenchTests"
Cohesion: 0.21
Nodes (5): WorkbenchTests, run(), run(), run(), run()

### Community 96 - "handle"
Cohesion: 0.23
Nodes (4): handle(), ChatBoundaryTests, Fake, TailscaleChatTests

### Community 97 - "Page"
Cohesion: 0.22
Nodes (3): prerequisites(), Page, ChatLauncherTests

### Community 98 - "Full-scope relations and usable time-aware evidence contract"
Cohesion: 0.17
Nodes (9): BDD acceptance, Evidence and temporal projection, Evidence chain: quote fidelity, original support label, horizons, time and dependencies, Full-scope relations and usable, time-aware evidence, Full-scope relations and usable time-aware evidence contract, Interaction contract, Reported isolated suites, 35 Chromium checks and one authorized model sample, Useful debate material (+1 more)

### Community 99 - "test_graph_failure.cjs"
Cohesion: 0.14
Nodes (9): News 3D recovery without timeline fallback, assert, context, elements, fs, get(), logs, stays3D() (+1 more)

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

### Community 104 - "interaction.js"
Cohesion: 0.24
Nodes (13): adaptiveRadius(), attach(), down(), end(), location(), move(), pick(), project() (+5 more)

### Community 105 - "test_source_panel.cjs"
Cohesion: 0.16
Nodes (9): build(), assert, before, separate(), {ui,$,drag}, assert, expanded, f (+1 more)

### Community 106 - "arena-models.js"
Cohesion: 0.16
Nodes (7): Shared Arena plush-character motion preview, actor(), characters(), contactShadow(), load(), clock(), quality()

### Community 107 - "test_dates.cjs"
Cohesion: 0.23
Nodes (10): init(), bounds(), paint(), refresh(), setMode(), quickRange(), assert, elements (+2 more)

### Community 108 - "initWindow"
Cohesion: 0.22
Nodes (13): activate(), fold(), labels(), minimize(), renderMode(), initWindow(), display(), finish() (+5 more)

### Community 109 - "timeline.js"
Cohesion: 0.26
Nodes (12): day(), density(), filter(), layout(), profileGain(), range(), relationPriority(), render() (+4 more)

### Community 110 - "browser_project_live.cjs"
Cohesion: 0.18
Nodes (11): assert, {chromium}, fs, openWiki(), path, reportPath, save(), snapshot() (+3 more)

### Community 112 - "renderTimeline"
Cohesion: 0.27
Nodes (13): attachGraphBehaviors(), displaySizeBounds(), layoutTimeBar(), positionPreview(), previewBucket(), renderTimeline(), setHovered(), sizeBounds() (+5 more)

### Community 113 - "time-lens.js"
Cohesion: 0.28
Nodes (12): attach(), refresh(), render(), curve(), depthScale(), init(), begin(), change() (+4 more)

### Community 114 - "guide.js"
Cohesion: 0.26
Nodes (11): English document and news dataflow navigation, English full-page and magnified-control tour, captures, flow(), languageLinks(), rectangle(), render(), route() (+3 more)

### Community 115 - "project_uploads_dom.cjs"
Cohesion: 0.17
Nodes (8): assert, file(), fixture(), fs, {JSDOM}, {test}, tick(), until()

### Community 116 - "DocumentImportTests"
Cohesion: 0.27
Nodes (4): DocumentImportTests, run(), validate(), upload()

### Community 117 - "test_progressive_relations.cjs"
Cohesion: 0.15
Nodes (10): assert, calls, ctx, events, fs, gate, job, painted (+2 more)

### Community 118 - "test_sticky.cjs"
Cohesion: 0.17
Nodes (10): assert, controls, ctl, emitted, focus, graph, handlers, idle (+2 more)

### Community 120 - "up"
Cohesion: 0.29
Nodes (8): containers(), json_run(), main(), preflight(), run(), startup_lock(), up(), available()

### Community 121 - "document_records.py"
Cohesion: 0.32
Nodes (8): node_id(), read_records(), slug(), string(), validate(), check_files(), check_hierarchy(), main()

### Community 123 - "StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout"
Cohesion: 0.18
Nodes (9): Rule-based Channel editor, article detail and JSON Schema inspector, Movable resizable source tools and time/price curve editor, Global evidence asset versions: app, view-relations and wiki-view 20261210-global-evidence, Graph text search, Top N roots, source grouping and independent GPU display budget, News search form: ticker, UTC dates, Google/Yahoo/Massive and private key preferences, Relation controls separate exploration thresholds from rule recomputation, Snapshot/export controls and separate node/calculation/render/status counters, Timeline and 3D recovery interface retain news and relation access (+1 more)

### Community 124 - "Main docs Pages publication"
Cohesion: 0.22
Nodes (3): docs/.nojekyll, docs/.nojekyll, docs/.nojekyll

### Community 125 - "view.js"
Cohesion: 0.51
Nodes (10): activeEdges(), button(), draw(), el(), evidence(), render(), scope(), search() (+2 more)

### Community 126 - "test_glow_sync.cjs"
Cohesion: 0.18
Nodes (7): assert, camera, canvas, graph, layer, renderer, scene

### Community 127 - "project_selection_dom.cjs"
Cohesion: 0.18
Nodes (4): assert, fs, {JSDOM}, test

### Community 129 - "arena-panels.js"
Cohesion: 0.33
Nodes (6): announce(), finish(), move(), onFinish(), onMove(), place()

### Community 130 - "arena-scene.js"
Cohesion: 0.31
Nodes (9): dispose(), evidence(), finishMaterials(), galaxy(), draw(), invalidate(), zoom(), glassGalaxy() (+1 more)

### Community 131 - "initHeaderResize"
Cohesion: 0.31
Nodes (8): frameBrand(), initHeaderResize(), finish(), fitRows(), refresh(), render(), save(), initResize()

### Community 132 - "graphFailed"
Cohesion: 0.22
Nodes (9): disposeRenderer(), graphFailed(), graphMessage(), localize(), releaseGraphFocus(), 2026-12-11 — Wiki 與四個主頁的非同步語系, BDD 與驗證, 現行契約與修正 (+1 more)

### Community 134 - "main"
Cohesion: 0.24
Nodes (7): main(), choose_workers(), click(), do_GET(), evidence(), publish(), runner()

### Community 135 - "project_wiki_mode_dom.cjs"
Cohesion: 0.20
Nodes (4): assert, fs, {JSDOM}, test

### Community 136 - "research_workbench_dom.cjs"
Cohesion: 0.22
Nodes (6): assert, fs, {JSDOM}, {test}, tick(), until()

### Community 137 - "create"
Cohesion: 0.33
Nodes (5): create(), clear(), interval(), run(), schedule()

### Community 138 - "arena-shell.js"
Cohesion: 0.31
Nodes (4): activate(), fit(), leave(), markMode()

### Community 139 - "i18n.js"
Cohesion: 0.36
Nodes (6): refresh(), setLanguage(), start(), t(), termLabel(), translateNode()

### Community 140 - "browser_live_interactions.py"
Cohesion: 0.56
Nodes (7): call(), check(), choose(), click(), js(), measure(), wait()

### Community 141 - "document_scope_dom.cjs"
Cohesion: 0.28
Nodes (8): assert, fixture(), fs, {JSDOM}, read(), {test}, tick(), until()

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

### Community 150 - "main"
Cohesion: 0.75
Nodes (8): main(), call(), check(), click(), drag_element(), js(), measure_feedback(), slow_action()

### Community 152 - "Project workbench and project dropdown"
Cohesion: 0.29
Nodes (7): Project multilevel exploration and Agent scope, Project shared worker pool, Document multilevel exploration and Agent context, Project-only L1 classification, Project L2 pinned news references, Project workbench and project dropdown, Document processing shared worker pool

### Community 153 - "view"
Cohesion: 0.43
Nodes (7): stopUpdates(), view(), highlight(), highlight(), selectionCount(), selectionSummary(), selectionTrace()

### Community 154 - "background-tasks.js"
Cohesion: 0.48
Nodes (5): draw(), line(), poll(), remove(), set()

### Community 155 - "api"
Cohesion: 0.57
Nodes (7): api(), browseFolder(), editCategory(), loadGraph(), loadRuns(), poll(), readRun()

### Community 156 - "create"
Cohesion: 0.38
Nodes (5): create(), idle(), remember(), run(), tooltip()

### Community 158 - "main"
Cohesion: 0.62
Nodes (7): main(), choose(), click(), input_event(), js(), measure(), wait()

### Community 159 - "main"
Cohesion: 0.57
Nodes (7): main(), call(), check(), click(), frame(), js(), settle()

### Community 160 - "l1_range_bdd.cjs"
Cohesion: 0.33
Nodes (6): assert, fs, {JSDOM}, {test}, tick(), until()

### Community 161 - "test_render_budget.cjs"
Cohesion: 0.29
Nodes (6): articles, assert, ids, payload, relations, slice

### Community 162 - "test_search_draft.cjs"
Cohesion: 0.29
Nodes (5): assert, draft, memory, {$,range}, reloaded

### Community 163 - "saveSnapshot"
Cohesion: 0.40
Nodes (6): handleEvent(), paintProgress(), saveSnapshot(), syncSnapshotButton(), syncSourceColors(), updateDB()

### Community 164 - "arena-updates.js"
Cohesion: 0.47
Nodes (4): apply(), watch(), close(), fail()

### Community 165 - "workbench-help.js"
Cohesion: 0.53
Nodes (3): hide(), schedule(), show()

### Community 167 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), drag(), js()

### Community 168 - "main"
Cohesion: 0.67
Nodes (6): main(), call(), check(), click(), frame(), js()

### Community 169 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), js(), wait_for()

### Community 174 - "enrich"
Cohesion: 0.50
Nodes (4): enrich(), _enrich(), _enrichment(), FeatureCacheTests

### Community 175 - "enable_tailscale"
Cohesion: 0.80
Nodes (4): enable_tailscale(), marker_path(), stop_owned_tailscale(), serves()

### Community 177 - "interface"
Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 179 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 180 - "call"
Cohesion: 0.90
Nodes (5): call(), choose_stock(), click(), js(), wait()

### Community 181 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), click(), js(), ready()

### Community 182 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), click(), drag(), js()

### Community 183 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 184 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 186 - "Arena hearing workbench"
Cohesion: 0.50
Nodes (3): Arena hearing workbench, Support and opposition side placards, Arena stock library and frozen hearing indexes

### Community 188 - "News API and workbench reference"
Cohesion: 0.50
Nodes (4): Self-hosted Swagger API documentation, News API and workbench reference, Source-provided tags separate from Channels and Wiki categories, Wiki frozen graph versions and root coverage

### Community 189 - "Saved Chat and stopped annual research 20261120"
Cohesion: 0.50
Nodes (4): Checkpoint limitation 20261116, NVDA annual acquisition 20261120, Saved Chat and stopped annual research 20261120, Three NVDA tree workers 20261120

### Community 191 - "run_l1_bdd.sh"
Cohesion: 0.67
Nodes (3): PYTHONPATH, run_group(), run_l1_bdd.sh script

## Knowledge Gaps
- **138 isolated node(s):** `PYTHONPATH`, `LANG`, `LC_ALL`, `English document and news dataflow navigation`, `繁中文件與新聞資料流導覽` (+133 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1418 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **46 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Graph and Arena ownership lookup` connect `Graph and Arena ownership lookup` to `WikiService`, `wiki-view.js`, `Regression tests and acceptance records`, `document-preview.js`, `project_graph.py`, `store.py`, `view_sync.py`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **Are the 25 inferred relationships involving `WikiService` (e.g. with `UnixConnection` and `Research`) actually correct?**
  _`WikiService` has 25 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PYTHONPATH`, `LANG`, `LC_ALL` to the rest of the system?**
  _138 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `tempfile` be split into smaller, more focused modules?**
  _Cohesion score 0.04397759103641457 - nodes in this community are weakly interconnected._
- **Why does `Worker, stream and renderer dynamic boundaries` connect `Graph and Arena ownership lookup` to `arena_performance.test.cjs`, `arena-scene.js`, `arena-updates.js`, `pathlib`, `arena.test.mjs`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Should `WikiService` be split into smaller, more focused modules?**
  _Cohesion score 0.05263157894736842 - nodes in this community are weakly interconnected._
- **Why does `row()` connect `row` to `tempfile`, `WikiService`, `APIContractTests`, `json`, `Projects`, `os`, `main`, `pathlib`, `now`, `deduplicate`, `proposal`, `RevisionRecoveryTests`, `normalize_request`, `classifier.py`, `main`, `.start`, `.plan`, `Research`, `evidence_packet`, `Store`, `forest.py`, `WikiHTTPTests`, `.store`, `.test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote`, `ProjectWorkflow`, `view_sync.py`, `main`, `HTTPTests`, `.for_ticker`, `query`, `acquire`, `WorkbenchTests`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._