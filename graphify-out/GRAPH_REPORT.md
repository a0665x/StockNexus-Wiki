# Graph Report - stocknexus-wiki  (2026-12-17)

## Corpus Check
- Large corpus: 508 files · ~257,290 words. Semantic extraction will be expensive (many Claude tokens). Consider running on a subfolder.

## Summary
- 4882 nodes · 14054 edges · 223 communities (173 shown, 50 thin omitted)
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 1445 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d0dae13f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pathlib
- wiki-view.js
- Projects
- ref_node_fs
- row
- service.mjs
- server.py
- proposal
- spec/PROJECT_MAP.md
- projects.js
- docking.js
- test_research_workspaces.py
- Store
- deduplicate
- os
- project_graph.py
- encode
- merge_data.py
- WikiService
- Regression tests and acceptance records
- GraphRepository
- browser_projects.py
- ref_node_assert
- test_relation_settings.cjs
- capture
- app.js
- article
- Research
- arena_user_journeys.cjs
- run
- arena_browser.cjs
- digest
- ref_playwright
- launch.py
- now
- json
- sqlite3
- arena.mjs
- server.mjs
- README.zh-TW.md
- docker_launch.py
- classifier.py
- atlas
- document-preview.js
- README.md
- model.py
- guide/README.md
- docs/guide/README.en.md
- re
- test_progressive_relations.cjs
- spec/references/operation-guide.md
- Current state chronology
- parallel.py
- Browser
- Cross-machine database union and conflict preservation
- Runtime startup, deployment and storage operations
- build_arena_cosmos.py
- Evidence-sealed Information Debate Arena
- graph_cache.py
- explorer-ui.js
- documents.py
- storage_paths.py
- ProjectWorkflow
- test_stream.cjs
- arena.test.mjs
- instrument
- DocumentJobs
- Application architecture and module ownership
- browser_wiki_timeline.py
- renderNetwork
- mount
- mount
- document_pdf.py
- .do_POST
- arena.js
- Arena court, speech and evidence BDD
- research-view.js
- verify.mjs
- normalize_request
- showArticle
- adaptive_poll.cjs
- HTTPTests
- test_glow_sync.cjs
- price_lens.py
- timeline.js
- ClassificationBatchTests
- arena_ui.cjs
- mount
- arena_performance.test.cjs
- mount
- graph-view.js
- test_presentation.cjs
- manage
- Async language lifecycle
- test_graph_view.cjs
- test_time_focus.cjs
- test_time_lens.cjs
- arena-scene.js
- interaction.js
- price-chart.test.cjs
- test_arena_models.py
- test_exploration.cjs
- test_graph_performance.cjs
- test_interaction.cjs
- rebuild
- renderTimeline
- test_source_panel.cjs
- arena-panels.js
- test_dates.cjs
- initWindow
- time-lens.js
- save
- browser_project_live.cjs
- Element
- guide.js
- project_uploads_dom.cjs
- .test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote
- test_sticky.cjs
- arena-motion.js
- Source grouping preserves node identities
- First Docker installation
- document_records.py
- ContextTests
- test_graph_failure.cjs
- ProjectWorkQueue
- view
- Main docs Pages publication
- view.js
- Contextual Chat session and UI command architecture
- APIContractTests
- create
- initHeaderResize
- create
- skills/stocknexus-document-import/SKILL.md
- main
- research_workbench_dom.cjs
- focusRoot
- arena-models.js
- courtProps
- arena-shell.js
- i18n.js
- browser_price_dock.py
- browser_live_interactions.py
- document_scope_dom.cjs
- OperationGuideTests
- test_timeline.cjs
- arena-graph-layout.js
- arena-characters.js
- init
- create
- Historical L2 implementation proposal
- load
- main
- Element
- background-tasks.js
- document-shell.js
- create
- News 3D recovery without timeline fallback
- main
- browser_live_research_availability.py
- main
- browser_wiki_live_feedback.py
- l1_range_bdd.cjs
- test_render_budget.cjs
- test_search_draft.cjs
- ViewSyncTests
- arena-updates.js
- workbench-help.js
- Latest deployment verification 20261210
- main
- main
- Vector
- Element
- WikiHTTPTests
- WikiResponsivenessTests
- create_server
- interface
- benchmark_wiki_reads.py
- main
- main
- main
- main
- main
- Color
- renderMarkdown
- News API and workbench reference
- Saved Chat and stopped annual research 20261120
- run_l1_bdd.sh
- test_glow.cjs
- workspace.js
- topic_clues
- Authorized smoke reset 20261109
- .test_every_script_referenced_by_homepage_is_served
- News Graph rule-based relevance
- field
- Architecture illustration provenance
- Document scope and unknown dates 20261204
- Fourteen stock annual batch 20261114
- L2 argument reading and Chat 20261110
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
- `症狀與原因` --references--> `localize()`  [INFERRED]
  spec/references/workbench-language-state-20261211.md → dist/projects.js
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

## Communities (223 total, 50 thin omitted)

### Community 0 - "pathlib"
Cohesion: 0.05
Nodes (8): folder_name(), migrate_legacy(), migrate_view_revision(), L2 research recovery, bilingual Chat, citations and stored context, Startup, storage, launchers and online merge, Wiki cache, parallel tree checkpoints, taxonomy and publication recovery, Handler, ResearchTraceTests

### Community 1 - "wiki-view.js"
Cohesion: 0.06
Nodes (104): act(), activity(), alignedInstrument(), api(), applyState(), browse(), buttonAction(), categoryDetail() (+96 more)

### Community 2 - "Projects"
Cohesion: 0.07
Nodes (18): news_snapshot(), copy_content(), differences(), relative(), scan(), Projects, SemanticProjects, wiki_run() (+10 more)

### Community 3 - "ref_node_fs"
Cohesion: 0.02
Nodes (58): assert, fs, {JSDOM}, assert, {chromium}, fs, assert, fs (+50 more)

### Community 4 - "row"
Cohesion: 0.07
Nodes (19): graph_options(), main(), js(), wait(), row(), result(), FairnessTests, runner() (+11 more)

### Community 5 - "service.mjs"
Cohesion: 0.05
Nodes (49): delta(), streamArena(), send(), createDocumentSegmenter(), schema, createHistory(), fail(), modelCatalog() (+41 more)

### Community 6 - "server.py"
Cohesion: 0.05
Nodes (30): handle(), handle(), local_peer(), loopback_origins(), UnixConnection, handle(), service(), bridge() (+22 more)

### Community 7 - "proposal"
Cohesion: 0.05
Nodes (39): WikiBridgeError, settings(), runner(), runner(), main(), do_GET(), do_POST(), runner() (+31 more)

### Community 8 - "spec/PROJECT_MAP.md"
Cohesion: 0.03
Nodes (54): ../docs/API.md, ../graphify-out/spec-graph.html, ../README.md, .atlas-storage.json, ai-dev-experience-preferences.md, API.md, ARCHITECTURE.md, arena.css (+46 more)

### Community 9 - "projects.js"
Cohesion: 0.07
Nodes (71): action(), api(), attach(), refresh(), baseEdgeColor(), bindPicker(), browseFolder(), changeViewPreferences() (+63 more)

### Community 10 - "docking.js"
Cohesion: 0.05
Nodes (58): branch(), changed(), clear(), finish(), floatFromSlot(), hit(), init(), restore() (+50 more)

### Community 11 - "test_research_workspaces.py"
Cohesion: 0.06
Nodes (28): handle(), snapshot(), adjacency_index(), trace(), select(), snapshot(), workload(), cached_market() (+20 more)

### Community 12 - "Store"
Cohesion: 0.07
Nodes (15): Batch, search_source(), contiguous(), dates(), Store, search(), OfflineSearchTests, RegionTests (+7 more)

### Community 13 - "deduplicate"
Cohesion: 0.07
Nodes (21): relations_for(), build_relations(), _build_relations(), evaluate(), take(), _cached_relations(), deduplicate(), stream() (+13 more)

### Community 14 - "os"
Cohesion: 0.09
Nodes (13): main(), publish_file(), ensure_interpreter(), ancestor(), choose_path(), disk_candidates(), walk(), call() (+5 more)

### Community 15 - "project_graph.py"
Cohesion: 0.07
Nodes (22): Spec Graph HTML evidence-reading template, changed_sources(), display_hashes(), main(), maintain(), scan(), status(), atomic_write() (+14 more)

### Community 16 - "encode"
Cohesion: 0.09
Nodes (12): prune(), history_store(), pin_news(), record_membership(), encode(), RevisionConflict, WikiStore, content() (+4 more)

### Community 17 - "merge_data.py"
Cohesion: 0.11
Nodes (39): Graph, view_revision_triggers(), archive(), auto_row(), aux(), busy(), check_dependencies(), destination_entries() (+31 more)

### Community 18 - "WikiService"
Cohesion: 0.07
Nodes (13): WikiService, signature(), GraphViews, main(), do_GET(), evidence(), publish(), runner() (+5 more)

### Community 19 - "Regression tests and acceptance records"
Cohesion: 0.08
Nodes (25): Bilingual README architecture figures, User-confirmed development preferences, HTTP API ownership and operation contracts, Progressive Project publication API, Dated implementation and verification history, Versioned document collections and PDF preparation, Historical NVDA annual research controller handoff, Historical Project research pool and isolation contract (+17 more)

### Community 20 - "GraphRepository"
Cohesion: 0.08
Nodes (25): GraphRepository, mark_stock(), query_key(), main(), do_POST(), main(), js(), wait() (+17 more)

### Community 21 - "browser_projects.py"
Cohesion: 0.08
Nodes (24): main(), do_GET(), PDF import, pinned revisions and mixed document scope, Project selection, uploads, file status, shared workers and graph exploration, main(), do_POST(), main(), do_GET() (+16 more)

### Community 22 - "ref_node_assert"
Cohesion: 0.08
Nodes (35): assert, assert, assert, assert, assert, assert, {chromium}, fs (+27 more)

### Community 23 - "test_relation_settings.cjs"
Cohesion: 0.06
Nodes (42): blend(), init(), changed(), fingerprint(), load(), paint(), schedule(), parts() (+34 more)

### Community 24 - "capture"
Cohesion: 0.07
Nodes (21): keywords(), same_proposition(), timestamp(), validate_lineage(), vix_sources(), capture(), validate_proposal(), candidates() (+13 more)

### Community 25 - "app.js"
Cohesion: 0.05
Nodes (45): activeTrace, articles, autoQuerySymbol, basePayload, candidateTrace, categoryTrace, channelCatalog, channelDefinitions (+37 more)

### Community 26 - "article"
Cohesion: 0.08
Nodes (17): graph_payload(), article(), acquire(), Budget, in_range(), massive_window(), next_massive_url(), rss_window() (+9 more)

### Community 27 - "Research"
Cohesion: 0.13
Nodes (8): canonical_ast(), instant(), parse_lens(), Research, research_facets(), ResearchTests, runner(), runner()

### Community 28 - "arena_user_journeys.cjs"
Cohesion: 0.06
Nodes (31): assert, {chromium}, court(), {createHash}, fs, helpers, journeys, navigation() (+23 more)

### Community 29 - "run"
Cohesion: 0.11
Nodes (4): HostFolders, run(), MergeDataTests, PortableProjects

### Community 30 - "arena_browser.cjs"
Cohesion: 0.05
Nodes (31): Arena acceptance from a clean Git checkout, Task resumption after dragging, camera orientation, occlusion, board, books and six character previews, Arena assets, HTTP delivery, shared geometry and seats, assert, avatars, {createHash}, cwd, {execFileSync} (+23 more)

### Community 31 - "digest"
Cohesion: 0.10
Nodes (21): build(), evidence(), extract(), ProjectCompiler, store_for(), atomic(), ProjectResearch, read() (+13 more)

### Community 32 - "ref_playwright"
Cohesion: 0.05
Nodes (30): assert, {chromium}, path, assert, {chromium}, {spawn}, assert, {chromium} (+22 more)

### Community 33 - "launch.py"
Cohesion: 0.10
Nodes (20): configure_tailscale(), enable_tailscale(), marker_path(), stop_owned_tailscale(), available(), candidates(), choose(), choose_port() (+12 more)

### Community 34 - "now"
Cohesion: 0.11
Nodes (22): edit(), seed(), candidates(), complete(), enqueue(), material(), additional_sources(), allowed() (+14 more)

### Community 35 - "json"
Cohesion: 0.09
Nodes (19): fingerprint(), key(), compact_jobs(), disk_stamp(), graph_delta(), graph_epoch(), manifest(), view_state() (+11 more)

### Community 36 - "sqlite3"
Cohesion: 0.08
Nodes (15): _copy_rows(), migrate_graph(), assign(), ticker_name(), quality_terms(), main(), main(), audit() (+7 more)

### Community 37 - "arena.mjs"
Cohesion: 0.15
Nodes (35): bad(), ballot(), benches, createArena(), accessed(), cancel(), close(), event() (+27 more)

### Community 38 - "server.mjs"
Cohesion: 0.07
Nodes (27): server, tools, dependencies, @modelcontextprotocol/sdk@^1.27.1, @openai/codex@0.166.0, @openai/codex-sdk@0.166.0, engines, node (+19 more)

### Community 39 - "README.zh-TW.md"
Cohesion: 0.09
Nodes (10): Host folder picker setup, dist/webui_1.png, dist/webui_2.png, docs/API.md, docs/media/stocknexus-architecture-zh-TW.png, skills/stocknexus-document-import/, spec/DATA_MERGE.md, spec/DOCUMENT_IMPORT.md (+2 more)

### Community 40 - "docker_launch.py"
Cohesion: 0.10
Nodes (12): check_host_ready(), containers(), host_checks(), json_run(), main(), merge_help(), preflight(), run() (+4 more)

### Community 41 - "classifier.py"
Cohesion: 0.10
Nodes (16): assignments(), enqueue(), enrich(), groups(), InvalidBatch, OversizeOpinion, process(), save() (+8 more)

### Community 42 - "atlas"
Cohesion: 0.06
Nodes (34): build, cap_drop, environment, image, logging, ports, read_only, restart (+26 more)

### Community 43 - "document-preview.js"
Cohesion: 0.15
Nodes (32): activeDocument(), addExtracted(), changed(), extract(), follow(), jobRequest(), loadModels(), members() (+24 more)

### Community 44 - "README.md"
Cohesion: 0.10
Nodes (11): dist/webui_1.png, dist/webui_2.png, docs/API.md, docs/media/stocknexus-architecture-en.png, One-time upload from another device, LLM Wiki and 3D news screenshot strip, skills/stocknexus-document-import/, spec/DATA_MERGE.md (+3 more)

### Community 45 - "model.py"
Cohesion: 0.12
Nodes (13): annotate(), _classification(), classify(), _classify(), definitions(), version(), clean(), enrich() (+5 more)

### Community 46 - "guide/README.md"
Cohesion: 0.07
Nodes (8): /guide/, dataflow-en.html, dataflow.html, docs/, docs/guide/media/, index.html, media/dataflow.svg, source/dataflow.json

### Community 47 - "docs/guide/README.en.md"
Cohesion: 0.07
Nodes (12): /guide/, /guide/en.html, dataflow-en.html, dataflow.html, docs/, en/, en.html, media/dataflow-en.svg (+4 more)

### Community 48 - "re"
Cohesion: 0.12
Nodes (19): dispatch(), validate_custom(), explore(), filter_graph(), graph_input(), rank_roots(), settings(), timeline() (+11 more)

### Community 49 - "test_progressive_relations.cjs"
Cohesion: 0.06
Nodes (26): assert, test, assert, context, edges, fs, nodes, test (+18 more)

### Community 50 - "spec/references/operation-guide.md"
Cohesion: 0.09
Nodes (20): docs/guide/, /api/, .archify/dataflow-operation-guide-20261209-142310/, /guide/, BDD bilingual position preservation, BDD dataflow node navigation, BDD dialog keyboard restoration, BDD offline use (+12 more)

### Community 51 - "Current state chronology"
Cohesion: 0.06
Nodes (20): Arena placards and graph freshness 20261210, Bilingual operation guide 20261209, Codex bridge and real PDF research 20261206, Cross computer delivery 20261206, Cross machine merge and Wiki reading 20261118, Current state chronology, L2 locale completion 20261110, Native Project shared workbench 20261204 (+12 more)

### Community 52 - "parallel.py"
Cohesion: 0.15
Nodes (19): groups(), bounded_groups(), groups(), process(), lane(), running(), state(), admitted() (+11 more)

### Community 53 - "Browser"
Cohesion: 0.15
Nodes (14): main(), main(), Browser, generate(), main(), main(), main(), main() (+6 more)

### Community 54 - "Cross-machine database union and conflict preservation"
Cohesion: 0.08
Nodes (26): Project multilevel exploration and Agent scope, Project shared worker pool, Document multilevel exploration and Agent context, Project-only L1 classification, Project L2 pinned news references, Project workbench and project dropdown, Document knowledge trees and per-file progress, Project host folder selection dialog (+18 more)

### Community 55 - "Runtime startup, deployment and storage operations"
Cohesion: 0.08
Nodes (28): Docker PDF extraction, spec/RUNTIME.md, spec/RUNTIME.md, ../data/README.md, references/bugfix-20261029-frontend-asset-startup.md, Chat bridge startup, Single SQLite Compose service, Docker startup checks (+20 more)

### Community 56 - "build_arena_cosmos.py"
Cohesion: 0.19
Nodes (19): apply_map(), maps(), uv_project(), box(), curve(), cylinder(), ellipsoid(), finish() (+11 more)

### Community 57 - "Evidence-sealed Information Debate Arena"
Cohesion: 0.12
Nodes (16): Graphify-first access and legacy CodeGraph guide, Graph and Arena ownership lookup, Evidence-sealed Information Debate Arena, Glass galaxy and direct character manipulation, Sealed hearing packet and current stock library, Arena volumetric evidence books 書堆圖譜, Weighted claim rulings and hearing verdict, Graph failure diagnosis and BDD (+8 more)

### Community 58 - "graph_cache.py"
Cohesion: 0.12
Nodes (13): build_cached(), _connect(), _encode(), _identity(), lookup_cached(), _read(), _write(), merge() (+5 more)

### Community 59 - "explorer-ui.js"
Cohesion: 0.10
Nodes (22): arrowStep(), bindWindowDrag(), end(), travel(), fitPoint(), icon(), initFloatingPanel(), constrain() (+14 more)

### Community 60 - "documents.py"
Cohesion: 0.13
Nodes (15): active_nodes(), archive(), bind_source(), encode(), folder(), has_bindings(), import_stream(), query() (+7 more)

### Community 61 - "storage_paths.py"
Cohesion: 0.10
Nodes (9): import_records(), main(), copy_verified(), copy_file(), load(), mountpoint(), relocate(), save() (+1 more)

### Community 62 - "ProjectWorkflow"
Cohesion: 0.11
Nodes (3): ProjectWorkflow, semantic(), delayed()

### Community 63 - "test_stream.cjs"
Cohesion: 0.07
Nodes (13): Background search identity follows the submitted ticker, article, assert, context, data, document, Element, elements (+5 more)

### Community 64 - "arena.test.mjs"
Cohesion: 0.12
Nodes (18): accountEnv(), claudeAccess(), cliReply(), createArenaAdapters(), catalog(), turn(), exec, executable() (+10 more)

### Community 65 - "instrument"
Cohesion: 0.15
Nodes (19): evidence_packet(), archived_sources(), include_news(), include_wiki(), source(), library(), news_book(), wiki_book() (+11 more)

### Community 66 - "DocumentJobs"
Cohesion: 0.21
Nodes (6): DocumentJobs, manifests(), DocumentJobTests, bridge(), interrupted(), cancel_during_call()

### Community 67 - "Application architecture and module ownership"
Cohesion: 0.10
Nodes (13): Application architecture and module ownership, Graph and research calculation definitions, Wiki forest coverage uses complete target revisions, Article identity and distinct persistence lifecycles, Historical price and time node-size lens, Shared time and price-chart viewport, Cross-feature behavior invariants, View-first relation preview and deferred completion (+5 more)

### Community 68 - "browser_wiki_timeline.py"
Cohesion: 0.21
Nodes (21): frame_click(), centered_glyph(), docked_launchers(), drag(), mouse(), news_windows(), point(), rect() (+13 more)

### Community 69 - "renderNetwork"
Cohesion: 0.16
Nodes (25): applyMode(), disposeGraph(), edgeKey(), fitNews(), highlightTarget(), initializeGraph(), isSeparate(), newsVisible() (+17 more)

### Community 70 - "mount"
Cohesion: 0.15
Nodes (21): mount(), action(), board(), changed(), home(), key(), mount(), aim() (+13 more)

### Community 71 - "mount"
Cohesion: 0.19
Nodes (24): mount(), attention(), contentVisibility(), fallback(), finish(), frame(), lift(), next() (+16 more)

### Community 72 - "document_pdf.py"
Cohesion: 0.15
Nodes (9): bookmarks(), extract_pdf(), identity(), merge_passages(), normalized(), semantic_groups(), visual_headings(), xml_output() (+1 more)

### Community 73 - ".do_POST"
Cohesion: 0.14
Nodes (10): capabilities(), forget_key(), key_path(), load_key(), save_key(), validate_key(), Handler, work() (+2 more)

### Community 74 - "arena.js"
Cohesion: 0.21
Nodes (21): adapterMenu(), admit(), card(), citations(), drag(), drawConnections(), drawPalette(), drawSeats() (+13 more)

### Community 75 - "Arena court, speech and evidence BDD"
Cohesion: 0.16
Nodes (19): Arena keyboard and pointer dividers, Arena gavel button and readiness, Arena hearing workbench, closeCloud(), expand(), makeCloud(), leave(), render() (+11 more)

### Community 76 - "research-view.js"
Cohesion: 0.25
Nodes (22): api(), availability(), availabilityMessage(), availabilityOnce(), busyReason(), clearTip(), explain(), finishProgress() (+14 more)

### Community 77 - "verify.mjs"
Cohesion: 0.15
Nodes (13): atlasFrame(), directionIndex(), positiveInteger(), sampleFrame(), stepHeading(), wrap(), clipToCss(), latestRequestGate() (+5 more)

### Community 78 - "normalize_request"
Cohesion: 0.13
Nodes (6): normalize_request(), retain_known_edges(), search_events(), ProgressiveSearchTests, InputTests, SourceWorkflowTests

### Community 79 - "showArticle"
Cohesion: 0.17
Nodes (21): acceptSearchGraph(), act(), date(), el(), evidenceText(), focusTraceCache, handleEvent(), loadSnapshots() (+13 more)

### Community 80 - "adaptive_poll.cjs"
Cohesion: 0.10
Nodes (18): Adaptive polling, idle readiness and stale replies, assert, fixture(), advance(), flush(), fs, {JSDOM}, {test} (+10 more)

### Community 81 - "HTTPTests"
Cohesion: 0.18
Nodes (7): generate(), generate(), served_document(), image(), script(), stylesheet(), HTTPTests

### Community 82 - "test_glow_sync.cjs"
Cohesion: 0.13
Nodes (13): appearance(), attach(), draw(), renderWithGlow(), level(), settings(), assert, camera (+5 more)

### Community 83 - "price_lens.py"
Cohesion: 0.16
Nodes (7): instant(), load(), measurements(), fetch(), SafeRedirect, SourceError, PriceLensTests

### Community 84 - "timeline.js"
Cohesion: 0.20
Nodes (17): day(), density(), filter(), layout(), profileGain(), range(), relationPriority(), render() (+9 more)

### Community 85 - "ClassificationBatchTests"
Cohesion: 0.21
Nodes (8): classification_batch(), pack(), ClassificationBatchTests, runner(), runner(), runner(), succeed(), runner()

### Community 86 - "arena_ui.cjs"
Cohesion: 0.11
Nodes (12): assert, court(), fs, {JSDOM}, {randomUUID}, test, tick(), assert (+4 more)

### Community 87 - "mount"
Cohesion: 0.22
Nodes (13): graph(), add(), addSource(), layout(), mount(), drawChat(), drawGalaxy(), flash() (+5 more)

### Community 88 - "arena_performance.test.cjs"
Cohesion: 0.11
Nodes (10): clock(), quality(), {chromium}, forms, fs, out, path, root (+2 more)

### Community 89 - "mount"
Cohesion: 0.30
Nodes (17): mount(), api, connect(), message(), payload(), refreshHistory(), refreshLanguage(), refreshModels() (+9 more)

### Community 90 - "graph-view.js"
Cohesion: 0.19
Nodes (12): createTraceCache(), filterEdges(), groups(), mergeTags(), renderLimit(), renderSlice(), select(), settings() (+4 more)

### Community 91 - "test_presentation.cjs"
Cohesion: 0.11
Nodes (15): assert, camera, controls, ctl, data, g, graph, handlers (+7 more)

### Community 92 - "manage"
Cohesion: 0.21
Nodes (4): manage(), prerequisites(), Page, ChatLauncherTests

### Community 93 - "Async language lifecycle"
Cohesion: 0.15
Nodes (7): 2026-12-11 — Wiki 與四個主頁的非同步語系, Async language lifecycle, AtlasI18n, BDD 與驗證, lesson-20261106-language-runtime.md, 現行契約與修正, 症狀與原因

### Community 94 - "test_graph_view.cjs"
Cohesion: 0.12
Nodes (15): annual, article(), assert, before, both, dated(), hidden, payload (+7 more)

### Community 95 - "test_time_focus.cjs"
Cohesion: 0.12
Nodes (14): assert, bounds, container, defs, doc, filtered, focus, forest (+6 more)

### Community 96 - "test_time_lens.cjs"
Cohesion: 0.12
Nodes (14): assert, attached, camera, config, control, custom, dates, els (+6 more)

### Community 97 - "arena-scene.js"
Cohesion: 0.19
Nodes (11): evidence(), finishMaterials(), galaxy(), draw(), fit(), hideTip(), invalidate(), reset() (+3 more)

### Community 98 - "interaction.js"
Cohesion: 0.22
Nodes (13): adaptiveRadius(), attach(), down(), end(), location(), move(), pick(), project() (+5 more)

### Community 99 - "price-chart.test.cjs"
Cohesion: 0.16
Nodes (13): colors(), init(), align(), paint(), model(), zoom(), assert, bars (+5 more)

### Community 100 - "test_arena_models.py"
Cohesion: 0.20
Nodes (4): CosmosAcceptance, ArenaModelAcceptance, glb(), values()

### Community 101 - "test_exploration.cjs"
Cohesion: 0.12
Nodes (14): articles, assert, before, edges, forest, form, layout, memory (+6 more)

### Community 102 - "test_graph_performance.cjs"
Cohesion: 0.12
Nodes (15): assert, before, cache, capped, context, dense, edges, first (+7 more)

### Community 103 - "test_interaction.cjs"
Cohesion: 0.12
Nodes (13): assert, changes, controls, ctl, element, focus, graph, handlers (+5 more)

### Community 104 - "rebuild"
Cohesion: 0.20
Nodes (15): acquireRoot(), clearGraphSelection(), previewTraceCache, rebuild(), refreshCategory(), refreshFocus(), renderRootResults(), rootFeedback() (+7 more)

### Community 105 - "renderTimeline"
Cohesion: 0.24
Nodes (15): attachGraphBehaviors(), clearFocus(), displaySizeBounds(), layoutTimeBar(), positionPreview(), previewBucket(), renderTimeline(), setHovered() (+7 more)

### Community 106 - "test_source_panel.cjs"
Cohesion: 0.16
Nodes (9): build(), assert, before, separate(), {ui,$,drag}, assert, expanded, f (+1 more)

### Community 107 - "arena-panels.js"
Cohesion: 0.25
Nodes (10): announce(), apply(), bounds(), finish(), fit(), move(), onFinish(), onMove() (+2 more)

### Community 108 - "test_dates.cjs"
Cohesion: 0.23
Nodes (10): init(), bounds(), paint(), refresh(), setMode(), quickRange(), assert, elements (+2 more)

### Community 109 - "initWindow"
Cohesion: 0.22
Nodes (13): activate(), fold(), labels(), minimize(), renderMode(), initWindow(), display(), finish() (+5 more)

### Community 110 - "time-lens.js"
Cohesion: 0.25
Nodes (12): attach(), refresh(), render(), curve(), depthScale(), init(), begin(), change() (+4 more)

### Community 111 - "save"
Cohesion: 0.30
Nodes (5): handle(), path(), read(), save(), WorkspaceTests

### Community 112 - "browser_project_live.cjs"
Cohesion: 0.18
Nodes (11): assert, {chromium}, fs, openWiki(), path, reportPath, save(), snapshot() (+3 more)

### Community 114 - "guide.js"
Cohesion: 0.26
Nodes (11): English document and news dataflow navigation, English full-page and magnified-control tour, captures, flow(), languageLinks(), rectangle(), render(), route() (+3 more)

### Community 115 - "project_uploads_dom.cjs"
Cohesion: 0.17
Nodes (8): assert, file(), fixture(), fs, {JSDOM}, {test}, tick(), until()

### Community 116 - ".test_new_interview_revises_prior_opinion_with_zero_news_and_pinned_quote"
Cohesion: 0.32
Nodes (3): DocumentScenarios, revise(), thesis()

### Community 117 - "test_sticky.cjs"
Cohesion: 0.17
Nodes (10): assert, controls, ctl, emitted, focus, graph, handlers, idle (+2 more)

### Community 118 - "arena-motion.js"
Cohesion: 0.24
Nodes (6): heightAt(), initialLayout(), layout(), layoutSteps(), route(), safePlacement()

### Community 119 - "Source grouping preserves node identities"
Cohesion: 0.20
Nodes (3): Graph text search, Top N roots, source grouping and independent GPU display budget, Source grouping preserves node identities, News 3D rendering and interaction BDD

### Community 120 - "First Docker installation"
Cohesion: 0.18
Nodes (7): First Docker installation, First stock search, LANG, LC_ALL, run.sh script, usage(), Local Python launcher

### Community 121 - "document_records.py"
Cohesion: 0.32
Nodes (8): node_id(), read_records(), slug(), string(), validate(), check_files(), check_hierarchy(), main()

### Community 123 - "test_graph_failure.cjs"
Cohesion: 0.18
Nodes (8): assert, context, elements, fs, get(), logs, stays3D(), vm

### Community 125 - "view"
Cohesion: 0.31
Nodes (11): able(), api(), checkAdapters(), closeBoard(), history(), paintBoard(), readiness(), selectStock() (+3 more)

### Community 126 - "Main docs Pages publication"
Cohesion: 0.22
Nodes (3): docs/.nojekyll, docs/.nojekyll, docs/.nojekyll

### Community 127 - "view.js"
Cohesion: 0.51
Nodes (10): activeEdges(), button(), draw(), el(), evidence(), render(), scope(), search() (+2 more)

### Community 128 - "Contextual Chat session and UI command architecture"
Cohesion: 0.20
Nodes (5): Read-only context resource routes, Cache-only research API skill, Contextual Chat session and UI command architecture, Owner-scoped persistent Chat conversation history, Research Chat evidence-chain BDD

### Community 130 - "create"
Cohesion: 0.29
Nodes (6): create(), clear(), interval(), run(), schedule(), Live Wiki catalog refresh after CLI merge

### Community 131 - "initHeaderResize"
Cohesion: 0.31
Nodes (8): frameBrand(), initHeaderResize(), finish(), fitRows(), refresh(), render(), save(), initResize()

### Community 132 - "create"
Cohesion: 0.33
Nodes (8): applyDelta(), create(), catalog(), graph(), snapshot(), remember(), share(), state()

### Community 134 - "main"
Cohesion: 0.24
Nodes (7): main(), choose_workers(), click(), do_GET(), evidence(), publish(), runner()

### Community 135 - "research_workbench_dom.cjs"
Cohesion: 0.22
Nodes (6): assert, fs, {JSDOM}, {test}, tick(), until()

### Community 136 - "focusRoot"
Cohesion: 0.42
Nodes (9): edgeLight(), edgeStyle(), focusRoot(), glowState(), graphHasHighlight(), graphTrace(), linkColor(), nodeColor() (+1 more)

### Community 137 - "arena-models.js"
Cohesion: 0.28
Nodes (5): Shared Arena plush-character motion preview, actor(), characters(), contactShadow(), load()

### Community 138 - "courtProps"
Cohesion: 0.28
Nodes (7): courtProps(), draw(), locate(), pin(), plaque(), paint(), strike()

### Community 139 - "arena-shell.js"
Cohesion: 0.31
Nodes (4): activate(), fit(), leave(), markMode()

### Community 140 - "i18n.js"
Cohesion: 0.36
Nodes (6): refresh(), setLanguage(), start(), t(), termLabel(), translateNode()

### Community 141 - "browser_price_dock.py"
Cohesion: 0.44
Nodes (7): Workbench controls, timeline, price chart and workspace restoration, call(), click(), drag_to(), js(), rect(), wait()

### Community 142 - "browser_live_interactions.py"
Cohesion: 0.56
Nodes (7): call(), check(), choose(), click(), js(), measure(), wait()

### Community 143 - "document_scope_dom.cjs"
Cohesion: 0.28
Nodes (8): assert, fixture(), fs, {JSDOM}, read(), {test}, tick(), until()

### Community 145 - "test_timeline.cjs"
Cohesion: 0.22
Nodes (7): assert, byId, defs, filtered, result, view, zones

### Community 146 - "arena-graph-layout.js"
Cohesion: 0.29
Nodes (5): Arena book viewer and camera reset, create(), acquire(), trim(), Arena stock library and frozen hearing indexes

### Community 147 - "arena-characters.js"
Cohesion: 0.43
Nodes (6): play(), render(), stop(), tick(), update(), wake()

### Community 148 - "init"
Cohesion: 0.46
Nodes (7): init(), finish(), limits(), persist(), refresh(), schedule(), set()

### Community 149 - "create"
Cohesion: 0.43
Nodes (6): create(), draw(), interval(), navigate(), update(), zoom()

### Community 150 - "Historical L2 implementation proposal"
Cohesion: 0.29
Nodes (5): Historical L2 implementation proposal, Proposed QueryRun and SavedLens distinction, Proposed multi-axis Taxonomy, Proposed snapshot-consistent EvidenceBundle, Proposed L2 acceptance scenarios A01–A24

### Community 151 - "load"
Cohesion: 0.39
Nodes (5): instant(), load(), known(), membership(), consolidate()

### Community 152 - "main"
Cohesion: 0.75
Nodes (8): main(), call(), check(), click(), drag_element(), js(), measure_feedback(), slow_action()

### Community 154 - "background-tasks.js"
Cohesion: 0.48
Nodes (5): draw(), line(), poll(), remove(), set()

### Community 155 - "document-shell.js"
Cohesion: 0.67
Nodes (6): hide(), mark(), mount(), selector(), show(), sync()

### Community 156 - "create"
Cohesion: 0.38
Nodes (5): create(), idle(), remember(), run(), tooltip()

### Community 157 - "News 3D recovery without timeline fallback"
Cohesion: 0.33
Nodes (4): references/bugfix-20261029-webgl-fallback.md, references/lesson-20261102-rendering-cache-settings.md, News 3D recovery without timeline fallback, WebGL diagnostics and retry

### Community 158 - "main"
Cohesion: 0.52
Nodes (7): main(), call(), check(), frame(), js(), mouse(), wait_for()

### Community 159 - "browser_live_research_availability.py"
Cohesion: 0.71
Nodes (5): call(), choose_stock(), click(), js(), wait()

### Community 160 - "main"
Cohesion: 0.57
Nodes (7): main(), call(), check(), click(), frame(), js(), settle()

### Community 161 - "browser_wiki_live_feedback.py"
Cohesion: 0.62
Nodes (5): call(), click(), js(), measure(), wait()

### Community 162 - "l1_range_bdd.cjs"
Cohesion: 0.33
Nodes (6): assert, fs, {JSDOM}, {test}, tick(), until()

### Community 163 - "test_render_budget.cjs"
Cohesion: 0.29
Nodes (6): articles, assert, ids, payload, relations, slice

### Community 164 - "test_search_draft.cjs"
Cohesion: 0.29
Nodes (5): assert, draft, memory, {$,range}, reloaded

### Community 166 - "arena-updates.js"
Cohesion: 0.47
Nodes (4): apply(), watch(), close(), fail()

### Community 167 - "workbench-help.js"
Cohesion: 0.53
Nodes (3): hide(), schedule(), show()

### Community 169 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), drag(), js()

### Community 170 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), js(), wait_for()

### Community 176 - "interface"
Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 178 - "benchmark_wiki_reads.py"
Cohesion: 0.60
Nodes (3): historical_module(), main(), measure()

### Community 179 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 180 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), click(), js(), ready()

### Community 181 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), click(), drag(), js()

### Community 182 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 183 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 186 - "News API and workbench reference"
Cohesion: 0.50
Nodes (4): Self-hosted Swagger API documentation, News API and workbench reference, Source-provided tags separate from Channels and Wiki categories, Wiki frozen graph versions and root coverage

### Community 187 - "Saved Chat and stopped annual research 20261120"
Cohesion: 0.50
Nodes (4): Checkpoint limitation 20261116, NVDA annual acquisition 20261120, Saved Chat and stopped annual research 20261120, Three NVDA tree workers 20261120

### Community 190 - "run_l1_bdd.sh"
Cohesion: 0.67
Nodes (3): PYTHONPATH, run_group(), run_l1_bdd.sh script

### Community 191 - "test_glow.cjs"
Cohesion: 0.50
Nodes (3): assert, first, settings

## Knowledge Gaps
- **137 isolated node(s):** `PYTHONPATH`, `LANG`, `LC_ALL`, `../graphify-out/spec-graph.html`, `arena.css` (+132 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1429 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **50 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.