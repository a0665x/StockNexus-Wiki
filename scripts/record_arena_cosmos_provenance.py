"""Record current furniture, directional cast and runtime-rendered action export origins."""
import hashlib
import json
import struct
import zlib
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
SOURCE=ROOT/'design/arena-cosmos-v4'
def sha(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def origin(path,text):
    raw=path.read_bytes();parts=[raw[:8]];offset=8
    while offset<len(raw):
        length=struct.unpack_from('>I',raw,offset)[0];kind=raw[offset+4:offset+8];data=raw[offset+8:offset+8+length]
        if kind==b'IEND':
            value=b'impeccable:prompt\0'+text.encode();chunk=b'tEXt'+value
            parts.append(struct.pack('>I',len(value))+chunk+struct.pack('>I',zlib.crc32(chunk)))
        if not(kind==b'tEXt' and data.startswith(b'impeccable:prompt\0')):parts.append(raw[offset:offset+length+12])
        offset+=length+12
    path.write_bytes(b''.join(parts))

generators=['scripts/build_arena_cosmos.py','scripts/arena_cosmos_materials.py','scripts/render_arena_cosmos_frames.cjs','dist/arena-models.js','dist/arena-scene.js','scripts/arena-three-entry.mjs']
hashes={name:sha(ROOT/name) for name in generators}
for path in sorted((ROOT/'dist/arena-models').glob('atelier-*-motions.png')):
    origin(path,'Origin: WebGL export of the selected image-generated eight-view atelier plush using scripts/render_arena_cosmos_frames.cjs SHA-256 '+hashes['scripts/render_arena_cosmos_frames.cjs']+' and the shared runtime pose controller dist/arena-models.js SHA-256 '+hashes['dist/arena-models.js']+'. 8 world directions x 7 actions x 4 times. Source prompts: design/arena-cosmos-v4/atelier-prompts.json. This is a directional sprite export, not volumetric geometry or a new image-generation call.')
for path in sorted((SOURCE/'materials').glob('*.png')):
    origin(path,'Origin: deterministic surface field authored by scripts/arena_cosmos_materials.py SHA-256 '+hashes['scripts/arena_cosmos_materials.py']+'. No raster image-generation prompt. Packed into the furniture GLB; this metadata does not change pixels.')
assets=[*sorted((ROOT/'dist/arena-models').glob('atelier-*')),ROOT/'dist/arena-models/cosmos-scene.glb',SOURCE/'cosmos-scene.blend',SOURCE/'layout.json']
doc={'selected':'Fine-furred footless plush; seamless glass over a flowing galaxy','date':'2026-11-29 Asia/Taipei','method':'Authored Blender furniture, generated eight-view plush sources, depth-tested directional rendering and shared pose exports. Galaxy uses one generated emissive texture with a low-cost rotating UV loop. No tiles or main-scene edges.','prompts':['design/arena-cosmos-v4/atelier-prompts.json','design/arena-cosmos-v4/galaxy-prompt.json','design/arena-cosmos-v4/replan/prompts.json'],'generators':hashes,'assets':[{'path':str(p.relative_to(ROOT)),'bytes':p.stat().st_size,'sha256':sha(p)}for p in assets]}
(SOURCE/'runtime-provenance.json').write_text(json.dumps(doc,ensure_ascii=False,indent=2)+'\n')
print('Recorded',len(assets),'current assets')
