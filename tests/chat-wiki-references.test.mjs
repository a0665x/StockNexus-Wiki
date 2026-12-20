import assert from 'node:assert/strict';
import test from 'node:test';
import {createWikiCompiler, outputSchema} from '../chat/wiki.mjs';

const article = digit => ({
  id: digit.repeat(24), content_hash: digit.repeat(64), revision_id: 'article-' + digit.repeat(64),
  title: 'Evidence ' + digit, summary: 'The literal strings a1 and p1 must survive.'
});
const cite = a => ({revision_id: a.revision_id, field: 'summary', quote: a.summary});
const input = a => ({instrument: 'NASDAQ:TSLA', job_id: 'a'.repeat(32), model: 'fixture', article: a, context: []});
const data = prompt => JSON.parse(prompt.split('\n').at(-1));
const result = proposal => ({items: [], finalResponse: JSON.stringify(proposal), usage: {input_tokens: 5}});

test('given two articles, a model that loses six characters on long IDs still links the exact sources', async () => {
  const a = article('a'), b = article('b');
  const compiler = createWikiCompiler(() => ({run: async prompt => {
    const [first, second] = data(prompt).article._evidence;
    const id = first.revision_id;
    return result({nodes: [], relations: [{
      type: 'RELATED_TO', source: id.length > 60 ? id.slice(0, -6) : id,
      target: second.revision_id, citations: [cite(first), cite(second)]
    }]});
  }}));
  const {proposal} = await compiler.run(input({...a, _evidence: [a, b]}));
  assert.deepEqual(proposal.relations[0], {
    type: 'RELATED_TO', source: a.revision_id, target: b.revision_id, citations: [cite(a), cite(b)]
  });
});

test('given review, archived and factor evidence, only the current request supplies valid references', async () => {
  const a = article('a'), b = article('b'), c = article('c'), d = article('d');
  const page = 'node-' + 'e'.repeat(64);
  const job = {...input({...a, _evidence: [a, b], _related_articles: [c], _vix_news: [c, d],
    _context_revisions: [a.revision_id, b.revision_id], _market: {}}), operation: 'review',
    context: [{id: c.revision_id, content_hash: c.content_hash, kind: 'ArticleRevision'},
      {id: page, kind: 'Thesis', evidence_chain: {dependencies: ['node-' + 'f'.repeat(64)],
        outdated_sources: [a.revision_id]}}]};
  const original = structuredClone(job);
  const compiler = createWikiCompiler(() => ({run: async (prompt, {outputSchema: schema}) => {
    const {article: view, existing_pages: pages} = data(prompt);
    assert.doesNotMatch(prompt + JSON.stringify(schema), /[a-f0-9]{64}/);
    assert.equal(view.revision_id, 'a1');
    assert.deepEqual(view._evidence.map(x => x.revision_id), ['a1', 'a2']);
    assert.equal(view._related_articles[0].revision_id, 'a3');
    assert.deepEqual(view._vix_news.map(x => x.revision_id), ['a3', 'a4']);
    assert.deepEqual(pages.map(x => x.id), ['a3', 'p1']);
    assert.deepEqual(pages[1].evidence_chain.outdated_sources, ['a1']);
    const node = schema.properties.nodes.items.properties, edge = schema.properties.relations.items.properties;
    for (const item of [node, edge]) {
      assert.deepEqual(item.citations.items.properties.revision_id.enum, ['a1', 'a2', 'a3', 'a4']);
    }
    assert.ok(edge.source.enum.includes('a2'));
    assert.ok(!edge.source.enum.includes('a3'));
    assert.ok(edge.target.enum.includes('a3'));
    assert.ok(!edge.target.enum.includes('a4'));
    assert.ok(!edge.target.enum.includes(pages[1].evidence_chain.dependencies[0]));
    assert.deepEqual(node.lineage.properties.compared_id.enum, ['', 'p1']);
    return result({nodes: [{key: 'n1', title: 'a1', lineage: {action: 'extend', compared_id: 'p1'},
      citations: [cite(view), cite(view._vix_news[1])]}],
      relations: [{source: 'n1', target: 'p1', type: 'EXTENDS', rationale: 'p1', citations: [cite(view)]}]});
  }}));
  const {proposal, usage} = await compiler.run(job);
  assert.deepEqual(job, original);
  assert.deepEqual(usage, {input_tokens: 5});
  assert.deepEqual(proposal.nodes[0], {key: 'n1', title: 'a1', lineage: {action: 'extend', compared_id: page},
    citations: [cite(a), cite(d)]});
  assert.deepEqual(proposal.relations[0], {source: 'n1', target: page, type: 'EXTENDS', rationale: 'p1', citations: [cite(a)]});
  assert.equal(outputSchema.properties.nodes.items.properties.citations.items.properties.revision_id.enum, undefined);
});

test('given simultaneous workers, each a1 resolves within its own call even when the last worker finishes first', async () => {
  const releases = [];
  const compiler = createWikiCompiler(() => ({run: async prompt => {
    const a = data(prompt).article;
    await new Promise(resolve => releases.push(resolve));
    assert.equal(a.revision_id, 'a1');
    return result({nodes: [{citations: [cite(a)]}], relations: []});
  }}));
  const rows = ['a', 'b', 'c'].map(article);
  const calls = rows.map((a, i) => compiler.run({...input(a), job_id: String(i).repeat(32), parent_job_id: 'f'.repeat(32)}));
  assert.equal(releases.length, 3);
  releases.reverse().forEach(release => release());
  assert.deepEqual((await Promise.all(calls)).map(r => r.proposal.nodes[0].citations[0]), rows.map(cite));
});

test('only exact local references resolve, even when the model can see a raw ID in the text', async () => {
  const a = article('e');
  a.summary = a.revision_id;
  const invalid = ['a01', 'a1 ', 'A1', 'x1', 'a2', a.revision_id, a.revision_id.slice(0, -6), 1, ['a1']];
  const trace = [];
  const compiler = createWikiCompiler(() => ({run: async () => result({
    nodes: invalid.map(revision_id => ({citations: [{revision_id}]})),
    relations: [{source: 'a1', target: 'n1'}, {source: 'a1', target: 'n2'}]
  })}), {trace: row => trace.push(row)});
  const {proposal} = await compiler.run(input(a));
  for (const node of proposal.nodes) assert.notEqual(node.citations[0].revision_id, a.revision_id);
  assert.deepEqual(proposal.relations, ['n1', 'n2'].map(target => ({source: a.revision_id, target})));
  const entry = trace.find(row => row.event === 'input');
  assert.ok(entry.prompt_bytes > 0 && entry.schema_bytes > 0);
  assert.ok(!JSON.stringify(trace).includes(a.revision_id));
});

test('documents retain locators and verbatim data, even if an ID or index occurs in quoted prose', async () => {
  const a = {...article('e'), provider: 'document', document: {id: 'a1', locator: {page: 3}}};
  a.summary += ' ' + a.revision_id;
  const compiler = createWikiCompiler(() => ({run: async prompt => {
    const view = data(prompt).article;
    assert.equal(view.revision_id, 'a1');
    assert.deepEqual(view.document, a.document);
    assert.equal(view.summary, a.summary);
    return result({nodes: [{citations: [cite(view)]}], relations: []});
  }}));
  assert.deepEqual((await compiler.run(input(a))).proposal.nodes[0].citations[0], cite(a));
});

test('lineage repair lists only current same-kind page choices and keeps prior IDs private', async () => {
  const previous = 'node-' + 'a'.repeat(64);
  const compiler = createWikiCompiler(() => ({run: async prompt => {
    const view=data(prompt);
    assert.deepEqual(view.validation_feedback.allowed_comparisons,{Claim:['p1'],Event:[],Thesis:['p2']});
    assert.equal(view.validation_feedback.proposal.nodes[0].lineage.compared_id,'p1');
    assert.ok(!prompt.includes(previous));
    return result({nodes:[{lineage:{action:'extend',compared_id:'p2'}}],relations:[]});
  }}));
  const reply=await compiler.run({...input(article('a')),context:[{kind:'Claim',id:previous},{kind:'Thesis',id:'node-thesis'}],
    repair:{error:'Point the lineage relation to one supplied prior opinion of the same kind',
            proposal:{nodes:[{lineage:{action:'extend',compared_id:previous}}],relations:[]}}});
  assert.equal(reply.proposal.nodes[0].lineage.compared_id,'node-thesis');
});

test('comparison, classification and research keep their independent ID contracts', async () => {
  const a = article('d');
  const compiler = createWikiCompiler(() => ({run: async prompt => {
    assert.deepEqual(data(prompt).article, a);
    return result({citations: ['a1'], summary: ['p1']});
  }}));
  for (const operation of ['compare_viewpoints', 'classify_l1', 'research_fusion', 'research_review']) {
    assert.deepEqual((await compiler.run({...input(a), operation})).proposal, {citations: ['a1'], summary: ['p1']});
  }
});
