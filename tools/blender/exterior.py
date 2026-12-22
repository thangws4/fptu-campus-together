"""Tour-driven stylized vegetation, Alpha sign, avenue furniture and Meta bridge."""
import sys
from math import atan2, ceil, floor, hypot
from json import loads
from os import environ
from random import Random
from meshkit import *
from surfaces import gravel


def colored(name, rough=.76, objects=None):
    # Batch parts that share a finish into a single vertex-painted primitive.
    target=mat(name,'ffffff',rough,vertex=True)
    objs=list(bpy.context.scene.objects) if objects is None else objects
    for o in objs:
        r,g,b,_=o.data.materials[0].diffuse_color
        layer=o.data.color_attributes.new(name='Finish', type='BYTE_COLOR', domain='POINT')
        for v in o.data.vertices:
            k=.95+.09*noise_vector(o.matrix_world@v.co*24)[0]
            layer.data[v.index].color=(r*k,g*k,b*k,1)
        o.data.materials[0]=target
    return combine(objs,name)


def leaf(name, base, tip, width, material):
    a,b=Vector(base),Vector(tip); d=b-a
    side=Vector((-d.y,d.x,0)).normalized()*width
    ridge=Vector((0,0,.22*width)); near=a+d*.36; far=a+d*.71
    return mesh(name,[a,near+side,far+side*.62,b,far-side*.62,near-side,near+ridge,far+ridge*.65],[(0,1,6),(1,2,7,6),(2,3,7),(3,4,7),(4,5,6,7),(5,0,6),(5,4,3,2,1,0)],material)


# Unit icosahedron: the leaf clump primitive. Twenty faces keep each tuft cheap,
# and per-vertex jitter breaks the faceted ball into an irregular, soft cluster.
_G=(1+5**.5)/2
ICO_V=[Vector(v).normalized() for v in ((-1,_G,0),(1,_G,0),(-1,-_G,0),(1,-_G,0),(0,-1,_G),(0,1,_G),(0,-1,-_G),(0,1,-_G),(_G,0,-1),(_G,0,1),(-_G,0,-1),(-_G,0,1))]
ICO_F=((0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),
    (3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1))


# Distant LODs use an octahedron: eight faces per tuft keep the far crowns at the old budget.
OCT_V=[Vector(v) for v in ((1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1))]
OCT_F=((0,2,4),(2,1,4),(1,3,4),(3,0,4),(2,0,5),(1,2,5),(3,1,5),(0,3,5))


def clump(bucket, center, radii, rng, rough=.24, yaw=0., far=False, pitch=0.):
    verts,faces=bucket; n=len(verts); c=Vector(center)
    cy,sy=cos(yaw),sin(yaw)
    cp,sp=cos(pitch),sin(pitch)
    shape,cells=(OCT_V,OCT_F) if far else (ICO_V,ICO_F)
    for v in shape:
        k=1+rng.uniform(-rough,rough)
        x,y,z=(v.x*cp-v.z*sp)*radii[0]*k,v.y*radii[1]*k,(v.z*cp+v.x*sp)*radii[2]*k
        verts.append(c+Vector((x*cy-y*sy,x*sy+y*cy,z)))
    faces.extend(tuple(n+i for i in f) for f in cells)


def shade(greens, light):
    # greens run dark to light. Inner and lower tufts take the darker leaves.
    return min(len(greens)-1,max(0,int(light*len(greens))))


def leafy(sprays, greens, name):
    for (verts,faces),green in zip(sprays,greens):
        if verts: mesh(name,verts,faces,green,True)


def pine(twig, greens, far):
    # Pinus: tall bare trunk, a short irregular crown of upturned needle tufts
    # from 0.6 of the height, with sky between the whorls (pano13, pano73).
    sweep('Straight fissured trunk',[(0,0,0,.021),(.001,.001,.08,.0150),(.004,-.002,.40,.0118),
        (.006,.001,.66,.0085),(.010,.004,.86,.0050),(.013,.008,.99,.0012)],twig,3 if far else 8,1 if far else 2)
    sprays=[([],[]) for _ in greens]
    rng=Random(71)
    if not far:
        for i in range(4):
            # Self-pruned stubs along the clear bole.
            a=i*2.2+.7; z=.30+i*.075; root=Vector((.003,0,z))
            rod('Dead branch stub',root,root+Vector((cos(a)*.035,sin(a)*.035,.012)),.0028,.0008,twig,3)
    whorls=7
    for w in range(whorls):
        t=w/(whorls-1); z=.60+t*.335
        reach=.150*(1-.68*t**1.2)
        for b in range(3):
            if far and (w%2 or b==2): continue
            if not far and rng.random()<.16: continue
            a=w*1.37+b*TAU/3+rng.uniform(-.45,.45)
            r=reach*rng.uniform(.72,1.08)*(1.25 if far else 1)
            root=Vector((.006+t*.006,.002+t*.005,z))
            tip=root+Vector((cos(a)*r,sin(a)*r,r*rng.uniform(.10,.32)))
            if not far:
                rod('Upturned branch',root,tip,.0040*(1-t)+.0016,.0009,twig,4)
            light=.35+.5*t+rng.uniform(-.15,.15)
            s=(.050 if far else .043)*(1-.35*t)*rng.uniform(.85,1.15)
            clump(sprays[shade(greens,light)],tip+Vector((0,0,s*.25)),(s*1.15,s*.95,s*.62),rng,.28,a,far=far)
            if not far and w<whorls-2:
                mid=root.lerp(tip,.55)
                m=s*.72
                clump(sprays[shade(greens,light-.2)],mid+Vector((0,0,m*.35)),(m,m*.85,m*.6),rng,.28,a+1,far=far)
    top=.036 if far else .030
    clump(sprays[shade(greens,.9)],(.013,.008,.975),(top*.9,top*.8,top*1.25),rng,.2,far=far)
    leafy(sprays,greens,'Open needle tufts')


def broadleaf(twig, greens, far, island=False):
    # The island has low spreading forks and staggered foliage down to the
    # bank (11F, 19L). Roadside trees leave a longer clear trunk (78F, 81B).
    fork=Vector((.010,.004,.16 if island else .39))
    sweep('Slender bole',[(0,0,0,.020),(.003,.001,fork.z*.4,.0135),(*fork,.0100)],twig,3 if far else 7,1 if far else 2)
    rng=Random(23)
    leaders=[]
    for i in range(1 if far else 3):
        a=i*TAU/3+.4
        out=Vector((cos(a),sin(a),0))
        tip=fork+out*(.16 if island else .05+.02*i)
        tip.z=.87-.06*i
        mid=fork.lerp(tip,.5)+out*.012
        leaders.extend([(fork,mid),(mid,tip)])
        sweep('Ascending leader',[(*fork,.0085),(*mid,.0055),(*tip,.0015)],twig,3 if far else 5,1)
    sprays=[([],[]) for _ in greens]
    center=Vector((.012,.006,.577 if island else .683))
    R=.235; V=.423 if island else .298
    count=(18 if far else 43) if island else (10 if far else 34)
    for i in range(count):
        # Golden-spiral directions over the crown shell, pulled in at random depth.
        u=(i+.5)/count; z=1-2*u; ring=(1-z*z)**.5; a=i*2.39996+rng.uniform(-.3,.3)
        if not island and z<-.78: z=-.78+rng.uniform(0,.1)
        depth=rng.uniform(.62,.98) if not far else (.78 if island else .64)
        p=center+Vector((cos(a)*ring*R*depth,sin(a)*ring*R*depth,z*V*depth))
        if island:
            # Rounded upper forks on the tall trees (11F and 19B/L). Spread
            # the leading sprays outwards before the crown tapers at the top.
            # 11F: the overstorey ends in broad, touching domes rather than a
            # spire, so the upper heads keep most of their reach to the top.
            dome=ring**.5 if z>0 else ring
            reach=(.17+.112*dome)*(.68+.32*depth)*(.89+.11*z)
            p.x=center.x+cos(a)*reach
            p.y=center.y+sin(a)*reach
            p.z+=.065*ring
        s=(.105 if far else .079)*rng.uniform(.8,1.2)
        if island and z>.35:
            # Upper heads overlap their neighbours instead of leaving sky between tufts (19L).
            s*=1.16
        light=.30+.45*(z*.5+.5)+.25*depth+rng.uniform(-.15,.1)
        bucket=sprays[shade(greens,light-(.15 if island else .25))]
        radii=(s*1.4,s*1.43,s*.83) if island else (s*1.1,s,s*(1.16 if far else .96))
        clump(bucket,p,radii,rng,.3,a,far=far,pitch=.7 if far else 0)
        # Anchor each spray on a segment of the actual leader. In the distance
        # taper the inner facet into the leader instead of drawing tiny twigs.
        def attachment(segment):
            root,tip=segment
            return root.lerp(tip,max(0,min(1,(p.z-root.z-.075)/(tip.z-root.z))))
        stem=min(map(attachment,leaders),key=lambda q:(q-p).length)
        if far:
            verts=bucket[0]
            inner=min(range(len(verts)-6,len(verts)),key=lambda j:(verts[j]-stem).length)
            verts[inner]=stem
        else:
            rod('Twig',stem,p,.0034,.0008,twig,3)
    leafy(sprays,greens,'Airy leaf clusters')


def avenue_tree(twig, greens, far):
    # The road canopy forks above the parking bays, with foliage on the outer
    # ends of rising branches (16R, 56B/L). Keep the centre open below the fork.
    fork=Vector((.008,-.004,.235))
    sweep('Pale bole',[(0,0,0,.019),(.002,.002,.09,.014),(*fork,.010)],twig,3 if far else 7,1 if far else 2)
    sprays=[([],[]) for _ in greens]
    rng=Random(37)
    rod('Crown stem',fork,(.01,0,.72),.010,.004,twig,3 if far else 6)
    for i in range(10):
        a=i*2.39996+rng.uniform(-.23,.23)
        radial=Vector((cos(a),sin(a),0))
        side=Vector((-sin(a),cos(a),0))
        reach=(.248 if i<6 else .228 if i<9 else .106)*rng.uniform(.84,1.06)
        tip=fork+radial*reach
        tip.z=(.36,.38,.45,.56,.64,.73,.79,.82,.88,.94)[i]+rng.uniform(-.025,.025)
        root=fork.lerp(Vector((.01,0,.72)),i*.097)
        if far:
            p=tip-radial*(reach*.28)
            clump(sprays[shade(greens,.19+i*.073)],p,(.14,.115,.114),rng,.22,a,far=True,pitch=.64)
            rod('Distant bough',root,p,.005,.001,twig,3)
            continue
        elbow=root.lerp(tip,.47)+side*rng.uniform(-.054,.054)-radial*.021
        sweep('Forked limb',[(*root,.0068),(*elbow,.0047),(*tip,.0015)],twig,4,1)
        for j in range(4):
            t=.19+j*.24
            start=elbow.lerp(tip,t)
            p=start+side*((-1)**j*rng.uniform(.046,.10))+radial*rng.uniform(-.04,.05)
            p.z+=rng.uniform(.014,.088)*(1-t)
            rod('Arching twig',start,p,.0026,.0007,twig,3)
            s=rng.uniform(.050,.074)
            light=.22+(p.z-.43)*1.14+rng.uniform(-.14,.14)
            clump(sprays[shade(greens,light)],p,(s*1.22,s,s*.85),rng,.32,a+j)
        clump(sprays[shade(greens,tip.z-.08)],tip,(.069,.068,.061),rng,.25,a)
    leafy(sprays,greens,'Roadside leaf clusters')


def bamboo(twig, greens, far):
    sprays=[([],[]) for _ in greens]
    for stem in range(5):
        rng=Random(41+stem)
        angle=stem*2.39996
        outward=Vector((cos(angle),sin(angle),0))
        height=.86+stem*.035

        def culm(t):
            return outward*(.089+.18*t*t)+Vector((0,0,height*t))

        sweep('Slender arching culm',[(*culm(t),.0068-.0047*t)
            for t in (0,.44,.77,1)],twig,5 if far else 7,1)
        for branch in range(7):
            t=.43+branch*.083+rng.uniform(-.024,.024)
            base=culm(t)
            heading=angle+branch*2.39996
            forward=Vector((cos(heading),sin(heading),0))
            across=Vector((-forward.y,forward.x,0))
            length=rng.uniform(.16,.30)*(1.22-.47*t)
            tip=base+forward*length+Vector((0,0,length*.09))
            if not far:
                rod('Fine leafy branch',base,tip,.0018,.00055,twig,3)
            for blade in range(7):
                reach=.28+blade*.12
                sign=-1 if blade%2 else 1
                size=rng.uniform(.062,.106)*(1.12-.29*t)
                droop=rng.uniform(-.46,.16)
                if far and blade not in (1,2,6):
                    continue
                direction=forward*(.48 if blade<6 else .88)+across*sign*.79+Vector((0,0,droop))
                root=base.lerp(tip,reach)
                end=root+direction*size*(1.36 if far else 1)
                mid=root.lerp(end,.43)
                width=Vector((-direction.y,direction.x,0)).normalized()*size*(.23 if far else .14)
                verts,faces=sprays[(stem+branch+blade)%len(greens)]
                n=len(verts)
                if far:
                    # The merged scenery material culls back faces, so keep a closed blade.
                    verts.extend((root,mid+width+Vector((0,0,size*.09)),end,mid-width))
                    faces.extend(((n,n+2,n+1),(n,n+3,n+2),(n,n+1,n+3),(n+1,n+2,n+3)))
                else:
                    verts.extend((root,mid+width,end,mid-width,mid+Vector((0,0,size*.08))))
                    faces.extend(((n,n+4,n+1),(n+1,n+4,n+2),(n+2,n+4,n+3),(n+3,n+4,n),(n,n+1,n+2,n+3)))
    for (verts,faces),green in zip(sprays,greens):
        mesh('Layered bamboo sprays',verts,faces,green)


def foliage(kind, far):
    palette='canopy' if kind=='island' else kind
    twig=mat('Bark',{'palm':'a28b69','cypress':'82724d','bamboo':'819b4a','pine':'5e4836','avenue':'a39d8c','canopy':'9a8b75'}.get(palette,'8c7858'))
    greens=[mat('Leaves %d'%i,c) for i,c in enumerate({
        'canopy':('4b7445','5f8a49','739b51','89a95c'), 'palm':('4b854d','669740','81a747','548e46'),
        'avenue':('57803f','6b9145','80a24e','98b45e'),
        'pine':('364b39','405d47','4d6644','627648'), 'cypress':('4a6f49','627f3e','778a47','537c43'),
        'bamboo':('3e6538','557b3b','73964d','4c703c'), 'shrub':('4c793c','678f47','7ba756','8caf60'),
    }[palette])]
    if palette == 'canopy':
        broadleaf(twig, greens, far, kind=='island')
    elif kind == 'avenue':
        avenue_tree(twig, greens, far)
    elif kind == 'palm':
        sweep('Tapered palm trunk',[(0,0,0,.025),(.015,0,.29,.017),(.04,.019,.64,.014),(.053,.025,.91,.024)],twig,5 if far else 8,1 if far else 3)
        ico('Green crownshaft',(.054,.026,.915),(.039,.037,.061),greens[1],1 if far else 2)
        for i in range(6 if far else 9):
            a=i*TAU/(6 if far else 9)+.24
            r=(cos(a),sin(a)); s=(-r[1],r[0]); lng=.38 if i%2 else .455
            def point(t, off=0): return (.053+r[0]*lng*t+s[0]*off,.025+r[1]*lng*t+s[1]*off,.934+.31*t-.54*t*t+(i%2)*.023)
            if far:
                for j in range(2): leaf('Palm blade',point(j*.43),point(j*.43+.57),.074-j*.022,greens[(i+j)%4])
            else:
                sweep('Curved central rib',[(*point(t),.007*(1-t)+.002) for t in (0,.25,.48,.70,1)],greens[1],5,2)
                for j in range(6):
                    t=(j+1)/8; length=.12*sin(t*2.9)+.025
                    for sign in (-1,1): leaf('Sweeping pinna',point(t),point(t+.16,sign*length),.018*(1-t)+.005,greens[(i+j+int(sign>0))%4])
    elif kind == 'cypress':
        rod('Short trunk',(0,0,0),(0,0,.37),.025,.013,twig,6)
        sides=7 if far else 12
        rings=[(.13,.062),(.27,.109),(.51,.103),(.75,.075),(1,.004)] if far else [(.11,.045),(.18,.082),(.34,.121),(.50,.104),(.63,.106),(.79,.071),(.91,.035),(1,.002)]
        for j in range(len(rings)-1):
            # Each foliage column is a carved, low-poly silhouette rather than stacked cones.
            if j==0: verts=[]; faces=[]
            z,r=rings[j]
            for i in range(sides):
                a=i*TAU/sides; q=r*(1+.17*sin(i*3.7+j*.53)); verts.append((cos(a)*q+z*.018,sin(a)*q,z+.022*sin(i*4+j)))
                if j: faces.append(((j-1)*sides+i,(j-1)*sides+(i+1)%sides,j*sides+(i+1)%sides,j*sides+i))
        z,r=rings[-1]; j=len(rings)-1
        for i in range(sides):
            a=i*TAU/sides; verts.append((cos(a)*r+z*.018,sin(a)*r,z))
            faces.append(((j-1)*sides+i,(j-1)*sides+(i+1)%sides,j*sides+(i+1)%sides,j*sides+i))
        faces.extend([tuple(range(sides-1,-1,-1)),tuple(range(j*sides,(j+1)*sides))])
        mesh('Narrow fluted green crown',verts,faces,greens[1],True)
        if not far:
            for i in range(7):
                a=i*2.4; z=.33+i*.065
                ico('Cypress sprays',(cos(a)*(.091-i*.004),sin(a)*(.091-i*.004),z),(.046,.046,.16),greens[i%4],1,(.03,.16,a))
    elif kind == 'pine':
        pine(twig, greens, far)
    elif kind == 'bamboo':
        bamboo(twig, greens, far)
    else:
        for j in range(2 if far else 7):
            a=j*2.39996; r=.12 if far else .28*(j%3)*.5
            ico('Rounded shrub',(cos(a)*r,sin(a)*r,.39+.14*(j%3)),(.30,.29,.40-.034*j),greens[j%4],1 if far else 2,(.17,.26,a))
    ob=colored(kind)
    # Container scale is the nominal plant height; ground and tip exact in both LODs.
    lo=min(v.co.z for v in ob.data.vertices); hi=max(v.co.z for v in ob.data.vertices)
    for v in ob.data.vertices: v.co.z=(v.co.z-lo)/(hi-lo)


def sign():
    orange=mat('FPT orange enamel','ef780d',.48)
    curve=bpy.data.curves.new('Extruded painted campus type','FONT')
    curve.body='FPT UNIVERSITY'; curve.align_x='CENTER'; curve.extrude=.067; curve.bevel_depth=.008; curve.bevel_resolution=0; curve.offset=.027; curve.space_character=1.18; curve.resolution_u=3
    ob=bpy.data.objects.new('FPT UNIVERSITY',curve); bpy.context.collection.objects.link(ob)
    ob.rotation_euler=(pi/2,0,0); curve.materials.append(orange)
    ob.select_set(True); bpy.context.view_layer.objects.active=ob; bpy.ops.object.convert(target='MESH')
    ob=bpy.context.object; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    x0=min(v.co.x for v in ob.data.vertices); x1=max(v.co.x for v in ob.data.vertices)
    z0=min(v.co.z for v in ob.data.vertices); z1=max(v.co.z for v in ob.data.vertices)
    for v in ob.data.vertices:
        v.co.x=(v.co.x-(x0+x1)/2)*37.05/(x1-x0); v.co.z=(v.co.z-z0)*1.72/(z1-z0); v.co.y*=2.35


def bench():
    granite=mat('Buff cast masonry','b3aa96',.86)
    wood=mat('Satin brown timber','996747')
    iron=mat('Dark embedded fixtures','4f514a')
    for s in (-1,1):
        x=s*.681
        box('Beveled solid foot',(x,.001,.219),(.292,.487,.436),granite,.041)
        rod('Inset back brace',(x,.21,.334),(x,.307,.867),.022,.019,iron,8)
    box('Stone seat',(0,0,.485),(1.9,.516,.134),granite,.029)
    for z in (.675,.809): box('Rounded timber slat',(0,.276+.146*(z-.675),z),(1.87,.062,.102),wood,.016,(-.19,0,0))
    colored('Avenue stone seat')


def lamp(twin):
    metal=mat('Muted blue charcoal steel','555f5b',.49)
    cap=mat('Cast pewter mounting collar','85857d',.58)
    lens=mat('Frosted LED diffuser','dfd8ac',.57)
    rod('Flanged foot',(0,0,0),(0,0,.081),.153,.149,cap,10)
    rod('Base sleeve',(0,0,.081),(0,0,.54),.108,.083,metal,10)
    rod('Tapered pole',(0,0,.493),(0,0,5.42),.073,.045,metal,10)
    for s in ((-1,1) if twin else (1,)):
        sweep('Bent gooseneck',[(0,0,5.32,.049),(.13*s,0,5.64,.042),(.44*s,0,5.865,.035),(.78*s,0,5.909,.029),(1.04*s,0,5.899,.029)],metal,8,3)
        ell('Teardrop luminaire',(1.07*s,-.004,5.9),(.37,.139,.074),metal,(0,-s*.08,0),14,8)
        ell('Lower light diffuser',(1.12*s,-.005,5.858),(.267,.094,.035),lens,steps=10,rings=6)
    colored('Avenue twin lamp' if twin else 'Avenue lamp')


def plaza_gate_post():
    stone=mat('Dark granite pier','777970')
    cap=mat('Pale stone coping','d9d9cf')
    box('Footing',(0,0,.075),(.76,.74,.15),stone,.02)
    box('Stone shaft',(0,0,.82),(.68,.65,1.48),stone,.015)
    for x in (-.306,.306):
        box('Vertical stone joint',(x,-.331,.8),(.022,.014,1.37),cap)
    box('Coping',(0,0,1.61),(.76,.74,.16),cap,.035)
    colored('Granite gate pier')


def plaza_folded_gate():
    rail=mat('Brushed gate frames','9faba8')
    dark=mat('Steel hinges and casters','515954')
    end=mat('Folded gate leading cabinet','73766d')
    for x,s in ((-.3,-1),(.03,1),(.38,-1)):
        for y in (-.23,.23):
            rod('Scissor tube',(x-.18,y,.21 if s>0 else .97),(x+.18,y,.97 if s>0 else .21),.022,.022,rail,6)
            box('Vertical frame',(x,y,.585),(.034,.034,.84),rail)
            rod('Rubber caster',(x,y-.038,.085),(x,y+.038,.085),.07,.07,dark,8)
    box('End cabinet',(.46,0,.57),(.18,.59,.98),end,.023)
    box('Upper track',(0,0,1.03),(1.04,.041,.035),rail)
    colored('Retracted steel gate')


def plaza_security_booth():
    skin=mat('Off-white booth casing','d5d2c6')
    base=mat('Gray plinth and fascia','838a79')
    glass=mat('Smoky slate glass','667d7b',.37)
    black=mat('Glazing gasket','4e534b')
    box('Concrete step',(0,0,.075),(2.85,2.45,.15),base,.027)
    box('Cabin panels',(0,0,1.23),(2.59,2.18,2.24),skin,.025)
    box('Shallow roof',(0,0,2.45),(2.88,2.48,.20),base,.025)
    for y in (-1.097,1.097):
        for x in (-.62,.62):
            box('Glazing frame',(x,y,1.64),(1.16,.04,.86),black)
            box('Dark glazing',(x,y*1.021,1.64),(1.087,.014,.775),glass)
        box('Sill',(0,y,1.19),(2.45,.064,.045),skin)
    for x in (-1.304,1.304):
        box('Side glazing frame',(x,0,1.65),(.045,1.88,.84),black)
        for y in (-.464,.464):
            box('Side glass',(x*1.019,y,1.65),(.019,.857,.757),glass)
    box('Door handle',(.255,-1.128,1.08),(.037,.035,.155),base)
    colored('Front gate guard booth')


def plaza_gate_shelter():
    steel=mat('Pale painted steel','b2b9ab')
    roof=mat('Faded translucent green corrugations','4f9474')
    shade=mat('Dark teal corrugations','46856b')
    for x in (-5.56,5.56):
        for y in (-1.62,1.62):
            box('Tubular stand',(x,y,1.4),(.12,.12,2.8),steel)
            box('Footplate',(x,y,.025),(.235,.235,.05),steel)
        box('Roof cross rail',(x,0,2.69),(.102,3.66,.10),steel)
    for y in (-1.62,0,1.62):
        box('Long roof member',(0,y,2.75),(11.7,.08,.10),steel)
    for i in range(36):
        x=(i-17.5)*.325
        box('Green roof rib',(x,0,2.85),(.325,3.75,.07),roof if i%4 else shade,rotation=(.025,0,0))
    colored('Lightweight west gate shelter')


def plaza_marker():
    stone=mat('Pale planter edging','a19c7e')
    grass=mat('Turf in the island','718947')
    dark=mat('Dark polished stone','575a4f')
    ivory=mat('Sandstone plaque','dccc95')
    box('Square stone curb',(0,0,.085),(4.15,4.45,.17),stone,.27)
    box('Inset turf',(0,0,.177),(3.91,4.2,.035),grass,.22)
    box('Upright stone display',(0,0,.733),(2.55,.56,1.07),dark,.055)
    box('Pale plaque face',(0,-.291,.756),(2.36,.044,.77),ivory,.018)
    for x,color in ((-.65,'16658d'),(-.32,'de6d18'),(.01,'52863d')):
        box('Color panel',(x,-.322,.96),(.26,.017,.17),mat('Plaque accent',color))
    colored('Low stone marker in square lawn')


def plaza_flagpole():
    metal=mat('Brushed stainless steel','bfc4bf')
    stone=mat('Dark cast footing','989989')
    rod('Anchored flange',(0,0,0),(0,0,.16),.21,.18,stone,10)
    rod('Tapering mast',(0,0,.14),(0,0,6.98),.066,.027,metal,10)
    rod('Finial',(0,0,6.965),(0,0,7.04),.047,.037,metal,10)
    colored('Bare entrance flag mast',.56)


def plaza_waste_bin():
    metal=mat('Powder-coated metal','434e45')
    gray=mat('Sorting label','d5cbb6')
    for x,color in ((-.275,'734638'),(.275,'69814e')):
        box('Bin body',(x,0,.335),(.47,.41,.67),mat('Waste bin',color),.026)
        box('Lid',(x,0,.711),(.52,.46,.12),metal,.025)
        box('Opening',(x,-.227,.713),(.28,.009,.041),mat('Recess','172221'),.003)
        box('Face label',(x,-.21,.461),(.126,.014,.089),gray,.004)
    colored('Pair of square waste and recycling bins')


def penrose_planter():
    concrete=mat('Warm ivory cement','c4c4b0')
    soil=mat('Planter soil','695d49')
    box('Low square planter',(0,0,.205),(1.22,.72,.41),concrete,.018)
    box('Soil',(0,0,.421),(1.07,.59,.045),soil)
    blues=mat('FPT blue','18779d')
    orange=mat('FPT orange','e79730')
    green=mat('FPT green','5c9848')
    polys=[(blues,[(-.61,0),(.11,.396),(-.61,.396)]),
           (orange,[(-.61,0),(-.18,0),(.61,.394),(.10,.394)]),
           (green,[(-.17,0),(.61,0),(.61,.396)])]
    for side in (-1,1):
        for material,p in polys:
            mesh('Painted diagonal',[(side*x,-side*.362,z+.016) for x,z in p],[tuple(range(len(p)))],material)
    leaves=[mat('Clipped leaf tone',c) for c in ('526835','617847','759052','658546')]
    for i in range(8):
        a=i*2.39996; r=(i%4)/5
        ico('Low rounded shrub',(r*cos(a),r*.52*sin(a),.59+.04*(i%3)),(.295,.242,.209),leaves[i%4],1)
    colored('Penrose painted shrub planter')


def meta():
    spec=loads(environ['CAMPUS_META'])
    x0,z0=spec['at']
    def point(section, key, h=0):
        x,z=section[key]
        return Vector((x-x0,z0-z,section['y']+h))
    def deck_quad(a,b):
        return [point(a,'outside'),point(a,'inside'),point(b,'inside'),point(b,'outside')]
    def add_face(buffer, positions):
        verts,faces=buffer
        start=len(verts); verts.extend(positions); faces.append(tuple(range(start,len(verts))))
    def clip(poly, axis, edge, sign):
        result=[]
        for a,b in zip(poly[-1:]+poly[:-1],poly):
            da=sign*(a[axis]-edge); db=sign*(b[axis]-edge)
            if (da>=0)!=(db>=0):
                result.append(a.lerp(b,da/(da-db)))
            if db>=0:
                result.append(b)
        return result

    sideboard=mat('Composite edge beam','785c45')
    under=mat('Shadowed joists','574c3d')
    post=mat('Square oiled hardwood bollards','a8784f')
    pier=mat('Dark in-water piles','554f40')
    timber=mat('Straight-grained weathered composite','ffffff',.83,vertex=True)
    seam=mat('Dark deck joints','66594c',.88)
    steel=mat('Weathered galvanized chain','a39583',.63,.54)
    sections=spec['stations']
    base=([],[]); planks=([],[]); colors=[]
    # The broad middle is cut out of straight, parallel boards rather than bent planks.
    # Grain follows the longitudinal axis; clip the runs at the curved fascia.
    heading=atan2(.14,1)
    ca,sa=cos(heading),sin(heading)
    for j,(a,b) in enumerate(zip(sections,sections[1:])):
        quad=deck_quad(a,b)
        add_face(base,[p-Vector((0,0,.013)) for p in quad])
        poly=[Vector((p.x*ca+p.y*sa,-p.x*sa+p.y*ca,p.z)) for p in quad]
        period=.157; board_length=2.56
        for k in range(floor(min(p.y for p in poly)/period),ceil(max(p.y for p in poly)/period)):
            strip=clip(clip(poly,1,k*period+.0017,1),1,(k+1)*period-.0017,-1)
            if not strip: continue
            shift=((k*37)%13)/13*board_length
            for l in range(floor((min(p.x for p in strip)-shift)/board_length),ceil((max(p.x for p in strip)-shift)/board_length)):
                cut=clip(clip(strip,0,l*board_length+shift+.002,1),0,(l+1)*board_length+shift-.002,-1)
                if len(cut)<3: continue
                tint_value=.87+((k*43+l*71)%23)*.01
                color=rgb('af8f72')
                add_face(planks,[Vector((p.x*ca-p.y*sa,p.x*sa+p.y*ca,p.z)) for p in cut])
                colors.extend([tuple(c*tint_value for c in color)+(1,)]*len(cut))
        for key in ('inside','outside'):
            u=point(a,key,-.12); v=point(b,key,-.12)
            delta=v-u
            box('Continuous curved edge beam',(u+v)/2,(delta.length+.012,.116,.24),sideboard,0,
                (0,-atan2(delta.z,hypot(delta.x,delta.y)),atan2(delta.y,delta.x)))
        if 2<=j<len(sections)-3 and j%2==0:
            inside=point(a,'inside',-.21); outside=point(a,'outside',-.21)
            rod('Cross joist',inside,outside,.086,.086,under,4)
            for t in (.17,.83):
                p=inside.lerp(outside,t)
                rod('Submerged square pile',(*p[:2],spec['waterY']-.26),p,.14,.122,pier,4)

    mesh('Deck joint backing',*base,seam)
    deck=mesh('Straight staggered composite planks',*planks,timber)
    finish_colors=deck.data.color_attributes.new(name='Finish',type='BYTE_COLOR',domain='POINT')
    for entry,color in zip(finish_colors.data,colors):
        entry.color=color
    colored('Cầu Meta hardwood fascia and supports',.79,[obj for obj in bpy.context.scene.objects if obj != deck and obj.data.materials[0] != seam])

    chain=([],[])
    posts=spec['posts']
    for key in ('inside','outside'):
        other='outside' if key=='inside' else 'inside'
        ends=[]
        for section in posts:
            edge=point(section,key); across=point(section,other)-edge; across.normalize()
            p=edge+across*.105
            tangent=atan2(across.y,across.x)
            box('Square hardwood bollard',p+Vector((0,0,.383)),(.113,.113,.766),post,0,(0,0,tangent))
            ends.append(p+Vector((0,0,.652)))
        for a,b in zip(ends,ends[1:]):
            delta=b-a; along=Vector((delta.x,delta.y,0)).normalized()
            across=Vector((-along.y,along.x,0)); up=Vector((0,0,1))
            links=ceil(delta.length/.115); pitch=delta.length/links
            for i in range(links):
                t=(i+.5)/links
                center=a.lerp(b,t)-up*(.19*sin(pi*t))
                long=Vector((delta.x,delta.y,delta.z-.19*pi*cos(pi*t))).normalized()
                normal=long.cross(across).normalized()
                short=normal if i%2==0 else across
                binormal=long.cross(short)
                start=len(chain[0])
                for ring in range(6):
                    angle=TAU*ring/6
                    axis=long*cos(angle)*pitch*.69+short*sin(angle)*.023
                    radial=(long*cos(angle)+short*sin(angle)).normalized()
                    for tube in range(3):
                        turn=TAU*tube/3
                        chain[0].append(center+axis+.007*(cos(turn)*radial+sin(turn)*binormal))
                for ring in range(6):
                    for tube in range(3):
                        v=start+ring*3; w=start+(ring+1)%6*3; u=(tube+1)%3
                        chain[1].append((v+tube,w+tube,w+u,v+u))
    mesh('Alternating interlocked steel links',*chain,steel,True)
    colored('Square oiled hardwood bollards',.73,[obj for obj in bpy.context.scene.objects if obj.data.materials[0]==post])


KINDS=('canopy','island','avenue','palm','pine','cypress','bamboo','shrub')
EXTERIOR={'alpha-letters':sign,'stone-bench':bench,'street-lamp':lambda:lamp(False),'street-lamp-twin':lambda:lamp(True),'meta-bridge':meta,'frog-gravel':gravel,
          'plaza-gate-post':plaza_gate_post,'plaza-folded-gate':plaza_folded_gate,'plaza-security-booth':plaza_security_booth,
          'plaza-gate-shelter':plaza_gate_shelter,'plaza-marker':plaza_marker,'plaza-flagpole':plaza_flagpole,
          'plaza-waste-bin':plaza_waste_bin,'penrose-planter':penrose_planter}
EXTERIOR.update({f'tree-{kind}-{lod}':lambda kind=kind,lod=lod: foliage(kind,lod=='far') for kind in KINDS for lod in ('near','far')})

if __name__=='__main__':
    out,*names=sys.argv[sys.argv.index('--')+1:]
    for name in names or EXTERIOR:
        reset(); EXTERIOR[name](); export(out,name,keep_altitude=name=='meta-bridge')
