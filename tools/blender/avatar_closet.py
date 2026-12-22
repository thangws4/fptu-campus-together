"""Interchangeable headwear, eyewear and extras, authored in the avatar's bind pose."""
from math import cos, sin, pi, exp

from mathutils import Vector
from mathutils.bvhtree import BVHTree

from avatar_mesh import Mesh, TAU, HAT, FRAMES, ACCENT, pigment as p, tint, weighted, face_point, mix, rgb, oval
from avatar_wardrobe import band, bear, torso_weight

HATS=('beanie','bucket','beret','cap','ears','bow')
GLASSES=('round','sun','heart')
ACCESS=('bearBag','backpack','mask','heart','headphones','scarf','badge','student')


def fabric(value):
    # Relative light, multiplied by the saved dye in the avatar shader.
    return p(tuple(c*value for c in rgb(0x819daa)),HAT)


def rim(m,profile,segments=32,shape=None,pattern=None):
    """Trace the cloth cross-section from the inner hem to the crown."""
    def point(j,a):
        z,r,_,*offset=profile[j]
        x=r*cos(a); y=r*sin(a)
        if shape:
            x,y,z=shape(x,y,z,a,j)
        return x+(offset[0] if offset else 0),y,z
    def paint(j,a,v):
        return fabric(profile[j][2]*(.94-.10*cos(a+.32))*(pattern(j,a) if pattern else 1))
    m.rings(len(profile),segments,point,paint,'Head',caps=False)


def visor(m):
    # Curved bill, with a rounded binding and a dark underside. The inside
    # edge tucks into the cap. The corners turn down towards the temples.
    start=len(m.points)
    section=((0,0,.50),(.91,0,.45),(1,.003,.69),(1,.010,.92),(.95,.013,1.28),(.86,.013,.66),(0,.013,.60))
    for i in range(21):
        u=(i-10)/10
        for t,h,light in section:
            x=.174*u*(.93+.07*t)
            y=-.177+.090*u*u-t*(.142-.104*u*u)
            z=1.388-.018*u*u-.051*t+h
            m.point((x,y,z),fabric(light),'Head')
        if i:
            b=start+i*len(section); a=b-len(section)
            for j in range(len(section)-1):
                m.faces.append((a+j,b+j,b+j+1,a+j+1))
    m.faces.extend((tuple(range(start,start+len(section))),tuple(reversed(range(b,b+len(section))))))


def hat(kind,source,hair=None):
    if kind in ('ears','bow'):
        if hair is None:
            from avatar_head import make_hair
            hair=make_hair(source,'long')
        return hair_clip(kind,source,hair)
    m=Mesh()
    if kind=='beanie':
        def knit(x,y,z,a,j):
            r=1+.009*cos(a*20)
            return x*r,y*r,z-.029*sin(a)
        rim(m,[(1.345,.150,.51),(1.345,.200,.55),(1.355,.209,.85),(1.403,.204,1.10),
               (1.413,.197,1.22),(1.413,.182,.58)],40,knit,lambda j,a:1+.15*cos(20*a))
        rim(m,[(1.380,.192,.60),(1.421,.190,.78),(1.472,.168,1.06),
               (1.516,.134,1.12),(1.550,.082,1.17),(1.565,.036,1.03),(1.568,0,.96)],
            shape=lambda x,y,z,a,j:(x,y+.024*(j/6)**2,z-.029*sin(a)*(1-j/6)),
            pattern=lambda j,a:1+.07*cos(a*8))
        m.ell((0,.027,1.588),(.041,.041,.048),lambda j,a,v:fabric(.68+j*.13),'Head')
        m.ell((.103,-.176,1.398),(.020,.011,.021),p(0xf9d8a6),'Head')
    elif kind=='bucket':
        def brim(x,y,z,a,j):
            wave=.009*cos(3*a+.7)+.005*sin(a*5)
            return x,y,z-.036*sin(a)+wave*(j in range(2,7))
        rim(m,[(1.346,.151,.44),(1.346,.195,.54),(1.307,.256,.51),(1.301,.265,.69),
               (1.304,.270,.83),(1.316,.270,1.12),(1.323,.258,.97),(1.365,.194,1.16)],36,brim)
        rim(m,[(1.343,.199,.72),(1.370,.198,.61),(1.394,.194,.63),(1.398,.193,1.02),
               (1.519,.169,1.08),(1.543,.156,1.19),(1.549,.136,1.08),(1.550,0,1.07)],
            shape=lambda x,y,z,a,j:(x,y,z-.036*sin(a)*max(0,1-j*.21)))
        m.ell((-.091,-.172,1.415),(.019,.010,.018),p(0xffe4a9),'Head')
    elif kind=='beret':
        rim(m,[(1.349,.146,.35),(1.349,.197,.48),(1.360,.202,.65),(1.400,.195,.74)],
            shape=lambda x,y,z,a,j:(x,y,z-.026*sin(a)+.010*cos(a)))
        def drape(x,y,z,a,j):
            fold=.012*cos(3*a-.5)+.005*sin(6*a)
            tilt=min(1,j/2)
            return x,y,z+(.055+.205*tilt)*x-(.13-.07*tilt)*y+fold*sin(pi*j/7)
        rim(m,[(1.379,.172,.53),(1.397,.211,.61,-.013),(1.423,.229,.79,-.028),
               (1.468,.226,.99,-.032),(1.513,.197,1.08,-.032),(1.550,.145,1.11,-.029),
               (1.571,.077,1.14,-.022),(1.576,0,1.04,-.022)],shape=drape)
        m.tube([(-.022,0,1.570),(-.034,.003,1.607)],.010,fabric(.64),'Head',seg=5)
    elif kind=='cap':
        rim(m,[(1.343,.144,.44),(1.343,.197,.51),(1.352,.200,.77),(1.364,.199,.91),
               (1.410,.192,.94),(1.460,.170,1.04),(1.502,.138,1.10),(1.533,.095,1.16),
               (1.550,.049,1.14),(1.555,0,1.0)],36,
            lambda x,y,z,a,j:(x,y,z-.035*sin(a)*min(1,(9-j)/6)),
            lambda j,a:.78 if j>=3 and cos(6*a)>.99 else 1)
        visor(m)
        m.ell((0,-.172,1.466),(.032,.014,.032),p(0xffe8ba),'Head')
        m.ell((0,0,1.555),(.016,.016,.011),fabric(.67),'Head',n=4,seg=8)
    cx,cy,_=source.form.center
    m.points=[(x+cx,y+cy,z) for x,y,z in m.points]
    return m


def hair_clip(kind,source,hair):
    """Sample the actual outer locks in bind space, including the styling layers."""
    m=Mesh()
    center=source.form.center
    surface=BVHTree.FromPolygons(hair.points,hair.faces)
    def contact(ray):
        d=Vector(ray).normalized()
        origin=center+d*.65
        hit=surface.ray_cast(origin,-d,.65)[0]
        scalp=source.head_surface.ray_cast(origin,-d,.65)[0]
        if hit is None or (scalp is not None and (scalp-center).length>(hit-center).length):
            hit=scalp
        return hit
    if kind=='ears':
        def arc(a):
            return contact((cos(a),-.12,1.40*sin(a)))
        steps=24
        path=[arc(pi*i/steps) for i in range(steps+1)]
        # Bridge the valleys between curls with a smooth flexible band.
        path=[path[0],*[(a+2*b+c)/4 for a,b,c in zip(path,path[1:],path[2:])],path[-1]]
        m.tube(path,.012,fabric(.7),'Head',steps=33,seg=5)
        for s in (-1,1):
            x,y,z=path[8 if s==1 else 16]
            m.ell((x+s*.024,y,z+.070),(.043,.026,.110),
                  lambda j,a,v:fabric(.75+.09*j),'Head',n=6,seg=9,angle=s*.29)
            m.ell((x+s*.029,y-.021,z+.081),(.025,.010,.071),p(0xffbec7),'Head',n=5,seg=8,angle=s*.29)
    else:
        # A single local tangent frame keeps the knot and folded loops intact.
        # Recede towards the temple if the part exposes the forehead.
        for i in range(7):
            a=.79-.065*i
            anchor=contact((cos(a),-sin(a),.93))
            if surface.find_nearest(anchor)[-1]<.001:
                break
        normal=Vector((.59,-.76,.30)).normalized()
        right=Vector((.76,.59,0)).normalized()
        up=normal.cross(right)
        for s in (-1,1):
            def loop(j,a):
                t=(0,.47,.89,1)[j]
                width=(.014,.034,.044,.032)[j]
                return s*(.008+.069*t),-sin(a)*.019,cos(a)*width*s+.006*t
            m.rings(4,8,loop,lambda j,a,v:fabric((.50,.85,1.13,.96)[j]),'Head')
            m.ell((s*.025,.006,-.039),(.018,.009,.047),fabric(.76),'Head',n=4,seg=6,angle=-s*.37)
        m.ell((0,-.014,0),(.024,.023,.028),fabric(1.23),'Head',n=5,seg=8)
        m.points=[tuple(anchor+right*x+up*(z-.21*x)+normal*(.014-y)) for x,y,z in m.points]
    return m


def heart(x,z,w,h):
    return lambda a: (x+w*sin(a)**3, z+h*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))/17)


def glasses(kind,source):
    m=Mesh(); color=tint(FRAMES)
    bridge=face_point(.012,1.221,.016)[1]
    def lens(x,z,offset):
        # Use the convex face envelope rather than tracing the eye cavities.
        y=min(bridge+.061*(x/.18)**2,source.form.front_depth(x,z)-.010)
        return x,y-offset,z
    for s in (-1,1):
        x=s*.098; z=1.214
        outline=heart(x,z,.073,.071) if kind=='heart' else oval(x,z,.074,.061 if kind=='round' else .048,s*.006,0)
        if kind=='sun':
            m.decal(outline,(x,z),p(0x3c415c),0,rings=2,segments=22,project=lens)
            m.decal(oval(x-.018,z+.015,.028,.006,.011),(x-.018,z+.015),p(0x75839a),.002,rings=1,segments=10,project=lens)
        m.tube([lens(*outline(i*TAU/16),.002) for i in range(17)],.0052,color,'Head',steps=26,seg=6)
        ex,ey,ez=source.ear_anchor(s)
        m.tube([lens(s*.170,1.219,.002),source.temple(s,-.108,1.225,.024),
                (ex+s*.022,ey,ez+.044),(ex+s*.015,ey+.030,ez+.020)],
               .0043,color,'Head',steps=10,seg=5)
    m.tube([lens(x,z,.002) for x,z in ((-.025,1.213),(0,1.221),(.025,1.213))],.0048,color,'Head',steps=8,seg=6)
    return m


def backpack(m):
    straps=tint(ACCENT,-.16)
    for s in (-1,1):
        m.tube([(s*.093,.122,.958),(s*.100,.031,1.033),(s*.111,-.088,.992),(s*.113,-.116,.867),(s*.111,-.100,.751)],.011,straps,
               torso_weight,steps=17,seg=7)
        m.ell((s*.113,-.127,.855),(.013,.004,.009),p(0xe0b576),'Spine',n=7,seg=10)
    m.ell((0,.133,.829),(.122,.072,.150),tint(ACCENT),'BagSwing',n=15,seg=22)
    m.ell((0,.190,.795),(.085,.039,.072),tint(ACCENT,.22),'BagSwing',n=12,seg=18)
    m.tube([(-.059,.218,.803),(0,.232,.813),(.060,.218,.803)],.0037,p(0xe2c694),'BagSwing',steps=13,seg=6)


def badge(m):
    m.tube([(-.049,-.063,1.055),(-.061,-.114,.981),(.006,-.143,.858),(.059,-.111,.984),(.047,-.063,1.053)],.0044,tint(ACCENT,.19),'Spine',steps=20,seg=7)
    for x,y,z,w,h,c in [(0,-.144,.828,.035,.024,0xeaf4e9),(0,-.145,.844,.035,.008,0xf3803d),(-.015,-.146,.825,.009,.009,0x739894)]:
        m.flat((x,y,z,w,h),p(c),'Spine',-.04)
    for i in range(3): m.flat((.015,-.146,.828-.005*i,.014,.0011),p(0x78968a),'Spine')


def cloth_mask(m,source,project=face_point):
    # Keep both the fabric and the elastics rigidly on Head. Every facial
    # morph moves only the decals, all of which sit below the fabric.
    def folds(u,v):
        q=v-.044*u*u
        return sum(exp(-((q-level)/.040)**2)-.47*exp(-((q-level-.046)/.038)**2)
                   for level in (.27,.48,.69))*(1-u**4)

    def fabric(u,v,fold,offset=0):
        x=u*(.099+.025*sin(pi*v)+.017*v)
        low=1.067+.052*u*u+.004*u**6
        high=1.180+.027*exp(-(u/.31)**2)+.012*u*u
        z=low+(high-low)*v
        distance=.007+.012*(1-u*u)*sin(pi*v)+.006*fold+offset
        return project(x,z,distance)

    columns, rows=24,29
    start=len(m.points)
    bright,hem=rgb(0xf8f5ed),rgb(0xb5c7cd)
    for j in range(rows):
        v=j/(rows-1)
        for i in range(columns):
            u=2*i/(columns-1)-1; fold=folds(u,v)
            shade=.12+.43*max(0,-fold)+.10*u*u
            m.point(fabric(u,v,fold),p(mix(bright,hem,shade),ACCENT,.14),'Head')
    for j in range(rows-1):
        for i in range(columns-1):
            a=start+j*columns+i
            m.faces.append((a,a+1,a+1+columns,a+columns))

    piping=p(0xdce5e5,ACCENT,.16)
    for v in (0,1):
        m.tube([fabric(u/8,v,0,.001) for u in range(-8,9)],.0023,piping,'Head',steps=29,seg=6)
    for s in (-1,1):
        m.tube([fabric(s,v/8,0,.001) for v in range(9)],.0027,piping,'Head',steps=19,seg=6)
        ex,ey,ez=source.ear_anchor(s)
        m.tube([fabric(s,.84,0),project(s*.144,1.176,.012),source.temple(s,-.104,1.193,.014),
                (ex+s*.024,ey-.018,ez+.023),(ex+s*.025,ey+.022,ez+.025),(ex+s*.019,ey+.037,ez+.002),
                (ex+s*.017,ey+.018,ez-.025),source.temple(s,-.092,1.153,.012),fabric(s,.16,0)],
               .0027,p(0xf2f4ee,ACCENT,.10),'Head',steps=32,seg=6)


def accessory(kind,source,project=face_point):
    m=Mesh(); color=tint(ACCENT)
    if kind in ('backpack','student'): backpack(m)
    if kind in ('badge','student'): badge(m)
    if kind=='bearBag':
        path=[(-.103,.025,1.034),(-.086,-.102,1.013),(-.032,-.137,.903),(.044,-.150,.804),(.117,-.135,.703),(.141,-.085,.668)]
        m.tube(path,.011,tint(ACCENT,-.29),torso_weight,steps=29,seg=8)
        m.tube([(-.103,.025,1.034),(-.078,.105,.994),(.035,.134,.862),(.141,.071,.679),path[-1]],.010,tint(ACCENT,-.29),torso_weight,steps=24,seg=7)
        bear(m,.122,-.131,.706,.063,color,weighted('Hips','Spine',.32))
    elif kind=='mask':
        cloth_mask(m,source,project)
    elif kind=='heart':
        m.decal(heart(.152,1.165,.024,.022),(.152,1.165),tint(ACCENT,.19),.007,rings=2,segments=26)
        m.decal(oval(.147,1.173,.004,.003),(.147,1.173),p(0xffe4dc),.009,rings=1,segments=12)
    elif kind=='headphones':
        left,ey,ez=source.ear_anchor(-1)
        right,_,_=source.ear_anchor(1)
        left-=.057; right+=.057
        middle=(left+right)*.5
        m.tube([(middle+(right-left)*.5*cos(pi*i/10),ey,
                 ez+(.399+source.crown_offset)*sin(pi*i/10)) for i in range(11)],
               .013,tint(ACCENT,-.21),'Head',steps=32,seg=8)
        for s,x in ((-1,left),(1,right)):
            m.ell((x,ey,ez),(.034,.060,.063),tint(ACCENT,-.21),'Head',n=12,seg=20)
            m.ell((x+s*.024,ey-.002,ez),(.026,.048,.050),color,'Head',n=11,seg=18)
    elif kind=='scarf':
        for z in (.994,1.016,1.038): band(m,0,.003,z,.106,.097,tint(ACCENT,.15 if z==1.016 else -.10),'Spine')
        m.ell((.051,-.108,1.007),(.045,.025,.032),color,'Spine',n=10,seg=17,angle=.38)
        for i in range(2):
            x=.055+i*.043
            m.loft([(.814+i*.058,.024,.008,-.140,x),(.862+i*.045,.028,.012,-.128,x),(.999,.025,.009,-.106,.059)],
                   lambda j,a,v:tint(ACCENT,.25 if cos(v[2]*110)>.6 else 0),'Spine',n=17,seg=13)
    return m
