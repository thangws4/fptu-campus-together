"""Original Malfoid head artwork, expression targets and fitted hair variants."""
from math import asin, atan2, cos, exp, sin, pi, radians, sqrt
from mathutils import Vector
from mathutils.bvhtree import BVHTree

from avatar_mesh import (Mesh, TAU, ATLAS_WHITE, rgb, FACE_INK, HAIR_SHELL, TEX_SKIN, TEX_HAIR, TEX_IRIS, pigment,
                         ramp, sample, weighted, face_point)
from avatar_source import atlas_uv

SHORT_CUTS=('short','korean','spiky','undercut','shortCurls','buzz','wolf','middle')
KINDS=(*SHORT_CUTS,'long','pony','bun','curls','fringe','bob','puffs')
# Inner radii about the actual skull centre. A low back edge leaves room
# for the fringe in front. Fit the finished hairstyle, including its locks.
HAT_CLEARANCE=((1.160,.246),(1.245,.212),(1.296,.187),(1.355,.181),
               (1.410,.164),(1.455,.143),(1.492,.108),(1.522,.061),(1.535,.010))


def tuck_hair(source,mesh,start=0):
    cx,cy,_=source.form.center
    def tuck(v):
        x,y,z=v
        dx,dy=x-cx,y-cy
        r=sqrt(dx*dx+dy*dy)
        if z<1.16 or r<.0001:
            return v
        z-=max(0,z-1.48)*.66
        limit=sample(HAT_CLEARANCE,z+.020*dy/r)[0]
        k=min(1,limit/r)
        return cx+dx*k,cy+dy*k,z
    mesh.points[start:]=[tuck(v) for v in mesh.points[start:]]
    return mesh


LENGTH={'long':1,'pony':.22,'bun':.23,'curls':.36,'puffs':.27}


def paint_hair_patch(m,start):
    # Keep the imported hand-painted texture on added crown panels and locks.
    for i in range(start,len(m.points)):
        x,y,z=m.points[i]
        m.texcoords[i]=atlas_uv('Hair',(.51+x*.38,.65+(z-1.40)*.38+y*.10))


# Roots and tips in bind space. The asymmetrical rays give the side part
# its long sweep and leave a shorter set of locks on the opposite side.
SIDE_PART=(
    ((.055,-.091,1.565),(-.168,-.156,1.278),.044),
    ((.064,-.108,1.569),(-.128,-.199,1.308),.046),
    ((.078,-.125,1.558),(-.057,-.218,1.348),.044),
    ((.085,-.137,1.534),(.014,-.216,1.378),.034),
    ((.101,-.106,1.550),(.154,-.176,1.348),.035),
    ((.110,-.085,1.548),(.184,-.106,1.270),.039),
)
KOREAN=tuple(((x*.78,-.115,1.545+.018*cos(i)),(x+.019,-.218,tip),.038) for i,(x,tip) in enumerate(
    ((-.147,1.300),(-.094,1.333),(-.038,1.300),(.019,1.326),(.076,1.298),(.132,1.327))))
MIDDLE=tuple(((.012+s*(.020+.023*i),-.107,1.555-.004*i),
              (.012+s*(.085+.050*i),-.221+.024*i,1.362-.033*i),.033+.003*i)
             for s in (-1,1) for i in range(3))


def hair_lock(m,path,width,normal,fit,shade=1,lift=.016,tip_lift=.004,feather=1,spike=False):
    path=[Vector(p) for p in path]
    normal=Vector(normal).normalized()
    samples=((0,.38),(.20,.83),(.46,1),(.70,.85),(.89,.58),(1,feather*.018))
    start=len(m.points)
    keel=[]
    for i,(t,taper) in enumerate(samples):
        q=t*(len(path)-1); j=min(int(q),len(path)-2)
        center=path[j].lerp(path[j+1],q-j)
        cross=(path[j+1]-path[j]).cross(normal).normalized()
        for side in (-1,-.42,.05,.43,1):
            p=center+side*cross*(width*taper)
            shoulder=max(0,1-side*side)
            crest=sin(pi*t)**.62
            height=.002-.013*(1-ramp(t,.03,.25))+crest*lift*shoulder+tip_lift*ramp(t,.57,1)
            p=fit(p,height)
            stroke=exp(-((side+.2+.21*t)/.28)**2)*crest
            level=(.53+.18*crest+.34*stroke-.11*side)*shade
            ink=pigment((max(.30,level),)*3,TEX_HAIR,1)
            m.point(p,ink,'Head',uv=atlas_uv('Hair',(.52+.075*t+.024*side,.713-.116*t)))
        back=(tip_lift*ramp(t,.57,1)-.018*(1-.8*ramp(t,.74,1))) if spike else -.012
        keel.append(fit(center,back))
        if i:
            a=start+(i-1)*5; b=a+5
            m.faces.extend((a+k,a+k+1,b+k+1,b+k) for k in range(4))
    root=len(m.points)
    for i,p in enumerate(keel):
        t=samples[i][0]
        ink=.55+.17*sin(pi*t)
        m.point(p,pigment((ink,)*3,TEX_HAIR,1),'Head',uv=atlas_uv('Hair',(.548,.70-.09*t)))
        if i:
            a=start+(i-1)*5; b=a+5
            u=root+i-1; v=u+1
            m.faces.extend(((a,b,v,u),(a+4,u,v,b+4)))
    tip=start+(len(samples)-1)*5
    m.faces.extend(((root,start+4,start+3,start+2,start+1,start),
                    (root+len(keel)-1,tip,tip+1,tip+2,tip+3,tip+4)))
    return m


PROFILE_CUTS=(*SHORT_CUTS,'bob','fringe')


def fitted_cap(source,kind,m,tucked,far=False):
    """A single scalp-offset shell, including the temple and nape cut."""
    shaved=kind in ('buzz','undercut')
    curls=kind=='shortCurls'
    center=source.form.center
    scalp=source.head_surface
    count,rings=(24,6) if far else (56,12)
    base_thickness=.010 if kind=='buzz' else .019 if tucked else .022
    def ray(a,e):
        q=Vector((cos(a)*cos(e)/1.08,sin(a)*cos(e)/.99,sin(e)/.80))
        hit,*_=scalp.ray_cast(center+q*.55,-q.normalized(),.58)
        if hit is None:
            raise ValueError('The fitted scalp must enclose the cap ray origin')
        return q,(hit-center).length/q.length
    def crest(a,e):
        f=e+.28*sin(a)
        if curls:
            return .5+.5*cos(a*16+sin(e*17))*cos(e*24+.45*sin(a*16))
        return .5+.5*cos(a*(24 if shaved else 12)+f*5)
    def point(a,e):
        q,d=ray(a,e)
        # Blend neighboring scalp facets without building a plane between
        # crown and nape. The short locks are shallow relief on the shell.
        da,de=radians(4),radians(3.5)
        if abs(e)<pi*.5-de:
            d=(d*4+ray(a+da,e)[1]+ray(a-da,e)[1]+ray(a,e+de)[1]+ray(a,e-de)[1])*.125
        relief=(.0016 if shaved else .0063 if curls else .0042)*crest(a,e)*cos(e)**2
        p=center+q*(d+base_thickness+relief)
        # A flat cut across the nape follows the neck-facing bevel rather
        # than turning inward with the scalp under the occiput.
        p.y+=.030*ramp(sin(a),.33,.79)*(1-ramp(p.z,1.064,1.132))
        return p
    def hem(a):
        v=sin(a)
        front=ramp(-v,.30,.82)
        temple=.027*exp(-((v-.045)/.24)**2)
        neck=ramp(v,.245,.435)
        lower=1.139+.283*front+temple-.083*neck+.003*neck*cos(a*12)
        if kind in ('buzz','undercut'):
            lower+=.049*(1-front)*(1-.88*neck)+.036*front
            if kind=='buzz':
                lower+=.035*(1-front)*(1-neck)-.034*front+.010*cos(4*a)*front
        elif kind=='spiky':
            lower+=.062*front+.022*sin(5*a)*front
        elif curls:
            lower-=.101*front
        elif kind=='middle':
            lower+=.080*exp(-((cos(a)-.025)/.215)**2)*front
        elif kind=='short':
            lower+=.068*exp(-((cos(a)-.55)/.35)**2)*front
        return lower
    lows=[]; start=len(m.points)
    for i in range(count):
        a=i*2*pi/count
        z=hem(a)
        lo,hi=-1.50,1.50
        for _ in range(13):
            mid=(lo+hi)*.5
            if point(a,mid).z<z:
                lo=mid
            else:
                hi=mid
        lows.append((lo+hi)*.5)
    for j in range(rings):
        t=j/rings
        for i,low in enumerate(lows):
            a=i*2*pi/count
            e=low+(pi*.5-low)*t
            p=point(a,e)
            z=ramp(p.z,1.055,1.523)
            light=.51+.27*z+(.19 if curls else .12)*crest(a,e)+.033*cos(a-.8)
            if shaved:
                light-=.16*(1-z)
            elif kind in ('bob','fringe'):
                light+=.09*exp(-((z-.66)/.14)**2)
            # Reuse the smooth area of the painted atlas: its diagonal
            # UV-island edge belongs to the donor cut, not this scalp shell.
            uv=atlas_uv('Hair',(.552+p.x*.14,.590+z*.106))
            m.point(p,pigment((light,)*3,TEX_HAIR,HAIR_SHELL),'Head',uv=uv)
    for j in range(rings-1):
        a=start+j*count; b=a+count
        for i in range(count):
            k=(i+1)%count
            m.faces.append((a+i,a+k,b+k,b+i))
    pole=m.point(point(0,pi/2),pigment((.81,)*3,TEX_HAIR,HAIR_SHELL),'Head',uv=atlas_uv('Hair',(.554,.696)))
    ring=start+(rings-1)*count
    m.faces.extend((ring+i,ring+(i+1)%count,pole) for i in range(count))

    # Return the exposed shell edge to the skin at the forehead and nape.
    if kind!='spiky':
        inset=len(m.points)
        for i in range(count):
            v=Vector(m.points[start+i]).lerp(center,.15 if sin(i*TAU/count)<.25 else .25)
            v.z=m.points[start+i][2]+.009
            m.point(v,pigment((.50,)*3,TEX_HAIR,1),'Head',uv=m.texcoords[start+i])
        for i in range(count):
            k=(i+1)%count
            m.faces.append((start+i,inset+i,inset+k,start+k))

    def fit(p,lift):
        x,y,z=p-center
        direction=Vector((x*1.08,y*.99,z*.80)).normalized()
        a=atan2(direction.y,direction.x)
        e=asin(direction.z)
        q=Vector((direction.x/1.08,direction.y/.99,direction.z/.80))
        return point(a,e)+q*lift
    return fit


def cropped_hair(source,kind,m,tucked,far=False):
    fit=fitted_cap(source,kind,m,tucked,far)
    if far or kind=='buzz':
        return m

    def lock(path,width,normal,shade=1,lift=.020,tip=.007,blunt=False,temple=False):
        def project(p,amount):
            q=fit(p,min(amount,.007) if tucked and p[2]>1.397 else amount)
            if temple and p.z<1.345 and q.y<-.094:
                side=1 if p.x>.012 else -1
                q.x=.012+side*max(abs(q.x-.012),.169-.023*ramp(p.z,1.270,1.345))
                q.y=max(q.y,-.162-.042*ramp(p.z,1.268,1.343))
            return q
        hair_lock(m,path,width,normal,project,shade,lift,tip,32 if blunt else 1,spike=kind=='spiky')
    def swept_roots():
        for i in range(8):
            y=-.195+i*.036
            lock(((.137,y+.038,1.418),(.062,y+.008,1.539),(-.127,y-.024,1.443-.018*cos(i))),
                 .033,(0,-.21,1),.90+.10*cos(i),.032 if kind=='undercut' else .025,
                 .004)

    if kind in ('short','korean','middle','wolf','bob','fringe'):
        bangs=SIDE_PART if kind in ('short','bob') else KOREAN if kind in ('korean','fringe') else MIDDLE
        for i,(root,tip,width) in enumerate(bangs):
            x,y,z=root; a,b,c=tip
            if kind in ('korean','fringe'):
                c=1.302+(.014*cos(i*1.5) if kind=='korean' else .006*cos(i*1.5))
                width*=1.24
            if kind=='middle':
                a=.012+(a-.012)*1.19
                c-=.023+.019*(i%3)
                width*=1.23
            if kind=='wolf':
                c-=.050+.026*(i%3)
            if kind=='bob':
                c-=.029*abs(a)/.19
            root=(x,y+.018,z-.026)
            mid=(x*.24+a*.76,min(y,b)-.025,z*.53+c*.47-.021)
            lock((root,mid,(a,b,c)),width,(0,-1,.19),.98+.14*cos(i*1.7),.027,.015 if kind=='short' else .008)
        if kind=='short':
            swept_roots()
        elif kind in ('middle','korean','fringe','bob'):
            offsets=(.025,.065,.108,.148)
            for s in (-1,1):
                for i,u in enumerate(offsets):
                    lock(((.012+s*u*.51,.073,1.438+s*.01),(.012+s*u,-.019,1.531-.30*u),
                          (.012+s*u*1.19,-.194,1.343-.11*u)),.022,(s*.32,-.16,.94),
                         .90+.10*cos(i*2.4),.023 if kind=='middle' else .014)
        if kind in ('wolf','bob','fringe'):
            for s in (-1,1):
                # Each side uses overlapping jaw-length panels, with a
                # staggered nape on the wolf cut and a blunt hem on the bob.
                back=9 if kind=='wolf' else 7 if kind=='bob' else 4
                for i in range(back):
                    a=1.42-i*1.96/(back-1)
                    x=.012+s*cos(a)*.186; y=-.049+sin(a)*.190
                    z=1.043-.047*cos(i*2.7) if kind=='wolf' else 1.084-.017*ramp(i,back//2,back-1) if kind=='bob' else 1.135-.042*ramp(i,0,back-1)
                    normal=(s*cos(a),sin(a),.10)
                    end=(x+s*.031,y+.014,z)
                    lock(((x*.54,y*.64,1.427),(x+s*.025,y,1.240),end),
                         .041 if kind=='wolf' else .048,normal,.90+.12*cos(i*2),.022,
                         .038 if kind=='wolf' else .033 if kind=='bob' else .020,blunt=kind=='bob',temple=True)
    elif kind=='spiky':
        for row,n in ((0,7),(1,5),(2,4)):
            for i in range(n):
                x=(i-(n-1)*.5)*(.052 if row else .054)
                y=-.168+row*.068
                z=1.545+.036*cos(i*1.7+row*.43)-.23*abs(x)
                lock(((x,y-.059,z-.139),(x+.023,y+.016,z-.050),
                      (x+.047,y+.060,z+.020)),.040,(.25,-.27,1),.96+.14*cos(i*1.4),.037,.046)
    elif kind=='undercut':
        swept_roots()
        for i in range(4):
            lock(((.094+i*.012,-.124,1.512),(-.042-i*.013,-.238,1.469),
                  (-.119-.017*i,-.224,1.353-.016*i)),.039,(0,-1,.2),.95+i*.04,.032,.005)
    else:
        # Small overlapping lobes lie tangent to the cap, instead of rising
        # as one lump. An off-centre ridge and graded quads suggest each curl.
        center=source.form.center
        for row,(e,n) in enumerate(((-.24,14),(.15,15),(.52,12),(.88,9),(1.22,6))):
            for i in range(n):
                a=(i+.48*(row%2))*2*pi/n
                if row==0 and sin(a)<-.20: continue
                e2=e+.062*cos(i*3.1+row)+.21*ramp(-sin(a),.35,.76)*(1-ramp(e,.15,.74))
                normal=Vector((cos(a)*cos(e2),sin(a)*cos(e2),sin(e2)))
                pos=fit(center+normal*.2,.001)
                u=Vector((-sin(a),cos(a),0))
                v=normal.cross(u)
                r=.046+(.005*cos(i*2.+row))
                start=len(m.points)
                segments=6
                for ring,(radius,height) in enumerate(((.91,-.009),(1.00,.006),(.72,.027))):
                    for j in range(segments):
                        t=j*2*pi/segments
                        p=pos+(u*cos(t)+v*sin(t))*radius*r+normal*height
                        ink=.45+ring*.14+.15*cos(t+.53)+.09*cos(i*2.1+row)
                        m.point(p,pigment((ink,)*3,TEX_HAIR,1),'Head',
                                uv=atlas_uv('Hair',(.55+.035*cos(t),.645+.07*sin(t))))
                        if ring:
                            k=(j+1)%segments; f=start+(ring-1)*segments; g=f+segments
                            m.faces.append((f+j,f+k,g+k,g+j))
                cap=m.point(pos+normal*.034+u*r*.32,pigment((.99,)*3,TEX_HAIR,1),'Head',uv=atlas_uv('Hair',(.57,.69)))
                last=start+2*segments
                m.faces.extend((last+j,last+(j+1)%segments,cap) for j in range(segments))

    if kind=='bob':
        # Place pins on the finished locks. Each end bites into the hair.
        surface=BVHTree.FromPolygons(m.points,m.faces)
        for i,color in enumerate((0xc9ac78,0xebc29c)):
            path=[]
            for j in range(5):
                a=-2.46-.065*j
                d=Vector((cos(a),sin(a),0))
                origin=Vector((.012,-.049,1.355-i*.022+j*.0035))
                hit=surface.ray_cast(origin+d*.42,-d,.42)[0]
                path.append(hit+d*(.003 if 0<j<4 else -.002))
            m.tube(path,.0042,pigment(color),'Head',steps=5,seg=5)
    return m


def gathered_hair(m,kind,tucked):
    """Keep knots on the surface, with a narrower base than their outer roll."""
    def roll(center,size,twist=0):
        def point(j,a):
            t=(j-3)*pi/6
            r=cos(t)*(1+.045*cos(6*a+twist+t))
            x,y,z=center
            w,d,h=size
            return x+w*r*cos(a),y+d*r*sin(a),z+h*sin(t)
        def paint(j,a,v):
            value=.67+.045*j+.085*cos(6*a+twist+(j-3)*pi/6)-.075*cos(a)
            return pigment(tuple(value*c for c in rgb(0xd8b476)),TEX_HAIR,1)
        m.rings(7,16,point,paint,'Head',caps=False)
    if kind=='bun':
        if tucked:
            roll((.012,.168,1.207),(.082,.076,.081))
        else:
            roll((.012,.097,1.606),(.103,.096,.113))
    elif kind=='curls':
        # Overlapping banks of curls outside the hand-painted base. Leave
        # the centre of the forehead open and keep the curls below a hat.
        for row,(height,radius,count) in enumerate(((1.119,.209,11),(1.233,.235,13),
                                                     (1.361,.233,13),(1.482,.188,12),(1.565,.102,8))):
            if tucked and row>=2: break
            for i in range(count):
                a=TAU*(i+.47*(row%2))/count
                if sin(a)<(-.84 if row>=3 else -.52): continue
                r=radius+(.026 if sin(a)>.3 else 0)-(.032 if tucked else 0)
                x=.012+r*cos(a)
                y=-.049+r*sin(a)
                z=height+.019*cos(5*a+row)
                if tucked: z-=.022
                w=.068+.008*sin(i*4+row)
                def paint(j,b,v):
                    shade=.62+.068*j+.09*sin(b+.5)+.05*cos(i)
                    return pigment(tuple(shade*c for c in rgb(0xd8b476)),TEX_HAIR,1)
                m.ell((x,y,z),(w,w,.085),paint,'Head',n=5,seg=8)
    elif kind=='puffs':
        for side in (-1,1):
            if tucked:
                roll((.012+side*.177,.077,1.190),(.073,.068,.078),side)
            else:
                roll((.012+side*.217,.068,1.518),(.084,.078,.093),side)


def make_hair(source,kind,mesh=None,tucked=False):
    m=Mesh() if mesh is None else mesh
    begin=len(m.points)
    if kind in PROFILE_CUTS:
        cropped_hair(source,kind,m,tucked,far=mesh is not None)
        return tuck_hair(source,m,begin) if tucked else m
    def project(p):
        x,y,z=source.head_point(p)
        # Keep the original long cut untouched. Shorter variants keep its UVs
        # and silhouette panels, folding excess length back around the nape.
        cutoff=1.146 if y>-.067 else 1.181
        if z<cutoff:
            shortened=1-LENGTH[kind]
            tail=ramp(cutoff-z,.02,.28)
            x*=1-.29*shortened*tail
            y*=1-.27*shortened*tail
            z=cutoff-(cutoff-z)*LENGTH[kind]
        return source.clear_scalp((x,y,z),.011 if tucked else .019,kind=='long') if z>1.125 else (x,y,z)
    def weights(v):
        return weighted('Head','HairSwing',.72*(1-ramp(v[2],.86,1.26))) if kind=='long' else 'Head'
    source.parts['Hair'].append(m,'Hair',project,pigment(0xffffff,TEX_HAIR,1),weights)
    if kind=='long' or not tucked:
        # Layer a tapered internal side panel behind the visible strand;
        # it closes the donor's temple gaps over the new ears.
        for side in (-1,1):
            x,y,z=source.ear_anchor(side)
            start=len(m.points)
            edge=((-.023,-.056,.108),(.050,-.046,.033),(.048,-.037,-.024),(.014,-.031,-.095),
                  (.048,.031,-.032),(.054,.044,.045),(-.022,.041,.107))
            for dx,dy,dz in edge:
                m.point((x+side*dx,y+dy,z+dz),pigment((.95,.95,.95),TEX_HAIR,1),'Head')
            m.point((x+side*.062,y+.004,z+.019),pigment((.9,.9,.9),TEX_HAIR,1),'Head')
            for i in range(len(edge)):
                face=(start+i,start+(i+1)%len(edge),start+len(edge))
                m.faces.append(face if side>0 else tuple(reversed(face)))
            paint_hair_patch(m,start)

    if tucked: tuck_hair(source,m,begin)

    if kind=='pony':
        # Start inside the occiput. Only the free length follows HairSwing.
        y,z=(.122,1.247) if tucked else (.156,1.445)
        def strand(j,a,v):
            shade=.70+.19*sin(a*3+j*.17)+.12*sin(pi*j/10)
            return pigment(tuple(c*shade for c in rgb(0xd8b476)),TEX_HAIR,1)
        m.tube([(.012,y,z),(.046,y+.100,z+.014),(.091,y+.159,z-.082),
                (.124,y+.148,z-.235),(.172,y+.117,z-.325)],
               lambda t:.036+.034*sin(pi*t)-.031*ramp(t,.58,1),strand,
               lambda j,a,p:weighted('Head','HairSwing',ramp(j,2,8)),steps=11,seg=6)
    elif kind in ('bun','puffs','curls'):
        gathered_hair(m,kind,tucked)
    return m


EXPRESSIONS=('Blink','Smile','Surprise','Sad','Heart')


def make_face(source,mesh=None):
    m=Mesh() if mesh is None else mesh
    first=len(m.points)
    def center(loop): return tuple(sum(axis)/len(loop) for axis in zip(*loop))
    centers=tuple(center(loop) for loop in source.eye_rims)
    mouth=center([source.head_point(p) for p in source.parts['Plane.005'].points])
    def info(v,role):
        cx,_,cz=mouth if role=='mouth' else min(centers,key=lambda p:abs(p[0]-v[0]))
        return role,cx,cz
    for name,role in (('Plane.002','brow'),('Plane.003','crease'),('Plane.004','lash'),('Circle','iris'),
                      ('Circle.001','pupil'),('Circle.002','glint'),('Circle.003','nose'),('Plane.005','mouth'),
                      ('Plane.006','freckle'),('Plane.007','freckle')):
        region=TEX_IRIS if role=='iris' else FACE_INK
        shade=.25 if role=='glint' else 1
        decal=source.parts[name]
        if role in ('brow','mouth','lash'):
            decal=decal.refined(range(len(decal.faces)))
        decal.append(m,'Face_and_Eyes',source.head_point,pigment(0xffffff,region,shade),'Head',label=lambda v:info(v,role))
    for rim,(cx,cy,cz) in zip(source.eye_rims,centers):
        # These skins fill the sculpted eye cavities when closed instead of
        # removing the source texture or stretching the white of the eyes.
        expanded=[(cx+(x-cx)*1.085,y-.016,cz+(z-cz)*1.10) for x,y,z in rim]
        if sum(x*z1-x1*z for (x,_,z),(x1,_,z1) in zip(expanded,expanded[1:]+expanded[:1]))<0:
            expanded.reverse()
        middle=(cx,min(p[1] for p in expanded)+.008,cz)
        start=len(m.points)
        for x,y,z in [middle,*expanded]:
            rest=(x,y+.18,cz+.030+(z-cz)*.15)
            m.point(rest,pigment(0xffffff,TEX_SKIN,1),'Head',('lid',x,y,z),atlas_uv('Head',(.67,.17)))
        for i in range(len(expanded)):
            m.faces.append((start,start+1+i,start+1+(i+1)%len(expanded)))
        # Heart emote places a small drawn heart directly over the iris.
        start=len(m.points)
        depth=cy-.017
        heart=[(0,-.028),(.030,.002),(.029,.020),(.014,.026),(0,.015),(-.014,.026),(-.029,.020),(-.030,.002)]
        for x,z in [(0,0),*heart]:
            m.point((cx+x*.05,depth+.10,cz+z*.05),pigment(0xd95e76,FACE_INK,1),'Head',
                    ('heart',cx+x,depth,cz+z))
        for i in range(len(heart)):
            m.faces.append((start,start+1+i,start+1+(i+1)%len(heart)))

    def morph(p,label,key):
        x,y,z=p; role,cx,*data=label
        if role=='heart': return tuple(label[1:]) if key=='Heart' else p
        if role=='lid': return tuple(label[1:]) if key in ('Blink','Smile') else p
        cz=data[0]
        if role=='brow':
            if key=='Surprise': z+=.025
            if key=='Sad': z+=.011-(x-cx)*(.40 if cx>0 else -.40)
        elif role=='mouth':
            width=abs(x-cx)
            if key=='Surprise': x=cx+(x-cx)*.74; z=cz+(z-cz)*1.62
            elif key=='Sad': z-=.018*(width/.035)**1.5
            elif key in ('Smile','Heart'): z+=.005+width*.32; x=cx+(x-cx)*1.19
        elif role in ('iris','pupil','glint','crease') and key in ('Blink','Smile'):
            y+=.142; z=cz+(z-cz)*.10
        elif role=='lash':
            if key in ('Blink','Smile'):
                z=cz+(z-cz)*.10+(.010 if key=='Smile' else -.008)*cos((x-cx)*18)
                y-=.006
            elif key=='Surprise': z=cz+(z-cz)*1.14
        return x,y,z
    def conform(p,role):
        x,y,z=source.form.face(p)
        if role in ('mouth','nose','brow'):
            return face_point(x,z,.0045 if role=='brow' else .003 if role=='mouth' else .002)
        return x,y,z
    for i in range(first,len(m.points)):
        rest=m.points[i]
        m.labels[i]=(rest,m.labels[i])
        m.points[i]=conform(rest,m.labels[i][1][0])
    def target(key,data):
        return conform(morph(*data,key),data[1][0])
    return m,{name:(lambda _,data,key=name:target(key,data))
              for name in EXPRESSIONS}
