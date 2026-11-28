"""Author the approved D-series assets. Run with Blender 3.0+ --background --python.

No downloaded meshes, image planes, baked graph edges or paid model services.
World helpers use (x, depth, height); glTF converts Blender Z-up to Three.js Y-up.
"""
import math
import random
from pathlib import Path

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'dist' / 'arena-models'
SOURCE = ROOT / 'design' / 'arena-d-series'
OUT.mkdir(exist_ok=True)
SOURCE.mkdir(exist_ok=True)
random.seed(10)


def p(x, d, h):
    return (x, -d, h)


def material(name, hex_color, metal=0, rough=.5, emission=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    rgb = [int(hex_color[i:i+2], 16) / 255 for i in (0, 2, 4)]
    rgb = [v / 12.92 if v < .04045 else ((v + .055) / 1.055) ** 2.4 for v in rgb]
    node = mat.node_tree.nodes.get('Principled BSDF')
    node.inputs['Base Color'].default_value = (*rgb, 1)
    node.inputs['Metallic'].default_value = metal
    node.inputs['Roughness'].default_value = rough
    node.inputs['Emission'].default_value = (*rgb, 1)
    node.inputs['Emission Strength'].default_value = emission
    mat.diffuse_color = (*rgb, 1)
    return mat


def finish(obj, name, mat, bone=None):
    obj.name = name
    obj.data.materials.append(mat)
    if bone:
        obj.vertex_groups.new(name=bone).add(list(range(len(obj.data.vertices))), 1, 'REPLACE')
    for face in obj.data.polygons:
        face.use_smooth = True
    return obj


def box(name, x, d, h, sx, sd, sh, mat, bevel=.04, bone=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p(x, d, h))
    obj = bpy.context.object
    obj.scale = (sx, sd, sh)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        mod = obj.modifiers.new('rounded crafted edges', 'BEVEL')
        mod.width = bevel
        mod.segments = 2
        bpy.ops.object.modifier_apply(modifier=mod.name)
    finish(obj, name, mat, bone)
    obj.data.use_auto_smooth = True
    mod = obj.modifiers.new('weighted normals', 'WEIGHTED_NORMAL')
    bpy.ops.object.modifier_apply(modifier=mod.name)
    return obj


def ellipsoid(name, x, d, h, sx, sd, sh, mat, bone=None, segments=20, rings=10):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, location=p(x, d, h))
    obj = bpy.context.object
    obj.scale = (sx, sd, sh)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(obj, name, mat, bone)


def cylinder(name, x, d, h, radius, depth, mat, top=None, segments=20, bone=None):
    bpy.ops.mesh.primitive_cone_add(vertices=segments, radius1=radius, radius2=radius if top is None else top, depth=depth, location=p(x, d, h))
    return finish(bpy.context.object, name, mat, bone)


def curve(name, points, radius, mat, bone=None, smooth=True):
    data = bpy.data.curves.new(name, 'CURVE')
    data.dimensions = '3D'
    data.resolution_u = 6
    data.bevel_depth = radius
    data.bevel_resolution = 1
    spline = data.splines.new('BEZIER' if smooth else 'POLY')
    if smooth:
        spline.bezier_points.add(len(points)-1)
        for pt, xyz in zip(spline.bezier_points, points):
            pt.co = p(*xyz)
            pt.handle_left_type = pt.handle_right_type = 'AUTO'
    else:
        spline.points.add(len(points)-1)
        for pt, xyz in zip(spline.points, points):
            pt.co = (*p(*xyz), 1)
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.convert(target='MESH')
    return finish(bpy.context.object, name, mat, bone)


def ring(name, x, d, h, radius, tube, mat, vertical=False, start=0, end=math.tau, bone=None, ratio=1):
    count = max(12, round(48*(end-start)/math.tau))
    points = []
    for i in range(count+1):
        a = start+(end-start)*i/count
        points.append((x+math.cos(a)*radius, d if vertical else d+math.sin(a)*radius*ratio, h+math.sin(a)*radius*ratio if vertical else h))
    return curve(name, points, tube, mat, bone, smooth=False)


def star(name, x, d, h, size, mat, vertical=False, bone=None):
    points = []
    for i in range(16):
        a = i*math.pi/8
        r = size if i % 4 == 0 else size*.6 if i % 2 == 0 else size*.15
        points.append((x+math.cos(a)*r, d if vertical else d+math.sin(a)*r, h+math.sin(a)*r if vertical else h))
    mesh = bpy.data.meshes.new(name)
    faces=[(0, i+1, (i+1) % 16+1) for i in range(16)]
    mesh.from_pydata([p(*q) for q in [(x, d, h), *points]], [], faces if vertical else [tuple(reversed(f)) for f in faces])
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return finish(obj, name, mat, bone)


def batch(meshes, name):
    """One mesh per material, preserving vertex groups for the robot skin."""
    by_material = {}
    for obj in meshes:
        if obj.type == 'MESH':
            by_material.setdefault(obj.data.materials[0].name, []).append(obj)
    result = []
    for key, group in by_material.items():
        bpy.ops.object.select_all(action='DESELECT')
        for obj in group:
            obj.select_set(True)
        bpy.context.view_layer.objects.active = group[0]
        bpy.ops.object.join()
        obj = bpy.context.object
        obj.name = name + '_' + key
        # glTF exports attribute splits at seams; no need for a subdivision modifier.
        result.append(obj)
    return result


def export(name):
    rig=bpy.data.objects.get('D10_Scholar_Rig') if name=='scholar' else None
    if rig:
        for track in rig.animation_data.nla_tracks:track.mute=True
        for b in rig.pose.bones:b.rotation_euler=(0,0,0);b.location=(0,0,0)
    bpy.ops.wm.save_as_mainfile(filepath=str(SOURCE / (name + '.blend')), compress=True)
    if name=='planetarium':
        batch(list(bpy.context.scene.objects),'D_series')
    if rig:
        # Preserve the editable eight-material source; runtime uses four draws per scholar.
        # Vertex colours retain the cream shell, trousers, tie, glints and enamel without an atlas.
        coloured=material('Scholar_colours','ffffff',.15,.4)
        vertex=coloured.node_tree.nodes.new('ShaderNodeVertexColor');vertex.layer_name='ScholarColor'
        coloured.node_tree.links.new(vertex.outputs['Color'],coloured.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
        combined=[]
        for obj in list(bpy.context.scene.objects):
            if obj.type!='MESH' or obj.data.materials[0].name in ['Navy_leather','Brushed_brass','Obsidian_eyes']:continue
            color=obj.data.materials[0].node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value[:]
            layer=obj.data.vertex_colors.new(name='ScholarColor')
            for corner in layer.data:corner.color=color
            obj.data.materials.clear();obj.data.materials.append(coloured);combined.append(obj)
        batch(combined,'D10_short')
        for track in rig.animation_data.nla_tracks:track.mute=False
    bpy.ops.export_scene.gltf(filepath=str(OUT / (name + '.glb')), export_format='GLB',
                              export_animations=True, export_nla_strips=True,
                              export_extras=True, export_cameras=False, export_lights=False)


def clear():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)


clear()
gold = material('Brushed_brass', 'bb914b', .7, .32)
edge = material('Light_brass', 'd6b879', .6, .3)
navy = material('Midnight_enamel', '28364c', .15, .48)
stone = material('Blue_limestone', '78838b', 0, .8)
trim = material('Stone_moulding', '9d9b90', .05, .68)
wood = material('Warm_walnut', '624634', .05, .55)
paper = material('Ivory_paper', 'd6c9aa', 0, .82)
green = material('Garden_sage', '4b6655', 0, .85)
glow = material('Warm_starlight', 'ffe1a0', .1, .45, 1.7)
leather = material('Navy_leather', '374457', 0, .65)

# D01: an open astronomical cloister, with a legible floor and low side balustrades.
cylinder('D01_foundation', 0, 1, -.37, 12.3, .6, navy, segments=96)
cylinder('D01_stone_platform', 0, 1, -.04, 12.2, .15, stone, segments=96)
for r in [12.05, 11.75, 7.9, 7.76, 3.1, 2.95]:
    ring('D01_floor_brass_inlay', 0, 1, .045, r, .018, gold)
star('D01_compass_rose', 0, 1, .047, 2.2, edge)
for i in range(24):
    a = i*math.tau/24
    curve('D01_floor_joints', [(math.cos(a)*3.2, 1+math.sin(a)*3.2, .04), (math.cos(a)*11.7, 1+math.sin(a)*11.7, .04)], .009, trim, smooth=False)
# Star-map disk and nested brass armillary circles, all geometry rather than a billboard.
disk = cylinder('D01_star_map', 0, -9.45, 4.05, 4.1, .22, navy, segments=80)
disk.rotation_euler.x = math.pi/2
for radius in [4.16, 3.91, 2.6, 1.35]:
    ring('D01_astrolabe', 0, -9.27, 4.05, radius, .065 if radius>3 else .03, gold, vertical=True)
ring('D01_ecliptic', 0, -9.21, 4.05, 3.8, .035, edge, vertical=True, ratio=.35)
curve('D01_meridian', [(0, -9.2, .2), (0, -9.2, 7.9)], .035, gold, smooth=False)
curve('D01_equinox', [(-3.85, -9.2, 4.05), (3.85, -9.2, 4.05)], .035, gold, smooth=False)
star('D01_polar_star', 0, -9.1, 4.05, .58, glow, vertical=True)
for i in range(45):
    a, r = i*2.39996, .75+3.1*math.sqrt((i+1)/46)
    star('D01_constellation_dot', math.cos(a)*r, -9.28, 4.05+math.sin(a)*r, .027 if i%6 else .075, edge, vertical=True)


def column(x, d, height=4.8):
    for h, w, sh in [(.14, .75, .28), (.4, .62, .18), (height-.2, .7, .2), (height, .8, .22)]:
        box('D01_pillar_cap', x, d, h, w, w, sh, trim)
    box('D01_pillar_core', x, d, height/2, .46, .5, height-.6, stone)
    for dx in [-.19, .19]:
        curve('D01_column_flute', [(x+dx, d+.27, .53), (x+dx, d+.27, height-.35)], .025, gold, smooth=False)


for side in [-1, 1]:
    for x in [4.4, 7.4, 10.4]:
        column(side*x, -7.8, 4.9)
    for x in [5.9, 8.9]:
        box('D01_cloister_rail', side*x, -7.8, 4.75, 3, .48, .3, trim)
        ring('D01_arch', side*x, -7.5, 2.8, 1.2, .065, gold, vertical=True, start=0, end=math.pi)
        for dx in [-1.2, 1.2]:
            curve('D01_arch_jamb', [(side*x+dx, -7.5, .5), (side*x+dx, -7.5, 2.8)], .055, gold, smooth=False)
    # The low railing leaves the near side open to the viewer.
    points = [(side*(10.2+math.sin(i/16*math.pi)*1.2), -5.8+i*.7, 1.05) for i in range(17)]
    curve('D01_balustrade_top', points, .12, trim)
    curve('D01_balustrade_gold', [(x,d,h+.16) for x,d,h in points], .035, gold)
    curve('D01_balustrade_base', [(x,d,.19) for x,d,h in points], .22, trim)
    for i, (x,d,h) in enumerate(points):
        if i%4==0:
            box('D01_lamp_pier', x,d,.62,.62,.62,1.1,stone)
            box('D01_pier_cap', x,d,1.22,.75,.75,.14,trim)
            cylinder('D01_lamp_base',x,d,1.36,.18,.2,gold)
            ellipsoid('D01_globe_lamp',x,d,1.6,.19,.19,.24,glow)
        else:
            cylinder('D01_baluster',x,d,.64,.065,.8,gold)
    for d in [-3,0,3]:
        box('D01_garden_trough', side*10.5,d,.48,.8,1.8,.6,navy)
        for j in range(12):
            ellipsoid('D01_garden_leaf',side*(10.5+random.uniform(-.3,.3)),d+random.uniform(-.8,.8),.8+random.uniform(0,.35),.12,.19,.14,green,segments=8,rings=4)


def book(x,d,h,index=0):
    cover = navy if index%3 else wood
    box('D11_book_pages',x,d,h,.14,.34,.48,paper,.008)
    for dx in [-.085,.085]:
        box('D11_book_cover',x+dx,d,h,.025,.38,.54,cover,.008)
    box('D11_book_spine',x,d+.185,h,.19,.03,.54,cover,.01)
    for z in [-.18,.18]:
        box('D11_book_binding',x,d+.204,h+z,.17,.008,.025,gold,.003)


def chair(x,d):
    for dx in [-.36,.36]:
        for dz in [-.3,.3]:
            cylinder('D03_chair_leg',x+dx,d+dz,.25,.045,.5,gold)
    box('D03_cushion',x,d,.55,.88,.78,.22,leather,.09)
    box('D03_back_frame',x,d-.32,1.1,.91,.18,1.0,gold,.08)
    box('D03_padded_back',x,d-.2,1.14,.79,.16,.87,leather,.07)
    for dx in [-.24,0,.24]:
        curve('D03_upholstery_seam',[(x+dx,d-.105,.78),(x+dx,d-.105,1.5)],.009,navy,smooth=False)
    for dx in [-.44,.44]:
        curve('D03_armrest',[(x+dx,d+.32,.6),(x+dx,d+.32,.96),(x+dx,d-.27,.98)],.045,gold)
    star('D03_star_cushion',x,d-.1,1.15,.12,edge,vertical=True)


homes = [(side*6, -1+i*3) for side in [-1,1] for i in range(4)] + [(x,-6) for x in [-4,0,4]]
for x,d in homes:
    # D02 uses an asymmetrical, flowing trunk and branches around a broad pale writing top.
    chair(x,d-.85)
    box('D02_brass_desk_rim',x,d+1,1.05,2.45,1.12,.15,gold,.13)
    box('D02_cream_writing_top',x,d+1,1.14,2.25,.96,.06,paper,.12)
    for dx in [-.93,.93]:
        curve('D02_swept_desk_leg',[(x+dx,d+1,.13),(x+dx*.65,d+1,.52),(x+dx,d+1,1)],.1,wood)
        cylinder('D02_brass_foot',x+dx,d+1,.1,.18,.15,gold)
    bx=x+(-1 if x<0 else 1)*1.02
    curve('D02_knowledge_trunk',[(bx,d+1.2,.1),(bx+.12,d+1.2,.8),(bx-.1,d+1.15,1.45),(bx+.12,d+1.1,2.15)],.11,wood)
    curve('D02_trunk_inlay',[(bx+.07,d+1.32,.15),(bx+.2,d+1.32,.8),(bx-.02,d+1.27,1.5),(bx+.18,d+1.22,2.12)],.022,gold)
    for i in range(4):
        tx=bx+(-.7+i*.45)
        th=2.05+(i%2)*.3
        curve('D02_canopy_branch',[(bx,d+1.2,1.25+i*.12),(bx+(tx-bx)*.5,d+1.18,th-.15),(tx,d+1.2,th)],.035,wood)
        ellipsoid('D02_golden_leaf',tx,d+1.2,th+.07,.12,.05,.055,gold,segments=8,rings=4)
        star('D02_star_tip',tx+.09,d+1.2,th-.12,.085,glow,vertical=True)
    book(x+.55,d+1.1,1.44)
    box('D11_desk_notebook',x-.3,d+.95,1.2,.52,.42,.04,navy,.02)
    if d == -6:
        cylinder('D08_reading_lamp_base',x-.65,d+1.15,1.24,.16,.08,gold)
        curve('D08_reading_lamp_arm',[(x-.65,d+1.15,1.25),(x-.72,d+1.15,1.95),(x-.3,d+1,2.12)],.035,gold)
        cylinder('D08_reading_lamp_shade',x-.3,d+1,2.02,.22,.16,gold,top=.09)
        ellipsoid('D08_reading_lamp_light',x-.3,d+1,1.94,.16,.16,.035,glow,segments=12,rings=6)

# D06: brass rolling whiteboard. Text is drawn from the actual topic at runtime.
for x in [-1.9,1.9]:
    box('D06_board_foot',x,-7.5,.15,.6,1,.25,navy,.04)
    cylinder('D06_board_upright',x,-7.5,1.65,.055,3.1,gold)
box('D06_brass_frame',0,-7.5,3.1,3.95,.16,1.85,gold,.08)
box('D06_blank_board',0,-7.39,3.1,3.74,.06,1.64,paper,.05)
box('D06_pen_tray',0,-7.25,2.2,3.6,.28,.07,gold,.03)
curve('D06_fountain_pen',[(-1,-7.18,2.28),(-.45,-7.18,2.28)],.035,navy,smooth=False)

# D04/D05: archive plinths. The runtime draws only actual graph nodes above them.
for x, name in [(-2,'D04_news_archive'),(2,'D05_wiki_archive')]:
    box(name,x,1,.38,1.9,.9,.7,navy,.06)
    box(name+'_cornice',x,1,.77,2.05,1,.13,gold,.05)
    for dx in [-.84,.84]:
        box(name+'_brass_foot',x+dx,1,.12,.17,1,.24,gold,.025)
    for i in range(7):
        book(x-.7+i*.21,1,1.12,i)
    star(name+'_emblem',x,1.46,.4,.2,edge,vertical=True)
    ring(name+'_graph_cradle',x,1,1.57,.85,.025,gold)
# D07: a smaller communal table in the open foreground.
cylinder('D07_table_base',0,6.4,.14,.65,.2,gold)
cylinder('D07_fluted_pedestal',0,6.4,.53,.45,.7,navy,top=.23)
cylinder('D07_table_rim',0,6.4,.95,1.2,.14,gold,segments=40)
cylinder('D07_walnut_top',0,6.4,1.04,1.14,.05,wood,segments=40)
star('D07_table_star',0,6.4,1.07,.75,edge)
for x in [-1.7,1.7]:
    cylinder('D07_stool_leg',x,6.4,.3,.3,.6,navy,top=.22)
    cylinder('D07_stool_rim',x,6.4,.58,.43,.12,gold)
    ellipsoid('D07_stool_cushion',x,6.4,.67,.4,.4,.1,paper,segments=16,rings=6)
# D09: restrained armillary lamp, above the back of the room rather than obstructing research.
for vertical in [False,True]:
    ring('D09_armillary_lamp',0,-6.9,6.6,1.03,.055,gold,vertical=vertical)
ring('D09_armillary_lamp_oblique',0,-6.9,6.6,.8,.04,edge,vertical=True,ratio=.5)
star('D09_lamp_star',0,-6.9,6.6,.6,glow,vertical=True)
curve('D09_suspension',[(0,-6.9,7.6),(0,-6.9,8.35)],.045,gold,smooth=False)
scene_meshes=list(bpy.context.scene.objects)
for obj in scene_meshes:
    obj['asset_family']='D01-D09-D11'
export('planetarium')

# D10-short: continuous rounded surfaces, binocular eyes, vest and short articulated limbs.
clear()
cream=material('Porcelain_shell','e0cfad',.2,.38)
dark=material('Obsidian_eyes','171b22',.1,.17)
amber=material('Amber_necktie','a75b26',.15,.5)
white=material('Eye_catchlight','fff1cc',.05,.23,.5)
ellipsoid('D10_barrel_body',0,0,.82,.43,.32,.49,navy,'body',segments=24,rings=12)
ellipsoid('D10_vest',0,.015,.97,.46,.33,.35,leather,'body',segments=24,rings=12)
ring('D10_vest_hem',0,0,.77,.44,.018,gold,bone='body',ratio=.74)
curve('D10_vest_lapels',[(-.28,.28,1.25),(0,.36,1.02),(.28,.28,1.25)],.02,gold,'body',False)
curve('D10_vest_seam',[(0,.34,.77),(0,.35,1.07)],.012,gold,'body',False)
for h in [.85,.95,1.05]:
    ellipsoid('D10_vest_button',.045,.355,h,.035,.02,.035,gold,'body',segments=12,rings=6)
ellipsoid('D10_tie_knot',0,.32,1.22,.055,.04,.055,amber,'body',segments=12,rings=6)
box('D10_tie',0,.342,1.14,.065,.035,.14,amber,.025,'body')
star('D10_scholar_badge',.24,.32,1.1,.1,gold,vertical=True,bone='body')
for side in [-1,1]:
    box('D10_pocket_trim',side*.25,.3,.87,.14,.022,.035,gold,.01,'body')
cylinder('D10_neck',0,0,1.29,.2,.17,gold,bone='head')
ellipsoid('D10_round_head',0,0,1.68,.57,.39,.44,cream,'head',segments=32,rings=16)
for side in [-1,1]:
    x=side*.24
    ring('D10_brass_goggle_rim',x,.365,1.72,.188,.035,gold,vertical=True,bone='head')
    ellipsoid('D10_eye_glass',x,.372,1.72,.155,.065,.168,dark,'head',segments=24,rings=12)
    ellipsoid('D10_warm_iris',x,.418,1.70,.10,.025,.118,amber,'head',segments=20,rings=10)
    ellipsoid('D10_eye_pupil',x,.44,1.73,.09,.02,.115,dark,'head',segments=20,rings=10)
    ellipsoid('D10_eye_glint',x-.04,.456,1.78,.03,.012,.033,white,'head',segments=12,rings=6)
    ellipsoid('D10_ear_cup',side*.568,0,1.68,.095,.23,.25,gold,'head',segments=16,rings=8)
    ellipsoid('D10_ear_insert',side*.63,0,1.68,.025,.16,.17,navy,'head',segments=16,rings=8)
curve('D10_smile',[(-.105,.37,1.46),(0,.393,1.42),(.105,.37,1.46)],.014,dark,'head')
cylinder('D10_antenna_socket',.08,0,2.1,.12,.06,gold,bone='head')
curve('D10_antenna',[(.08,0,2.12),(.12,0,2.24),(.2,0,2.26)],.025,gold,'head')
ring('D10_antenna_orbit',.26,0,2.23,.12,.018,gold,vertical=True,bone='head')
for side,suffix in [(-1,'L'),(1,'R')]:
    arm,fore,hand='arm_'+suffix,'forearm_'+suffix,'hand_'+suffix
    thigh,shin,foot='thigh_'+suffix,'shin_'+suffix,'foot_'+suffix
    ellipsoid('D10_short_sleeve',side*.47,0,1.12,.18,.21,.18,cream,arm,segments=16,rings=8)
    ellipsoid('D10_elbow',side*.58,0,.98,.10,.11,.11,gold,fore,segments=16,rings=8)
    ellipsoid('D10_forearm',side*.63,.015,.89,.1,.12,.15,gold,fore,segments=16,rings=8)
    ellipsoid('D10_mitten',side*.68,.03,.76,.14,.13,.16,gold,hand,segments=16,rings=8)
    ellipsoid('D10_thumb',side*.60,.12,.77,.065,.07,.09,gold,hand,segments=12,rings=6)
    ellipsoid('D10_short_trouser',side*.23,0,.48,.19,.23,.19,wood,thigh,segments=16,rings=8)
    cylinder('D10_knee',side*.23,0,.35,.12,.18,gold,bone=shin)
    ellipsoid('D10_round_boot',side*.23,.065,.16,.20,.28,.15,gold,foot,segments=20,rings=10)
    box('D10_boot_sole',side*.23,.07,.055,.42,.56,.10,wood,.07,foot)
robot_meshes=batch(list(bpy.context.scene.objects),'D10_short')
bpy.ops.object.armature_add(enter_editmode=True,location=(0,0,0))
rig=bpy.context.object
rig.name='D10_Scholar_Rig'
eb=rig.data.edit_bones
eb.remove(eb[0])


def bone(name,head,tail,parent=None):
    b=eb.new(name);b.head=p(*head);b.tail=p(*tail)
    if parent: b.parent=eb[parent]


bone('root',(0,0,0),(0,0,.3))
bone('body',(0,0,.6),(0,0,1.3),'root')
bone('head',(0,0,1.3),(0,0,1.9),'body')
for s,side in [('L',-1),('R',1)]:
    bone('arm_'+s,(side*.4,0,1.17),(side*.57,0,.99),'body')
    bone('forearm_'+s,(side*.57,0,.99),(side*.65,0,.82),'arm_'+s)
    bone('hand_'+s,(side*.65,0,.82),(side*.68,0,.68),'forearm_'+s)
    bone('thigh_'+s,(side*.23,0,.55),(side*.23,0,.34),'root')
    bone('shin_'+s,(side*.23,0,.34),(side*.23,0,.16),'thigh_'+s)
    bone('foot_'+s,(side*.23,0,.16),(side*.23,.22,.12),'shin_'+s)
bpy.ops.object.mode_set(mode='OBJECT')
for obj in robot_meshes:
    obj.parent=rig
    mod=obj.modifiers.new('independent scholar skeleton','ARMATURE');mod.object=rig
    obj['asset_id']='D10-short'
rig['proportion']='2.2 heads; original brass scholar'
# Named clips share the same skeleton. Root translation remains controlled by the aisle route.
for action_name in ['Idle','Walk','Read','Talk','Drag']:
    action=bpy.data.actions.new(action_name)
    rig.animation_data_create();rig.animation_data.action=action
    for f in range(1,34,4):
        phase=(f-1)/32*math.tau
        for b in rig.pose.bones:
            b.rotation_mode='XYZ';b.rotation_euler=(0,0,0);b.location=(0,0,0)
        if action_name=='Walk':
            for s,sign in [('L',1),('R',-1)]:
                rig.pose.bones['thigh_'+s].rotation_euler.x=math.sin(phase)*.48*sign
                rig.pose.bones['shin_'+s].rotation_euler.x=max(0,-math.sin(phase)*sign)*.25
                rig.pose.bones['arm_'+s].rotation_euler.x=-math.sin(phase)*.26*sign
            rig.pose.bones['body'].location.y=abs(math.sin(phase))*.04
            rig.pose.bones['head'].rotation_euler.z=math.sin(phase)*.025
        elif action_name=='Read':
            rig.pose.bones['head'].rotation_euler.x=.15+math.sin(phase)*.035
            for s in ['L','R']:rig.pose.bones['arm_'+s].rotation_euler.x=-.65
        elif action_name=='Talk':
            rig.pose.bones['arm_R'].rotation_euler.x=-.65+math.sin(phase)*.18
            rig.pose.bones['head'].rotation_euler.z=math.sin(phase)*.09
        elif action_name=='Drag':
            rig.pose.bones['arm_R'].rotation_euler.z=-.5
            rig.pose.bones['arm_L'].rotation_euler.z=.5
            rig.pose.bones['head'].rotation_euler.z=math.sin(phase)*.04
        for b in rig.pose.bones:
            b.keyframe_insert(data_path='rotation_euler',frame=f)
            b.keyframe_insert(data_path='location',frame=f)
    track=rig.animation_data.nla_tracks.new();track.name=action_name
    track.strips.new(action_name,1,action)
rig.animation_data.action=None
for track in rig.animation_data.nla_tracks: track.mute=True
for b in rig.pose.bones:b.rotation_euler=(0,0,0);b.location=(0,0,0)
bpy.context.scene.render.fps=32
for track in rig.animation_data.nla_tracks: track.mute=False
export('scholar')
for track in rig.animation_data.nla_tracks:track.mute=True
for b in rig.pose.bones:b.rotation_euler=(0,0,0);b.location=(0,0,0)


def studio_render(path, size, location, target, ortho):
    scene=bpy.context.scene
    scene.render.engine='BLENDER_EEVEE'
    scene.eevee.use_gtao=True;scene.eevee.gtao_distance=3;scene.eevee.gtao_factor=1.15
    scene.eevee.taa_render_samples=48
    scene.render.film_transparent=True
    scene.render.resolution_x=size[0];scene.render.resolution_y=size[1];scene.render.resolution_percentage=100
    scene.world.color=(.25,.25,.25)
    for loc,power,span in [((4,-7,9),900,6),((-5,-3,6),650,5),((2,5,7),1100,4)]:
        data=bpy.data.lights.new('studio_softbox','AREA');data.energy=power;data.size=span
        light=bpy.data.objects.new('studio_softbox',data);scene.collection.objects.link(light);light.location=loc
        light.rotation_euler=(Vector(target)-light.location).to_track_quat('-Z','Y').to_euler()
    camera_data=bpy.data.cameras.new('preview_camera');camera=bpy.data.objects.new('preview_camera',camera_data)
    scene.collection.objects.link(camera);camera.location=location;camera.rotation_euler=(Vector(target)-camera.location).to_track_quat('-Z','Y').to_euler()
    camera_data.type='ORTHO';camera_data.ortho_scale=ortho;scene.camera=camera
    scene.view_settings.view_transform='Standard'
    scene.render.image_settings.file_format='PNG';scene.render.filepath=str(path)
    bpy.ops.render.render(write_still=True)


studio_render(OUT/'scholar.png',(384,384),(3,-7,3.5),(0,0,1.12),2.7)
print('ARENA_ASSETS_READY',OUT)
