# News-selected Wiki and explicit L1 document inputs — 2026-12-05

Contract and ownership: [unified source plan](../../spec/references/unified-wiki-source-plan.md). Tests use isolated HTTP, SQLite and Chromium; only external model boundaries are fixtures. Production inference was not started by these tests.

- Python: 58 cases pass across Project semantics/storage/HTTP, research workspaces, document import/PDF/L1 and API schema.
- DOM: 5 input/identity/race cases, 3 shell/workspace/task cases and the Project interaction runner pass. No implicit inference on navigation; source dropdown nodes survive background reads.
- Chromium: 10 cache/News-entry checks, 9 identity checks, [8 Project checkpoints](project-checkpoints.json), [5 collection/mixed checkpoints](collection-checkpoints.json). Project journey includes actual pointer/key input, news opt-in/out at L1, stale-L2 blocking, independent document graph and 420px English view. Cache tests simulate the confirmed-News boundary; they are not full provider searches.
- Full `browser_research.py` passes: blocking-stock navigation and draft recovery, availability outage/recovery, pinned research snapshots, stock switching, and desktop/mobile overflow. Its native select helper now sends real virtual key codes.
- Initial collection assertions observed a partial L1 publication; the final test waits for both document and news evidence. Background-tab screenshot timeout was corrected by foregrounding the capture target. Final collection journey exits 0.

Screenshots of the News default, Wiki news selection and document view at 420px were reviewed. Screenshots remain local and are excluded from the Git handoff; the JSON checkpoints above are included.

The broader single-renderer Project/Wiki merger, per-file exclusions and integrated upload remain pending. The legacy `#project-wiki` renderer is still used for a selected Project. This is not acceptance of all 13 unified-UI scenarios or real-model semantic quality. Deployment status is in [CURRENT_STATE](../../spec/CURRENT_STATE.md).
