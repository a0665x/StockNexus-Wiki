# Wiki read latency evidence — 2026-12-04

Scope: Wiki navigation/control readiness, saved-knowledge cache invalidation and top-of-page read tasks. No production model execution or deployment. [Contract and root causes](../../spec/references/bugfix-20261204-wiki-read-latency.md).

- [Production read-only baseline](live-before.json): GET timings and response byte counts, no news text.
- [Same-snapshot comparison](nvda-benchmark.json): old/new knowledge hashes agree; 2,640.85 → 2.10 ms after an unrelated job heartbeat. First graph assembly 2,873.56 → 2,144.36 ms; payload unchanged. Not an end-to-end performance claim.
- [Original disabled-control reproduction](readiness-before.txt): previous JS served over fixture HTTP; the graph is deliberately held after current status arrives.
- [Seven actual-click checkpoints](browser-readiness.json): measured waits, expected behavior, observed labels, enabled state, instrument and request log. Screenshots `1-readiness.png` through `7-readiness.png` correspond in order. Fixture status/model publication and delayed response gates are test setup; tab/continue actions use CDP mouse input. Models never call production providers.
- [Ten existing navigation checks](cache-regression.txt): read-only prefetch, warm content while status held, delta/unchanged, pinned version, stock switching, late replies and absent Wiki. These existing tests use UI APIs/DOM actions rather than the new physical-click method.
- [Validation summary](validation.json): 115 distinct Python cases, one Node cache suite, syntax checks. One HTTP case was first denied a localhost socket in sandbox; its permitted isolated rerun passed. Existing ResourceWarnings are not new passing criteria.
- [Runtime boundary](runtime-boundary.json): the production NVDA Wiki was running and research queued; served JS differs from checkout. This batch deliberately did not restart or interrupt them. The prior Project/PDF fixes also remain undeployed.

## Reproduce

```bash
PYTHONPATH=.:tests python tests/benchmark_wiki_reads.py data/llm_wiki/NVDA/wiki.sqlite3 --instrument NASDAQ:NVDA --baseline-ref d6a667f --output /tmp/wiki-benchmark.json
PYTHONPATH=/tmp/stocknexus-bdd-deps:tests:. python tests/browser_wiki_readiness.py --report-dir /tmp/wiki-readiness
PYTHONPATH=/tmp/stocknexus-bdd-deps:tests:. python tests/browser_wiki_cache.py
PYTHONPATH=tests:. python -m unittest -q test_wiki_view_sync test_wiki test_wiki_http test_wiki_workbench test_research test_merge_data
PYTHONPATH=tests:. python -m unittest -q test_wiki_responsiveness test_wiki_classifier test_wiki_taxonomy_view test_wiki_taxonomy_upgrade
node --test tests/wiki-cache.test.mjs
node --check dist/wiki-view.js
node --check dist/background-tasks.js
python spec/scripts/verify_docs.py
git diff --check
```

Chromium, Python `websocket-client`, and localhost listening permission are required for browser tests. `/tmp/stocknexus-bdd-deps` is this machine's isolated dependency location, not a repository dependency. The benchmark opens its source read-only and uses SQLite backup; modifications and migrations are confined to the disposable copy. Do not use a file copy of a live WAL database.

## Remaining measurements

Cold 16.8 MB graph JSON, large compact job/config data, and initial GPU/layout responsiveness still deserve profiling. Partial branch retrieval should use pinned snapshot identity and preserve exact inference scope. No solid 3D mesh, Arena visual change, new DB engine, generalized task scheduler or paid inference performance claim is part of this batch.
