"""Rectify individual printed works from the supplied 1024 px tour cube faces (Pillow)."""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'reference/panos/alpha-sanh-thiet-ke-do-hoa'
CELL = 256
GUTTER = 4
SIDE = CELL - GUTTER * 2
# Source coordinates are strictly inside the frames, clockwise from the upper left.
PRINTS = [
    ('front', ((169, 131), (450, 129), (448, 515), (169, 515))),
    ('front', ((553, 123), (842, 121), (840, 519), (550, 517))),
    ('back', ((139, 153), (407, 147), (408, 521), (140, 520))),
    ('back', ((467, 153), (739, 149), (742, 521), (466, 522))),
    ('back', ((799, 143), (1077, 135), (1082, 523), (798, 524))),
    ('left', ((94, 222), (223, 297), (222, 508), (94, 520))),
    ('back', ((273, 618), (416, 615), (416, 723), (273, 724))),
    ('back', ((469, 616), (613, 616), (613, 724), (469, 723))),
    ('back', ((666, 616), (811, 615), (811, 723), (666, 722))),
    ('back', ((862, 617), (1009, 616), (1008, 724), (862, 724))),
    ('left', ((36, 607), (139, 583), (139, 650), (36, 706))),
    ('left', ((242, 320), (305, 359), (305, 507), (242, 514))),
    ('right', ((44, 264), (163, 327), (162, 411), (44, 384))),
    ('right', ((43, 402), (164, 434), (163, 539), (42, 557))),
    ('right', ((848, 327), (922, 288), (922, 435), (849, 457))),
    ('right', ((849, 499), (921, 490), (921, 651), (849, 620))),
]


def projective_map(corners):
    """Solve from the rectangle's four corners to the source quadrilateral."""
    rows = []
    for (x, y), (u, v) in zip(((0, 0), (SIDE, 0), (SIDE, SIDE), (0, SIDE)), corners):
        rows.extend(([x, y, 1, 0, 0, 0, -u * x, -u * y, u],
                     [0, 0, 0, x, y, 1, -v * x, -v * y, v]))
    for i in range(8):
        j = max(range(i, 8), key=lambda k: abs(rows[k][i]))
        rows[i], rows[j] = rows[j], rows[i]
        pivot = rows[i][i]
        rows[i] = [v / pivot for v in rows[i]]
        for j in range(8):
            if i != j:
                scale = rows[j][i]
                rows[j] = [v - scale * r for v, r in zip(rows[j], rows[i])]
    return [row[-1] for row in rows]


def main():
    atlas = Image.new('RGB', (4 * CELL, 4 * CELL), '#cbc2ae')
    faces = {face: Image.open(SOURCE / f'{face}.jpg') for face in ('front', 'back', 'left', 'right')}
    # The third figure is cut by the cube seam. Reproject just the adjacent strip
    # into the back camera's image plane before rectifying that print.
    joined = Image.new('RGB', (1152, 1024))
    joined.paste(faces['back'], (0, 0))
    left_strip = faces['left'].transform((128, 1024), Image.Transform.PERSPECTIVE,
        (1, 0, 0, 1, 1, 0, 1 / 512, 0), Image.Resampling.BICUBIC)
    joined.paste(left_strip, (1024, 0))
    faces['back'] = joined
    for i, (face, corners) in enumerate(PRINTS):
        tile = faces[face].transform((SIDE, SIDE), Image.Transform.PERSPECTIVE, projective_map(corners), Image.Resampling.BICUBIC)
        x, y = (i % 4) * CELL, (i // 4) * CELL
        # Extend the print under its UV gutter so mipmapping cannot pull in its adjacent tile.
        atlas.paste(tile.resize((CELL, CELL)), (x, y))
        atlas.paste(tile, (x + GUTTER, y + GUTTER))
    atlas.save(ROOT / 'public/models/alpha-gallery-prints.webp', quality=83, method=6)


if __name__ == '__main__':
    main()
