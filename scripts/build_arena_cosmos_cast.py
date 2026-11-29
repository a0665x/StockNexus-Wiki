"""Six footless, unclothed, volumetric C-series scholars. Blender 3.0+.

Actual opaque geometry, vertex gradients and short fiber geometry; no billboards.
The root has a ground pivot; runtime animates whole-body squash, lean and heading.
"""
import bpy
import math
import random
import sys
from pathlib import Path
from mathutils import Vector

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'scripts'))
from arena_mesh_helpers import material,ellipsoid,curve,p
from arena_cosmos_materials import apply_map,uv_project
OUT=ROOT/'dist'/'arena-models'
SOURCE=ROOT/'design'/'arena-cosmos-v4'
random.seed(411)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
body=material('Soft gradient velvet','FFFFFF',rough=.97)
bs=body.node_tree.nodes.get('Principled BSDF')
bs.inputs['Sheen'].default_value=.5
vcol=body.node_tree.nodes.new('ShaderNodeVertexColor');vcol.layer_name='Color'
body.node_tree.links.new(vcol.outputs['Color'],bs.inputs['Base Color'])
apply_map(body,'velvet',vertex=True)
eye=material('Warm glossy eyes','241713',rough=.16)
white=material('Eye catchlights','FFF5DD',rough=.25,emission=.18)
mouth=material('Gentle expression','674448',rough=.8)
palettes={
 'round':['B1E5F4','D0C0F1','F2C4E2'],
 'egg':['AFE8DD','E9F2D3','BFE7E8'],
 'triangle':['FFD6B7','FACBD0','D7C6EB'],
 'pillow':['B7DBF3','D0BFED','ECCCE6'],
 'cloud':['D0C6F3','F3E4DB','E9CEE7'],
 'pear':['FFD2C2','F7E9CD','B6E6DD'],
}

def linear(h):
    a=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return [v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4 for v in a]

def colorize(obj,form):
    colors=[linear(c) for c in palettes[form]]
    layer=obj.data.vertex_colors.new(name='Color')
    for face in obj.data.polygons:
        face.use_smooth=True
        for index in face.loop_indices:
            v=obj.data.vertices[obj.data.loops[index].vertex_index].co
            t=max(0,min(1,((v.x+1.2)/2.4)*.68+(1-v.z/2.3)*.32))
            if form in ['egg','triangle','pear']:t=max(0,min(1,1-v.z/2.4))
            k=min(1,int(t*2));f=t*2-k
            layer.data[index].color=(*[(colors[k][j]*(1-f)+colors[k+1][j]*f) for j in range(3)],1)

def surface(form,phi,theta):
    s=math.sin(phi);c=math.cos(phi)
    if form=='round':x=s*math.cos(theta)*1.04;z=s*math.sin(theta)*.83;y=1.06+c*.98
    elif form=='egg':x=s**.82*math.cos(theta)*(.80-.035*c);z=s**.82*math.sin(theta)*.73;y=1.25+c*1.17
    elif form=='triangle':x=s**.84*math.cos(theta)*(.99-.28*c);z=s**.88*math.sin(theta)*(.74-.13*c);y=1.10+math.copysign(abs(c)**.87,c)*1.02
    elif form=='pillow':
        sp=lambda v:math.copysign(abs(v)**.58,v)
        x=sp(s)*sp(math.cos(theta))*.93;z=sp(s)*sp(math.sin(theta))*.7;y=1.04+sp(c)*.96
    elif form=='cloud':
        x=s*math.cos(theta)*1.08;z=s*math.sin(theta)*.8
        lobes=(.24*math.exp(-(x/.24)**2)+.52*math.exp(-((abs(x)-.65)/.24)**2))*max(0,c)**2
        y=.86+c*.70+lobes
    else:x=s*math.cos(theta)*(1.00-.27*c);z=s*math.sin(theta)*(.79-.14*c);y=1.08+c*1.0
    return Vector(p(x,z,y))

def mesh(name,verts,faces,mat):
    data=bpy.data.meshes.new(name);data.from_pydata(verts,[],faces);data.materials.append(mat)
    obj=bpy.data.objects.new(name,data);bpy.context.collection.objects.link(obj)
    return obj

def build(form):
    before=set(bpy.data.objects)
    n,m=48,28
    verts=[surface(form,math.pi*i/m,math.tau*j/n) for i in range(m+1) for j in range(n)]
    faces=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(m) for j in range(n)]
    shell=mesh(form+' seamless body',verts,faces,body);colorize(shell,form);uv_project(shell,'velvet')
    # Soft real fibers give silhouette detail without transparent sorting planes.
    fv=[];ff=[]
    normals=[]
    for i in range(1700):
        phi=random.uniform(.08,math.pi-.08);theta=random.random()*math.tau
        v=surface(form,phi,theta)
        a=surface(form,phi+.001,theta)-v;b=surface(form,phi,theta+.001)-v
        normal=a.cross(b).normalized()
        if normal.dot(v-Vector((0,0,1.1)))<0:normal=-normal
        tangent=b.normalized();length=random.uniform(.016,.038)
        base=len(fv);fv.extend([v-tangent*.0016,v+tangent*.0016,v+normal*length+tangent*.012]);ff.append((base,base+1,base+2));normals.extend([normal]*3)
    fibers=mesh(form+' brushed nap',fv,ff,body);colorize(fibers,form);uv_project(fibers,'velvet')
    fibers.data.use_auto_smooth=True;fibers.data.normals_split_custom_set_from_vertices(normals)
    for side in [-1,1]:
        hand=ellipsoid(form+' soft arm',side*(1.01 if form in ['round','cloud'] else .88),.10,.88,.20,.25,.23,body,segments=12,rings=8)
        # Bake world coordinates before coloring/merging; gradient stays continuous.
        bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);colorize(hand,form);uv_project(hand,'velvet')
    eye_y=1.31 if form not in ['cloud','pillow'] else 1.16
    bpy.context.view_layer.update()
    front=.77
    for side in [-1,1]:
        hit,loc,_,_=shell.ray_cast(Vector((side*.34,-3,eye_y)),Vector((0,1,0)))
        front=-loc.y if hit else .72
        ellipsoid('Inset expressive eye',side*.34,front+.015,eye_y,.145,.068,.170,eye,segments=18,rings=12)
        ellipsoid('Eye highlight',side*.34-.034,front+.074,eye_y+.053,.035,.012,.040,white,segments=10,rings=6)
        curve('Friendly eyebrow',[(side*.34-.095,front-.08,eye_y+.28),(side*.34,front-.055,eye_y+.30),(side*.34+.09,front-.08,eye_y+.28)],.012,mouth)
    hit,loc,_,_=shell.ray_cast(Vector((0,-3,eye_y-.29)),Vector((0,1,0)))
    front=-loc.y if hit else front
    curve('Small smile',[(-.12,front+.02,eye_y-.26),(0,front+.025,eye_y-.32),(.12,front+.02,eye_y-.26)],.022,mouth)
    objects=list(set(bpy.data.objects)-before)
    root=bpy.data.objects.new(form,None);bpy.context.collection.objects.link(root)
    root['form']=form;root['representation']='volumetric';root['feet']=0;root['outfit']='none'
    groups={}
    for obj in objects:groups.setdefault(obj.data.materials[0].name,[]).append(obj)
    for name,parts in groups.items():
        bpy.ops.object.select_all(action='DESELECT')
        for o in parts:o.select_set(True)
        bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join()
        obj=bpy.context.object;obj.name=form+' '+name;obj.parent=root
    return root

roots=[build(form) for form in palettes]
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(SOURCE/'cosmos-cast.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(OUT/'cosmos-cast.glb'),export_format='GLB',export_yup=True,export_extras=True)

# The app's WebGL renderer exports clean portraits and motion sheets together.
if '--portraits-cycles' not in sys.argv:
    print('COSMOS_CAST_COMPLETE',len(roots),'volumetric forms');sys.exit(0)
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=24;scene.cycles.use_denoising=False
scene.render.resolution_x=256;scene.render.resolution_y=256;scene.render.resolution_percentage=100
scene.render.film_transparent=True;scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA'
scene.view_settings.view_transform='Standard';scene.view_settings.look='None';scene.view_settings.exposure=0
scene.world.color=(.35,.35,.35)
for loc,power,size in [((2,-4,6),550,5),((-4,-1,3),320,4),((1,3,4),400,3)]:
    data=bpy.data.lights.new('Softbox','AREA');data.energy=power;data.size=size
    obj=bpy.data.objects.new('Softbox',data);scene.collection.objects.link(obj);obj.location=loc;obj.rotation_euler=(Vector((0,0,1))-obj.location).to_track_quat('-Z','Y').to_euler()
data=bpy.data.cameras.new('Portrait');camera=bpy.data.objects.new('Portrait',data);scene.collection.objects.link(camera)
camera.location=(3,-7,3.2);camera.rotation_euler=(Vector((0,0,1.15))-camera.location).to_track_quat('-Z','Y').to_euler();data.type='ORTHO';data.ortho_scale=2.9;scene.camera=camera
for root in roots:
    for other in roots:
        for obj in other.children:obj.hide_render=other!=root
    scene.render.filepath=str(OUT/('cosmos-'+root.name+'.png'));bpy.ops.render.render(write_still=True)
print('COSMOS_CAST_COMPLETE',len(roots),'volumetric forms')
