"""Build the Campus Together avatar: blender -b --python tools/blender/avatar_campus.py -- --preview-dir /tmp/campus-avatar."""
import argparse
import json
from functools import partial
from math import sin, cos, pi, radians
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

import bmesh
import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Euler, Vector

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE))
from avatar_atlas import ink_atlas
from avatar_mesh import ACCENT, BOTTOM, FIXED_PAINT, HAIR, HAIR_SHELL, HAT, IRIS, SHOE, TOP, chibi, mix, rgb
from avatar_head import KINDS, PROFILE_CUTS, make_hair, make_face
from avatar_source import load_source, TINT_BASE, EAR_SWATCH, atlas_uv
from avatar_wardrobe import TOPS, BOTTOMS, DRESSES, SHOES, skin, top, bottom, one_piece, shoes, lod
from avatar_closet import HATS, GLASSES, ACCESS, hat, glasses, accessory
ROOT = HERE.parent.parent
STOP = sys.argv.index('--') + 1 if '--' in sys.argv else len(sys.argv)
parser = argparse.ArgumentParser()
parser.add_argument('--preview-dir', type=Path)
parser.add_argument('--preview-only', action='store_true')
parser.add_argument('--hair-profiles', action='store_true')
parser.add_argument('--output', type=Path, default=ROOT/'public/models/avatar-campus.glb')
parser.add_argument('--measure', type=Path)
args = parser.parse_args(sys.argv[STOP:])
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 30


def rig():
    skel = bpy.data.armatures.new('Campus rig')
    rig = bpy.data.objects.new('CampusRig', skel); bpy.context.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig; rig.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    def add(name, head, tail, parent=None):
        b=skel.edit_bones.new(name); b.head=chibi(head,(name,)); b.tail=chibi(tail,(name,))
        if parent: b.parent=skel.edit_bones[parent]
    add('Root', (0,0,0),(0,0,.16)); add('Hips',(0,0,.621),(0,0,.740),'Root')
    add('Spine',(0,0,.740),(0,0,1.020),'Hips')
    head=source.upright_head(source.head_pivot)
    add('Head',source.head_coords(head),source.head_coords(head+Vector((0,0,.415))),'Spine')
    add('HairSwing',(0,.177,1.410),(0,.195,1.17),'Head'); add('BagSwing',(0,.131,.944),(0,.14,.76),'Spine')
    for s,k in [(-1,'L'),(1,'R')]:
        add('UpperArm'+k,(s*.170,0,.993),(s*.213,0,.835),'Spine')
        add('Forearm'+k,(s*.213,0,.835),(s*.229,0,.692),'UpperArm'+k)
        add('Hand'+k,(s*.229,0,.692),(s*.236,-.014,.624),'Forearm'+k)
        add('Thigh'+k,(s*.081,0,.622),(s*.082,-.006,.333),'Hips')
        add('Shin'+k,(s*.082,-.006,.333),(s*.081,0,.099),'Thigh'+k)
        add('Foot'+k,(s*.081,0,.099),(s*.081,-.108,.059),'Shin'+k)
    bpy.ops.object.mode_set(mode='OBJECT'); return rig


def material(atlas):
    mat=bpy.data.materials.new('Campus Tint'); mat.use_nodes=True
    nodes=mat.node_tree.nodes
    texture=nodes.new('ShaderNodeTexImage'); texture.image=atlas
    coordinates=nodes.new('ShaderNodeUVMap'); coordinates.uv_map='Atlas'
    mat.node_tree.links.new(coordinates.outputs['UV'],texture.inputs['Vector'])
    bsdf=next(n for n in nodes if n.type=='BSDF_PRINCIPLED')
    bsdf.inputs['Roughness'].default_value=.91
    bsdf.inputs['Specular IOR Level'].default_value=.09
    mat.node_tree.links.new(texture.outputs['Color'],bsdf.inputs['Base Color'])
    return mat


source,atlas=load_source()
# Preserve the wardrobe atlas (including unused texels sampled by mipmaps).
ink_atlas(atlas)
if args.measure:
    args.measure.write_text(json.dumps(source.proportions(),indent=2)+'\n')
skeleton=rig(); palette=material(atlas)
parts={}

def part(name, mesh, shapes=None):
    parts[name]=mesh.object(name,palette,skeleton,shapes)

part('Skin',skin(source))
part('Face_femme',*make_face(source))


def reduced_hair(name,mesh):
    # Reduce the complete silhouette including bangs and side locks. These
    # cuts are bound only to Head, so collapse cannot mix swing weights.
    obj=mesh.object('Far'+name,palette,skeleton)
    reduce=obj.modifiers.new('Distant locks','DECIMATE')
    reduce.ratio=min(.50,600/sum(len(face)-2 for face in mesh.faces))
    obj.modifiers.move(1,0)
    bpy.context.view_layer.objects.active=obj
    bpy.ops.object.modifier_apply(modifier=reduce.name)
    # Collapsing a narrow pin can leave duplicate faces. Palette tags are
    # discrete, so snap the interpolated values back to the original tags.
    obj.data.validate()
    tags=set(mesh.styles)
    for corner in obj.data.uv_layers['Palette'].data:
        u,v=corner.uv
        corner.uv=min(tags,key=lambda tag:(tag[0]-u)**2+(tag[1]-v)**2)
    parts[obj.name]=obj


def hairstyle(suffix):
    for prefix,tucked in (('Hair_',False),('Tucked_',True)):
        mesh=make_hair(source,suffix,tucked=tucked)
        if suffix in PROFILE_CUTS or suffix=='curls':
            reduced_hair(prefix+suffix,mesh)
        part(prefix+suffix,mesh)
        if not tucked:
            for clip in ('ears','bow'):
                name='Hat_'+clip+('' if suffix=='long' else '_'+suffix)
                part(name,hat(clip,source,mesh))


for key in KINDS:
    hairstyle(key)


source_pieces={'Top_formal':source.knit,'Bottom_pleated':source.skirt,'Shoes_boots':source.boots}
for prefix, catalog, make in (('Top',TOPS,partial(top,source=source)),('Bottom',BOTTOMS,bottom),
                              ('OnePiece',DRESSES,partial(one_piece,source=source)),('Shoes',SHOES,shoes),
                              ('Hat',HATS,partial(hat,source=source)),('Glasses',GLASSES,partial(glasses,source=source)),
                              ('Accessory',ACCESS,partial(accessory,source=source))):
    for key in catalog:
        if prefix=='Hat' and key in ('ears','bow'): continue
        name=prefix+'_'+key
        mesh=source_pieces[name]() if name in source_pieces else make(key)
        part(name,mesh)
for name,kind in (('Far','pants'),('FarShorts','shorts'),('FarSkirt','skirt')):
    part(name,*make_face(source,lod(source,kind)))


# Preserve the original contact envelope for both locomotion clips.
# Changing a shoe in the wardrobe must never retime or lift the shared rig.
walk_soles={}
for side,key in ((-1,'FootL'),(1,'FootR')):
    inverse=skeleton.data.bones[key].matrix_local.inverted()
    walk_soles[key]=[]
    for height,scale in ((.001,.95),(.005,1)):
        for i in range(12):
            a=2*pi*i/12
            width=.056*(1-.105*sin(a))*scale
            point=Vector((side*.082+width*cos(a),-.041+.102*sin(a)*scale,height))
            walk_soles[key].append(inverse@point)


def pose(frame,rotations,positions,scales,steady_head,sole_height=None):
    def rotation(name):
        return Euler(rotations.get(name,(0,0,0)),'XYZ').to_matrix()
    head_parent=rotation('Hips')@rotation('Spine') if steady_head else None
    for pb in skeleton.pose.bones:
        basis=pb.bone.matrix_local.to_3x3(); inv=basis.inverted()
        turn=rotation(pb.name)
        if pb.name=='Head' and head_parent is not None:
            turn=head_parent.transposed()@turn
        pb.rotation_mode='QUATERNION'
        pb.rotation_quaternion=(inv@turn@basis).to_quaternion()
        pb.location=inv @ Vector(positions.get(pb.name,(0,0,0)))
        pb.scale=scales.get(pb.name,(1,1,1))
    if sole_height is not None:
        posed={}
        for pb in skeleton.pose.bones:
            local=pb.bone.matrix_local
            parent=pb.parent
            if parent:
                local=posed[parent.name]@parent.bone.matrix_local.inverted()@local
            posed[pb.name]=local@pb.matrix_basis
        floor=min((posed[key]@p).z for key,points in walk_soles.items() for p in points)
        root=skeleton.pose.bones['Root']
        root.location+=root.bone.matrix_local.to_3x3().inverted()@Vector((0,0,sole_height-floor))
    for pb in skeleton.pose.bones:
        pb.keyframe_insert('rotation_quaternion',frame=frame,group=pb.name)
        pb.keyframe_insert('location',frame=frame,group=pb.name)
        pb.keyframe_insert('scale',frame=frame,group=pb.name)


def breath(t):
    s=sin(t*2*pi); c=cos(t*2*pi)
    return {'Spine':(.024*s,0,.023*c),'Head':(-.015*s,.010*s,.012*c),'HandL':(.028*s,0,0),'HandR':(-.028*s,0,0),'HairSwing':(.032*s,0,0)}, {'Hips':(0,0,.008+.007*s)}, {}


def gait(t,run):
    a=2*pi*t; s=sin(a); c=cos(a)
    # Walk is a relaxed transfer, not a scaled-down run. The short clips are
    # later retimed by intent in the runtime, so their pose remains readable.
    rot={'Spine':(-.105 if run else -.032,.030*s,.050*c),'Hips':(0,.026*s,-.045*c),
         'Head':(.026*sin(2*a),.014*sin(a),.010*cos(a)),
         'HairSwing':(.062*s,.072*c,.010*s),'BagSwing':(.080*c,-.056*s,.045*c)}
    for side,k in [(-1,'L'),(1,'R')]:
        w=side*s; absw=abs(w)
        rot['Thigh'+k]=((.60 if run else .31)*w-.025,side*.018,0)
        rot['Shin'+k]=((.75 if run else .38)*max(0,-w)+absw*.07,0,0)
        rot['Foot'+k]=(.13*w-.07*max(0,-w),0,0)
        rot['UpperArm'+k]=(-(.54 if run else .27)*w,.045*side,0)
        rot['Forearm'+k]=(-(.40 if run else .16)-.10*max(0,w),0,0)
    return rot,{'Root':(0,0,(.038 if run else .014)*(1-abs(c)))},{}


def jump(t):
    spring=sin(pi*t); preparation=1-spring
    rot={'Spine':(-.058+.15*preparation,0,0),'Head':(-.11*spring,0,0),'HairSwing':(-.16*spring,0,0),'BagSwing':(-.22*spring,0,0)}
    for s,k in [(-1,'L'),(1,'R')]:
        rot['Thigh'+k]=(-.35*spring-.19*preparation+s*.11,0,0)
        rot['Shin'+k]=(.40*spring+.40*preparation,0,0)
        rot['UpperArm'+k]=(-.67*spring,-s*(.65*spring+.06),0)
        rot['Forearm'+k]=(-.36*spring,0,0)
    return rot,{'Root':(0,0,-.049*preparation)},{'Spine':(1+.05*preparation,1+.045*spring,1+.05*preparation)}


def seated(t, kind):
    r,_,_=breath(t); desk=kind in ('Desk','Laptop'); typing=kind=='Laptop'
    sway=sin(t*2*pi)
    lean=.045 if typing else .092 if desk else .044 if kind=='Sofa' else .14
    r['Spine']=(lean+.008*sway,0,0)
    r['Head']=((.082 if typing else .028 if desk else 0)+.008*sway,0,0)
    for s,k in [(-1,'L'),(1,'R')]:
        phase=t*2*pi+s*.18
        r['Thigh'+k]=(-1.42,s*(.10 if kind!='Sofa' else .17),0)
        r['Shin'+k]=(1.55+.065*sin(phase),0,0)
        tap=(sin(t*2*pi*4+s*1.8)+.44*sin(t*2*pi*7-s))*.075 if typing else 0
        r['UpperArm'+k]=(-.88 if desk else -.30,-s*(.008 if desk else .055),-s*.20 if desk else -s*.08)
        r['Forearm'+k]=(-.27+tap*.42 if typing else -.52,0,-s*.10 if desk else -s*.12)
        r['Hand'+k]=(tap if typing else -.018 if desk else -.22,0,0)
    # A small, asymmetric ankle sway makes a high chair read as intentional
    # dangling feet instead of two rigid bars.
    r['FootL']=(.18+.087*sin(t*2*pi+1.1),0,.045)
    r['FootR']=(.18+.095*sin(t*2*pi+2.0),0,-.035)
    # Root position is relative to the cushion surface, not the room floor.
    forward=.036 if desk else .042
    positions={'Root':(0,-forward,-.372),'Head':(0,.015 if typing else -.026,.007),
               'HairSwing':(0,-.071 if desk else -.044,0)}
    if not desk:
        positions.update(ThighL=(0,.009,0),ThighR=(0,-.009,0))
    # The longer locks fold forward of the backrest and the seat cushion.
    return r,positions,{'HairSwing':(1,1,.55 if desk else .68)}


def land(t):
    down=max(0,sin(pi*t))
    r={'Spine':(-.15*down,0,0),'Head':(.11*down,0,0),'HairSwing':(-.16*down,0,0),'BagSwing':(-.23*down,0,0)}
    for k in ('L','R'):
        r['Thigh'+k]=(-.27*down,0,0); r['Shin'+k]=(.33*down,0,0)
    return r,{'Root':(0,0,-.036*down)},{}


def lying(t):
    s=sin(t*2*pi)
    rotations={'Root':(-pi/2,0,0),'Spine':(.223+.007*s,0,0),'UpperArmL':(0,.215,0),'UpperArmR':(0,-.215,0),
               'ThighL':(0,.057,0),'ThighR':(0,-.063,0),'FootL':(.24,0,0),'FootR':(.24,0,0)}
    # Sink hips and heels onto the mattress; the head is raised by the pillow.
    positions={'Root':(0,-.359,.076),'Head':(0,-.145,0),'BagSwing':(0,-.057,0),
               'HairSwing':(0,-.066,0),'ThighL':(0,.044,0),'ThighR':(0,.044,0)}
    # Compress the backpack and swept-back hair where they meet the bedding.
    return rotations,positions,{'BagSwing':(1,.96,.44),'HairSwing':(1,1,.20)}


def emotion(kind,t):
    envelope=min(1,t*7,(1-t)*4); s=sin(t*29); u=sin(t*16); e=envelope
    r,p,scale=breath(t)
    if kind=='wave':
        r['UpperArmR']=(-.16*e,-2.30*e,0); r['ForearmR']=(-.47*e,-.19*s*e,0); r['HandR']=(0,.27*s*e,.36*s*e); r['Head']=(0,0,-.08*e)
    if kind=='dance':
        r['Spine']=(0,.20*u*e,.20*s*e); p['Root']=(0,0,.053*abs(u)*e); r['Head']=(0,0,.048*u*e)
        r['UpperArmL']=(-.21*e,(1.36+.47*s)*e,.12*e); r['UpperArmR']=(-.20*e,(-1.36+.47*s)*e,-.12*e)
        r['ForearmL']=(-.56*e,0,0); r['ForearmR']=(-.56*e,0,0)
    if kind=='heart':
        for side,k in [(-1,'L'),(1,'R')]:
            r['UpperArm'+k]=(-.94*e,side*.03*e,side*.29*e); r['Forearm'+k]=(-.88*e,side*.35*e,side*.12*e); r['Hand'+k]=(0,0,side*.32*e)
        r['Head']=(-.08*e,0,.05*e)
    if kind=='surprise':
        r['UpperArmR']=(-1.00*e,-.44*e,0); r['UpperArmL']=(-1.04*e,.49*e,0)
        r['ForearmR']=(-1.00*e,0,0); r['ForearmL']=(-1.01*e,0,0)
        r['Spine']=(.11*e,0,0); r['Head']=(.13*e,0,0)
    if kind=='sad':
        r['Head']=(.16*e,0,-.065*e); r['Spine']=(-.18*e,0,0)
        r['UpperArmR']=(-.10*e,-.07*e,0); r['ForearmR']=(-.24*e,0,0)
    return r,p,scale


skeleton.animation_data_create()
def clip(name, frames, fn, steady_head=True):
    act=bpy.data.actions.new(name); act.use_fake_user=True
    skeleton.animation_data.action=act
    step=1 if name in ('walk','run') else 3
    for frame in range(0,frames+1,step):
        phase=frame/frames
        sole_height=.001 if name=='walk' else .001+.027*max(0,cos(4*pi*phase))**2 if name=='run' else None
        pose(frame,*fn(phase),steady_head,sole_height=sole_height)
    skeleton.animation_data.action=None

clip('idle',60,breath); clip('walk',24,lambda t:gait(t,False)); clip('run',18,lambda t:gait(t,True)); clip('jump',24,jump)
clip('land',9,land)
for kind in ('Chair','Desk','Laptop','Sofa','Auditorium'): clip('sit'+kind,60,lambda t,k=kind:seated(t,k))
clip('lie',60,lying,steady_head=False)
for key in ('wave','dance','heart','surprise','sad'): clip(key,72,lambda t,k=key:emotion(k,t))
for bone in skeleton.pose.bones:
    bone.rotation_quaternion=(1,0,0,0); bone.location=(0,0,0); bone.scale=(1,1,1)


def export():
    dist=args.output.parent; dist.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(prefix='.campus-avatar-',dir=dist) as scratch:
        raw_file=str(Path(scratch)/'avatar.glb'); packed=Path(scratch)/'avatar-campus.glb'
        # glTF specifies flat normals when NORMAL is omitted. Preserve the
        # shared index buffer; derivatives reconstruct the deformed face normal.
        bpy.ops.export_scene.gltf(filepath=raw_file,export_format='GLB',export_animations=True,export_animation_mode='ACTIONS',export_anim_single_armature=True,export_vertex_color='ACTIVE',export_normals=False,export_apply=False,export_morph=True,export_morph_normal=False,export_optimize_animation_size=True)
        subprocess.run(['npx','--yes','--package','@gltf-transform/cli@4.4.0','gltf-transform','meshopt',raw_file,str(packed),'--level','medium','--quantize-position','16','--quantize-texcoord','16'],cwd=ROOT,check=True)
        packed.replace(args.output)


def preview(out):
    out.mkdir(exist_ok=True,parents=True)
    uniform=('Top_formal','Bottom_pleated','Shoes_boots')
    hero_palette={}
    for obj in parts.values(): obj.hide_render=True
    scene.render.engine='BLENDER_EEVEE_NEXT'; scene.eevee.taa_render_samples=16
    scene.render.resolution_percentage=100
    nodes=palette.node_tree.nodes; links=palette.node_tree.links
    texture=next(n for n in nodes if n.type=='TEX_IMAGE')
    color=nodes.new('ShaderNodeVertexColor'); color.layer_name='CamTint'
    paint=nodes.new('ShaderNodeMixRGB'); paint.blend_type='MULTIPLY'; paint.inputs[0].default_value=1
    links.new(texture.outputs['Color'],paint.inputs[1]); links.new(color.outputs['Color'],paint.inputs[2])
    light=nodes.new('ShaderNodeEmission')
    links.new(paint.outputs[0],light.inputs['Color'])
    links.new(light.outputs['Emission'],next(n for n in nodes if n.type=='OUTPUT_MATERIAL').inputs['Surface'])
    scene.world=bpy.data.worlds.new('Studio');scene.world.use_nodes=True
    bg=next(n for n in scene.world.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs['Color'].default_value=(*rgb(0xb1bed8),1); bg.inputs['Strength'].default_value=.45
    scene.view_settings.view_transform='Standard'
    bpy.ops.mesh.primitive_plane_add(size=200)
    floor=bpy.context.object; floor_mat=bpy.data.materials.new('Warm studio sweep'); floor_mat.diffuse_color=(*rgb(0xf9e4ca),1); floor.data.materials.append(floor_mat)
    def aim(obj,point): obj.rotation_euler=(Vector(point)-obj.location).to_track_quat('-Z','Y').to_euler()
    for name,pos,energy,size,col in [('Key',(-3,-4,5),300,4,(1,.96,.94)),('Fill',(3,-4,3),165,4,(.92,.96,1)),('Rim',(1.3,2,3.1),105,3,(1,.95,.89))]:
        d=bpy.data.lights.new(name,'AREA'); d.energy=energy; d.size=size; d.color=col
        o=bpy.data.objects.new(name,d);bpy.context.collection.objects.link(o);o.location=pos;aim(o,(0,0,.9))
    cam_data=bpy.data.cameras.new('Portrait'); cam_data.type='ORTHO'
    cam=bpy.data.objects.new('Portrait',cam_data);bpy.context.collection.objects.link(cam);scene.camera=cam
    def figure(x, angle, hair, wardrobe=uniform, colors=None):
        stand=bpy.data.objects.new('Preview pose',None); bpy.context.collection.objects.link(stand)
        stand.location.x=x; stand.rotation_euler.z=radians(angle)
        tucked=any(name in ('Hat_beanie','Hat_bucket','Hat_beret','Hat_cap') for name in wardrobe)
        hair_parts=(('Tucked_' if tucked else 'Hair_')+hair,) if hair else ()
        for name in ('Skin','Face_femme',*hair_parts,*wardrobe):
            if name in ('Hat_ears','Hat_bow') and hair and hair!='long': name+='_'+hair
            obj=parts[name].copy()
            bpy.context.collection.objects.link(obj)
            obj.hide_render=False; obj.parent=stand
            # The studio turntable shows the undeformed, exported bind pose.
            obj.modifiers.clear()
            if name=='Skin' or name.startswith('Shoes_'):
                obj.data=obj.data.copy()
                bm=bmesh.new(); bm.from_mesh(obj.data)
                uv=bm.loops.layers.uv['Palette']
                separate=not any(gear.startswith('OnePiece_') for gear in wardrobe)
                trousers=any(gear.startswith('Bottom_') and gear not in ('Bottom_shorts','Bottom_pleated')
                             for gear in wardrobe) if separate else any(gear in ('OnePiece_pajamas','OnePiece_aodai') for gear in wardrobe)
                long=any(gear.startswith('Top_') and gear not in ('Top_casual','Top_fpt','Top_polo','Top_sport','Top_stripes')
                         for gear in wardrobe) if separate else trousers
                hide=set()
                if long: hide.add(.62)
                if trousers: hide.add(.67)
                if trousers or 'Shoes_boots' in wardrobe: hide.add(.78)
                covers=[face for face in bm.faces if round(face.loops[0][uv].uv.x*16) in (11,16) and
                        round(face.loops[0][uv].uv.y,2) in hide]
                bmesh.ops.delete(bm,geom=covers,context='FACES')
                bm.to_mesh(obj.data); bm.free()
            if colors:
                if name!='Skin' and not name.startswith('Shoes_'): obj.data=obj.data.copy()
                uv=obj.data.uv_layers['Palette'].data
                values=obj.data.color_attributes['CamTint'].data
                by_vertex={loop.vertex_index:uv[loop.index].uv for loop in obj.data.loops}
                for i,coord in by_vertex.items():
                    value=values[i]; channel=round(coord.x*16)
                    palette_entry=TINT_BASE.get(channel)
                    target=colors.get(palette_entry[0] if palette_entry else channel)
                    if target is not None:
                        color=value.color[:3]
                        if palette_entry:
                            if abs(coord.y-FIXED_PAINT) < .001: continue
                            color=tuple(c*a/b for c,a,b in zip(color,target,rgb(palette_entry[1])))
                        elif channel==HAT:
                            color=tuple(c*a/b for c,a,b in zip(color,target,rgb(0x819daa)))
                        elif channel==IRIS:
                            gray=sum(color)/3
                            color=tuple(t*gray for t in mix(rgb(0x9992aa),target,coord.y))
                        else:
                            color=mix(color,target,coord.y)
                        value.color=(*color,value.color[3])
        return stand
    def shoot(name, width, height, scale, camera, target):
        scene.render.resolution_x=width; scene.render.resolution_y=height
        cam_data.ortho_scale=scale; cam.location=camera; aim(cam,target)
        scene.render.filepath=str(out/f'avatar-blender-{name}.png')
        bpy.ops.render.render(write_still=True)
    def clear(stands):
        for stand in stands:
            for obj in stand.children: bpy.data.objects.remove(obj,do_unlink=True)
            bpy.data.objects.remove(stand,do_unlink=True)

    turns=(0,38,90,180)
    if args.hair_profiles:
        profiles=PROFILE_CUTS
        scalp=[chibi(p,('Head',)) for part in (source.face_skin,source.occiput,source.crown) for p in part.points]
        hair={}
        for style in profiles:
            for prefix in ('Hair_','Tucked_'):
                name=prefix+style
                obj=parts[name]
                head=obj.vertex_groups['Head'].index
                wrong=sum(any(g.group!=head and g.weight>1e-5 for g in v.groups) for v in obj.data.vertices)
                uv=obj.data.uv_layers['Palette'].data
                base={loop.vertex_index for loop in obj.data.loops if abs(uv[loop.index].uv.y-HAIR_SHELL)<1e-6}
                hair[name]={'points':[tuple(v.co) for v in obj.data.vertices if v.index in base],
                            'wrong':wrong,'rotation':tuple(obj.rotation_euler)}
        center=chibi(source.form.center,('Head',))
        (out/'blender-hair-volumes.json').write_text(json.dumps({'scalp':scalp,'hair':hair,'center':center,'shellOnly':True}))
        width,height,step=300,365,.57
        results=[]; world={}
        marked={HAIR:rgb(0x1586ae)}
        for side,sign in (('right',1),('left',-1)):
            s=-sign
            x,y,z=source.ear_anchor(s)
            ear_plane=x+s*.028
            landmarks={'temple':(ear_plane,y-.051,z),'ear':(ear_plane,y,z),
                       'earTop':(ear_plane,y+.001,z+.044),'behind':(ear_plane,y+.065,z),
                       'nape':(x*.43,.103,z),'chin':(.012,-.188,1.034)}
            space={name:chibi(p,('Head',)) for name,p in landmarks.items()}
            world[side]={name:(u,w,-v) for name,(u,v,w) in space.items()}
            for body in ('femme',):
                starts=[(i-(len(profiles)-1)*.5)*step for i in range(len(profiles))]
                stands=[figure(start,90*sign,style,uniform,marked)
                        for start,style in zip(starts,profiles)]
                name=f'hair-profiles-{body}-{side}'
                shoot(name,width*len(profiles),height,step*len(profiles),(0,-7,1.098),(0,0,1.098))
                near_ear=[chibi(v,('Head',)) for v in source.ear_mesh.points if s*v[0]>0]
                for i,(style,stand) in enumerate(zip(profiles,stands)):
                    def project(point):
                        p=world_to_camera_view(scene,cam,stand.matrix_world@Vector(point))
                        return [p.x*len(profiles)-i,1-p.y]
                    coords={label:project(point) for label,point in space.items()}
                    coords['earTop']=min(map(project,near_ear),key=lambda p:p[1])
                    results.append({'path':f'avatar-blender-{name}.png','crop':[i*width,0,(i+1)*width,height],
                                    'body':body,'side':side,'style':style,'landmarks':coords})
                clear(stands)
        (out/'blender-hair-profiles.json').write_text(json.dumps({'results':results,'world':world,'styles':profiles,
                                                                 'earUV':atlas_uv('Head',EAR_SWATCH),
                                                                 'shellTag':HAIR_SHELL},indent=2))
        return
    import numpy as np
    stands=[figure((i-1.5)*1.02,angle,'long',colors=hero_palette) for i,angle in enumerate(turns)]
    shoot('full',1760,760,4.13,(0,-6.0,.76),(0,0,.645))
    clear(stands)
    stands=[figure(0,8,'long',colors=hero_palette)]
    shoot('face',820,820,.72,(0,-5.4,1.04),(0,-.035,1.021))
    clear(stands)
    stands=[figure(0,90,'long',colors=hero_palette)]
    shoot('profile',820,820,.72,(0,-5.4,1.04),(0,0,1.021))
    clear(stands)
    stands=[figure((i-3.5)*.88,angle,hair) for i,(angle,hair) in enumerate(zip((8,-9,-67,37,-17,0,18,-10),KINDS))]
    shoot('lineup',2080,485,7.27,(0,-7.4,1.00),(0,0,.610))
    clear(stands)

    outfits=(
        ('short',('Top_bear','Bottom_ripped','Shoes_trainers','Hat_beanie'),(0xb5b6d5,0xf6e8da,0xc9a378,0x7caab9,0)), 
        ('long',('OnePiece_babydoll','Shoes_slippers','Hat_bucket','Accessory_bearBag'),(0xf2c86e,0,0xe7b174,0xe7bd78,0xa27357)),
        ('puffs',('Top_bomber','Bottom_joggers','Shoes_boots','Glasses_sun'),(0x94ae83,0x63687e,0x9b7b6c,0,0)),
        ('bob',('OnePiece_pajamas','Shoes_slippers','Glasses_round','Accessory_heart'),(0x9ebce6,0,0xe08d9f,0,0xe95f85)),
        ('fringe',('Top_cardigan','Bottom_pleated','Shoes_flats','Hat_beret','Glasses_heart'),(0xc78199,0x696189,0x765367,0xc78499,0)),
        ('pony',('Top_formal','Bottom_slacks','Shoes_loafers','Hat_cap'),(0xe1c9b2,0x527172,0x956548,0x7b8cab,0)),
        ('bun',('OnePiece_pinafore','Shoes_sandals','Hat_bow','Accessory_mask'),(0x85aba0,0,0x915675,0xf0aabb,0xb6d2de)),
        ('curls',('Top_stripes','Bottom_overalls','Shoes_sneakers','Accessory_headphones'),(0x7c87a3,0x7ca3b9,0x9578ae,0,0x6d617a)),
        ('puffs',('Top_fpt','Bottom_jeans','Shoes_sneakers','Accessory_student'),(0xf58025,0x486a80,0x7eaaa7,0,0x558c90)),
        ('long',('OnePiece_aodai','Shoes_flats','Hat_ears'),(0xc3758c,0,0x9e747c,0xe9b1b7,0)),
        ('short',('Top_turtleneck','Bottom_shorts','Shoes_boots','Accessory_scarf'),(0xc8996e,0xa4a794,0x6d5967,0,0xbf6d6d)),
        ('curls',('Top_hoodie','Bottom_joggers','Shoes_trainers','Hat_cap','Accessory_backpack'),(0xa7a0c8,0x758393,0x67567d,0x9286ba,0x507968)),
    )
    # Render each row on the same floor and stitch the three rows losslessly.
    with TemporaryDirectory(prefix='campus-outfits-') as temp:
        destination=out; out=Path(temp)
        width,height=1480,504
        board=np.empty((height*3,width,4),dtype=np.float32)
        for row in range(3):
            stands=[]
            for i,(hair,clothes,colors) in enumerate(outfits[row*4:row*4+4]):
                tint_by_slot={slot:rgb(value) for slot,value in zip((TOP,BOTTOM,SHOE,HAT,ACCENT),colors) if value}
                tint_by_slot[HAIR]=rgb((0x63372e,0x694349,0x30344a,0x945333)[i])
                stands.append(figure((i-1.5)*1.08,(12,-19,24,-10)[i],hair,clothes,tint_by_slot))
            shoot('outfits-row',width,height,4.44,(0,-6.0,.79),(0,0,.652))
            image=bpy.data.images.load(str(out/'avatar-blender-outfits-row.png'),check_existing=False)
            image.pixels.foreach_get(board[(2-row)*height:(3-row)*height].reshape(-1))
            bpy.data.images.remove(image)
            clear(stands)
        image=bpy.data.images.new('Outfit contact sheet',width,height*3)
        image.pixels.foreach_set(board.reshape(-1))
        image.filepath_raw=str(destination/'avatar-blender-outfits.png')
        image.file_format='PNG'; image.save()
        bpy.data.images.remove(image)


if not args.preview_only: export()
if args.preview_dir: preview(args.preview_dir)
