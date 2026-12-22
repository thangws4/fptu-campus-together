"""Tour furniture at 1 Blender unit = 1 metre; all exports standalone, front –Y."""
import sys
import bmesh
from meshkit import *
from exterior import colored, leaf


def dong_drum():
    bronze=mat('Antique grey-green bronze','6b5b42',.58,.55)
    edge=mat('Relief patina','939169',.63,.46)
    dark=mat('Recessed bronze','4d4a37',.67,.36)
    lathe('Cast Đông Sơn drum',[(0,.485),(.025,.518),(.074,.516),(.218,.409),(.318,.382),(.515,.387),(.589,.444),(.661,.496),(.753,.493),(.801,.519),(.836,.515)],bronze,32)
    for z,r in [(.065,.513),(.303,.391),(.49,.39),(.704,.497),(.797,.521)]:
        lathe('Beaded casting band',[(z-.01,r-.004),(z,r+.008),(z+.009,r-.002)],edge,24)
    top=.838
    star=[((.221 if i%2==0 else .066)*cos(i*TAU/24),(.221 if i%2==0 else .066)*sin(i*TAU/24),top+.001) for i in range(24)]
    mesh('Twelve-point sun relief',star,[tuple(range(24))],edge)
    for r in (.146,.245,.283,.37,.416,.464,.492):
        v=[((r+s*.003)*cos(i*TAU/36),(r+s*.003)*sin(i*TAU/36),top+.002) for i in range(36) for s in (-1,1)]
        mesh('Fine concentric engraved ring',v,[(2*i,2*i+1,(2*i+3)%72,(2*i+2)%72) for i in range(36)],dark if r>.3 else edge)
    for i in range(24):
        a=i*TAU/24; r=.334
        p=lambda rr,aa:(rr*cos(aa),rr*sin(aa),top+.004)
        mesh('Cast bird motif',[p(r+.026,a-.024),p(r-.027,a-.009),p(r-.008,a+.033),p(r+.017,a+.034),p(r+.035,a+.055),p(r+.008,a+.069),p(r+.004,a+.114),p(r-.007,a+.052),p(r-.031,a+.029),p(r-.02,a-.025)],[tuple(range(10))],edge)
    for i in range(4):
        a=TAU*(i+.4)/4
        sweep('Bronze lifting eye',[(r*cos(a),r*sin(a),z,.022) for r,z in [(.475,.698),(.543,.684),(.555,.618),(.527,.567),(.449,.552)]],bronze,7,2)


def mascot():
    green=mat('FPT display figurine leaf-green','77a953',.58)
    pale=mat('Cóc pale muzzle','d6cf90',.64)
    tee=mat('FPT figurine orange uniform','ed882e')
    ink=mat('Glazed black eyes','242c27',.32)
    white=mat('Ivory eyeballs','ede7c4',.57)
    ell('Orange uniform',(0,0,.106),(.068,.049,.086),tee,steps=14,rings=9)
    ell('Green frog head',(0,.004,.19),(.086,.063,.052),green,steps=16,rings=10)
    ell('Pale mouth',(0,-.034,.175),(.077,.045,.026),pale,steps=16,rings=9)
    for s in (-1,1):
        ell('Frog eye turret',(s*.051,-.017,.228),(.032,.027,.034),green,steps=12,rings=8)
        ell('Eye white',(s*.054,-.036,.23),(.023,.015,.019),white,steps=12,rings=7)
        ell('Eye pupil',(s*.053,-.049,.23),(.010,.007,.013),ink,steps=12,rings=7)
        ell('Polo sleeve',(s*.057,-.009,.148),(.027,.025,.028),tee,steps=12,rings=8)
        ell('Figure hand',(s*.076,-.012,.112),(.020,.020,.027),green,steps=12,rings=7)
        ell('Frog feet',(s*.034,-.014,.022),(.031,.046,.022),green,steps=14,rings=8)
    sweep('Cóc smile',[(-.05,-.064,.176,.002),(0,-.078,.166,.0022),(.05,-.065,.176,.002)],ink,6,3)
    for i,c in enumerate(['226bac','f47724','68a24c']):
        m=mat('FPT livery stamp '+str(i),c)
        box('Chest color bar',(.015+i*.006,-.049,.137),(.0053,.002,.011),m,rotation=(0,.10,0))
    colored('Satin green and orange mascot',.59,[o for o in bpy.context.scene.objects if o.data.materials[0] != ink])


def instrument_colors():
    return (mat('Honey lacquered wood','ba8a50',.57),mat('Rosewood fittings','795139'),mat('Cream strings','d4ceb3',.55,.19),mat('Black folding steel stand','414748',.68))


def instrument_stand(length, height, steel):
    for x in (-length,length):
        for s in (-1,1):
            rod('Folding X stand',(x,s*.31,0),(x,-s*.165,height),.014,.014,steel,7)
    rod('Diagonal stand brace',(-length,-.09,.17),(length,.084,height-.093),.013,.013,steel,7)


def dan_tranh():
    wood,trim,string,steel=instrument_colors(); h=.664
    instrument_stand(.498,.606,steel)
    verts=[]
    for x,y1,y2 in [(-.805,-.149,.151),(-.751,-.205,.205),(.66,-.098,.104),(.82,-.064,.068)]:
        verts += [(x,y1,h-.054),(x,y2,h-.054),(x,y2,h+.008),(x,(y1+y2)/2,h+.037),(x,y1,h+.008)]
    faces=[(4,3,2,1,0),(15,16,17,18,19)]
    faces += [(i*5+(j+1)%5,(i+1)*5+(j+1)%5,(i+1)*5+j,i*5+j) for i in range(3) for j in range(5)]
    mesh('Arched đàn tranh soundboard',verts,faces,wood)
    for x,sign in ((-.748,-1),(.703,1)):
        box('Endblock',(x,0,h+.022),(.075,.321 if sign<0 else .131,.026),trim,.009)
    for i in range(16):
        u=i/15; a=-.154+u*.308; b=-.055+u*.11; x=-.21+u*.48; y=a+(b-a)*(x+.75)/1.45
        box('Moveable triangular bridge',(x,y,h+.039),(.032,.018,.035),trim,.004,(0,-.12,.23))
        rod('Left leg of raised string',(-.75,a,h+.035),(x,y,h+.065),.0012,.0012,string,4)
        rod('Right leg of raised string',(x,y,h+.065),(.705,b,h+.035),.0012,.0012,string,4)
        rod('Tuning pin',(-.756,a,h+.03),(-.773,a,h+.047),.005,.005,trim,6)


def dan_bau():
    wood,trim,string,steel=instrument_colors(); h=.628
    instrument_stand(.38,.59,steel)
    box('Long monochord resonator',(0,0,h),(1.29,.197,.085),trim,.015)
    box('Pale soundboard laminate',(0,0,h+.047),(1.23,.173,.023),wood,.011)
    ico('Bầu resonating gourd',(.449,0,h+.098),(.083,.081,.072),wood,2,(0,.24,0))
    sweep('Flexible lever',[(.468,0,h+.025,.014),(.509,0,h+.14,.012),(.548,0,h+.248,.010),(.524,0,h+.34,.008),(.472,0,h+.375,.004)],trim,9,4)
    rod('Single đàn bầu string',(-.567,0,h+.1),(.547,0,h+.26),.0013,.0013,string,5)
    box('Fixed string bridge',(-.565,0,h+.073),(.048,.142,.06),trim,.009)


def flute():
    wood=mat('Varnished honey bamboo','c3924f',.55)
    dark=mat('Inlaid open finger holes','4e3b26')
    cord=mat('Dark green travel binding','4a6951')
    h=.017
    rod('Sáo trúc, six main finger holes',(-.264,0,h),(.264,0,h),.016,.014,wood,18)
    for x,r in [(-.17,.0064),(-.078,.0047),(-.039,.0047),(.001,.0046),(.043,.0045),(.081,.0044),(.121,.0044)]:
        rod('Dark inset finger hole',(x,0,h+.014),(x,0,h+.0151),r,r*.95,dark,10)
    for x in (-.253,.243):
        rod('Wound binding',(x-.009,0,h),(x+.009,0,h),.017,.017,cord,15)
    for s in (-1,1): rod('Hollow-cut flute end',(s*.264,0,h),(s*.265,0,h),.010,.010,dark,15)


def barrel_drum():
    stained=mat('Red-brown lacquered drum cask','934f39',.62)
    head=mat('Warm buff hide','dbbd88',.78)
    rim=mat('Rim bindings','6f573e')
    lathe('Traditional drum shell',[(.11,.209),(.15,.235),(.22,.272),(.312,.291),(.405,.273),(.468,.238),(.497,.209)],stained,26)
    for z in (.122,.48):
        lathe('Hide head',[(z-.018,.213),(z-.012,.231),(z+.01,.231),(z+.018,.216)],head,26)
        for i in range(20):
            a=i*TAU/20
            ico('Dark nail heads',(.225*cos(a),.225*sin(a),z+.008),(.009,.009,.013),rim,1)
    for s in (-1,1): box('Short drum stand rail',(s*.178,0,.061),(.073,.57,.122),rim,.009)


def chair(hall=False):
    orange=mat('Orange upholstery' if hall else 'Orange molded classroom back','d98128',.75)
    metal=mat('Warm silver chair frame','aaa69a' if hall else 'b6b8ad',.57,.28)
    dark=mat('Seat underside','524e44')
    w=.225 if hall else .212
    for s in (-1,1):
        x=s*w*.90
        if hall:
            sweep('Stacking chair leg and arch',[(x*1.11,-.219,.014,.012),(x,-.158,.432,.013),(x,.172,.453,.013),(x*1.08,.214,.018,.012)],metal,8,2)
        else:
            sweep('Chrome sled frame',[(x,-.16,.432,.014),(x,-.245,.05,.013),(x,-.20,.022,.013),(x,.195,.022,.013),(x,.233,.065,.013),(x,.155,.444,.013)],metal,8,2)
        rod('Back support',(x,.165,.387),(x*.84,.242,.805),.014,.013,metal,8)
    box('Seat pan',(0,-.003,.446),(w*2,.404,.051),dark,.027)
    cushion=orange if hall else mat('Classroom graphite seat','363836')
    box('Rounded seat cushion',(0,-.013,.474 if hall else .460),(w*2,.394,.065 if hall else .033),cushion,.027)
    if hall:
        ell('Oval metal-backed frame',(0,.232,.756),(.206,.028,.218),metal,(-.16,0,0),20,12)
        ell('Oval orange cushioned back',(0,.211,.757),(.188,.032,.2),orange,(-.16,0,0),20,12)
    else:
        box('Rounded school-chair back',(0,.217,.737),(.378,.041,.236),orange,.036,(-.16,0,0))


def fixed_hall_chair():
    frame=mat('Black steel theatre frame','4c4b48',.59)
    seat=mat('Fixed theatre dark cushion','363739',.8)
    back=mat('Mustard theatre back','b38439',.8)
    for x in (-.23,.23):
        sweep('Black row support',[(x,-.205,.02,.016),(x,-.155,.421,.017),(x,.19,.453,.016),(x,.217,.032,.016)],frame,6,2)
        rod('Raised theater back support',(x,.165,.439),(x,.218,.828),.016,.015,frame,6)
    box('Dark upholstered seat',(0,0,.466),(.514,.432,.068),seat,.019)
    box('Dark back frame',(0,.223,.753),(.51,.075,.31),frame,.027,(-.11,0,0))
    box('Mustard upholstered insert',(0,.178,.755),(.441,.063,.262),back,.025,(-.11,0,0))
    for y in (-.14,-.065,.012,.089,.161):
        rod('Underseat wire basket rail',(-.224,y,.259),(.224,y,.259),.0075,.0075,frame,4)
    for x in (-.221,.221):
        rod('Basket side rail',(x,-.185,.259),(x,.196,.259),.009,.009,frame,4)


def desk():
    white=mat('Pale laminate worktop','ded9cd'); metal=mat('White powder-coated frame','c0bdb2'); edge=mat('Grey rubber foot caps','74746b')
    box('Two-seat laminate worktop',(0,0,.746),(1.35,.57,.037),white,.012)
    box('Modesty panel',(0,.193,.578),(1.19,.025,.278),metal,.005)
    for s in (-1,1):
        x=s*.606
        for y in (-.224,.224):
            box('Chrome square tube desk leg',(x,y,.366),(.032,.033,.732),metal,.004)
            box('Rubber glide',(x,y,.013),(.037,.038,.026),edge,.004)
        box('Side rail',(x,0,.691),(.035,.461,.044),metal,.004)
    for y in (-.22,.22): box('Worktop stretcher',(0,y,.699),(1.238,.032,.045),metal,.003)


def dorm_bed(loft=False):
    metal=mat('White enameled metal','d6d5c8'); wood=mat('Warm plywood','a6764f'); pale=mat('Blue-grey mattress','788c9e'); pillow=mat('Cotton pillow','d2d0c5'); lines=mat('Light blue bedspread stripes','a9bbbf')
    for x in (-1.,1.):
        for y in (-.454,.454):
            box('Steel corner upright',(x,y,1.065),(.04,.04,2.13),metal,.005)
    for h in ([1.769] if loft else [.429,1.769]):
        for y in (-.430,.430): box('Frame side rail',(0,y,h), (2.012,.038,.081),metal,.004)
        for x in (-.965,.965): box('Cross-member',(x,0,h),(.035,.893,.077),metal,.004)
        box('Plywood panel',(0,0,h+.013),(1.913,.844,.038),wood,.004)
        box('Single mattress',(0,0,h+.09),(1.894,.835,.122),pale,.034)
        box('Pillow at head',(-.707,.014,h+.177),(.387,.653,.067),pillow,.029,rotation=(0,0,.065))
        for i in range(5): box('Cotton bedspread check',(-.838+i*.267,0,h+.153),(.026,.782,.0055),lines,.002)
    for s in (-1,1):
        box('Rounded upper exterior rail',(.21,s*.454,2.111),(1.43,.037,.04),metal,.010)
        for x in (-.515,-.136,.38,.865): box('Vertical safety rail',(x,s*.454,1.97),(.027,.027,.29),metal,.004)
    for x in (-.949,-.607): box('White ladder upright',(x,-.517,.954),(.038,.044,1.908),metal,.005)
    for i in range(6): box('Ladder rung',(-.778,-.517,(i+1)*.278),(.361,.047,.032),metal,.004)
    colored('White frame, bedding and plywood',.73)


def mirror_bed(loft=False):
    dorm_bed(loft)
    for ob in bpy.context.scene.objects:
        bpy.ops.object.select_all(action='DESELECT')
        ob.select_set(True); bpy.context.view_layer.objects.active=ob
        bpy.ops.object.transform_apply(location=False,rotation=True,scale=True)
        ob.location.x *= -1
        for v in ob.data.vertices: v.co.x *= -1
        bm=bmesh.new(); bm.from_mesh(ob.data)
        bmesh.ops.reverse_faces(bm,faces=list(bm.faces))
        bm.to_mesh(ob.data); bm.free()


def laundry():
    white=mat('Stainless commercial grey panels','b8b8aa',.61,.25)
    silver=mat('Polished chrome door ring','c1c1b2',.32,.62)
    gasket=mat('Dark door gasket','414745',.63)
    glass=mat('Deep grey washer door glass','56605b',.25,.23)
    blue=mat('Blue-green display','367576',.42)
    for layer in (0,.942):
        box('Commercial washer body',(0,0,.47+layer),(.84,.76,.938),white,.023)
        z=.438+layer
        for name,r0,r1,y0,y1,m in [('Door metal',.248,.257,-.394,-.437,silver),('Round gasket',.224,.235,-.437,-.456,gasket),('Glass door',.205,.217,-.445,-.454,glass)]:
            rod(name,(0,y0,z),(0,y1,z),r0,r1,m,32)
        box('Door handle',(.202,-.457,z),(.091,.049,.09),silver,.017)
        box('Recessed control band',(0,-.389,.805+layer),(.8,.03,.112),gasket,.013)
        box('Lit settings readout',(-.148,-.408,.814+layer),(.221,.018,.058),blue,.007)
        rod('Program knob',(.223,-.405,.806+layer),(.223,-.429,.806+layer),.044,.041,silver,14)


def pot():
    clay=mat('Warm ivory planter','c5ba9f',.77); earth=mat('Dark potting soil','675646'); twig=mat('Bamboo green stem','6f8550'); greens=[mat('Oval tropical leaf %d'%i,c) for i,c in enumerate(('659752','7ca55c','4d834b'))]
    container=lathe('Tapered ceramic planter',[(0,.124),(.018,.137),(.297,.19),(.32,.201),(.348,.20),(.348,.183),(.31,.179)],clay,24)
    lathe('Potting soil',[(.307,.18),(.319,.181)],earth,22)
    for j in range(8):
        a=j*2.39996; x,y=cos(a),sin(a); r=.14+.018*(j%3); z=.56+(j%5)*.107
        sweep('Arching plant stem',[(x*.025,y*.025,.322,.008),(x*r*.51,y*r*.51,z*.83,.006),(x*r,y*r,z,.0035)],twig,6,2)
        for k in range(3):
            for s in (-1,1):
                t=(k+1)/4; p=(x*r*t,y*r*t,.33+(z-.33)*t); u=a+s*.9
                leaf('Indoor foliage blade',p,(p[0]+cos(u)*.19,p[1]+sin(u)*.19,p[2]+.068-.015*k),.048,greens[(j+k)%3])
    colored('Indoor stems, leaves and soil',.78,[o for o in bpy.context.scene.objects if o != container])


PROPS={'dong-son-drum':dong_drum,'fpt-frog-figurine':mascot,'dan-tranh':dan_tranh,'dan-bau':dan_bau,'sao-truc':flute,'folk-drum':barrel_drum,'classroom-chair':chair,'lecture-desk':desk,'auditorium-chair':lambda:chair(True),'auditorium-fixed':fixed_hall_chair,'dorm-bunk':dorm_bed,'dorm-loft':lambda:dorm_bed(True),'dorm-bunk-mirror':mirror_bed,'dorm-loft-mirror':lambda:mirror_bed(True),'laundry-stack':laundry,'planter':pot}
if __name__=='__main__':
    out,*names=sys.argv[sys.argv.index('--')+1:]
    for name in names or PROPS:
        reset(); PROPS[name](); export(out,name)
