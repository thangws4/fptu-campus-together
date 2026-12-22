#!/usr/bin/env python3
"""Measure dyed hair and exposed skin, using anatomical marks projected during capture."""
import argparse
import csv
import json
from collections import defaultdict
from math import atan, degrees
from pathlib import Path
from statistics import median

from PIL import Image, ImageDraw


def inspect(image, marks):
    width, height = image.size
    points = {label: (x * width, y * height) for label, (x, y) in marks.items()}
    flip = points['temple'][0] < points['ear'][0]
    if flip:
        image = image.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        points = {label: (width - 1 - x, y) for label, (x, y) in points.items()}
    temple, ear, top, behind, nape, chin = (points[k] for k in ('temple', 'ear', 'earTop', 'behind', 'nape', 'chin'))
    step = temple[0] - ear[0]
    ear_height = ear[1] - top[1]
    pixels = image.load()

    def hair(x, y):
        r, g, b = pixels[x, y][:3]
        return r < 120 and b - r > 34 and g - r > 23

    def skin(x, y):
        r, g, b = pixels[x, y][:3]
        return 156 <= r <= 246 and r - g >= 9 and r - g >= .84 * (g - b) and -2 <= g - b <= 43

    scan_y = range(round(top[1] - 5 * ear_height), round(chin[1] + .70 * ear_height))
    columns = range(round(nape[0] - step * .21), round(temple[0] + step * .13) + 1)
    ymin, ymax = max(0, min(scan_y)), min(height - 1, max(scan_y))
    edges = {}
    for x in columns:
        run = 0
        for y in range(ymin, ymax + 1):
            run = run + 1 if hair(x, y) else 0
            if run >= 3:
                edges[x] = y

    def samples(a, b):
        return [(x, edges[x]) for x in range(round(a), round(b) + 1) if x in edges]

    temple_line = samples(temple[0] - step * .21, temple[0] + step * .13)
    sideburn = median(y for _, y in temple_line) - ear[1] if temple_line else -999
    back = samples(nape[0] + step * .10, behind[0] - step * .14)
    x_mean = sum(x for x, _ in back) / len(back) if back else 0
    y_mean = sum(y for _, y in back) / len(back) if back else 0
    vx = sum((x - x_mean) ** 2 for x, _ in back)
    angle = degrees(atan(abs(sum((x - x_mean) * (y - y_mean) for x, y in back) / vx))) if vx else 90
    end = samples(nape[0] - step * .12, nape[0] + step * .14)
    nape_error = median(y for _, y in end) - chin[1] if end else -999
    forehead = int(temple[0] + .13 * step)
    band_y = round(top[1]) - 1
    # Keep antialiased face-boundary pixels out: only 2×2 same-color blocks
    # count as exposed skin, rather than blend pixels along the hair border.
    exposed = [(x, y) for x in range(round(nape[0]), forehead)
               for y in range(ymin, band_y + 1)
               if skin(x, y) and skin(x+1,y) and skin(x,y+1) and skin(x+1,y+1)]
    arch = list(range(round(ear[0] - .31 * step), round(ear[0] + .25 * step) + 1))
    seam = sum(not hair(x, band_y) or not hair(x, band_y-1) for x in arch)
    # Nape height is approximate: allow a few millimeters for tapered tips,
    # but not an entire ear-width of diagonal or a long hair tail.
    passed = sideburn >= 0 and not exposed and angle <= 15 and abs(nape_error) <= .92 * ear_height and not seam
    data = dict(sideburn_px=round(sideburn,1), skin_px=len(exposed), slope_deg=round(angle,1),
                nape_gap_px=round(nape_error,1), arch_gap_px=seam, passed=passed)

    draw = ImageDraw.Draw(image)
    if len(back)>1:
        draw.line(back, fill='#f8da49', width=2)
    draw.line((temple[0] - step*.25, ear[1], temple[0]+step*.17, ear[1]),fill='#45e442',width=2)
    draw.line((arch[0],band_y,arch[-1],band_y),fill='#ff33ae' if seam else '#45e442',width=2)
    for x,y in exposed:
        draw.point((x,y),fill='#ff667a')
    return data,image


def main():
    cli = argparse.ArgumentParser()
    cli.add_argument('directories', nargs='+', type=Path)
    cli.add_argument('--csv', type=Path)
    cli.add_argument('--board', type=Path)
    cli.add_argument('--assert-pass', action='store_true')
    args = cli.parse_args()
    results=[]; boards=defaultdict(list)
    for folder in args.directories:
        for renderer in ('blender','editor'):
            manifest=folder/f'{renderer}-hair-profiles.json'
            if not manifest.exists():
                continue
            for entry in json.loads(manifest.read_text())['results']:
                image=Image.open(folder/entry['path']).convert('RGB')
                if 'crop' in entry:
                    image=image.crop(entry['crop'])
                data, overlay=inspect(image,entry['landmarks'])
                keys={k:entry[k] for k in ('style','body','side')}
                results.append(dict(run=folder.name,renderer=renderer,**keys,**data))
                if args.board:
                    x,y=entry['landmarks']['ear']
                    cx=x*image.width if entry['landmarks']['temple'][0]>x else (1-x)*image.width
                    cy=y*image.height
                    radius=94 if renderer=='editor' else 128
                    tile=overlay.crop((int(cx)-radius,int(cy)-radius-38,int(cx)+radius,int(cy)+radius-38))
                    boards[(folder.name,renderer,entry['body'],entry['side'])].append((entry['style'],tile,data))
    if not results:
        cli.error('No avatar hair capture manifests')
    if args.csv:
        with args.csv.open('w',newline='') as f:
            writer=csv.DictWriter(f,fieldnames=list(results[0]))
            writer.writeheader(); writer.writerows(results)
    if args.board:
        cell=175; row_height=209
        board=Image.new('RGB',(178+cell*max(map(len,boards.values())),row_height*len(boards)), '#272e38')
        draw=ImageDraw.Draw(board)
        for j,((run,renderer,body,side),tiles) in enumerate(boards.items()):
            row=j*row_height
            draw.text((9,row+13),renderer,fill='#faf1dd')
            draw.text((9,row+31),run,fill='#faf1dd')
            draw.text((9,row+49),f'{body} / {side}',fill='#faf1dd')
            for i,(style,tile,data) in enumerate(tiles):
                x=178+i*cell
                board.paste(tile.resize((cell,cell),Image.Resampling.LANCZOS),(x,row+18))
                draw.text((x+6,row+4),style,fill='#faf1dd')
                label=(f"{data['sideburn_px']} px | {data['slope_deg']} deg | " +
                       ('PASS' if data['passed'] else 'FAIL'))
                draw.text((x+6,row+194),label,fill='#76e78e' if data['passed'] else '#ffa8a0')
        board.save(args.board)
    groups=defaultdict(list)
    for row in results:
        groups[row['run'],row['renderer']].append(row)
    for key,rows in groups.items():
        print(*key, sum(row['passed'] for row in rows), '/', len(rows), 'passed')
        for row in rows:
            if not row['passed']:
                print(' ',row['style'],row['body'],row['side'],*(row[k] for k in ('sideburn_px','skin_px','slope_deg','nape_gap_px','arch_gap_px')))
    if args.assert_pass and not all(row['passed'] for row in results):
        raise SystemExit(1)


if __name__=='__main__':
    main()
