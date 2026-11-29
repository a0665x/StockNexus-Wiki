# Arena interaction recovery

This revision fixes four reported regressions on the latency release: fallback character rows flashing during News/Arena entry, lifted actors stopping at furniture, resolution remaining low after interaction, and sprites becoming edge-on from above. [Behavior contract and root causes](../../../spec/references/arena-interaction-recovery.md) · [CodeGraph lookup paths](../../../spec/codegraph/QUERIES.md).

## Reproductions and fixes

| Reproduction | Before | After |
| --- | --- | --- |
| Delay the environment GLB, fill nine seats, switch News → Arena | Nine visible fallback figures before the first 3D frame | Zero fallback figures; a genuine GLB failure still restores nine usable native seats |
| Physically drag over the left desk with pointer capture | Actor stops near `(-6.00, -2.06)` although the pointer targets `(-8.2, 0)` | Held preview reaches the pointer; release selects a clear landing with a route back through occupied seats |
| Release near a desk, then resume navigation | A valid `(-5.78, 0)` landing rounds into the blocked `(-6, 0)` grid cell and yields no route | Precise and snapped positions must both be clear; left/right and empty/full seating cases complete the return |
| Slow active frames, then idle | Resolution scale stays at 0.55 | Idle samples restore 1 after 700 ms; pause/board editing/reduced motion restore immediately |
| Render the actual actor texture from front, steep and overhead cameras | 4,987 / 661 / 0 visible pixels | 4,999 / 4,999 / 4,999; the actor's world heading remains unchanged |

The pointer test uses real Chromium capture/raycast events with production motion and spatial modules, without a WebGL renderer; it isolates the furniture-boundary defect from GPU resizing. The full scene suite separately covers interrupted jobs, queued events, reserve return, both-side admission and reviewer admission. A bounded review found the grid-landing defect; its regression failed before the shared-snap fix and passes afterward. The follow-up review reports it resolved.

Characters still use the selected eight-direction image slices. Elevation-aware orientation prevents the visible thin edge; this is **not** a new solid character mesh, nor an authored top-down body texture. Normal actor depth testing remains enabled; only a carried actor draws above furniture. No geometry or image asset has changed, and no new inference or data import is needed.

## Verification

Commands and current status live in [TESTING](../../../spec/TESTING.md). Minimal reproduction logs are retained here; fixture captures are labeled separately from production captures. Hardware FPS, production INP and a whole-app memory-leak audit are outside these measurements. A stable iframe/model identity during repeated switching establishes reuse in that scenario, not universal absence of leaks.

The previous latency release and archive hashes remain documented in [the latency deployment](../latency/deployment.json). This revision's exact image, served bytes, preserved records and production acceptance are recorded separately after deployment.
