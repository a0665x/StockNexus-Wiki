import hashlib
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from scripts import project_graph


class GraphFreshnessTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.code = self.root / 'app.py'
        self.doc = self.root / 'spec.md'
        self.code.write_text('def run(): pass\n')
        self.doc.write_text('Current behavior\n')
        self.files = {'code': [str(self.code)], 'document': [str(self.doc)]}
        self.manifest = {p.name: {'ast_hash': self.digest(p), 'semantic_hash': self.digest(p)}
                         for p in (self.code, self.doc)}

    @staticmethod
    def digest(path):
        return hashlib.md5(path.read_bytes()).hexdigest()

    def test_portable_manifest_matches_checkout_bytes(self):
        self.assertFalse(any(project_graph.changed_sources(self.root, self.files, self.manifest).values()))

    def test_same_timestamp_cannot_hide_document_change(self):
        stamp = self.doc.stat()
        self.doc.write_text('Changed behavior\n')
        os.utime(self.doc, ns=(stamp.st_atime_ns, stamp.st_mtime_ns))
        self.assertEqual(project_graph.changed_sources(self.root, self.files, self.manifest)['semantic'], ['spec.md'])

    def test_ast_refresh_cannot_certify_document_semantics(self):
        self.doc.write_text('Changed behavior\n')
        self.manifest['spec.md']['ast_hash'] = self.digest(self.doc)
        self.assertEqual(project_graph.changed_sources(self.root, self.files, self.manifest)['semantic'], ['spec.md'])

    def test_code_uses_structural_tier(self):
        self.manifest['app.py']['semantic_hash'] = ''
        self.assertEqual(project_graph.changed_sources(self.root, self.files, self.manifest)['code'], [])
        self.code.write_text('def changed(): pass\n')
        self.assertEqual(project_graph.changed_sources(self.root, self.files, self.manifest)['code'], ['app.py'])

    def test_new_and_removed_or_excluded_sources(self):
        new = self.root / 'new.md'
        new.write_text('New contract\n')
        files = {'code': [], 'document': [str(self.doc), str(new)]}
        result = project_graph.changed_sources(self.root, files, self.manifest)
        self.assertEqual(result['semantic'], ['new.md'])
        self.assertEqual(result['removed'], ['app.py'])

    def test_css_changes_require_layout_review_even_without_ast_nodes(self):
        path = self.root / 'dist' / 'arena.css'
        path.parent.mkdir()
        path.write_text('.sign {top: 0}')
        before = project_graph.display_hashes(self.root)
        path.write_text('.sign {top: 10px}')
        self.assertNotEqual(before, project_graph.display_hashes(self.root))
        path.unlink()
        self.assertEqual(project_graph.display_hashes(self.root), {})

    def test_authored_dist_included_vendor_and_data_excluded(self):
        try:
            import graphify.detect
        except ImportError:
            self.skipTest('Run this integration check in the Graphify tool environment')
        for name in ('dist/app.js', 'dist/vendor/vendor.js', 'data/private.py'):
            p = self.root / name
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text('function run() {}\n')
        (self.root / '.graphifyignore').write_text('data/\ndist/vendor/\n')
        with patch.object(project_graph, 'ROOT', self.root):
            corpus = project_graph.scan()
        paths = {Path(f).relative_to(self.root).as_posix() for fs in corpus['files'].values() for f in fs}
        self.assertIn('dist/app.js', paths)
        self.assertNotIn('dist/vendor/vendor.js', paths)
        self.assertNotIn('data/private.py', paths)


if __name__ == '__main__':
    unittest.main()
