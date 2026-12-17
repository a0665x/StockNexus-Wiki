# Graph Report - stocknexus-wiki  (2026-12-17)

## Corpus Check
- Large corpus: 510 files · ~259,065 words. Semantic extraction will be expensive (many Claude tokens). Consider running on a subfolder.

## Summary
- 4921 nodes · 14182 edges · 232 communities (179 shown, 53 thin omitted)
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 1489 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b238537a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- wiki-view.js
- pathlib
- Projects
- tempfile
- ref_node_test
- docker_launch.py
- Regression tests and acceptance records
- service.mjs
- projects.js
- build_arena_cosmos.py
- encode
- proposal
- spec/PROJECT_MAP.md
- deduplicate
- os
- unittest
- .plan
- project_graph.py
- ref_node_fs
- compiler.py
- test_server.py
- now
- json
- merge_data.py
- test_relation_settings.cjs
- test_graph_performance.cjs
- row
- re
- WikiService
- Runtime startup, deployment and storage operations
- ref_node_assert
- arena_user_journeys.cjs
- project_compile.py
- app.js
- Store
- forest.py
- .for_ticker
- README.zh-TW.md
- README.md
- arena.mjs
- browser_wiki_timeline.py
- graph_payload
- ResearchTests
- classifier.py
- arena_browser.cjs
- atlas
- document-preview.js
- storage_paths.py
- arena.js
- guide/README.md
- docs/guide/README.en.md
- Current state chronology
- providers.py
- graph_cache.py
- spec/references/operation-guide.md
- capture
- mount
- model.py
- HTTPTests
- .test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote
- arena_performance.test.cjs
- Evidence-sealed Information Debate Arena
- article
- arena-edition.js
- test_graph_failure.cjs
- mount
- DocumentJobs
- arena.test.mjs
- arena-panels.js
- test_glow_sync.cjs
- api.py
- rebuild
- research-view.js
- .save
- verify.mjs
- test_presentation.cjs
- mount
- graph-view.js
- renderNetwork
- docking.js
- chat-research-bdd-bridge.mjs
- mount
- explorer-ui.js
- acquire
- initializeGraph
- timeline.js
- Cross-machine database union and conflict preservation
- enqueue
- ClassificationBatchTests
- arena-characters.js
- test_stream.cjs
- test_graph_view.cjs
- test_time_focus.cjs
- test_time_lens.cjs
- WorkbenchTests
- interaction.js
- price-chart.test.cjs
- test_arena_models.py
- Source grouping preserves node identities
- test_exploration.cjs
- test_interaction.cjs
- wiki_data_audit.py
- Full-scope relations and usable time-aware evidence contract
- Page
- test_source_panel.cjs
- test_dates.cjs
- time-lens.js
- project_uploads_dom.cjs
- browser_project_live.cjs
- renderTimeline
- initFloatingPanel
- create
- guide.js
- server.mjs
- ContextTests
- DocumentImportTests
- test_sticky.cjs
- Element
- arena-adapters.mjs
- arena-motion.js
- attach
- APIContractTests
- document_records.py
- Async language lifecycle
- ProjectWorkQueue
- galaxy
- News 3D 批次渲染 WebGL2 InstancedMesh
- Main docs Pages publication
- view.js
- project_selection_dom.cjs
- Project workbench and project dropdown
- create
- initHeaderResize
- attach
- credentials.py
- skills/stocknexus-document-import/SKILL.md
- arena_ui.cjs
- projects_dom.cjs
- research_workbench_dom.cjs
- courtProps
- arena-shell.js
- i18n.js
- Temporal research implementation roadmap and evidence gates
- browser_live_interactions.py
- document_scope_dom.cjs
- OperationGuideTests
- test_timeline.cjs
- RevisionRecoveryTests
- focusRoot
- build
- StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout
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
- wiki_trace_report.py
- browser_live_research_availability.py
- main
- main
- browser_wiki_live_feedback.py
- AgentWorkflowTests
- test_render_budget.cjs
- test_search_draft.cjs
- SourceTags
- wiki_polling_dom.cjs
- saveSnapshot
- workbench-help.js
- arena_graph_restore.cjs
- Latest deployment verification 20261210
- main
- main
- Vector
- Element
- WikiResponsivenessTests
- Dwell-activated binary split docking
- create_server
- interface
- Cache-only research API skill
- 2026-12-11 — Wiki 與四個主頁的非同步語系
- main
- main
- main
- main
- main
- .workspace
- News API and workbench reference
- Saved Chat and stopped annual research 20261120
- run_l1_bdd.sh
- test_key_persistence.cjs
- TerminalTests
- workspace.js
- Authorized smoke reset 20261109
- main
- News Graph rule-based relevance
- Architecture illustration provenance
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
- `publishable()` --implements--> `Valid review requirement for publication`  [INFERRED]
  dist/arena-edition.js → spec/DEBATE_ARENA.md
- `placeBooks()` --implements--> `Arena volumetric evidence books 書堆圖譜`  [INFERRED]
  dist/arena-scene.js → spec/DEBATE_ARENA.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Persisted hearing event delivery to browser** — chat_arena, chat_arena_stream, news_atlas_arena, dist_arena_updates [EXTRACTED 1.00]
- **Full-universe computation, early usable results and scoped completion** — spec_references_global_relations_evidence_20261210_collection_scope, spec_references_global_relations_evidence_20261210_progressive_relation_jobs, spec_references_global_relations_evidence_20261210_complete_collection_snapshot [EXTRACTED 1.00]
- **Traceable temporal evidence for L2 and Arena** — spec_references_global_relations_evidence_20261210_evidence_chain, spec_references_global_relations_evidence_20261210_temporal_status, spec_references_global_relations_evidence_20261210_historical_project_membership, spec_references_global_relations_evidence_20261210_l2_evidence_selection, spec_references_global_relations_evidence_20261210_useful_debate_material [EXTRACTED 1.00]
- **Fixtures, live models and actual browser observations have distinct acceptance boundaries** — spec_references_news_3d_recovery_gpu_evidence_boundary, spec_references_project_workflow_validation_20261207_citation_acceptance, spec_references_temporal_wiki_validation_design_validation [INFERRED 0.85]
- **Pinned evidence preserves reproducible research across reading and transfer** — spec_data_merge_per_database_atomicity, spec_document_import_original_provenance, spec_research_layers_pinned_inputs, spec_chat_research_bdd_research_chat [INFERRED 0.85]
- **One reviewed hearing opens the same report from the timeline and the press** — spec_debate_arena_hearing_workflow, spec_debate_arena_publication_gate, spec_debate_arena_printing_press, spec_debate_arena_final_report [EXTRACTED 1.00]

## Communities (232 total, 53 thin omitted)

### Community 0 - "wiki-view.js"
Cohesion: 0.06
Nodes (104): act(), activity(), alignedInstrument(), api(), applyState(), browse(), buttonAction(), categoryDetail() (+96 more)

### Community 1 - "pathlib"
Cohesion: 0.05
Nodes (27): GraphRepository, edition(), query_key(), search_source(), main(), do_GET(), PDF import, pinned revisions and mixed document scope, Project selection, uploads, file status, shared workers and graph exploration (+19 more)

### Community 2 - "Projects"
Cohesion: 0.06
Nodes (18): copy_content(), differences(), relative(), scan(), HostFolders, report(), Projects, HostFolderBDD (+10 more)

### Community 3 - "tempfile"
Cohesion: 0.06
Nodes (38): atomic_write(), L2 research recovery, bilingual Chat, citations and stored context, main(), main(), Browser, main(), do_POST(), main() (+30 more)

### Community 4 - "ref_node_test"
Cohesion: 0.03
Nodes (51): assert, fs, {JSDOM}, assert, fs, {JSDOM}, test, assert (+43 more)

### Community 5 - "docker_launch.py"
Cohesion: 0.06
Nodes (31): check_host_ready(), configure_tailscale(), containers(), enable_tailscale(), json_run(), main(), marker_path(), merge_help() (+23 more)

### Community 6 - "Regression tests and acceptance records"
Cohesion: 0.06
Nodes (38): Bilingual README architecture figures, User-confirmed development preferences, HTTP API ownership and operation contracts, Progressive Project publication API, Dated implementation and verification history, Contextual Chat session and UI command architecture, Owner-scoped persistent Chat conversation history, Research Chat evidence-chain BDD (+30 more)

### Community 7 - "service.mjs"
Cohesion: 0.05
Nodes (44): createDocumentSegmenter(), schema, createHistory(), fail(), modelCatalog(), readModels(), WIKI_DEFAULT_MODEL, hostFolders() (+36 more)

### Community 8 - "projects.js"
Cohesion: 0.07
Nodes (71): action(), api(), attach(), refresh(), baseEdgeColor(), bindPicker(), browseFolder(), changeViewPreferences() (+63 more)

### Community 9 - "build_arena_cosmos.py"
Cohesion: 0.06
Nodes (28): candidates(), terms(), score(), apply_map(), maps(), uv_project(), box(), curve() (+20 more)

### Community 10 - "encode"
Cohesion: 0.07
Nodes (18): prune(), record_membership(), migrate(), encode(), RevisionConflict, WikiStore, content(), label() (+10 more)

### Community 11 - "proposal"
Cohesion: 0.05
Nodes (39): WikiBridgeError, runner(), runner(), runner(), runner(), runner(), runner(), runner() (+31 more)

### Community 12 - "spec/PROJECT_MAP.md"
Cohesion: 0.03
Nodes (54): ../docs/API.md, ../graphify-out/spec-graph.html, ../README.md, .atlas-storage.json, ai-dev-experience-preferences.md, API.md, ARCHITECTURE.md, arena.css (+46 more)

### Community 13 - "deduplicate"
Cohesion: 0.07
Nodes (21): relations_for(), build_relations(), _build_relations(), evaluate(), take(), deduplicate(), stream(), emit() (+13 more)

### Community 14 - "os"
Cohesion: 0.09
Nodes (16): main(), manage(), prerequisites(), publish(), News, progressive search, relation cache and WebGL recovery, Startup, storage, launchers and online merge, call(), js() (+8 more)

### Community 15 - "unittest"
Cohesion: 0.06
Nodes (12): local_peer(), loopback_origins(), arr(), obj(), ref(), specification(), convert(), operation() (+4 more)

### Community 16 - ".plan"
Cohesion: 0.10
Nodes (6): ForestTests, checked(), WikiTests, run(), late(), bad()

### Community 17 - "project_graph.py"
Cohesion: 0.07
Nodes (23): Spec Graph HTML evidence-reading template, changed_sources(), display_hashes(), ensure_interpreter(), main(), maintain(), scan(), status() (+15 more)

### Community 18 - "ref_node_fs"
Cohesion: 0.04
Nodes (44): createWikiTrace(), {chromium}, forms, fs, out, path, root, Adaptive polling, idle readiness and stale replies (+36 more)

### Community 19 - "compiler.py"
Cohesion: 0.08
Nodes (21): handle(), snapshot(), active_nodes(), archive(), bind_source(), encode(), folder(), handle() (+13 more)

### Community 20 - "test_server.py"
Cohesion: 0.08
Nodes (20): evidence_packet(), archived_sources(), include_news(), include_wiki(), source(), library(), news_book(), topic_clues() (+12 more)

### Community 21 - "now"
Cohesion: 0.11
Nodes (28): history_store(), pin_news(), ProjectResearch, read(), edit(), seed(), save(), candidates() (+20 more)

### Community 22 - "json"
Cohesion: 0.07
Nodes (26): cached_market(), instant(), load(), known(), membership(), handle(), consolidate(), keywords() (+18 more)

### Community 23 - "merge_data.py"
Cohesion: 0.12
Nodes (39): fingerprint(), view_revision_triggers(), archive(), auto_row(), aux(), busy(), check_dependencies(), destination_entries() (+31 more)

### Community 24 - "test_relation_settings.cjs"
Cohesion: 0.06
Nodes (42): blend(), init(), changed(), fingerprint(), load(), paint(), schedule(), parts() (+34 more)

### Community 25 - "test_graph_performance.cjs"
Cohesion: 0.04
Nodes (42): Reported isolated suites, 35 Chromium checks and one authorized model sample, assert, test, assert, context, edges, fs, nodes (+34 more)

### Community 26 - "row"
Cohesion: 0.11
Nodes (7): main(), run(), MergeDataTests, PortableProjects, row(), WikiHTTPTests, RetentionTests

### Community 27 - "re"
Cohesion: 0.09
Nodes (20): handle(), UnixConnection, handle(), service(), bookmarks(), extract_pdf(), identity(), merge_passages() (+12 more)

### Community 28 - "WikiService"
Cohesion: 0.09
Nodes (7): WikiService, signature(), ResearchWorkspaces, runner(), FairnessTests, runner(), runner()

### Community 29 - "Runtime startup, deployment and storage operations"
Cohesion: 0.06
Nodes (40): Docker PDF extraction, spec/RUNTIME.md, spec/RUNTIME.md, LANG, LC_ALL, run.sh script, usage(), Application architecture and module ownership (+32 more)

### Community 30 - "ref_node_assert"
Cohesion: 0.10
Nodes (31): assert, assert, assert, assert, assert, assert, {chromium}, fs (+23 more)

### Community 31 - "arena_user_journeys.cjs"
Cohesion: 0.06
Nodes (31): assert, {chromium}, court(), {createHash}, fs, helpers, journeys, navigation() (+23 more)

### Community 32 - "project_compile.py"
Cohesion: 0.09
Nodes (19): build(), evidence(), extract(), ProjectCompiler, store_for(), atomic(), batches(), Graph (+11 more)

### Community 33 - "app.js"
Cohesion: 0.05
Nodes (40): activeTrace, articles, autoQuerySymbol, basePayload, candidateTrace, categoryTrace, channelCatalog, channelDefinitions (+32 more)

### Community 34 - "Store"
Cohesion: 0.10
Nodes (10): _copy_rows(), mark_stock(), migrate_graph(), assign(), ticker_name(), Store, RegionTests, save() (+2 more)

### Community 35 - "forest.py"
Cohesion: 0.09
Nodes (23): adjacency_index(), trace(), select(), bounded_groups(), graph_options(), root_groups(), selected_graph_rows(), topic() (+15 more)

### Community 36 - ".for_ticker"
Cohesion: 0.09
Nodes (5): main(), js(), wait(), GraphStorageTests, WikiNewsCatalogTests

### Community 37 - "README.zh-TW.md"
Cohesion: 0.08
Nodes (13): dist/webui_1.png, Host folder picker setup, One-time upload from another device, LLM Wiki and 3D news screenshot strip, dist/webui_1.png, dist/webui_2.png, docs/API.md, docs/media/stocknexus-architecture-zh-TW.png (+5 more)

### Community 38 - "README.md"
Cohesion: 0.08
Nodes (10): dist/webui_2.png, docs/API.md, docs/media/stocknexus-architecture-en.png, First Docker installation, First stock search, skills/stocknexus-document-import/, spec/DATA_MERGE.md, spec/DOCUMENT_IMPORT.md (+2 more)

### Community 39 - "arena.mjs"
Cohesion: 0.15
Nodes (35): bad(), ballot(), benches, createArena(), accessed(), cancel(), close(), event() (+27 more)

### Community 40 - "browser_wiki_timeline.py"
Cohesion: 0.16
Nodes (27): Workbench controls, timeline, price chart and workspace restoration, main(), do_POST(), frame_click(), centered_glyph(), click(), docked_launchers(), drag() (+19 more)

### Community 41 - "graph_payload"
Cohesion: 0.09
Nodes (12): version(), handle(), handle_bind(), graph_payload(), key(), workload(), Handler, work() (+4 more)

### Community 42 - "ResearchTests"
Cohesion: 0.15
Nodes (5): instant(), research_facets(), ResearchTests, runner(), runner()

### Community 43 - "classifier.py"
Cohesion: 0.14
Nodes (21): enrich(), groups(), InvalidBatch, OversizeOpinion, process(), _save_progress(), _unresolved(), validate() (+13 more)

### Community 44 - "arena_browser.cjs"
Cohesion: 0.06
Nodes (30): Arena acceptance from a clean Git checkout, Task resumption after dragging, camera orientation, occlusion, board, books and six character previews, Arena assets, HTTP delivery, shared geometry and seats, assert, avatars, {createHash}, cwd, {execFileSync} (+22 more)

### Community 45 - "atlas"
Cohesion: 0.06
Nodes (34): build, cap_drop, environment, image, logging, ports, read_only, restart (+26 more)

### Community 46 - "document-preview.js"
Cohesion: 0.15
Nodes (32): activeDocument(), addExtracted(), changed(), extract(), follow(), jobRequest(), loadModels(), members() (+24 more)

### Community 47 - "storage_paths.py"
Cohesion: 0.09
Nodes (14): import_records(), host_checks(), main(), ancestor(), choose_path(), copy_verified(), copy_file(), disk_candidates() (+6 more)

### Community 48 - "arena.js"
Cohesion: 0.16
Nodes (32): able(), adapterMenu(), admit(), api(), card(), checkAdapters(), citations(), closeBoard() (+24 more)

### Community 49 - "guide/README.md"
Cohesion: 0.07
Nodes (9): /guide/, dataflow-en.html, dataflow.html, docs/, index.html, media/dataflow.svg, media/en/captures.json, source/ (+1 more)

### Community 50 - "docs/guide/README.en.md"
Cohesion: 0.07
Nodes (11): docs/guide/media/, /guide/, /guide/en.html, dataflow-en.html, dataflow.html, docs/, en/, en.html (+3 more)

### Community 51 - "Current state chronology"
Cohesion: 0.06
Nodes (20): Arena placards and graph freshness 20261210, Bilingual operation guide 20261209, Codex bridge and real PDF research 20261206, Cross computer delivery 20261206, Cross machine merge and Wiki reading 20261118, Current state chronology, L2 locale completion 20261110, Native Project shared workbench 20261204 (+12 more)

### Community 52 - "providers.py"
Cohesion: 0.11
Nodes (14): instant(), load(), measurements(), Budget, fetch(), in_range(), massive_window(), next_massive_url() (+6 more)

### Community 53 - "graph_cache.py"
Cohesion: 0.10
Nodes (14): build_cached(), _connect(), _encode(), _identity(), lookup_cached(), _read(), _write(), merge() (+6 more)

### Community 54 - "spec/references/operation-guide.md"
Cohesion: 0.09
Nodes (20): docs/guide/, /api/, .archify/dataflow-operation-guide-20261209-142310/, /guide/, BDD bilingual position preservation, BDD dataflow node navigation, BDD dialog keyboard restoration, BDD offline use (+12 more)

### Community 55 - "capture"
Cohesion: 0.12
Nodes (9): news_snapshot(), capture(), validate_proposal(), handle(), path(), read(), save(), CompoundScenarios (+1 more)

### Community 56 - "mount"
Cohesion: 0.15
Nodes (27): finishMaterials(), glassGalaxy(), mount(), attention(), contentVisibility(), fallback(), finish(), frame() (+19 more)

### Community 57 - "model.py"
Cohesion: 0.12
Nodes (14): annotate(), _classification(), classify(), _classify(), definitions(), _cached_relations(), clean(), enrich() (+6 more)

### Community 58 - "HTTPTests"
Cohesion: 0.13
Nodes (15): main(), call(), check(), frame(), js(), mouse(), wait_for(), generate() (+7 more)

### Community 59 - ".test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote"
Cohesion: 0.13
Nodes (11): DocumentScenarios, revise(), thesis(), joint(), L1Scenario, MemoryScenarios, corroborate(), revise() (+3 more)

### Community 60 - "arena_performance.test.cjs"
Cohesion: 0.09
Nodes (11): create(), acquire(), trim(), clock(), quality(), apply(), watch(), close() (+3 more)

### Community 61 - "Evidence-sealed Information Debate Arena"
Cohesion: 0.19
Nodes (22): closeCloud(), cloudText(), expand(), makeCloud(), leave(), render(), speech(), Arena speechLayer actor overlay (+14 more)

### Community 62 - "article"
Cohesion: 0.13
Nodes (8): article(), normalize_request(), retain_known_edges(), search_events(), row(), ProgressiveSearchTests, InputTests, SourceWorkflowTests

### Community 63 - "arena-edition.js"
Cohesion: 0.15
Nodes (22): chart(), compose(), Arena Ledger report dialog, editorial(), filter(), illustration(), open(), publishable() (+14 more)

### Community 64 - "test_graph_failure.cjs"
Cohesion: 0.08
Nodes (9): assert, context, Element, elements, fs, get(), logs, stays3D() (+1 more)

### Community 65 - "mount"
Cohesion: 0.15
Nodes (21): mount(), action(), board(), changed(), home(), key(), mount(), aim() (+13 more)

### Community 66 - "DocumentJobs"
Cohesion: 0.23
Nodes (6): DocumentJobs, manifests(), DocumentJobTests, bridge(), interrupted(), cancel_during_call()

### Community 67 - "arena.test.mjs"
Cohesion: 0.12
Nodes (13): delta(), streamArena(), send(), server, tools, arena, catalog(), server (+5 more)

### Community 68 - "arena-panels.js"
Cohesion: 0.17
Nodes (19): Arena keyboard and pointer dividers, announce(), apply(), bind(), bounds(), finish(), fit(), move() (+11 more)

### Community 69 - "test_glow_sync.cjs"
Cohesion: 0.10
Nodes (16): appearance(), attach(), draw(), renderWithGlow(), level(), settings(), assert, first (+8 more)

### Community 70 - "api.py"
Cohesion: 0.17
Nodes (14): capabilities(), dispatch(), validate_custom(), explore(), filter_graph(), graph_input(), settings(), timeline() (+6 more)

### Community 71 - "rebuild"
Cohesion: 0.19
Nodes (23): date(), deleteChannel(), el(), evidenceText(), loadChannels(), loadSnapshots(), rebuild(), reclassifyCurrent() (+15 more)

### Community 72 - "research-view.js"
Cohesion: 0.25
Nodes (22): api(), availability(), availabilityMessage(), availabilityOnce(), busyReason(), clearTip(), explain(), finishProgress() (+14 more)

### Community 73 - ".save"
Cohesion: 0.16
Nodes (8): Batch, contiguous(), dates(), search(), CacheTests, acquire(), run(), acquire()

### Community 74 - "verify.mjs"
Cohesion: 0.15
Nodes (13): atlasFrame(), directionIndex(), positiveInteger(), sampleFrame(), stepHeading(), wrap(), clipToCss(), latestRequestGate() (+5 more)

### Community 75 - "test_presentation.cjs"
Cohesion: 0.09
Nodes (16): assert, camera, Color, controls, ctl, data, g, graph (+8 more)

### Community 76 - "mount"
Cohesion: 0.22
Nodes (18): mount(), api, connect(), message(), payload(), refreshHistory(), refreshLanguage(), refreshModels() (+10 more)

### Community 77 - "graph-view.js"
Cohesion: 0.14
Nodes (14): createTraceCache(), filterEdges(), groups(), mergeTags(), renderLimit(), renderSlice(), select(), settings() (+6 more)

### Community 78 - "renderNetwork"
Cohesion: 0.14
Nodes (21): acceptSearchGraph(), acquireRoot(), clearFocus(), clearGraphSelection(), fitNews(), focusTraceCache, newsVisible(), previewTraceCache (+13 more)

### Community 79 - "docking.js"
Cohesion: 0.26
Nodes (20): branch(), changed(), clear(), finish(), floatFromSlot(), hit(), init(), restore() (+12 more)

### Community 80 - "chat-research-bdd-bridge.mjs"
Cohesion: 0.11
Nodes (16): dependencies, @modelcontextprotocol/sdk@^1.27.1, @openai/codex@0.166.0, @openai/codex-sdk@0.166.0, engines, node, name, private (+8 more)

### Community 81 - "mount"
Cohesion: 0.19
Nodes (15): Arena book viewer and camera reset, graph(), add(), addSource(), layout(), mount(), drawChat(), drawGalaxy() (+7 more)

### Community 82 - "explorer-ui.js"
Cohesion: 0.12
Nodes (15): arrowStep(), bindWindowDrag(), end(), travel(), fitPoint(), icon(), initKey(), initSearch() (+7 more)

### Community 83 - "acquire"
Cohesion: 0.15
Nodes (5): acquire(), payload(), ProviderTests, get(), YearBoundaryTests

### Community 84 - "initializeGraph"
Cohesion: 0.20
Nodes (19): act(), applyMode(), disposeGraph(), edgeKey(), highlightTarget(), initializeGraph(), isSeparate(), rememberNetwork() (+11 more)

### Community 85 - "timeline.js"
Cohesion: 0.20
Nodes (17): day(), density(), filter(), layout(), profileGain(), range(), relationPriority(), render() (+9 more)

### Community 86 - "Cross-machine database union and conflict preservation"
Cohesion: 0.13
Nodes (14): merge_data.sh script, Cross-machine database union and conflict preservation, Document collection revisions and originals, Exchange and ticker identity preflight, Wiki version remapping and imported evidence time, Project conflict policy and blocked_projects, Portable Project migration and pinned L1 snapshots, Project registry switch and directory recovery (+6 more)

### Community 87 - "enqueue"
Cohesion: 0.16
Nodes (5): assignments(), enqueue(), ClassifierTests, runner(), TaxonomyViewTests

### Community 88 - "ClassificationBatchTests"
Cohesion: 0.21
Nodes (8): classification_batch(), pack(), ClassificationBatchTests, runner(), runner(), runner(), succeed(), runner()

### Community 89 - "arena-characters.js"
Cohesion: 0.17
Nodes (11): Shared Arena plush-character motion preview, play(), render(), stop(), tick(), update(), wake(), actor() (+3 more)

### Community 90 - "test_stream.cjs"
Cohesion: 0.12
Nodes (12): Provider tags remain separate from News and Wiki classifications, Background search identity follows the submitted ticker, article, assert, context, data, document, elements (+4 more)

### Community 91 - "test_graph_view.cjs"
Cohesion: 0.12
Nodes (15): annual, article(), assert, before, both, dated(), hidden, payload (+7 more)

### Community 92 - "test_time_focus.cjs"
Cohesion: 0.12
Nodes (14): assert, bounds, container, defs, doc, filtered, focus, forest (+6 more)

### Community 93 - "test_time_lens.cjs"
Cohesion: 0.12
Nodes (14): assert, attached, camera, config, control, custom, dates, els (+6 more)

### Community 94 - "WorkbenchTests"
Cohesion: 0.21
Nodes (5): WorkbenchTests, run(), run(), run(), run()

### Community 95 - "interaction.js"
Cohesion: 0.22
Nodes (13): adaptiveRadius(), attach(), down(), end(), location(), move(), pick(), project() (+5 more)

### Community 96 - "price-chart.test.cjs"
Cohesion: 0.16
Nodes (13): colors(), init(), align(), paint(), model(), zoom(), assert, bars (+5 more)

### Community 97 - "test_arena_models.py"
Cohesion: 0.20
Nodes (4): CosmosAcceptance, ArenaModelAcceptance, glb(), values()

### Community 98 - "Source grouping preserves node identities"
Cohesion: 0.14
Nodes (6): references/bugfix-20261029-webgl-fallback.md, references/lesson-20261102-rendering-cache-settings.md, News 3D recovery without timeline fallback, Source grouping preserves node identities, View-first relation preview and deferred completion, WebGL diagnostics and retry

### Community 99 - "test_exploration.cjs"
Cohesion: 0.12
Nodes (14): articles, assert, before, edges, forest, form, layout, memory (+6 more)

### Community 100 - "test_interaction.cjs"
Cohesion: 0.12
Nodes (13): assert, changes, controls, ctl, element, focus, graph, handlers (+5 more)

### Community 101 - "wiki_data_audit.py"
Cohesion: 0.20
Nodes (6): audit(), citations(), fail(), read(), main(), WikiDataAuditTests

### Community 102 - "Full-scope relations and usable time-aware evidence contract"
Cohesion: 0.18
Nodes (8): BDD acceptance, Evidence and temporal projection, Evidence chain: quote fidelity, original support label, horizons, time and dependencies, Full-scope relations and usable, time-aware evidence, Full-scope relations and usable time-aware evidence contract, Interaction contract, Useful debate material, Validation evidence

### Community 104 - "test_source_panel.cjs"
Cohesion: 0.16
Nodes (9): build(), assert, before, separate(), {ui,$,drag}, assert, expanded, f (+1 more)

### Community 105 - "test_dates.cjs"
Cohesion: 0.23
Nodes (10): init(), bounds(), paint(), refresh(), setMode(), quickRange(), assert, elements (+2 more)

### Community 106 - "time-lens.js"
Cohesion: 0.25
Nodes (12): attach(), refresh(), render(), curve(), depthScale(), init(), begin(), change() (+4 more)

### Community 107 - "project_uploads_dom.cjs"
Cohesion: 0.15
Nodes (9): Portable merge BDD acceptance, assert, file(), fixture(), fs, {JSDOM}, {test}, tick() (+1 more)

### Community 108 - "browser_project_live.cjs"
Cohesion: 0.18
Nodes (11): assert, {chromium}, fs, openWiki(), path, reportPath, save(), snapshot() (+3 more)

### Community 109 - "renderTimeline"
Cohesion: 0.27
Nodes (13): attachGraphBehaviors(), displaySizeBounds(), layoutTimeBar(), positionPreview(), previewBucket(), renderTimeline(), setHovered(), sizeBounds() (+5 more)

### Community 110 - "initFloatingPanel"
Cohesion: 0.29
Nodes (13): initFloatingPanel(), activate(), constrain(), defaultPoint(), fold(), labels(), layout(), minimize() (+5 more)

### Community 111 - "create"
Cohesion: 0.23
Nodes (10): applyDelta(), create(), catalog(), graph(), snapshot(), remember(), share(), state() (+2 more)

### Community 112 - "guide.js"
Cohesion: 0.26
Nodes (11): English document and news dataflow navigation, English full-page and magnified-control tour, captures, flow(), languageLinks(), rectangle(), render(), route() (+3 more)

### Community 113 - "server.mjs"
Cohesion: 0.26
Nodes (9): APP_DIRECTORY, createChatServer(), explainError(), HttpError, main(), openBrowser(), readJson(), sendJson() (+1 more)

### Community 115 - "DocumentImportTests"
Cohesion: 0.27
Nodes (4): DocumentImportTests, run(), validate(), upload()

### Community 116 - "test_sticky.cjs"
Cohesion: 0.17
Nodes (10): assert, controls, ctl, emitted, focus, graph, handlers, idle (+2 more)

### Community 118 - "arena-adapters.mjs"
Cohesion: 0.33
Nodes (10): accountEnv(), claudeAccess(), cliReply(), createArenaAdapters(), catalog(), turn(), exec, executable() (+2 more)

### Community 119 - "arena-motion.js"
Cohesion: 0.24
Nodes (6): heightAt(), initialLayout(), layout(), layoutSteps(), route(), safePlacement()

### Community 120 - "attach"
Cohesion: 0.30
Nodes (10): ready(), Global evidence views and News 3D batch assets, attach(), advance(), fallback(), force(), reset(), send() (+2 more)

### Community 121 - "APIContractTests"
Cohesion: 0.26
Nodes (3): rank_roots(), APIContractTests, walk()

### Community 122 - "document_records.py"
Cohesion: 0.32
Nodes (8): node_id(), read_records(), slug(), string(), validate(), check_files(), check_hierarchy(), main()

### Community 123 - "Async language lifecycle"
Cohesion: 0.24
Nodes (3): Async language lifecycle, AtlasI18n, lesson-20261106-language-runtime.md

### Community 125 - "galaxy"
Cohesion: 0.29
Nodes (8): evidence(), galaxy(), draw(), fit(), hideTip(), invalidate(), reset(), zoom()

### Community 127 - "Main docs Pages publication"
Cohesion: 0.22
Nodes (3): docs/.nojekyll, docs/.nojekyll, docs/.nojekyll

### Community 128 - "view.js"
Cohesion: 0.51
Nodes (10): activeEdges(), button(), draw(), el(), evidence(), render(), scope(), search() (+2 more)

### Community 129 - "project_selection_dom.cjs"
Cohesion: 0.18
Nodes (4): assert, fs, {JSDOM}, test

### Community 130 - "Project workbench and project dropdown"
Cohesion: 0.22
Nodes (10): Project multilevel exploration and Agent scope, Project shared worker pool, Document multilevel exploration and Agent context, Project-only L1 classification, Project L2 pinned news references, Project workbench and project dropdown, Document knowledge trees and per-file progress, Project host folder selection dialog (+2 more)

### Community 131 - "create"
Cohesion: 0.29
Nodes (6): create(), clear(), interval(), run(), schedule(), Live Wiki catalog refresh after CLI merge

### Community 132 - "initHeaderResize"
Cohesion: 0.31
Nodes (8): frameBrand(), initHeaderResize(), finish(), fitRows(), refresh(), render(), save(), initResize()

### Community 133 - "attach"
Cohesion: 0.40
Nodes (9): attach(), dispose(), fill(), finish(), prepare(), release(), restore(), createBatch() (+1 more)

### Community 134 - "credentials.py"
Cohesion: 0.31
Nodes (6): forget_key(), key_path(), load_key(), save_key(), validate_key(), CredentialsTests

### Community 136 - "arena_ui.cjs"
Cohesion: 0.20
Nodes (5): assert, fs, {JSDOM}, {randomUUID}, test

### Community 137 - "projects_dom.cjs"
Cohesion: 0.20
Nodes (6): assert, calls, dom, fs, {JSDOM}, pending

### Community 138 - "research_workbench_dom.cjs"
Cohesion: 0.22
Nodes (6): assert, fs, {JSDOM}, {test}, tick(), until()

### Community 139 - "courtProps"
Cohesion: 0.28
Nodes (7): courtProps(), draw(), locate(), pin(), plaque(), paint(), strike()

### Community 140 - "arena-shell.js"
Cohesion: 0.31
Nodes (4): activate(), fit(), leave(), markMode()

### Community 141 - "i18n.js"
Cohesion: 0.36
Nodes (6): refresh(), setLanguage(), start(), t(), termLabel(), translateNode()

### Community 142 - "Temporal research implementation roadmap and evidence gates"
Cohesion: 0.25
Nodes (4): Proposed bitemporal evidence and immutable forecast contract, November 4 read-only Temporal Wiki readiness audit, Temporal research implementation roadmap and evidence gates, Temporal Wiki research design

### Community 143 - "browser_live_interactions.py"
Cohesion: 0.56
Nodes (7): call(), check(), choose(), click(), js(), measure(), wait()

### Community 144 - "document_scope_dom.cjs"
Cohesion: 0.28
Nodes (8): assert, fixture(), fs, {JSDOM}, read(), {test}, tick(), until()

### Community 146 - "test_timeline.cjs"
Cohesion: 0.22
Nodes (7): assert, byId, defs, filtered, result, view, zones

### Community 147 - "RevisionRecoveryTests"
Cohesion: 0.22
Nodes (4): RevisionRecoveryTests, observed(), runner(), concurrent()

### Community 148 - "focusRoot"
Cohesion: 0.50
Nodes (8): edgeLight(), edgeStyle(), focusRoot(), glowState(), graphHasHighlight(), graphTrace(), linkColor(), nodeColor()

### Community 149 - "build"
Cohesion: 0.32
Nodes (5): build(), draw(), mount(), change(), 3D wooden printing press 木製印刷機

### Community 150 - "StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout"
Cohesion: 0.25
Nodes (7): Rule-based Channel editor, article detail and JSON Schema inspector, Movable resizable source tools and time/price curve editor, News search form: ticker, UTC dates, Google/Yahoo/Massive and private key preferences, Relation controls separate exploration thresholds from rule recomputation, Snapshot/export controls and separate node/calculation/render/status counters, Timeline and 3D recovery interface retain news and relation access, StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout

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
Cohesion: 0.75
Nodes (8): main(), call(), check(), click(), drag_element(), js(), measure_feedback(), slow_action()

### Community 160 - "background-tasks.js"
Cohesion: 0.48
Nodes (5): draw(), line(), poll(), remove(), set()

### Community 161 - "document-shell.js"
Cohesion: 0.67
Nodes (6): hide(), mark(), mount(), selector(), show(), sync()

### Community 162 - "create"
Cohesion: 0.38
Nodes (5): create(), idle(), remember(), run(), tooltip()

### Community 164 - "browser_live_research_availability.py"
Cohesion: 0.71
Nodes (5): call(), choose_stock(), click(), js(), wait()

### Community 165 - "main"
Cohesion: 0.62
Nodes (7): main(), choose(), click(), input_event(), js(), measure(), wait()

### Community 166 - "main"
Cohesion: 0.57
Nodes (7): main(), call(), check(), click(), frame(), js(), settle()

### Community 167 - "browser_wiki_live_feedback.py"
Cohesion: 0.62
Nodes (5): call(), click(), js(), measure(), wait()

### Community 169 - "test_render_budget.cjs"
Cohesion: 0.29
Nodes (6): articles, assert, ids, payload, relations, slice

### Community 170 - "test_search_draft.cjs"
Cohesion: 0.29
Nodes (5): assert, draft, memory, {$,range}, reloaded

### Community 172 - "wiki_polling_dom.cjs"
Cohesion: 0.33
Nodes (6): advance(), assert, flush(), fs, {JSDOM}, {test}

### Community 173 - "saveSnapshot"
Cohesion: 0.40
Nodes (6): handleEvent(), paintProgress(), saveSnapshot(), syncSnapshotButton(), syncSourceColors(), updateDB()

### Community 174 - "workbench-help.js"
Cohesion: 0.53
Nodes (3): hide(), schedule(), show()

### Community 175 - "arena_graph_restore.cjs"
Cohesion: 0.33
Nodes (3): assert, {chromium}, {spawn}

### Community 177 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), drag(), js()

### Community 178 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), js(), wait_for()

### Community 182 - "Dwell-activated binary split docking"
Cohesion: 0.50
Nodes (3): attach(), constrain(), end()

### Community 184 - "interface"
Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 187 - "2026-12-11 — Wiki 與四個主頁的非同步語系"
Cohesion: 0.40
Nodes (4): 2026-12-11 — Wiki 與四個主頁的非同步語系, BDD 與驗證, 現行契約與修正, 症狀與原因

### Community 188 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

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

### Community 194 - "News API and workbench reference"
Cohesion: 0.50
Nodes (4): Self-hosted Swagger API documentation, News API and workbench reference, Source-provided tags separate from Channels and Wiki categories, Wiki frozen graph versions and root coverage

### Community 195 - "Saved Chat and stopped annual research 20261120"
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
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1432 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **53 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.