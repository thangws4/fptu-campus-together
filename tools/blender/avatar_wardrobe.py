"""Modular skinned clothing shells, seam work and campus accessories."""
from math import cos, sin

from avatar_mesh import Mesh, TAU, SKIN, TOP, BOTTOM, SHOE, pigment as p, tint, ramp, mix, rgb, weighted

TOPS=('casual','fpt','sport','hoodie','formal','bear','bomber','cardigan','turtleneck','stripes','polo','shirtTie','fptJacket')
BOTTOMS=('jeans','ripped','shorts','pleated','joggers','overalls','slacks','chinos')
DRESSES=('babydoll','pinafore','pajamas','aodai')
SHOES=('sneakers','slippers','boots','flats','sandals','loafers','trainers','campusSneakers')
ORANGE=0xf58025
IVORY=0xfff0db
NAVY=0x253b5c


def arm_weight(s,z):
    return weighted('Forearm'+s,'UpperArm'+s,ramp(z,.797,.861))


def leg_weight(s,z):
    return weighted('Shin'+s,'Thigh'+s,ramp(z,.290,.366))


def torso_weight(j,a,v):
    return weighted('Hips','Spine',ramp(v[2],.612,.901))


def skin(source):
    return source.limbs(source.neck(source.head(Mesh())))


def neck_trim(m,color,z=1.034,w=.081,d=.080):
    m.tube([(w*cos(a*TAU/8),d*sin(a*TAU/8),z-.025*max(0,-sin(a*TAU/8))) for a in range(9)],.010,color,'Spine',steps=32,seg=7)


def logo(m,x,y,z,size=.63):
    for i,c in enumerate((0x348aca,0xfc9637,0x349a6a)):
        m.flat((x+(i-1)*.032*size,y,z,.0169*size,.022*size),p(c),'Spine',-.21)
    def stroke(tile,pts):
        path=[(x+(tile*.032+u-v*.21)*size,y-.0018,z+v*size) for u,v in pts]
        m.tube(path,.00195*size,p(0xffffff),'Spine',seg=5,steps=8)
    stroke(-1,[(-.009,-.015),(-.009,.013),(.009,.013)]); stroke(-1,[(-.009,.001),(.005,.001)])
    stroke(0,[(-.009,-.015),(-.009,.013),(.006,.013),(.008,.004),(.003,.001),(-.009,.001)])
    stroke(1,[(-.009,.013),(.010,.013)]); stroke(1,[(0,.013),(0,-.015)])


def band(m,x,y,z,w,d,color,weight,steps=20):
    m.tube([(x+w*cos(i*TAU/12),y+d*sin(i*TAU/12),z) for i in range(13)],.006,color,weight,steps=steps,seg=6)


def bear(m,x,y,z,size,base,weight):
    cream=p(0xe9bc92); ink=p(0x53313a)
    for s in (-1,1):
        m.ell((x+s*size*.72,y,z+size*.67),(size*.38,size*.18,size*.38),base,weight,n=8,seg=13)
        m.ell((x+s*size*.72,y-size*.14,z+size*.67),(size*.23,size*.09,size*.23),cream,weight,n=7,seg=10)
    m.ell((x,y,z),(size,size*.37,size*.79),base,weight,n=12,seg=18)
    m.ell((x,y-size*.33,z-size*.21),(size*.45,size*.085,size*.27),cream,weight,n=9,seg=14)
    for s in (-1,1):
        m.ell((x+s*size*.39,y-size*.35,z+size*.10),(size*.087,size*.049,size*.107),ink,weight,n=6,seg=9)
    m.ell((x,y-size*.42,z-size*.15),(size*.115,size*.047,size*.078),ink,weight,n=6,seg=9)


def top(kind, source, mesh=None):
    m=Mesh() if mesh is None else mesh
    campus_polo=kind=='fpt'; polo=campus_polo or kind=='polo'; sport=kind=='sport'; hoodie=kind=='hoodie'; formal=kind in ('formal','shirtTie')
    dress=kind in ('babydoll','pinafore'); aodai=kind=='aodai'; pj=kind=='pajamas'; stripes=kind=='stripes'
    campus_jacket=kind=='fptJacket'
    bear_top=kind=='bear'; bomber=kind=='bomber' or campus_jacket; cardigan=kind=='cardigan'; turtle=kind=='turtleneck'
    fitted=dress or aodai or formal
    cozy=hoodie or bear_top or bomber or turtle
    yboost=.009 if cozy else 0
    def paint(j,a,v):
        if sport: return p(ORANGE if v[2]>.972 else NAVY)
        if campus_polo: return p(mix(rgb(ORANGE),rgb(0xffe4b8),max(0,cos(a+.4))*.085))
        if campus_jacket: return p(NAVY if v[2]>.928 else ORANGE)
        if pj: return tint(TOP,.19 if cos(a*6)>.48 else .07)
        if stripes: return p(IVORY) if cos(v[2]*128)>.12 else tint(TOP,-.06)
        if kind=='pinafore': return p(IVORY)
        return tint(TOP,-.12 if abs(cos(a))>.86 else .04 if sin(a)<-.85 else 0)
    base=p(ORANGE) if campus_polo else p(NAVY) if sport or campus_jacket else p(IVORY) if kind=='pinafore' else tint(TOP)
    trim=p(0xffad61) if campus_polo else p(0xffa352) if sport else p(NAVY) if campus_jacket else p(IVORY) if dress or pj else tint(TOP,.28 if formal or cardigan or polo else -.29)
    hem=.596 if hoodie else .633 if cardigan else .690 if dress else .622
    waist=.135 if dress else .142
    m.loft([(hem,waist,.101+yboost,.013,0),(max(.653,hem+.017),waist+.004,.113+yboost,.008,0),
            (.723,.131 if not fitted else .123,.109+yboost,.001,0),(.831,.142 if not fitted else .129,.110+yboost,-.005,0),
            (.925,.181,.113+yboost,.002,0),(.995,.182,.096+yboost,.001,0),(1.040,.128,.081,0,0),(1.065,.063,.061,0,0)],
           paint,torso_weight,n=18 if stripes else 10,seg=18 if pj else 12)
    long_sleeve=cozy or formal or aodai or cardigan or pj
    sleeve=trim if sport else tint(TOP,.40) if bomber and not campus_jacket else base
    hem_color=p(0xb85420) if campus_polo else p(0xd26730) if sport else p(IVORY) if dress else tint(TOP,-.30)
    for s,k in [(-1,'L'),(1,'R')]:
        source.sleeve(m,s,k,sleeve,hem=None if long_sleeve else hem_color)
    neck_trim(m,trim)
    if cozy or cardigan:
        band(m,0,.013,hem+.012,.145,.106+yboost,trim,'Hips')
    if polo or formal:
        for s in (-1,1):
            m.tube([(s*.062,-.055,1.051),(s*.086,-.083,1.011),(s*.059,-.096,.988),(s*.026,-.092,1.020)],.0065,trim,'Spine',seg=6,steps=14)
        m.tube([(0,-.088,1.033),(0,-.102,.990),(0,-.106,.935)],.008,p(0xc35828) if campus_polo else tint(TOP,.30),'Spine',seg=8)
        for j in range(3): m.ell((0,-.108,.99-j*.021),(.0045,.003,.0045),p(IVORY),'Spine',n=7,seg=9)
        if campus_polo: logo(m,.092,-.103,.956,.66)
        if formal:
            m.ell((0,-.112,.990),(.018,.012,.019),p(0x40506a),'Spine',n=9,seg=14)
            m.loft([(.795,.005,.004,-.125,0),(.826,.021,.007,-.126,0),(.928,.016,.006,-.119,0),(.978,.011,.005,-.109,0)],
                   p(0x40506a),torso_weight,n=12,seg=12)
    elif sport:
        logo(m,.085,-.099,.937,.65)
        for s in (-1,1): m.tube([(s*.129,-.075,.926),(s*.145,-.075,.851),(s*.141,-.071,.755),(s*.132,-.074,.668)],.006,p(0xffa551),'Spine',seg=6)
    elif hoodie:
        m.ell((0,.062,1.004),(.114,.075,.093),tint(TOP,-.36),'Spine',n=16,seg=28,angle=.12)
        m.ell((.004,.072,1.032),(.096,.063,.063),tint(TOP,.11),'Spine',n=16,seg=24)
        for s in (-1,1):
            m.tube([(s*.045,-.079,1.026),(s*.048,-.108,.961),(s*.042,-.116,.875)],.003,p(IVORY),'Spine',seg=7,steps=12)
            m.ell((s*.042,-.115,.870),(.005,.004,.010),p(0xc8a999),'Spine',n=7,seg=9)
        m.ell((0,-.096,.700),(.103,.019,.057),tint(TOP,-.18),'Spine',n=12,seg=22)
        for s in (-1,1): m.tube([(s*.084,-.112,.724),(s*.063,-.117,.674)],.004,tint(TOP,.15),'Spine',seg=7,steps=7)
    elif aodai:
        m.tube([(0,-.063,1.054),(.061,-.084,1.014),(.118,-.076,.959),(.134,-.060,.905)],.005,tint(TOP,.47),'Spine',seg=6,steps=19)
        for i in range(4):
            x=.107+i*.007;z=.918-i*.045
            m.ell((x,-.079,z),(.012,.005,.010),p(0xfce5c8),'Spine',angle=.6,n=8,seg=11)
    elif dress:
        if kind=='babydoll':
            for s in (-1,1):
                m.ell((s*.054,-.091,1.020),(.057,.031,.041),p(IVORY),'Spine',n=11,seg=20,angle=-s*.57)
            for j in range(3):
                m.ell((0,-.121,.968-j*.035),(.008,.005,.008),tint(TOP,-.42),'Spine',n=7,seg=10)
        else:
            bib(m,TOP)
    elif bear_top:
        bear(m,0,-.123,.855,.052,p(0x9f644e),'Spine')
    elif bomber or cardigan or pj:
        fastener=p(0xf4cf97) if bomber else p(0xffecd5) if pj else tint(TOP,.50)
        m.tube([(0,-.089,1.036),(0,-.116,.963),(0,-.131,.846),(0,-.119,.716),(0,-.112,hem+.011)],
               .0065,fastener,lambda j,a,v:torso_weight(j,a,v),steps=18,seg=6)
        if bomber:
            m.ell((0,-.121,.968),(.012,.006,.016),p(0xf4cf97),'Spine',n=8,seg=12)
            if campus_jacket: logo(m,.086,-.120,.908,.81)
            else: m.flat((.092,-.119,.913,.025,.027),p(0xf2d7a0),'Spine',.2)
        else:
            for j in range(5):
                z=.962-j*.055
                m.ell((0,-.135,z),(.006,.006,.007),fastener,torso_weight(0,0,(0,0,z)),n=6,seg=10)
            if pj:
                m.tube([(.076,-.117,.922),(.119,-.103,.922),(.116,-.103,.868),(.077,-.115,.869)],.0045,p(IVORY),'Spine',steps=10,seg=6)
        if not pj:
            for s in (-1,1):
                m.tube([(s*.088,-.111,.791),(s*.121,-.103,.709)],.0045,trim,torso_weight,steps=7,seg=6)
                if cardigan:
                    m.tube([(s*.060,-.052,1.053),(s*.099,-.088,1.003),(s*.046,-.120,.923),
                            (s*.022,-.124,.870)],lambda t:.004+.008*sin(t*3.14),tint(TOP,.28),'Spine',steps=8,seg=5)
    elif turtle:
        m.loft([(1.004,.084,.077,-.001,0),(1.020,.090,.083,0,0),(1.066,.082,.079,0,0),(1.081,.073,.071,0,0)],
               lambda j,a,v:tint(TOP,.16*cos(a*14)), 'Spine',n=8,seg=28)
    elif not stripes:
        m.loft([(.887,.003,.003,-.100,.092),(.899,.028,.010,-.101,.092),(.939,.031,.009,-.101,.092)],tint(TOP,.21),'Spine',n=10,seg=16)
        m.tube([(.064,-.111,.932),(.119,-.110,.935)],.0026,p(IVORY),'Spine',steps=6,seg=7)
    return m


def bib(m, channel):
    cloth=tint(channel,-.05)
    for s in (-1,1):
        path=[(s*.079,-.136,.807),(s*.087,-.143,.941),(s*.094,-.065,1.041),(s*.095,.042,1.039),(s*.094,.126,.945)]
        m.tube(path,.015,cloth,'Spine',steps=15,seg=6)
        m.ell((s*.080,-.151,.881),(.012,.007,.012),p(0xe1b168),'Spine',n=7,seg=10)
    m.loft([(.700,.109,.011,-.132,0),(.748,.114,.019,-.137,0),(.844,.106,.019,-.136,0),(.905,.088,.011,-.134,0)],
           cloth,torso_weight,n=12,seg=16)
    m.ell((0,-.156,.773),(.047,.009,.037),tint(channel,.25),torso_weight(0,0,(0,0,.773)),n=8,seg=14)


def skirt(m, channel, kind, coarse=False):
    def weights(j,a,v):
        # Follow both thighs at the hem; leave the back on the hips so it
        # folds over the seat rather than following the knees down.
        t=(1-ramp(v[2],.45,.69))*(.90-.34*ramp(v[1],.012,.105))
        return weighted('Hips','ThighR' if v[0]>0 else 'ThighL',t)
    is_pleated=kind=='pleated'; hem=.442 if is_pleated else .405 if kind=='babydoll' else .462
    start=len(m.points)
    waist=.665 if is_pleated else .721
    m.loft([(hem,.215,.137,-.011,0),(hem+.027,.218,.142,-.010,0),(.535,.183,.128,.001,0),(.607,.149,.111,.004,0),(waist,.128,.100,.003,0)],
           lambda j,a,v:tint(channel,(.20 if is_pleated else .075)*cos(a*5)),weights,n=7 if coarse else 10,seg=15 if coarse else 20,
           ripple=lambda z,a:1+(1-ramp(z,hem,.745))*(.113 if is_pleated else .044)*cos(a*5))
    for i in range(start,len(m.points)):
        x,y,z=m.points[i]
        back=ramp(y,-.037,.112)*(1-ramp(z,hem+.014,.648))
        m.points[i]=(x,y*(1-.26*back),z+.062*back)
    if not coarse:
        m.ell((0,.010,.610),(.135,.085,.090),tint(channel,-.30),'Hips',n=9,seg=14)
        if not is_pleated:
            trim=[]
            for i in range(21):
                a=i*TAU/20; y=.128*sin(a)
                back=ramp(y,-.037,.112)
                trim.append((.213*cos(a),y*(1-.26*back),hem+.013+.062*back))
            m.tube(trim,.0038,p(IVORY),weights,steps=32,seg=5)
    return m


def one_piece(kind, source):
    m=top(kind,source)
    if kind in ('babydoll','pinafore'):
        return skirt(m,TOP,kind)
    return bottom(kind,m)


def bottom(kind, mesh=None):
    m=Mesh() if mesh is None else mesh
    if kind=='pleated':
        return skirt(m,BOTTOM,kind)
    shorts=kind=='shorts'; aodai=kind=='aodai'; form=kind in ('slacks','chinos'); wide=kind=='ripped'; pj=kind=='pajamas'; jog=kind=='joggers'
    cloth=p(0xf8eee0) if aodai else tint(TOP,.20) if pj else tint(BOTTOM,.49) if wide else tint(BOTTOM)
    m.ell((0,.012,.610),(.156,.105,.104),cloth,'Hips',n=13,seg=24)
    for s,k in [(-1,'L'),(1,'R')]:
        end=.420 if shorts else .095; center=s*.082
        w=.087 if wide else .071
        prof=[(end,w,.088,0,center),(end+.029,w+.004,.095,0,center)]
        if not shorts:
            prof.extend([(.245,.086 if wide else .071,.100,0,center),(.342,.086 if wide else .074,.105,0,center),
                         (.432,.090 if wide else .079,.104,0,center)])
        prof.extend([(.544,.088,.109,-.013,center),(.628,.091,.121,-.022,s*.082)])
        knee=.350+.021*s
        def paint(j,a,v):
            if pj: return tint(TOP,.20 if cos(a*5)>.56 else .09)
            if wide and -sin(a)>.78 and abs(v[2]-knee-.023*cos(a))<.036:
                return tint(SKIN)
            return cloth
        weights=lambda j,a,v:leg_weight(k,v[2])
        m.loft(prof,paint,weights,n=12 if wide else 10,seg=16 if wide or pj else 10)
        if jog or shorts:
            band(m,center,0,end+.015,w+.003,.092,tint(BOTTOM,.27 if shorts else -.29),'Thigh'+k if shorts else 'Shin'+k)
        if wide:
            for d in (-.029,.025):
                m.tube([(center-.035,-.058,knee+d-.012),(center-.008,-.069,knee+d),(center+.027,-.064,knee+d+.006)],
                       .0037,p(IVORY),weights,steps=9,seg=5)
        if form or kind in ('jeans','overalls'):
            thread=tint(BOTTOM,.15 if form else .27)
            for lo,hi,y in [(.118,.284,-.095),(.372,.552,-.105)]:
                x=center if form else center+s*.044
                y=y if form else y*.72
                m.tube([(x,y,lo),(x,y-.004,(lo+hi)/2),(x,y,hi)],.0022,thread,weights,steps=9,seg=5)
    if aodai:
        for f in (-1,1):
            def panel_weights(j,a,v):
                t=(1-ramp(v[2],.372,.724))*(.73 if f<0 else .36)
                side=ramp(v[0],-.092,.092)
                return {'Hips':1-t,'ThighL':t*(1-side),'ThighR':t*side}
            y=-.092 if f<0 else .073
            m.loft([(.207,.142,.011,y,0),(.267,.144,.017,y,0),(.424,.145,.021,y*1.09,0),(.575,.150,.028,y*1.10,0),
                    (.716,.143,.019,y*.96,0)],lambda j,a,v:tint(TOP,.10*cos(a*4+v[2]*4)),panel_weights,n=17,seg=28)
    if kind=='overalls': bib(m,BOTTOM)
    return m


def shoes(kind):
    m=Mesh(); boot=kind=='boots'; loafer=kind=='loafers'; trainers=kind=='trainers'
    slippers=kind=='slippers'; flats=kind=='flats'; sandals=kind=='sandals'; campus=kind=='campusSneakers'
    paint=tint(SHOE,-.38 if loafer else -.13 if boot else .20 if slippers else 0)
    sole=0x33313d if loafer or boot else 0xffead9 if slippers or sandals else 0xf4ede0
    for s,k in [(-1,'L'),(1,'R')]:
        x=s*.081; bone='Foot'+k
        m.loft([(.002,.053,.106,-.041,x),(.011,.060,.110,-.043,x),(.027,.060,.110,-.043,x),(.037,.053,.100,-.041,x)],p(sole),bone,n=9,seg=22)
        if sandals or flats:
            m.ell((x,-.041,.061),(.045,.091,.036),tint(SKIN),bone,n=11,seg=20)
        if sandals:
            for y in (-.107,-.056):
                m.tube([(x-.047,y,.053),(x-.028,y,.087),(x+.027,y,.087),(x+.047,y,.053)],.009,paint,bone,steps=13,seg=7)
            m.tube([(x-.046,-.002,.058),(x-.035,.034,.084),(x+.035,.034,.084),(x+.046,-.002,.058)],.007,paint,bone,steps=12,seg=6)
        elif slippers or flats:
            m.ell((x,-.078,.053),(.055,.072,.039),paint,bone,n=11,seg=22)
            if slippers:
                bear(m,x,-.123,.087,.031,p(0xffddc4),bone)
            else:
                m.tube([(x-.047,-.040,.056),(x,-.047,.094),(x+.047,-.040,.056)],.006,paint,bone,steps=12,seg=7)
                m.ell((x,-.120,.081),(.020,.011,.009),p(0xf2c0a8),bone,n=7,seg=12)
        elif boot:
            m.loft([(.026,.056,.107,-.044,x),(.051,.055,.101,-.041,x),(.083,.051,.070,-.022,x),
                    (.122,.047,.053,.002,x),(.213,.051,.057,.002,x),(.263,.055,.061,.002,x)],
                   lambda j,a,v:tint(SHOE,-.28+.15*ramp(cos(a+.8),.05,.99)),
                   lambda j,a,v:weighted(bone,'Shin'+k,ramp(v[2],.098,.163)),n=12,seg=15)
        else:
            upper=[(.026,.056,.107,-.044,x),(.051,.055,.102,-.045,x),(.076,.051,.075,-.035,x)]
            upper.extend([(.090,.047,.051,-.009,x),(.099,.044,.043,.003,x)] if campus else
                         [(.100,.045,.046,-.008,x),(.128,.037,.042,.002,x)])
            m.loft(upper,paint,bone,n=9 if campus else 11,seg=14 if campus else 18)
        if loafer:
            m.tube([(x-.028,-.115,.069),(x,-.121,.076),(x+.028,-.115,.069)],.0044,p(0xc2a680),bone,steps=10,seg=7)
        elif not (slippers or flats or sandals or boot):
            for j in range(3):
                m.tube([(x-.023+j*.003,-.120+j*.018,.073+j*.008),(x+.023-j*.002,-.117+j*.018,.076+j*.008)],.0031,p(IVORY),bone,steps=6,seg=6)
        if boot:
            band(m,x,.002,.253,.054,.060,tint(SHOE,.09),'Shin'+k,steps=16)
        if campus:
            for side in (-1,1):
                m.tube([(x+side*.051,-.110,.052),(x+side*.055,-.055,.062),(x+side*.049,.020,.070)],
                       .0046,p(0xeee8d9),bone,steps=7,seg=5)
        if trainers:
            for s in (-1,1):
                m.tube([(x+s*.048,-.105,.050),(x+s*.051,-.060,.066),(x+s*.044,-.034,.072)],.004,p(IVORY),bone,steps=12,seg=6)
    return m


def lod(source,kind):
    m=source.head(source.knit())
    source.limbs(m,legs=kind!='pants',forearms=False)
    source.boots(m)
    if kind=='skirt': return source.skirt(m)
    if kind=='shorts': return bottom('shorts',m)
    for s,k in [(-1,'L'),(1,'R')]:
        m.loft([(.100,.081,.089,0,s*.082),(.335,.085,.101,0,s*.082),(.625,.095,.113,-.017,s*.083)],
               tint(BOTTOM),lambda j,a,v:leg_weight(k,v[2]),n=7,seg=10)
    return m
