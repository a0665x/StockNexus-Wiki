"""The teaching route is static and cannot disclose files outside its asset root."""
import json
from pathlib import Path
import tempfile
import threading
import unittest
import urllib.request
import urllib.error
from unittest.mock import patch
import server


class OperationGuideTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        class Handler(server.Handler):
            def log_message(self, *args):
                pass
        cls.http = server.ThreadingHTTPServer(('127.0.0.1', 0), Handler)
        cls.url = f'http://127.0.0.1:{cls.http.server_port}'
        cls.thread = threading.Thread(target=cls.http.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.http.shutdown()
        cls.http.server_close()
        cls.thread.join()

    def get(self, path):
        return urllib.request.urlopen(self.url + path)

    def test_readonly_guide_works_without_database_or_model_service(self):
        with self.get('/guide') as response:
            self.assertEqual(response.url, self.url + '/guide/')
            self.assertIn('參數近看', response.read().decode())
        for path, mime in [('guide.js', 'text/javascript'), ('guide.css', 'text/css'), ('media/project-create.png', 'image/png'), ('dataflow.html', 'text/html'), ('en.html', 'text/html'), ('dataflow-en.html', 'text/html'), ('media/en/project-create.png', 'image/png')]:
            with self.get('/guide/' + path) as response:
                self.assertIn(response.headers.get_content_type(), (mime, 'application/javascript') if mime == 'text/javascript' else (mime,))
                self.assertTrue(response.read())
                self.assertEqual(response.headers['X-Content-Type-Options'], 'nosniff')

    def test_traversal_and_missing_files_are_not_served(self):
        for path in ('/guide/../README.md', '/guide/%2e%2e/%2e%2e/server.py', '/guide/%2e%2e%2f%2e%2e%2fserver.py', '/guide/missing.html', '/guide/source/'):
            with self.subTest(path=path), self.assertRaises(urllib.error.HTTPError) as error:
                self.get(path)
            self.assertEqual(error.exception.code, 404)

    def test_symlink_cannot_escape_guide_root(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            guide = root / 'docs/guide'
            guide.mkdir(parents=True)
            (root / 'secret.txt').write_text('not public')
            (guide / 'escape.txt').symlink_to(root / 'secret.txt')
            with patch.object(server, 'ROOT', root), self.assertRaises(urllib.error.HTTPError) as error:
                self.get('/guide/escape.txt')
            self.assertEqual(error.exception.code, 404)

    def test_captures_have_real_visible_focus_targets_and_local_assets(self):
        root = server.ROOT / 'docs/guide'
        ids_by_language = []
        for manifest, script in [('media/captures.json', 'captures.js'), ('media/en/captures.json', 'captures.en.js')]:
            data = json.loads((root / manifest).read_text())
            self.assertGreaterEqual(len(data['shots']), 15)
            ids = set()
            for shot in data['shots']:
                self.assertNotIn(shot['id'], ids)
                ids.add(shot['id'])
                self.assertTrue((root / shot['image']).is_file())
                r, v = shot['focus'], shot['viewport']
                self.assertGreater(r['width'], 0)
                self.assertGreater(r['height'], 0)
                self.assertGreaterEqual(r['x'], 0)
                self.assertGreaterEqual(r['y'], 0)
                self.assertLessEqual(r['x'] + r['width'], v['width'] + 1)
                self.assertLessEqual(r['y'] + r['height'], v['height'] + 1)
            offline = (root / script).read_text().removeprefix('window.GUIDE_CAPTURES = ').rstrip(';\n')
            self.assertEqual(json.loads(offline), data)
            ids_by_language.append(ids)
        self.assertEqual(*ids_by_language)



if __name__ == '__main__':
    unittest.main()
