# Arena rendering vendor

Three.js **0.182.0**, MIT; license in `arena-three.LICENSE`. This local IIFE exports the renderer primitives, GLTFLoader, SkeletonUtils, AnimationMixer OrbitControls and studio environment used by `arena-scene.js`; there is no runtime CDN or application build step. The separate News/Wiki graph renderer is unchanged. Arena creates one room WebGL context and a second only while its graph inspector is open.

Rebuild from the repository root using Node.js and a temporary package directory:

```sh
npm install --prefix /tmp/stocknexus-arena-vendor three@0.182.0 esbuild@0.28.2
cp scripts/arena-three-entry.mjs /tmp/stocknexus-arena-vendor/entry.mjs
/tmp/stocknexus-arena-vendor/node_modules/.bin/esbuild /tmp/stocknexus-arena-vendor/entry.mjs --bundle --minify --format=iife --global-name=ArenaThree --outfile=dist/vendor/arena-three.min.js
cp /tmp/stocknexus-arena-vendor/node_modules/three/LICENSE dist/vendor/arena-three.LICENSE
```

Stationary furniture is batched by material; actual graph nodes use instancing. The current C-series environment and six footless characters are real self-hosted GLBs, with shared geometry and packed color/normal maps. Body deformation and world heading are procedural; no camera-facing character planes or skeletal clips are used. MeshPhysicalMaterial adds cloth sheen only to the cast. Three bounded point lamps, a PMREM environment and shared contact-shade/light-pool planes provide depth without shadow maps or postprocessing. OrbitControls has damping disabled; click and keyboard controls provide alternatives. Rendering stops at rest, when hidden, or on user pause. [Current assets and budgets](../../design/arena-cosmos-v4/README.md). B/P/D assets remain historical.
