"""BDD: current furniture geometry, navigation and downloadable motion exports."""
import json
import struct
import threading
import unittest
from pathlib import Path
from http.server import ThreadingHTTPServer
from urllib.request import urlopen
from server import Handler
from test_arena_models import glb, values

ROOT=Path(__file__).resolve().parents[1]

class CosmosAcceptance(unittest.TestCase):
    def test_scene_and_navigation_share_the_selected_layout(self):
        doc,binary,raw=glb('cosmos-scene')
        layout=json.loads((ROOT/'design/arena-cosmos-v4/layout.json').read_text())
        self.assertEqual(json.loads(doc['scenes'][0]['extras']['layout']),layout)
        points=[]
        for node in doc['nodes']:
            if 'mesh' not in node:continue
            q=node.get('rotation',[0,0,0,1]);scale=node.get('scale',[1,1,1]);offset=node.get('translation',[0,0,0])
            for prim in doc['meshes'][node['mesh']]['primitives']:
                for rawpoint in values(doc,binary,prim['attributes']['POSITION']):
                    x,y,z=[rawpoint[i]*scale[i] for i in range(3)]
                    tx,ty,tz=2*(q[1]*z-q[2]*y),2*(q[2]*x-q[0]*z),2*(q[0]*y-q[1]*x)
                    points.append((x+q[3]*tx+q[1]*tz-q[2]*ty+offset[0],y+q[3]*ty+q[2]*tx-q[0]*tz+offset[1],z+q[3]*tz+q[0]*ty-q[1]*tx+offset[2]))
        for depth,top in [(-4.5,.3),(-5.15,.6),(-5.8,.9)]:
            self.assertTrue(any(abs(z-depth)<.06 and abs(y-top)<.06 and abs(x)<5.5 for x,y,z in points))
        for center in [-2.5,2.5]:
            stack=[(x,y,z) for x,y,z in points if abs(x-center)<1.4 and abs(z-1)<1]
            self.assertGreater(max(y for _,y,_ in stack),2.5)
            self.assertGreater(max(x for x,_,_ in stack)-min(x for x,_,_ in stack),2.2)
        self.assertLess(max(p[0] for p in points)-min(p[0] for p in points),40)
        self.assertIn('no floor tiles or connection lines',doc['scenes'][0]['extras']['selection'])
        self.assertEqual(layout['platform']['steps'],3)
        self.assertEqual(len(layout['reviewers']),3)
        self.assertLess(len(raw),9_000_000)
        self.assertTrue(any(m.get('normalTexture') for m in doc['materials']))
        self.assertLess(sum(doc['accessors'][p['indices']]['count']//3 for m in doc['meshes'] for p in m['primitives']),70000)

    def test_current_directional_exports_match_all_six_forms_and_seven_actions(self):
        manifest=json.loads((ROOT/'dist/arena-models/atelier-motion.json').read_text())
        self.assertEqual(manifest['representation'],'directional-slices')
        self.assertEqual(manifest['directions'],8)
        self.assertEqual(len(manifest['forms']),6)
        self.assertEqual(len(manifest['exports']['actions']),7)
        for form in manifest['forms']:
            raw=(ROOT/f'dist/arena-models/atelier-{form}-motions.png').read_bytes()
            self.assertEqual(struct.unpack('>II',raw[16:24]),(1024,3584))
            self.assertEqual(raw[25],6)
            self.assertIn(b'impeccable:prompt',raw)

    def test_every_current_asset_and_motion_index_is_public_and_matches_disk(self):
        server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
        thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
        try:
            assets=['arena-progress.js','arena-panels.js','arena-models/atelier-galaxy.png',*['arena-models/atelier-'+f+'-motions.png'for f in ['round','egg','triangle','pillow','cloud','pear']],'arena-models/atelier-motion.json',*['arena-models/atelier-'+f+'.png' for f in ['round','egg','triangle','pillow','cloud','pear']],'arena-spatial.js','arena-models/cosmos-scene.glb']
            for file in assets:
                with self.subTest(file=file),urlopen(f'http://127.0.0.1:{server.server_port}/'+file) as response:
                    self.assertEqual(response.status,200);self.assertEqual(response.read(),(ROOT/'dist'/file).read_bytes())
        finally:server.shutdown();server.server_close();thread.join()
