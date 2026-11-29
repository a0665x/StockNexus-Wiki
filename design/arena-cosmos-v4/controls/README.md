# Viewport and hearing controls evidence

[Contract and root causes](../../../spec/references/arena-viewport-controls.md) · [Current deployment](../../../spec/CURRENT_STATE.md) · [Commands](../../../spec/TESTING.md) · [CodeGraph owners](../../../spec/codegraph/QUERIES.md).

Implementation `dcf7b81` is deployed through `./run.sh up --non-interactive`. [Deployment proof](deployment.json) records the healthy image, 42 served frontend hashes, two matching backend files, unchanged TSLA/NVDA archive hashes, and 10 Codex / 6 Ollama model IDs. [Preflight](preflight.json) found no active jobs or enabled Wiki maintenance. No new model calls or data import were used for acceptance.

| Acceptance | Evidence |
| --- | --- |
| 50 Node cases, including connected landings, models and progress | [node.txt](node.txt) |
| 37 Python cases; final v3 workspace rerun has 6 cases | [python.txt](python.txt), [workspace-v3.txt](workspace-v3.txt) |
| Original dense expired-layout failure and final regression | [camera-red.txt](camera-red.txt), [graph-dense.txt](graph-dense.txt) |
| Small graph, custom saved camera and legacy recovery | [graph-restore.txt](graph-restore.txt) |
| Full 3D scene and isolated workbench | [scene.txt](scene.txt), [workbench.txt](workbench.txt) |
| Planner orbit controls and floating window | [controls.txt](controls.txt) |
| Actual TSLA News/Wiki 800-node camera bounds | [production-views.txt](production-views.txt), [measurements](actual-viewports.json) |
| Deployed language, model editing, progress, window and deep-link reload | [production.txt](production.txt) |
| Actual pro/con/judge pickup → reserve → admission | [production-drop.txt](production-drop.txt) |
| Independent bounded reviews and resolved follow-up | [review.md](review.md) |

Actual deployed captures: [closer scene](runtime-scene.png), [workbench](runtime-workbench.png), [overhead](runtime-overhead.png), [News](runtime-news.png), [Wiki](runtime-wiki.png). They contain the existing TSLA evidence, not seeded production data. The archive remains sealed; choose **沿用本庭配置** to alter seating for a new discussion.

The first actual-data viewport test failed after the small fixture passed. ForceGraph used stale world matrices at engine-stop; the dense regression now expires a hidden cooldown while retaining 70 ticks and requires initial plus settled fits. Both views reheat before resume. The final deployed data test passes, and an earlier read-only frontend-override [probe](actual-data-probe.txt) independently checked the corrected source before deployment.

These checks verify behavior on Chromium/SwiftShader, not hardware FPS or every browser. The selected directional character slices and actual 3D furniture remain. Natural occlusion is preserved; configuration has a stable native entry. Long English blackboard text can still break mid-word in the captured archived topic and remains a typography follow-up. A chained production command was interrupted with SIGTERM; all final production commands were run separately to completion.
