// Run with: node spec/methods/examples/verify.mjs (or node examples/verify.mjs after copying).
import assert from 'node:assert/strict';
import { toRenderData, renderSlice, clipToCss, latestRequestGate } from './graph-contract.mjs';
import { directionIndex, atlasFrame, sampleFrame, stepHeading } from './directional-sprite.mjs';

const checks = [];
function check(name, fn) { fn(); checks.push(name); console.log(`PASS ${name}`); }
function near(actual, expected) { assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`); }
const graph = {
  revision: 'r1',
  nodes: [{ id: 'a', metadata: { label: 'A' } }, { id: 'b' }, { id: 'c' }],
  links: [
    { id: 'ab', source: 'a', target: 'b', evidenceIds: ['e1'] },
    { id: 'bc', source: 'b', target: 'c', evidenceIds: ['e2'] },
  ],
};

check('renderer mutation cannot corrupt canonical graph or nested metadata', () => {
  const before = structuredClone(graph), runtime = toRenderData(graph);
  runtime.nodes[0].x = 42;
  runtime.nodes[0].metadata.label = 'renderer label';
  runtime.links[0].source = runtime.nodes[0];
  runtime.links[0].evidenceIds.push('changed');
  assert.deepEqual(graph, before);
});
check('required nodes survive a budget and all visible edges have visible endpoints', () => {
  const view = renderSlice(graph, 2, ['c', 'b', 'b']);
  assert.deepEqual(view.nodes.map(n => n.id), ['b', 'c']);
  assert.deepEqual(view.links.map(e => e.id), ['bc']);
  view.nodes[0].x = -1;
  assert.equal(graph.nodes[1].x, undefined);
  assert.equal(graph.nodes.length, 3);
});
check('invalid data and impossible required sets fail explicitly', () => {
  assert.throws(() => toRenderData({ ...graph, nodes: [...graph.nodes, { id: 'a' }] }), /Duplicate node/);
  assert.throws(() => toRenderData({ ...graph, links: [...graph.links, graph.links[0]] }), /Duplicate link/);
  assert.throws(() => toRenderData({ ...graph, links: [{ id: 'bad', source: 'a', target: 'missing' }] }), /Missing endpoint/);
  assert.throws(() => toRenderData({ ...graph, links: [{ id: 'bad', source: { id: 'a' }, target: 'b' }] }), /non-empty string/);
  assert.throws(() => renderSlice(graph, 1, ['a', 'b']), /exceed budget/);
  assert.throws(() => renderSlice(graph, 2, ['missing']), /Unknown required/);
  assert.throws(() => renderSlice(graph, 0), /Invalid limit/);
});
check('parallel edges remain distinct rather than losing evidence', () => {
  const withParallel = { ...graph, links: [...graph.links, { id: 'ab-other', source: 'a', target: 'b' }] };
  assert.equal(renderSlice(withParallel, 2).links.length, 2);
});
check('clip projection uses CSS coordinates and rejects behind-camera/offscreen points', () => {
  const viewport = { width: 800, height: 600 };
  assert.deepEqual(clipToCss({ x: 0, y: 0, z: 0, w: 2 }, viewport), { x: 400, y: 300 });
  assert.deepEqual(clipToCss({ x: -2, y: 2, z: 0, w: 2 }, viewport), { x: 0, y: 0 });
  for (const point of [{ x: 0, y: 0, z: 0, w: -1 }, { x: 0, y: 0, z: 2, w: 1 },
    { x: 2, y: 0, z: 0, w: 1 }, { x: NaN, y: 0, z: 0, w: 1 }]) {
    assert.equal(clipToCss(point, viewport), null);
  }
  assert.equal(clipToCss({ x: 0, y: 0, z: 0, w: 1 }, { width: 0, height: 600 }), null);
});
check('A to B to A publication only accepts the final request, even if B finishes last', () => {
  const gate = latestRequestGate(), firstA = gate.begin(), b = gate.begin(), finalA = gate.begin();
  let visible = '';
  if (finalA()) visible = 'A';
  if (b()) visible = 'B';
  if (firstA()) visible = 'old-A';
  assert.equal(visible, 'A');
  gate.invalidate();
  assert.equal(finalA(), false);
});
check('camera orbit changes the view index without changing world heading', () => {
  const heading = 0;
  assert.deepEqual(Array.from({ length: 8 }, (_, i) => directionIndex(heading, i * Math.PI / 4)), [0, 7, 6, 5, 4, 3, 2, 1]);
  assert.equal(heading, 0);
  assert.equal(directionIndex(2 * Math.PI, 0), 0);
  assert.equal(directionIndex(Math.PI, 0), 4);
  assert.throws(() => directionIndex(NaN, 0), /finite/);
  assert.throws(() => directionIndex(0, 0, 0), /views/);
});
check('top/bottom atlas rows, UV padding and invalid cells are explicit', () => {
  const grid = { columns: 4, rows: 2, width: 2048, height: 1024 };
  assert.deepEqual(atlasFrame({ ...grid, column: 0, row: 0 }), { offset: [0, .5], repeat: [.25, .5] });
  assert.deepEqual(atlasFrame({ ...grid, column: 3, row: 1 }), { offset: [.75, 0], repeat: [.25, .5] });
  const padded = atlasFrame({ ...grid, column: 0, row: 0, paddingPx: 8 });
  near(padded.offset[0], 8 / 2048);
  near(padded.repeat[0], 496 / 2048);
  assert.throws(() => atlasFrame({ ...grid, column: 4, row: 0 }), /outside/);
  assert.throws(() => atlasFrame({ ...grid, column: 0, row: 0, paddingPx: 256 }), /padding/);
  assert.throws(() => atlasFrame({ ...grid, width: 2047, column: 0, row: 0 }), /whole pixels/);
});
check('animation loops or holds the last frame according to its contract', () => {
  assert.deepEqual([0, .125, .25, .375, .5].map(t => sampleFrame(t, .5, 4)), [0, 1, 2, 3, 0]);
  assert.equal(sampleFrame(.5, .5, 4, false), 3);
  assert.equal(sampleFrame(20, .5, 4, false), 3);
  assert.equal(sampleFrame(-1, .5, 4), 0);
  assert.throws(() => sampleFrame(1, 0, 4), /time/);
});
check('shortest-path turning is stable across 10, 30 and 60 updates per second', () => {
  const start = 179 * Math.PI / 180, target = -179 * Math.PI / 180;
  const results = [10, 30, 60].map(hz => {
    let value = start;
    for (let n = 0; n < hz; n++) value = stepHeading(value, target, 1 / hz);
    return value;
  });
  results.forEach(value => { near(value, results[0]); assert.ok(value > start); });
  assert.equal(stepHeading(start, target, 0), start);
  assert.throws(() => stepHeading(start, target, -1), /turning/);
});
console.log(`\n${checks.length} portable method checks passed (no browser/GPU verification).`);
