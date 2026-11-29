"""C-series deep sky atelier: actual geometry, flat expanse, three low risers.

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
from arena_mesh_helpers import box, curve, ellipsoid, material, p, star, ring, cylinder
from arena_cosmos_materials import apply_map,uv_project

SOURCE = ROOT / 'design' / 'arena-cosmos-v4'
OUT = ROOT / 'dist' / 'arena-models'
LAYOUT = json.loads((SOURCE / 'layout.json').read_text())
random.seed(29)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)

wood = material('Honey oak', '67452F', rough=.64)
edge = material('Oak endgrain', '38291F', rough=.76)
grain = material('Carved oak grain', '97704B', rough=.72)
sage = material('Sage velvet', '586447', rough=.95)
seam = material('Linen piping', 'C3B58C', rough=.95)
leaf = material('Living olive leaves', '71875A', rough=.85)
leaf2 = material('Young sage leaves', '9BA976', rough=.85)
brass = material('Quiet antique gold', 'C29B57', metal=.48, rough=.43)
glow = material('Warm star lantern', 'FFE7B4', rough=.65, emission=1.5)
chalk = material('Deep green chalkboard', '283F38', rough=.96)
paper = material('Warm page edges', 'E0CEAB', rough=.95)
rose = material('Dusty rose bookcloth', '745267', rough=.92)
blue = material('Slate bookcloth', '39445D', rough=.92)
stone = [material('Limestone '+str(i), c, rough=.94) for i, c in enumerate(['353E52','394255','424958','3B4353','494B59'])]
for mat in [wood,edge,grain]:apply_map(mat,'oak')
apply_map(sage,'velvet');apply_map(paper,'paper')
for mat in [rose,blue]:apply_map(mat,'leather')
for mat in stone:apply_map(mat,'stone')


def cushion(x,z,base):
    # A closed, yielding upholstered volume. Tuft depressions are geometry.
    verts=[];faces=[];nu,nv=16,16
    for back in [False,True]:
        for j in range(nv+1):
            v=-1+2*j/nv
            for i in range(nu+1):
                u=-1+2*i/nu
                xx=u*(.53-.055*v*v);yy=1.48+v*.57
                bulge=.17*(1-u*u)*(1-v*v)
                dent=sum(.045*math.exp(-((u-a)**2+(v-b)**2)/.025) for a in [-.48,.48] for b in [-.35,.35])
                depth=-.43+(-.10 if back else .13+bulge-dent)
                verts.append(p(x+xx,z+depth,base+yy))
    layer=(nu+1)*(nv+1)
    for side in [0,1]:
        for j in range(nv):
            for i in range(nu):
                a=side*layer+j*(nu+1)+i;face=(a,a+1,a+nu+2,a+nu+1)
                faces.append(face if side==0 else tuple(reversed(face)))
    outline=[j*(nu+1) for j in range(nv+1)]+[nv*(nu+1)+i for i in range(1,nu+1)]+[j*(nu+1)+nu for j in range(nv-1,-1,-1)]+list(range(nu-1,0,-1))
    for a,b in zip(outline,outline[1:]+outline[:1]):faces.append((a,b,b+layer,a+layer))
    data=bpy.data.meshes.new('Hand-tufted curved upholstery');data.from_pydata(verts,[],faces);data.materials.append(sage)
    obj=bpy.data.objects.new('Yielding sage upholstery',data);bpy.context.collection.objects.link(obj)
    for f in data.polygons:f.use_smooth=True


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
    ellipsoid('Soft sage seat cushion',x,z,base+.85,.64,.5,.18,sage,segments=20,rings=10)
    # Low, rounded upholstered back with a wood arch instead of tall rigid bars.
    cushion(x,z,base)
    curve('Bent oak backrest',[(x-.63,z-.45,base+.77),(x-.66,z-.48,base+1.6),(x-.43,z-.48,base+1.95),(x+.43,z-.48,base+1.95),(x+.66,z-.48,base+1.6),(x+.63,z-.45,base+.77)],.095,wood)
    for side in [-1,1]:
        curve('Rounded chair arm',[(x+side*.6,z+.43,base+.9),(x+side*.62,z+.36,base+1.23),(x+side*.62,z-.4,base+1.3)],.065,wood)
    curve('Upholstery welt',[ (x-.51,z-.30,base+1.02),(x-.53,z-.31,base+1.75),(x-.36,z-.31,base+2.0),(x+.36,z-.31,base+2.0),(x+.53,z-.31,base+1.75),(x+.51,z-.30,base+1.02)],.015,seam)
    for xx in [-.3,.3]:
        for yy in [1.28,1.68]:ellipsoid('Velvet tuft',x+xx,z-.22,base+yy,.032,.025,.032,edge,segments=8,rings=4)
    curve('Cushion stitched piping',[(x-.52,z+.39,base+.96),(x+.52,z+.39,base+.96),(x+.52,z-.39,base+.96),(x-.52,z-.39,base+.96),(x-.52,z+.39,base+.96)],.012,seam)
    for xx in [-.49,.49]:
        curve('Back carved fluting',[(x+xx,z-.33,base+1.05),(x+xx,z-.33,base+1.65)],.012,brass)
    for side in [-1,1]:
        curve('Carved arm scroll',[(x+side*.62,z+.38,base+1.22),(x+side*.63,z+.50,base+1.15),(x+side*.63,z+.42,base+1.02),(x+side*.61,z+.27,base+1.08)],.032,grain)
        curve('Chair side tracery',[(x+side*.6,z+.3,base+.7),(x+side*.65,z,base+.46),(x+side*.59,z-.28,base+.7)],.03,wood)
    star('Crest inlay',x,z-.46,base+2.03,.095,brass,vertical=True)



def book(x,z,y,width,depth,thickness,color,turn=0):
    before=set(bpy.data.objects)
    box('Text block',x,z,y,width-.14,depth-.16,thickness-.12,paper,.065)
    for h in [-thickness/2,thickness/2]:
        box('Cloth cover',x,z,y+h,width,depth,.065,color,.045)
    box('Rounded book spine',x,z+depth/2-.045,y,width,.15,thickness+.04,color,.07)
    for dx in [-width*.36,width*.36]:
        box('Spine gold band',x+dx,z+depth/2+.04,y,.055,.025,thickness+.04,brass,.012)
    for dy in [i*.035 for i in range(-12,13)]:
        if abs(dy)<thickness*.38:
            curve('Uneven page signatures',[(x-width*.43,z-depth/2+.064,y+dy),(x,z-depth/2+.075,y+dy+.008),(x+width*.43,z-depth/2+.064,y+dy)],.006,seam,smooth=False)
    if thickness>.4:
        star('Leather spine blind-stamp',x,z+depth/2+.124,y,.15,brass,vertical=True)
        ring('Stamped cover medallion',x,z,y+thickness/2+.043,width*.19,.013,brass)
        star('Cover compass inlay',x,z,y+thickness/2+.048,width*.15,brass)
    for xx in [-width*.41,width*.41]:
        for zz in [-depth*.4,depth*.4]:
            box('Gilt leather cover corner',x+xx,z+zz,y+thickness/2+.028,.15,.13,.015,brass,.015)
    if turn:
        for o in set(bpy.data.objects)-before:
            dx=o.location.x-x;dy=o.location.y+z
            o.location.x=x+dx*math.cos(turn)-dy*math.sin(turn)
            o.location.y=-z+dx*math.sin(turn)+dy*math.cos(turn)
            o.rotation_euler.z+=turn


def desk(x,z,base=0):
    box('Low rounded oak desktop',x,z,base+1.15,2.5,1.18,.22,wood,.16)
    box('Moulded desktop lip',x,z,base+1.07,2.58,1.23,.065,grain,.075)
    box('Desk apron',x,z-.04,base+.94,2.2,.85,.22,edge,.09)
    for sx in [-1,1]:
        curve('Root-shaped desk leg',[(x+sx*1.1,z,base+.04),(x+sx*.88,z,base+.55),(x+sx*1.02,z,base+1.05)],.16,wood)
        curve('Root grain',[(x+sx*1.12,z+.15,base+.06),(x+sx*.89,z+.15,base+.58),(x+sx*1.02,z+.15,base+1.04)],.022,grain)
    for i in range(4):
        zz=z-.38+i*.23
        curve('Desktop flowing grain',[(x-1.04,zz,base+1.264),(x-.35,zz+.025,base+1.264),(x+.3,zz-.025,base+1.264),(x+1.04,zz,base+1.264)],.009,grain)
    box('Desk solid carved front',x,z+.4,base+.61,1.95,.12,.72,edge,.06)
    for xx in [-.68,0,.68]:
        box('Raised desk panel',x+xx,z+.48,base+.6,.59,.055,.54,wood,.035)
        star('Desk panel gilt inlay',x+xx,z+.515,base+.61,.11,brass,vertical=True)
        for side in [-1,1]:
            curve('Carved foliate panel',[(x+xx+side*.06,z+.52,base+.43),(x+xx+side*.20,z+.52,base+.53),(x+xx+side*.16,z+.52,base+.74),(x+xx+side*.08,z+.52,base+.68)],.016,grain)
    for xx in [-.98,.98]:
        box('Joinery corner block',x+xx,z+.45,base+.88,.18,.18,.18,grain,.025)
    box('Writing mat',x-.08,z+.06,base+1.275,1.05,.68,.018,sage,.035)
    book(x+.6,z-.03,base+1.37,.62,.53,.17,blue)
    book(x+.6,z-.03,base+1.56,.59,.50,.16,sage)
    cylinder('Bronze inkwell',x-.66,z+.12,base+1.32,.09,.09,brass,segments=12)
    curve('Quill shaft',[(x-.66,z+.12,base+1.35),(x-.58,z+.08,base+1.64),(x-.46,z+.06,base+1.8)],.014,seam)
    ellipsoid('Quill vane',x-.51,z+.06,base+1.68,.065,.018,.17,paper,segments=10,rings=6)
    vine(x-1.02,z-.36,base+1.2,.9)
    lantern(x-.2,z-.36,base+2.05,.16)


# The continuous glass and moving galaxy are runtime surfaces, with no paving geometry.
stage=LAYOUT['platform']
for i in range(stage['steps']):
    front=stage['front']-i*stage['tread']
    height=(i+1)*stage['riser']
    box('Review platform riser '+str(i+1),0,(stage['back']+front)/2,height/2,stage['width'],front-stage['back'],height,stone[2],.055)
    box('Oak step nosing '+str(i+1),0,front-.055,height+.012,stage['width']-.06,.14,.055,wood,.025)
for h in LAYOUT['reviewers']:
    chair(h['x'],h['z']+LAYOUT['reviewChairOffset'],.9)
    desk(h['x'],h['z']+LAYOUT['reviewDeskOffset'],.9)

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

# A rear observatory frame gives the star field depth without enclosing the floor.
for x in [-14,-6.2,6.2,14]:
    box('Observatory pier',x,-14,3.9,.38,.55,7.8,edge,.09)
    for dx in [-.25,.25]:
        curve('Fluted pier edge',[(x+dx,-13.7,.1),(x+dx,-13.7,7.4)],.045,wood)
    box('Pier stone foot',x,-14,.3,.9,.9,.6,stone[3],.08)
for left,right in [(-14,-6.2),(-6.2,6.2),(6.2,14)]:
    mid=(left+right)/2
    curve('Vaulted rear arch',[(left,-14,4.8),(left+.6,-14,7.5),(mid,-14,9.2),(right-.6,-14,7.5),(right,-14,4.8)],.19,wood)
    curve('Vault inner gold seam',[(left+.18,-13.85,4.8),(left+.8,-13.85,7.35),(mid,-13.85,8.95),(right-.8,-13.85,7.35),(right-.18,-13.85,4.8)],.022,brass)
    lantern(mid,-13.5,7.4,.37)
for side in [-1,1]:
    curve('Outer overhead branch',[(side*14,-14,4),(side*15,-10,6.6),(side*12,-7,7.6)],.24,wood)
    vine(side*12,-7,7.0,1.5,-side)

for side in [-1,1]:
    for i in range(4):
        x=side*LAYOUT['deskX'];z=LAYOUT['deskRows'][i]
        desk(x,z)
        chair(x,z-1.3)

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
    colors=[blue,rose,blue] if kind=='news' else [rose,blue,rose]
    for i,color in enumerate(colors):
        yy=.62+i*.80
        book(x+random.uniform(-.06,.06),z,yy,2.35-(i%2)*.12,1.55,.73,color,(math.pi if i!=1 else 0)+random.uniform(-.09,.09))
    star(kind+' archive cover star',x,z,2.64,.3,brass)
    vine(x-1.1,z+.45,.12,1.3)
    vine(x+1.08,z-.4,1.35,1.1,-1)

# A few open planting pockets anchor the room; none forms an enclosing boundary.
for x,z in [(-9,-6.7),(-11,10.5),(10.8,11.5),(-6,-10.5),(5,-10.5)]:
    box('Low oak planter',x,z,.22,1.8,1.1,.45,edge,.12)
    for i in range(11):
        leaf_at(x+random.uniform(-.7,.7),z+random.uniform(-.4,.4),.45+random.uniform(0,.25),random.random()*6,1.2)
    lantern(x,z,.95,.18)


# Bookshelves sit behind the sides, leaving the ground and sky open.
for side in [-1,1]:
    x=side*10.3;z=-12
    for xx in [-1.5,1.5]:box('Archive shelf upright',x+xx,z,2.1,.18,.6,4.2,wood,.06)
    for yy in [.25,1.45,2.65,3.85]:
        box('Archive shelf board',x,z,yy,3.2,.75,.14,wood,.045)
        for j in range(8):
            height=random.uniform(.6,1.0);xx=x-1.25+j*.35
            color=random.choice([sage,blue,rose,edge])
            box('Standing leather volume',xx,z,yy+.12+height/2,.24,.5,height,color,.025)
            for dy in [-.22,.22]:box('Standing volume gilt band',xx,z+.26,yy+.12+height/2+dy,.24,.012,.026,brass,0)
    vine(x-1.5,z+.45,1.5,2.3)

for obj in bpy.context.scene.objects:
    if obj.type=='MESH' and obj.data.materials:
        surface=obj.data.materials[0].get('surface')
        if surface:uv_project(obj,surface)
bpy.context.scene['selection']='Glass galaxy atelier; no floor tiles or connection lines'
bpy.context.scene['layout']=json.dumps(LAYOUT)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(SOURCE/'cosmos-scene.blend'),compress=True)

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
    obj=bpy.context.object
    if len(obj.data.polygons)>800:
        dec=obj.modifiers.new('Bounded detail', 'DECIMATE');dec.ratio=.36
        bpy.ops.object.modifier_apply(modifier=dec.name)
bpy.ops.export_scene.gltf(filepath=str(OUT/'cosmos-scene.glb'),export_format='GLB',export_yup=True,export_extras=True)
(ROOT/'dist'/'arena-layout.js').write_text('/* Generated from design/arena-cosmos-v4/layout.json by build_arena_cosmos.py. */\n(function(root){const layout='+json.dumps(LAYOUT,separators=(',',':'))+';if(typeof module==="object")module.exports=layout;else root.ArenaLayout=layout;})(globalThis);\n')
print('COSMOS_SCENE_COMPLETE',len(bpy.context.scene.objects),'material batches')
