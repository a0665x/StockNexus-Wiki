# Arena latency tuning — November 29, 2026

The user approved the latency plan after glass deployment `96c3715`. This changes timing, scheduling and incremental delivery while preserving the selected scene, real stock evidence, sealed hearings and task-resuming drag.

## Measured problem and resulting behavior

- The previous frame clamp discarded elapsed time: at 10 FPS a ten-second journey covered 8 world units, versus 16 at 30/60 FPS. Fixed 60 Hz simulation now covers 16 at all three rates, including corners; presentation interpolates at higher refresh rates. Hidden/paused time resets, and a single long stall contributes at most 250 ms. [Raw fixture measurements](measurements.json).
- A 160-node force layout occupied the main thread for about a second. The popup now presents initial positions immediately and refines them in a Web Worker. The last eight inactive completed layouts are reusable by stock, archived run/version, book/filter and topology. Closing the last unfinished view cancels its work; a current preview's request timestamp does not invalidate unchanged data.
- Unsupported/failed workers use the same layout generator, yielding between iterations. A real browser regression caught boosted `scheduler.yield()` continuations starving ordinary timer tasks; the fallback now also yields through a timer task. During the 160-node fixture, the UI serviced 95 timer pulses with a worker and 92 with the fallback. These counts establish event-loop opportunities, not an INP or FPS score.
- Sustained slow active frames lower the canvas resolution scale in bounded steps to a minimum of 0.55. Recovery is gradual; idle gaps do not count as slow active frames. Geometry, UI text and selected assets are unchanged. Pressed actors receive immediate visual feedback.
- Persisted hearing updates stream as an initial snapshot and revisioned patches. The browser batches presentation per frame and retains unchanged source/turn DOM, focus and expanded details in both languages. Unsupported/interrupted streams fall back to polling; reopening resynchronizes. Disconnecting a viewer does not cancel model work. Cancellation delivers all final running-turn settlements before closing the stream.

## Behavior-based acceptance

| Given / when | Expected result and executable coverage |
| --- | --- |
| The same route runs at 10/30/60 FPS, or 120 Hz presentation | Same elapsed-time travel; interpolated presentation; no hidden-tab leap — `tests/arena_performance.test.cjs`. |
| A 160-source book opens, selection changes and it reopens | UI tasks continue; selection survives refinement; no new layout for identical data — `tests/arena_latency.cjs`. |
| Worker creation fails, or a view closes during layout | Yielding fallback preserves positions; cancelled jobs cannot update a stale view — latency browser and performance tests. |
| Stock switches away/back, data version or filter changes | Unchanged data reuses positions; other scopes recompute — `tests/arena_ui.cjs` and performance tests. |
| A hearing saves a turn, disconnects, reconnects or cancels remotely | Real HTTP stream flushes promptly, revisions apply, final turn events arrive, no viewer-driven cancellation — `tests/arena.test.mjs`, `tests/test_arena_stream.py`, latency browser. |
| English source details are expanded and a turn updates | Unchanged DOM identity, focus and open state survive — UI regression. |
| Actors are lifted mid-task, returned to reserve and readmitted on either side or as judges | Original task, profile and sealed archive remain intact — full browser suite and production drop suite. |

Before deployment: **43 Node tests, 43 Python tests, nine full browser groups and three targeted latency browser groups passed**. The six focused performance tests also passed after the yielding-fallback fix. Commands are recorded in [TESTING](../../../spec/TESTING.md). The two bounded, read-only reviews checked the approved spec and repository standards; cancellation settlement, preview cache identity, interpolation, translated DOM reuse and archive-action labeling findings were fixed and rechecked.

Modern Web Guidance `2026_11_16-268fb9ea`, guide `performance`, informed separating UI updates from heavy computations and using `scheduler.yield()` with a fallback. The real browser regression adds the ordinary-task handoff needed for this workload.

## Deployment and limits

Deployment verification is pending until `./run.sh up --non-interactive` and the two read-only production suites complete. The deployed image, exact served hashes and unchanged TSLA/NVDA record hashes will be recorded alongside this report.

No new paid inference or data import is part of this change. These tests do not establish hardware GPU FPS, database cache-hit rates, production INP percentiles or faster LLM inference. Further tuning should use a real-device frame/long-task recording while orbiting and dragging; only attribute delays to DB or providers after separately timing their requests. The lower backing resolution trades some scene sharpness for responsiveness under load.
