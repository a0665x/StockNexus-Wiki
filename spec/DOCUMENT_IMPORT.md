# Document collections and graph import

Entry: [PROJECT_MAP](PROJECT_MAP.md). Source baseline: `llm_wiki` at `228f6a7`, checked on 2026-11-20 (Asia/Taipei). Current runtime and verification evidence belong in [CURRENT_STATE](CURRENT_STATE.md) and [TESTING](TESTING.md).

Current scope/time contract (December 4): [separate source stores, mixed research, unknown dates and misuse BDD](references/document-scope-and-time.md). This supersedes the December 3 behavior in which company tags implicitly created stock bindings. Existing saved bindings are retained; no migration or background reprocessing is triggered by this source change.

Working-tree follow-up on the same date adds optional link rationales, a blank-filename label fallback and the missing-metadata/content-link acceptance cases below. These changes are not yet committed or deployed.

## Purpose and boundary

Customers can upload PDFs directly or import an agent-prepared UTF-8 `records.jsonl`. Both routes preserve versioned document trees without requiring a stock ticker or publication date. The PDF workflow below was added on December 3, 2026.

The document workspace at `/documents` stores each collection independently. Enter a stock such as `NASDAQ:NVDA` at import, or bind an existing source under **來源**. The graph visibility checkbox only controls display. Binding adds original passages to that stock’s global incremental L1 maintenance. Import, preview and binding require no model call. Agent-authored claims retain their attribution and pinned references in the document workspace.

```mermaid
flowchart LR
  Input[Customer article or folder] --> Agent[External agent / converter]
  Agent --> Export[Validated records.jsonl]
  Export --> Preview[Preview without writes]
  Preview --> Import[Explicit import]
  Import --> Store[(Collection documents.sqlite3)]
  Store --> View[Document outline and 3D graph]
```

## User journey

1. Give the agent the complete [document import skill folder](../skills/stocknexus-document-import/SKILL.md) and one file or a folder. A path is sufficient; defaults are collection `my_research` and source `manuals`.
2. The bundled converter handles UTF-8 `.md` and `.txt`, preserving folder and heading ancestry. The web form also accepts one or more PDFs through the preparation workflow below. Word, HTML, CSV and scanned PDFs requiring OCR need external extraction into the same record contract. The agent must report unreadable or skipped files.
3. Validate the final export with the bundled validator. For updates or references to existing records, also preview against the actual target collection.
4. Open **Import research documents** on the homepage or go to `/documents`. Select `records.jsonl`. The form uses Traditional Chinese. The second button below the file picker previews the changes. The first imports the file and opens the graph.
5. Select a collection and one or more sources. Browse the hierarchy or click a graph node for original text, location and citations. Use the layer filter for documents, L1 or L2. A revision-pinned citation opens the saved historical text even after its target changes.

For stock maintenance, choose the global source scope and the ordinary incremental update. The document bar counts each nonempty original passage revision once across all publication dates. The menu below it shows the saved outcome and Wiki version. An old or undated interview can trigger a review on its own. A changed section creates a new revision. Reimporting identical normalized records preserves their existing revision and review credit. Sources are bound independently for each stock.

A document job freezes its inputs at preview. An enabled watcher can pick up later imports after the active job finishes. Each cited quote links to its precise section revision and character range. Only bound document, section and note text supplies primary evidence. An imported claim can point to an older original via a revision-pinned citation when that original source is also bound. Publication date, import time and stock binding time are distinct. Legacy records without import timestamps use binding time for stock availability.

If 3D is unavailable, browse the document outline.

## Multiple articles, missing metadata and graph distance

A collection contains multiple document trees in one graph. Sources can be enabled together. Each document is a node; headings become section nodes linked by containment. An unsectioned article remains one document node with its original body. Articles with no supported links remain visible as disconnected nodes or components.

The converter uses the filename stem as the display title, falling back to `Untitled document` if the stem is blank. Original article titles and dates are not required. The exported record still needs a non-empty `title`; the agent fills that label before validation. Duplicate titles are allowed because identity comes from source/ID, not title or date. When the publication date is missing or null, the details panel marks it as unknown.

The user confirmed that the skill should read content and produce supported cross-article links. The deterministic converter supplies hierarchy only. The agent then identifies concrete shared subjects, citations, supporting/opposing statements or documented revisions, and emits explicit `links` with a short `rationale`. The portable skill owns the relation-selection rules and missing-metadata workflow. Relationship validity and JSONL compatibility can be tested structurally; the factual quality of an agent's reasoning still requires checking against the actual source text.

The Web UI uses the bundled renderer's D3 force layout (link, charge and center forces) and passes node IDs and explicit edges. It does not compute embeddings, title similarity, chronological separation or weighted semantic distances. Edge types affect labels/colors, not a configured semantic length. Nearby nodes are not necessarily similar, and connected nodes have no fixed pixel separation. Source/layer filtering rebuilds the visible graph, so layout may move. Coordinates are not part of the persisted document contract.

Click a node to read its link reasons and follow targets. The page labels the layout meaning. Existing links without reasons remain valid; newly agent-authored content links should explain their textual basis. The optional `rationale` field is a non-empty string of up to 2000 characters, saved with the record revision and rendered as literal text. It requires the updated server schema; older importers reject unknown fields, so validate against the target version before handoff.

## Ownership and persistence

| Concern | Owner / contract |
| --- | --- |
| Record validation | [document_records.py](../skills/stocknexus-document-import/scripts/document_records.py), shared by the server and portable agent bundle |
| File conversion and deliverable validation | [convert_folder.py](../skills/stocknexus-document-import/scripts/convert_folder.py), [validate_export.py](../skills/stocknexus-document-import/scripts/validate_export.py) |
| Import, revisions, catalog and reads | [news_atlas/documents.py](../news_atlas/documents.py) |
| HTTP routing and assets | [server.py](../server.py), [dist/documents.html](../dist/documents.html), [dist/documents.js](../dist/documents.js) |
| CLI / explicit data directory | [scripts/import_documents.py](../scripts/import_documents.py) |
| API schema | [news_atlas/openapi.py](../news_atlas/openapi.py), also served at `/openapi.json` |

Storage is `<data-root>/graph/<collection>/documents.sqlite3`, with normalized import archives at `<data-root>/graph/<collection>/imports/<source>/<sha256>.jsonl`. It is separate from stock `news-atlas.sqlite3` and `llm_wiki/<ticker>/wiki.sqlite3`.

- Identity is collection + source + stable node ID. Identical content is unchanged; changed content appends a revision. Older revisions remain readable. Omitting a node from a later batch does not delete it.
- Kinds: `folder`, `document`, `section`, `passage`, `note`, `claim`. Parent IDs describe containment within a source. Explicit links are `cites`, `supports`, `contradicts`, `updates`, `related`; cross-source links stay within the collection.
- Claims require `L1` or `L2` and at least one citation pinned to a revision; L2 also requires a research question. These checks establish structural validity, not factual correctness.
- Unknown dates remain absent/null. Paths are relative locators, not filesystem upload destinations. Original files stay with the user; JSONL stores the extracted content and locations.
- Missing parents, cycles, conflicting duplicate IDs, invalid paths and unresolved link revisions are rejected. Preview makes no persistent document writes. Accepted revisions are committed in one SQLite transaction.
- Reuse IDs across updates. Moving a file or renaming headings can change converter-generated IDs; reconcile them with the previous export if identity must remain stable.

## HTTP and CLI

`GET /api/documents` lists collections and source counts. Add `collection` and optional `source` for current nodes. A historical lookup requires all of `collection`, `source`, `id`, `revision`. Missing collections/revisions return 404.

`POST /api/documents/import?collection=my_research&source=manuals&mode=preview` accepts the raw JSONL body with `Content-Type: application/x-ndjson`. Change mode to `apply` to write. Reports include `added`, `updated`, `unchanged`, `duplicate_lines` and `undated`. Add optional `instrument=NASDAQ:NVDA` to bind on apply. Use `POST /api/documents/bind?collection=my_research&source=manuals&instrument=NASDAQ:NVDA` for an existing source. The web limit is 32 MiB; oversized bodies return 413. Both document reads and writes use the existing allowed-host/same-origin guard.

From the repository root, against the same data directory as the server:

```bash
python3 scripts/import_documents.py --collection my_research --source manuals --input records.jsonl --data-dir /path/to/server-data --dry-run
python3 scripts/import_documents.py --collection my_research --source manuals --input records.jsonl --data-dir /path/to/server-data
```

The CLI is the route for larger exports. Reimporting JSONL into the chosen target is the supported document transfer workflow; the stock DB merge workflow is a separate contract in [DATA_MERGE](DATA_MERGE.md).

## Local readiness and acceptance

Python 3.10+ and the standard library are sufficient for this backend. Frontend assets are served directly; no npm build is needed for the document page. Docker includes the shared record schema in its image, so updating the checkout alone does not update a running container. Use `./run.sh up` to rebuild when ready to update the service; `restart` alone does not rebuild. Account for any active Wiki work before replacing the runtime; see [RUNTIME](RUNTIME.md).

The acceptance scenario is: a user previews a valid export without writing, imports it, reads its hierarchy/graph, retries without duplicates, updates a source, follows an old revision citation, filters sources/layers and reloads without losing persisted data. Invalid input must leave accepted records intact.

Run `python3 -m unittest discover -s tests -p test_document_import.py -v` for conversion, validation and storage boundaries. Run `/usr/bin/python3 tests/browser_documents.py` for the real HTTP/Chromium journey using temporary data. The latter needs Chromium and the existing `websocket-client` test dependency. It does not start a Wiki worker or use production data. See [TESTING](TESTING.md) for the actual results and unverified cases.


## PDF preparation and semantic editing — December 3, 2026

The form accepts multiple PDF files or one JSONL export. PDF upload first opens a draft. Apply publishes the complete edited batch in the existing SQLite transaction. JSONL preview retains its previous behavior.

- Poppler extracts page blocks and bookmarks. Typography supplies heading candidates when bookmarks are absent. Paragraph records contain exact extracted text and character spans with PDF page and block numbers. A document node and its section nodes organize the tree and have `evidence=false`.
- The preview provides chapter selection, original PDF links, title/topic/instrument editing, split at the text cursor, merge with the following passage, undo, publication date and reporting-period fields. IndexedDB saves the draft per collection/source for reopening. Download exports the current JSONL.
- AI semantic grouping uses the existing signed-in Chat bridge and a selected catalog model. Processing runs within each chapter in bounded batches. The model returns group boundaries, descriptive titles, topics and instrument tags. The host requires ordered complete coverage and reconstructs original text and spans. Source prose never comes from the model response. Completed batches persist for stop/retry. Titles and company assignments need user review.
- Pages with sparse text or invalid glyph mappings are listed for checking against the original. The parser does not perform OCR or recover numeric values from chart images. A page with broken chart fonts can still contain readable body text.
- The graph opens at chapter granularity after PDF import. Users can expand a chapter, select passage granularity, and search company identifiers, topics or text. Matching topic tags suggest passages in other documents. A user can inspect them and save an explained `related` link. Existing `supports`, `contradicts`, `cites` and `updates` links retain their semantics.

Original PDF bytes are stored by SHA-256 at `graph/<collection>/originals/<sha256>.pdf` during preparation. A draft therefore saves its source file before publishing any graph nodes. Retried uploads reuse the file. JSONL exports contain its digest and locations, while transferring the original PDF to another installation remains a separate file operation. Original reads use the allowed same-origin guard and PDF page anchors.

A generated document's `members` manifest lists its active section and passage IDs. A replacement includes all listed members and valid ancestry. Omitted historical members remain in the revision store and become hidden from current graph and L1 inputs. Explicit pinned citations still resolve. Ordinary legacy imports without a manifest retain their previous additive behavior. Stable unchanged paragraphs retain their revision and original PDF provenance across file revisions when their content and locations match.

Passages may carry `instruments` and `topics`. These tags never create stock bindings on import. Only an explicit import `instrument` or source-bind action authorizes existing stock L1 to read that source; within that binding, L1 filters tagged passages by stock. An explicit empty instrument list excludes a passage from stock L1. Legacy untagged records follow an existing whole-source binding. Explicit collection Wikis still include all selected original passages regardless of company tags. Root document dates and author/report-period metadata accompany passage evidence. L1 counts logical passages, unknown publication dates and independent documents separately. Container nodes with `evidence=false` contribute no duplicate primary text.

New record fields are `original_sha256`, `members`, `author`, `reporting_period`, `instruments`, `topics`, `evidence` and `extraction`. Locator adds `page_end` and `spans`, where each span records positive page/block numbers and a Unicode code-point start/end range in the exact stored text. Existing record fields remain valid.

Runtime owners are [PDF extraction](../news_atlas/document_pdf.py), [processing endpoints](../news_atlas/document_processing.py), [draft editor](../dist/document-preview.js), [semantic model adapter](../chat/document-segmentation.mjs), [document storage](../news_atlas/documents.py) and [L1 evidence](../news_atlas/wiki/document_evidence.py). Docker installs `poppler-utils`; direct Python execution requires that OS package. The backend and Chat bridge must both load the updated source to use semantic grouping.

API additions are `POST /api/documents/prepare`, `POST /api/documents/segment`, `POST /api/documents/cancel`, `GET /api/documents/models`, and `GET /api/documents/original`. The served OpenAPI contract describes upload limits and payloads. The existing import endpoint publishes the draft.

Verification uses [PDF regression tests](../tests/test_document_pdf.py), [semantic bridge tests](../tests/document-segmentation.test.mjs), and the extended [browser journey](../tests/browser_documents.py). Current execution evidence and environmental blockers are recorded in TESTING.


## Independent document workbench and mixed Wikis — December 3, 2026

The shared mode bar exposes News graph, custom document graph, Wiki and Arena. The custom document iframe remains mounted on view changes; hiding it pauses only its renderer. Its upload/draft controls are removed from the News sidebar. Mode targets are approximately 1.2 times their previous size. The global header lists active News search/edge/save operations, Wiki and L2 jobs across stores, document preparation, Arena hearings and Chat replies. Compact rows rotate vertically; hover/focus and reduced-motion preferences stop automatic rotation. Read failures are distinguished from an empty queue. UI task state uses bilingual status codes, not translated source content.

PDF upload defaults to server-side semantic jobs. Preview-only still makes no model call. `DocumentJobs` persists the draft and progress under `data/private/document-jobs.sqlite3`, queues distinct files within the same collection/source, rejects overlapping active drafts and runs a serial worker. Each successful batch checkpoints exact original passages and regenerated manifests. Polling with `since` returns a compact unchanged response instead of retransmitting full PDFs. Closing a preview or switching views never cancels the worker. Service startup marks previously running work interrupted; the user can resume it without replaying completed groups. Queued work remains queued. Cancellation discards late model output; archived jobs remain stored but leave the active list. Import remains explicit. A locally edited draft is not overwritten by an older server checkpoint when reopened.

Wiki inputs are an optional real stock and one explicit document collection, which can contain multiple documents/sources. Their ordered definition is immutable and hashes to `RESEARCH:<20 uppercase hex>`. Research Wikis use `llm_wiki/research_<hash>/wiki.sqlite3` and store `research_inputs` metadata. The same selection resolves the same Wiki; a different combination has separate nodes, versions, jobs and coverage. Existing stock-only paths are unchanged. Selection does not call a model or physically merge databases. The UI displays stock/collection labels rather than requiring a synthetic ticker from users.

Explicit collection selection includes current evidence from all its sources regardless of inferred stock tags, with pinned historical citations still available. It never implicitly includes another collection. Legacy stock-only bindings retain per-passage stock filtering. A mixed Wiki reads the selected stock's real News database and selected documents; a document-only Wiki never creates a News/price DB for the internal research identifier. Model prompts receive the actual research definition and preserve author/company/period scope. Arena receives only the real stock when switching from a mixed Wiki. The selected document/mixed Wiki survives ordinary view switches.

New endpoints are `GET/POST /api/documents/jobs`, `POST /api/documents/job-cancel`, `POST /api/documents/job-archive`, `GET /api/tasks` and `POST /api/wiki/workspace`. All share the existing local same-origin access rules. There is no public upload endpoint or new credential mechanism.

Owners: [background document jobs](../news_atlas/document_jobs.py), [task summaries](../news_atlas/background_tasks.py), [Wiki input identities](../news_atlas/wiki/workspaces.py), [document shell](../dist/document-shell.js), [task readout](../dist/background-tasks.js), [document language controls](../dist/documents-i18n.js), [research regression tests](../tests/test_research_workspaces.py), [job recovery tests](../tests/test_document_jobs.py), [DOM event tests](../tests/research_workbench_dom.cjs), and [integrated browser journey](../tests/browser_research_workbench.py).
