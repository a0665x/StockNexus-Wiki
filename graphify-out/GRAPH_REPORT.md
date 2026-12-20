# Graph Report - StockNexus-Wiki  (2026-12-20)

## Corpus Check
- 510 files · ~269,231 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 23 file(s) not represented in the graph (top: .css 11, (none) 6, .LICENSE 2)

## Summary
- 4991 nodes · 14996 edges · 234 communities (185 shown, 49 thin omitted)
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 1686 edges (avg confidence: 0.87)
- Host-agent token counts unavailable.

## Graph Freshness
- Built from commit: `70a71b09`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `python scripts/project_graph.py update` after code changes (no API cost).

## Community Hubs (Navigation)
- tempfile
- Projects
- storage_paths.py
- browser_price_dock.py
- hashlib
- wiki-view.js
- service.mjs
- ref_node_assert
- WikiService
- projects.js
- Regression tests and acceptance records
- spec/PROJECT_MAP.md
- encode
- classifier.py
- model.py
- project_graph.py
- Store
- .process
- docker_launch.py
- test_relation_settings.cjs
- arena-edition.js
- Runtime startup, deployment and storage operations
- ref_node_assert
- browser_wiki_timeline.py
- research-view.js
- os
- arena_user_journeys.cjs
- launch.py
- app.js
- Research
- build_arena_cosmos.py
- Wiki maintenance runtime
- README.md
- digest
- json
- proposal
- README.zh-TW.md
- load
- arena.mjs
- openWiki
- atlas
- document-preview.js
- workspace.py
- GraphRepository
- .store
- indexWikiReferences
- guide/README.md
- docs/guide/README.en.md
- Current state chronology
- spec/references/operation-guide.md
- server.py
- .plan
- re
- mount
- test_graph_failure.cjs
- ProjectWorkflow
- price-chart.test.cjs
- profileLabel and nameOrigin 角色名稱在地化
- Arena hearing workbench
- Graph and Arena ownership lookup
- json
- Cross-machine database union and conflict preservation
- source_tags.py
- docking.js
- Full-scope relations and usable time-aware evidence contract
- arena_assets.cjs
- HTTPTests
- mount
- document_pdf.py
- test_wiki_view_sync.py
- server.mjs
- showArticle
- verify.mjs
- arena_browser.cjs
- now
- arena.test.mjs
- store.py
- chat-research-bdd-bridge.mjs
- DocumentScenarios
- init
- validate_proposal
- explorer-ui.js
- test_glow_sync.cjs
- initializeGraph
- timeline.js
- ClassificationBatchTests
- Worker, stream and renderer dynamic boundaries
- time-lens.js
- mount
- mount
- graph-view.js
- rebuild
- forest.py
- test_presentation.cjs
- enqueue
- row
- render
- test_graph_view.cjs
- test_time_focus.cjs
- test_time_lens.cjs
- arena-shell.js
- arena-scene.js
- interaction.js
- Async language lifecycle
- attach
- test_exploration.cjs
- test_graph_performance.cjs
- test_interaction.cjs
- WikiNewsCatalogTests
- test_source_panel.cjs
- main
- test_dates.cjs
- restoreRuntime
- maintenance_rows
- Wiki progress and orbit · 新聞樹進度與鏡頭操作
- ref_node_fs
- browser_project_live.cjs
- renderTimeline
- initFloatingPanel
- guide.js
- time
- create
- ContextTests
- test_sticky.cjs
- test_stream.cjs
- arena-motion.js
- document_records.py
- Conditional Wiki graph synchronization and warm navigation
- ProjectWorkQueue
- StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout
- Host folder picker setup
- Main docs Pages publication
- do_POST
- test_search_draft.cjs
- view.js
- create
- initHeaderResize
- Element
- browser_live_research_availability.py
- skills/stocknexus-document-import/SKILL.md
- render
- WikiReferenceBDD
- arena.js
- wiki_data_audit.py
- argparse
- projects_dom.cjs
- documents.py
- .workspace
- i18n.js
- verify_wiki_design.py
- browser_live_interactions.py
- First Docker installation
- OperationGuideTests
- test_timeline.cjs
- chat_service.py
- openWiki
- Handler
- project_uploads_dom.cjs
- init
- initWindow
- create
- Historical L2 implementation proposal
- main
- mount
- specification
- Color
- main
- create
- main
- test_render_budget.cjs
- Vector
- .tree
- HTTP API ownership and operation contracts
- ../data/README.md
- Latest deployment verification 20261210
- main
- main
- references/bugfix-20261029-frontend-asset-startup.md
- Docker PDF extraction
- arena-models.js
- WikiResponsivenessTests
- create_server
- interface
- courtProps
- main
- main
- main
- main
- main
- LLM Wiki and 3D news screenshot strip
- main
- arena-characters.js
- wiki-retry-and-coverage.md
- document-shell.js
- News API and workbench reference
- Saved Chat and stopped annual research 20261120
- run_l1_bdd.sh
- benchmark_wiki_reads.py
- News 3D recovery without timeline fallback
- TerminalTests
- main
- Authorized smoke reset 20261109
- research_workbench_dom.cjs
- do_GET
- WikiHTTPTests
- News Graph rule-based relevance
- Document scope and unknown dates 20261204
- Fourteen stock annual batch 20261114
- L2 argument reading and Chat 20261110
- main
- document_scope_dom.cjs
- highlight
- renderMarkdown
- work
- Evidence-sealed Information Debate Arena
- Project document graph, L1 and L2 boundaries
- Arena character MIT license notices
- LXGW WenKai SIL Open Font License 1.1
- English README redirect
- main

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

## Communities (234 total, 49 thin omitted)

### Community 0 - "tempfile"
Cohesion: 0.10
Nodes (16): main(), main(), Browser, select_files(), generate(), main(), main(), main() (+8 more)

### Community 1 - "Projects"
Cohesion: 0.06
Nodes (18): differences(), HostFolders, Projects, PortableProjects, HostFolderBDD, SemanticProjects, wiki_run(), cancel() (+10 more)

### Community 2 - "storage_paths.py"
Cohesion: 0.12
Nodes (5): copy_verified(), copy_file(), load(), relocate(), StorageTests

### Community 3 - "browser_price_dock.py"
Cohesion: 0.54
Nodes (6): call(), click(), drag_to(), js(), rect(), wait()

### Community 4 - "hashlib"
Cohesion: 0.09
Nodes (19): UnixConnection, handle(), manifests(), service(), bookmarks(), extract_pdf(), identity(), merge_passages() (+11 more)

### Community 5 - "wiki-view.js"
Cohesion: 0.13
Nodes (24): alignedInstrument(), hasPendingEvidence(), hide(), inputDefinition(), jobProgress(), meter(), miningIcon(), nodeHeading() (+16 more)

### Community 6 - "service.mjs"
Cohesion: 0.04
Nodes (44): createDocumentSegmenter(), schema, createHistory(), fail(), modelCatalog(), readModels(), WIKI_DEFAULT_MODEL, hostFolders() (+36 more)

### Community 7 - "ref_node_assert"
Cohesion: 0.04
Nodes (22): Adaptive polling, idle readiness and stale replies, Project selection, uploads, file status, shared workers and graph exploration, fixture(), advance(), flush(), tick(), until(), a (+14 more)

### Community 8 - "WikiService"
Cohesion: 0.05
Nodes (20): WikiService, cached_market(), capture(), validate_proposal(), runner(), Reading journey BDD 計時與回歸測試, L2 research recovery, bilingual Chat, citations and stored context, Startup, storage, launchers and online merge (+12 more)

### Community 9 - "projects.js"
Cohesion: 0.07
Nodes (71): action(), api(), attach(), refresh(), baseEdgeColor(), bindPicker(), browseFolder(), changeViewPreferences() (+63 more)

### Community 10 - "Regression tests and acceptance records"
Cohesion: 0.08
Nodes (16): Architecture illustration provenance, Bilingual README architecture figures, Dated implementation and verification history, Versioned document collections and PDF preparation, Source grouping preserves node identities, Historical NVDA annual research controller handoff, Historical Project research pool and isolation contract, Historical integration of Project into the shared News workbench (+8 more)

### Community 11 - "spec/PROJECT_MAP.md"
Cohesion: 0.03
Nodes (54): ../docs/API.md, ../graphify-out/spec-graph.html, ../README.md, .atlas-storage.json, ai-dev-experience-preferences.md, API.md, ARCHITECTURE.md, arena.css (+46 more)

### Community 12 - "encode"
Cohesion: 0.09
Nodes (15): prune(), history_store(), ProjectResearch, instant(), load(), known(), membership(), record_membership() (+7 more)

### Community 13 - "classifier.py"
Cohesion: 0.13
Nodes (24): InvalidBatch, OversizeOpinion, process(), _save_progress(), _unresolved(), validate(), _validate_batch(), groups() (+16 more)

### Community 14 - "model.py"
Cohesion: 0.06
Nodes (23): relations_for(), build_relations(), _build_relations(), evaluate(), take(), _cached_relations(), deduplicate(), title_tokens() (+15 more)

### Community 15 - "project_graph.py"
Cohesion: 0.07
Nodes (22): Spec Graph HTML evidence-reading template, changed_sources(), display_hashes(), main(), maintain(), scan(), status(), atomic_write() (+14 more)

### Community 16 - "Store"
Cohesion: 0.07
Nodes (14): Batch, search_source(), contiguous(), dates(), Store, OfflineSearchTests, RegionTests, save() (+6 more)

### Community 17 - ".process"
Cohesion: 0.10
Nodes (15): compact_jobs(), settings(), ParallelTests, runner(), runner(), runner(), bridge(), runner() (+7 more)

### Community 18 - "docker_launch.py"
Cohesion: 0.11
Nodes (14): check_host_ready(), containers(), enable_tailscale(), json_run(), main(), marker_path(), merge_help(), preflight() (+6 more)

### Community 19 - "test_relation_settings.cjs"
Cohesion: 0.10
Nodes (27): evidence(), explain(), init(), apply(), busy(), cancel(), paint(), read() (+19 more)

### Community 20 - "arena-edition.js"
Cohesion: 0.24
Nodes (14): chart(), compose(), editorial(), filter(), illustration(), open(), publishable(), pulse() (+6 more)

### Community 21 - "Runtime startup, deployment and storage operations"
Cohesion: 0.08
Nodes (32): LANG, LC_ALL, run.sh script, usage(), Application architecture and module ownership, Graph and research calculation definitions, Article identity and distinct persistence lifecycles, Cross-feature behavior invariants (+24 more)

### Community 22 - "ref_node_assert"
Cohesion: 0.15
Nodes (17): packet, roles, run, seats, tmp, cameraKey(), clickBoard(), clickBook() (+9 more)

### Community 23 - "browser_wiki_timeline.py"
Cohesion: 0.18
Nodes (25): Workbench controls, timeline, price chart and workspace restoration, frame_click(), centered_glyph(), click(), docked_launchers(), drag(), key(), mouse() (+17 more)

### Community 24 - "research-view.js"
Cohesion: 0.10
Nodes (41): Arena keyboard and pointer dividers, announce(), apply(), bind(), bounds(), finish(), fit(), move() (+33 more)

### Community 25 - "os"
Cohesion: 0.12
Nodes (14): host_checks(), ensure_interpreter(), ancestor(), choose_path(), disk_candidates(), walk(), mountpoint(), save() (+6 more)

### Community 26 - "arena_user_journeys.cjs"
Cohesion: 0.12
Nodes (16): court(), helpers, journeys, navigation(), open(), output, recorder, root (+8 more)

### Community 27 - "launch.py"
Cohesion: 0.14
Nodes (16): configure_tailscale(), available(), candidates(), choose(), choose_port(), main(), make_server(), port_number() (+8 more)

### Community 28 - "app.js"
Cohesion: 0.05
Nodes (54): activeTrace, articles, autoQuerySymbol, basePayload, candidateTrace, categoryTrace, channelCatalog, channelDefinitions (+46 more)

### Community 29 - "Research"
Cohesion: 0.15
Nodes (5): Research, research_facets(), ResearchTests, runner(), runner()

### Community 30 - "build_arena_cosmos.py"
Cohesion: 0.14
Nodes (21): validate_price_focus(), apply_map(), maps(), uv_project(), box(), curve(), cylinder(), ellipsoid() (+13 more)

### Community 31 - "Wiki maintenance runtime"
Cohesion: 0.10
Nodes (7): Article aliases a1, a2 and citation scope, SQLite articles_by_capture index, L1 batch-local article and viewpoint references, Read-only evidence context x1, x2, Wiki maintenance runtime, New proposal node aliases n1, n2, Existing viewpoint aliases p1, p2

### Community 32 - "README.md"
Cohesion: 0.10
Nodes (9): docs/API.md, docs/media/stocknexus-architecture-en.png, skills/stocknexus-document-import/, spec/DATA_MERGE.md, spec/DOCUMENT_IMPORT.md, spec/PROJECT_MAP.md, spec/RESEARCH_LAYERS.md, spec/RUNTIME.md (+1 more)

### Community 33 - "digest"
Cohesion: 0.09
Nodes (25): build(), evidence(), extract(), news_snapshot(), ProjectCompiler, store_for(), atomic(), copy_content() (+17 more)

### Community 34 - "json"
Cohesion: 0.07
Nodes (19): handle(), snapshot(), main(), fingerprint(), citation_sources(), handle(), node_evidence_and_lineage(), folder_name() (+11 more)

### Community 35 - "proposal"
Cohesion: 0.10
Nodes (10): WikiTests, run(), all_types(), late(), run(), run(), run(), bad() (+2 more)

### Community 36 - "README.zh-TW.md"
Cohesion: 0.10
Nodes (8): docs/API.md, docs/media/stocknexus-architecture-zh-TW.png, skills/stocknexus-document-import/, spec/DATA_MERGE.md, spec/DOCUMENT_IMPORT.md, spec/PROJECT_MAP.md, spec/RESEARCH_LAYERS.md, spec/RUNTIME.md

### Community 37 - "load"
Cohesion: 0.06
Nodes (18): instant(), load(), measurements(), acquire(), Budget, fetch(), in_range(), massive_window() (+10 more)

### Community 38 - "arena.mjs"
Cohesion: 0.14
Nodes (38): asksForLookup(), bad(), ballot(), benches, createArena(), accessed(), cancel(), close() (+30 more)

### Community 39 - "openWiki"
Cohesion: 0.18
Nodes (24): activity(), applyState(), changeInputs(), clearStock(), dateSelectionChanged(), dirtySettings(), draftSettings(), instrumentChoices() (+16 more)

### Community 40 - "atlas"
Cohesion: 0.06
Nodes (34): build, cap_drop, environment, image, logging, ports, read_only, restart (+26 more)

### Community 41 - "document-preview.js"
Cohesion: 0.15
Nodes (32): activeDocument(), addExtracted(), changed(), extract(), follow(), jobRequest(), loadModels(), members() (+24 more)

### Community 42 - "workspace.py"
Cohesion: 0.26
Nodes (7): _ensure_state(), handle(), path(), read(), save(), Workspace autosave by section 工作區分區儲存, WorkspaceTests

### Community 43 - "GraphRepository"
Cohesion: 0.06
Nodes (36): _copy_rows(), GraphRepository, mark_stock(), migrate_graph(), assign(), query_key(), main(), main() (+28 more)

### Community 44 - ".store"
Cohesion: 0.19
Nodes (3): resolve(), ResearchWorkspaces, runner()

### Community 45 - "indexWikiReferences"
Cohesion: 0.38
Nodes (4): indexWikiReferences(), contextId(), register(), rewriteProposal()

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

### Community 50 - "server.py"
Cohesion: 0.04
Nodes (45): dispatch(), annotate(), _classification(), classify(), _classify(), definitions(), validate_custom(), version() (+37 more)

### Community 51 - ".plan"
Cohesion: 0.10
Nodes (15): check_target_count(), signature(), workload(), workload(), tree_coverage(), usage_summary(), 如何判讀進度, result() (+7 more)

### Community 52 - "re"
Cohesion: 0.11
Nodes (26): evidence_packet(), archived_sources(), include_news(), include_wiki(), source(), handle(), library(), news_book() (+18 more)

### Community 53 - "mount"
Cohesion: 0.24
Nodes (17): mount(), aim(), allowed(), cancel(), down(), dropPress(), end(), escape() (+9 more)

### Community 54 - "test_graph_failure.cjs"
Cohesion: 0.09
Nodes (6): context, Element, elements, get(), logs, stays3D()

### Community 55 - "ProjectWorkflow"
Cohesion: 0.11
Nodes (3): ProjectWorkflow, semantic(), delayed()

### Community 56 - "price-chart.test.cjs"
Cohesion: 0.15
Nodes (14): colors(), init(), align(), paint(), model(), zoom(), Wiki forest coverage uses complete target revisions, Shared time and price-chart viewport (+6 more)

### Community 57 - "profileLabel and nameOrigin 角色名稱在地化"
Cohesion: 0.32
Nodes (12): closeCloud(), cloudText(), expand(), makeCloud(), leave(), speech(), Support and opposition side placards, Arena speechLayer actor overlay (+4 more)

### Community 58 - "Arena hearing workbench"
Cohesion: 0.18
Nodes (16): boardCue · 場內操作箭頭, Arena gavel button and readiness, Hearing history stage controls, Hearing record 庭次紀錄, Arena hearing workbench, Live readiness and model cost 開庭條件與模型用量, Arena roundBoard hearing sign, seatAll · 全員入席 (+8 more)

### Community 59 - "Graph and Arena ownership lookup"
Cohesion: 0.18
Nodes (14): User-confirmed development preferences, Agent-Schedule · 共用工作、指派與驗收, Graphify-first access and legacy CodeGraph guide, Graph and Arena ownership lookup, Glass galaxy and direct character manipulation, Graph failure diagnosis and BDD, Explorable graph architecture method, Graph glow and rendering method (+6 more)

### Community 60 - "json"
Cohesion: 0.12
Nodes (38): ticker_name(), Graph, view_revision_triggers(), archive(), auto_row(), aux(), busy(), check_dependencies() (+30 more)

### Community 61 - "Cross-machine database union and conflict preservation"
Cohesion: 0.08
Nodes (26): Project multilevel exploration and Agent scope, Project shared worker pool, Document multilevel exploration and Agent context, Project-only L1 classification, Project L2 pinned news references, Project workbench and project dropdown, Document knowledge trees and per-file progress, Project host folder selection dialog (+18 more)

### Community 62 - "source_tags.py"
Cohesion: 0.16
Nodes (9): candidates(), terms(), key(), merge(), overlay(), parse(), validate(), score() (+1 more)

### Community 63 - "docking.js"
Cohesion: 0.13
Nodes (31): branch(), changed(), clear(), finish(), floatFromSlot(), hit(), init(), restore() (+23 more)

### Community 64 - "Full-scope relations and usable time-aware evidence contract"
Cohesion: 0.18
Nodes (8): BDD acceptance, Evidence and temporal projection, Evidence chain: quote fidelity, original support label, horizons, time and dependencies, Full-scope relations and usable, time-aware evidence, Full-scope relations and usable time-aware evidence contract, Interaction contract, Useful debate material, Validation evidence

### Community 65 - "arena_assets.cjs"
Cohesion: 0.09
Nodes (12): clock(), quality(), Arena acceptance from a clean Git checkout, Task resumption after dragging, camera orientation, occlusion, board, books and six character previews, Arena assets, HTTP delivery, shared geometry and seats, avatars, cwd, files (+4 more)

### Community 66 - "HTTPTests"
Cohesion: 0.17
Nodes (5): image(), script(), stylesheet(), HTTPTests, __init__()

### Community 67 - "mount"
Cohesion: 0.19
Nodes (24): mount(), attention(), contentVisibility(), fallback(), finish(), frame(), lift(), next() (+16 more)

### Community 68 - "document_pdf.py"
Cohesion: 0.25
Nodes (5): DocumentJobs, DocumentJobTests, bridge(), interrupted(), cancel_during_call()

### Community 70 - "server.mjs"
Cohesion: 0.13
Nodes (13): APP_DIRECTORY, createChatServer(), explainError(), HttpError, main(), openBrowser(), readJson(), sendJson() (+5 more)

### Community 71 - "showArticle"
Cohesion: 0.11
Nodes (33): acquireRoot(), act(), articleScope(), evidenceText(), graphSymbol(), publication(), publisher(), readingNav() (+25 more)

### Community 72 - "verify.mjs"
Cohesion: 0.15
Nodes (13): atlasFrame(), directionIndex(), positiveInteger(), sampleFrame(), stepHeading(), wrap(), clipToCss(), latestRequestGate() (+5 more)

### Community 73 - "arena_browser.cjs"
Cohesion: 0.16
Nodes (13): Arena Ledger report dialog, save(), paperHint · Read & save paper, build(), draw(), mount(), change(), paperPoint() (+5 more)

### Community 74 - "now"
Cohesion: 0.10
Nodes (26): edit(), seed(), save(), candidates(), complete(), enqueue(), material(), additional_sources() (+18 more)

### Community 75 - "arena.test.mjs"
Cohesion: 0.10
Nodes (22): accountEnv(), claudeAccess(), cliReply(), createArenaAdapters(), catalog(), turn(), exec, executable() (+14 more)

### Community 76 - "store.py"
Cohesion: 0.11
Nodes (14): inactive_nodes(), consolidate(), keywords(), same_proposition(), timestamp(), validate_lineage(), vix_sources(), candidates() (+6 more)

### Community 77 - "chat-research-bdd-bridge.mjs"
Cohesion: 0.12
Nodes (15): dependencies, @modelcontextprotocol/sdk@^1.27.1, @openai/codex@0.166.0, @openai/codex-sdk@0.166.0, engines, node, name, private (+7 more)

### Community 78 - "DocumentScenarios"
Cohesion: 0.14
Nodes (9): DocumentScenarios, revise(), thesis(), MemoryScenarios, corroborate(), revise(), repeat(), result() (+1 more)

### Community 79 - "init"
Cohesion: 0.14
Nodes (21): blend(), init(), bind(), changed(), describe(), fingerprint(), load(), observation() (+13 more)

### Community 80 - "validate_proposal"
Cohesion: 0.24
Nodes (5): WorkbenchTests, run(), run(), run(), run()

### Community 81 - "explorer-ui.js"
Cohesion: 0.14
Nodes (11): arrowStep(), fitPoint(), icon(), jsonTree(), field(), labelIcon(), pagedRows(), show() (+3 more)

### Community 82 - "test_glow_sync.cjs"
Cohesion: 0.11
Nodes (14): appearance(), attach(), draw(), renderWithGlow(), level(), settings(), first, settings (+6 more)

### Community 83 - "initializeGraph"
Cohesion: 0.15
Nodes (27): applyMode(), disposeGraph(), edgeKey(), fitNews(), highlightTarget(), initializeGraph(), isSeparate(), newsVisible() (+19 more)

### Community 84 - "timeline.js"
Cohesion: 0.21
Nodes (17): day(), density(), filter(), layout(), profileGain(), range(), relationPriority(), render() (+9 more)

### Community 85 - "ClassificationBatchTests"
Cohesion: 0.21
Nodes (8): classification_batch(), pack(), ClassificationBatchTests, runner(), runner(), runner(), succeed(), runner()

### Community 86 - "Worker, stream and renderer dynamic boundaries"
Cohesion: 0.13
Nodes (10): Arena book viewer and camera reset, create(), acquire(), trim(), Arena stock library and frozen hearing indexes, apply(), reconcile(), watch() (+2 more)

### Community 87 - "time-lens.js"
Cohesion: 0.25
Nodes (12): attach(), refresh(), render(), curve(), depthScale(), init(), begin(), change() (+4 more)

### Community 88 - "mount"
Cohesion: 0.24
Nodes (13): graph(), add(), addSource(), layout(), mount(), drawChat(), drawGalaxy(), flash() (+5 more)

### Community 89 - "mount"
Cohesion: 0.31
Nodes (17): mount(), api, connect(), message(), payload(), refreshHistory(), refreshLanguage(), refreshModels() (+9 more)

### Community 90 - "graph-view.js"
Cohesion: 0.17
Nodes (17): createTraceCache(), filterEdges(), groups(), headlineTerms(), mergeTags(), rankRoots(), relatedNews(), renderLimit() (+9 more)

### Community 91 - "rebuild"
Cohesion: 0.15
Nodes (27): acceptSearchGraph(), date(), el(), handleEvent(), loadSnapshots(), paintProgress(), rankKeyword(), rebuild() (+19 more)

### Community 92 - "forest.py"
Cohesion: 0.10
Nodes (23): adjacency_index(), explore(), filter_graph(), graph_input(), settings(), timeline(), trace(), select() (+15 more)

### Community 93 - "test_presentation.cjs"
Cohesion: 0.12
Nodes (14): camera, controls, ctl, data, g, graph, handlers, line (+6 more)

### Community 94 - "enqueue"
Cohesion: 0.15
Nodes (7): assignments(), enqueue(), enrich(), groups(), ClassifierTests, runner(), TaxonomyViewTests

### Community 95 - "row"
Cohesion: 0.13
Nodes (3): run(), MergeDataTests, PortableData

### Community 96 - "render"
Cohesion: 0.17
Nodes (20): focusRoot(), classificationStamp(), clearGalaxy(), combine(), focusGalaxy(), installGlow(), showEntry(), mountGraph() (+12 more)

### Community 97 - "test_graph_view.cjs"
Cohesion: 0.13
Nodes (14): annual, article(), before, both, dated(), hidden, payload, restored (+6 more)

### Community 98 - "test_time_focus.cjs"
Cohesion: 0.12
Nodes (13): bounds, container, defs, doc, filtered, focus, forest, opts (+5 more)

### Community 99 - "test_time_lens.cjs"
Cohesion: 0.08
Nodes (14): attached, camera, config, control, custom, dates, Element, els (+6 more)

### Community 100 - "arena-shell.js"
Cohesion: 0.21
Nodes (10): pane(), activate(), checkRevision(), fit(), leave(), markMode(), route(), updateLabel() (+2 more)

### Community 101 - "arena-scene.js"
Cohesion: 0.19
Nodes (11): evidence(), finishMaterials(), galaxy(), draw(), fit(), hideTip(), invalidate(), reset() (+3 more)

### Community 102 - "interaction.js"
Cohesion: 0.24
Nodes (13): adaptiveRadius(), attach(), down(), end(), location(), move(), pick(), project() (+5 more)

### Community 103 - "Async language lifecycle"
Cohesion: 0.15
Nodes (7): 2026-12-11 — Wiki 與四個主頁的非同步語系, Async language lifecycle, AtlasI18n, BDD 與驗證, lesson-20261106-language-runtime.md, 現行契約與修正, 症狀與原因

### Community 104 - "attach"
Cohesion: 0.40
Nodes (9): attach(), dispose(), fill(), finish(), prepare(), release(), restore(), createBatch() (+1 more)

### Community 105 - "test_exploration.cjs"
Cohesion: 0.13
Nodes (13): articles, before, edges, forest, form, layout, memory, path (+5 more)

### Community 106 - "test_graph_performance.cjs"
Cohesion: 0.07
Nodes (24): Reported isolated suites, 35 Chromium checks and one authorized model sample, calls, code, context, rows, before, cache, capped (+16 more)

### Community 107 - "test_interaction.cjs"
Cohesion: 0.13
Nodes (12): changes, controls, ctl, element, focus, graph, handlers, jobs (+4 more)

### Community 109 - "test_source_panel.cjs"
Cohesion: 0.18
Nodes (6): build(), before, {ui,$,drag}, expanded, f, memory

### Community 110 - "main"
Cohesion: 0.26
Nodes (4): Page, verify(), mouse(), on_node()

### Community 111 - "test_dates.cjs"
Cohesion: 0.26
Nodes (9): init(), bounds(), paint(), refresh(), setMode(), quickRange(), elements, now (+1 more)

### Community 112 - "restoreRuntime"
Cohesion: 0.52
Nodes (7): datesFromHandles(), lastYear(), lockDates(), preset(), restoreRuntime(), sliderLabel(), sliders()

### Community 113 - "maintenance_rows"
Cohesion: 0.18
Nodes (9): maintenance_rows(), representatives(), tree_failures(), BDD 驗收, Wiki 新聞樹的維護深度、處理速度與重試, 先快速維護，再補齊, 失敗處理與版本檢查, 如何讀工作量 (+1 more)

### Community 114 - "Wiki progress and orbit · 新聞樹進度與鏡頭操作"
Cohesion: 0.21
Nodes (9): fitVisible(), scheduleFit(), ForceGraph3D 鏡頭旋轉與單擊選取, LLM Wiki 新聞樹進度與 3D 視角, 本次已保存的分段, 文章覆蓋與新聞樹完成條件, Wiki progress and orbit · 新聞樹進度與鏡頭操作, 回歸驗收 (+1 more)

### Community 115 - "ref_node_fs"
Cohesion: 0.11
Nodes (9): createWikiTrace(), forms, out, root, preview, root, preview, root (+1 more)

### Community 116 - "browser_project_live.cjs"
Cohesion: 0.27
Nodes (7): openWiki(), reportPath, save(), snapshot(), start(), statePath, waitFor()

### Community 117 - "renderTimeline"
Cohesion: 0.14
Nodes (25): attachGraphBehaviors(), clearFocus(), clearGraphSelection(), displaySizeBounds(), focusTraceCache, layoutTimeBar(), positionPreview(), previewBucket() (+17 more)

### Community 118 - "initFloatingPanel"
Cohesion: 0.29
Nodes (13): initFloatingPanel(), activate(), constrain(), defaultPoint(), fold(), labels(), layout(), minimize() (+5 more)

### Community 119 - "guide.js"
Cohesion: 0.26
Nodes (11): English document and news dataflow navigation, English full-page and magnified-control tour, captures, flow(), languageLinks(), rectangle(), render(), route() (+3 more)

### Community 120 - "time"
Cohesion: 0.08
Nodes (18): main(), do_GET(), PDF import, pinned revisions and mixed document scope, main(), do_GET(), do_POST(), fill(), main() (+10 more)

### Community 121 - "create"
Cohesion: 0.33
Nodes (8): applyDelta(), create(), catalog(), graph(), snapshot(), remember(), share(), state()

### Community 123 - "test_sticky.cjs"
Cohesion: 0.17
Nodes (9): controls, ctl, emitted, focus, graph, handlers, idle, node (+1 more)

### Community 124 - "test_stream.cjs"
Cohesion: 0.07
Nodes (10): Background search identity follows the submitted ticker, article, context, data, document, Element, elements, get() (+2 more)

### Community 125 - "arena-motion.js"
Cohesion: 0.24
Nodes (6): heightAt(), initialLayout(), layout(), layoutSteps(), route(), safePlacement()

### Community 126 - "document_records.py"
Cohesion: 0.32
Nodes (8): node_id(), read_records(), slug(), string(), validate(), check_files(), check_hierarchy(), main()

### Community 127 - "Conditional Wiki graph synchronization and warm navigation"
Cohesion: 0.12
Nodes (5): summarize(), Conditional Wiki graph synchronization and warm navigation, Wiki execution tracing, TraceTests, runner()

### Community 129 - "StockNexus Wiki workbench: bilingual header, News and document modes, three-pane layout"
Cohesion: 0.10
Nodes (12): renderNewsContext(), Movable resizable source tools and time/price curve editor, Global evidence views and News 3D batch assets, Graph text search, Top N roots, source grouping and independent GPU display budget, News search form: ticker, UTC dates, Google/Yahoo/Massive and private key preferences, Relation controls separate exploration thresholds from rule recomputation, Snapshot/export controls and separate node/calculation/render/status counters, Timeline and 3D recovery interface retain news and relation access (+4 more)

### Community 131 - "Main docs Pages publication"
Cohesion: 0.22
Nodes (3): docs/.nojekyll, docs/.nojekyll, docs/.nojekyll

### Community 133 - "test_search_draft.cjs"
Cohesion: 0.33
Nodes (4): draft, memory, {$,range}, reloaded

### Community 134 - "view.js"
Cohesion: 0.51
Nodes (10): activeEdges(), button(), draw(), el(), evidence(), render(), scope(), search() (+2 more)

### Community 135 - "create"
Cohesion: 0.25
Nodes (6): create(), clear(), interval(), run(), schedule(), Live Wiki catalog refresh after CLI merge

### Community 136 - "initHeaderResize"
Cohesion: 0.16
Nodes (13): bindWindowDrag(), end(), travel(), frameBrand(), initHeaderResize(), finish(), fitRows(), refresh() (+5 more)

### Community 138 - "browser_live_research_availability.py"
Cohesion: 0.71
Nodes (5): call(), choose_stock(), click(), js(), wait()

### Community 140 - "render"
Cohesion: 0.20
Nodes (18): buttonAction(), categoryDetail(), chartTerms(), choices(), classificationChoices(), classificationTags(), classificationTerms(), filterTerm() (+10 more)

### Community 141 - "WikiReferenceBDD"
Cohesion: 0.17
Nodes (3): WikiBridgeError, runner(), WikiReferenceBDD

### Community 142 - "arena.js"
Cohesion: 0.15
Nodes (42): able(), activity(), adapterMenu(), admit(), api(), card(), checkAdapters(), citations() (+34 more)

### Community 143 - "wiki_data_audit.py"
Cohesion: 0.20
Nodes (6): audit(), citations(), fail(), read(), main(), WikiDataAuditTests

### Community 144 - "argparse"
Cohesion: 0.18
Nodes (8): quality_terms(), main(), main(), call(), click(), js(), measure(), wait()

### Community 145 - "projects_dom.cjs"
Cohesion: 0.29
Nodes (3): calls, dom, pending

### Community 146 - "documents.py"
Cohesion: 0.10
Nodes (20): active_nodes(), archive(), bind_source(), encode(), folder(), handle(), handle_bind(), handle_import() (+12 more)

### Community 148 - "i18n.js"
Cohesion: 0.36
Nodes (6): refresh(), setLanguage(), start(), t(), termLabel(), translateNode()

### Community 149 - "verify_wiki_design.py"
Cohesion: 0.15
Nodes (8): check(), main(), read(), Proposed bitemporal evidence and immutable forecast contract, November 4 read-only Temporal Wiki readiness audit, Temporal research implementation roadmap and evidence gates, Historical Temporal Wiki design validation evidence, Temporal Wiki research design

### Community 150 - "browser_live_interactions.py"
Cohesion: 0.56
Nodes (7): call(), check(), choose(), click(), js(), measure(), wait()

### Community 153 - "test_timeline.cjs"
Cohesion: 0.25
Nodes (6): byId, defs, filtered, result, view, zones

### Community 154 - "chat_service.py"
Cohesion: 0.33
Nodes (4): manage(), module_revision(), prerequisites(), ChatLauncherTests

### Community 155 - "openWiki"
Cohesion: 0.13
Nodes (22): act(), api(), browse(), defaultNewsSettings(), details(), evidenceChainDetails(), finishPriorityRead(), intervalBar() (+14 more)

### Community 156 - "Handler"
Cohesion: 0.06
Nodes (19): capabilities(), forget_key(), key_path(), load_key(), save_key(), validate_key(), origin(), sha() (+11 more)

### Community 157 - "project_uploads_dom.cjs"
Cohesion: 0.27
Nodes (7): Portable merge BDD acceptance, file(), fixture(), select(), start(), tick(), until()

### Community 158 - "init"
Cohesion: 0.27
Nodes (9): init(), finish(), limits(), persist(), refresh(), schedule(), set(), save() (+1 more)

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

### Community 163 - "mount"
Cohesion: 0.39
Nodes (6): mount(), action(), board(), changed(), home(), key()

### Community 164 - "specification"
Cohesion: 0.08
Nodes (17): handle(), local_peer(), loopback_origins(), rank_roots(), arr(), obj(), ref(), specification() (+9 more)

### Community 166 - "main"
Cohesion: 0.24
Nodes (7): main(), choose(), click(), do_GET(), evidence(), publish(), runner()

### Community 167 - "create"
Cohesion: 0.38
Nodes (5): create(), idle(), remember(), run(), tooltip()

### Community 170 - "main"
Cohesion: 0.57
Nodes (7): main(), call(), check(), click(), frame(), js(), settle()

### Community 171 - "test_render_budget.cjs"
Cohesion: 0.33
Nodes (5): articles, ids, payload, relations, slice

### Community 174 - "HTTP API ownership and operation contracts"
Cohesion: 0.13
Nodes (11): hide(), schedule(), show(), Read-only context resource routes, Cache-only research API skill, HTTP API ownership and operation contracts, Progressive Project publication API, Contextual Chat session and UI command architecture (+3 more)

### Community 177 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), drag(), js()

### Community 178 - "main"
Cohesion: 0.73
Nodes (6): main(), call(), check(), click(), js(), wait_for()

### Community 181 - "arena-models.js"
Cohesion: 0.28
Nodes (5): Shared Arena plush-character motion preview, actor(), characters(), contactShadow(), load()

### Community 184 - "interface"
Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 186 - "courtProps"
Cohesion: 0.28
Nodes (7): courtProps(), draw(), locate(), pin(), plaque(), paint(), strike()

### Community 187 - "main"
Cohesion: 0.80
Nodes (5): main(), call(), check(), click(), js()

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

### Community 192 - "LLM Wiki and 3D news screenshot strip"
Cohesion: 0.22
Nodes (5): dist/webui_1.png, dist/webui_2.png, LLM Wiki and 3D news screenshot strip, dist/webui_1.png, dist/webui_2.png

### Community 193 - "main"
Cohesion: 0.33
Nodes (8): main(), check(), click(), do_GET(), do_POST(), fill(), observe(), search()

### Community 194 - "arena-characters.js"
Cohesion: 0.43
Nodes (6): play(), render(), stop(), tick(), update(), wake()

### Community 195 - "wiki-retry-and-coverage.md"
Cohesion: 0.39
Nodes (5): 五分鐘處理速度與三段光帶, 新聞樹完整覆蓋率, 未完成新聞樹的原因與接續狀態, 橋接版本檢查與回合內短索引, 本輪工作量預覽與套用設定

### Community 196 - "document-shell.js"
Cohesion: 0.67
Nodes (6): hide(), mark(), mount(), selector(), show(), sync()

### Community 197 - "News API and workbench reference"
Cohesion: 0.50
Nodes (4): Self-hosted Swagger API documentation, News API and workbench reference, Source-provided tags separate from Channels and Wiki categories, Wiki frozen graph versions and root coverage

### Community 198 - "Saved Chat and stopped annual research 20261120"
Cohesion: 0.50
Nodes (4): Checkpoint limitation 20261116, NVDA annual acquisition 20261120, Saved Chat and stopped annual research 20261120, Three NVDA tree workers 20261120

### Community 200 - "run_l1_bdd.sh"
Cohesion: 0.67
Nodes (3): PYTHONPATH, run_group(), run_l1_bdd.sh script

### Community 201 - "benchmark_wiki_reads.py"
Cohesion: 0.38
Nodes (3): historical_module(), main(), measure()

### Community 202 - "News 3D recovery without timeline fallback"
Cohesion: 0.33
Nodes (4): references/bugfix-20261029-webgl-fallback.md, references/lesson-20261102-rendering-cache-settings.md, News 3D recovery without timeline fallback, WebGL diagnostics and retry

### Community 204 - "main"
Cohesion: 0.52
Nodes (7): main(), call(), check(), frame(), js(), mouse(), wait_for()

### Community 209 - "do_GET"
Cohesion: 0.67
Nodes (3): do_GET(), do_POST(), test_origin()

### Community 217 - "document_scope_dom.cjs"
Cohesion: 0.60
Nodes (4): fixture(), read(), tick(), until()

### Community 218 - "highlight"
Cohesion: 0.83
Nodes (3): clearEchoes(), highlight(), ringAt()

### Community 220 - "work"
Cohesion: 0.83
Nodes (3): emit(), work(), progress()

### Community 222 - "Evidence-sealed Information Debate Arena"
Cohesion: 0.15
Nodes (28): render(), awaiting_review · 評審尚未開始, Arena court, speech and evidence BDD, Evidence-sealed Information Debate Arena, Arena Ledger final report 議庭公報, Arena hearing API and persistence, BDD_SCENARIO=hearing · 恢復庭次與連按評審驗收, Hearing workflow 庭次流程 (+20 more)

## Knowledge Gaps
- **135 isolated node(s):** `LANG`, `LC_ALL`, `PYTHONPATH`, `Progressive Project publication API`, `Owner-scoped persistent Chat conversation history` (+130 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1243 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **49 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Evidence-sealed Information Debate Arena` connect `Evidence-sealed Information Debate Arena` to `arena-shell.js`, `arena.mjs`, `arena_browser.cjs`, `Regression tests and acceptance records`, `arena.js`, `ref_node_fs`, `re`, `Worker, stream and renderer dynamic boundaries`, `ref_node_assert`, `research-view.js`, `profileLabel and nameOrigin 角色名稱在地化`, `Arena hearing workbench`, `Graph and Arena ownership lookup`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Are the 27 inferred relationships involving `WikiService` (e.g. with `UnixConnection` and `Research`) actually correct?**
  _`WikiService` has 27 INFERRED edges - model-reasoned connections that need verification._
- **What connects `LANG`, `LC_ALL`, `PYTHONPATH` to the rest of the system?**
  _135 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `tempfile` be split into smaller, more focused modules?**
  _Cohesion score 0.10359408033826638 - nodes in this community are weakly interconnected._
- **Why does `Arena court, speech and evidence BDD` connect `Evidence-sealed Information Debate Arena` to `server.mjs`, `WikiService`, `test_graph_performance.cjs`, `arena.test.mjs`, `ref_node_assert`, `research-view.js`, `profileLabel and nameOrigin 角色名稱在地化`, `arena_user_journeys.cjs`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Should `Projects` be split into smaller, more focused modules?**
  _Cohesion score 0.059190031152647975 - nodes in this community are weakly interconnected._
- **Why does `Graph and Arena ownership lookup` connect `Graph and Arena ownership lookup` to `digest`, `wiki-view.js`, `WikiService`, `document-preview.js`, `Regression tests and acceptance records`, `store.py`, `project_graph.py`, `Worker, stream and renderer dynamic boundaries`, `Evidence-sealed Information Debate Arena`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._