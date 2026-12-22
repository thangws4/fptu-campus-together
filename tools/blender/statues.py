"""Build and preview the four tour sculptures; Blender front (–Y) becomes glTF +Z."""
import sys
from math import cos, exp, sin
from meshkit import *


def thinker():
    bpy.ops.wm.stl_import(filepath=str(ROOT/'reference/scans/thinker.stl'))
    ob = bpy.context.object; ob.name = 'The Thinker · Scan the World'
    # The head leans toward the scan's minimum Y edge. Keep the artist's rocky seat.
    bounds = [Vector(v) for v in ob.bound_box]
    lower = Vector(tuple(min(v[i] for v in bounds) for i in range(3)))
    upper = Vector(tuple(max(v[i] for v in bounds) for i in range(3)))
    base = lower.lerp(upper,.5); base.z = lower.z
    scale = 1.82/(upper.z-lower.z)
    for v in ob.data.vertices: v.co = (v.co-base)*scale
    decimate(ob, 13400)
    finish(ob, mat('Black rubbed bronze', '655a51', .48, .28, True), True)
    tint(ob, '48453f', '81796a', 14, .63)


def head(at, scale, material, tilt=0):
    x,y,z = at
    def oval(n,p,r):
        u,v,w = p; a,b,c = r
        return ell(n,(x+scale*(u*cos(tilt)+w*sin(tilt)),y+scale*v,z+scale*(w*cos(tilt)-u*sin(tilt))), (scale*a,scale*b,scale*c),material,(0,tilt,0))
    forms = [oval('Cranium',(0,.02,.07),(.67,.58,.81)), oval('Mandible',(0,-.135,-.39),(.44,.46,.39)), oval('Lower lip',(0,-.567,-.42),(.26,.12,.08)), oval('Nose bridge',(0,-.524,-.075),(.125,.16,.26)), oval('Nose tip',(0,-.66,-.208),(.15,.145,.10))]
    for s in (-1,1):
        forms += [oval('Ear',(s*.65,-.045,-.04),(.112,.135,.233)), oval('Brow ridge',(s*.279,-.483,.14),(.29,.16,.112)), oval('Cheek',(s*.285,-.42,-.196),(.264,.17,.19))]
    return forms


def closed_hand(p, r, material):
    x,y,z = p
    return [ell('Palm',p,(r,r*.71,r*1.29),material), *[ell('Bent finger',(x+i*r*.42,y-r*.54,z+r*.26),(r*.28,r*.52,r*.82),material,(.3,0,.08*i),12,7) for i in (-1.5,-.5,.5,1.5)], ell('Thumb',(x+r*.77,y-r*.27,z-r*.34),(r*.37,r*.52,r*.72),material,(.27,.45,-.14),12,7)]


def self_made():
    bronze = mat('Copper-brown cast figure', '6a5043', .43, .60, True)
    stone = mat('Rough tooling marks', '50463b', .66, .25, True)
    forms = [
        sweep('Twisting torso', [(0,0,1.19,.17,.14),(-.1,-.06,1.52,.25,.17),(-.06,-.055,1.78,.214,.157),(.024,-.026,2.04,.292,.161),(.075,-.044,2.22,.324,.18),(.16,-.095,2.36,.157,.135),(.215,-.116,2.47,.097,.098)], bronze),
        sweep('Knee emerging from stone', [(-.04,-.138,1.71,.17),(.014,-.213,1.49,.206),(.074,-.341,1.21,.164),(.074,-.394,1.09,.118),(.03,-.317,.99,.094),(-.051,-.244,.78,.062)], bronze),
        sweep('Raised hammer arm', [(-.165,-.057,2.241,.142),(-.304,-.011,2.38,.13),(-.433,.036,2.59,.111),(-.478,.035,2.78,.085),(-.462,-.005,2.97,.071),(-.442,-.037,3.116,.053)], bronze),
        sweep('Lowered chisel arm', [(.331,-.022,2.244,.146),(.395,-.054,2.13,.128),(.418,-.107,1.973,.091),(.43,-.167,1.821,.092),(.424,-.189,1.614,.052)], bronze),
        ell('Raised deltoid',(-.281,-.052,2.316),(.143,.143,.163),bronze, (0,-.48,0)),
        ell('Large shoulder',(.33,-.048,2.216),(.157,.151,.163),bronze),
        ell('Raised forearm',(-.473,.027,2.859),(.093,.078,.157),bronze,(0,-.11,0)),
        ell('Upper thigh',(.021,-.254,1.422),(.171,.153,.25),bronze, (0,-.16,0)),
    ]
    for s in (-1,1):
        forms.extend([ell('Pectoral',(.086+s*.128,-.147,2.157-s*.047),(.173,.073,.145),bronze,(.06,-.29,0)), ell('Latissimus',(.03+s*.14,.071,2.012),(.143,.092,.239),bronze,(0,s*.31,0))])
        for j in range(3):
            forms.append(ell('Abdominal oblique',(-.051+s*.077+j*.022,-.144,1.734+j*.129-s*.023),(.11,.049,.097),bronze,(.12,.21,0)))
    forms += head((.282,-.111,2.494),.204,bronze,tilt=.46)
    for i in range(30):
        a = i*2.39996; z = .24 + .73*(i%7)/7; rr = (1-z*z)**.5
        forms.append(ell('Waved bronze hair',(.28+.124*cos(a)*rr,-.094+.122*sin(a)*rr,2.507+z*.147),(.046,.040,.041),bronze,(.2,cos(a),a),10,7))
    forms += closed_hand((-.439,-.041,3.135),.057,bronze) + closed_hand((.421,-.208,1.581),.055,bronze)
    body = fuse(forms, 'Chiselling figure', .010, 11050, 3)
    tint(body, '654b40', 'a49279', 10, .72)
    # Flat broken column with individually offset flutes and an irregular top edge.
    section = [(-.56,-.24),(-.49,-.38),(-.34,-.406),(-.285,-.353),(-.24,-.405),(-.095,-.418),(-.045,-.377),(.009,-.425),(.14,-.428),(.20,-.376),(.249,-.413),(.404,-.375),(.49,-.322),(.555,-.187),(.535,.277),(.378,.406),(-.332,.411),(-.512,.275)]
    rings = [(0,1.035),(.15,1),(.34,.963),(.54,.99),(.78,.946),(1.02,.975),(1.21,.925),(1.45,.894),(1.51,.81)]
    verts = [(x*r+ .017*sin(j*.85+k*.59),y*r+.011*cos(k*2.2+j*.65),z + (.11 if j>6 else .028)*sin(k*2+j*.47)*min(1,j)) for j,(z,r) in enumerate(rings) for k,(x,y) in enumerate(section)]
    n = len(section)
    faces = [tuple(range(n-1,-1,-1)), tuple(range((len(rings)-1)*n,len(rings)*n))]
    for j in range(len(rings)-1):
        for i in range(n):
            a,b=j*n+i,j*n+(i+1)%n; c,d=b+n,a+n
            faces.extend([(a,b,d),(b,c,d)] if (i+j)%2 else [(a,b,c),(a,c,d)])
    rock = mesh('Partly hewn base',verts,faces,stone)
    tint(rock, '504840', '857467', 11, .88)
    dark = mat('Chisel and hammer', '554d45', .57, .70)
    rod('Hammer handle',(-.475,-.048,3.072),(-.303,-.046,3.438),.026,.023,dark,10)
    box('Hammer head',(-.299,-.046,3.435),(.29,.113,.126),dark,.019,(0,.32,0))
    rod('Pointed chisel',(.412,-.245,1.474),(.43,-.215,1.719),.014,.022,dark,8)


def monkeys():
    bronze = mat('Dark bronze with muted verdigris', '4b4238', .49, .36, True)
    wood = mat('Dark weathered bench boards', '5b4d3c', .72)
    iron = mat('Patinated bench frame', '484439', .6, .35)
    for s in (-1,1):
        x = s*.964
        sweep('Rounded bench end',[(x,-.263,.019,.024),(x,-.251,.264,.022),(x,-.207,.407,.026),(x,.202,.442,.024),(x,.238,.603,.024),(x,.249,.789,.019)],iron,8,3)
        sweep('Rear leg',[(x,.228,.014,.024),(x,.20,.22,.023),(x,.176,.424,.022)],iron,8,2)
    for i in range(4): box('Bench seat slat',(0,-.198+i*.13,.44),(2.02,.118,.046),wood,.009)
    for i in range(2): box('Bench back slat',(0,.247,.581+i*.148),(2.014,.048,.118),wood,.009,(-.12,0,0))
    poses = [
        # Both trouser legs cross in front of the same knee. The left toe falls below the seat.
        ([(-.057,.024,.035,.059),(-.179,-.10,.095,.052),(-.142,-.175,.065,.044),(-.099,-.239,-.033,.031),(-.081,-.281,-.074,.029)],
         [(.059,.023,.047,.056),(.143,-.091,.071,.051),(.102,-.176,.052,.044),(-.026,-.226,.012,.034),(-.104,-.244,.028,.030)]),
        ([(-.061,.04,.044,.056),(-.14,-.105,.076,.057),(-.078,-.208,.047,.041),(.023,-.23,.045,.031),(.084,-.235,.045,.028)],
         [(.058,.04,.057,.062),(.142,-.122,.068,.058),(.155,-.231,.051,.048),(.155,-.259,-.077,.039),(.145,-.263,-.192,.035)]),
        ([(-.048,.031,.045,.066),(-.151,-.122,.165,.059),(-.152,-.205,.127,.049),(-.117,-.23,.066,.034),(-.102,-.248,.009,.031)],
         [(.051,.033,.049,.064),(.145,-.106,.142,.057),(.162,-.182,.116,.047),(.141,-.227,.062,.035),(.122,-.252,.008,.030)]),
    ]
    hands=[
        ((.096,-.025,.518),(.216,-.096,.337),(.016,-.018,.064)),
        ((.052,-.124,.538),(.197,-.086,.394),(-.026,.021,.084)),
        ((.052,-.136,.455),(.192,-.102,.325),(-.041,.007,.026)),
    ]
    for i,(x,facing,size) in enumerate([(-.680,-.041,.99),(-.155,.046,1.065),(.340,.016,.887)]):
        def p(u,v,w): return (x+size*(u*cos(facing)-v*sin(facing)),size*(u*sin(facing)+v*cos(facing)),.463+w*size)
        def tube(name, knots, sides=12):
            return sweep(name,[(*p(u,v,w),r*size,*([t[0]*size] if t else [])) for u,v,w,r,*t in knots],bronze,sides,3)
        def oval(name, at, rad, roll=0):
            return ell(name,p(*at),tuple(r*size for r in rad),bronze,(.05,roll,facing),14,9)
        # Tailored shirt, with asymmetric tension folds pulled toward the raised arms.
        rings = [(0.045,.118,.069),(.10,.127,.077),(.182,.105,.067),(.26,.096,.063),(.34,.107,.068),(.389,.118,.066),(.417,.088,.051),(.441,.054,.052)]
        verts, faces, sides = [], [], 34
        for j in range(38):
            pos=j*(len(rings)-1)/37; index=min(int(pos),len(rings)-2); t=pos-index
            z,rx,ry=[a+(b-a)*t for a,b in zip(rings[index],rings[index+1])]
            for k in range(sides):
                a=k*TAU/sides; u=cos(a)
                sling=(-1 if i==1 else 1)
                front=max(0,-sin(a))
                ridge=0.
                for h, diag, d, width in [(.11,.029,.010,.016),(.155,-.026,.012,.014),(.208,.049,.011,.019),(.263,.052,.006,.015),(.316,.041,.009,.023),(.367,-.026,.005,.011)]:
                    line=(z-h-diag*sling*u-.013*u*u)/width
                    ridge += d*(exp(-line*line)-.52*exp(-(line+1.27)**2))*max(0,.8-u*.18)
                verts.append(p(rx*u-.014*sin(z*8+i),.072+(ry+ridge*front)*sin(a),z+.004*cos(a*2+i)))
                if j:
                    q=(k+1)%sides
                    faces.append(((j-1)*sides+k,(j-1)*sides+q,j*sides+q,j*sides+k))
        faces += [tuple(range(sides-1,-1,-1)),tuple(range(len(verts)-sides,len(verts)))]
        parts = [mesh('Asymmetric folds in a woven shirt',verts,faces,bronze,True),
            oval('Neck inside collar',(.007,.049,.436),(.054,.053,.082)),
            oval('Ape cranium',(.011,.036,.535),(.079,.070,.105),-.08 if i==0 else .06),
            oval('Protruding chimp muzzle',(.006,-.036,.479),(.055,.077,.052)),
            oval('Chin plane',(.007,-.041,.443),(.049,.057,.031)),
            oval('Flat nose bridge',(.004,-.075,.508),(.033,.042,.027))]
        for s in (-1,1):
            parts += [
                oval('Large outer ear',(s*.073,.023,.513),(.033,.025,.044),s*.21),
                oval('Eye ridge',(s*.033,-.04,.548),(.043,.033,.021),-s*.17),
                oval('Cheek above muzzle',(s*.037,-.033,.51),(.038,.036,.029)),
            ]
        for k in range(12):
            a=k*2.39996
            parts.append(oval('Hair sculpt planes',(.012+.057*cos(a),.043+.045*sin(a),.586+.025*sin(k*.9)),(.028,.023,.026),.3*cos(a)))
        for s,leg in zip((-1,1),poses[i]):
            parts.append(tube('Tailored trousers tapering to boots',leg))
            u,v,w,_=leg[-1]
            boot_h=.107 if i==1 and s==1 else .069
            bottom=w-.048 if i==1 and s==1 else w-.033
            parts.append(tube('Boot shaft with broad ankle',[(u,v,w+boot_h*.39,.038),(u,v-.007,w-.013,.037),(u,v-.015,bottom,.031)],10))
            parts.append(oval('Leather toe and sole',(u+s*.011,v-.040,bottom+.002),(.043,.071,.025),s*.25))
            # Rolled boot edge is shallow, not a set of hoops around the whole figure.
            parts.append(tube('Drapery gathered on heel',[(u-.029,v-.02,w+.035,.008),(u,v-.043,w+.017,.009),(u+.027,v-.022,w+.027,.006)],8))
            (u,v,w),(hu,hv,hw),(du,dv,dw)=hands[i]
            bend=s*hu+(i-1)*.007
            parts.append(tube('Shirt sleeve and hem',[(s*.081,.068,.366,.058),(s*.139,.038,.354,.051),(s*.155,-.002,.346,.044),(s*.163,-.018,.345,.041)]))
            parts.append(tube('Long slim arm',[(s*.140,.015,.356,.041),(bend,hv,hw,.035),(s*(u+.057),v+.008,w-.072,.030),(s*u,v,w,.025)]))
            parts.append(oval('Palm held to face',(s*u,v,w),(.031,.019,.036),-s*.36))
            for j in range(4):
                k=(j-1.5)*.010
                parts.append(tube('Finger sculpt',[(s*(u+k),v-.009,w,.0085),(s*(u+k+du*.6),v+dv*.55-.013,w+dw*.49,.008),(s*(u+k+du),v+dv,w+dw*(1-.10*abs(j-1.5)),.0045)],8))
        ob = fuse(parts, ('Hear no evil','See no evil','Speak no evil')[i],.0036,4180,3)
        layer = ob.data.color_attributes.new(name='Finish', type='BYTE_COLOR', domain='POINT')
        coal, amber, oxide = rgb('373130'), rgb('827264'), rgb('48594b')
        for v in ob.data.vertices:
            n=noise_vector(v.co*11); grain=noise_vector(v.co*77)[2]
            worn=max(.08,min(.78,.34+n[1]*.32+grain*.13+max(0,v.normal.z)*.13))
            patina=max(0,min(.30,n[0]*.32+.11))
            layer.data[v.index].color=tuple((a+(b-a)*worn)*(1-patina)+c*patina for a,b,c in zip(coal,amber,oxide))+(1,)


def frog():
    cream = mat('Ivory painted composite','f1ead5',.42,vertex=True)
    fold = mat('Ivory lapel edges','ded6bf',.55)
    glass = mat('Gloss black eyes','1d1d1a',.16)
    black = mat('Painted black tie and ribbon','262520',.52)
    recess = mat('Incised smile and nostrils','494339',.65)
    paper = mat('Ivory diploma','eee7d7',.53)
    forms = [
        sweep('Flared graduation robe',[(0,.024,.14,.352,.229),(0,.028,.17,.393,.252),
             (0,.029,.25,.404,.259),(0,.029,.44,.391,.236),(0,.026,.62,.341,.213),
             (0,.018,.817,.283,.181),(0,.007,.994,.185,.155)],cream,32,5),
        ell('Flattened muzzle and lower lip',(0,-.081,1.143),(.448,.317,.195),cream,steps=32,rings=18),
        ell('Crown of wide flat head',(0,.018,1.343),(.406,.288,.276),cream,steps=32,rings=18),
        sweep('Loose hanging sleeve',[(-.218,.01,.875,.117),(-.327,-.014,.75,.14),(-.422,-.056,.622,.129),
             (-.475,-.101,.548,.081),(-.457,-.144,.495,.056)],cream,16),
        sweep('Sleeve bent around the diploma',[(.211,.014,.86,.123),(.337,-.025,.739,.139),
             (.435,-.102,.591,.105),(.403,-.206,.522,.090),(.314,-.268,.551,.065)],cream,16),
    ]
    for s in (-1,1):
        forms.extend([
            ell('Raised outer eye ridge',(s*.306,-.154,1.404),(.124,.144,.143),cream),
            ell('Flat webbed foot',(s*.216,-.044,.077),(.163,.231,.078),cream,(0,0,s*.18)),
            *[ell('Subtle toes',(s*(.137+i*.069),-.234+i*.016,.056),(.060,.072,.051),cream) for i in range(3)],
        ])
    body = fuse(forms,'Sculpted composite body',.0075,8400,4)
    tint(body,'f5efdb','d6c9a6',13,.30)
    plain = mat('Ivory mortarboard','eee7d0',.44)
    rod('Mortarboard crown',(0,.022,1.51),(0,.022,1.677),.251,.282,plain,32)
    box('Thin square mortarboard',(0,.014,1.694),(.745,.745,.041),plain,.007,(-.19,-.025,.7854))
    sweep('Ivory tassel',[(.29,.215,1.723,.007),(.383,.177,1.710,.006),
          (.461,.127,1.675,.007),(.467,.12,1.56,.011)],fold,7,3)

    # Fit paint and raised details to the unified form rather than floating over its surface.
    def front(x,z,offset=0):
        hit,p,_,_=body.ray_cast(Vector((x,-.85,z)),Vector((0,1,0)))
        if not hit: raise ValueError(f'Frog landmark is outside the form: {x}, {z}')
        return (x,p.y-offset,z)

    for s in (-1,1):
        ell('Gloss black raised eye',front(s*.316,1.416,.006),(.070,.023,.065),glass,(0,s*.13,s*.61),28,16)
        ell('Recessed speck nostril',front(s*.060,1.227,.001),(.012,.006,.008),recess,steps=12,rings=7)
        sweep('Shallow sculpted lapel',[
            (*front(s*.205,.941,.004),.008),(*front(s*.158,.857,.005),.009),
            (*front(s*.084,.75,.004),.007),(*front(.0,.67,.003),.004),
        ],fold,8)
    smile = [(*front(x,1.127+.022*(x/.358)**2,.002), .0034 if abs(x)>.3 else .0049)
             for x in [-.352,-.279,-.18,-.082,0,.082,.18,.279,.352]]
    sweep('Fine painted smile',smile,recess,7,3)
    ell('Knotted tie',front(0,.944,.006),(.049,.018,.033),black,steps=14,rings=8)
    tie = [front(x,z,.013) for x,z in [(-.027,.922),(-.052,.788),(-.017,.747),(0,.722),(.018,.748),(.052,.788),(.027,.922),(0,.799)]]
    mesh('Tapered tie',tie,[(7,(i+1)%7,i) for i in range(7)],black)
    a,b=Vector((.176,-.304,.699)),Vector((.496,-.324,.442)); v=b-a
    rod('Rolled diploma',a,b,.057,.052,paper,24)
    rod('Diploma ribbon',a+v*.37,a+v*.54,.060,.059,black,20)
    for s in (-1,1):
        knot=a+v*.46+Vector((0,-.054,0))
        sweep('Black ribbon bow',[(knot.x,knot.y,knot.z,.010),
              (knot.x+s*.055,knot.y-.024,knot.z+.044,.012),
              (knot.x+s*.056,knot.y-.017,knot.z+.016,.010),
              (knot.x,knot.y,knot.z,.008)],black,8,3)
    for i in range(3):
        ell('Ivory hand around the diploma',(.319+i*.021,-.325-i*.005,.534+i*.025),
            (.030,.022,.049),plain,(.05,0,-.24),14,9)


SCULPT = {'thinker': thinker, 'monkeys': monkeys, 'self-made-man': self_made, 'graduate-frog': frog}


def preview(*slugs):
    reset()
    previous = set()
    for i, slug in enumerate(slugs):
        SCULPT[slug]()
        current = set(bpy.context.scene.objects)
        for ob in current - previous: ob.location.x += (i-(len(slugs)-1)/2)*2.6
        previous = current
    bpy.ops.object.select_all(action='DESELECT')
    for area in bpy.context.screen.areas if bpy.context.screen else []:
        if area.type == 'VIEW_3D':
            area.spaces.active.shading.color_type = 'MATERIAL'
            area.spaces.active.shading.show_cavity = True


if __name__ == '__main__':
    out,*names = sys.argv[sys.argv.index('--')+1:]
    for name in names or SCULPT:
        preview(name); export(out,name)
