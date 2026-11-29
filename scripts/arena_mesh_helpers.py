"""Small Blender mesh primitives; extracted from the historical D-series authoring script."""
import math
import bpy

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
