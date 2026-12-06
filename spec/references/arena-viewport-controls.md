# Arena viewports, navigation and hearing controls — 2026-11-29

2026-12-05 override: the visible product is **資訊辯論場 / Information Debate Arena**. Remove on-screen camera presets/zoom/direction controls, character-animation gallery/pause buttons and gesture hints. Preserve native orbit/pan/zoom, direct board and actor picking, reduced-motion preference and keyboard access. `editTopic` is now only the WebGL fallback; tests use physical board clicks through `helpers/arena-input.cjs`. [Evidence and boundaries](../../design/workbench-interactions-20261205/README.md).

This contract covers the five follow-up defects reported after the interaction-recovery release. The requested branch remains `llm_debate_arena`. Actual deployment and evidence belong in [CURRENT_STATE](../CURRENT_STATE.md), not inferred from a local edit.

## Graph isolation

News and Wiki retain separate graph instances, data, controls and cameras while Arena is visible. Loading another stock in the background must not fit a camera around unrendered nodes. The reproduced News camera distance was 22.62 while its later settled graph extended over 120 units vertically. The old 1-second fit timer ran while the simulation was paused; Wiki also fit while its panel was hidden. This was a renderer lifecycle error, not evidence of DB cache corruption.

`dist/app.js` owns `newsFitPending`, `newsVisible`, `fitNews`, and `resumeNews`. Fit only while visible; reheat a pending initial layout on return and fit its settled bounds. User controls cancel pending fitting. `dist/wiki-view.js` owns `fitPending`, `scheduleFit`, `fitVisible`, `resumeGraph`, and its independent runtime. `arena-shell.js` suspends/resumes Wiki and keeps the same iframe. Selecting an already loaded stock preserves its graph rather than resetting it.

Camera persistence has `viewportVersion: 3`. Older stored camera values (including briefly deployed v2) are recalibrated once; source data, stock, filters and other preferences remain. Pending layout saves a null camera, so a previous stock's camera cannot survive a partial workspace merge. Subsequent saved cameras and same-stock in-memory round trips remain intact. The Arena background `selectInstrument` path restores a valid saved Wiki camera after loading, even when the foreground `openWiki` later sees an unchanged stock. Do not change node sizes to compensate for a camera fitted to a collapsed layout.

The first actual 800-node TSLA acceptance exposed a second race: ForceGraph invokes `onEngineStop` before copying layout coordinates into mesh positions. Its `getGraphBbox` reads `matrixWorld`, so a visible fit still measured the old origin bounds (±7.27) and stored a camera distance of 28.45 for a graph radius of 168.37. `scheduleFit` waits one animation frame, checks the current stock/filter and visibility again, then `fitVisible` updates world matrices before fitting. An initial fit keeps the layout pending; only its settled fit clears it. Valid restored cameras and user interaction cancel automatic fitting. Both views reheat a pending simulation before resuming: ForceGraph resume synchronously ticks, so reversing that order can queue an obsolete settled callback. The dense regression expires the hidden cooldown while retaining 70 simulation ticks, and requires both initial and settled fits.

Acceptance: [arena_graph_restore.cjs](../../tests/arena_graph_restore.cjs) runs the real News/Wiki renderers, asserts no hidden fit, checks settled graph framing and preserves the user's camera through a round trip. `ARENA_DENSE_WIKI=1` also covers 800 nodes with an expired hidden layout. [arena_production_views.cjs](../../tests/arena_production_views.cjs) checks actual TSLA graph bounds after deployment. [arena_workbench.cjs](../../tests/arena_workbench.cjs) covers genuine stock/language synchronization.

## Connected landings and closer framing

The old `safePlacement` checked free space and grid snapping but could choose an isolated outer aisle. It now accepts an optional destination and floods the reachable half-unit grid once. Drops choose the nearest clear point in that connected component, or restore the original position if the destination is temporarily unavailable. Held movement remains unconstrained by furniture. `finish/resume` retains home, exact task, dwell progress and queued events.

`design/arena-cosmos-v4/layout.json` owns desk X, the four `deskRows`, and camera framing. The Blender builder, generated `arena-layout.js`, mesh geometry, light pools and navigation obstacles consume it together. Wider furniture separation does not create invisible old obstacles. Glass galaxy, three risers, larger archive stacks, no main-scene edges and the selected six footless forms remain.

[arena_motion.test.cjs](../../tests/arena_motion.test.cjs) covers 125 outer drop cases across both sides and a reviewer with other seats occupied. [arena_atelier.cjs](../../tests/arena_atelier.cjs) covers physical pickup, archive-to-draft, both-side admission, reserve return, mid-task resumption and queued events.

Seat controls are screen-positioned rather than anchored to a projected 3D point with inverse label offsets. The **角色席位** control exposes a stable, keyboard-accessible list on desktop and mobile. This keeps the planner's configuration reachable when a camera crosses its projection or furniture occludes the model. Natural physical occlusion still exists; this does not make characters solid 3D meshes or draw them through furniture. Eight orbit angles and both planner dialogs are checked in [arena_revision.cjs](../../tests/arena_revision.cjs).

## Agents and provider catalogs

Click **我的代理人** to edit its model, appearance and prompt directly, then save to reserve. Saving a library template does not rewrite already seated or archived profiles. Drag a saved agent to a side, or save/select it and use an admission button. Seat dialogs still configure that specific draft seat; archived dialogs explain reuse for the next discussion.

Codex and Ollama use native select controls containing the complete Arena catalog, without prefix filtering by a prefilled datalist value. Providers that accept manual model IDs have an explicit separate input. `arena-adapters.mjs` obtains the unfiltered Codex catalog; the Wiki model restriction remains confined to `chat/service.mjs`'s Wiki path. Ollama metadata is read by the host bridge, reached by Docker through the existing bridge route, not through container-local localhost.

Read-only live inspection found 10 Codex model IDs and 6 Ollama names, matching the host `/api/tags`. `/api/show` reports `completion` even for the model named `qwen3-embedding:latest`, so do not infer capability solely from its name. Catalog availability does not promise every model is loaded or runnable within memory. No inference is required to edit a profile or verify a catalog.

## Progress and activity window

`arena-progress.js` renders a labeled native progress element from persisted turn statuses. It reports the current preparation/round/review stage, finished items, failed or stopped items, and running seats. Review denominator is the actual admitted jury count. It is a count of completed work items, not an estimated percentage of token-generation time. Cancelling at `phase=awaiting_review` retains 4/4 finished rounds and shows the stopped status; it must not regress to 0/2 regroup work. The four discussion rounds retain each side's public statements and exact citations. Individual findings appear only when verdict records exist; no intermediate winner is fabricated.

`arena-panels.js` owns the nonmodal **法庭事件** window using shared `AtlasUI.bindWindowDrag` and `AtlasFloatingResize`. Its existing event-log node moves out of the right sidebar. The user can reopen/minimize, drag with pointer capture, move with arrow keys, resize by edges or keyboard, and reset position. Geometry persists locally and reclamps after viewport changes. Other scene controls remain usable while it is open. Escape or the visible close button returns focus to the opener. All new public controls are bilingual.

New modules must be in both `arena.html` and `server.py`'s explicit static routes. Unit tests alone do not prove browser reachability. [arena_controls.cjs](../../tests/arena_controls.cjs) verifies model editing and real progress semantics; [arena_revision.cjs](../../tests/arena_revision.cjs) verifies actual pointer/keyboard/window behavior without model calls.
