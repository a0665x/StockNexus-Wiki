# Arena rendering vendor

Three.js **0.182.0**, MIT; license in `arena-three.LICENSE`. This local IIFE exports the renderer primitives, GLTFLoader, SkeletonUtils, AnimationMixer OrbitControls and studio environment used by `arena-scene.js`; there is no runtime CDN or application build step. The separate News/Wiki graph renderer is unchanged. Arena creates one room WebGL context and a second only while its graph inspector is open.

Rebuild from the repository root using Node.js and a temporary package directory:

```sh
npm install --prefix /tmp/stocknexus-arena-vendor three@0.182.0 esbuild@0.28.2
cp scripts/arena-three-entry.mjs /tmp/stocknexus-arena-vendor/entry.mjs
/tmp/stocknexus-arena-vendor/node_modules/.bin/esbuild /tmp/stocknexus-arena-vendor/entry.mjs --bundle --minify --format=iife --global-name=ArenaThree --outfile=dist/vendor/arena-three.min.js
cp /tmp/stocknexus-arena-vendor/node_modules/three/LICENSE dist/vendor/arena-three.LICENSE
```

The court loads a [self-contained GLB](../arena-models/cosmos-scene.glb) with furniture batched by material. The six characters use depth-tested, eight-direction sprite sheets. The renderer selects a view from the actor's heading and the camera angle. See the [asset pipeline](../../spec/methods/source-notes.md) and [motion index](../arena-models/atelier-motion.json).
