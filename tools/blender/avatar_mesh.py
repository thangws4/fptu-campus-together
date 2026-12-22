"""Shared indexed mesh authoring for the Campus Together Blender rig (metres; front -Y)."""
import math
from math import cos, sin, pi, sqrt

import bpy
from mathutils import Vector

TAU = 2 * pi
SKIN, HAIR, IRIS, TOP, BOTTOM, FACE_INK, SHOE, HAT, FRAMES, ACCENT = range(1, 11)
TEX_SKIN, TEX_HAIR, TEX_IRIS, TEX_TOP, TEX_BOTTOM, TEX_SHOE = range(11,17)
HAIR_SHELL = .875  # Palette subtag for the scalp-fitting shell, not the styling layers.
# Blender's .94 becomes .06 in glTF TEXCOORD_1.
FIXED_PAINT = .94
# Four padded donor maps at left; five smaller paint tiles at right.
ATLAS_TILE, ATLAS_W, ATLAS_H = 516, 1296, 1280
ATLAS_WHITE = (1036/ATLAS_W,.5)
DEFAULTS = {SKIN: 0xffc6a3, HAIR: 0x4a2e29, IRIS: 0x368d7e, TOP: 0xeb8459, BOTTOM: 0x40566c,
            SHOE: 0x628f91, HAT: 0x819daa, FRAMES: 0x302833, ACCENT: 0x527a78}
HEAD = [(1.024,.002,.003,-.029), (1.044,.056,.070,-.029), (1.077,.114,.126,-.019),
        (1.112,.150,.155,-.008), (1.169,.198,.191,.006), (1.233,.221,.211,.009),
        (1.294,.226,.218,.011), (1.357,.219,.215,.008), (1.424,.194,.191,.005),
        (1.489,.151,.154,.003), (1.537,.080,.076,.003), (1.554,.001,.001,.003)]

# The authoring profiles and rig share these maps; hip and ankle heights are also
# the references used by the furniture clips.
BODY_HEIGHT = ((0,0),(.098,.068),(.333,.211),(.506,.359),(.622,.455),(.74,.55),(.993,.752),(1.08,.830))
ARM_FRAME = ()
ARM_HEIGHT = ()


def arm_center(z):
    return sample(ARM_FRAME,z)

def scale_height(z, points):
    for a, b in zip(points, points[1:]):
        if z <= b[0]:
            return a[1]+(z-a[0])/(b[0]-a[0])*(b[1]-a[1])
    return points[-1][1]+z-points[-1][0]


def chibi(v, bones):
    x,y,z = v
    if any(k in ('Head','HairSwing') for k in bones):
        return x*1.08,y*.99,.804+(z-1.015)*.80
    if any(k.startswith(('UpperArm','Forearm','Hand')) for k in bones):
        cx,cy,basis_x=arm_center(z)
        return math.copysign(cx+(abs(x)-basis_x)*.82,x),cy+y*.86,scale_height(z,ARM_HEIGHT)
    return x*.82,y*.87,scale_height(z,BODY_HEIGHT)


def linear(n):
    v = n / 255
    return v / 12.92 if v < .04045 else ((v + .055) / 1.055) ** 2.4


def rgb(hex_color):
    return tuple(linear(hex_color >> shift & 255) for shift in (16, 8, 0))


def mix(a, b, t):
    return tuple(x + (y - x) * t for x, y in zip(a, b))


def ramp(x, lo, hi):
    t = max(0, min(1, (x - lo) / (hi - lo)))
    return t * t * (3 - 2 * t)


def sample(profile, z):
    i = next((i for i in range(len(profile) - 1) if z <= profile[i + 1][0]), len(profile) - 2)
    a, b = profile[i], profile[i + 1]
    p, q = profile[max(0, i - 1)], profile[min(len(profile)-1, i + 2)]
    dt = b[0] - a[0]
    t = max(0, min(1, (z - a[0]) / dt))
    out = []
    for j in range(1, len(a)):
        da = (b[j] - p[j]) / (b[0] - p[0]) * dt
        db = (q[j] - a[j]) / (q[0] - a[0]) * dt
        out.append((2*t**3 - 3*t*t + 1)*a[j] + (t**3 - 2*t*t + t)*da + (-2*t**3 + 3*t*t)*b[j] + (t**3 - t*t)*db)
    return out


face_surface = None


def face_point(x, z, offset=0):
    if face_surface is not None:
        vertex,_,_,_=face_surface.ray_cast((x,-1,z),(0,1,0))
        if vertex is not None:
            return x,vertex.y-offset,z
    rx, ry, cy = sample(HEAD, z)
    depth = ry*sqrt(max(0, 1 - (x/rx)**2))
    cheek = .014 * math.exp(-(((abs(x)-.128)/.053)**2 + ((z-1.169)/.059)**2))
    brow = .007 * math.exp(-((x/.162)**2 + ((z-1.352)/.095)**2))
    nose = .009 * math.exp(-((x/.018)**2 + ((z-1.193)/.020)**2))
    return x, cy-depth-cheek-brow-nose-offset, z


def weighted(a, b, t):
    return {a: 1-t, b: t}


def pigment(value, channel=0, use=0):
    return (rgb(value) if isinstance(value,int) else value, channel, use)


def tint(channel, shade=0, amount=1):
    base = rgb(DEFAULTS[channel])
    rest = mix(base, rgb(0xffefd8 if shade >= 0 else 0x231b31), abs(shade))
    return rest, channel, (amount if not shade else 1-abs(shade))*amount


class Mesh:
    def __init__(self):
        self.points, self.faces, self.weights, self.colors, self.styles, self.labels, self.texcoords = [], [], [], [], [], [], []
        self.uv_faces = {}

    def extend(self, other):
        offset=len(self.points)
        face_offset=len(self.faces)
        for field in ('points','weights','colors','styles','labels','texcoords'):
            getattr(self,field).extend(getattr(other,field))
        self.faces.extend(tuple(offset+i for i in face) for face in other.faces)
        self.uv_faces.update((face_offset+i,uv) for i,uv in other.uv_faces.items())
        return self

    def point(self, v, paint, weights, label=None, uv=ATLAS_WHITE):
        self.points.append(tuple(v)); self.weights.append({weights:1} if isinstance(weights,str) else weights)
        color, channel, use = paint
        self.colors.append((*color, 1)); self.styles.append((channel / 16, use))
        self.labels.append(label); self.texcoords.append(uv)
        return len(self.points) - 1

    def rings(self, rings, segments, point, paint, skin, caps=True):
        start = len(self.points)
        for j in range(rings):
            for i in range(segments):
                a = i * TAU / segments
                p = point(j, a)
                color = paint(j,a,p) if callable(paint) else paint
                weight = skin(j,a,p) if callable(skin) else skin
                self.point(p, color, weight)
        for j in range(rings-1):
            a = start+j*segments; b=a+segments
            for i in range(segments):
                k=(i+1)%segments
                self.faces.append((a+i,a+k,b+k,b+i))
        if caps:
            self.faces.extend([tuple(range(start+segments-1,start-1,-1)),tuple(range(start+(rings-1)*segments,start+rings*segments))])

    def loft(self, profile, paint, skin, n=20, seg=22, ripple=None):
        seg=min(seg, 14)
        lo, hi = profile[0][0], profile[-1][0]
        heights=[row[0] for row in profile] if n>=len(profile) else [lo+(hi-lo)*j/(n-1) for j in range(n)]
        def point(j,a):
            z = heights[j]
            rx,ry,cy,cx = sample(profile,z)
            f = ripple(z,a) if ripple else 1
            return cx+cos(a)*rx*f,cy+sin(a)*ry*f,z
        self.rings(len(heights),seg,point,paint,skin)

    def ell(self, center, size, paint, skin, n=12, seg=20, angle=0):
        n=min(n,6); seg=min(seg,10)
        def point(j,a):
            t = pi*j/(n-1)
            z = -cos(t)*size[2]; x = cos(a)*max(.001,sin(t))*size[0]
            return center[0]+x*cos(angle)+z*sin(angle),center[1]+sin(a)*max(.001,sin(t))*size[1],center[2]+z*cos(angle)-x*sin(angle)
        self.rings(n,seg,point,paint,skin)

    def tube(self, knots, radius, paint, skin, seg=10, steps=20):
        pts = [Vector(p) for p in knots]
        length=sum((b-a).length for a,b in zip(pts,pts[1:]))
        steps=min(steps,max(5,len(knots)+math.ceil(length/.040)))
        seg=min(seg,6)
        profile = [(i/(len(pts)-1),*p) for i,p in enumerate(pts)]
        def point(j,a):
            t=j/(steps-1)
            p=Vector(sample(profile,t)); d=Vector(sample(profile,min(1,t+.004)))-Vector(sample(profile,max(0,t-.004)))
            d.normalize(); normal=d.cross(Vector((0,1,0)))
            if normal.length_squared < .002: normal=d.cross(Vector((1,0,0)))
            normal.normalize(); binormal=d.cross(normal)
            r = radius(t) if callable(radius) else radius
            return p + r*(cos(a)*normal+sin(a)*binormal)
        self.rings(steps,seg,point,paint,skin)

    def decal(self, perimeter, center, paint, offset, label=None, normal_bone='Head', rings=4, segments=32, project=face_point):
        start=len(self.points)
        x,z=center
        self.point(project(x,z,offset),paint(0,0,x,z) if callable(paint) else paint,normal_bone,label)
        for j in range(1,rings+1):
            t=j/rings
            for i in range(segments):
                a=TAU*i/segments
                px,pz=perimeter(a)
                u,v=x+(px-x)*t,z+(pz-z)*t
                color=paint(t,a,u,v) if callable(paint) else paint
                self.point(project(u,v,offset),color,normal_bone,label)
        for i in range(segments):
            k=(i+1)%segments
            self.faces.append((start,start+1+i,start+1+k))
        for j in range(rings-1):
            a=start+1+j*segments; b=a+segments
            for i in range(segments):
                k=(i+1)%segments
                self.faces.append((a+i,b+i,b+k,a+k))

    def flat(self, bounds, paint, bone, shear=0):
        x,y,z,w,h=bounds
        s=len(self.points)
        for u,v in [(-w,-h),(w,-h),(w,h),(-w,h)]:
            self.point((x+u+shear*v,y,z+v),paint,bone)
        self.faces.append((s,s+1,s+2,s+3))

    def object(self, name, material, rig, adjust=None):
        data=bpy.data.meshes.new(name); data.from_pydata([chibi(v,bones) for v,bones in zip(self.points,self.weights)], [], self.faces); data.update()
        obj=bpy.data.objects.new(name,data); bpy.context.collection.objects.link(obj); obj.data.materials.append(material)
        attr=data.color_attributes.new(name='CamTint',type='FLOAT_COLOR',domain='POINT')
        attr.data.foreach_set('color',[c for row in self.colors for c in row])
        data.color_attributes.active_color=attr
        for name,values in (('Atlas',self.texcoords),('Palette',self.styles)):
            uv=data.uv_layers.new(name=name)
            if name == 'Atlas' and self.uv_faces:
                coords=[v for f,face in enumerate(self.faces)
                        for row in (self.uv_faces[f] if f in self.uv_faces else (values[i] for i in face)) for v in row]
            else:
                coords=[v for lp in data.loops for v in values[lp.vertex_index]]
            uv.data.foreach_set('uv',coords)
        data.uv_layers.active_index=0
        obj.parent=rig
        groups={name:obj.vertex_groups.new(name=name) for name in sorted({key for weights in self.weights for key in weights})}
        for i,weights in enumerate(self.weights):
            for name,w in weights.items():
                if w > .0001: groups[name].add([i],w,'REPLACE')
        mod=obj.modifiers.new('Campus figure rig','ARMATURE'); mod.object=rig
        if adjust:
            obj.shape_key_add(name='Basis',from_mix=False)
            for name,fn in adjust.items():
                shape=obj.shape_key_add(name=name,from_mix=False)
                for i,(v,label) in enumerate(zip(self.points,self.labels)):
                    if label: shape.data[i].co=chibi(fn(v,label),self.weights[i])
        return obj


def oval(x,z,w,h,slant=0,pointed=0):
    def f(a):
        u=cos(a); v=sin(a)
        return x+w*u,z+h*v*(1-pointed*abs(u)) + slant*u
    return f
