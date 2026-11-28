"""BDD delivery boundary for the reference-generated, small-foot clothed cast."""
import hashlib
import json
from pathlib import Path
import struct
import threading
import unittest
from http.server import ThreadingHTTPServer
from urllib.request import urlopen
from server import Handler

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT/'dist/arena-models'
FORMS = ('round', 'egg', 'triangle', 'pillow', 'cloud', 'pear')

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def png(path):
    data = path.read_bytes()
    assert data[:8] == b'\x89PNG\r\n\x1a\n'
    return struct.unpack('>IIBB', data[16:26])

class PlushAcceptance(unittest.TestCase):
    def setUp(self):
        self.manifest = json.loads((ASSETS/'plush-slices.json').read_text())

    def test_every_chosen_form_has_its_own_reference_generated_rgba_atlas(self):
        self.assertEqual(self.manifest['representation'], 'directional-sprite')
        self.assertEqual([f['id'] for f in self.manifest['forms']], list(FORMS))
        self.assertTrue((ROOT/self.manifest['reference']).is_file())
        hashes = set()
        for form in self.manifest['forms']:
            with self.subTest(form=form['id']):
                atlas = ASSETS/form['atlas']
                self.assertEqual(png(atlas), (1024, 2048, 8, 6))
                self.assertEqual(png(ASSETS/form['thumbnail']), (256, 256, 8, 6))
                self.assertEqual(digest(atlas), form['atlasSha256'])
                self.assertEqual(digest(ROOT/form['source']), form['sourceSha256'])
                self.assertLess(atlas.stat().st_size, 3_500_000)
                hashes.add(digest(atlas))
        self.assertEqual(len(hashes), 6)

    def test_192_frames_are_complete_with_foot_anchors_and_no_neighbor_clipping(self):
        self.assertEqual(self.manifest['rowNames'], ['Idle','WalkFront','WalkRight','WalkBack','WalkLeft','Read','Talk','Drag'])
        total = 0
        for form in self.manifest['forms']:
            self.assertEqual(len(form['frames']), 32)
            width, height = form['sourceSize']
            for i, frame in enumerate(form['frames']):
                with self.subTest(form=form['id'], frame=i):
                    self.assertEqual(frame['rect'], [i % 4 * 256, i // 4 * 256, 256, 256])
                    self.assertEqual(frame['pivot'], [128, 232])
                    x, y, w, h = frame['crop']
                    self.assertGreaterEqual(x, 0)
                    self.assertGreaterEqual(y, 0)
                    self.assertLessEqual(x+w, width)
                    self.assertLessEqual(y+h, height)
                    x, y, w, h = frame['packedBounds']
                    self.assertGreater(x, 0)
                    self.assertGreater(y, 0)
                    self.assertLess(x+w, 256)
                    self.assertLess(y+h, 256)
                    self.assertGreater(h, 120)
                    total += 1
        self.assertEqual(total, 192)

    def test_actual_server_delivers_all_runtime_assets_and_preview_verbatim(self):
        server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        routes = {'/arena/characters':'dist/arena-characters.html',
                  '/arena-characters.js':'dist/arena-characters.js',
                  '/arena-characters.css':'dist/arena-characters.css',
                  '/arena-models/plush-slices.json':'dist/arena-models/plush-slices.json'}
        for form in self.manifest['forms']:
            for key in ('atlas','thumbnail'):
                routes['/arena-models/'+form[key]] = 'dist/arena-models/'+form[key]
        try:
            for route, file in routes.items():
                with self.subTest(route=route), urlopen(f'http://127.0.0.1:{server.server_port}'+route) as response:
                    self.assertEqual(response.status, 200)
                    self.assertEqual(response.read(), (ROOT/file).read_bytes())
        finally:
            server.shutdown()
            server.server_close()
            thread.join()

if __name__ == '__main__':
    unittest.main()
