# Full-scope relations and usable, time-aware evidence

User decision (2026-12-10): GPU budgets must not shrink the search or relation
universe. Preserve early usable results. Separate attributable reporting from
unsupported interpretation so Wiki can supply debate material without claiming
that a chain of reasoning is independent evidence.

## Interaction contract

- News text search continues to scan all currently loaded, selected articles.
  This is not an automatic search of every stock DB or an extra provider fetch.
- New relation jobs use `collection` scope: the full selected source/date
  universe. First compute up to 160 priority/recent articles, then the complete
  scope. This first-result budget is independent of the GPU setting.
- Full computation can proceed during pointer interaction. Paints wait for a
  pause; only the latest pending paint is retained. Completed source groups
  become usable before the final cross-source result. Cancelled/stale responses
  cannot overwrite a new selection. GPU changes never restart the job.
- Full completion uses the existing date-window rules, neighbour limits and
  persistent pair cache. “Complete” means the configured rules ran over the
  selected universe; it does not mean every pair has a meaningful semantic edge.
- Collection requests admit up to 50,000 distinct news items (three provider
  copies); excess is an explicit range error, never silent sampling. Legacy
  `view` requests retain their 2,400 limit. Partial/legacy snapshots are not
  treated as complete collection results. Snapshot cache entries record scope.
- Display counts and computation status remain distinct. Global neighbours of a
  selected root receive display priority even if initially offscreen.

## Evidence and temporal projection

`news_atlas/wiki/grounding.py` reads immutable originals, revisions, source
status events and dependency edges. No model calls, provider reads, migrations
or history rewrites occur during this projection.

Each opinion exposes `evidence_chain`: exact-quote verification, original model
support label, applicable horizon, publication/knowledge times, assumptions,
specific missing evidence, update/conflict links and changed dependencies.
Quote verification is not a truth score. A legacy `insufficient` label is never
automatically upgraded because its quote exists.

- `current`: no recorded revision/dependency invalidation; not a truth claim.
- `superseded`: a recorded UPDATES successor exists.
- `disputed`: recorded CONTRADICTS evidence exists; keep both positions.
- `needs_review`: a source changed/was withdrawn/left the current Project, or a
  transitive premise is affected. Cycles terminate. Known dependency edges are
  traversed without a depth cap; this does not discover unrecorded dependencies.

Historical `as_of`/version reads exclude later knowledge and status events.
Project membership changes append knowledge-time events. Removing a file retires
its opinions and dependents from current graph/counts/classification/compiler
context, while retaining immutable nodes/edges for historical reads. Reasserting
an identical proposition with new active citations gets a separate recorded ID.
Legacy generations with no membership event at a historical cutoff are explicitly
unknown, not silently treated as today's membership. Existing saved L2 runs remain
readable. Deleted nodes in already-published legacy generations are not recreated.
Different-period news never replaces an old opinion solely because it is newer.
The applicability horizon remains source/model text, not an invented event date.
New L2 evidence excludes changed dependent interpretations, preserves contrary
current evidence, and refuses future publications even as background. Existing
live refresh/epoch handling and immutable pinned runs remain in effect.

## Useful debate material

New L1 proposals separately provide quote-fit `support_reason` and concrete
`missing_evidence`; business/price impact keeps its existing rationale. Narrow
overbroad propositions to attributable observations or conditional arguments.
The L2 prompt evaluates sufficiency per branch, retaining usable reporting when
another branch lacks support. It still cannot invent a missing observation.

Wiki details expose the chain and links back to premises/counterevidence. Arena
receives the same chain and marks changed L2 premises. `source_only` permits
attributed original reporting, not endorsement of its interpretation;
`historical_only` cannot be reused as an established current conclusion.
L2 claim type, assumptions and invalidating conditions survive both automatic and
explicit Arena evidence selection. New L1 publication records `wiki-extract-v10`;
the version change alone does not enqueue reprocessing of existing articles.

Limitations: no autonomous web fact-checker, full-text acquisition, automatic
publisher correction feed, or unlimited paid reasoning loop. New articles with
different IDs still need semantic comparison. Existing opinions are improved
only through explicit L1 review/new authorized work; read-time annotations do
not rewrite their stored labels. L2 retains its separate bounded evidence pack
(20 primary selections plus contrary neighbours up to 24, and a size budget).

## BDD acceptance

| ID | Given / When | Then |
| --- | --- | --- |
| G01 | 2,601 news, GPU 100 → 1,200 | Both jobs have the same full relation universe/key; selected-first preview ≤160 |
| G02 | Pointer held while global job runs | Full work starts; paint waits; preview usable before completion |
| G03 | Cancel or change scope during a delayed response | Old result never revives/overwrites the current job |
| G04 | Multiple provider groups | Completed groups stream before final cross-source completion |
| G05 | Reopen full/partial/legacy snapshot | Only a matching completed collection is reused; partial/legacy resumes |
| E01 | A quoted report with legacy insufficient impact label | Quote is verified; old label stays; debate role is source-only |
| E02 | A source correction or UPDATES affects a premise | Transitive dependents need review; new L2 excludes stale interpretations |
| E03 | Inspect a cutoff before the correction | Original evidence and interpretation state remain reproducible |
| E04 | New report about a different period | No automatic replacement or conflict solely from time order |
| E05 | Recorded contradiction and dependency cycle | Opposing evidence survives; dependency traversal terminates |
| E06 | Future publication with background enabled | Future evidence is excluded |
| E07 | Open Wiki node in either language | Chain, quote status, applicable time and clickable premise links appear |
| E08 | Send Wiki/L2 to Arena | Quote-fit, conditional use and changed-premise warnings survive in the packet |
| E09 | Official Project update removes/replaces files | Current graph/count/classification/context exclude retired material; historical opinions and saved L2 survive |
| E10 | Retry an empty replacement L1 with the same proposition text | A newly supported assertion stays visible without overwriting the retired original |

## Validation evidence

- Isolated Python suites cover membership/removal/retry, date boundaries, source
  corrections, dependencies, Wiki, L2 and Arena. Node/DOM suites cover the shared
  scope, deferred paints, bilingual chain details and existing workbench modes.
- Real Chromium fixture: 35 checks with 5,637 synthetic news items and a GPU
  budget of 800, including selected-root scope, cancellation, camera stability,
  interaction holds, settings and snapshots. No live DB or provider was used.
- User explicitly authorized one isolated `gpt-6.1-sol` call with two archived
  GOOGL titles/source summaries. The updated compiler returned one attributable
  report and one conditional inference, both with specific open checks and
  Traditional Chinese/English output. Host validation verified all four quotes
  exactly and attached two source-support edges. Inputs/outputs stay in temporary
  local storage, not the repository or production DB. This validates schema,
  citation fidelity and the sample's framing, not independent financial truth,
  a whole-corpus quality rate, or a full real-model debate.

Validation commands: `node tests/test_global_relation_scope.cjs`,
`node tests/test_progressive_relations.cjs`,
`PYTHONPATH=.:tests python -m unittest test_evidence_chain test_view_relations`,
`PYTHONPATH=.:tests python tests/browser_view_relations.py`.
