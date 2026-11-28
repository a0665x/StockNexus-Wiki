"""Asset acceptance: actual meshes, independent-skin inputs, motion and HTTP delivery."""
import json
from pathlib import Path
import struct
import threading
import unittest
from http.server import ThreadingHTTPServer
from urllib.request import urlopen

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
    def test_approved_environment_is_real_geometry_with_bounded_delivery_cost(self):
        g, _, raw = glb('planetarium')
        triangles = sum(g['accessors'][p['indices']]['count']//3 for m in g['meshes'] for p in m['primitives'])
        self.assertGreater(triangles, 10000)
        self.assertLess(triangles, 110000)
        self.assertLess(len(raw), 4_000_000)
        self.assertFalse(g.get('images'), 'the selected concept must not replace the scene as a flat image')
        names = {m['name'] for m in g['materials']}
        self.assertTrue({'Brushed_brass','Midnight_enamel','Blue_limestone','Warm_walnut'} <= names)
        for b in g['buffers']:
            self.assertNotIn('uri', b, 'runtime assets must be self-contained')
        self.assertTrue((ROOT/'design/arena-d-series/planetarium.blend').is_file())

    def test_short_scholar_has_fully_weighted_skin_and_distinct_animation_frames(self):
        g, binary, raw = glb('scholar')
        self.assertLess(len(raw), 800_000)
        self.assertEqual(len(g['skins']), 1)
        self.assertEqual(len(g['skins'][0]['joints']), 15)
        self.assertEqual(sum('skin' in n for n in g['nodes']), 4)
        joints = set()
        for mesh in g['meshes']:
            for primitive in mesh['primitives']:
                weights = values(g,binary,primitive['attributes']['WEIGHTS_0'])
                indices = values(g,binary,primitive['attributes']['JOINTS_0'])
                for w, ids in zip(weights,indices):
                    self.assertAlmostEqual(sum(w),1,places=5)
                    joints.update(i for weight,i in zip(w,ids) if weight > 0)
        self.assertGreaterEqual(len(joints), 14)
        clips = {a['name']:a for a in g['animations']}
        self.assertEqual(set(clips), {'Idle','Walk','Read','Talk','Drag'})
        animated = 0
        for channel in clips['Walk']['channels']:
            sampler = clips['Walk']['samplers'][channel['sampler']]
            frames = values(g,binary,sampler['output'])
            if len(set(frames)) > 2:
                animated += 1
                self.assertGreaterEqual(len(frames), 9)
        self.assertGreaterEqual(animated, 5, 'walking must articulate limbs, not slide the root')
        self.assertTrue((ROOT/'design/arena-d-series/scholar.blend').is_file())

    def test_browser_receives_the_binary_and_thumbnail_through_production_handler(self):
        http = ThreadingHTTPServer(('127.0.0.1',0), Handler)
        worker = threading.Thread(target=http.serve_forever,daemon=True)
        worker.start()
        try:
            for name, mime in [('planetarium.glb','model/gltf-binary'),('scholar.glb','model/gltf-binary'),('scholar.png','image/png')]:
                with urlopen(f'http://127.0.0.1:{http.server_port}/arena-models/{name}') as response:
                    self.assertEqual(response.headers['Content-Type'],mime)
                    self.assertEqual(response.read(),(ROOT/'dist/arena-models'/name).read_bytes())
            with urlopen(f'http://127.0.0.1:{http.server_port}/arena-models.js') as response:
                self.assertEqual(response.status,200)
        finally:
            http.shutdown();http.server_close();worker.join()


if __name__ == '__main__':
    unittest.main()
