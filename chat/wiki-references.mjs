// L1 transport only. Allocate per SDK turn, never per job, process or worker.
// Python remains the authority on citations, lineage, scope and publication.
const list = value => Array.isArray(value) ? value : [];

function rewriteProposal(proposal, lookup) {
  const nodes = list(proposal?.nodes), relations = list(proposal?.relations);
  for (const item of [...nodes, ...relations]) {
    for (const citation of list(item?.citations)) {
      if (citation && typeof citation === 'object') citation.revision_id = lookup(citation.revision_id);
    }
  }
  for (const node of nodes) {
    if (node?.lineage && typeof node.lineage === 'object') {
      node.lineage.compared_id = lookup(node.lineage.compared_id);
    }
  }
  for (const edge of relations) {
    if (!edge || typeof edge !== 'object') continue;
    edge.source = lookup(edge.source);
    edge.target = lookup(edge.target);
  }
  return proposal;
}

export function indexWikiReferences(data, schema) {
  const article = data.article;
  const batch = article._evidence ?? [article];
  const ids = new Map(), originals = new Map();
  const sources = [], pages = [], contextOnly = [];
  function register(id, prefix, keys) {
    if (typeof id !== 'string' || !id || ids.has(id)) return;
    const key = prefix + (keys.length + 1);
    keys.push(key);
    ids.set(id, key);
    originals.set(key, id);
  }
  for (const row of batch) register(row.revision_id, 'a', sources);
  const current = [...sources];
  for (const row of [...list(article._related_articles), ...list(article._vix_news)]) {
    register(row.revision_id, 'a', sources);
  }
  for (const page of data.existing_pages) {
    if (page.kind !== 'ArticleRevision') register(page.id, 'p', pages);
  }
  // Dependencies outside the supplied selection are context, never selectable.
  function contextId(id) {
    if (ids.has(id)) return ids.get(id);
    register(id, 'x', contextOnly);
    return ids.get(id);
  }

  function evidence({id, content_hash, revision_id, ...row}) {
    return {...row, revision_id: ids.get(revision_id)};
  }
  // Storage keys, filtering lists and market outcomes are host-only. Leave all
  // source text, URLs, document locators and taxonomy identifiers untouched.
  const {_context_revisions, _market, ...visible} = article;
  data.article = evidence(visible);
  for (const key of ['_evidence', '_related_articles', '_vix_news']) {
    if (Array.isArray(article[key])) data.article[key] = article[key].map(evidence);
  }
  data.existing_pages = data.existing_pages.map(({id, content_hash, ...page}) => {
    if (page.evidence_chain) {
      const chain = {...page.evidence_chain};
      for (const key of ['outdated_sources', 'superseded_by', 'conflicts', 'dependencies', 'review_causes']) {
        if (Array.isArray(chain[key])) chain[key] = chain[key].map(contextId);
      }
      page.evidence_chain = chain;
    }
    return {...page, id: contextId(id)};
  });

  // Scope both model choices and decoding. Factor-only evidence may be quoted
  // but cannot be a graph endpoint. Only current articles can originate links.
  const nodes = schema.properties.nodes, node = nodes.items.properties;
  const edge = schema.properties.relations.items.properties;
  const keys = Array.from({length: nodes.maxItems}, (_, i) => 'n' + (i + 1));
  node.key = {enum: keys};
  node.lineage.properties.compared_id = {enum: ['', ...pages]};
  if (sources.length) {
    for (const item of [node, edge]) item.citations.items.properties.revision_id = {enum: sources};
  }
  const targets = data.existing_pages.map(page => page.id).filter(id => id && !id.startsWith('x'));
  edge.source = {enum: [...keys, ...current]};
  edge.target = {enum: [...new Set([...keys, ...current, ...targets])]};

  if (data.validation_feedback) {
    const feedback = structuredClone(data.validation_feedback);
    const compact = id => ids.get(id) ?? (/^(?:article|node)-/.test(id) ? 'invalid_reference' : id);
    rewriteProposal(feedback.proposal, compact);
    if (typeof feedback.error === 'string') {
      feedback.error = feedback.error.replace(/\b(?:article|node)-[a-f0-9]+\b/g, id => ids.get(id) ?? 'invalid_reference');
      if (/lineage|prior opinion|compared_id/i.test(feedback.error)) {
        feedback.allowed_comparisons = Object.fromEntries(['Claim','Event','Thesis'].map(kind =>
          [kind, data.existing_pages.filter(p => p.kind === kind).map(p => p.id)]));
      }
    }
    data.validation_feedback = feedback;
  }
  // Keep a bad index invalid for the normal rejection / one-repair path and
  // usage accounting. Never guess, normalize, or accept a raw storage ID.
  return proposal => rewriteProposal(proposal, key => {
    if (typeof key !== 'string') return null;
    if (/^[ap][1-9]\d*$/.test(key)) return originals.get(key) ?? key;
    return key === '' || /^n\d{1,2}$/.test(key) ? key : 'invalid_reference';
  });
}
