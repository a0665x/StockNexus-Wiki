"""BDD: archived prototype meshes remain valid; the current room is furniture-only and served byte-for-byte."""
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
    def test_six_footless_unclothed_forms_have_volume_gradients_and_opaque_surfaces(self):
        doc,binary,raw=glb('cosmos-cast')
        forms={n['name']:n for n in doc['nodes'] if n.get('extras',{}).get('form')}
        self.assertEqual(set(forms),{'round','egg','triangle','pillow','cloud','pear'})
        for name,root in forms.items():
            self.assertEqual(root['extras']['feet'],0)
            self.assertEqual(root['extras']['outfit'],'none')
            points=[];colors=set()
            for index in root['children']:
                node=doc['nodes'][index]
                for primitive in doc['meshes'][node['mesh']]['primitives']:
                    material=doc['materials'][primitive['material']]
                    self.assertEqual(material.get('alphaMode','OPAQUE'),'OPAQUE')
                    positions=values(doc,binary,primitive['attributes']['POSITION'])
                    points.extend(positions)
                    if 'COLOR_0' in primitive['attributes']:
                        colors.update(tuple(v) for v in values(doc,binary,primitive['attributes']['COLOR_0']))
            # The geometry cannot be a flat sprite disguised by metadata.
            for axis in range(3):self.assertGreater(max(p[axis] for p in points)-min(p[axis] for p in points),.8,name)
            self.assertGreater(len(colors),20)
        self.assertLess(len(raw),3_500_000)
        self.assertTrue(doc.get('images'))
        self.assertTrue(any(m.get('normalTexture') for m in doc['materials']))
        self.assertLess(sum(doc['accessors'][p['indices']]['count']//3 for m in doc['meshes'] for p in m['primitives']),45000)

    def test_motion_sheets_cover_every_form_action_and_world_view(self):
        manifest=json.loads((ROOT/'dist/arena-models/cosmos-motion.json').read_text())['atlases']
        self.assertEqual(manifest['views'],['front','right','back','left'])
        self.assertEqual(len(manifest['actions']),7)
        for form in ['round','egg','triangle','pillow','cloud','pear']:
            raw=(ROOT/f'dist/arena-models/cosmos-{form}-motions.png').read_bytes()
            self.assertEqual(raw[:8],b'\x89PNG\r\n\x1a\n')
            self.assertEqual(struct.unpack('>II',raw[16:24]),(640,4480))
            self.assertEqual(raw[25],6,'RGBA export')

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
            assets=['arena-progress.js','arena-panels.js','arena-models/atelier-galaxy.png',*['arena-models/atelier-'+f+'-motions.png'for f in ['round','egg','triangle','pillow','cloud','pear']],'arena-models/atelier-motion.json',*['arena-models/atelier-'+f+'.png' for f in ['round','egg','triangle','pillow','cloud','pear']],'arena-spatial.js','arena-models/cosmos-cast.glb','arena-models/cosmos-scene.glb','arena-models/cosmos-motion.json']
            assets += ['arena-models/cosmos-'+f+suffix+'.png' for f in ['round','egg','triangle','pillow','cloud','pear'] for suffix in ['', '-motions']]
            for file in assets:
                with self.subTest(file=file),urlopen(f'http://127.0.0.1:{server.server_port}/'+file) as response:
                    self.assertEqual(response.status,200);self.assertEqual(response.read(),(ROOT/'dist'/file).read_bytes())
        finally:server.shutdown();server.server_close();thread.join()
