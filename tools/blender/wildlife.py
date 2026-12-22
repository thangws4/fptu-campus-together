"""Original low-poly wildlife, in meters, front = –Y. Bird feet/waterline stay at Z=0."""
import sys
from meshkit import combine, ell, export, ico, mat, mesh, reset, rgb, rod, sweep

material = mat('Wildlife plumage and scales', 'ffffff', .83, vertex=True)


def bird(swan, far):
    parts = []
    ivory, cream, shade = ('fff7ea', 'faf9f5', 'c7d1d4') if swan else ('eeede6', 'fcf7e8', 'aaa396')
    orange = 'd66a27' if swan else 'dc8529'
    def add(obj, shade):
        layer = obj.data.color_attributes.new(name='Finish', type='BYTE_COLOR', domain='POINT')
        rgba = (*rgb(shade), 1)
        for vert in layer.data:
            vert.color = rgba
        parts.append(obj)

    h = .18 if swan else .45
    add(ell('Breast', (0, .06, h), (.35 if swan else .27, .61 if swan else .44, .27 if swan else .29), material,
            steps=8 if far else 14, rings=5 if far else 8), ivory)
    add(ico('Tail', (0, .51 if swan else .39, h+.155), (.225, .235 if swan else .19, .12), material, 1,
            rotation=(-.34, 0, 0)), cream)
    for side in (-1, 1):
        add(ell('Closed flight feathers', (side*(.24 if swan else .19), .16, h+.08), (.15, .49 if swan else .325, .135), material,
                rotation=(.08, side*.34, side*.19), steps=7 if far else 10, rings=4 if far else 6), cream)
        if not far:
            add(ico('Secondaries', (side*(.27 if swan else .22), .27, h+.025), (.10, .32 if swan else .22, .075), material, 1,
                    rotation=(.05, 0, side*.13)), shade)
    if swan:
        knots = [(0,-.30,.19,.17), (0,-.42,.34,.13), (0,-.51,.56,.10), (0,-.47,.78,.079),
                 (0,-.37,1.00,.066), (0,-.39,1.16,.071), (0,-.48,1.20,.084), (0,-.56,1.16,.080)]
        head_y, head_z = -.55, 1.155
    else:
        knots = [(0,-.23,.45,.17), (0,-.31,.60,.131), (0,-.33,.78,.091),
                 (0,-.37,.95,.069), (0,-.43,1.04,.076), (0,-.49,1.04,.079)]
        head_y, head_z = -.48, 1.04
    add(sweep('Curved neck', knots, material, 6 if far else 9, 1 if far else 3), cream)
    add(ell('Head', (0,head_y,head_z), (.096,.125,.088), material, steps=7 if far else 11, rings=4 if far else 6), cream)
    if swan:
        add(ico('Black lores', (0,head_y-.103,head_z-.019), (.076,.09,.051), material, 1), '24252b')
    add(ico('Bill', (0,head_y-.165,head_z-.036), (.063,.102,.031), material, 1, rotation=(.19,0,0)), orange)
    if not far:
        for side in (-1, 1):
            add(ico('Eye', (side*.089,head_y-.057,head_z+.011), (.018,.021,.019), material, 1), '23252a')
    if not swan:
        for side in (-1,1):
            x = .127*side
            add(rod('Shin', (x,.035,.045), (x,.11,.285), .025,.039, material, sides=5), orange)
            add(ico('Webbed foot', (x,-.015,.038), (.076,.115,.029), material, 1,
                    rotation=(0,0,side*.19)), orange)
    combine(parts, 'Swan' if swan else 'Goose')


def koi():
    parts = []
    def add(obj, shade):
        layer = obj.data.color_attributes.new(name='Finish', type='BYTE_COLOR', domain='POINT')
        for v in layer.data:
            v.color = (*rgb(shade), 1)
        parts.append(obj)

    add(sweep('Tapered body', [(0,-.49,0,.037,.030), (0,-.39,0,.09,.108), (0,-.15,0,.13,.142),
            (0,.07,0,.12,.133), (0,.29,0,.064,.076), (0,.46,0,.024,.044)], material, 9, 2), 'faf4e6')
    # Fin meshes have front/back faces and a slight thickness to catch the light.
    def fin(name, points, shade):
        verts = [(x + dx, y, z + dz) for dx, dz in [(-.008,-.006), (.008,.006)] for x,y,z in points]
        add(mesh(name, verts, [(0,1,2),(0,2,3),(7,6,5),(7,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)], material), shade)
    fin('Forked caudal fin', [(0,.35,0),(0,.67,.137),(0,.58,0),(0,.68,-.126)], 'cab28b')
    fin('Dorsal fin', [(0,-.17,.109),(0,.00,.201),(0,.29,.109),(0,.20,.069)], 'e1ceb0')
    for side in (-1,1):
        fin('Pectoral fin', [(.085*side,-.20,-.035),(.225*side,-.006,-.047),(.192*side,.082,-.073),(.077*side,.028,-.058)], 'ded0a8')
        add(ico('Eye', (.081*side,-.37,.031), (.016,.019,.014), material, 1), '202228')
    add(ell('Round mouth', (0,-.493,-.017), (.040,.019,.025), material, steps=8,rings=5), '56493c')
    combine(parts, 'Koi')


out, *names = sys.argv[sys.argv.index('--') + 1:]
for name in names:
    reset()
    if name == 'koi':
        koi()
    else:
        bird(name.startswith('swan'), name.endswith('-far'))
    export(out, name, keep_altitude=True)
