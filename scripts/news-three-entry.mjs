// Match the Three r186 renderer inside 3d-force-graph 1.80.1. Rebuild from repo root:
// tmp=$(mktemp -d)
// npm install --prefix "$tmp" three@0.186.0 esbuild@0.28.2
// cp scripts/news-three-entry.mjs "$tmp/entry.mjs"
// "$tmp/node_modules/.bin/esbuild" "$tmp/entry.mjs" --bundle --minify --format=iife --global-name=NewsThree --outfile=dist/vendor/news-three.min.js
// cp "$tmp/node_modules/three/LICENSE" dist/vendor/news-three.LICENSE
export { InstancedMesh } from 'three/src/objects/InstancedMesh.js';
export { InstancedBufferAttribute } from 'three/src/core/InstancedBufferAttribute.js';
