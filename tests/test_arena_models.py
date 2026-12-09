"""Current Arena assets and preserved concept references cross the HTTP boundary intact."""
import hashlib
import json
from pathlib import Path
import struct
import threading
import unittest
from http.server import ThreadingHTTPServer
from urllib.request import urlopen
from urllib.error import HTTPError

from server import Handler

ROOT = Path(__file__).resolve().parents[1]


def glb(name):
    raw = (ROOT / 'dist/arena-models' / (name + '.glb')).read_bytes()
    magic, version, size = struct.unpack_from('<4sII', raw)
    assert (magic, version, size) == (b'glTF', 2, len(raw))
    length, kind = struct.unpack_from('<II', raw, 12)
    assert kind == 0x4e4f534a
    document = json.loads(raw[20:20+length])
    binary_length, binary_type = struct.unpack_from('<II', raw, 20+length)
    assert binary_type == 0x004e4942
    return document, raw[28+length:28+length+binary_length], raw


def values(g, binary, index):
    accessor = g['accessors'][index]
    view = g['bufferViews'][accessor['bufferView']]
    component = {5121:'B',5123:'H',5125:'I',5126:'f'}[accessor['componentType']]
    width = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[accessor['type']]
    fmt = '<'+component*width
    size = struct.calcsize(fmt)
    offset = view.get('byteOffset',0)+accessor.get('byteOffset',0)
    return [struct.unpack_from(fmt,binary,offset+i*view.get('byteStride',size)) for i in range(accessor['count'])]


class ArenaModelAcceptance(unittest.TestCase):
    def test_current_character_sources_match_the_downloaded_motion_index(self):
        assets = ROOT / 'dist/arena-models'
        manifest = json.loads((assets / 'atelier-motion.json').read_text())
        self.assertEqual(manifest['representation'], 'directional-slices')
        self.assertEqual(manifest['directions'], 8)
        self.assertEqual(set(manifest['forms']), {'round', 'egg', 'triangle', 'pillow', 'cloud', 'pear'})
        for form in manifest['forms'].values():
            raw = (assets / form['atlas']).read_bytes()
            self.assertEqual(hashlib.sha256(raw).hexdigest(), form['sha256'])
            self.assertEqual(raw[:8], b'\x89PNG\r\n\x1a\n')
            self.assertEqual(raw[25], 6, 'RGBA preserves character cutouts')
        doc, _, _ = glb('cosmos-scene')
        self.assertTrue(doc['meshes'])
        for buffer in doc['buffers']:
            self.assertNotIn('uri', buffer, 'scene buffers must be self-contained')
        for image in doc.get('images', []):
            self.assertNotIn('uri', image, 'no hidden dependency on retired textures')

    def test_current_downloads_and_original_concepts_are_served_but_retired_outputs_are_not(self):
        class QuietHandler(Handler):
            def log_message(self, *args):
                pass
        http = ThreadingHTTPServer(('127.0.0.1', 0), QuietHandler)
        worker = threading.Thread(target=http.serve_forever, daemon=True)
        worker.start()
        routes = {
            '/arena/characters': 'dist/arena-characters.html',
            '/arena/assets': 'dist/arena-assets/index.html',
        }
        for directory, route in [('arena-models', 'arena-models'), ('arena-assets', 'arena/assets'), ('arena-characters', 'arena-characters')]:
            for file in (ROOT / 'dist' / directory).iterdir():
                if file.is_file() and file.name != 'index.html':
                    routes['/' + route + '/' + file.name] = str(file.relative_to(ROOT))
        for file in ('arena-models.js', 'arena-camera.js', 'arena-layout.js', 'arena-rounded.woff2', 'arena-rounded.LICENSE', 'arena-handwriting.woff2'):
            routes['/' + file] = 'dist/' + file
        retired = ['planetarium.glb', 'woodland.glb', 'scholar.glb', 'scholar.png', 'cosmos-cast.glb', 'cosmos-motion.json', 'plush-slices.json']
        for form in ('round', 'egg', 'triangle', 'pillow', 'cloud', 'pear'):
            retired += [f'cosmos-{form}.png', f'cosmos-{form}-motions.png', f'plush-{form}.png', f'plush-{form}-atlas.png']
        try:
            for route, file in routes.items():
                with self.subTest(route=route), urlopen(f'http://127.0.0.1:{http.server_port}' + route) as response:
                    self.assertEqual(response.status, 200)
                    self.assertEqual(response.read(), (ROOT / file).read_bytes())
            for file in retired:
                with self.subTest(retired=file):
                    self.assertFalse((ROOT / 'dist/arena-models' / file).exists())
                    with self.assertRaises(HTTPError) as error:
                        urlopen(f'http://127.0.0.1:{http.server_port}/arena-models/' + file)
                    self.assertEqual(error.exception.code, 404)
        finally:
            http.shutdown()
            http.server_close()
            worker.join()


if __name__ == '__main__':
    unittest.main()
