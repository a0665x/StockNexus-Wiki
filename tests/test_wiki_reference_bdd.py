"""Exercise planning → Node compiler → validation → temporary Wiki DB without a paid turn."""
import json
from pathlib import Path
import subprocess
import tempfile
import unittest

from news_atlas.storage import Store
from news_atlas.wiki.compiler import WikiService
from news_atlas.wiki.store import capture
from test_server import row


# Use only the model-visible data to construct the answer. The real bridge builds
# the prompt, parses the response and returns usage to the ordinary worker.
TURN = r"""
import {readFileSync} from 'node:fs';
import {createWikiCompiler} from './chat/wiki.mjs';
const {body, fault} = JSON.parse(readFileSync(0, 'utf8'));
let seen;
const compiler = createWikiCompiler(() => ({run: async prompt => {
  seen = JSON.parse(prompt.split('\n').at(-1));
  const [first, second] = seen.article._evidence;
  const cite = a => ({revision_id: a.revision_id, field: 'title', quote: a.title});
  const node = {key: 'n1', kind: 'Claim', title: first.title, scope: 'TSLA',
    summary: '保留引用', citations: [cite(first)]};
  const link = {source: first.revision_id, target: second.revision_id, type: 'RELATED_TO',
    rationale: 'Two reports on the same delivery', citations: [cite(first), cite(second)]};
  if (fault === 'copy' && link.source.length > 60) link.source = link.source.slice(0, -6);
  if (fault === 'unknown') link.target = 'a99';
  if (fault === 'mismatch') node.citations[0].revision_id = second.revision_id;
  return {finalResponse: JSON.stringify({nodes: [node], relations: [link]}),
    items: [], usage: {input_tokens: 10, output_tokens: 3}};
}}));
const output = await compiler.run(body);
console.log(JSON.stringify({seen, output}));
"""


class WikiReferenceBDD(unittest.TestCase):
    def test_stale_host_bridge_is_detected_before_sending_a_model_request(self):
        from unittest.mock import patch
        from news_atlas.wiki.compiler import WikiBridgeError
        service=self.service
        del service.bridge_request
        with patch('news_atlas.wiki.compiler.UnixConnection') as socket:
            conn=socket.return_value
            response=conn.getresponse.return_value
            response.status=200
            response.read.return_value=b'{"wiki_ready":true}'
            with self.assertRaisesRegex(WikiBridgeError,'chat start'):
                service.bridge_request('/wiki/compile',{'operation':'update'})
            self.assertEqual([c.args[1] for c in conn.request.call_args_list],['/status'])
            response.read.side_effect=[b'{"wiki_reference_protocol":"turn-local-v1"}',b'{"ok":true}']
            self.assertTrue(service.bridge_request('/wiki/compile',{'operation':'update'})['ok'])
            self.assertEqual([c.args[1] for c in conn.request.call_args_list],['/status','/status','/wiki/compile'])

    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.service = WikiService(Store(Path(tmp.name) / 'news.sqlite3'), start_worker=False)
        self.service.bridge_request = self.turn
        self.store = self.service.store('NASDAQ:TSLA')
        self.rows = [row(title='TSLA deliveries reported', suffix='first'),
                     row(title='TSLA deliveries confirmed', suffix='second', day='2026-01-03')]
        self.seen = []

    def turn(self, path, body, timeout):
        self.assertEqual(path, '/wiki/compile')
        fault = self.faults[len(self.seen)]
        process = subprocess.run(
            ['node', '--input-type=module', '-e', TURN], cwd=Path(__file__).resolve().parents[1],
            input=json.dumps(dict(body=body, fault=fault)), text=True, capture_output=True,
            timeout=15, check=True)
        call = json.loads(process.stdout)
        self.seen.append(call['seen'])
        return call['output']

    def compile(self, *faults):
        self.faults = faults
        plan = self.service.plan(dict(instrument='NASDAQ:TSLA', model='fixture', evidence_size=2,
                                      strategy='chronological', articles=self.rows))
        self.service.start({'plan_id': plan['plan_id']})
        self.service.tick()
        return self.store.graph()

    def test_given_a_long_id_copy_error_then_one_call_publishes_the_two_exact_sources(self):
        graph = self.compile('copy', None)
        self.assertEqual(len(self.seen), 1)
        self.assertEqual(graph['jobs'][0]['status'], 'completed')
        sources = {capture(a)['revision_id']: capture(a) for a in self.rows}
        link, = [e for e in graph['edges'] if e['relation_type'] == 'RELATED_TO']
        self.assertEqual({link[end]['revision_id'] for end in ('source', 'target')}, set(sources))
        self.assertEqual({c['article_revision_id'] for c in link['evidence_refs']}, set(sources))
        claim, = [n for n in graph['nodes'] if n['kind'] == 'Claim']
        self.assertEqual(len(claim['citations']), 1)
        for cite in link['evidence_refs'] + claim['citations']:
            original = sources[cite['article_revision_id']]
            self.assertEqual(cite['content_hash'], original['content_hash'])
            self.assertEqual(original['title'][cite['start']:cite['end']], cite['quote'])
        with self.store.connection() as db:
            self.assertEqual(db.execute('select count(*) from extractions').fetchone()[0], 2)
            self.assertEqual(db.execute('select count(*) from rejected_proposals').fetchone()[0], 0)

    def test_given_an_unknown_index_then_one_repair_reuses_short_references_and_accounts_for_both_calls(self):
        graph = self.compile('unknown', None)
        self.assertEqual(graph['jobs'][0]['status'], 'completed')
        self.assertEqual(graph['jobs'][0]['usage']['input_tokens'], 20)
        self.assertEqual(len(self.seen), 2)
        feedback = self.seen[1]['validation_feedback']
        self.assertIn('a99', feedback['error'])
        self.assertEqual(feedback['proposal']['relations'][0]['source'], 'a1')
        self.assertEqual(feedback['proposal']['nodes'][0]['citations'][0]['revision_id'], 'a1')
        self.assertNotIn('article-', json.dumps(self.seen[1]))
        self.assertEqual(graph['version'], 1)
        self.assertEqual(self.seen[0]['article'], self.seen[1]['article'])

    def test_given_a_real_index_with_the_wrong_quote_then_neither_attempt_earns_coverage(self):
        graph = self.compile('mismatch', 'mismatch')
        self.assertEqual(len(self.seen), 2)
        self.assertIn('逐字核對', self.seen[1]['validation_feedback']['error'])
        self.assertEqual(graph['jobs'][0]['status'], 'failed')
        self.assertEqual(graph['version'], 0)
        with self.store.connection() as db:
            self.assertEqual(db.execute('select count(*) from extractions').fetchone()[0], 0)
            self.assertEqual(db.execute('select count(*) from rejected_proposals').fetchone()[0], 2)

    def test_given_two_out_of_range_answers_then_no_partial_nodes_or_links_are_published(self):
        graph = self.compile('unknown', 'unknown')
        self.assertEqual(len(self.seen), 2)
        self.assertEqual(graph['jobs'][0]['status'], 'failed')
        self.assertEqual(graph['jobs'][0]['usage']['output_tokens'], 6)
        self.assertEqual(graph['version'], 0)
        with self.store.connection() as db:
            for table in ('extractions', 'edges', 'nodes'):
                self.assertEqual(db.execute(f'select count(*) from {table}').fetchone()[0], 0, table)
