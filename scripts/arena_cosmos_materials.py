"""Authored repeatable PBR surface maps, packed into the C-series GLBs.

These are mathematical material fields, not replacements for illustration plates.
256px maps and explicit mesh UVs keep the cost independent of furniture count.
"""
import math
import bpy
import numpy as np
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'design/arena-cosmos-v4/materials'
OUT.mkdir(parents=True, exist_ok=True)
cache = {}

def maps(kind):
    if kind in cache:
        return cache[kind]
    n = 256
    y, x = np.mgrid[0:n, 0:n] / n
    rng = np.random.RandomState(417)
    noise = rng.uniform(-1, 1, (n, n))
    if kind == 'oak':
        warp = y * 12 + .16*np.sin(x*math.tau) + .08*np.sin(x*math.tau*3+y*math.tau*2)
        h = .48+.19*np.sin(warp*math.tau)+.10*np.sin(warp*math.tau*3)+noise*.025
        value = .81+h*.18
    elif kind == 'paper':
        h = .48+.17*np.sin(y*math.tau*93+np.sin(x*math.tau*3)*.3)+noise*.07
        value = .76+h*.24
    elif kind == 'velvet':
        h = .5+.11*np.sin((x*90+y*9+np.sin(y*math.tau*4)*.1)*math.tau)+noise*.1
        value = .93+h*.07
    elif kind == 'leather':
        h = .5+.12*np.sin(x*math.tau*47)*np.sin(y*math.tau*53)+noise*.13
        value = .83+h*.17
    else:
        h = .5+.13*np.sin(x*math.tau*2+np.sin(y*math.tau)*1.3)+.11*np.cos(y*math.tau*3-x*math.tau)+noise*.035
        value = .76+h*.22
    gy, gx = np.gradient(h)
    strength = (.9 if kind == 'velvet' else 1.7) * n / 512
    normal = np.stack((-gx*strength, -gy*strength, np.ones_like(x)), axis=2)
    normal /= np.linalg.norm(normal, axis=2, keepdims=True)
    result = []
    for suffix, pixels in [('color', np.stack((value,value,value,np.ones_like(x)), axis=2)),
                           ('normal', np.concatenate((normal*.5+.5,np.ones((n,n,1))),axis=2))]:
        image = bpy.data.images.new(kind+' '+suffix,n,n,alpha=True)
        image.colorspace_settings.name = 'sRGB' if suffix == 'color' else 'Linear'
        image.pixels.foreach_set(pixels.astype(np.float32).ravel())
        image.filepath_raw = str(OUT/(kind+'-'+suffix+'.png'))
        image.file_format='PNG';image.save();image.pack()
        result.append(image)
    cache[kind] = result
    return result

def apply_map(mat, kind, vertex=False):
    color, normal = maps(kind)
    tree = mat.node_tree; bs = tree.nodes.get('Principled BSDF')
    texture = tree.nodes.new('ShaderNodeTexImage');texture.image=color
    multiply = tree.nodes.new('ShaderNodeMixRGB');multiply.blend_type='MULTIPLY'
    multiply.inputs[0].default_value=1
    multiply.inputs[1].default_value=bs.inputs['Base Color'].default_value
    tree.links.new(texture.outputs['Color'],multiply.inputs[2])
    # glTF can directly export base texture times factor. Vertex gradients are separate.
    tree.links.new(multiply.outputs['Color'],bs.inputs['Base Color'])
    tex = tree.nodes.new('ShaderNodeTexImage');tex.image=normal
    node = tree.nodes.new('ShaderNodeNormalMap');node.inputs['Strength'].default_value=.45 if kind=='velvet' else .7
    tree.links.new(tex.outputs['Color'],node.inputs['Color']);tree.links.new(node.outputs['Normal'],bs.inputs['Normal'])
    mat['surface']=kind

def uv_project(obj, kind):
    """Per-face local projection preserves grain through batching and rotations."""
    if obj.type!='MESH':return
    uv=obj.data.uv_layers.get('UVMap') or obj.data.uv_layers.new(name='UVMap')
    for face in obj.data.polygons:
        axis=max(range(3),key=lambda a:abs(face.normal[a]))
        for li in face.loop_indices:
            v=obj.data.vertices[obj.data.loops[li].vertex_index].co
            if kind=='paper':a,b=(v.x if axis!=0 else v.y),v.z
            elif axis==2:a,b=v.x,v.y
            elif axis==1:a,b=v.x,v.z
            else:a,b=v.y,v.z
            scale=2 if kind in ['velvet','leather'] else .55
            uv.data[li].uv=(a*scale,b*scale)
