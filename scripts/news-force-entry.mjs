// Build offline Worker dependencies from the repository root:
// tmp=$(mktemp -d)
// npm install --prefix "$tmp" esbuild@0.28.2 d3-force-3d@3.0.8 d3-binarytree@1.0.2 d3-dispatch@3.0.2 d3-octree@1.1.0 d3-quadtree@3.0.2 d3-timer@3.0.2
// cp scripts/news-force-entry.mjs "$tmp/entry.mjs"
// "$tmp/node_modules/.bin/esbuild" "$tmp/entry.mjs" --bundle --minify --format=iife --global-name=NewsForce --outfile=dist/vendor/news-force.min.js
// for lib in "$tmp"/node_modules/d3-*; do basename "$lib"; cat "$lib/LICENSE"; echo; done > dist/vendor/news-force.LICENSE
export {forceSimulation, forceLink, forceCenter, forceManyBody} from 'd3-force-3d';
