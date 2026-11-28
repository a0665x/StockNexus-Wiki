# Arena rendering vendor

Three.js **0.182.0**, MIT; license in `arena-three.LICENSE`. This local IIFE exports only the renderer primitives and static-geometry merging used by `arena-scene.js`; there is no runtime CDN or application build step. The separate News/Wiki graph renderer is unchanged. Arena creates one room WebGL context and a second only while its graph inspector is open.

Rebuild from the repository root using Node.js and a temporary package directory:

```sh
npm install --prefix /tmp/stocknexus-arena-vendor three@0.182.0 esbuild@0.28.2
cp scripts/arena-three-entry.mjs /tmp/stocknexus-arena-vendor/entry.mjs
/tmp/stocknexus-arena-vendor/node_modules/.bin/esbuild /tmp/stocknexus-arena-vendor/entry.mjs --bundle --minify --format=iife --global-name=ArenaThree --outfile=dist/vendor/arena-three.min.js
cp /tmp/stocknexus-arena-vendor/node_modules/three/LICENSE dist/vendor/arena-three.LICENSE
```

Stationary furniture is batched by material and graph nodes use instancing. No scene textures, shadow maps, postprocessing, physics engine or additional model downloads. Existing licensed character PNGs remain unchanged; the eight gait poses are compositor transforms in `arena.css`.
