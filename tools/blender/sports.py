"""Original lightweight equipment based on the FPT tour, in metres."""
from sys import argv
from meshkit import TAU, box, combine, cos, export, lathe, mat, mesh, reset, rod, sin


def football_goal():
    frame = mat('White painted steel', 'dfe3d9', .5)
    net = mat('Weathered white net', 'c3c6b9', .85)
    w, h, top, base = 2.5, 2.05, .46, 1.35
    pieces = []
    for x in [-w, w]:
        pieces.extend([
            rod('Goalpost', (x, 0, 0), (x, 0, h), .043, .043, frame, 8),
            rod('Top return', (x, 0, h), (x, top, h), .029, .029, frame, 8),
            rod('Rear brace', (x, top, h), (x, base, 0), .029, .029, frame, 8),
            rod('Ground runner', (x, 0, .026), (x, base, .026), .026, .026, frame, 8),
        ])
    pieces.extend([
        rod('Crossbar', (-w, 0, h), (w, 0, h), .043, .043, frame, 8),
        rod('Back bar', (-w, base, .023), (w, base, .023), .023, .023, frame, 8),
    ])
    combine(pieces, 'Goal frame')
    cords = []
    for i in range(25):
        x = -w + 2*w*i/24
        cords.append(rod('Sloping cord', (x, top, h), (x, base, .02), .008, .008, net, 4))
        cords.append(rod('Roof cord', (x, 0, h), (x, top, h), .008, .008, net, 4))
    for i in range(1, 10):
        t = i/10
        yy, zz = top + (base-top)*t, h*(1-t)
        cords.append(rod('Back cross cord', (-w, yy, zz), (w, yy, zz), .008, .008, net, 4))
        for x in [-w, w]:
            cords.append(rod('Side cross cord', (x, 0, zz), (x, yy, zz), .008, .008, net, 4))
    for x in [-w, w]:
        for i in range(1, 5):
            t = i/5
            cords.append(rod('Side return cord', (x, top*t, h), (x, base*t, .02), .008, .008, net, 4))
    combine(cords, 'Goal net')


def basketball_hoop():
    steel = mat('Pale steel', 'd7e0db', .51)
    rim = mat('Orange-red rim', 'b44e2d', .57)
    board = mat('Obscure backboard', 'dde3dd', .46)
    outline = mat('Backboard target', '657379', .58)
    net = mat('Woven nylon', 'd0d3ce', .85)
    combine([
        rod('Main upright', (0, 0, 0), (0, 0, 3.54), .079, .058, steel, 10),
        rod('Head beam', (0, 0, 3.54), (0, -1.36, 3.54), .047, .044, steel, 8),
        rod('Lower brace', (0, 0, 2.42), (0, -1.18, 3.45), .035, .035, steel, 8),
        rod('Upper plate bar', (-.53, -1.28, 3.55), (.53, -1.28, 3.55), .024, .024, steel, 8),
    ], 'Basket steelwork')
    box('Backboard', (0, -1.36, 3.43), (1.81, .047, 1.055), board)
    marks = [box('Target stripe', (x, -1.387, 3.25), (.023, .010, .43), outline) for x in [-.3, .3]]
    marks.extend(box('Target stripe', (0, -1.387, z), (.60, .010, .024), outline) for z in [3.045, 3.455])
    combine(marks, 'Backboard markings')
    cx, cy, z, r = 0, -1.635, 3.05, .237
    seg, side = 24, 6
    vertices, faces = [], []
    for i in range(seg):
        alpha = TAU*i/seg
        ca, sa = cos(alpha), sin(alpha)
        for j in range(side):
            beta = TAU*j/side
            off = .018
            vertices.append((cx+(r+off*cos(beta))*ca, cy+(r+off*cos(beta))*sa, z+off*sin(beta)))
            faces.append((i*side+j, i*side+(j+1)%side, ((i+1)%seg)*side+(j+1)%side, ((i+1)%seg)*side+j))
    mesh('Round basketball hoop', vertices, faces, rim, True)
    cords = []
    for i in range(10):
        alpha = TAU*i/10
        for s in [-1, 1]:
            beta = alpha + s*TAU/20
            cords.append(rod('Net diagonal', (r*cos(alpha), cy+r*sin(alpha), z-.015),
                             (.139*cos(beta), cy+.139*sin(beta), z-.37), .007, .005, net, 4))
    combine(cords, 'Basket nylon net')


def workout_tire():
    rubber = mat('Reused black rubber', '292d27', .92)
    tread = mat('Sun-bleached treads', '363b33', .9)
    lathe('Sidewall and bead', [
        (.026, .325), (.006, .53), (.065, .614), (.185, .614), (.255, .552),
        (.263, .355), (.216, .329), (.055, .324), (.026, .325),
    ], rubber, 32)
    blocks = []
    for i in range(28):
        alpha = TAU*i/28
        for s in [-1, 1]:
            blocks.append(box('Raised chevron', (.606*cos(alpha), .606*sin(alpha), .132 + s*.042),
                              (.026, .082, .077), tread, rotation=(s*.27, 0, alpha)))
    combine(blocks, 'Raised rubber treads')


def football_divider():
    material = mat('Dark sports net', '535b50', .9)
    cords = []
    half, height = 2.0, 4.3
    for i in range(18):
        x = -half + 2*half*(i + .5)/18
        cords.append(rod('Vertical tie', (x, 0, 0), (x, 0, height), .0055, .0055, material, 4))
    for i in range(20):
        z = height*i/19
        thickness = .013 if i in (0, 19) else .0055
        cords.append(rod('Horizontal tie', (-half, 0, z), (half, 0, z), thickness, thickness, material, 4))
    combine(cords, 'Divider net')
 
 
recipes = {'football-goal': football_goal, 'basketball-hoop': basketball_hoop, 'workout-tire': workout_tire,
           'football-divider': football_divider}
out, *requested = argv[argv.index('--') + 1:]
for slug in requested:
    reset()
    recipes[slug]()
    export(out, slug)
