# Shared source and spec graph

2026-12-10 user decision: **Graphify-first**. The shared lookup index is
`graphify-out/graph.json`; `graph.html` is its interactive view and
`GRAPH_REPORT.md` records analysis. Existing `codegraph.json` and the ignored
local CodeGraph database are retained, but are not refreshed by this workflow.

## Scope and evidence

Use the separately installed `graphifyy` 0.9.110 tool environment, not the app's
Python environment. Index first-party code, tests, README, CONTEXT and spec
documents. `dist/` is authored frontend source here: Graphify otherwise skips it
as a build directory, so **all scans and structural updates use
`scripts/project_graph.py`**. This applies one in-process directory exception;
it does not modify the installed package. `.graphifyignore` still excludes
vendor bundles, data, PDFs, media, worktrees, local settings, design captures,
generated dataflow HTML and the conversation capture.

Code uses deterministic AST extraction; documents use host-agent semantic
extraction with explicit full-file line coverage. Graph edges distinguish
EXTRACTED, INFERRED and AMBIGUOUS. An inferred connection is a lead to inspect,
not proof that the program implements a requirement. HTML/script boundaries,
CSS layout and dynamic callbacks still need source and browser checks. CSS is
not parsed into AST nodes by this extractor; its content hashes are recorded as
`display_source_sha256`. Changes remain `display_review` pending until their
layout and related spec have been checked and that snapshot explicitly refreshed.

The build records source hashes, extractor version, base Git commit, modified
files, scope, coverage and health diagnostics in `build-info.json` and
`manifest.json`. All committed paths are repository-relative. Do not commit
machine interpreter paths, transient chunks or cache directories. No watcher,
hook, external model provider or cloud sync is enabled by this setup.

## Start a change

```sh
python scripts/project_graph.py status
python scripts/project_graph.py query 'Arena side placards' --budget 1200
python scripts/project_graph.py query 'Project multilevel exploration Agent scope' --budget 1200
```

Status compares content bytes, including edits with unchanged timestamps.
Changed code checks `ast_hash`; changed documents check `semantic_hash`.
New, removed and excluded files invalidate freshness. Query/path/explain refuse
a stale graph rather than quietly using it. After a clone, paths resolve against
that checkout; no local `.graphify_python` file is trusted or executed.

Choose one feature in `spec/PROJECT_MAP.md`, use the graph's English symbol or
bilingual concept labels when a Chinese query has no matches, then read the
returned source location and test. Typical output budget is 1200 tokens. Use a
scoped `rg` fallback with an explicit stale/missing-index note if refreshing is
unavailable; absence of a graph node does not prove absence of functionality.

## Refresh after a completed code/spec batch

```sh
python scripts/project_graph.py update
python scripts/project_graph.py status
```

`update` refreshes structural evidence only. It must preserve untouched semantic
nodes and must not certify edited Markdown as semantically refreshed. If
semantic files remain pending, run the Graphify skill's host-agent incremental
extraction/coverage/cache/replace pipeline for those files using this script's
`scan()` function for detection. No API key is needed. Validate every chunk and
actual file hash before merging; do not mark unread or truncated files complete.
Prune intentional deletions through the tool's documented merge process and
review a shrink warning before overriding it.

After both tiers are fresh, regenerate HTML with
`python scripts/project_graph.py export html`, verify one changed symbol and one
changed spec concept, and commit the shared artifacts with the source change.
Build cost and retrieval cost are separate. The upstream benchmark estimates
retrieval context reduction; it is not a measurement of session tokens saved.
Host-agent token usage is recorded as unavailable when the host does not expose it.

## Spec reconciliation and BDD

The initial pass reads all in-scope documents, then verifies suspected conflicts
against current implementation. It corrects current routing and stale claims
about News timeline fallback, Project progressive publication and L2 eligibility,
Wiki polling, parallel slots, deadlines and segment checkpoints. Historical
`L2_Archirecture/` proposals and dated release evidence remain historical; reading
a spec is not end-to-end verification of every behavior it describes.

Evidence owners: `dist/app.js` and `graph-view.js` (News rendering),
`dist/adaptive-poll.js` and `wiki-view.js` (polling),
`news_atlas/projects.py` and `project_compile.py` (published Project L1),
`news_atlas/wiki/parallel.py` and `store.py` (checkpoints), `chat/wiki.mjs`
(model deadlines). Arena signs are specified in `spec/DEBATE_ARENA.md`.

| Given / When | Expected | Verification |
| --- | --- | --- |
| A document changes but its timestamp is preserved | Semantic status is stale | `tests/test_project_graph.py` |
| Only AST hash advances for an edited document | Semantic status stays stale | same test |
| Source is added, deleted or excluded | Pending work is reported | same test |
| A fresh manifest is cloned at a different path | Relative paths still verify | same test |
| A scan includes authored dist and vendor/data | Authored source included; vendor/data excluded | scan integration test |
| Code and spec are both fresh | Bounded symbol and concept queries return grounded paths | build verification |
| Browser cannot create WebGL | Native Arena signs can be checked; do not claim a real 3D frame was tested | browser evidence |
