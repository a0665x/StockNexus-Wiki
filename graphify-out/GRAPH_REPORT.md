# Graph Report - StockNexus-Wiki  (2026-12-20)

## Corpus Check
- 510 files · ~269,573 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 23 file(s) not represented in the graph (top: .css 11, (none) 6, .LICENSE 2)

## Summary
- 4999 nodes · 15016 edges · 225 communities (177 shown, 48 thin omitted)
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 1690 edges (avg confidence: 0.87)
- Host-agent token counts unavailable.

## Graph Freshness
- Built from commit: `70a71b09`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `python scripts/project_graph.py update` after code changes (no API cost).

## Community Hubs (Navigation)
- arena_assets.cjs
- providers.py
- Projects
- os
- storage_paths.py
- Full-scope relations and usable time-aware evidence contract
- service.mjs
- ref_node_fs
- row
- projects.js
- Regression tests and acceptance records
- spec/PROJECT_MAP.md
- encode
- wiki.mjs
- mount
- project_graph.py
- tempfile
- .process
- launch.py
- test_relation_settings.cjs
- arena-edition.js
- Runtime startup, deployment and storage operations
- ref_node_assert
- browser_wiki_timeline.py
- research-view.js
- docker_launch.py
- arena_user_journeys.cjs
- Arena hearing workbench
- app.js
- Research
- classifier.py
- Graph and Arena ownership lookup
- README.md
- PairCache
- json
- .plan
- README.zh-TW.md
- translate
- arena.mjs
- openWiki
- atlas
- document-preview.js
- context_api.py
- docker_launch.py
- sqlite3
- WikiService
- guide/README.md
- docs/guide/README.en.md
- Current state chronology
- spec/references/operation-guide.md
- specification
- .plan
- .store
- Element
- test_graph_failure.cjs
- ProjectWorkflow
- price-chart.test.cjs
- StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout
- Evidence-sealed Information Debate Arena
- server.py
- Handler
- Cross-machine database union and conflict preservation
- workspace.py
- docking.js
- .save
- wiki-retry-and-coverage.md
- HTTPTests
- mount
- DocumentJobs
- arena_ui.cjs
- load
- build_arena_cosmos.py
- verify.mjs
- main
- viewpoints
- Project workbench and project dropdown
- showArticle
- package.json
- restoreSnapshot
- workbench.py
- capture
- explorer-ui.js
- test_glow_sync.cjs
- initializeGraph
- timeline.js
- ClassificationBatchTests
- refreshFocus
- now
- manage
- mount
- graph-view.js
- News reading and evidence 新聞閱讀與查證
- test_stream.cjs
- test_presentation.cjs
- arena-shell.js
- run
- audit
- test_graph_view.cjs
- test_time_focus.cjs
- test_time_lens.cjs
- GraphCacheTests
- Source grouping preserves node identities
- interaction.js
- Async language lifecycle
- Full-scope relations and usable time-aware evidence contract
- test_exploration.cjs
- test_graph_performance.cjs
- test_interaction.cjs
- wiki-view.js
- test_source_panel.cjs
- main
- test_dates.cjs
- time-lens.js
- server.mjs
- News 3D recovery without timeline fallback
- Worker, stream and renderer dynamic boundaries
- browser_project_live.cjs
- renderTimeline
- initFloatingPanel
- guide.js
- ArenaModelAcceptance
- create
- WikiReferenceBDD
- test_sticky.cjs
- mountGraph
- arena-motion.js
- document_records.py
- wiki_trace_report.py
- ProjectWorkQueue
- attach
- arena-adapters.mjs
- Main docs Pages publication
- document-shell.js
- background-tasks.js
- view.js
- create
- initHeaderResize
- DocumentImportTests
- DocumentScenarios
- skills/stocknexus-document-import/SKILL.md
- project_compile.py
- ContextTests
- view
- highlight
- handle
- speech
- attach
- GraphRepository
- i18n.js
- Temporal research implementation roadmap and evidence gates
- browser_live_interactions.py
- LLM Wiki and 3D news screenshot strip
- OperationGuideTests
- test_timeline.cjs
- projects_dom.cjs
- Element
- credentials.py
- js
- main
- initWindow
- create
- Historical L2 implementation proposal
- main
- focusRoot
- GraphReturnTests
- restoreRuntime
- forest.py
- create
- Work results and timing · 實測、驗收與逾時分列
- 共用時程表 · Agent-Schedule shared timetable
- main
- test_render_budget.cjs
- Vector
- Element
- HTTP API ownership and operation contracts
- arena-updates.js
- Latest deployment verification 20261210
- main
- main
- indexWikiReferences
- browser_wiki_orbit.py
- Host folder picker setup
- js
- create_server
- interface
- ViewSyncTests
- main
- work
- Dwell-activated binary split docking
- main
- main
- First Docker installation
- searchRuntimeRoots
- News API and workbench reference
- Saved Chat and stopped annual research 20261120
- run_l1_bdd.sh
- WikiResponsivenessTests
- call
- main
- Authorized smoke reset 20261109
- graph_cache.py
- main
- TerminalTests
- News Graph rule-based relevance
- Document scope and unknown dates 20261204
- Fourteen stock annual batch 20261114
- L2 argument reading and Chat 20261110
- Wiki maintenance runtime
- Project document graph, L1 and L2 boundaries
- Arena character MIT license notices
- LXGW WenKai SIL Open Font License 1.1
- English README redirect
- do_POST

## God Nodes (most connected - your core abstractions)
1. `row()` - 215 edges
2. `WikiService` - 153 edges
3. `GraphRepository` - 118 edges
4. `proposal()` - 108 edges
5. `Store` - 101 edges
6. `now()` - 83 edges
7. `encode()` - 77 edges
8. `digest()` - 74 edges
9. `capture()` - 73 edges
10. `Projects` - 69 edges

## Surprising Connections (you probably didn't know these)
- `BDD 與驗證` --references--> `HTTPTests`  [INFERRED]
  spec/references/workbench-language-state-20261211.md → tests/test_server.py
- `save()` --implements--> `Arena hearing API and persistence`  [INFERRED]
  chat/arena.mjs → spec/DEBATE_ARENA.md
- `play()` --implements--> `Debate and review language 開庭與評審語言`  [INFERRED]
  chat/arena.mjs → spec/DEBATE_ARENA.md
- `lookup()` --implements--> `selectLookup · Bounded sealed-source lookup 封存材料調閱`  [INFERRED]
  chat/arena.mjs → spec/DEBATE_ARENA.md
- `accept()` --implements--> `Single format correction and E/K citation boundary`  [INFERRED]
  chat/arena.mjs → spec/DEBATE_ARENA.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Persisted hearing event delivery to browser** — chat_arena, chat_arena_stream, news_atlas_arena, dist_arena_updates [EXTRACTED 1.00]
- **Publication, reading and offline saving of one hearing report** — spec_debate_arena_publication_gate, spec_debate_arena_printed_prompt, spec_debate_arena_final_report, spec_debate_arena_offline_html [EXTRACTED 1.00]
- **Full-universe computation, early usable results and scoped completion** — spec_references_global_relations_evidence_20261210_collection_scope, spec_references_global_relations_evidence_20261210_progressive_relation_jobs, spec_references_global_relations_evidence_20261210_complete_collection_snapshot [EXTRACTED 1.00]
- **Traceable temporal evidence for L2 and Arena** — spec_references_global_relations_evidence_20261210_evidence_chain, spec_references_global_relations_evidence_20261210_temporal_status, spec_references_global_relations_evidence_20261210_historical_project_membership, spec_references_global_relations_evidence_20261210_l2_evidence_selection, spec_references_global_relations_evidence_20261210_useful_debate_material [EXTRACTED 1.00]
- **Parallel publication and explicit recovery** — spec_wiki_runtime_tree_scheduling, spec_wiki_runtime_publication_conflicts, spec_wiki_runtime_transactional_tree_checkpoints, spec_wiki_runtime_interruption_boundary [EXTRACTED 1.00]
- **Range selection through final tree credit** — spec_wiki_runtime_utc_revision_selection, spec_wiki_runtime_graph_universe, spec_wiki_runtime_frozen_revision_ids, spec_wiki_runtime_root_segments, spec_wiki_runtime_tree_coverage [EXTRACTED 1.00]
- **Call-local L1 references through validation and bounded repair** — spec_wiki_runtime_batch_references, spec_wiki_runtime_reference_isolation, spec_wiki_runtime_reference_restoration, spec_wiki_runtime_reference_repair [EXTRACTED 1.00]
- **Separate draft seating, debate submission and paid reviewer admission** — spec_debate_arena_seat_everyone, spec_debate_arena_partial_seating, spec_debate_arena_in_scene_gavel, spec_debate_arena_start_review, dist_arena_startreview, spec_debate_arena_awaiting_review, dist_arena_submithearing, spec_debate_arena_judge_progress [INFERRED 0.95]
- **Synchronized hearing record and courtroom selection** — spec_debate_arena_stage_pulse, spec_debate_arena_actor_echoes, dist_arena_hearing_flow, dist_arena_edition_pulse, dist_arena_scene_mount_highlight [INFERRED 0.95]
- **Fixtures, live models and actual browser observations have distinct acceptance boundaries** — spec_references_news_3d_recovery_gpu_evidence_boundary, spec_references_project_workflow_validation_20261207_citation_acceptance, spec_references_temporal_wiki_validation_design_validation [INFERRED 0.85]
- **Pinned evidence preserves reproducible research across reading and transfer** — spec_data_merge_per_database_atomicity, spec_document_import_original_provenance, spec_research_layers_pinned_inputs, spec_chat_research_bdd_research_chat [INFERRED 0.85]

## Communities (225 total, 48 thin omitted)

### Community 0 - "arena_assets.cjs"
Cohesion: 0.11
Nodes (16): Arena acceptance from a clean Git checkout, Task resumption after dragging, camera orientation, occlusion, board, books and six character previews, Arena assets, HTTP delivery, shared geometry and seats, avatars, cwd, files, index, inputs (+8 more)

### Community 1 - "providers.py"
Cohesion: 0.10
Nodes (15): instant(), load(), measurements(), Budget, fetch(), in_range(), massive_window(), next_massive_url() (+7 more)

### Community 2 - "Projects"
Cohesion: 0.06
Nodes (19): copy_content(), differences(), relative(), scan(), HostFolders, Projects, SemanticProjects, wiki_run() (+11 more)

### Community 3 - "os"
Cohesion: 0.07
Nodes (22): host_checks(), main(), publish_file(), main(), ancestor(), choose_path(), disk_candidates(), walk() (+14 more)

### Community 4 - "storage_paths.py"
Cohesion: 0.11
Nodes (3): copy_verified(), copy_file(), StorageTests

### Community 5 - "Full-scope relations and usable time-aware evidence contract"
Cohesion: 0.18
Nodes (8): BDD acceptance, Evidence and temporal projection, Evidence chain: quote fidelity, original support label, horizons, time and dependencies, Full-scope relations and usable, time-aware evidence, Full-scope relations and usable time-aware evidence contract, Interaction contract, Useful debate material, Validation evidence

### Community 6 - "service.mjs"
Cohesion: 0.06
Nodes (28): delta(), streamArena(), send(), createHistory(), fail(), hostFolders(), createModelGate(), createProjectSemantic() (+20 more)

### Community 7 - "ref_node_fs"
Cohesion: 0.04
Nodes (29): Adaptive polling, idle readiness and stale replies, Project selection, uploads, file status, shared workers and graph exploration, fixture(), advance(), flush(), preview, root, preview (+21 more)

### Community 8 - "row"
Cohesion: 0.12
Nodes (9): row(), result(), WikiHTTPTests, WorkbenchTests, run(), run(), run(), run() (+1 more)

### Community 9 - "projects.js"
Cohesion: 0.07
Nodes (71): action(), api(), attach(), refresh(), baseEdgeColor(), bindPicker(), browseFolder(), changeViewPreferences() (+63 more)

### Community 10 - "Regression tests and acceptance records"
Cohesion: 0.09
Nodes (14): Architecture illustration provenance, Bilingual README architecture figures, Dated implementation and verification history, Versioned document collections and PDF preparation, Historical NVDA annual research controller handoff, Historical Project research pool and isolation contract, Historical integration of Project into the shared News workbench, Progressive document-only Project L1 with pinned News L1 for L2 (+6 more)

### Community 11 - "spec/PROJECT_MAP.md"
Cohesion: 0.03
Nodes (53): ../docs/API.md, ../graphify-out/spec-graph.html, ../README.md, .atlas-storage.json, ai-dev-experience-preferences.md, API.md, ARCHITECTURE.md, arena.css (+45 more)

### Community 12 - "encode"
Cohesion: 0.09
Nodes (12): history_store(), pin_news(), ProjectResearch, read(), record_membership(), encode(), WikiStore, content() (+4 more)

### Community 13 - "wiki.mjs"
Cohesion: 0.07
Nodes (23): createDocumentSegmenter(), schema, modelCatalog(), readModels(), WIKI_DEFAULT_MODEL, citation, citations, classificationFields (+15 more)

### Community 14 - "mount"
Cohesion: 0.22
Nodes (17): mount(), aim(), allowed(), cancel(), down(), dropPress(), end(), escape() (+9 more)

### Community 15 - "project_graph.py"
Cohesion: 0.07
Nodes (23): Spec Graph HTML evidence-reading template, changed_sources(), display_hashes(), ensure_interpreter(), main(), maintain(), scan(), status() (+15 more)

### Community 16 - "tempfile"
Cohesion: 0.06
Nodes (33): atomic_write(), main(), main(), Browser, main(), main(), do_GET(), generate() (+25 more)

### Community 17 - ".process"
Cohesion: 0.07
Nodes (19): tree_coverage(), compact_jobs(), resolve(), 如何判讀進度, ResearchWorkspaces, ParallelTests, runner(), runner() (+11 more)

### Community 18 - "launch.py"
Cohesion: 0.14
Nodes (15): configure_tailscale(), available(), candidates(), choose(), choose_port(), main(), make_server(), port_number() (+7 more)

### Community 19 - "test_relation_settings.cjs"
Cohesion: 0.06
Nodes (46): blend(), init(), bind(), changed(), describe(), fingerprint(), load(), observation() (+38 more)

### Community 20 - "arena-edition.js"
Cohesion: 0.24
Nodes (14): chart(), compose(), editorial(), filter(), illustration(), open(), publishable(), pulse() (+6 more)

### Community 21 - "Runtime startup, deployment and storage operations"
Cohesion: 0.06
Nodes (40): Docker PDF extraction, LANG, LC_ALL, run.sh script, usage(), Application architecture and module ownership, Graph and research calculation definitions, Detached Project folder reattachment /api/projects/reconnect (+32 more)

### Community 22 - "ref_node_assert"
Cohesion: 0.16
Nodes (17): packet, roles, run, seats, tmp, cameraKey(), clickBoard(), clickBook() (+9 more)

### Community 23 - "browser_wiki_timeline.py"
Cohesion: 0.19
Nodes (26): Workbench controls, timeline, price chart and workspace restoration, select_files(), frame_click(), centered_glyph(), click(), docked_launchers(), drag(), key() (+18 more)

### Community 24 - "research-view.js"
Cohesion: 0.10
Nodes (41): Arena keyboard and pointer dividers, announce(), apply(), bind(), bounds(), finish(), fit(), move() (+33 more)

### Community 26 - "arena_user_journeys.cjs"
Cohesion: 0.12
Nodes (16): court(), helpers, journeys, navigation(), open(), output, recorder, root (+8 more)

### Community 27 - "Arena hearing workbench"
Cohesion: 0.11
Nodes (19): boardCue · 場內操作箭頭, Arena Ledger report dialog, save(), Hearing history stage controls, Hearing record 庭次紀錄, Arena hearing workbench, paperHint · Read & save paper, build() (+11 more)

### Community 28 - "app.js"
Cohesion: 0.05
Nodes (49): act(), activeTrace, articles, autoQuerySymbol, basePayload, candidateTrace, categoryTrace, channelCatalog (+41 more)

### Community 29 - "Research"
Cohesion: 0.13
Nodes (6): handle_research(), obj(), Research, ResearchTests, runner(), runner()

### Community 30 - "classifier.py"
Cohesion: 0.16
Nodes (16): groups(), workload(), process(), lane(), running(), state(), validate_proposal(), admitted() (+8 more)

### Community 31 - "Graph and Arena ownership lookup"
Cohesion: 0.25
Nodes (10): Graph and Arena ownership lookup, Graph failure diagnosis and BDD, Explorable graph architecture method, Graph glow and rendering method, Reusable web visualization methods, Traceable scene asset pipeline, Scene interaction failure lessons and BDD, Interactive character scene method (+2 more)

### Community 32 - "README.md"
Cohesion: 0.11
Nodes (8): docs/API.md, docs/media/stocknexus-architecture-en.png, skills/stocknexus-document-import/, spec/DATA_MERGE.md, spec/DOCUMENT_IMPORT.md, spec/PROJECT_MAP.md, spec/RESEARCH_LAYERS.md, spec/RUNTIME.md

### Community 34 - "json"
Cohesion: 0.05
Nodes (18): handle(), snapshot(), main(), fingerprint(), bounded_groups(), cached_market(), citation_sources(), root_groups() (+10 more)

### Community 35 - ".plan"
Cohesion: 0.12
Nodes (8): check_target_count(), signature(), graph_options(), workload(), settings(), runner(), ForestTests, runner()

### Community 36 - "README.zh-TW.md"
Cohesion: 0.10
Nodes (9): dist/webui_2.png, docs/API.md, docs/media/stocknexus-architecture-zh-TW.png, skills/stocknexus-document-import/, spec/DATA_MERGE.md, spec/DOCUMENT_IMPORT.md, spec/PROJECT_MAP.md, spec/RESEARCH_LAYERS.md (+1 more)

### Community 37 - "translate"
Cohesion: 0.18
Nodes (20): applyState(), choices(), classificationChoices(), classificationStamp(), clearStock(), instrumentChoices(), load(), prepare() (+12 more)

### Community 38 - "arena.mjs"
Cohesion: 0.14
Nodes (38): asksForLookup(), bad(), ballot(), benches, createArena(), accessed(), cancel(), close() (+30 more)

### Community 39 - "openWiki"
Cohesion: 0.14
Nodes (19): alignedInstrument(), browse(), details(), evidenceChainDetails(), finishPriorityRead(), marketDetails(), openViewpoint(), openWiki() (+11 more)

### Community 40 - "atlas"
Cohesion: 0.06
Nodes (34): build, cap_drop, environment, image, logging, ports, read_only, restart (+26 more)

### Community 41 - "document-preview.js"
Cohesion: 0.15
Nodes (32): activeDocument(), addExtracted(), changed(), extract(), follow(), jobRequest(), loadModels(), members() (+24 more)

### Community 42 - "context_api.py"
Cohesion: 0.08
Nodes (29): evidence_packet(), archived_sources(), include_news(), include_wiki(), source(), library(), news_book(), topic_clues() (+21 more)

### Community 43 - "docker_launch.py"
Cohesion: 0.25
Nodes (13): check_host_ready(), containers(), enable_tailscale(), json_run(), main(), marker_path(), preflight(), run() (+5 more)

### Community 44 - "sqlite3"
Cohesion: 0.06
Nodes (36): handle(), local_peer(), UnixConnection, handle(), service(), bookmarks(), extract_pdf(), identity() (+28 more)

### Community 45 - "WikiService"
Cohesion: 0.04
Nodes (30): WikiBridgeError, WikiService, main(), do_GET(), runner(), Reading journey BDD 計時與回歸測試, PDF import, pinned revisions and mixed document scope, L2 research recovery, bilingual Chat, citations and stored context (+22 more)

### Community 46 - "guide/README.md"
Cohesion: 0.07
Nodes (8): /guide/, dataflow-en.html, dataflow.html, docs/, docs/guide/media/, index.html, media/dataflow.svg, source/dataflow.json

### Community 47 - "docs/guide/README.en.md"
Cohesion: 0.07
Nodes (12): /guide/, /guide/en.html, dataflow-en.html, dataflow.html, docs/, en/, en.html, media/dataflow-en.svg (+4 more)

### Community 48 - "Current state chronology"
Cohesion: 0.06
Nodes (20): Arena placards and graph freshness 20261210, Bilingual operation guide 20261209, Codex bridge and real PDF research 20261206, Cross computer delivery 20261206, Cross machine merge and Wiki reading 20261118, Current state chronology, L2 locale completion 20261110, Native Project shared workbench 20261204 (+12 more)

### Community 49 - "spec/references/operation-guide.md"
Cohesion: 0.09
Nodes (20): docs/guide/, /api/, .archify/dataflow-operation-guide-20261209-142310/, /guide/, BDD bilingual position preservation, BDD dataflow node navigation, BDD dialog keyboard restoration, BDD offline use (+12 more)

### Community 50 - "specification"
Cohesion: 0.22
Nodes (10): loopback_origins(), arr(), obj(), ref(), specification(), convert(), operation(), param() (+2 more)

### Community 51 - ".plan"
Cohesion: 0.07
Nodes (25): runner(), runner(), runner(), runner(), runner(), repeat(), runner(), runner() (+17 more)

### Community 52 - ".store"
Cohesion: 0.11
Nodes (6): main(), js(), wait(), MergeComparisonTests, runner(), WikiNewsCatalogTests

### Community 54 - "test_graph_failure.cjs"
Cohesion: 0.09
Nodes (6): context, Element, elements, get(), logs, stays3D()

### Community 55 - "ProjectWorkflow"
Cohesion: 0.10
Nodes (3): ProjectWorkflow, semantic(), delayed()

### Community 56 - "price-chart.test.cjs"
Cohesion: 0.15
Nodes (14): colors(), init(), align(), paint(), model(), zoom(), Wiki forest coverage uses complete target revisions, Shared time and price-chart viewport (+6 more)

### Community 57 - "StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout"
Cohesion: 0.22
Nodes (8): Rule-based Channel editor, article detail and JSON Schema inspector, Movable resizable source tools and time/price curve editor, News search form: ticker, UTC dates, Google/Yahoo/Massive and private key preferences, Relation controls separate exploration thresholds from rule recomputation, Snapshot/export controls and separate node/calculation/render/status counters, Timeline and 3D recovery interface retain news and relation access, StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout, Matching articles 全部命中與零命中

### Community 58 - "Evidence-sealed Information Debate Arena"
Cohesion: 0.13
Nodes (38): Arena book viewer and camera reset, Arena gavel button and readiness, render(), Live readiness and model cost 開庭條件與模型用量, seatAll · 全員入席, Arena stock library and frozen hearing indexes, startReview · 開始評審, awaiting_review · 評審尚未開始 (+30 more)

### Community 59 - "server.py"
Cohesion: 0.03
Nodes (61): dispatch(), annotate(), _classification(), classify(), _classify(), definitions(), validate_custom(), version() (+53 more)

### Community 60 - "Handler"
Cohesion: 0.21
Nodes (4): capabilities(), Handler, CosmosAcceptance, ArenaStreamTests

### Community 61 - "Cross-machine database union and conflict preservation"
Cohesion: 0.11
Nodes (17): Project-only L1 classification, Project L2 pinned news references, merge_data.sh script, Cross-machine database union and conflict preservation, Document collection revisions and originals, Exchange and ticker identity preflight, Wiki version remapping and imported evidence time, Portable merge BDD acceptance (+9 more)

### Community 62 - "workspace.py"
Cohesion: 0.05
Nodes (23): init(), finish(), limits(), persist(), refresh(), schedule(), set(), save() (+15 more)

### Community 63 - "docking.js"
Cohesion: 0.26
Nodes (20): branch(), changed(), clear(), finish(), floatFromSlot(), hit(), init(), restore() (+12 more)

### Community 64 - ".save"
Cohesion: 0.13
Nodes (8): Batch, contiguous(), AgentWorkflowTests, publish(), CacheTests, acquire(), run(), acquire()

### Community 65 - "wiki-retry-and-coverage.md"
Cohesion: 0.36
Nodes (5): 五分鐘處理速度與三段光帶, 新聞樹完整覆蓋率, 未完成新聞樹的原因與接續狀態, 橋接版本檢查與回合內短索引, 本輪工作量預覽與套用設定

### Community 66 - "HTTPTests"
Cohesion: 0.10
Nodes (15): main(), call(), check(), frame(), js(), mouse(), wait_for(), generate() (+7 more)

### Community 67 - "mount"
Cohesion: 0.05
Nodes (56): Shared Arena plush-character motion preview, play(), render(), stop(), tick(), update(), wake(), actor() (+48 more)

### Community 68 - "DocumentJobs"
Cohesion: 0.23
Nodes (6): DocumentJobs, manifests(), DocumentJobTests, bridge(), interrupted(), cancel_during_call()

### Community 69 - "arena_ui.cjs"
Cohesion: 0.24
Nodes (4): court(), tick(), load(), tick()

### Community 70 - "load"
Cohesion: 0.16
Nodes (17): api(), changeInputs(), dateSelectionChanged(), defaultNewsSettings(), dirtySettings(), draftSettings(), intervalBar(), paintCounts() (+9 more)

### Community 71 - "build_arena_cosmos.py"
Cohesion: 0.10
Nodes (26): explore(), filter_graph(), graph_input(), rank_roots(), settings(), timeline(), apply_map(), maps() (+18 more)

### Community 72 - "verify.mjs"
Cohesion: 0.17
Nodes (13): atlasFrame(), directionIndex(), positiveInteger(), sampleFrame(), stepHeading(), wrap(), clipToCss(), latestRequestGate() (+5 more)

### Community 73 - "main"
Cohesion: 0.33
Nodes (8): main(), check(), click(), do_GET(), do_POST(), fill(), observe(), search()

### Community 74 - "viewpoints"
Cohesion: 0.29
Nodes (12): buttonAction(), categoryDetail(), chartTerms(), classificationTags(), classificationTerms(), filterTerm(), overview(), selectedBounds() (+4 more)

### Community 75 - "Project workbench and project dropdown"
Cohesion: 0.29
Nodes (8): Project multilevel exploration and Agent scope, Project shared worker pool, Document multilevel exploration and Agent context, Project workbench and project dropdown, Document knowledge trees and per-file progress, Project host folder selection dialog, Reconnect server folder 重新連結主機資料夾, Document processing shared worker pool

### Community 76 - "showArticle"
Cohesion: 0.20
Nodes (19): articleScope(), evidenceText(), publication(), publisher(), readingNav(), rememberArticle(), renderArticleList(), renderNodeJson() (+11 more)

### Community 77 - "package.json"
Cohesion: 0.16
Nodes (13): dependencies, @modelcontextprotocol/sdk@^1.27.1, @openai/codex@0.166.0, @openai/codex-sdk@0.166.0, engines, node, name, private (+5 more)

### Community 78 - "restoreSnapshot"
Cohesion: 0.19
Nodes (22): acceptSearchGraph(), clearFocus(), date(), el(), graphSymbol(), handleEvent(), loadSnapshots(), paintProgress() (+14 more)

### Community 79 - "workbench.py"
Cohesion: 0.11
Nodes (19): inactive_nodes(), instant(), load(), known(), membership(), additional_sources(), consolidate(), keywords() (+11 more)

### Community 80 - "capture"
Cohesion: 0.09
Nodes (13): capture(), usage_summary(), CompoundScenarios, joint(), MemoryScenarios, corroborate(), revise(), result() (+5 more)

### Community 81 - "explorer-ui.js"
Cohesion: 0.14
Nodes (11): arrowStep(), fitPoint(), icon(), jsonTree(), field(), labelIcon(), pagedRows(), show() (+3 more)

### Community 82 - "test_glow_sync.cjs"
Cohesion: 0.11
Nodes (14): appearance(), attach(), draw(), renderWithGlow(), level(), settings(), first, settings (+6 more)

### Community 83 - "initializeGraph"
Cohesion: 0.18
Nodes (23): applyMode(), clearGraphSelection(), disposeGraph(), edgeKey(), initializeGraph(), isSeparate(), rebuild(), refreshCategory() (+15 more)

### Community 84 - "timeline.js"
Cohesion: 0.32
Nodes (10): day(), density(), filter(), profileGain(), range(), relationPriority(), renderDensity(), timeEvaluator() (+2 more)

### Community 85 - "ClassificationBatchTests"
Cohesion: 0.21
Nodes (8): classification_batch(), pack(), ClassificationBatchTests, runner(), runner(), runner(), succeed(), runner()

### Community 86 - "refreshFocus"
Cohesion: 0.25
Nodes (8): acquireRoot(), focusTraceCache, previewTraceCache, refreshFocus(), showTrace(), updateGlow(), viewPriority(), wikiPreviewTrace()

### Community 87 - "now"
Cohesion: 0.07
Nodes (36): edit(), seed(), assignments(), enqueue(), enrich(), groups(), InvalidBatch, OversizeOpinion (+28 more)

### Community 88 - "manage"
Cohesion: 0.39
Nodes (4): manage(), module_revision(), prerequisites(), ChatLauncherTests

### Community 89 - "mount"
Cohesion: 0.23
Nodes (18): mount(), api, connect(), message(), payload(), refreshHistory(), refreshLanguage(), refreshModels() (+10 more)

### Community 90 - "graph-view.js"
Cohesion: 0.14
Nodes (19): createTraceCache(), distinctSummary(), filterEdges(), groups(), headlineTerms(), mergeTags(), rankRoots(), relatedNews() (+11 more)

### Community 91 - "News reading and evidence 新聞閱讀與查證"
Cohesion: 0.11
Nodes (21): fitNews(), newsVisible(), pauseSnapshotGraph(), readingRenderBudget(), renderNetwork(), resumeGraphAfterListPaint(), finish(), resumeNews() (+13 more)

### Community 92 - "test_stream.cjs"
Cohesion: 0.14
Nodes (10): Background search identity follows the submitted ticker, article, context, data, document, elements, get(), graph (+2 more)

### Community 93 - "test_presentation.cjs"
Cohesion: 0.09
Nodes (15): camera, Color, controls, ctl, data, g, graph, handlers (+7 more)

### Community 94 - "arena-shell.js"
Cohesion: 0.23
Nodes (10): pane(), activate(), checkRevision(), fit(), leave(), markMode(), route(), updateLabel() (+2 more)

### Community 95 - "run"
Cohesion: 0.06
Nodes (43): Graph, view_revision_triggers(), archive(), auto_row(), aux(), busy(), check_dependencies(), destination_entries() (+35 more)

### Community 96 - "audit"
Cohesion: 0.22
Nodes (6): audit(), citations(), fail(), read(), main(), WikiDataAuditTests

### Community 97 - "test_graph_view.cjs"
Cohesion: 0.13
Nodes (14): annual, article(), before, both, dated(), hidden, payload, restored (+6 more)

### Community 98 - "test_time_focus.cjs"
Cohesion: 0.12
Nodes (13): bounds, container, defs, doc, filtered, focus, forest, opts (+5 more)

### Community 99 - "test_time_lens.cjs"
Cohesion: 0.12
Nodes (13): attached, camera, config, control, custom, dates, els, graph (+5 more)

### Community 102 - "interaction.js"
Cohesion: 0.24
Nodes (13): adaptiveRadius(), attach(), down(), end(), location(), move(), pick(), project() (+5 more)

### Community 103 - "Async language lifecycle"
Cohesion: 0.15
Nodes (7): 2026-12-11 — Wiki 與四個主頁的非同步語系, Async language lifecycle, AtlasI18n, BDD 與驗證, lesson-20261106-language-runtime.md, 現行契約與修正, 症狀與原因

### Community 105 - "test_exploration.cjs"
Cohesion: 0.13
Nodes (13): articles, before, edges, forest, form, layout, memory, path (+5 more)

### Community 106 - "test_graph_performance.cjs"
Cohesion: 0.06
Nodes (27): Reported isolated suites, 35 Chromium checks and one authorized model sample, context, edges, nodes, calls, code, context, rows (+19 more)

### Community 107 - "test_interaction.cjs"
Cohesion: 0.13
Nodes (12): changes, controls, ctl, element, focus, graph, handlers, jobs (+4 more)

### Community 108 - "wiki-view.js"
Cohesion: 0.12
Nodes (24): activity(), hasPendingEvidence(), hide(), inputDefinition(), invalidate(), jobProgress(), meter(), miningIcon() (+16 more)

### Community 109 - "test_source_panel.cjs"
Cohesion: 0.18
Nodes (6): build(), before, {ui,$,drag}, expanded, f, memory

### Community 111 - "test_dates.cjs"
Cohesion: 0.15
Nodes (13): init(), bounds(), paint(), refresh(), setMode(), quickRange(), elements, now (+5 more)

### Community 112 - "time-lens.js"
Cohesion: 0.25
Nodes (12): attach(), refresh(), render(), curve(), depthScale(), init(), begin(), change() (+4 more)

### Community 113 - "server.mjs"
Cohesion: 0.12
Nodes (14): server, tools, APP_DIRECTORY, createChatServer(), explainError(), HttpError, main(), openBrowser() (+6 more)

### Community 114 - "News 3D recovery without timeline fallback"
Cohesion: 0.33
Nodes (4): references/bugfix-20261029-webgl-fallback.md, references/lesson-20261102-rendering-cache-settings.md, News 3D recovery without timeline fallback, WebGL diagnostics and retry

### Community 115 - "Worker, stream and renderer dynamic boundaries"
Cohesion: 0.09
Nodes (8): create(), acquire(), trim(), clock(), quality(), forms, out, root

### Community 116 - "browser_project_live.cjs"
Cohesion: 0.27
Nodes (7): openWiki(), reportPath, save(), snapshot(), start(), statePath, waitFor()

### Community 117 - "renderTimeline"
Cohesion: 0.24
Nodes (14): attachGraphBehaviors(), displaySizeBounds(), layoutTimeBar(), positionPreview(), previewBucket(), renderTimeline(), setHovered(), sizeBounds() (+6 more)

### Community 118 - "initFloatingPanel"
Cohesion: 0.29
Nodes (13): initFloatingPanel(), activate(), constrain(), defaultPoint(), fold(), labels(), layout(), minimize() (+5 more)

### Community 119 - "guide.js"
Cohesion: 0.26
Nodes (11): English document and news dataflow navigation, English full-page and magnified-control tour, captures, flow(), languageLinks(), rectangle(), render(), route() (+3 more)

### Community 121 - "create"
Cohesion: 0.33
Nodes (8): applyDelta(), create(), catalog(), graph(), snapshot(), remember(), share(), state()

### Community 123 - "test_sticky.cjs"
Cohesion: 0.17
Nodes (9): controls, ctl, emitted, focus, graph, handlers, idle, node (+1 more)

### Community 124 - "mountGraph"
Cohesion: 0.21
Nodes (17): focusRoot(), act(), clearGalaxy(), combine(), focusGalaxy(), installGlow(), mountGraph(), paintShapeLegend() (+9 more)

### Community 125 - "arena-motion.js"
Cohesion: 0.24
Nodes (6): heightAt(), initialLayout(), layout(), layoutSteps(), route(), safePlacement()

### Community 126 - "document_records.py"
Cohesion: 0.32
Nodes (8): node_id(), read_records(), slug(), string(), validate(), check_files(), check_hierarchy(), main()

### Community 129 - "attach"
Cohesion: 0.30
Nodes (10): ready(), Global evidence views and News 3D batch assets, attach(), advance(), fallback(), force(), reset(), send() (+2 more)

### Community 130 - "arena-adapters.mjs"
Cohesion: 0.16
Nodes (14): accountEnv(), claudeAccess(), cliReply(), createArenaAdapters(), catalog(), turn(), exec, executable() (+6 more)

### Community 131 - "Main docs Pages publication"
Cohesion: 0.22
Nodes (3): docs/.nojekyll, docs/.nojekyll, docs/.nojekyll

### Community 132 - "document-shell.js"
Cohesion: 0.67
Nodes (6): hide(), mark(), mount(), selector(), show(), sync()

### Community 133 - "background-tasks.js"
Cohesion: 0.43
Nodes (6): draw(), line(), markButtons(), poll(), remove(), set()

### Community 134 - "view.js"
Cohesion: 0.11
Nodes (29): mount(), action(), board(), changed(), home(), key(), graph(), add() (+21 more)

### Community 135 - "create"
Cohesion: 0.25
Nodes (6): create(), clear(), interval(), run(), schedule(), Live Wiki catalog refresh after CLI merge

### Community 136 - "initHeaderResize"
Cohesion: 0.16
Nodes (13): bindWindowDrag(), end(), travel(), frameBrand(), initHeaderResize(), finish(), fitRows(), refresh() (+5 more)

### Community 137 - "DocumentImportTests"
Cohesion: 0.27
Nodes (4): DocumentImportTests, run(), validate(), upload()

### Community 138 - "DocumentScenarios"
Cohesion: 0.32
Nodes (3): DocumentScenarios, revise(), thesis()

### Community 140 - "project_compile.py"
Cohesion: 0.07
Nodes (31): build(), evidence(), extract(), news_snapshot(), ProjectCompiler, prune(), store_for(), atomic() (+23 more)

### Community 142 - "view"
Cohesion: 0.14
Nodes (44): able(), activity(), adapterMenu(), admit(), api(), card(), checkAdapters(), citations() (+36 more)

### Community 143 - "highlight"
Cohesion: 0.43
Nodes (7): layout(), render(), highlight(), highlight(), selectionCount(), selectionSummary(), selectionTrace()

### Community 144 - "handle"
Cohesion: 0.23
Nodes (4): handle(), ChatBoundaryTests, Fake, TailscaleChatTests

### Community 145 - "speech"
Cohesion: 0.67
Nodes (6): closeCloud(), cloudText(), expand(), makeCloud(), leave(), speech()

### Community 146 - "attach"
Cohesion: 0.40
Nodes (9): attach(), dispose(), fill(), finish(), prepare(), release(), restore(), createBatch() (+1 more)

### Community 147 - "GraphRepository"
Cohesion: 0.10
Nodes (17): _copy_rows(), GraphRepository, mark_stock(), migrate_graph(), assign(), ticker_name(), main(), choose() (+9 more)

### Community 148 - "i18n.js"
Cohesion: 0.36
Nodes (6): refresh(), setLanguage(), start(), t(), termLabel(), translateNode()

### Community 149 - "Temporal research implementation roadmap and evidence gates"
Cohesion: 0.15
Nodes (8): check(), main(), read(), Proposed bitemporal evidence and immutable forecast contract, November 4 read-only Temporal Wiki readiness audit, Temporal research implementation roadmap and evidence gates, Historical Temporal Wiki design validation evidence, Temporal Wiki research design

### Community 150 - "browser_live_interactions.py"
Cohesion: 0.56
Nodes (7): call(), check(), choose(), click(), js(), measure(), wait()

### Community 151 - "LLM Wiki and 3D news screenshot strip"
Cohesion: 0.33
Nodes (4): dist/webui_1.png, dist/webui_2.png, LLM Wiki and 3D news screenshot strip, dist/webui_1.png

### Community 153 - "test_timeline.cjs"
Cohesion: 0.25
Nodes (6): byId, defs, filtered, result, view, zones

### Community 154 - "projects_dom.cjs"
Cohesion: 0.29
Nodes (3): calls, dom, pending

### Community 156 - "credentials.py"
Cohesion: 0.31
Nodes (6): forget_key(), key_path(), load_key(), save_key(), validate_key(), CredentialsTests

### Community 157 - "js"
Cohesion: 0.53
Nodes (6): call(), click(), drag_to(), js(), rect(), wait()

### Community 158 - "main"
Cohesion: 0.47
Nodes (5): main(), do_GET(), do_POST(), runner(), test_origin()

### Community 159 - "initWindow"
Cohesion: 0.43
Nodes (7): initWindow(), display(), finish(), labels(), persist(), place(), placeIcon()

### Community 160 - "create"
Cohesion: 0.43
Nodes (6): create(), draw(), interval(), navigate(), update(), zoom()

### Community 161 - "Historical L2 implementation proposal"
Cohesion: 0.29
Nodes (5): Historical L2 implementation proposal, Proposed QueryRun and SavedLens distinction, Proposed multi-axis Taxonomy, Proposed snapshot-consistent EvidenceBundle, Proposed L2 acceptance scenarios A01–A24

### Community 162 - "main"
Cohesion: 0.75
Nodes (8): main(), call(), check(), click(), drag_element(), js(), measure_feedback(), slow_action()

### Community 163 - "focusRoot"
Cohesion: 0.57
Nodes (7): edgeLight(), edgeStyle(), glowState(), graphHasHighlight(), graphTrace(), linkColor(), nodeColor()

### Community 165 - "restoreRuntime"
Cohesion: 0.52
Nodes (7): datesFromHandles(), lastYear(), lockDates(), preset(), restoreRuntime(), sliderLabel(), sliders()

### Community 166 - "forest.py"
Cohesion: 0.09
Nodes (21): adjacency_index(), trace(), select(), selected_graph_rows(), groups(), in_range(), maintenance_rows(), prepare() (+13 more)

### Community 167 - "create"
Cohesion: 0.38
Nodes (5): create(), idle(), remember(), run(), tooltip()

### Community 168 - "Work results and timing · 實測、驗收與逾時分列"
Cohesion: 0.18
Nodes (6): User-confirmed development preferences, Agent-Schedule · 共用工作、指派與驗收, Graphify-first access and legacy CodeGraph guide, Glass galaxy and direct character manipulation, Wiki citation timeline and display-only comparison navigation, Floating and docked tool behavior

### Community 170 - "main"
Cohesion: 0.57
Nodes (7): main(), call(), check(), click(), frame(), js(), settle()

### Community 171 - "test_render_budget.cjs"
Cohesion: 0.33
Nodes (5): articles, ids, payload, relations, slice

### Community 174 - "HTTP API ownership and operation contracts"
Cohesion: 0.13
Nodes (11): hide(), schedule(), show(), Read-only context resource routes, Cache-only research API skill, HTTP API ownership and operation contracts, Progressive Project publication API, Contextual Chat session and UI command architecture (+3 more)

### Community 175 - "arena-updates.js"
Cohesion: 0.43
Nodes (5): apply(), reconcile(), watch(), close(), fail()

### Community 177 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), drag(), js()

### Community 178 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), js(), wait_for()

### Community 179 - "indexWikiReferences"
Cohesion: 0.38
Nodes (4): indexWikiReferences(), contextId(), register(), rewriteProposal()

### Community 180 - "browser_wiki_orbit.py"
Cohesion: 0.16
Nodes (12): fitVisible(), scheduleFit(), ForceGraph3D 鏡頭旋轉與單擊選取, LLM Wiki 新聞樹進度與 3D 視角, 本次已保存的分段, 文章覆蓋與新聞樹完成條件, Wiki progress and orbit · 新聞樹進度與鏡頭操作, 回歸驗收 (+4 more)

### Community 182 - "js"
Cohesion: 0.70
Nodes (5): call(), click(), js(), measure(), wait()

### Community 184 - "interface"
Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 187 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 188 - "work"
Cohesion: 0.83
Nodes (3): emit(), work(), progress()

### Community 189 - "Dwell-activated binary split docking"
Cohesion: 0.50
Nodes (3): attach(), constrain(), end()

### Community 190 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 191 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

### Community 196 - "searchRuntimeRoots"
Cohesion: 0.70
Nodes (5): rankKeyword(), rootFeedback(), searchRuntimeRoots(), showMiss(), updateKeywordStatus()

### Community 197 - "News API and workbench reference"
Cohesion: 0.50
Nodes (4): Self-hosted Swagger API documentation, News API and workbench reference, Source-provided tags separate from Channels and Wiki categories, Wiki frozen graph versions and root coverage

### Community 198 - "Saved Chat and stopped annual research 20261120"
Cohesion: 0.50
Nodes (4): Checkpoint limitation 20261116, NVDA annual acquisition 20261120, Saved Chat and stopped annual research 20261120, Three NVDA tree workers 20261120

### Community 200 - "run_l1_bdd.sh"
Cohesion: 0.67
Nodes (3): PYTHONPATH, run_group(), run_l1_bdd.sh script

### Community 203 - "call"
Cohesion: 0.90
Nodes (5): call(), choose_stock(), click(), js(), wait()

### Community 204 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), click(), js(), ready()

### Community 208 - "graph_cache.py"
Cohesion: 0.10
Nodes (17): build_cached(), _connect(), _encode(), _identity(), lookup_cached(), _read(), _write(), key() (+9 more)

### Community 209 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), click(), drag(), js()

### Community 217 - "Wiki maintenance runtime"
Cohesion: 0.11
Nodes (7): Article aliases a1, a2 and citation scope, SQLite articles_by_capture index, L1 batch-local article and viewpoint references, Read-only evidence context x1, x2, Wiki maintenance runtime, New proposal node aliases n1, n2, Existing viewpoint aliases p1, p2

## Knowledge Gaps
- **135 isolated node(s):** `LANG`, `LC_ALL`, `PYTHONPATH`, `Progressive Project publication API`, `Owner-scoped persistent Chat conversation history` (+130 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1244 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **48 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Evidence-sealed Information Debate Arena` connect `Evidence-sealed Information Debate Arena` to `arena.mjs`, `Work results and timing · 實測、驗收與逾時分列`, `Regression tests and acceptance records`, `sqlite3`, `view`, `arena-updates.js`, `Worker, stream and renderer dynamic boundaries`, `research-view.js`, `Arena hearing workbench`, `arena-shell.js`, `Graph and Arena ownership lookup`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **Are the 27 inferred relationships involving `WikiService` (e.g. with `UnixConnection` and `Research`) actually correct?**
  _`WikiService` has 27 INFERRED edges - model-reasoned connections that need verification._
- **What connects `LANG`, `LC_ALL`, `PYTHONPATH` to the rest of the system?**
  _135 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `arena_assets.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.1067193675889328 - nodes in this community are weakly interconnected._
- **Why does `row()` connect `row` to `Projects`, `os`, `DocumentScenarios`, `tempfile`, `.process`, `GraphRepository`, `Research`, `main`, `PairCache`, `json`, `.plan`, `forest.py`, `context_api.py`, `WikiService`, `.plan`, `.store`, `ProjectWorkflow`, `ViewSyncTests`, `server.py`, `workspace.py`, `.save`, `HTTPTests`, `build_arena_cosmos.py`, `capture`, `now`, `run`, `WikiReferenceBDD`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `providers.py` be split into smaller, more focused modules?**
  _Cohesion score 0.09747899159663866 - nodes in this community are weakly interconnected._
- **Why does `Graph and Arena ownership lookup` connect `Graph and Arena ownership lookup` to `Work results and timing · 實測、驗收與逾時分列`, `document-preview.js`, `Regression tests and acceptance records`, `wiki-view.js`, `project_compile.py`, `WikiService`, `workbench.py`, `project_graph.py`, `Worker, stream and renderer dynamic boundaries`, `Evidence-sealed Information Debate Arena`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._