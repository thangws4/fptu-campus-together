"""Retarget the licensed Malfoid mesh into Campus Together's bind space.

The FBX is a baked presentation pose, not an animation rig. Its neutral-side
limbs are mirrored, straightened along their centerlines and bound to the
existing joints. The textured head and cavity eye surfaces stay intact.
"""
from pathlib import Path
from dataclasses import dataclass
from itertools import combinations
from math import asin, atan2, cos, exp, hypot, pi, sin, sqrt
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import tessellate_polygon
import avatar_mesh
import bpy
import numpy as np

from avatar_mesh import (ATLAS_TILE, ATLAS_W, ATLAS_H, ATLAS_WHITE, TEX_SKIN, TEX_HAIR, TEX_IRIS,
                         TEX_TOP, TEX_BOTTOM, TEX_SHOE, Mesh, arm_center, chibi,
                         pigment, ramp, sample, scale_height, weighted)

SOURCE=Path(__file__).resolve().parent/'source/malfoid'
TILES={'Head':(0,0),'Face_and_Eyes':(1,0),'Hair':(0,1),'Main_Body':(1,1)}
TINT_BASE={TEX_SKIN:(1,0xead7cf), TEX_HAIR:(2,0xd8b476), TEX_IRIS:(3,0x85a264),
           TEX_TOP:(4,0x8b8b8b), TEX_BOTTOM:(5,0x343942), TEX_SHOE:(7,0x26252d)}
ARM_JOINTS=tuple(Vector(v) for v in ((.235,-.014,1.365),(.308,-.036,1.134),(.389,-.031,.930),(.402,-.051,.740)))
ARM_CUFF_AXIS=(ARM_JOINTS[0]-ARM_JOINTS[1]).normalized()
EYE_RIMS=((32,39,19,36,38,37,40,31,30,41),(87,84,85,86,93,71,92,75,73,88))
JAW_PROFILE=((1.003,-.121),(1.020,-.152),(1.040,-.179),(1.062,-.199),(1.082,-.204),
             (1.104,-.202),(1.127,-.211),(1.151,-.228))
EAR_SWATCH=(.83,.48)


@dataclass
class Part:
    points: list
    faces: list
    uv: list

    def refined(self, faces):
        """Split donor facets without moving a corner or repainting its UV."""
        result=Part(self.points.copy(),[],[])
        edges={}
        for i in faces:
            face=self.faces[i]; uv=self.uv[i]
            for corners in tessellate_polygon([[Vector(self.points[j]) for j in face]]):
                a,b,c=(face[k] for k in corners)
                u,v,w=(uv[k] for k in corners)
                def middle(p,q,s,t):
                    key=min(p,q),max(p,q)
                    if key not in edges:
                        edges[key]=len(result.points)
                        result.points.append(self.points[p].lerp(self.points[q],.5))
                    return edges[key],tuple((x+y)*.5 for x,y in zip(s,t))
                (ab,uv_ab),(bc,uv_bc),(ca,uv_ca)=(middle(a,b,u,v),middle(b,c,v,w),middle(c,a,w,u))
                result.faces.extend(((a,ab,ca),(ab,b,bc),(ca,bc,c),(ab,bc,ca)))
                result.uv.extend(((u,uv_ab,uv_ca),(uv_ab,v,uv_bc),(uv_ca,uv_bc,w),(uv_ab,uv_bc,uv_ca)))
        return result

    def bands(self,heights):
        result=Part([],[],[])
        remaining=self
        for z in heights:
            band=remaining.clipped(lambda p:z-p.z)
            band.rebase_into(result)
            remaining=remaining.clipped(lambda p:p.z-z)
        remaining.rebase_into(result)
        return result

    def rebase_into(self,other):
        offset=len(other.points)
        other.points.extend(self.points)
        other.faces.extend(tuple(offset+i for i in face) for face in self.faces)
        other.uv.extend(self.uv)

    def clipped(self, distance):
        result=Part([],[],[])
        indices={}
        sides=[distance(p) for p in self.points]
        for face,uv in zip(self.faces,self.uv):
            out=[]
            for i,b in enumerate(face):
                a=face[i-1]; da,db=sides[a],sides[b]
                if (da>=0)!=(db>=0):
                    t=da/(da-db)
                    out.append((self.points[a].lerp(self.points[b],t),
                                tuple(x+(y-x)*t for x,y in zip(uv[i-1],uv[i]))))
                if db>=0: out.append((self.points[b],uv[i]))
            if len(out)<3: continue
            corners=[]
            for p,_ in out:
                key=tuple(round(q,6) for q in p)
                if key not in indices:
                    indices[key]=len(result.points); result.points.append(p)
                corners.append(indices[key])
            result.faces.append(tuple(corners))
            result.uv.append(tuple(v for _,v in out))
        return result

    def append(self, mesh, tile, project, paint, weights, faces=None, reverse=False, label=None, uv_map=None):
        used={}
        for fi in range(len(self.faces)) if faces is None else faces:
            face=[]
            for idx,uv in zip(self.faces[fi],self.uv[fi]):
                uv=uv_map(fi,uv) if uv_map else uv
                ink=paint(fi) if callable(paint) else paint
                key=(idx,uv,ink)
                i=used.get(key)
                if i is None:
                    point=project(self.points[idx]); i=mesh.point(point,ink,weights(point) if callable(weights) else weights,
                                                                 label(point) if label else None, atlas_uv(tile,uv) if tile else ATLAS_WHITE)
                    used[key]=i
                face.append(i)
            mesh.faces.append(tuple(reversed(face)) if reverse else tuple(face))
        return mesh


def atlas_uv(tile, uv):
    u,v=uv; x,y=TILES[tile]
    return ((x*ATLAS_TILE+2+512*u)/ATLAS_W,(y*ATLAS_TILE+2+512*v)/ATLAS_H)


def source_atlas():
    atlas=np.ones((ATLAS_H,ATLAS_W,4),dtype=np.float32)
    original={}
    for key,(col,row) in TILES.items():
        image=bpy.data.images.load(str(SOURCE/f'{key}_Base_color.png'),check_existing=True)
        pixels=np.empty(512*512*4,dtype=np.float32); image.pixels.foreach_get(pixels)
        colors=pixels.reshape(512,512,4)
        original[key]=colors.copy()
        if key=='Head':
            # Soften the baked shadow on the side panels without repainting
            # freckles, blush, or the original UV layout and frontal skin.
            color=colors[:,:,:3]
            side=color[296,445].copy()
            feather=1-np.minimum(np.max(np.abs(color-side),axis=2)/.036,1)
            color+=feather[:,:,None]*(.084,.077,.072)
        if key=='Main_Body':
            # Neutralize the franchise-specific green trim; the tie geometry is omitted.
            green=(colors[:,:,1]-colors[:,:,0]>.06)&(colors[:,:,1]-colors[:,:,2]>.05)
            value=colors[green,1]*.79
            colors[green,:3]=np.column_stack((value*.95,value,value*1.09))
        x,y=col*ATLAS_TILE,row*ATLAS_TILE
        atlas[y:y+ATLAS_TILE,x:x+ATLAS_TILE]=np.pad(colors,((2,2),(2,2),(0,0)),mode='edge')
        bpy.data.images.remove(image)
    image=bpy.data.images.new('Malfoid attribution · campus atlas',width=ATLAS_W,height=ATLAS_H,alpha=False)
    image.pixels.foreach_set(atlas.reshape(-1)); image.pack()
    return image,original


def load_source():
    before=set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=str(SOURCE/'0_5_turnaround.fbx'))
    imported=set(bpy.data.objects)-before
    parts={}
    for obj in imported:
        if obj.type!='MESH': continue
        data=obj.data; uv=data.uv_layers.active.data
        parts[obj.name]=Part([obj.matrix_world@v.co for v in data.vertices],
                             [tuple(p.vertices) for p in data.polygons],
                             [tuple(tuple(uv[i].uv) for i in p.loop_indices) for p in data.polygons])
    for obj in imported: bpy.data.objects.remove(obj,do_unlink=True)
    image,textures=source_atlas()
    return Malfoid(parts,textures),image


class HeadForm:
    """Ellipsoid fit with a front-projected face and retained eye recesses."""
    center=Vector((.012,-.049,1.251))
    radii=(.1743,.175,.249)
    strength=.74

    def __init__(self,skin,rims):
        # Close the apertures only in the measuring surface. Their original
        # volumes and UVs are retained in the actual skinned mesh.
        points=skin.points.copy()
        faces=skin.faces.copy()
        self.eyes=[]
        for rim in rims:
            first=len(points)
            points.extend(rim)
            faces.append(tuple(range(first,len(points))))
            self.eyes.append(tuple(sum(axis)/len(rim) for axis in zip(*rim)))
        self.carrier=BVHTree.FromPolygons(points,faces)

    def front_depth(self,x,z):
        dx=x-self.center.x
        u=dx/self.radii[0]; v=(z-self.center.z)/self.radii[2]
        radius=sqrt(max(.028,1-u*u-v*v))
        # Leave a hint of the original V under the lips, nose and outer cheeks.
        nose=.023*exp(-(dx/.026)**2-((z-1.148)/.030)**2)
        cheeks=.017*exp(-((abs(dx)-.080)/.065)**2-((z-1.132)/.082)**2)
        jaw=.008*exp(-(dx/.102)**2-((z-1.060)/.046)**2)
        return self.center.y-self.radii[1]*radius-nose-cheeks-jaw

    def face(self,p):
        # Preserve screen-space x/z for the face and all original UV/decal points.
        x,y,z=p
        base,*_=self.carrier.ray_cast((x,-1,z),(0,1,0))
        if base is None:
            return x,y,z
        eye=min(hypot((x-cx)/.077,(z-cz)/.064) for cx,_,cz in self.eyes)
        blend=self.strength*(1-ramp(y-base.y,.046,.117))*ramp(eye,.81,1.28)
        blend*=.58+.42*ramp(z,1.028,1.106)
        return x,y+(self.front_depth(x,z)-base.y)*blend,z

    def surface(self,p):
        x,y,z=p
        q=Vector(p)-self.center
        radius=sqrt(sum((axis/r)**2 for axis,r in zip(q,self.radii)))
        if radius<.001:
            return tuple(p)
        target=self.center+q/radius
        crown=ramp(z,1.333,1.472)
        back=ramp(y,-.085,-.022)
        lateral=self.strength*max(crown,back)
        face_y=self.face(p)[1]
        # Tuck the tip under the lips, and bow the underside between the
        # chin and neck rather than leaving a straight oblique panel.
        y_final=face_y+(target.y-face_y)*lateral
        jaw=(1-ramp(abs(x-.012),.040,.135))*(1-ramp(y,-.143,-.070))*(1-ramp(z,1.105,1.148))
        if jaw:
            base,*_=self.carrier.ray_cast((x,-1,z),(0,1,0))
            if base is not None:
                profile,=sample(JAW_PROFILE,z)
                y_final+=(profile-face_y)*jaw*(1-ramp(y-base.y,.013,.072))
        under=(1-ramp(z,1.031,1.107))*ramp(y,-.193,-.135)*(1-ramp(y,-.073,-.037))
        return (x+(target.x-x)*lateral*max(crown,.48*back),
                y_final,
                z+(target.z-z)*lateral*max(crown,.67*back)-.003*under)


def dome(parts,form,height):
    # Use the exact clipped forehead/occiput rings as the bottom edge of a
    # true rounded crown, rather than bending a flat and folded FBX pole.
    def key(p): return tuple(round(v,5) for v in p)
    vertices={}; next_point={}
    for part in parts:
        for face in part.faces:
            for a,b in zip(face,(*face[1:],face[0])):
                pa,pb=part.points[a],part.points[b]
                if abs(pa.z-height)>1e-5 or abs(pb.z-height)>1e-5:
                    continue
                ka,kb=key(pa),key(pb)
                if ka!=kb:
                    vertices[ka]=pa
                    vertices[kb]=pb
                    next_point[kb]=ka
    rim=[min(next_point)]
    while next_point[rim[-1]]!=rim[0]:
        rim.append(next_point[rim[-1]])
    assert len(rim)==len(vertices), 'The scalp cut must be one continuous rim'

    old=[vertices[k] for k in rim]; n=len(rim)
    center=Vector((*((min(p[i] for p in old)+max(p[i] for p in old))*.5 for i in (0,1)),form.center.z))
    rx=max(p.x for p in old)-center.x
    ry=max(p.y for p in old)-center.y
    angles=[atan2((p.y-center.y)/ry,(p.x-center.x)/rx) for p in old]
    # A few slivers on the donor rim turn backwards in polar space. Unfold
    # them while retaining the ordering and position of the sewn seam.
    steps=[max(.010,(b-a+pi)%(2*pi)-pi) for a,b in zip(angles,angles[1:]+angles[:1])]
    scale=2*pi/sum(steps); angle=angles[0]
    border=[]
    for step in steps:
        border.append(Vector((center.x+rx*cos(angle),center.y+ry*sin(angle),height)))
        angle+=step*scale
    seam=dict(zip(rim,border))
    for part in parts:
        for i,p in enumerate(part.points):
            if p.z>=height-1e-5:
                part.points[i]=seam[key(p)]
            elif p.z>height-.055:
                j=min(range(n),key=lambda j:(old[j].x-p.x)**2+(old[j].y-p.y)**2)
                part.points[i]=p+(border[j]-old[j])*ramp(p.z,height-.055,height)
    low=asin((height-center.z)/form.radii[2])
    points=border.copy(); faces=[]
    rings=5
    for j in range(1,rings):
        theta=low+(pi*.5-low)*j/rings
        shrink=cos(theta)/cos(low)
        z=center.z+form.radii[2]*sin(theta)
        points.extend(Vector((center.x+(p.x-center.x)*shrink,
                              center.y+(p.y-center.y)*shrink,z)) for p in border)
    points.append(Vector((center.x,center.y,center.z+form.radii[2])))
    for j in range(rings-1):
        a=j*n; b=a+n
        for i in range(n):
            k=(i+1)%n
            faces.append((a+i,a+k,b+k,b+i))
    for i in range(n):
        faces.append(((rings-1)*n+i,(rings-1)*n+(i+1)%n,rings*n))
    return Part(points,faces,[((.87,.58),)*len(face) for face in faces])


def close_occiput(head,points):
    # The donor ends at a single open loop under its long hair. Follow that
    # exact seam backwards so the neck, temple/ear panels and face stay put.
    edges={(a,b) for face in head.faces for a,b in zip(face,(*face[1:],face[0]))}
    next_vertex={b:a for a,b in edges if (b,a) not in edges}
    rim=[min(next_vertex)]
    while next_vertex[rim[-1]]!=rim[0]:
        rim.append(next_vertex[rim[-1]])
    n=len(rim)
    border=[Vector(points[i]) for i in rim]
    width=(max(p[0] for p in points)-min(p[0] for p in points))*1.08
    rear_y=min(p[1] for p in points)+.94*width/.99
    crown=max(p[2] for p in points)
    pole=Vector((.012,rear_y,1.259))
    patch=border.copy()
    for radius,depth in ((.85,.47),(.53,.84)):
        for p in border:
            z=pole.z+(p.z-pole.z)*radius
            lift=.047*ramp(p.z,1.36,1.49)
            patch.append(Vector((pole.x+(p.x-pole.x)*radius,
                                 p.y+(pole.y-p.y)*depth,
                                 min(crown,z+lift))))
    patch.append(pole)
    faces=[]
    for level in (0,n):
        for i in range(n):
            j=(i+1)%n
            faces.append((level+i,level+j,level+n+j,level+n+i))
    for i in range(n):
        faces.append((2*n+i,2*n+(i+1)%n,3*n))
    # Same flat skin swatch as the donor's open edge.
    uv=[((.87,.58),)*len(face) for face in faces]
    return Part(patch,faces,uv)


class Malfoid:
    def __init__(self, parts, pixels):
        self.parts=parts
        self.floor=min(p.z for p in parts['Legs'].points[105:])
        crown=max(p.z for p in parts['Hair'].points)
        self.scale=1.29/(crown-self.floor)
        self.head_pivot=Vector((0,-.020,1.435))
        # Fit the original iris planes, then level the line joining their centers.
        # The head, face artwork and hair share this rigid correction in bind space.
        iris=np.array(parts['Circle'].points).reshape(2,25,3)
        centers=iris.mean(axis=1)
        right=Vector(centers[0]-centers[1]).normalized()
        forward=Vector(np.linalg.svd((iris-centers[:,None,:]).reshape(-1,3),full_matrices=False)[2][-1])
        if forward.y>0: forward.negate()
        forward=(forward-forward.dot(right)*right).normalized()
        self.head_turn=Matrix((right,-forward,forward.cross(right)))
        self.head_drop=max((self.head_turn@(p-self.head_pivot)).z+self.head_pivot.z
                           for p in parts['Hair'].points)-crown
        shoulder,elbow,wrist,tip=ARM_JOINTS
        self.upper=(elbow-shoulder).rotation_difference(Vector((.19,0,-.982)))
        self.lower=(wrist-elbow).rotation_difference(Vector((.07,-.025,-.997)))
        self.elbow=shoulder+self.upper@(elbow-shoulder)
        self.wrist=self.elbow+self.lower@(wrist-elbow)
        self.tip=self.wrist+self.lower@(tip-wrist)
        self.arm_joints=tuple(self.world(p) for p in (shoulder,self.elbow,self.wrist,self.tip))
        shoulder,elbow,wrist,tip=self.arm_joints
        avatar_mesh.ARM_HEIGHT=((.60,tip.z),(.692,wrist.z),(.835,elbow.z),(.993,shoulder.z),(1.085,shoulder.z+.086))
        avatar_mesh.ARM_FRAME=((.60,tip.x,tip.y,.236),(.692,wrist.x,wrist.y,.229),
                               (.835,elbow.x,elbow.y,.213),(.993,shoulder.x,shoulder.y,.170),
                               (1.085,shoulder.x,shoulder.y,.157))
        head=parts['Head']
        self.eye_rims=tuple(tuple(self.head_point(head.points[i]) for i in rim) for rim in EYE_RIMS)
        head_points=[self.head_point(p) for p in head.points]
        donor=Part([Vector(p) for p in head_points],head.faces,head.uv)
        self.face_skin=donor.refined(i for i in range(len(head.faces)) if i not in range(30,54) and i not in range(85,109))
        self.eye_socket=donor.refined((*range(30,54),*range(85,109)))
        self.form=HeadForm(self.face_skin,self.eye_rims)
        rear=close_occiput(head,head_points)
        jaw_rings=(1.017,1.037,1.057,1.077,1.097,1.120)
        self.face_skin=self.face_skin.bands(jaw_rings)
        self.occiput=rear.refined(range(len(rear.faces))).bands(jaw_rings)
        for part in (self.face_skin,self.eye_socket,self.occiput):
            part.points=[Vector(self.form.surface(p)) for p in part.points]
        crown_base=1.385
        self.face_skin=self.face_skin.clipped(lambda p:crown_base-p.z)
        self.occiput=self.occiput.clipped(lambda p:crown_base-p.z)
        self.crown=dome((self.face_skin,self.occiput),self.form,crown_base)
        curved_points=[]; faces=[]
        for part in (self.face_skin,self.eye_socket,self.occiput,self.crown):
            start=len(curved_points)
            faces.extend(tuple(start+i for i in face) for face in part.faces)
            curved_points.extend(part.points)
        self.head_surface=avatar_mesh.face_surface=BVHTree.FromPolygons(curved_points,faces)
        self.ear_mesh=Mesh()
        self.ears(self.ear_mesh)
        self.ear_surface=BVHTree.FromPolygons(self.ear_mesh.points,self.ear_mesh.faces)
        self.crown_offset=max(p.z for p in curved_points)-max(p[2] for p in head_points)
        self.skull_width=(max(p.x for p in curved_points)-min(p.x for p in curved_points))*1.08
        self.skull_depth_source=(max(p[1] for p in head_points)-min(p[1] for p in head_points))*.99
        self.skull_depth_closed=(max(p.y for p in curved_points)-min(p.y for p in curved_points))*.99
        leg=parts['Legs']
        # The left leg is planted. Keep only its geometry, using the authored UV
        # regions to separate the upper leg from its original hosiery and shoe.
        self.leg_faces=[]; self.shoe_faces=[]; self.shoe_set=set(); self.sock_set=set()
        self.body_inverse=tuple((v,k) for k,v in avatar_mesh.BODY_HEIGHT)
        self.arm_inverse=tuple((v,k) for k,v in avatar_mesh.ARM_HEIGHT)
        sleeve=parts['Jacket Hands']
        self.sleeve_faces=[i for i,f in enumerate(sleeve.faces) if min(f)>=65]
        panels=Part(sleeve.points,[sleeve.faces[i] for i in self.sleeve_faces],[sleeve.uv[i] for i in self.sleeve_faces])
        # Cut fabric, the rolled edge and exposed skin on shared planes.
        # Selecting whole source triangles left a zigzag across the elbow.
        hem_top,hem_bottom=.047,.011
        self.short_sleeve=panels.clipped(lambda p:self.arm_axis(p)-hem_top)
        self.cuff=panels.clipped(lambda p:hem_top-self.arm_axis(p)).clipped(lambda p:self.arm_axis(p)-hem_bottom)
        self.forearm=panels.clipped(lambda p:hem_bottom-self.arm_axis(p)).clipped(lambda p:p.z-.924)
        for i,(face,uv) in enumerate(zip(leg.faces,leg.uv)):
            if min(face)<105: continue
            u,v=tuple(sum(a)/len(a) for a in zip(*uv))
            rgb=pixels['Main_Body'][min(511,int(v*512)),min(511,int(u*512)),:3]
            if max(rgb)<.55:
                self.shoe_faces.append(i); self.shoe_set.add(i)
                if u<.315: self.sock_set.add(i)
            if max(leg.points[k].z for k in face)>=.117: self.leg_faces.append(i)

    def world(self,p):
        return Vector((p[0]*self.scale,p[1]*self.scale,(p[2]-self.floor)*self.scale))

    def upright_head(self,p):
        p=self.head_turn@(p-self.head_pivot)+self.head_pivot
        p.z-=self.head_drop
        return p

    def proportions(self):
        head=[self.upright_head(p) for p in self.parts['Head'].points]
        hair=[self.upright_head(p) for p in self.parts['Hair'].points]
        iris=[self.upright_head(p) for p in self.parts['Circle'].points]
        high=max(p.z for p in hair)
        chin=min(p.z for p in head)
        headwidth=max(p.x for p in head)-min(p.x for p in head)
        headheight=max(p.z for p in head)-chin
        eyes=[]
        for points in (iris[:25],iris[25:]):
            left,right=min(p.x for p in points),max(p.x for p in points)
            low,top=min(p.z for p in points),max(p.z for p in points)
            eyes.append(((left+right)*.5,(low+top)*.5,right-left,top-low))
        shoulder,elbow,wrist,_=ARM_JOINTS
        # Pelvis center lies between the waistband and proximal thigh ring.
        hips=.816
        knee=.376
        result={'height':high-self.floor,'headHair':high-chin,'shoulders':2*shoulder.x,
                'torso':shoulder.z-hips,'legs':hips-self.floor,'knee':knee-self.floor,
                'arm':(shoulder-elbow).length+(elbow-wrist).length,'faceWidth':headwidth,'faceHeight':headheight,
                'eyeGap':abs(eyes[0][0]-eyes[1][0]),'eyeY':sum(eye[1]-chin for eye in eyes)*.5,
                'eyeWidth':sum(eye[2] for eye in eyes)*.5,'eyeHeight':sum(eye[3] for eye in eyes)*.5}
        sections={}
        specs=(
            ('bicep','top','Jacket Hands',65,1.235,1.324,True,True),
            ('wrist','skinMesh','Arms',43,.910,.957,True,True),
            ('thigh','skinMesh','Legs',105,.518,.589,False,True),
            ('ankle','shoes','Legs',105,.100,.154,False,True),
            ('palmLength','skinMesh','Arms',43,.725,.891,True,False),
            ('palmWidth','skinMesh','Arms',43,.801,.851,True,True),
            ('footLength','shoes','Legs',105,-.004,.102,False,False),
            ('footWidth','shoes','Legs',105,.021,.102,False,True),
        )
        for label,mesh,name,start,low,high,arm,width in specs:
            points=[p for p in self.parts[name].points[start:] if low<=p.z<=high]
            span=lambda a,b: abs(a.x-b.x) if width else (a-b).length
            a,b=max(((a,b) for i,a in enumerate(points) for b in points[i+1:]),key=lambda pair:span(*pair))
            # Store the retargeted landmarks only to locate the same vertices
            # after Meshopt is decoded in the browser. Compare actual positions.
            group=('UpperArmR',) if arm else ('FootR',)
            coords=[chibi(self.arm(p,1) if arm else self.leg(p,1),group) for p in (a,b)]
            axis=Vector((1,0,0))
            if arm and width: axis=(self.lower if (a.z+b.z)*.5<elbow.z else self.upper)@axis
            sections[label]={'mesh':mesh,'source':span(a,b),'axis':(axis.x,axis.z,-axis.y) if width else None,
                             'bind':[(x,z,-y) for x,y,z in coords]}
        def game(p,project):
            x,y,z=chibi(project(self.head_coords(p)),('Head',))
            return (x,z,-y)
        gaze=[]
        for points in (iris[:25],iris[25:]):
            def normal(a,b,c): return (points[b]-points[a]).cross(points[c]-points[a])
            a,b,c=max(combinations(range(len(points)),3),key=lambda abc:normal(*abc).length_squared)
            if normal(a,b,c).y>0: b,c=c,b
            gaze.append({'iris':[game(p,self.form.face) for p in points],'plane':(a,b,c)})
        # Track the nose and chin below the rebuilt crown. These are actual
        # exported vertices, not the donor's removed upper-center pole.
        midline=[p for p in self.face_skin.points if abs(p.x-.012)<.003 and p.y<-.150]
        chin=min(midline,key=lambda p:p.z)
        bridge=min(midline,key=lambda p:(abs(p.x-chin.x),abs(p.z-1.335)))
        landmarks={'eyes':gaze,'centerline':[(x,z,-y) for x,y,z in (chibi(p,('Head',)) for p in (chin,bridge))]}
        triangles=sum(sum(len(face)-2 for face in part.faces) for part in self.parts.values())
        return {'lengths':result,'sections':sections,'landmarks':landmarks,'triangles':triangles,
                'earUV':atlas_uv('Head',EAR_SWATCH),
                'uniformScale':self.scale,'skull':{'width':self.skull_width,'sourceDepth':self.skull_depth_source,
                                                  'closedDepth':self.skull_depth_closed}}

    def head_point(self,p):
        return self.head_coords(self.upright_head(p))

    def head_coords(self,p):
        # Convert the straightened bind points to the wardrobe authoring axes.
        # The mesh exporter reverses this map without scaling part of the face.
        x,y,z=self.world(p)
        return x/1.08,y/.99,1.015+(z-.804)/.80

    def body_point(self,p):
        x,y,z=self.world(p)
        return x/.82,y/.87,scale_height(z,self.body_inverse)

    ear_y=-.042
    ear_z=1.187

    def ear_anchor(self,side):
        return self.temple(side,self.ear_y,self.ear_z,0)

    def ears(self,m):
        # A faceted helix and a shallow painted concha, not a flat decal.
        outline=((-.025,-.025),(-.035,-.003),(-.031,.022),(-.014,.043),
                 (.009,.045),(.028,.030),(.035,.009),(.028,-.016),(.012,-.034),(-.010,-.036))
        crease=(.88,.696,.641)
        for side in (-1,1):
            x,y,z=self.ear_anchor(side)
            start=len(m.points)
            rings=((.94,-.013),(1,.017),(.61,.029),(.37,.027))
            for scale,depth in rings:
                for dy,dz in outline:
                    ridge=depth+dy*.16
                    if scale==1:
                        tone=(.979,.884,.843) if dy>0 or dz<0 else (1.025,.972,.939)
                    elif scale>=.61:
                        tone=(1.035,.978,.946)
                    else:
                        tone=(.94,.795,.745) if dy>=0 else crease
                    yy,zz=y+scale*dy,z+scale*dz
                    m.point((x+side*ridge,yy,zz),pigment(tone,TEX_SKIN,1),'Head')
            pit=m.point((x+side*.025,y-.004,z-.004),pigment((.96,.84,.80),TEX_SKIN,1),'Head')
            n=len(outline)
            def face(indices):
                m.faces.append(tuple(reversed(indices)) if side>0 else indices)
            for j in range(n):
                k=(j+1)%n
                face((start+j,start+k,start+n+k,start+n+j))
                face((start+n+j,start+n+k,start+2*n+k,start+2*n+j))
                face((start+2*n+j,start+2*n+k,start+3*n+k,start+3*n+j))
                face((start+3*n+j,start+3*n+k,pit))

    def head(self,m):
        skin=pigment(0xffffff,TEX_SKIN,1)
        self.face_skin.append(m,'Head',tuple,skin,'Head')
        # Tag the lining: any sliver next to a closed lid should also be skin-colored.
        self.eye_socket.append(m,'Head',tuple,pigment(0xffffff,0,.18),'Head')
        self.occiput.append(m,'Head',tuple,skin,'Head')
        self.crown.append(m,'Head',tuple,skin,'Head')
        start=len(m.points)
        uv=atlas_uv('Head',EAR_SWATCH)
        ears=self.ear_mesh
        for point,(r,g,b,_) in zip(ears.points,ears.colors):
            m.point(point,pigment((r,g,b),*skin[1:]),'Head',uv=uv)
        m.faces.extend(tuple(start+i for i in face) for face in ears.faces)
        return m

    def temple(self,side,y,z,clearance):
        hit,*_=self.head_surface.ray_cast((side*.5,y,z),(-side,0,0))
        return ((hit.x if hit is not None else .012+side*.154)+side*clearance,y,z)

    def clear_scalp(self,p,clearance,cover_ears=False):
        point=Vector(p); ray=(point-self.form.center).normalized()
        origin=self.form.center+ray*.8
        scalp=self.head_surface
        hit,_,_,distance=scalp.ray_cast(origin,-ray,.8)
        if cover_ears:
            ears=self.ear_surface
            ear,_,_,ear_distance=ears.ray_cast(origin,-ray,.8)
            if ear is not None and (hit is None or ear_distance<distance):
                hit=ear
        if hit is None:
            return p
        radius=(point-self.form.center).dot(ray)
        return tuple(point+ray*max(0,(hit-self.form.center).dot(ray)+clearance-radius))
 
    @staticmethod
    def arm_axis(p):
        return (p-ARM_JOINTS[1]).dot(ARM_CUFF_AXIS)

    def arm(self,p,s):
        _,elbow,_,_=ARM_JOINTS
        bend=self.lower.slerp(self.upper,ramp(p.z,elbow.z-.024,elbow.z+.024))
        x,y,z=self.world(self.elbow+bend@(p-elbow))
        z=scale_height(z,self.arm_inverse)
        cx,cy,basis_x=arm_center(z)
        return s*(basis_x+(x-cx)/.82),(y-cy)/.86,z

    def neck(self,m):
        def rest(p):
            return self.head_coords(p.lerp(self.upright_head(p),ramp(p.z,1.375,1.467)))
        self.parts['Neck'].append(m,'Main_Body',rest,pigment(0xffffff,TEX_SKIN,1),
                                  lambda v:weighted('Spine','Head',ramp(v[2],.969,1.033)))
        return m

    def leg(self,p,s):
        return self.body_point((s*abs(p.x),p.y,p.z))

    @staticmethod
    def lower_weight(v,k):
        if v[2]<.155:
            return weighted('Foot'+k,'Shin'+k,ramp(v[2],.090,.155))
        return weighted('Shin'+k,'Thigh'+k,ramp(v[2],.287,.368))

    @staticmethod
    def arm_weight(v,k):
        return weighted('Forearm'+k,'UpperArm'+k,ramp(v[2],.795,.877))

    def sleeve(self,m,s,k,paint,hem=None):
        project=lambda p:self.arm(p,s)
        weights=lambda v:self.arm_weight(v,k)
        if hem is not None:
            self.short_sleeve.append(m,'Main_Body',project,paint,weights,reverse=s<0)
            return self.cuff.append(m,None,project,hem,weights,reverse=s<0)
        return self.parts['Jacket Hands'].append(m,'Main_Body',project,paint,weights,self.sleeve_faces,reverse=s<0)

    def limbs(self,m,hands=True,legs=True,forearms=True):
        for s,k in [(-1,'L'),(1,'R')]:
            if hands:
                if forearms:
                    def skin_point(p):
                        # Taper the inner layer into the source hand's wrist cap.
                        _,elbow,wrist,_=ARM_JOINTS
                        center=elbow.lerp(wrist,min(1,max(0,(elbow.z-p.z)/(elbow.z-wrist.z))))
                        scale=1-.48*ramp(-self.arm_axis(p),.021,.19)
                        return self.arm(Vector((center.x+(p.x-center.x)*scale,
                                                center.y+(p.y-center.y)*scale,p.z)),s)
                    self.forearm.append(m,'Main_Body',skin_point,pigment(0xffffff,TEX_SKIN,.62),
                                        lambda v:self.arm_weight(v,k),reverse=s<0,uv_map=lambda _,uv:(.11,.33))
                arm=self.parts['Arms']
                arm.append(m,'Main_Body',lambda p:self.arm(p,s),pigment(0xffffff,TEX_SKIN,1),
                           lambda v:weighted('Hand'+k,'Forearm'+k,ramp(v[2],.672,.705)),
                           faces=[i for i,f in enumerate(arm.faces) if min(f)>=43],reverse=s<0)
            if legs:
                self.parts['Legs'].append(m,'Main_Body',lambda p:self.leg(p,s),
                                          lambda i:pigment(0xffffff,TEX_SKIN,.78 if i in self.shoe_set else .67),
                                          lambda v:self.lower_weight(v,k),self.leg_faces,
                                          reverse=s>0,uv_map=lambda i,uv:(.11,.33) if i in self.shoe_set else uv)
        return m

    def knit(self):
        m=Mesh(); white=pigment(0xffffff,TEX_TOP,1)
        weight=lambda v:weighted('Hips','Spine',ramp(v[2],.605,.868))
        self.parts['Jacket'].append(m,'Main_Body',self.body_point,white,weight)
        self.parts['Cylinder.008'].append(m,'Main_Body',self.body_point,pigment(0xffffff),'Spine')
        for s,k in [(-1,'L'),(1,'R')]:
            self.sleeve(m,s,k,white)
        return m

    def skirt(self,m=None):
        m=Mesh() if m is None else m
        def weight(v):
            return weighted('Hips','ThighR' if v[0]>0 else 'ThighL',
                            (1-ramp(v[2],.532,.659))*(1-.77*ramp(v[1],-.018,.080)))
        return self.parts['Skirt'].append(m,'Main_Body',self.body_point,pigment(0xffffff,TEX_BOTTOM,1),weight)

    def boots(self,m=None):
        m=Mesh() if m is None else m
        for s,k in [(-1,'L'),(1,'R')]:
            self.parts['Legs'].append(m,'Main_Body',lambda p:self.leg(p,s),
                                      lambda i:pigment(0xffffff,TEX_SHOE,.67 if i in self.sock_set else 1),
                                      lambda v:self.lower_weight(v,k),self.shoe_faces,reverse=s>0)
        return m
