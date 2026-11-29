"""B-series woodland forum: actual geometry, flat expanse, three low risers.

Rebuild with Blender 3.0+ --background --python-exit-code 1 --python this-file.
The editable .blend retains object names; the shipped GLB batches by material.
The shared layout supplies runtime floor heights, camera targets and book picking.
"""
import json
import math
import random
import sys
from pathlib import Path

import bpy

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from arena_mesh_helpers import box, curve, ellipsoid, material, p, star

SOURCE = ROOT / 'design' / 'arena-woodland'
OUT = ROOT / 'dist' / 'arena-models'
LAYOUT = json.loads((SOURCE / 'layout.json').read_text())
random.seed(29)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)

wood = material('Honey oak', 'A56D40', rough=.72)
edge = material('Oak endgrain', '754A31', rough=.8)
grain = material('Carved oak grain', 'BD8856', rough=.78)
sage = material('Sage velvet', '899366', rough=.95)
seam = material('Linen piping', 'C9C19A', rough=.95)
leaf = material('Living olive leaves', '71875A', rough=.85)
leaf2 = material('Young sage leaves', '9BA976', rough=.85)
brass = material('Quiet antique gold', 'C29B57', metal=.48, rough=.43)
glow = material('Warm star lantern', 'FFE1A0', rough=.65, emission=1.5)
chalk = material('Deep green chalkboard', '283F38', rough=.96)
paper = material('Warm page edges', 'E0CEAB', rough=.95)
rose = material('Dusty rose bookcloth', 'AB7972', rough=.92)
blue = material('Slate bookcloth', '637A87', rough=.92)
stone = [material('Limestone '+str(i), c, rough=.96) for i, c in enumerate(['989B8B','AAA998','B5B09E','9FA293','BCB6A3'])]


def leaf_at(x, z, y, a=0, size=1):
    o = ellipsoid('Pointed vine leaf', x, z, y, .1*size, .24*size, .05*size, random.choice([leaf, leaf2]), segments=8, rings=4)
    o.rotation_euler[2] = a
    o.rotation_euler[0] = .5


def vine(x, z, y, length=1.8, direction=1):
    curve('Curling woody vine', [(x,z,y),(x+.18*direction,z-.06,y+.5),(x+.6*direction,z,y+.85),(x+length*direction,z,y+1)], .045, edge)
    for i in range(7):
        t=i/6
        leaf_at(x+t*length*direction, z+(.12 if i%2 else -.12), y+.45+.55*t, i*.9, .9)


def lantern(x, z, y, size=.23):
    curve('Lantern cord', [(x,z,y+.5),(x,z,y)], .018, brass, smooth=False)
    star('Soft star light', x,z,y-.12,size,glow,vertical=True)
    # Raised frame makes the lamp legible from an oblique viewing angle.
    curve('Star lamp outline', [(x,z,y+.15),(x+.13,z,y-.12),(x,z,y-.39),(x-.13,z,y-.12),(x,z,y+.15)], .025, brass, smooth=False)


def chair(x, z, base=0):
    for sx in [-1,1]:
        for dz in [-.33,.33]:
            curve('Short bowed chair leg', [(x+sx*.58,z+dz,base+.08),(x+sx*.48,z+dz,base+.4),(x+sx*.52,z+dz,base+.75)], .09, edge)
    box('Carved seat frame',x,z,base+.7,1.4,1.06,.17,wood,.12)
    box('Soft sage seat cushion',x,z,base+.86,1.22,.96,.25,sage,.12)
    # Low, rounded upholstered back with a wood arch instead of tall rigid bars.
    box('Sage upholstered back',x,z-.43,base+1.43,1.1,.2,.92,sage,.25)
    curve('Bent oak backrest',[(x-.63,z-.45,base+.77),(x-.66,z-.48,base+1.6),(x-.43,z-.48,base+1.95),(x+.43,z-.48,base+1.95),(x+.66,z-.48,base+1.6),(x+.63,z-.45,base+.77)],.095,wood)
    for side in [-1,1]:
        curve('Rounded chair arm',[(x+side*.6,z+.43,base+.9),(x+side*.62,z+.36,base+1.23),(x+side*.62,z-.4,base+1.3)],.065,wood)
    star('Chair stitch star',x,z-.305,base+1.55,.15,seam,vertical=True)


def book(x,z,y,width,depth,thickness,color,turn=0):
    before=set(bpy.data.objects)
    box('Text block',x,z,y,width-.13,depth-.12,thickness-.065,paper,.035)
    for h in [-thickness/2,thickness/2]:
        box('Cloth cover',x,z,y+h,width,depth,.045,color,.035)
    box('Rounded book spine',x,z+depth/2-.045,y,width,.1,thickness+.04,color,.04)
    for dx in [-width*.36,width*.36]:
        box('Spine gold band',x+dx,z+depth/2+.011,y,.045,.015,thickness+.015,brass,.008)
    for dy in [-.065,.025,.08]:
        if abs(dy)<thickness*.38:
            box('Visible paper layers',x,z-depth/2+.055,y+dy,width-.2,.01,.009,seam,0)
    if turn:
        for o in set(bpy.data.objects)-before:
            dx=o.location.x-x;dy=o.location.y+z
            o.location.x=x+dx*math.cos(turn)-dy*math.sin(turn)
            o.location.y=-z+dx*math.sin(turn)+dy*math.cos(turn)
            o.rotation_euler.z+=turn


def desk(x,z,base=0):
    box('Low rounded oak desktop',x,z,base+1.15,2.5,1.18,.22,wood,.16)
    box('Desk apron',x,z-.04,base+.94,2.2,.85,.22,edge,.09)
    for sx in [-1,1]:
        curve('Root-shaped desk leg',[(x+sx*1.1,z,base+.04),(x+sx*.88,z,base+.55),(x+sx*1.02,z,base+1.05)],.16,wood)
        curve('Root grain',[(x+sx*1.12,z+.15,base+.06),(x+sx*.89,z+.15,base+.58),(x+sx*1.02,z+.15,base+1.04)],.022,grain)
    for i in range(4):
        zz=z-.38+i*.23
        curve('Desktop flowing grain',[(x-1.04,zz,base+1.264),(x-.35,zz+.025,base+1.264),(x+.3,zz-.025,base+1.264),(x+1.04,zz,base+1.264)],.009,grain)
    book(x+.45,z,base+1.35,.72,.58,.14,blue)
    vine(x-1.02,z-.36,base+1.2,.9)
    lantern(x-.2,z-.36,base+2.05,.16)


# A continuous flat ground, with no circular base, perimeter wall or moat.
box('Continuous ground 200m',0,0,-.1,200,200,.16,stone[0],0)
pavers=[([],[]) for _ in stone]
for iz in range(-16,18):
    for ix in range(-16,17):
        # Thin flat paving is real geometry; joins reveal the plane's scale at any angle.
        x=ix*2.5+(1.25 if iz%2 else 0)
        verts,faces=random.choice(pavers);j=len(verts)
        verts.extend([p(x+dx,iz*1.8+dz,-.0025) for dx,dz in [(-1.23,-.88),(-1.23,.88),(1.23,.88),(1.23,-.88)]])
        faces.append((j,j+1,j+2,j+3))
for i,(verts,faces) in enumerate(pavers):
    mesh=bpy.data.meshes.new('Flat limestone paving');mesh.from_pydata(verts,[],faces);mesh.materials.append(stone[i])
    obj=bpy.data.objects.new('Open paving '+str(i),mesh);bpy.context.collection.objects.link(obj)

stage=LAYOUT['platform']
for i in range(stage['steps']):
    front=stage['front']-i*stage['tread']
    height=(i+1)*stage['riser']
    box('Review platform riser '+str(i+1),0,(stage['back']+front)/2,height/2,stage['width'],front-stage['back'],height,stone[2],.055)
    box('Oak step nosing '+str(i+1),0,front-.055,height+.012,stage['width']-.06,.14,.055,wood,.025)
for h in LAYOUT['reviewers']:
    chair(h['x'],h['z']-2.8,.9)
    desk(h['x'],h['z']-1.5,.9)

# An open, living arch frames the review platform without enclosing the plane.
for side in [-1,1]:
    x=side*5.8;z=-10.3
    curve('Garden arch trunk',[(x,z,0),(x-side*.3,z,1.7),(x+side*.1,z,3.6),(x-side*1.2,z,5.2),(side*2.2,z,5.6)],.19,wood)
    curve('Garden arch grain',[(x+side*.13,z+.12,.1),(x-side*.17,z+.12,1.7),(x+side*.2,z+.12,3.6),(x-side*1.13,z+.12,5.15)],.025,grain)
    for i in range(3):
        xx=x-side*(.4+i*1.15);yy=4.2+i*.55
        curve('Canopy twig',[(xx,z,yy),(xx+side*.8,z,yy+.6),(xx+side*1.5,z,yy+.7)],.065,wood)
        for j in range(6):leaf_at(xx+side*(j*.28),z+(j%2-.5)*.25,yy+.3+j*.08,j,1.3)
        lantern(xx,z+.1,yy-.3,.26)
curve('High vine bough',[(-2.2,-10.3,5.6),(0,-10.3,5.85),(2.2,-10.3,5.6)],.105,wood)

for side in [-1,1]:
    for i in range(4):
        x=side*LAYOUT['deskX'];z=i*3
        desk(x,z)
        chair(x,z-1.3)
    # Low visitor seats extend the space to the sides, without enclosing it.
    for z in [2.7,6.2]:
        chair(side*10.7,z)

# Large side board, with woody vines and a real canvas surface added at runtime.
b=LAYOUT['board']
x,z,y=b['x'],b['z'],b['y'];w,h=b['width'],b['height']
box('Blackboard backing',x,z,y,w+.34,.22,h+.35,edge,.12)
box('Blackboard slate',x,z+.13,y,w,.04,h,chalk,.05)
for sx in [-1,1]:
    xx=x+sx*(w/2+.13)
    curve('Blackboard upright',[(xx,z+.08,.08),(xx-.12*sx,z+.08,y-h/2),(xx,z+.08,y+h/2+.15)],.12,wood)
    box('Blackboard stable foot',xx,z+.05,.15,.6,1.3,.25,wood,.1)
for yy in [y-h/2-.14,y+h/2+.14]:
    curve('Blackboard carved border',[(x-w/2-.13,z+.14,yy),(x,z+.14,yy+.035),(x+w/2+.13,z+.14,yy)],.13,wood)
box('Chalk ledge',x,z+.34,y-h/2-.23,w+.6,.58,.17,wood,.07)
for sx in [-1,1]:
    vine(x+sx*(w/2-.2),z+.25,y+h/2-.65,1.2,-sx)
    lantern(x+sx*(w/2+.38),z+.15,y+h/2-.1,.19)

for kind,pos in LAYOUT['books'].items():
    x,z=pos['x'],pos['z']
    box(kind+' archive plinth',x,z,.1,2.55,1.75,.2,wood,.08)
    colors=[sage,blue,wood,rose,blue,sage,rose,wood,sage]
    for i,color in enumerate(colors):
        yy=.35+i*.27
        book(x+random.uniform(-.08,.08),z,yy,2.25-(i%3)*.11,1.45,.23,color,random.uniform(-.10,.10))
    star(kind+' archive cover star',x,z,2.64,.3,brass)

# A few open planting pockets anchor the room; none forms an enclosing boundary.
for x,z in [(-9,-6.7),(-11,10.5),(10.8,11.5),(-6,-10.5),(5,-10.5)]:
    box('Low oak planter',x,z,.22,1.8,1.1,.45,edge,.12)
    for i in range(11):
        leaf_at(x+random.uniform(-.7,.7),z+random.uniform(-.4,.4),.45+random.uniform(0,.25),random.random()*6,1.2)
    lantern(x,z,.95,.18)

bpy.context.scene['selection']='B-series woodland; clothed plush cast retained'
bpy.context.scene['layout']=json.dumps(LAYOUT)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(SOURCE/'woodland.blend'),compress=True)

# One draw per material, without hiding the authoring geometry in the editable file.
groups={}
for obj in list(bpy.context.scene.objects):
    if obj.type=='MESH': groups.setdefault(obj.data.materials[0].name,[]).append(obj)
for name,objects in groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    for obj in objects: obj.select_set(True)
    bpy.context.view_layer.objects.active=objects[0]
    bpy.ops.object.join()
    bpy.context.object.name=name
bpy.ops.export_scene.gltf(filepath=str(OUT/'woodland.glb'),export_format='GLB',export_yup=True,export_extras=True)
(ROOT/'dist'/'arena-layout.js').write_text('/* Generated from design/arena-woodland/layout.json by build_arena_woodland.py. */\n(function(root){const layout='+json.dumps(LAYOUT,separators=(',',':'))+';if(typeof module==="object")module.exports=layout;else root.ArenaLayout=layout;})(globalThis);\n')
print('WOODLAND_COMPLETE',len(bpy.context.scene.objects),'material batches')
