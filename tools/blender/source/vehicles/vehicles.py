"""Original Campus Together fleet. Working axes: right X, forward Y, height Z.
The export reflects Y to Blender's -Y front, leaving the midpoint of the axles at the origin.
"""
from dataclasses import dataclass
from math import cos, pi, sin, sqrt
from pathlib import Path
import sys

import bpy
from mathutils import Vector
from meshkit import mat, rgb

TAU = 2 * pi

# (front bumper, rear bumper, half width, wheelbase, tire radius, belt heights,
#  cabin front/rear at belt, cabin front/rear at roof, roof height)
@dataclass(frozen=True)
class Body:
    nose: float
    tail: float
    width: float
    base: float
    tire: float
    hood: float
    belt: float
    deck: float
    glass: tuple
    roof: tuple
    height: float


BODIES = {
    'sedan': Body(2.19, -2.23, .865, 2.56, .308, .775, .907, .9, (1.03, -1.27), (.43, -.67), 1.46),
    'crossover': Body(2.23, -2.40, .942, 2.68, .356, .99, 1.12, 1.09, (1.09, -2.20), (.48, -1.83), 1.69),
    'hatchback': Body(1.83, -1.81, .806, 2.42, .277, .785, .932, .925, (.94, -1.61), (.33, -1.43), 1.49),
    'pickup': Body(2.50, -2.79, .987, 3.24, .383, 1.11, 1.22, 1.18, (1.18, -.98), (.65, -.79), 1.85),
    'minibus': Body(2.83, -2.95, .986, 3.72, .353, 1.13, 1.29, 1.27, (2.08, -2.78), (1.48, -2.68), 2.31),
    'orange-shuttle': Body(2.18, -2.24, .753, 2.95, .268, .79, .785, .77, (1.80, -2.11), (1.45, -2.08), 2.02),
}
BIKES = {'scooter': (.242, 1.33, .093), 'underbone': (.271, 1.24, .075), 'bicycle': (.339, 1.06, .042)}

# Vertex colors on opaque trim keep one draw per material, and do not add textures.
RUBBER, TREAD, BLACK, GRAPHITE = '191b20', '272a2e', '171e26', '37434b'
ALLOY, METAL, CHROME = 'aebbc6', '626c76', 'd0d7db'
WHITE, LAMP, RED, AMBER = 'f2f2e8', 'd8edfa', 'a8202e', 'edaa54'


def mix(a, b, t):
    return a + (b - a) * t


class Surface:
    def __init__(self):
        self.faces = []
        self.points = []
        self.vertices = {}

    def polygon(self, points, color, outward, smooth):
        # Reflection to Blender coordinates reverses the source winding.
        a, b, c, *_ = map(Vector, points)
        if (b - a).cross(c - a).dot(Vector(outward)) >= 0:
            points = tuple(reversed(points))
        ids = []
        for x, y, z in points:
            point = (round(x, 5), round(-y, 5), round(z, 5))
            if point not in self.vertices:
                self.vertices[point] = len(self.points)
                self.points.append(point)
            index = self.vertices[point]
            if index not in ids:
                ids.append(index)
        if len(ids) >= 3:
            self.faces.append((tuple(ids), color, smooth))

    def object(self, name, material, parent):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(self.points, [], [p[0] for p in self.faces]); mesh.update()
        mesh.materials.append(material)
        layer = mesh.color_attributes.new(name='Finish', type='BYTE_COLOR', domain='CORNER')
        colors = {h: (*rgb(h), 1) for _, h, _ in self.faces}
        for face, (_, color, smooth) in zip(mesh.polygons, self.faces):
            face.use_smooth = smooth
            for i in face.loop_indices:
                layer.data[i].color = colors[color]
        obj = bpy.data.objects.new(name, mesh)
        bpy.context.collection.objects.link(obj); obj.parent = parent


class Mesh:
    def __init__(self, far):
        self.far = far
        self.paint = Surface(); self.trim = Surface(); self.glass = Surface()

    def face(self, points, color, outward, layer='trim', smooth=False):
        getattr(self, layer).polygon(points, color, outward, smooth)

    def strip(self, a, b, color, outward, layer='trim', smooth=False):
        for i in range(len(a) - 1):
            self.face((a[i], a[i+1], b[i+1], b[i]), color, outward, layer, smooth)

    def tube(self, a, b, r, color, sides=None, r2=None, layer='trim'):
        sides = sides or (5 if self.far else 8)
        a, b = Vector(a), Vector(b)
        d = (b - a).normalized(); n = d.cross(Vector((0, 0, 1) if abs(d.z) < .9 else (1, 0, 0))).normalized()
        v = d.cross(n)
        normals = [n * cos(TAU * i / sides) + v * sin(TAU * i / sides) for i in range(sides)]
        first = [a + nrm * r for nrm in normals]; last = [b + nrm * (r2 or r) for nrm in normals]
        for i in range(sides):
            j = (i + 1) % sides
            self.face((first[i], first[j], last[j], last[i]), color, normals[i] + normals[j], layer, True)
        if not self.far:
            self.face(first, color, -d, layer); self.face(last, color, d, layer)

    def pod(self, x, y, z, w, l, h, color, layer='trim', bevel=.18):
        """Soft-corner trim, molded seats and controls (dimensions, not radii)."""
        ring = [(-.5+bevel,-.5),(.5-bevel,-.5),(.5,-.5+bevel),(.5,.5-bevel),(.5-bevel,.5),(-.5+bevel,.5),(-.5,.5-bevel),(-.5,-.5+bevel)]
        levels = [(-.5,.83),(-.29,1),(.28,1),(.5,.82)] if not self.far else [(-.5,.87),(.5,.92)]
        rings = [[(x+u*w*s,y+v*l*s,z+h*k) for u,v in ring] for k,s in levels]
        for j, (a, b) in enumerate(zip(rings, rings[1:])):
            zoff = (-.4, 0, .5)[j] if not self.far else 0
            for i, (u,v) in enumerate(ring):
                q = (i+1)%len(ring)
                self.face((a[i],a[q],b[q],b[i]),color,(u+ring[q][0],v+ring[q][1],zoff),layer,True)
        self.face(rings[-1], color, (0,0,1), layer)
        if not self.far:
            self.face(rings[0], color, (0,0,-1), layer)

    def wheel(self, x, y, r, width, bike=False):
        # The molded shoulder catches light; the rim is recessed, not a gray disk pasted onto the tire.
        seg = 7 if self.far else 20
        sides = (-1, 1) if bike else (1 if x > 0 else -1,)
        ang = [TAU*i/seg for i in range(seg)]
        def ring(shift, radius):
            return [(x+shift, y+cos(t)*radius, r+sin(t)*radius) for t in ang]
        # Offset an odd polygon so one vertex is exactly at ground level.
        ang = [t-pi/2 for t in ang]
        steps = ((-.5,.84),(-.39,1),(.39,1),(.5,.84)) if not self.far else ((-.5,1),(.5,1))
        rings = [ring(f*width, r*s) for f,s in steps]
        for k, (a,b) in enumerate(zip(rings, rings[1:])):
            for i,t in enumerate(ang):
                j=(i+1)%seg
                n=(0,cos(t+pi/seg),sin(t+pi/seg))
                self.face((a[i],a[j],b[j],b[i]), TREAD if k == 1 and i%4==0 and not self.far else RUBBER, n, smooth=True)
        for s in sides:
            edge = s*width*.5
            outline = ring(edge, r*steps[0][1]); rim = ring(edge+s*.002, r*(.64 if not bike else .79))
            for i in range(seg):
                j=(i+1)%seg
                self.face((outline[i],outline[j],rim[j],rim[i]), RUBBER, (s,0,0))
            if self.far:
                if not bike:
                    self.face(rim, METAL, (s,0,0))
                continue
            inner = ring(edge-s*.008, r*(.55 if not bike else .74))
            for i in range(seg):
                j=(i+1)%seg
                self.face((rim[i],rim[j],inner[j],inner[i]), ALLOY, (s,0,0))
            if not bike:
                self.face([(xx-s*.029,yy,zz) for xx,yy,zz in inner], GRAPHITE, (s,0,0))
            if bike and width < .05 and s < 0:
                continue  # One set of bicycle spokes is visible from both sides through the open rim.
            for i in range(10 if not bike else 12):
                t=TAU*i/(10 if not bike else 12); a=t+.16
                if bike and width < .05:
                    self.tube((0,y,r),(edge,y+r*.76*cos(t),r+r*.76*sin(t)),.0018,METAL,3)
                else:
                    c=(x+edge, y+.14*r*cos(a), r+.14*r*sin(a)); e=(x+edge-s*.004,y+.6*r*cos(t),r+.6*r*sin(t))
                    e1=(e[0],e[1]-.057*r*sin(t),e[2]+.057*r*cos(t)); e2=(e[0],e[1]+.057*r*sin(t),e[2]-.057*r*cos(t))
                    self.face((c,e1,e2), ALLOY,(s,0,0))
            self.tube((x+edge-s*.013,y,r),(x+edge+s*.009,y,r),r*(.16 if not bike else .12),METAL,10)


def body_profile(c):
    # Stations locate the corners, fenders, shoulders, doors and the taper into each bumper.
    f, r, ax, (front, rear) = c.nose, c.tail, c.base * .5, c.glass
    return sorted([(r,.83,c.deck-.055), (r+.10,.935,c.deck-.031), (r+.30,.988,c.deck),
                   (-ax,.998,c.belt-.015), (min(-.60,rear+.47),.986,c.belt-.01),
                   (0,.974,c.belt), (front,.986,c.belt-.018), (ax,1,c.hood+.018),
                   (f-.35,.96,c.hood-.017), (f-.12,.903,c.hood-.053), (f,.76,c.hood-.111)])


def station(profile, q):
    for i in range(1,len(profile)):
        if q <= profile[i][0] + 1e-8:
            a,b=profile[i-1],profile[i]; t=(q-a[0])/(b[0]-a[0])
            return mix(a[1],b[1],t),mix(a[2],b[2],t)
    return profile[-1][1:]


def shell(m, c, kind):
    profile=body_profile(c)
    flare=c.tire + (.048 if kind in ('pickup','crossover') else .035)
    sill=.245 if kind in ('pickup','crossover') else .197 if kind=='minibus' else .173
    if kind == 'orange-shuttle': sill=.29
    qs={a[0] for i,a in enumerate(profile) if not m.far or i not in (1,4,9)}
    for center in (-c.base/2,c.base/2):
        cuts=3 if m.far else 12
        qs.update(round(center + flare*cos(pi*i/cuts),5) for i in range(cuts+1))
    qs=sorted(q for q in qs if c.tail <= q <= c.nose)
    rows=[]
    for q in qs:
        w,z=station(profile,q); w*=c.width
        off=min(abs(q-c.base/2),abs(q+c.base/2))
        low=max(sill,c.tire+sqrt(max(0,flare*flare-off*off))) if off < flare-.00003 else sill
        # Keep the well on the side of the car even when the hood is low.
        low=min(low,z-.077)
        end=min(1,(q-c.tail)/.35,(c.nose-q)/.35)
        low+=.095*(1-end)
        shoulder=.102 if kind!='orange-shuttle' else .052
        top=(.93*w,q,z)
        hip=(w,q,max(z-shoulder,low+.011))
        rocker=(w*.957,q,low)
        rows.append((top,hip,rocker,(w*.84,q,max(sill-.022,low-.035))))
    paint='ffffff'
    for s in (-1,1):
        mirror=lambda p:(s*p[0],p[1],p[2])
        for k,(a,b) in enumerate(zip(rows,rows[1:])):
            ar=[mirror(p) for p in a]; br=[mirror(p) for p in b]
            for j in range(3):
                cladding=j==2 and kind in ('crossover','pickup','orange-shuttle')
                m.face((ar[j],br[j],br[j+1],ar[j+1]),BLACK if cladding else paint,(s,0,.1),'trim' if cladding else 'paint',True)
            if kind=='pickup' and b[0][1] < -.99:
                inner=lambda r:(r[0]*.84,r[1],r[2]-.02)
                m.face((ar[0],br[0],inner(br[0]),inner(ar[0])),paint,(0,0,1),'paint',True)
                m.face((inner(ar[0]),inner(br[0]),(inner(br[0])[0],br[0][1],.88),(inner(ar[0])[0],ar[0][1],.88)),BLACK,(-s,0,0))
                if s>0:
                    p,q=inner(ar[0]),inner(br[0])
                    if k==0:
                        m.face((p,(p[0],p[1],.88),(-p[0],p[1],.88),(-p[0],p[1],p[2])),BLACK,(0,1,0))
                    m.face(((p[0],p[1],.88),(q[0],q[1],.88),(-q[0],q[1],.88),(-p[0],p[1],.88)),GRAPHITE,(0,0,1))
            elif s>0:
                for side in (-1,1):
                    x1,q1,z1=a[0]; x2,q2,z2=b[0]
                    m.face(((0,q1,z1+.048),(side*x1,q1,z1),(side*x2,q2,z2),(0,q2,z2+.048)),paint,(0,0,1),'paint',True)
        if not m.far:
            # A charcoal liner follows the cutouts above each tire.
            for i,(a,b) in enumerate(zip(rows,rows[1:])):
                if min(a[2][2],b[2][2]) < sill+.055 or min(abs(a[2][1]-c.base/2),abs(a[2][1]+c.base/2))>flare: continue
                p,q=mirror(a[2]),mirror(b[2]); d=.089*s
                m.face((p,q,(q[0]-d,q[1],q[2]-.023),(p[0]-d,p[1],p[2]-.023)),BLACK,(s,0,-1))
    for i,edge in enumerate((rows[0],rows[-1])):
        top,hip,low,ins=edge
        s=1 if i else -1
        m.face(((-top[0],top[1],top[2]),(0,top[1],top[2]+.048),top,hip,low,ins,(-ins[0],ins[1],ins[2]),(-low[0],low[1],low[2]),(-hip[0],hip[1],hip[2])),paint,(0,s,0),'paint')
    return profile


def fascia(m,c,kind):
    for s in (-1,1):
        q=c.nose if s==1 else c.tail; z=(c.hood-.111 if s==1 else c.deck-.055)
        # The horizontal axes of the light signature flare into the bumper corners.
        def panel(coords, color, inset=.014, layer='trim'):
            m.face([(u*c.width,q+s*inset,h+z) for u,h in coords],color,(0,s,0),layer)
        if kind=='pickup': upper=.67; lower=.6; grille=.27
        elif kind=='minibus': upper=.60; lower=.55; grille=.29
        else: upper=.47; lower=.57; grille=.20 if kind != 'orange-shuttle' else .115
        if s==1:
            panel([(-upper,-.066),(upper,-.066),(lower,-.062-grille),(-lower,-.062-grille)],BLACK)
            if not m.far:
                for i in range(3):
                    h=-.094-i*grille*.23; w=mix(upper,lower,(i+1)/4)-.022
                    panel([(-w,h),(w,h),(w-.016,h-.013),(-w+.016,h-.013)],METAL,.021)
                panel([(-.50,-.35),(.50,-.35),(.43,-.403),(-.43,-.403)],GRAPHITE,.017)
        elif not m.far:
            panel([(-.65,-.328),(.65,-.328),(.61,-.406),(-.61,-.406)],GRAPHITE,.017)
        for side in (-1,1):
            u0=upper if s==1 and kind!='pickup' else .48
            u1=.79 if kind=='minibus' else .757
            h0=-.064 if kind!='pickup' else -.081
            h1=h0-(.13 if kind in ('pickup','minibus','orange-shuttle') else .074)
            panel([(side*u0,h0),(side*(u1-.05),h0+.043),(side*u1,h0-.012),(side*(u1-.10),h1),(side*(u0+.032),h1)],BLACK,.024)
            panel([(side*(u0+.018),h0-.010),(side*(u1-.048),h0+.024),(side*(u1-.032),h0-.016),(side*(u1-.12),h1+.014),(side*(u0+.048),h1+.013)],LAMP if s==1 else RED,.029)
            if not m.far:
                panel([(side*(u0+.06),h0-.016),(side*(u1-.075),h0+.010),(side*(u1-.13),h0-.023),(side*(u0+.084),h0-.034)],WHITE if s==1 else 'e35450',.032)
                panel([(side*.62,-.302),(side*.73,-.28),(side*.718,-.338),(side*.633,-.351)],AMBER if s==1 else RED,.023)
                # Wrap the lens around the outer fender.
                outer=c.width*(.94 if s>0 else .96)
                m.face(((side*c.width*(u1-.032),q+s*.026,z+h0-.015),(side*outer,q-s*.18,z+h0+.020),(side*(outer-.021),q-s*.25,z+h0-.031),(side*c.width*(u1-.105),q+s*.026,z+h1+.017)),LAMP if s==1 else RED,(side,s,0))
        plate(m,(0,q+s*.027,z-(.247 if s==1 else .176)),s,.405,.092,'29A-481.72' if kind!='minibus' else '29B-063.58')


# Compact handmade plate lettering uses seven-segment strokes, not a copied font/texture.
SEGMENTS={'0':'abcefg','1':'cf','2':'acdeg','3':'acdfg','4':'bcdf','5':'abdfg','6':'abdefg','7':'acf','8':'abcdefg','9':'abcdfg','A':'abcdef','B':'bdefg','P':'abcde','-':'d','.':'h'}

def plate(m, at, side, w, h, text):
    x,q,z=at
    def flat(a,b,c,d,color,y):
        m.face(((x+side*a,y,z+b),(x+side*c,y,z+b),(x+side*c,y,z+d),(x+side*a,y,z+d)),color,(0,side,0))
    flat(-w*.51,-h*.54,w*.51,h*.54,BLACK,q)
    flat(-w*.48,-h*.47,w*.48,h*.47,WHITE,q+side*.002)
    if m.far: return
    advance=w/(len(text)+1); scale=h*.68; thin=.008*w
    for i,letter in enumerate(text):
        u=(i-(len(text)-1)/2)*advance; gw=advance*.63
        for segment in SEGMENTS[letter]:
            if segment in 'adg':
                c={'a':.5,'d':0,'g':-.5}[segment]*scale
                flat(u-gw*.5,c-thin/2,u+gw*.5,c+thin/2,BLACK,q+side*.004)
            elif segment=='h':
                flat(u-thin,-scale*.5,u+thin,-scale*.5+2*thin,BLACK,q+side*.004)
            else:
                dx=gw*.5*(-1 if segment in 'be' else 1); k=0 if segment in 'bc' else -1
                flat(u+dx-thin/2,k*scale*.5,u+dx+thin/2,(k+1)*scale*.5,BLACK,q+side*.004)


def cabin(m,c,kind,profile):
    front,back=c.glass; rf,rb=c.roof
    w=c.width; roof=c.height; veh=kind
    xf=.865*w; xb=w*(.836 if veh=='sedan' else .895)
    wt=w*(.697 if veh in ('sedan','hatchback') else .778 if veh!='minibus' else .869)
    zf=station(profile,front)[1]+.009; zb=station(profile,back)[1]+.011
    def glass(point, side, outward, u0=.043, u1=.957, low=.094, high=.909):
        for band,(a,b) in enumerate(((0,low),(low,high),(high,1))):
            for k,(l,r) in enumerate(((0,u0),(u0,u1),(u1,1))):
                center=band==1 and k==1
                m.face((point(l,a),point(r,a),point(r,b),point(l,b)), '5c7d92' if center and abs(outward[1]) else '385365' if center else BLACK, outward, 'glass' if center else 'trim',True)
    for s,qp,qr,z,x in [(1,front,rf,zf,xf),(-1,back,rb,zb,xb)]:
        def wind(u,v):
            n=u*2-1; edge=abs(n)
            return (n*mix(x,wt,v),mix(qp,qr,v)+s*.11*(1-edge)*(1-v),mix(z,roof-.036,v)+(1-edge)*mix(.029,.043,v))
        glass(wind,s,(0,s,.35), u0=.055,u1=.945)
        if not m.far and s==1:
            for a,b in ((.17,.43),(.48,.74)):
                p=wind(a,.1); q=wind(b,.12)
                p=(p[0],p[1]+.011,p[2]+.011); q=(q[0],q[1]+.011,q[2]+.011)
                m.tube(p,q,.008,BLACK,5)
    roofRows=[(rb,roof-.036,wt),(mix(rb,rf,.22),roof,wt*.999),(mix(rb,rf,.77),roof+.002,wt*.999),(rf,roof-.036,wt)]
    for (q1,z1,x1),(q2,z2,x2) in zip(roofRows,roofRows[1:]):
        for s in (-1,1):
            m.face(((0,q1,z1+.043),(s*x1,q1,z1),(s*x2,q2,z2),(0,q2,z2+.043)),'ffffff',(0,0,1),'paint',True)
    divisions = [0,.38,.67,.84,1] if veh=='minibus' else [0,.44,.77,1] if veh=='crossover' else [0,.53,1]
    for s in (-1,1):
        def side(u,v,offset=0):
            return (s*(mix(mix(xf,xb,u),wt,v)+offset),mix(mix(front,back,u),mix(rf,rb,u),v),mix(mix(zf,zb,u),roof-.035,v))
        if m.far:
            glass(side,s,(s,0,0), u0=.034,u1=.966,low=.106,high=.896)
        else:
            for a,b in zip(divisions,divisions[1:]):
                glass(lambda u,v:side(mix(a,b,u),v),s,(s,0,0),u0=.036,u1=.953)
                t=side(a+.85*(b-a),0)
                hq=t[1]-.038; hz=t[2]-.095
                span=.128 if kind not in ('minibus','pickup') else .154
                if b<=.80 or veh in ('sedan','hatchback','pickup'):
                    # Locate the handle on the door skin, not the inset glazing.
                    width,belt=station(profile,hq); x=s*(width*c.width-.014)
                    m.pod(x,hq,hz,.048,span,.035,BLACK)
                    m.pod(x+s*.018,hq,hz+.006,.026,span*.82,.018,ALLOY if veh=='minibus' else 'ffffff','trim' if veh=='minibus' else 'paint')
                if b!=1:
                    p=side(b,0); y=p[1]; ww=station(profile,y)[0]*c.width
                    m.face(((s*(ww+.003),y,p[2]-.093),(s*(ww+.003),y-.012,p[2]-.093),(s*(ww*.956+.006),y-.052,.305),(s*(ww*.956+.006),y-.043,.305)),GRAPHITE,(s,0,0))
            p=side(.047,.15); x=s*(w+.062)
            m.tube(p,(x,p[1]+.041,p[2]-.015),.033,BLACK,7)
            m.pod(x+s*.022,p[1]+.042,p[2]+.013,.179,.181,.099,'ffffff','paint')
            m.face(((x-s*.043,p[1]-.046,p[2]-.02),(x+s*.099,p[1]-.046,p[2]-.019),(x+s*.085,p[1]-.046,p[2]+.042),(x-s*.034,p[1]-.046,p[2]+.050)),METAL,(0,-1,0))
    if veh in ('crossover','minibus') and not m.far:
        for s in (-1,1):
            x=s*wt*.78
            m.tube((x,rf-.15,roof+.022),(x,rf-.24,roof+.07),.024,GRAPHITE,6)
            m.tube((x,rf-.24,roof+.07),(x,rb+.33,roof+.07),.024,GRAPHITE,6)
            m.tube((x,rb+.33,roof+.07),(x,rb+.23,roof+.021),.024,GRAPHITE,6)


def shuttle(m,c):
    color='ee781b'
    for s in (-1,1):
        for q in (-1.83,-.72,.53,1.62):
            m.tube((s*.657,q,.725),(s*.648,q-.129,1.961),.025,GRAPHITE,4 if m.far else 8)
        for y in (-1.59,-.49,.63):
            if m.far:
                m.face(((s*.60,y-.14,.94),(0,y-.14,.94),(0,y-.24,1.35),(s*.58,y-.24,1.35)),GRAPHITE,(0,1,0))
            else:
                m.pod(0,y,1.008,1.16,.43,.102,'776153') if s == 1 else None
                m.pod(s*.283,y-.22,1.208,.54,.10,.43,'544740')
                m.tube((s*.52,y-.02,.78),(s*.52,y-.02,.983),.022,GRAPHITE,6)
                m.tube((s*.675,y-.35,.765),(s*.675,y+.36,.765),.030,METAL,6)
    m.pod(0,-.08,1.977,1.50,4.17,.115,WHITE)
    if not m.far:
        m.pod(0,-.08,1.928,1.524,4.19,.054,color)
        m.pod(0,1.70,.877,1.29,.36,.155,GRAPHITE)
        m.pod(-.34,1.31,1.087,.38,.12,.047,BLACK)
        m.tube((-.34,1.59,.89),(-.34,1.36,1.09),.026,GRAPHITE,8)
        for s in (-1,1):
            m.tube((s*.65,1.58,1.45),(s*.82,1.62,1.43),.023,GRAPHITE,6)
            m.pod(s*.84,1.63,1.43,.119,.057,.136,BLACK)
    # A single tinted windshield leaves the passenger compartment genuinely open.
    m.face(((-.641,1.744,.956),(.641,1.744,.956),(.635,1.495,1.912),(-.635,1.495,1.912)),'6f8b9f',(0,1,0),'glass')
    if not m.far:
        m.tube((-.359,1.719,1.04),(.026,1.66,1.235),.011,BLACK,5)
        for s in (-1,1):
            m.tube((s*.655,-1.995,.827),(s*.655,-1.995,1.13),.018,CHROME)


def car(m,kind):
    c=BODIES[kind]
    profile=shell(m,c,kind)
    if kind=='orange-shuttle': shuttle(m,c)
    else: cabin(m,c,kind,profile)
    fascia(m,c,kind)
    for s in (-1,1):
        for y in (-c.base/2,c.base/2):
            m.wheel(s*(c.width-(.119 if kind in ('pickup','crossover') else .088)),y,c.tire,.221 if kind in ('pickup','crossover') else .177)


def two_wheel_far(m, kind):
    r, base, width=BIKES[kind]
    h=base/2
    bicycle=kind=='bicycle'
    for q in (-h,h):
        if bicycle:
            rings=[[(0,q+cos(i*TAU/8)*s*r,r+sin(i*TAU/8)*s*r) for i in range(9)] for s in (.89,1)]
            m.strip(*rings,RUBBER,(1,0,0))
        else:
            m.tube((-width/2,q,r),(width/2,q,r),r,RUBBER,7)
            # Face both ways while leaving the center of the simplified rim visibly inset.
            for side in (-1,1):
                x=side*width/2
                m.face([(x,q-cos(i*TAU/7)*r,r-sin(i*TAU/7)*r) for i in range(7)],RUBBER,(side,0,0))
                m.face([(x+side*.002,q+cos(i*TAU/7)*r*.68,r+sin(i*TAU/7)*r*.68) for i in range(7)],METAL,(side,0,0))
    def panel(points, thickness, color, layer='trim'):
        for side in (-1,1):
            m.face([(side*thickness,y,z) for y,z in points],color,(side,0,0),layer)
        for i,(y,z) in enumerate(points):
            q,h=points[(i+1)%len(points)]
            m.face(((-thickness,y,z),(thickness,y,z),(thickness,q,h),(-thickness,q,h)),color,(0,z-h,q-y),layer)
    if bicycle:
        for a,b in [
            ((0,-.49,.33),(0,-.27,.96)),((0,-.49,.33),(0,-.12,.32)),((0,-.12,.32),(0,-.27,.96)),
            ((0,-.12,.32),(0,.39,.85)),((0,-.27,.91),(0,.39,.85)),
            ((0,.39,1.07),(0,h,r)),((-.28,.38,1.07),(.28,.38,1.07)),
        ]: m.tube(a,b,.022,'ffffff',4,layer='paint')
        panel([(-.41,1.008),(-.19,1.021),(-.19,1.052),(-.41,1.057)],.058,BLACK)
        return
    scooter=kind=='scooter'
    panel([(-.87,.72),(-.69,.77),(-.33,.76),(-.05,.60),(.22,.58),(.16,.38),(-.52,.43),(-.80,.59)],
          .154 if scooter else .106,'ffffff','paint')
    panel([(.28,.41),(.58,.58),(.56,.81),(.43,1.05),(.32,1.0),(.17,.59)],.131 if scooter else .104,'ffffff','paint')
    panel([(-.82,.773),(-.29,.758),(.02,.716),(-.03,.777),(-.77,.834)],.113,BLACK)
    m.tube((0,.38,.80),(0,h,r),.038,METAL,4)
    m.tube((-.29,.38,1.06),(.29,.38,1.06),.022,GRAPHITE,4)
    m.face(((-.085,.51,1.025),(.085,.51,1.025),(.074,.51,1.084),(-.074,.51,1.084)),LAMP,(0,1,0))
    m.face(((-.07,-.871,.70),(.07,-.871,.70),(.07,-.871,.75),(-.07,-.871,.75)),RED,(0,-1,0))
    plate(m,(0,-.878,.641),-1,.144,.072,'29P-18.06')


def two_wheel(m,kind):
    if m.far:
        two_wheel_far(m,kind)
        return
    r,base,w=BIKES[kind]; y=base/2
    for q in (-y,y): m.wheel(0,q,r,w,True)
    if kind=='bicycle':
        head=(0,.39,.85); seat=(0,-.267,.92); crank=(0,-.12,.322)
        pipes=[(head,seat,.026),(head,crank,.032),(seat,crank,.025),(seat,(0,-.30,1.024),.019),
               ((0,.386,.82),(0,.353,1.075),.021),((-.301,.377,1.084),(.301,.377,1.084),.015)]
        for a,b,r0 in pipes: m.tube(a,b,r0,'ffffff',layer='paint')
        for s in (-1,1):
            m.tube(head,(s*.044,y,r),.014,GRAPHITE)
            m.tube(seat,(s*.045,-y,r),.013,'ffffff',layer='paint')
            m.tube(crank,(s*.046,-y,r),.016,'ffffff',layer='paint')
            m.tube((s*.213,.377,1.084),(s*.303,.377,1.084),.022,BLACK)
            m.tube(crank,(s*.105,-.14,.322+s*.13),.011,METAL)
            m.pod(s*.14,-.14,.322+s*.13,.092,.066,.027,BLACK)
        m.tube((.036,-.12,.322),(.063,-.12,.322),.072,GRAPHITE,14)
        m.tube((.052,-y,r+.041),(.052,-.12,.388),.005,BLACK,4)
        m.tube((.052,-y,r-.041),(.052,-.12,.256),.005,BLACK,4)
        m.pod(0,-.439,.922,.031,.022,.037,RED)
        m.tube((.054,-.18,.4),(.148,-.24,.022),.008,METAL)
        m.pod(0,-.314,1.035,.149,.238,.051,BLACK)
        return
    scooter=kind=='scooter'; head=(0,.405,1.04 if scooter else 1.015)
    f=.172 if scooter else .126
    # Profile stacks give the leg shield and rear cowling a different flowing silhouette.
    def cowling(rings, layer='paint', color='ffffff'):
        count=10
        angles=[TAU*i/count for i in range(count)]
        rows=[[(width*cos(t),q,z+height*sin(t)) for t in angles] for q,z,width,height in rings]
        for a,b in zip(rows,rows[1:]):
            for i,t in enumerate(angles):
                j=(i+1)%count; t+=pi/count
                m.face((a[i],a[j],b[j],b[i]),color,(cos(t),0,sin(t)),layer,True)
        m.face(rows[0],color,(0,-1,0),layer); m.face(rows[-1],color,(0,1,0),layer)
    cowling([(-.92,.685,.073,.065),(-.78,.671,.159,.108),(-.59,.611,.218 if scooter else .142,.154),(-.33,.594,.195 if scooter else .127,.156),(-.09,.542,.135,.091),(.16,.521,.084,.064)] if scooter else [(-.85,.72,.082,.054),(-.66,.704,.139,.093),(-.43,.677,.139,.08),(-.15,.608,.119,.096),(.12,.574,.096,.095)])
    cowling([(.19,.65,.126,.21),(.34,.697,f,.27),(.49,.736,f*.97,.234),(.61,.743,.109,.108)] if scooter else [(.17,.64,.077,.14),(.32,.70,.135,.205),(.46,.751,.164,.196),(.58,.771,.087,.066)])
    cowling([(-.824,.788,.08,.031),(-.64,.799,.153 if scooter else .106,.043),(-.37,.785,.161 if scooter else .111,.042),(-.17,.758,.122,.042),(.02,.741,.069,.026)],'trim',BLACK)
    if scooter:
        m.pod(0,.069,.397,.354,.575,.076,BLACK)
    else:
        m.pod(0,-.047,.415,.245,.29,.20,METAL)
    m.pod(0,.41,1.049,.268 if scooter else .255,.211,.137 if scooter else .099,'ffffff','paint')
    if scooter:
        lens=[(.082*cos(TAU*i/12),.523,1.053+.050*sin(TAU*i/12)) for i in range(12)]
        m.face([(x*1.15,y-.003,1.053+(z-1.053)*1.13) for x,y,z in lens],GRAPHITE,(0,1,0))
        m.face(lens,LAMP,(0,1,0))
    else:
        m.face(((-.119,.522,1.045),(-.071,.522,1.087),(.071,.522,1.087),(.119,.522,1.045),(0,.522,1.013)),BLACK,(0,1,0))
        m.face(((-.104,.524,1.046),(-.067,.524,1.077),(.067,.524,1.077),(.104,.524,1.046),(0,.524,1.022)),LAMP,(0,1,0))
    m.pod(0,-.868,.712,.192,.043,.075,RED)
    plate(m,(0,-.885,.60),-1,.182,.090,'29P-18.06')
    m.pod(0,y,.476 if scooter else .514,.185,.43,.072,'ffffff','paint')
    for s in (-1,1):
        m.tube((s*.066,.324,.955),(s*.066,y,r),.032,ALLOY)
        m.tube((s*.084,-.357,.596),(s*.073,-y,r),.036,GRAPHITE)
        m.tube((s*.09,.405,1.039),(s*.28,.344,1.063),.019,GRAPHITE)
        m.tube((s*.218,.366,1.06),(s*.329,.334,1.065),.025,BLACK)
        m.tube((s*.207,.366,1.075),(s*.287,.366,1.292),.009,METAL,6)
        m.pod(s*.322,.363,1.287,.132,.049,.066,BLACK)
        m.face(((s*.272,.337,1.272),(s*.37,.337,1.278),(s*.367,.337,1.309),(s*.278,.337,1.314)),ALLOY,(0,-1,0))
        m.pod(s*.135,.56,.777,.081,.033,.063,AMBER)
    m.tube((.14,-.39,.358),(.147,-.795,.372),.048,GRAPHITE,10,r2=.055)
    m.tube((.147,-.795,.372),(.147,-.827,.375),.048,METAL,10)
    m.tube((-.106,-.264,.399),(-.232,-.372,.032),.011,GRAPHITE,6)


def export(output,name):
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
    for material in list(bpy.data.materials):
        bpy.data.materials.remove(material)
    materials={
        'paint':mat('Vehicle paint','ffffff',.315,.16,vertex=True),
        'trim':mat('Vehicle trim','ffffff',.62,.05,vertex=True),
        'glass':mat('Vehicle glass','ffffff',.245,.23,vertex=True),
    }
    for lod in ('near','far'):
        result=Mesh(lod=='far')
        (car if name in BODIES else two_wheel)(result,name)
        root=bpy.data.objects.new(f'Vehicle{lod.title()}',None); bpy.context.collection.objects.link(root)
        for layer, material in materials.items():
            surface=getattr(result,layer)
            if surface.faces: surface.object(f'{lod} {layer}',material,root)
    bpy.ops.export_scene.gltf(filepath=str(Path(output)/f'{"orange-shuttle" if name=="orange-shuttle" else "vehicle-"+name}.glb'),
                             export_format='GLB',export_all_vertex_colors=True,export_texcoords=False)


if __name__=='__main__':
    directory,*assets=sys.argv[sys.argv.index('--')+1:]
    for asset in assets:
        export(directory,asset.removeprefix('vehicle-'))
