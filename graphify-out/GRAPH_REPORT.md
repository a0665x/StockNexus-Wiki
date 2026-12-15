# Graph Report - stocknexus-wiki  (2026-12-15)

## Corpus Check
- Large corpus: 504 files · ~253,001 words. Semantic extraction will be expensive (many Claude tokens). Consider running on a subfolder.

## Summary
- 4775 nodes · 13624 edges · 230 communities (176 shown, 54 thin omitted)
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 1385 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `378e464b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pathlib
- wiki-view.js
- sqlite3
- Projects
- os
- ref_node_test
- browser_projects.py
- Regression tests and acceptance records
- deduplicate
- service.mjs
- projects.js
- now
- proposal
- spec/PROJECT_MAP.md
- ref_node_assert
- tempfile
- encode
- project_graph.py
- ref_node_fs
- Store
- launch.py
- test_relation_settings.cjs
- Research
- hashlib
- .process
- re
- Runtime startup, deployment and storage operations
- WikiService
- arena_user_journeys.cjs
- project_compile.py
- app.js
- README.md
- row
- README.zh-TW.md
- normalize_request
- providers.py
- json
- arena.mjs
- .for_ticker
- build_arena_cosmos.py
- arena_browser.cjs
- document_pdf.py
- arena.test.mjs
- atlas
- document-preview.js
- validate_proposal
- guide/README.md
- docs/guide/README.en.md
- .tick
- digest
- Current state chronology
- forest.py
- spec/references/operation-guide.md
- arena.js
- .plan
- Graph and Arena ownership lookup
- HTTPTests
- store.py
- ProjectWorkflow
- instrument
- main
- docking.js
- docker_launch.py
- test_graph_failure.cjs
- mount
- rebuild
- mount
- research-view.js
- ClassificationBatchTests
- renderNetwork
- graph-view.js
- chat-research-bdd-bridge.mjs
- verify.mjs
- adaptive_poll.cjs
- explorer-ui.js
- test_glow_sync.cjs
- initializeGraph
- mount
- mount
- test_presentation.cjs
- WorkbenchTests
- test_graph_view.cjs
- test_time_focus.cjs
- test_time_lens.cjs
- handle
- interaction.js
- price-chart.test.cjs
- Page
- Source grouping preserves node identities
- test_exploration.cjs
- test_graph_performance.cjs
- test_interaction.cjs
- APIContractTests
- test_wiki_view_sync.py
- save
- Full-scope relations and usable time-aware evidence contract
- test_stream.cjs
- test_source_panel.cjs
- arena-models.js
- test_dates.cjs
- time-lens.js
- timeline.js
- specification
- Reusable web visualization methods
- browser_project_live.cjs
- Handler
- renderTimeline
- initFloatingPanel
- create
- guide.js
- server.mjs
- project_uploads_dom.cjs
- DocumentImportTests
- .test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote
- test_progressive_relations.cjs
- test_sticky.cjs
- Element
- arena-motion.js
- attach
- document_records.py
- Async language lifecycle
- ContextTests
- ProjectWorkQueue
- News 3D 批次渲染 WebGL2 InstancedMesh
- Main docs Pages publication
- view.js
- arena-panels.js
- arena-scene.js
- initHeaderResize
- attach
- credentials.py
- project_exploration.cjs
- skills/stocknexus-document-import/SKILL.md
- arena_ui.cjs
- projects_dom.cjs
- create
- arena-shell.js
- i18n.js
- test_global_relation_scope.cjs
- browser_live_interactions.py
- document_scope_dom.cjs
- OperationGuideTests
- test_timeline.cjs
- collections
- focusRoot
- arena-characters.js
- StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout
- init
- initWindow
- create
- Historical L2 implementation proposal
- audit
- arena_controls.cjs
- main
- Element
- Project workbench and project dropdown
- view
- background-tasks.js
- document-shell.js
- create
- main
- main
- main
- test_render_budget.cjs
- test_search_draft.cjs
- saveSnapshot
- arena-updates.js
- workbench-help.js
- verify_wiki_design.py
- price_lens.py
- run.sh
- Latest deployment verification 20261210
- arena_board_language_dom.cjs
- main
- main
- Vector
- Element
- WikiResponsivenessTests
- create_server
- interface
- 2026-12-11 — Wiki 與四個主頁的非同步語系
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
- retain_known_edges
- Saved Chat and stopped annual research 20261120
- run_l1_bdd.sh
- ArenaModelAcceptance
- test_glow.cjs
- test_key_persistence.cjs
- TerminalTests
- workspace.js
- Authorized smoke reset 20261109
- News Graph rule-based relevance
- merge_data.sh
- Document scope and unknown dates 20261204
- Fourteen stock annual batch 20261114
- L2 argument reading and Chat 20261110
- ../data/README.md
- references/bugfix-20261029-frontend-asset-startup.md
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
- `症狀與原因` --references--> `localize()`  [INFERRED]
  spec/references/workbench-language-state-20261211.md → dist/projects.js
- `Explicit viewpoint authorization` --semantically_similar_to--> `Explicit Project workflow`  [INFERRED] [semantically similar]
  skills/stocknexus-document-import/SKILL.md → spec/PROJECT_MAP.md
- `Document links require original-text rationale` --semantically_similar_to--> `Rules and classifier distinction`  [INFERRED] [semantically similar]
  skills/stocknexus-document-import/SKILL.md → spec/PROJECT_MAP.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Persisted hearing event delivery to browser** — chat_arena, chat_arena_stream, news_atlas_arena, dist_arena_updates [EXTRACTED 1.00]
- **Full-universe computation, early usable results and scoped completion** — spec_references_global_relations_evidence_20261210_collection_scope, spec_references_global_relations_evidence_20261210_progressive_relation_jobs, spec_references_global_relations_evidence_20261210_complete_collection_snapshot [EXTRACTED 1.00]
- **Traceable temporal evidence for L2 and Arena** — spec_references_global_relations_evidence_20261210_evidence_chain, spec_references_global_relations_evidence_20261210_temporal_status, spec_references_global_relations_evidence_20261210_historical_project_membership, spec_references_global_relations_evidence_20261210_l2_evidence_selection, spec_references_global_relations_evidence_20261210_useful_debate_material [EXTRACTED 1.00]
- **Fixtures, live models and actual browser observations have distinct acceptance boundaries** — spec_references_news_3d_recovery_gpu_evidence_boundary, spec_references_project_workflow_validation_20261207_citation_acceptance, spec_references_temporal_wiki_validation_design_validation [INFERRED 0.85]
- **Pinned evidence preserves reproducible research across reading and transfer** — spec_data_merge_per_database_atomicity, spec_document_import_original_provenance, spec_research_layers_pinned_inputs, spec_chat_research_bdd_research_chat [INFERRED 0.85]

## Communities (230 total, 54 thin omitted)

### Community 0 - "pathlib"
Cohesion: 0.06
Nodes (7): GraphRepository, query_key(), News, progressive search, relation cache and WebGL recovery, L2 research recovery, bilingual Chat, citations and stored context, Wiki cache, parallel tree checkpoints, taxonomy and publication recovery, Handler, ResearchTraceTests

### Community 1 - "wiki-view.js"
Cohesion: 0.05
Nodes (104): act(), activity(), alignedInstrument(), api(), applyState(), browse(), buttonAction(), categoryDetail() (+96 more)

### Community 2 - "sqlite3"
Cohesion: 0.05
Nodes (42): handle(), handle(), snapshot(), local_peer(), UnixConnection, handle(), service(), merge_passages() (+34 more)

### Community 3 - "Projects"
Cohesion: 0.07
Nodes (17): news_snapshot(), copy_content(), differences(), relative(), scan(), HostFolders, Projects, HostFolderBDD (+9 more)

### Community 4 - "os"
Cohesion: 0.06
Nodes (31): main(), manage(), ancestor(), choose_path(), copy_verified(), copy_file(), disk_candidates(), walk() (+23 more)

### Community 5 - "ref_node_test"
Cohesion: 0.03
Nodes (50): assert, test, assert, fs, {JSDOM}, test, assert, fs (+42 more)

### Community 6 - "browser_projects.py"
Cohesion: 0.07
Nodes (43): main(), do_GET(), PDF import, pinned revisions and mixed document scope, Project selection, uploads, file status, shared workers and graph exploration, Workbench controls, timeline, price chart and workspace restoration, main(), do_POST(), main() (+35 more)

### Community 7 - "Regression tests and acceptance records"
Cohesion: 0.05
Nodes (32): Architecture illustration provenance, Bilingual README architecture figures, Read-only context resource routes, Cache-only research API skill, User-confirmed development preferences, HTTP API ownership and operation contracts, Progressive Project publication API, Dated implementation and verification history (+24 more)

### Community 8 - "deduplicate"
Cohesion: 0.06
Nodes (25): version(), graph_payload(), relations_for(), build_relations(), _build_relations(), evaluate(), take(), _cached_relations() (+17 more)

### Community 9 - "service.mjs"
Cohesion: 0.05
Nodes (44): createDocumentSegmenter(), schema, createHistory(), fail(), modelCatalog(), readModels(), WIKI_DEFAULT_MODEL, hostFolders() (+36 more)

### Community 10 - "projects.js"
Cohesion: 0.07
Nodes (71): action(), api(), attach(), refresh(), baseEdgeColor(), bindPicker(), browseFolder(), changeViewPreferences() (+63 more)

### Community 11 - "now"
Cohesion: 0.07
Nodes (35): edit(), seed(), assignments(), enqueue(), enrich(), groups(), InvalidBatch, process() (+27 more)

### Community 12 - "proposal"
Cohesion: 0.05
Nodes (39): capture(), usage_summary(), runner(), runner(), runner(), runner(), CompoundScenarios, joint() (+31 more)

### Community 13 - "spec/PROJECT_MAP.md"
Cohesion: 0.03
Nodes (54): ../docs/API.md, ../graphify-out/spec-graph.html, ../README.md, .atlas-storage.json, ai-dev-experience-preferences.md, API.md, ARCHITECTURE.md, arena.css (+46 more)

### Community 14 - "ref_node_assert"
Cohesion: 0.06
Nodes (40): assert, assert, assert, assert, assert, {chromium}, path, assert (+32 more)

### Community 15 - "tempfile"
Cohesion: 0.07
Nodes (30): main(), main(), Browser, main(), do_GET(), generate(), main(), main() (+22 more)

### Community 16 - "encode"
Cohesion: 0.09
Nodes (15): prune(), history_store(), pin_news(), ProjectResearch, read(), record_membership(), encode(), WikiStore (+7 more)

### Community 17 - "project_graph.py"
Cohesion: 0.07
Nodes (22): changed_sources(), display_hashes(), ensure_interpreter(), main(), maintain(), scan(), status(), category() (+14 more)

### Community 18 - "ref_node_fs"
Cohesion: 0.04
Nodes (41): createWikiTrace(), {chromium}, forms, fs, out, path, root, assert (+33 more)

### Community 19 - "Store"
Cohesion: 0.08
Nodes (11): _copy_rows(), mark_stock(), migrate_graph(), assign(), ticker_name(), Store, ProgressiveSearchTests, RegionTests (+3 more)

### Community 20 - "launch.py"
Cohesion: 0.07
Nodes (18): configure_tailscale(), merge_help(), available(), candidates(), choose(), choose_port(), main(), make_server() (+10 more)

### Community 21 - "test_relation_settings.cjs"
Cohesion: 0.06
Nodes (42): blend(), init(), changed(), fingerprint(), load(), paint(), schedule(), parts() (+34 more)

### Community 22 - "Research"
Cohesion: 0.12
Nodes (7): enabled(), handle_research(), obj(), Research, validate_fusion(), ResearchTests, runner()

### Community 23 - "hashlib"
Cohesion: 0.09
Nodes (20): build_cached(), _connect(), _encode(), _identity(), lookup_cached(), _read(), _write(), key() (+12 more)

### Community 24 - ".process"
Cohesion: 0.09
Nodes (16): WikiBridgeError, tree_coverage(), ResearchWorkspaces, runner(), ParallelTests, runner(), runner(), bridge() (+8 more)

### Community 25 - "re"
Cohesion: 0.10
Nodes (20): annotate(), _classification(), classify(), _classify(), definitions(), validate_custom(), article(), canonical_url() (+12 more)

### Community 26 - "Runtime startup, deployment and storage operations"
Cohesion: 0.06
Nodes (36): spec/RUNTIME.md, spec/RUNTIME.md, Application architecture and module ownership, Graph and research calculation definitions, Wiki forest coverage uses complete target revisions, Cross-machine database union and conflict preservation, Article identity and distinct persistence lifecycles, Exact original passages and revision-pinned document citations (+28 more)

### Community 27 - "WikiService"
Cohesion: 0.08
Nodes (13): WikiService, signature(), workload(), main(), js(), wait(), main(), do_POST() (+5 more)

### Community 28 - "arena_user_journeys.cjs"
Cohesion: 0.06
Nodes (31): assert, {chromium}, court(), {createHash}, fs, helpers, journeys, navigation() (+23 more)

### Community 29 - "project_compile.py"
Cohesion: 0.09
Nodes (21): build(), evidence(), extract(), ProjectCompiler, store_for(), atomic(), candidates(), batches() (+13 more)

### Community 30 - "app.js"
Cohesion: 0.05
Nodes (40): activeTrace, articles, autoQuerySymbol, basePayload, candidateTrace, categoryTrace, channelCatalog, channelDefinitions (+32 more)

### Community 31 - "README.md"
Cohesion: 0.08
Nodes (13): dist/webui_2.png, Docker PDF extraction, docs/API.md, docs/media/stocknexus-architecture-en.png, First Docker installation, First stock search, skills/stocknexus-document-import/, spec/DATA_MERGE.md (+5 more)

### Community 32 - "row"
Cohesion: 0.13
Nodes (6): run(), MergeDataTests, row(), result(), WikiHTTPTests, RetentionTests

### Community 33 - "README.zh-TW.md"
Cohesion: 0.08
Nodes (13): dist/webui_1.png, Host folder picker setup, One-time upload from another device, LLM Wiki and 3D news screenshot strip, dist/webui_1.png, dist/webui_2.png, docs/API.md, docs/media/stocknexus-architecture-zh-TW.png (+5 more)

### Community 34 - "normalize_request"
Cohesion: 0.09
Nodes (14): Batch, normalize_request(), search_source(), contiguous(), dates(), work(), search(), OfflineSearchTests (+6 more)

### Community 35 - "providers.py"
Cohesion: 0.09
Nodes (14): acquire(), Budget, fetch(), in_range(), massive_window(), next_massive_url(), rss_window(), SafeRedirect (+6 more)

### Community 36 - "json"
Cohesion: 0.09
Nodes (14): quality_terms(), main(), main(), main(), audit(), main(), convert(), identity() (+6 more)

### Community 37 - "arena.mjs"
Cohesion: 0.15
Nodes (35): bad(), ballot(), benches, createArena(), accessed(), cancel(), close(), event() (+27 more)

### Community 39 - "build_arena_cosmos.py"
Cohesion: 0.14
Nodes (21): validate_price_focus(), apply_map(), maps(), uv_project(), box(), curve(), cylinder(), ellipsoid() (+13 more)

### Community 40 - "arena_browser.cjs"
Cohesion: 0.06
Nodes (30): Arena acceptance from a clean Git checkout, Task resumption after dragging, camera orientation, occlusion, board, books and six character previews, Arena assets, HTTP delivery, shared geometry and seats, assert, avatars, {createHash}, cwd, {execFileSync} (+22 more)

### Community 41 - "document_pdf.py"
Cohesion: 0.14
Nodes (12): DocumentJobs, manifests(), bookmarks(), extract_pdf(), identity(), normalized(), visual_headings(), xml_output() (+4 more)

### Community 42 - "arena.test.mjs"
Cohesion: 0.09
Nodes (23): accountEnv(), claudeAccess(), cliReply(), createArenaAdapters(), catalog(), turn(), exec, executable() (+15 more)

### Community 43 - "atlas"
Cohesion: 0.06
Nodes (34): build, cap_drop, environment, image, logging, ports, read_only, restart (+26 more)

### Community 44 - "document-preview.js"
Cohesion: 0.15
Nodes (32): activeDocument(), addExtracted(), changed(), extract(), follow(), jobRequest(), loadModels(), members() (+24 more)

### Community 45 - "validate_proposal"
Cohesion: 0.14
Nodes (17): groups(), groups(), process(), lane(), running(), state(), validate_proposal(), admitted() (+9 more)

### Community 46 - "guide/README.md"
Cohesion: 0.07
Nodes (9): /guide/, dataflow-en.html, dataflow.html, docs/, index.html, media/dataflow.svg, media/en/captures.json, source/ (+1 more)

### Community 47 - "docs/guide/README.en.md"
Cohesion: 0.07
Nodes (11): docs/guide/media/, /guide/, /guide/en.html, dataflow-en.html, dataflow.html, docs/, en/, en.html (+3 more)

### Community 48 - ".tick"
Cohesion: 0.13
Nodes (4): WikiTests, run(), late(), bad()

### Community 49 - "digest"
Cohesion: 0.15
Nodes (26): digest(), compact_jobs(), disk_stamp(), graph_delta(), graph_epoch(), manifest(), migrate_view_revision(), view_revision_triggers() (+18 more)

### Community 50 - "Current state chronology"
Cohesion: 0.06
Nodes (20): Arena placards and graph freshness 20261210, Bilingual operation guide 20261209, Codex bridge and real PDF research 20261206, Cross computer delivery 20261206, Cross machine merge and Wiki reading 20261118, Current state chronology, L2 locale completion 20261110, Native Project shared workbench 20261204 (+12 more)

### Community 51 - "forest.py"
Cohesion: 0.13
Nodes (22): dispatch(), adjacency_index(), explore(), filter_graph(), graph_input(), settings(), timeline(), trace() (+14 more)

### Community 52 - "spec/references/operation-guide.md"
Cohesion: 0.09
Nodes (20): docs/guide/, /api/, .archify/dataflow-operation-guide-20261209-142310/, /guide/, BDD bilingual position preservation, BDD dataflow node navigation, BDD dialog keyboard restoration, BDD offline use (+12 more)

### Community 53 - "arena.js"
Cohesion: 0.17
Nodes (30): able(), adapterMenu(), admit(), api(), card(), checkAdapters(), citations(), closeBoard() (+22 more)

### Community 55 - "Graph and Arena ownership lookup"
Cohesion: 0.09
Nodes (14): create(), acquire(), trim(), Graphify-first access and legacy CodeGraph guide, Graph and Arena ownership lookup, Evidence-sealed Information Debate Arena, Glass galaxy and direct character manipulation, Protocol 3 partial seating and later reviewer admission (+6 more)

### Community 56 - "HTTPTests"
Cohesion: 0.12
Nodes (15): main(), call(), check(), frame(), js(), mouse(), wait_for(), generate() (+7 more)

### Community 57 - "store.py"
Cohesion: 0.12
Nodes (13): inactive_nodes(), instant(), load(), known(), membership(), consolidate(), keywords(), same_proposition() (+5 more)

### Community 58 - "ProjectWorkflow"
Cohesion: 0.10
Nodes (3): ProjectWorkflow, semantic(), delayed()

### Community 59 - "instrument"
Cohesion: 0.17
Nodes (19): evidence_packet(), archived_sources(), include_news(), include_wiki(), source(), library(), news_book(), topic_clues() (+11 more)

### Community 60 - "main"
Cohesion: 0.11
Nodes (15): runner(), runner(), main(), do_GET(), do_POST(), runner(), test_origin(), AgentWorkflowTests (+7 more)

### Community 61 - "docking.js"
Cohesion: 0.19
Nodes (23): branch(), changed(), clear(), finish(), floatFromSlot(), hit(), init(), restore() (+15 more)

### Community 62 - "docker_launch.py"
Cohesion: 0.16
Nodes (15): check_host_ready(), containers(), enable_tailscale(), host_checks(), json_run(), main(), marker_path(), preflight() (+7 more)

### Community 63 - "test_graph_failure.cjs"
Cohesion: 0.08
Nodes (9): assert, context, Element, elements, fs, get(), logs, stays3D() (+1 more)

### Community 64 - "mount"
Cohesion: 0.15
Nodes (21): mount(), action(), board(), changed(), home(), key(), mount(), aim() (+13 more)

### Community 65 - "rebuild"
Cohesion: 0.19
Nodes (23): date(), deleteChannel(), el(), evidenceText(), loadChannels(), loadSnapshots(), rebuild(), reclassifyCurrent() (+15 more)

### Community 66 - "mount"
Cohesion: 0.19
Nodes (22): mount(), attention(), contentVisibility(), fallback(), finish(), frame(), lift(), next() (+14 more)

### Community 67 - "research-view.js"
Cohesion: 0.25
Nodes (22): api(), availability(), availabilityMessage(), availabilityOnce(), busyReason(), clearTip(), explain(), finishProgress() (+14 more)

### Community 68 - "ClassificationBatchTests"
Cohesion: 0.17
Nodes (9): classification_batch(), pack(), OversizeOpinion, ClassificationBatchTests, runner(), runner(), runner(), succeed() (+1 more)

### Community 69 - "renderNetwork"
Cohesion: 0.14
Nodes (21): acceptSearchGraph(), acquireRoot(), clearFocus(), clearGraphSelection(), fitNews(), focusTraceCache, newsVisible(), previewTraceCache (+13 more)

### Community 70 - "graph-view.js"
Cohesion: 0.15
Nodes (14): createTraceCache(), filterEdges(), groups(), mergeTags(), renderLimit(), renderSlice(), select(), settings() (+6 more)

### Community 71 - "chat-research-bdd-bridge.mjs"
Cohesion: 0.11
Nodes (16): dependencies, @modelcontextprotocol/sdk@^1.27.1, @openai/codex@0.166.0, @openai/codex-sdk@0.166.0, engines, node, name, private (+8 more)

### Community 72 - "verify.mjs"
Cohesion: 0.17
Nodes (13): atlasFrame(), directionIndex(), positiveInteger(), sampleFrame(), stepHeading(), wrap(), clipToCss(), latestRequestGate() (+5 more)

### Community 73 - "adaptive_poll.cjs"
Cohesion: 0.10
Nodes (18): Adaptive polling, idle readiness and stale replies, assert, fixture(), advance(), flush(), fs, {JSDOM}, {test} (+10 more)

### Community 74 - "explorer-ui.js"
Cohesion: 0.12
Nodes (15): arrowStep(), bindWindowDrag(), end(), travel(), fitPoint(), icon(), initKey(), initSearch() (+7 more)

### Community 75 - "test_glow_sync.cjs"
Cohesion: 0.13
Nodes (13): appearance(), attach(), draw(), renderWithGlow(), level(), settings(), assert, camera (+5 more)

### Community 76 - "initializeGraph"
Cohesion: 0.20
Nodes (19): act(), applyMode(), disposeGraph(), edgeKey(), highlightTarget(), initializeGraph(), isSeparate(), rememberNetwork() (+11 more)

### Community 77 - "mount"
Cohesion: 0.22
Nodes (13): graph(), add(), addSource(), layout(), mount(), drawChat(), drawGalaxy(), flash() (+5 more)

### Community 78 - "mount"
Cohesion: 0.30
Nodes (17): mount(), api, connect(), message(), payload(), refreshHistory(), refreshLanguage(), refreshModels() (+9 more)

### Community 79 - "test_presentation.cjs"
Cohesion: 0.11
Nodes (15): assert, camera, controls, ctl, data, g, graph, handlers (+7 more)

### Community 80 - "WorkbenchTests"
Cohesion: 0.19
Nodes (5): WorkbenchTests, run(), run(), run(), run()

### Community 81 - "test_graph_view.cjs"
Cohesion: 0.12
Nodes (15): annual, article(), assert, before, both, dated(), hidden, payload (+7 more)

### Community 82 - "test_time_focus.cjs"
Cohesion: 0.12
Nodes (14): assert, bounds, container, defs, doc, filtered, focus, forest (+6 more)

### Community 83 - "test_time_lens.cjs"
Cohesion: 0.12
Nodes (14): assert, attached, camera, config, control, custom, dates, els (+6 more)

### Community 84 - "handle"
Cohesion: 0.23
Nodes (4): handle(), ChatBoundaryTests, Fake, TailscaleChatTests

### Community 85 - "interaction.js"
Cohesion: 0.22
Nodes (13): adaptiveRadius(), attach(), down(), end(), location(), move(), pick(), project() (+5 more)

### Community 86 - "price-chart.test.cjs"
Cohesion: 0.16
Nodes (13): colors(), init(), align(), paint(), model(), zoom(), assert, bars (+5 more)

### Community 87 - "Page"
Cohesion: 0.22
Nodes (3): prerequisites(), Page, ChatLauncherTests

### Community 88 - "Source grouping preserves node identities"
Cohesion: 0.14
Nodes (6): references/bugfix-20261029-webgl-fallback.md, references/lesson-20261102-rendering-cache-settings.md, News 3D recovery without timeline fallback, Source grouping preserves node identities, View-first relation preview and deferred completion, WebGL diagnostics and retry

### Community 89 - "test_exploration.cjs"
Cohesion: 0.12
Nodes (14): articles, assert, before, edges, forest, form, layout, memory (+6 more)

### Community 90 - "test_graph_performance.cjs"
Cohesion: 0.12
Nodes (15): assert, before, cache, capped, context, dense, edges, first (+7 more)

### Community 91 - "test_interaction.cjs"
Cohesion: 0.12
Nodes (13): assert, changes, controls, ctl, element, focus, graph, handlers (+5 more)

### Community 92 - "APIContractTests"
Cohesion: 0.20
Nodes (4): rank_roots(), terms(), score(), APIContractTests

### Community 93 - "test_wiki_view_sync.py"
Cohesion: 0.19
Nodes (3): migrate_legacy(), GraphViews, ViewSyncTests

### Community 94 - "save"
Cohesion: 0.28
Nodes (6): graph_options(), handle(), path(), read(), save(), WorkspaceTests

### Community 95 - "Full-scope relations and usable time-aware evidence contract"
Cohesion: 0.18
Nodes (8): BDD acceptance, Evidence and temporal projection, Evidence chain: quote fidelity, original support label, horizons, time and dependencies, Full-scope relations and usable, time-aware evidence, Full-scope relations and usable time-aware evidence contract, Interaction contract, Useful debate material, Validation evidence

### Community 96 - "test_stream.cjs"
Cohesion: 0.13
Nodes (11): Background search identity follows the submitted ticker, article, assert, context, data, document, elements, fs (+3 more)

### Community 97 - "test_source_panel.cjs"
Cohesion: 0.16
Nodes (9): build(), assert, before, separate(), {ui,$,drag}, assert, expanded, f (+1 more)

### Community 98 - "arena-models.js"
Cohesion: 0.16
Nodes (7): Shared Arena plush-character motion preview, actor(), characters(), contactShadow(), load(), clock(), quality()

### Community 99 - "test_dates.cjs"
Cohesion: 0.23
Nodes (10): init(), bounds(), paint(), refresh(), setMode(), quickRange(), assert, elements (+2 more)

### Community 100 - "time-lens.js"
Cohesion: 0.25
Nodes (12): attach(), refresh(), render(), curve(), depthScale(), init(), begin(), change() (+4 more)

### Community 101 - "timeline.js"
Cohesion: 0.26
Nodes (12): day(), density(), filter(), layout(), profileGain(), range(), relationPriority(), render() (+4 more)

### Community 102 - "specification"
Cohesion: 0.22
Nodes (10): loopback_origins(), arr(), obj(), ref(), specification(), convert(), operation(), param() (+2 more)

### Community 103 - "Reusable web visualization methods"
Cohesion: 0.27
Nodes (8): Graph failure diagnosis and BDD, Explorable graph architecture method, Graph glow and rendering method, Reusable web visualization methods, Traceable scene asset pipeline, Scene interaction failure lessons and BDD, Interactive character scene method, Scene runtime and interaction method

### Community 104 - "browser_project_live.cjs"
Cohesion: 0.18
Nodes (11): assert, {chromium}, fs, openWiki(), path, reportPath, save(), snapshot() (+3 more)

### Community 105 - "Handler"
Cohesion: 0.21
Nodes (4): capabilities(), Handler, CosmosAcceptance, ArenaStreamTests

### Community 106 - "renderTimeline"
Cohesion: 0.27
Nodes (13): attachGraphBehaviors(), displaySizeBounds(), layoutTimeBar(), positionPreview(), previewBucket(), renderTimeline(), setHovered(), sizeBounds() (+5 more)

### Community 107 - "initFloatingPanel"
Cohesion: 0.29
Nodes (13): initFloatingPanel(), activate(), constrain(), defaultPoint(), fold(), labels(), layout(), minimize() (+5 more)

### Community 108 - "create"
Cohesion: 0.23
Nodes (10): applyDelta(), create(), catalog(), graph(), snapshot(), remember(), share(), state() (+2 more)

### Community 109 - "guide.js"
Cohesion: 0.26
Nodes (11): English document and news dataflow navigation, English full-page and magnified-control tour, captures, flow(), languageLinks(), rectangle(), render(), route() (+3 more)

### Community 110 - "server.mjs"
Cohesion: 0.26
Nodes (9): APP_DIRECTORY, createChatServer(), explainError(), HttpError, main(), openBrowser(), readJson(), sendJson() (+1 more)

### Community 111 - "project_uploads_dom.cjs"
Cohesion: 0.17
Nodes (8): assert, file(), fixture(), fs, {JSDOM}, {test}, tick(), until()

### Community 112 - "DocumentImportTests"
Cohesion: 0.27
Nodes (4): DocumentImportTests, run(), validate(), upload()

### Community 113 - ".test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote"
Cohesion: 0.32
Nodes (3): DocumentScenarios, revise(), thesis()

### Community 114 - "test_progressive_relations.cjs"
Cohesion: 0.15
Nodes (10): assert, calls, ctx, events, fs, gate, job, painted (+2 more)

### Community 115 - "test_sticky.cjs"
Cohesion: 0.17
Nodes (10): assert, controls, ctl, emitted, focus, graph, handlers, idle (+2 more)

### Community 117 - "arena-motion.js"
Cohesion: 0.24
Nodes (6): heightAt(), initialLayout(), layout(), layoutSteps(), route(), safePlacement()

### Community 118 - "attach"
Cohesion: 0.30
Nodes (10): ready(), Global evidence views and News 3D batch assets, attach(), advance(), fallback(), force(), reset(), send() (+2 more)

### Community 119 - "document_records.py"
Cohesion: 0.32
Nodes (8): node_id(), read_records(), slug(), string(), validate(), check_files(), check_hierarchy(), main()

### Community 120 - "Async language lifecycle"
Cohesion: 0.24
Nodes (3): Async language lifecycle, AtlasI18n, lesson-20261106-language-runtime.md

### Community 124 - "Main docs Pages publication"
Cohesion: 0.22
Nodes (3): docs/.nojekyll, docs/.nojekyll, docs/.nojekyll

### Community 125 - "view.js"
Cohesion: 0.51
Nodes (10): activeEdges(), button(), draw(), el(), evidence(), render(), scope(), search() (+2 more)

### Community 126 - "arena-panels.js"
Cohesion: 0.33
Nodes (6): announce(), finish(), move(), onFinish(), onMove(), place()

### Community 127 - "arena-scene.js"
Cohesion: 0.31
Nodes (9): dispose(), evidence(), finishMaterials(), galaxy(), draw(), invalidate(), zoom(), glassGalaxy() (+1 more)

### Community 128 - "initHeaderResize"
Cohesion: 0.31
Nodes (8): frameBrand(), initHeaderResize(), finish(), fitRows(), refresh(), render(), save(), initResize()

### Community 129 - "attach"
Cohesion: 0.40
Nodes (9): attach(), dispose(), fill(), finish(), prepare(), release(), restore(), createBatch() (+1 more)

### Community 130 - "credentials.py"
Cohesion: 0.31
Nodes (6): forget_key(), key_path(), load_key(), save_key(), validate_key(), CredentialsTests

### Community 131 - "project_exploration.cjs"
Cohesion: 0.20
Nodes (7): assert, context, edges, fs, nodes, test, vm

### Community 133 - "arena_ui.cjs"
Cohesion: 0.20
Nodes (5): assert, fs, {JSDOM}, {randomUUID}, test

### Community 134 - "projects_dom.cjs"
Cohesion: 0.20
Nodes (6): assert, calls, dom, fs, {JSDOM}, pending

### Community 135 - "create"
Cohesion: 0.33
Nodes (5): create(), clear(), interval(), run(), schedule()

### Community 136 - "arena-shell.js"
Cohesion: 0.31
Nodes (4): activate(), fit(), leave(), markMode()

### Community 137 - "i18n.js"
Cohesion: 0.36
Nodes (6): refresh(), setLanguage(), start(), t(), termLabel(), translateNode()

### Community 138 - "test_global_relation_scope.cjs"
Cohesion: 0.22
Nodes (8): Reported isolated suites, 35 Chromium checks and one authorized model sample, assert, calls, code, context, fs, rows, vm

### Community 139 - "browser_live_interactions.py"
Cohesion: 0.56
Nodes (7): call(), check(), choose(), click(), js(), measure(), wait()

### Community 140 - "document_scope_dom.cjs"
Cohesion: 0.28
Nodes (8): assert, fixture(), fs, {JSDOM}, read(), {test}, tick(), until()

### Community 142 - "test_timeline.cjs"
Cohesion: 0.22
Nodes (7): assert, byId, defs, filtered, result, view, zones

### Community 144 - "focusRoot"
Cohesion: 0.50
Nodes (8): edgeLight(), edgeStyle(), focusRoot(), glowState(), graphHasHighlight(), graphTrace(), linkColor(), nodeColor()

### Community 145 - "arena-characters.js"
Cohesion: 0.43
Nodes (6): play(), render(), stop(), tick(), update(), wake()

### Community 146 - "StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout"
Cohesion: 0.25
Nodes (7): Rule-based Channel editor, article detail and JSON Schema inspector, Movable resizable source tools and time/price curve editor, News search form: ticker, UTC dates, Google/Yahoo/Massive and private key preferences, Relation controls separate exploration thresholds from rule recomputation, Snapshot/export controls and separate node/calculation/render/status counters, Timeline and 3D recovery interface retain news and relation access, StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout

### Community 147 - "init"
Cohesion: 0.46
Nodes (7): init(), finish(), limits(), persist(), refresh(), schedule(), set()

### Community 148 - "initWindow"
Cohesion: 0.43
Nodes (7): initWindow(), display(), finish(), labels(), persist(), place(), placeIcon()

### Community 149 - "create"
Cohesion: 0.43
Nodes (6): create(), draw(), interval(), navigate(), update(), zoom()

### Community 150 - "Historical L2 implementation proposal"
Cohesion: 0.29
Nodes (5): Historical L2 implementation proposal, Proposed QueryRun and SavedLens distinction, Proposed multi-axis Taxonomy, Proposed snapshot-consistent EvidenceBundle, Proposed L2 acceptance scenarios A01–A24

### Community 151 - "audit"
Cohesion: 0.39
Nodes (5): audit(), citations(), fail(), read(), WikiDataAuditTests

### Community 152 - "arena_controls.cjs"
Cohesion: 0.29
Nodes (7): assert, court(), fs, {JSDOM}, {randomUUID}, test, tick()

### Community 153 - "main"
Cohesion: 0.75
Nodes (8): main(), call(), check(), click(), drag_element(), js(), measure_feedback(), slow_action()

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

### Community 161 - "main"
Cohesion: 0.62
Nodes (7): main(), choose(), click(), input_event(), js(), measure(), wait()

### Community 162 - "main"
Cohesion: 0.57
Nodes (7): main(), call(), check(), click(), frame(), js(), settle()

### Community 163 - "test_render_budget.cjs"
Cohesion: 0.29
Nodes (6): articles, assert, ids, payload, relations, slice

### Community 164 - "test_search_draft.cjs"
Cohesion: 0.29
Nodes (5): assert, draft, memory, {$,range}, reloaded

### Community 165 - "saveSnapshot"
Cohesion: 0.40
Nodes (6): handleEvent(), paintProgress(), saveSnapshot(), syncSnapshotButton(), syncSourceColors(), updateDB()

### Community 166 - "arena-updates.js"
Cohesion: 0.47
Nodes (4): apply(), watch(), close(), fail()

### Community 167 - "workbench-help.js"
Cohesion: 0.53
Nodes (3): hide(), schedule(), show()

### Community 168 - "verify_wiki_design.py"
Cohesion: 0.47
Nodes (3): check(), main(), read()

### Community 169 - "price_lens.py"
Cohesion: 0.53
Nodes (3): instant(), load(), measurements()

### Community 170 - "run.sh"
Cohesion: 0.40
Nodes (5): LANG, LC_ALL, run.sh script, usage(), Local Python launcher

### Community 172 - "arena_board_language_dom.cjs"
Cohesion: 0.33
Nodes (3): assert, fs, {JSDOM}

### Community 173 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), drag(), js()

### Community 174 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), js(), wait_for()

### Community 179 - "interface"
Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 181 - "2026-12-11 — Wiki 與四個主頁的非同步語系"
Cohesion: 0.40
Nodes (4): 2026-12-11 — Wiki 與四個主頁的非同步語系, BDD 與驗證, 現行契約與修正, 症狀與原因

### Community 182 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 183 - "call"
Cohesion: 0.90
Nodes (5): call(), choose_stock(), click(), js(), wait()

### Community 184 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), click(), js(), ready()

### Community 185 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), click(), drag(), js()

### Community 186 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 187 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 189 - "Arena hearing workbench"
Cohesion: 0.50
Nodes (3): Arena hearing workbench, Support and opposition side placards, Arena stock library and frozen hearing indexes

### Community 191 - "News API and workbench reference"
Cohesion: 0.50
Nodes (4): Self-hosted Swagger API documentation, News API and workbench reference, Source-provided tags separate from Channels and Wiki categories, Wiki frozen graph versions and root coverage

### Community 193 - "Saved Chat and stopped annual research 20261120"
Cohesion: 0.50
Nodes (4): Checkpoint limitation 20261116, NVDA annual acquisition 20261120, Saved Chat and stopped annual research 20261120, Three NVDA tree workers 20261120

### Community 195 - "run_l1_bdd.sh"
Cohesion: 0.67
Nodes (3): PYTHONPATH, run_group(), run_l1_bdd.sh script

### Community 197 - "test_glow.cjs"
Cohesion: 0.50
Nodes (3): assert, first, settings

## Knowledge Gaps
- **137 isolated node(s):** `LANG`, `LC_ALL`, `PYTHONPATH`, `English document and news dataflow navigation`, `繁中文件與新聞資料流導覽` (+132 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1416 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **54 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Graph and Arena ownership lookup` connect `Graph and Arena ownership lookup` to `pathlib`, `wiki-view.js`, `Regression tests and acceptance records`, `Reusable web visualization methods`, `document-preview.js`, `digest`, `project_graph.py`, `store.py`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Are the 25 inferred relationships involving `WikiService` (e.g. with `UnixConnection` and `Research`) actually correct?**
  _`WikiService` has 25 INFERRED edges - model-reasoned connections that need verification._
- **What connects `LANG`, `LC_ALL`, `PYTHONPATH` to the rest of the system?**
  _137 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pathlib` be split into smaller, more focused modules?**
  _Cohesion score 0.05713624797594263 - nodes in this community are weakly interconnected._
- **Why does `Async language lifecycle` connect `Async language lifecycle` to `pathlib`, `wiki-view.js`, `projects.js`, `arena.test.mjs`, `spec/PROJECT_MAP.md`, `tempfile`, `2026-12-11 — Wiki 與四個主頁的非同步語系`, `document-shell.js`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `wiki-view.js` be split into smaller, more focused modules?**
  _Cohesion score 0.054858429858429855 - nodes in this community are weakly interconnected._
- **Why does `row()` connect `row` to `pathlib`, `sqlite3`, `Projects`, `browser_projects.py`, `deduplicate`, `now`, `proposal`, `tempfile`, `Store`, `Research`, `.process`, `re`, `WikiService`, `main`, `main`, `normalize_request`, `providers.py`, `.for_ticker`, `validate_proposal`, `.tick`, `forest.py`, `.plan`, `HTTPTests`, `ProjectWorkflow`, `main`, `WorkbenchTests`, `APIContractTests`, `test_wiki_view_sync.py`, `save`, `.test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._