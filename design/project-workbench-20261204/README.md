# Project native workbench verification — December 4, 2026

The 13 user browser comments and three confirmed decisions are implemented in the native main-page workbench. [Contract and U01–U14 BDD](../../spec/references/project-workbench-revision.md).

## Verification boundary

Tests use real Python services, HTTP, SQLite and isolated Chromium; external inference is deterministic fixture data. No production PDF was sent to a model. These checks establish state transitions, evidence validation, concurrency, original preservation and isolation. They do not measure real-model semantic recall or interpretation quality, nor cross-browser rendering.

## Passed checks

- 158-test backend regression: Project / document import / PDF / background jobs / independent mixed workspaces / document-to-L1 / research / Wiki / workspace / server / context API. Intentional failure-path logs are expected.
- Final Project-specific run: 23 passing tests (overlaps the broad suite). It additionally covers fresh L2 after graph reads, temporary rate-limit retry and news-only temporal edges. Invalid quotes cannot publish; late cancellation responses retain the complete head; restarts require explicit resumption; copied/corrupt originals repair from the selected source; duplicate folders and non-catalog DBs are rejected.
- 33 Node tests: model gate, semantic adapter, Project Chat identity/history, existing Chat/Wiki/model routing/history/research/database, document segmentation and workbench events. One separate Project DOM journey verifies A→B late-response isolation, radio drafts/source restoration, no automatic AI, and global language.
- 7 Project Chromium checkpoints: native radio/folder selection with seven PDFs; parallel live trees/source reader/Chat; explicit top-level Wiki L1 then L2; latest news mixed without stock writes; frozen incremental updates and next batch; cancellation/late-result/retry; reopening with source restoration and responsive English. The main page contains no Project iframe or duplicate language selector. Only external models are fixtures.
- 5 legacy Chromium checkpoints: independent legacy import, background work across tabs, document-only Wiki, mixed stock/document Wiki, reviewed import without implicit stock binding. Legacy remains a direct route, not a visible advanced-management link in Projects.

## BDD mapping

| Requirements | Primary executable evidence |
| --- | --- |
| U01–U03 | `tests/projects_dom.cjs`, `tests/research_workbench_dom.cjs`, browser checkpoints 1, 3, 7 |
| U04–U05 | `tests/test_project_folders.py`, `tests/test_projects.py`, `tests/test_projects_http.py`, browser 4–5 |
| U06–U09 | `tests/test_project_semantics.py`, `tests/project-semantic.test.mjs`, browser 2, 5–6 |
| U10–U12 | `tests/test_project_semantics.py`, browser 3–5; quotation validation is tested, genuine semantic quality is not claimed |
| U13–U14 | `tests/chat-project.test.mjs`, `tests/projects_dom.cjs`, `tests/test_project_semantics.py` |

## Storage and deployment

`data-before.json` is a fresh pre-deployment logical SQLite baseline, not the earlier release's baseline. `project-before.json` records the existing failed job and seven original files. Deployment verification is appended after the actual service update. Private semantic generations and Wiki snapshots support atomic publication but have no user-facing versions. Internal artifact cleanup is not implemented.

## Evidence files

[Machine-readable checks](checks.json) · [Project browser report](browser/report.json) · [legacy report](legacy/report.json) · [live browser](live-browser.json).

[Seven-PDF native workbench](browser/02-parallel-document-trees-sources-and-shared-chat.png) · [explicit L1/L2](browser/03-explicit-top-wiki-l1-then-l2-isolated-to-project.png) · [production Project pending state](live-project.png).

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=tests:. python3 -m unittest -q test_project_semantics test_project_folders test_projects test_projects_http
node --test tests/project-semantic.test.mjs tests/chat-project.test.mjs
NODE_PATH=/tmp/stocknexus-document-bdd/node_modules node tests/projects_dom.cjs
PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=tests:. python3 tests/browser_projects.py
PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=tests:. python3 tests/browser_research_workbench.py
python3 spec/scripts/verify_docs.py
```

Node execution used 24.22.3; jsdom 31.0.1 was available outside the repository under `/tmp`. Chromium execution needs local sockets and an isolated browser profile. No new repository dependencies were installed for this revision.

## Final deployment outcome

`./run.sh up --non-interactive --tailscale off` completed with one healthy container. Image: `sha256:192f6fd064e5ac2af770e70d083fc31c986a190a466b43ba80dc2033db2aabbf`. The host bridge reloaded its updated modules. [Deployment record](deployment.json).

All 14 protected news/document/stock-Wiki logical SQLite fingerprints match the fresh baseline. All seven source files, copied files and immutable originals match their recorded hashes (33,401,269 bytes total). The prior failed real job remains unchanged; no new semantic job or paid inference was started.

The live browser read verified eight served asset hashes, correct saved Project selection, the single global language control, native host folder browsing, seven pending files, worker auto/max 7, same-Project top-level Wiki and zero runtime errors. Its read-only guard blocked one ordinary workspace autosave; it observed no Project write/model requests. The empty graph correctly asks the user to choose a model and start processing; it does not claim that actual PDF semantic results have been generated.
