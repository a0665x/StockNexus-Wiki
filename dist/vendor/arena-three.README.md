# Arena rendering vendor

Three.js **0.182.0**, MIT; license in `arena-three.LICENSE`. This local IIFE exports the renderer primitives, GLTFLoader, SkeletonUtils, AnimationMixer OrbitControls and studio environment used by `arena-scene.js`; there is no runtime CDN or application build step. The separate News/Wiki graph renderer is unchanged. Arena creates one room WebGL context and a second only while its graph inspector is open.

Rebuild from the repository root using Node.js and a temporary package directory:

```sh
npm install --prefix /tmp/stocknexus-arena-vendor three@0.182.0 esbuild@0.28.2
cp scripts/arena-three-entry.mjs /tmp/stocknexus-arena-vendor/entry.mjs
/tmp/stocknexus-arena-vendor/node_modules/.bin/esbuild /tmp/stocknexus-arena-vendor/entry.mjs --bundle --minify --format=iife --global-name=ArenaThree --outfile=dist/vendor/arena-three.min.js
cp /tmp/stocknexus-arena-vendor/node_modules/three/LICENSE dist/vendor/arena-three.LICENSE
```

Stationary furniture is batched by material; actual graph nodes use instancing. The current B-series woodland GLB is self-hosted; D01 is historical. The current characters use shared, reference-generated RGBA atlases on independent world-positioned planes; four walking views are chosen relative to the camera. No character skeleton is loaded. A PMREM studio environment and instanced small contact-shadow textures provide depth without shadow maps or postprocessing. OrbitControls uses direct gestures with damping disabled; click and keyboard controls provide alternatives. Camera and character animation is event driven and pauses when hidden, at rest or on user request. [Current characters and budgets](../../design/arena-plush-v3/README.md); [historical D-series meshes](../../design/arena-d-series/README.md).
