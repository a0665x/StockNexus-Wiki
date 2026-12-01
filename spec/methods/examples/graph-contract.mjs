// Educational, renderer-neutral boundaries. No layout, HTTP or GPU integration.
// Canonical data must be structured-cloneable values with string IDs.
function id(value, label) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new TypeError(`${label} must be a non-empty string`);
  }
  return value;
}

function validate(graph) {
  id(graph?.revision, 'revision');
  if (!Array.isArray(graph.nodes) || !Array.isArray(graph.links)) {
    throw new TypeError('nodes and links must be arrays');
  }
  const nodes = new Set(), links = new Set();
  for (const node of graph.nodes) {
    const key = id(node?.id, 'node.id');
    if (nodes.has(key)) throw new Error(`Duplicate node: ${key}`);
    nodes.add(key);
  }
  for (const link of graph.links) {
    const key = id(link?.id, 'link.id');
    if (links.has(key)) throw new Error(`Duplicate link: ${key}`);
    links.add(key);
    for (const field of ['source', 'target']) {
      const endpoint = id(link[field], `link.${field}`);
      if (!nodes.has(endpoint)) throw new Error(`Missing endpoint: ${endpoint}`);
    }
  }
  return nodes;
}

export function toRenderData(graph) {
  validate(graph);
  return structuredClone(graph); // The renderer may mutate this copy only.
}

export function renderSlice(graph, limit, requiredIds = []) {
  const ids = validate(graph);
  if (!Number.isInteger(limit) || limit < 1) throw new RangeError('Invalid limit');
  const chosen = new Set(requiredIds);
  for (const key of chosen) {
    if (!ids.has(key)) throw new Error(`Unknown required node: ${key}`);
  }
  if (chosen.size > limit) throw new RangeError('Required nodes exceed budget');
  // Input order is the stable priority order; replace it with a documented ranking.
  for (const node of graph.nodes) {
    if (chosen.size >= limit) break;
    chosen.add(node.id);
  }
  return structuredClone({
    revision: graph.revision,
    nodes: graph.nodes.filter(node => chosen.has(node.id)),
    links: graph.links.filter(link => chosen.has(link.source) && chosen.has(link.target)),
  });
}

// Input is homogeneous clip space, NOT world space. WebGL NDC z is [-1, 1].
// Output is local CSS pixels; do not multiply pointer coordinates by DPR.
export function clipToCss({ x, y, z, w }, { width, height }) {
  if (![x, y, z, w, width, height].every(Number.isFinite)) return null;
  if (w <= 0 || width <= 0 || height <= 0) return null;
  const nx = x / w, ny = y / w, nz = z / w;
  if (Math.abs(nx) > 1 || Math.abs(ny) > 1 || Math.abs(nz) > 1) return null;
  return { x: (nx + 1) * width / 2, y: (1 - ny) * height / 2 };
}

// Guard result publication as well as aborting work. Cancellation alone is insufficient.
// This does not cache data, perform a fetch, or maintain pending/last-completed UI labels.
export function latestRequestGate() {
  let generation = 0;
  return {
    begin() {
      const ownGeneration = ++generation;
      return () => generation === ownGeneration;
    },
    invalidate() { generation += 1; },
  };
}
