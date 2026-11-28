# Arena rendering vendor

Three.js **0.182.0**, MIT; license in `arena-three.LICENSE`. This local IIFE exports the renderer primitives, GLTFLoader, SkeletonUtils, AnimationMixer and studio environment used by `arena-scene.js`; there is no runtime CDN or application build step. The separate News/Wiki graph renderer is unchanged. Arena creates one room WebGL context and a second only while its graph inspector is open.

Rebuild from the repository root using Node.js and a temporary package directory:

```sh
npm install --prefix /tmp/stocknexus-arena-vendor three@0.182.0 esbuild@0.28.2
cp scripts/arena-three-entry.mjs /tmp/stocknexus-arena-vendor/entry.mjs
/tmp/stocknexus-arena-vendor/node_modules/.bin/esbuild /tmp/stocknexus-arena-vendor/entry.mjs --bundle --minify --format=iife --global-name=ArenaThree --outfile=dist/vendor/arena-three.min.js
cp /tmp/stocknexus-arena-vendor/node_modules/three/LICENSE dist/vendor/arena-three.LICENSE
```

Stationary furniture is batched by material; actual graph nodes use instancing. D-series GLBs and the character thumbnail are self-hosted. Independent skeletons share geometry/materials. A PMREM studio environment and small generated contact-shadow texture provide depth without shadow maps or postprocessing. Animation is event driven and pauses when hidden, at rest or on user request. The original sprite assets remain available for historical provenance, but Arena uses the D10 model and its rendered thumbnail. See [model sources and budgets](../../design/arena-d-series/README.md).
