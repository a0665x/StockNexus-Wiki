import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from scripts import project_graph, spec_graph


class SpecGraphTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.out = self.root / 'graphify-out'
        self.out.mkdir()
        self.graph = {'nodes': [
            {'id': 'intent', 'label': '</script><script>bad()</script>', 'file_type': 'concept', 'source_file': 'spec/intent.md'},
            {'id': 'spec', 'label': 'Spec', 'file_type': 'document', 'source_file': 'spec/intent.md'},
            {'id': 'code', 'label': 'run()', 'file_type': 'code', 'source_file': 'app.py'},
            {'id': 'test', 'label': 'test_run', 'file_type': 'code', 'source_file': 'tests/test_app.py'},
            {'id': 'external', 'file_type': 'code', 'source_file': 'javascript:bad()'}],
            'links': [{'source': 'intent', 'target': 'spec', 'relation': 'references', 'confidence': 'EXTRACTED', 'source_file': 'spec/intent.md', 'source_location': 'L2'},
                      {'source': 'spec', 'target': 'code', 'relation': 'references', 'confidence': 'INFERRED', 'confidence_score': .8},
                      {'source': 'code', 'target': 'external', 'relation': 'calls'}]}
        spec_graph.write_json(self.out / 'graph.json', self.graph)
        self.observation = {'status': 'stale', 'pending': {'code': [], 'semantic': ['spec/intent.md']}}

    def test_projection_preserves_edges_and_does_not_invent_test_coverage(self):
        view = spec_graph.projection(self.graph)
        self.assertEqual({g['lane'] for g in view['groups']}, {'requirement', 'spec', 'code', 'test'})
        self.assertEqual([(e['source'], e['target']) for e in view['edges']], [('intent', 'spec'), ('spec', 'code')])
        self.assertEqual(view['edges'][1]['confidence'], 'INFERRED')
        self.assertEqual(view['skipped_edges'], 1)
        self.assertFalse(any(e['target'] == 'test' for e in view['edges']))

    def test_embedded_payload_cannot_close_script_and_view_shows_stale_snapshot(self):
        state = spec_graph.checkpoint(self.root, self.out, self.observation, 'views', 'pending')
        spec_graph.render_spec(self.out, state)
        html = (self.out / 'spec-graph.html').read_text()
        self.assertNotIn('</script><script>bad()', html)
        payload = json.loads(html.split('type="application/json">', 1)[1].split('</script>', 1)[0])
        self.assertEqual(payload['maintenance']['latest']['observation']['status'], 'stale')
        self.assertEqual(payload['graph_sha256'], spec_graph.digest(self.out / 'graph.json'))

    def test_saved_state_retains_notes_interruption_and_bounded_history(self):
        spec_graph.checkpoint(self.root, self.out, self.observation, 'update', 'running', {'next': 'Read changed spec'})
        state = spec_graph.checkpoint(self.root, self.out, self.observation, 'resume', 'pending')
        self.assertEqual(state['latest']['previous_incomplete']['action'], 'update')
        self.assertEqual(state['notes']['next'], 'Read changed spec')
        for _ in range(25):
            state = spec_graph.checkpoint(self.root, self.out, self.observation, 'resume', 'pending')
        self.assertEqual(len(state['history']), 20)
        self.assertEqual(json.loads((self.out / 'maintenance.json').read_text()), state)

    def test_atomic_failure_preserves_last_record(self):
        path = self.out / 'maintenance.json'
        path.write_text('{"safe":true}')
        with patch('scripts.spec_graph.os.replace', side_effect=OSError('interrupted')):
            with self.assertRaises(OSError):
                spec_graph.write_json(path, {'safe': False})
        self.assertEqual(json.loads(path.read_text()), {'safe': True})

    def test_lock_refuses_concurrent_writer(self):
        with spec_graph.maintenance_lock(self.out):
            with self.assertRaises(RuntimeError):
                with spec_graph.maintenance_lock(self.out):
                    self.fail('Second writer entered')

    def test_update_exports_both_views_and_saves_pending_semantics(self):
        with patch.object(project_graph, 'ROOT', self.root), patch.object(project_graph, 'OUT', self.out), \
             patch.object(project_graph, 'status', return_value=self.observation), \
             patch.object(project_graph.sys, 'argv', ['project_graph.py', 'update']), \
             patch.object(project_graph.subprocess, 'run') as run, \
             patch('scripts.spec_graph.git_context', return_value={'head': 'test', 'branch': 'fixture'}), \
             patch('builtins.print'):
            run.return_value.returncode = 0
            project_graph.maintain('update')
        state = json.loads((self.out / 'maintenance.json').read_text())
        self.assertEqual(state['latest']['phase'], 'pending')
        self.assertEqual(state['views']['source_status'], 'stale')
        for name in ('graph.html', 'spec-graph.html'):
            self.assertEqual(state['views']['files'][name], spec_graph.digest(self.out / name))

    def test_finalize_refuses_stale_semantics_and_saves_pending(self):
        with patch.object(project_graph, 'ROOT', self.root), patch.object(project_graph, 'OUT', self.out), \
             patch.object(project_graph, 'status', return_value=self.observation), \
             patch.object(project_graph.sys, 'argv', ['project_graph.py', 'finalize']):
            with self.assertRaises(SystemExit):
                project_graph.maintain('finalize')
        self.assertEqual(spec_graph.read_json(self.out / 'maintenance.json')['latest']['phase'], 'pending')
        self.assertFalse((self.out / 'spec-graph.html').exists())

    def test_failed_render_preserves_previous_views_and_records_failure(self):
        for name in ('graph.html', 'spec-graph.html'):
            (self.out / name).write_text('previous view')
        with patch('scripts.spec_graph.render_spec', side_effect=RuntimeError('render failed')):
            with self.assertRaises(RuntimeError):
                spec_graph.export_views(self.root, self.out, self.observation)
        self.assertEqual(spec_graph.read_json(self.out / 'maintenance.json')['latest']['phase'], 'failed')
        for name in ('graph.html', 'spec-graph.html'):
            self.assertEqual((self.out / name).read_text(), 'previous view')

    def test_read_only_resume_does_not_save(self):
        with patch.object(project_graph, 'ROOT', self.root), patch.object(project_graph, 'OUT', self.out), \
             patch.object(project_graph, 'status', return_value=self.observation), \
             patch.object(project_graph.sys, 'argv', ['project_graph.py', 'resume', '--read-only']), \
             patch('builtins.print'):
            project_graph.maintain('resume')
        self.assertFalse((self.out / 'maintenance.json').exists())


if __name__ == '__main__':
    unittest.main()
