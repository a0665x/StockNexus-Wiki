"""BDD for the shipped mesh, shared navigation elevations and HTTP delivery."""
import json
from pathlib import Path
import threading
import unittest
from http.server import ThreadingHTTPServer
from urllib.request import urlopen

from server import Handler
from test_arena_models import glb, values

ROOT = Path(__file__).resolve().parents[1]


class WoodlandAcceptance(unittest.TestCase):
    def test_scene_is_a_flat_expanding_mesh_with_three_real_risers_and_large_books(self):
        doc, binary, raw = glb('woodland')
        self.assertLess(len(raw), 4_000_000)
        self.assertFalse(doc.get('images'), 'The environment must remain geometry when orbited')
        self.assertLess(sum(doc['accessors'][p['indices']]['count']//3 for m in doc['meshes'] for p in m['primitives']), 110_000)
        points=[]
        for node in doc['nodes']:
            if 'mesh' not in node:
                continue
            # All tested structural geometry has translation-only transforms.
            # Leaf batches may retain the first leaf's tilt; they are irrelevant here.
            if 'rotation' in node:
                continue
            offset=node.get('translation',[0,0,0])
            for primitive in doc['meshes'][node['mesh']]['primitives']:
                points.extend(tuple(v[i]+offset[i] for i in range(3)) for v in values(doc,binary,primitive['attributes']['POSITION']))
        self.assertGreater(max(p[0] for p in points)-min(p[0] for p in points), 190)
        self.assertGreater(max(p[2] for p in points)-min(p[2] for p in points), 190)
        # Physical vertices at each front edge, rather than trusting layout metadata.
        for depth, top in [(-4.5,.3),(-5.15,.6),(-5.8,.9)]:
            edge=[y for x,y,z in points if abs(z-depth)<.06 and abs(x)<5.5]
            self.assertTrue(any(abs(y-top)<.06 for y in edge), (depth,top))
        for center in [-2,2]:
            stack=[(x,y,z) for x,y,z in points if abs(x-center)<1.4 and abs(z-1)<1]
            self.assertGreater(max(y for _,y,_ in stack), 2.5)
            self.assertGreater(max(x for x,_,_ in stack)-min(x for x,_,_ in stack), 2.2)
        for buffer in doc['buffers']:
            self.assertNotIn('uri',buffer)
        layout=json.loads((ROOT/'design/arena-woodland/layout.json').read_text())
        self.assertEqual(json.loads(doc['scenes'][0]['extras']['layout']),layout)
        self.assertTrue((ROOT/'design/arena-woodland/woodland.blend').is_file())

    def test_server_delivers_scene_camera_layout_and_chinese_font_as_actual_bytes(self):
        server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
        thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
        try:
            for file,mime in [('arena-models/woodland.glb','model/gltf-binary'),('arena-camera.js','text/javascript'),('arena-layout.js','text/javascript'),('arena-rounded.woff2','font/woff2'),('arena-rounded.LICENSE','text/plain')]:
                with self.subTest(file=file),urlopen(f'http://127.0.0.1:{server.server_port}/'+file) as response:
                    self.assertEqual(response.status,200)
                    self.assertIn(mime,response.headers['Content-Type'])
                    self.assertEqual(response.read(),(ROOT/'dist'/file).read_bytes())
        finally:
            server.shutdown();server.server_close();thread.join()


if __name__=='__main__':
    unittest.main()
