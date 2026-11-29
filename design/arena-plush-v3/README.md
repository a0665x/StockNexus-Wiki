# P-series clothed plush animation — November 29, 2026

**最新校正（2026-11-29）：** 使用者已要求取消衣著及腳，改用漂移／跳躍與更精緻銀河場景；[v4 樣板與互動契約](../arena-cosmos-v4/README.md) 等待選樣。本目錄仍是正式服務使用的歷史資產，不再代表下一版外觀需求。D01 已由 [B 系列林間研究小院](../arena-woodland/README.md) 取代。

The user selected [this six-character cast](cast-concept.png), then explicitly rejected the procedural conversion because its feet were too large and its design had drifted. The current deliverable uses **reference-generated transparent sprites moving through the existing D01 3D scene**. These are 3D-rendered image slices, not new volumetric character GLBs. D01 remains an actual mesh environment. [Live character preview](http://127.0.0.1:8765/arena/characters) · [Forum](http://127.0.0.1:8765/arena).

![Actual atlas playback preview](runtime-preview.png)

## Selected cast

| ID / saved appearance | Shape and retained outfit | Runtime atlas |
| --- | --- | --- |
| P01 / round | Wide round plush, mint kerchief, cream pouch | [PNG](../../dist/arena-models/plush-round-atlas.png) |
| P02 / egg | Upright oval, mint/cream gradient, lavender cape | [PNG](../../dist/arena-models/plush-egg-atlas.png) |
| P03 / triangle | Rounded triangular body, navy apron, notebook pocket | [PNG](../../dist/arena-models/plush-triangle-atlas.png) |
| P04A / pillow | Centered rounded square, cream vest, lavender bow tie | [PNG](../../dist/arena-models/plush-pillow-atlas.png) |
| P04B / cloud | Symmetrical cloud, navy cape, cream collar, gold star | [PNG](../../dist/arena-models/plush-cloud-atlas.png) |
| P04C / pear | Upright pear, cream scarf, rose pouch | [PNG](../../dist/arena-models/plush-pear-atlas.png) |

All six have small tucked feet, expressive dark eyes with highlights, and short clothing. Button eyes and the leaning P04 bean are superseded. Appearance is selectable and saved independently of a seat's duty, runtime, model and credentials. Historical runs without the optional appearance field receive deterministic defaults spanning the cast.

## Frames, source and reproducibility

Each character has **32 frames**: four phases for each of eight rows: Idle, WalkFront, WalkRight, WalkBack, WalkLeft, Read, Talk, Drag. Six atlases contain **192 frames** total. Each PNG is RGBA, 1024 × 2048; cells are 256 × 256 with a shared foot pivot at (128,232). The application chooses one of four walking directions relative to the camera. Landing is a brief scale settle of the idle frame, not a separately generated action.

- [Frame rectangles, source hashes and pivots](../../dist/arena-models/plush-slices.json).
- [Full generation prompts](sprite-prompts.json), [alpha cleanup prompts and output origins](sprite-cleanup.json). All twelve sprite-generation/cleanup calls used the **built-in image_gen tool**, not the API/CLI. The original selected image was supplied as the identity reference for every character.
- Final generated source PNGs are in [sprites/](sprites/). Original dimensions vary, including the taller pillow sheet; do not assume square source cells.
- [Packaging script](../../scripts/prepare_arena_sprites.cjs) crops each cell, finds the main connected alpha component for its anchor, and packs it without redrawing clothing, changing colors or increasing feet. One scale per character prevents view-dependent size changes. It needs Node, Playwright and Chromium for Canvas decoding, not an image-generation key.

```bash
NODE_PATH=/tmp/arena-browser-tools/node_modules node scripts/prepare_arena_sprites.cjs
```

The initial transparent outputs had white/colored background haze. A targeted built-in image edit removed it before packaging. Pixel checks verify transparent corners and substantial visible subjects; visual inspection verifies the clothes, feet and eyes. Hashes verify identity/provenance, **not aesthetic approval**. [Provenance](provenance.json).

The [P04 shape exploration](p04-alternatives.png) still has historical button eyes. The [rejected procedural render](procedural-rejected.png) is retained as evidence of what not to reproduce; its uncommitted large-foot meshes and animation atlases were removed from runtime delivery. [Earlier concept prompts](prompts.json) are historical.

## Scene behavior and acceptance

One mesh plane and one shared atlas per actor replace the rejected character mesh. A* routes retain furniture clearance; acceleration/deceleration and heading hysteresis keep movement bounded. A shared archive reservation queues competing readers until the first returns. Nearby discussions stop beside the recipient. The same actor reads, talks, lifts during drag and returns; no transient visitor clone is created.

Idle, hidden and paused scenes stop drawing. Reduced motion immediately clears decorative journeys and keeps evidence events readable. The browser's `contentvisibilityautostatechange` listener is attached directly to the court; IntersectionObserver and document visibility remain fallbacks. Atlas mipmaps are disabled to prevent neighboring-frame bleed. The native controls still work after lost WebGL or failed atlas loading.

Fresh acceptance: **43 Python tests**, **14 debate protocol tests**, **4 DOM / 6 navigation scenarios**, **8 standalone scene + 7 full-workbench + 3 sprite-preview Chromium groups**. [Commands, scenarios and limitations](../../spec/TESTING.md). The eleven-character fixture measured **89,282 triangles / 37 draw calls**, at 1,025 × 620 pixels; nine-character workbench measured **89,274 / 33**. These are complexity counts from SwiftShader, not FPS or power benchmarks. The read-only production check also passed against the existing NVDA discussion: nine actors, **91,002 / 33**, no new model calls. [Actual deployed scene](runtime-live.png) · [Current handoff](../../spec/CURRENT_STATE.md).

Known limits: four walking directions and four phases per row can show discrete changes at turns; generated frames are not a physically exact skeletal simulation. Read/talk/lift frames face the camera. Archive queues prevent overlap at one destination; opposing actors can still pass through one another in a shared aisle. Hardware FPS/power, physical touch, Safari/Firefox, and the user's final visual assessment remain follow-up checks. No stock inference or data import was started for this revision.
