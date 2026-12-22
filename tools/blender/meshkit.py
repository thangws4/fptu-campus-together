"""Mesh primitives shared by the campus asset recipes. Blender coordinates, front = –Y."""
from math import cos, pi, sin
from pathlib import Path
import bpy
from mathutils import Vector
from mathutils.geometry import interpolate_bezier
from mathutils.noise import noise_vector

ROOT = Path(__file__).resolve().parents[2]
TAU = 2*pi

def linear(c):
    return c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4

def rgb(hexcolor):
    return tuple(linear(int(hexcolor[i:i+2], 16) / 255) for i in (0, 2, 4))

def mat(name, hexcolor, rough=.73, metal=0, vertex=False):
    m = bpy.data.materials.new(name)
    rgba = (*rgb(hexcolor), 1)
    m.diffuse_color = rgba
    m.use_nodes = True
    n = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    n.inputs['Base Color'].default_value = rgba
    n.inputs['Roughness'].default_value = rough
    n.inputs['Metallic'].default_value = metal
    if vertex:
        color = m.node_tree.nodes.new('ShaderNodeVertexColor')
        color.layer_name = 'Finish'
        m.node_tree.links.new(color.outputs['Color'], n.inputs['Base Color'])
    return m

def finish(o, material, smooth):
    o.data.materials.append(material)
    for face in o.data.polygons:
        face.use_smooth = smooth
    return o

def mesh(name, verts, faces, material, smooth=False):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces); data.update()
    ob = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(ob)
    return finish(ob, material, smooth)

def apply(ob, mod):
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.modifier_apply(modifier=mod.name)

def box(name, at, dims, material, bevel=0, rotation=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=at)
    o = bpy.context.object; o.name = name; o.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.rotation_euler = rotation
    if bevel:
        m = o.modifiers.new('Rounded edges', 'BEVEL'); m.width = bevel; m.segments = 1
        apply(o, m)
    return finish(o, material, False)

def ell(name, at, radii, material, rotation=(0, 0, 0), steps=16, rings=10):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=steps, ring_count=rings, radius=1, location=at)
    o = bpy.context.object; o.name = name; o.scale = radii; o.rotation_euler = rotation
    return finish(o, material, True)

def ico(name, at, radii, material, level=2, rotation=(0, 0, 0)):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=level, radius=1, location=at)
    o = bpy.context.object; o.name = name; o.scale = radii; o.rotation_euler = rotation
    return finish(o, material, True)

def rod(name, a, b, ra, rb, material, sides=10):
    start, end = Vector(a), Vector(b)
    center = (start + end) * .5
    bpy.ops.mesh.primitive_cone_add(vertices=sides, radius1=ra, radius2=rb, depth=(end-start).length, location=center)
    o = bpy.context.object; o.name = name
    o.rotation_euler = (end - start).to_track_quat('Z', 'Y').to_euler()
    finish(o, material, False)
    for f in o.data.polygons:
        if len(f.vertices) == 4: f.use_smooth = True
    return o

def lathe(name, rings, material, sides=24):
    verts = [(r*cos(TAU*i/sides), r*sin(TAU*i/sides), z) for z,r in rings for i in range(sides)]
    faces = [tuple(range(sides-1,-1,-1))]
    for row in range(1,len(rings)):
        faces.extend(((row-1)*sides+i,(row-1)*sides+(i+1)%sides,row*sides+(i+1)%sides,row*sides+i) for i in range(sides))
    faces.append(tuple(range((len(rings)-1)*sides,len(rings)*sides)))
    return mesh(name, verts, faces, material, True)

def sweep(name, knots, material, sides=12, steps=4):
    """Closed variable-radius Catmull-Rom tube; knots are (x,y,z,r[,r2])."""
    spine = [Vector(p[:3]) for p in knots]
    profile = [(p[3], p[4] if len(p) == 5 else p[3]) for p in knots]
    centers, radii = [], []
    for i in range(len(knots)-1):
        p, q = spine[i:i+2]
        first = p + (q-spine[max(i-1,0)])/6
        second = q - (spine[min(i+2,len(spine)-1)]-p)/6
        centers.extend(interpolate_bezier(p,first,second,q,steps+1)[:-1])
        radii.extend(tuple(a+(b-a)*j/steps for a,b in zip(profile[i],profile[i+1])) for j in range(steps))
    centers.append(spine[-1]); radii.append(profile[-1])
    verts, faces = [], [tuple(range(sides-1,-1,-1))]
    previous = None
    for i,(p,(r,s)) in enumerate(zip(centers,radii)):
        t = (centers[min(i+1,len(centers)-1)]-centers[max(i-1,0)]).normalized()
        if previous is None: previous = Vector((1,0,0)) if abs(t.x) < .8 else Vector((0,0,1))
        axis = (previous - t*previous.dot(t)).normalized(); other = t.cross(axis)
        for j in range(sides):
            a = TAU*j/sides
            verts.append(tuple(p + axis*(r*cos(a)) + other*(s*sin(a))))
            if i:
                k = (j+1)%sides
                faces.append(((i-1)*sides+j,(i-1)*sides+k,i*sides+k,i*sides+j))
        previous = axis
    faces.append(tuple(range(len(verts)-sides,len(verts))))
    return mesh(name, verts, faces, material, True)

def combine(objects, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objects: o.select_set(True)
    ob = objects[0]; bpy.context.view_layer.objects.active = ob
    bpy.ops.object.join()
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    ob.name = name
    return ob

def fuse(objects, name, resolution, limit, iterations=3):
    ob = combine(objects, name)
    remesh = ob.modifiers.new('Sculpt union', 'REMESH'); remesh.mode = 'VOXEL'; remesh.voxel_size = resolution
    apply(ob, remesh)
    relax = ob.modifiers.new('Sculpt polish', 'SMOOTH'); relax.factor = .92; relax.iterations = iterations
    apply(ob, relax)
    decimate(ob, limit)
    for f in ob.data.polygons: f.use_smooth = True
    return ob

def decimate(ob, limit):
    ob.data.calc_loop_triangles(); n = len(ob.data.loop_triangles)
    if n <= limit: return
    d = ob.modifiers.new('Game triangle budget', 'DECIMATE'); d.ratio = limit/n; d.use_collapse_triangulate = True
    apply(ob, d)

def tint(ob, base, secondary, frequency=9, strength=.35):
    layer = ob.data.color_attributes.new(name='Finish', type='BYTE_COLOR', domain='POINT')
    a, b = rgb(base), rgb(secondary)
    for v in ob.data.vertices:
        p = ob.matrix_world @ v.co
        raw = noise_vector(p*frequency)[0] * .7 + noise_vector(p*frequency*3.9)[1] * .16
        k = min(1, max(0, .36 + raw * strength))
        layer.data[v.index].color = tuple(x + (y-x)*k for x,y in zip(a,b)) + (1,)

def reset():
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)


def export(root, slug, keep_altitude=False):
    out = Path(root); out.mkdir(parents=True, exist_ok=True)
    bpy.ops.object.select_all(action='DESELECT')
    objects = [ob for ob in bpy.context.scene.objects if ob.type == 'MESH']
    bpy.context.view_layer.update()
    if not keep_altitude:
        bottom = min((ob.matrix_world @ v.co).z for ob in objects for v in ob.data.vertices)
        for ob in objects: ob.location.z -= bottom
    for ob in objects: ob.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(out/f'{slug}.glb'), export_format='GLB', export_yup=True, use_selection=True, export_all_vertex_colors=True)
