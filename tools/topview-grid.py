#!/usr/bin/env python3
"""Hi-res topview helper for digitizing landscape features.

The tour's level-5 topview is 9x9 tiles of 512 px (`topview_03_28/5/3/<row>_<col>.jpg`),
a 4608 px mosaic at ~0.127 m/px. `reference/osm/topview-fit.json` maps the 1024 px frame
to game meters, so mosaic px = frame px * 4.5.

  python3 tools/topview-grid.py crop X0 Y0 X1 Y1 [--scale S] [--step N] [--out PATH] [--no-overlay]
      Gridded crop in mosaic px (labels every 2*step) with the current hedge rows of
      src/world/landscape-layout.ts drawn in yellow (closed rows in orange).
  python3 tools/topview-grid.py togame U V [U V ...]   mosaic px -> game meters [x, z]
  python3 tools/topview-grid.py topx X Z [X Z ...]     game meters -> mosaic px
"""
import json, os, re, sys, urllib.request
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MOSAIC = os.path.join(ROOT, 'reference/topview/mosaic-4608.jpg')
TILES = os.path.join(ROOT, 'reference/topview/tiles')
SCALE = 4.5
fit = json.load(open(os.path.join(ROOT, 'reference/osm/topview-fit.json')))
(a, b, tx), (c, d, tz) = fit['matrix']
det = a * d - b * c


def togame(u, v):
    u, v = u / SCALE, v / SCALE
    return a * u + b * v + tx, c * u + d * v + tz


def topx(x, z):
    x, z = x - tx, z - tz
    return (d * x - b * z) / det * SCALE, (-c * x + a * z) / det * SCALE


def mosaic():
    if os.path.exists(MOSAIC):
        return Image.open(MOSAIC)
    os.makedirs(TILES, exist_ok=True)
    headers = {'User-Agent': 'Mozilla/5.0', 'Referer': 'https://viewdaihoc.fpt.edu.vn/fpt-ha-noi/'}
    out = Image.new('RGB', (4608, 4608))
    for row in range(9):
        for col in range(9):
            path = os.path.join(TILES, f'{row}_{col}.jpg')
            if not os.path.exists(path):
                url = f'https://viewdaihoc.fpt.edu.vn/fpt-ha-noi/Tour360data/topview_03_28/5/3/{row}_{col}.jpg'
                data = urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=30).read()
                open(path, 'wb').write(data)
            out.paste(Image.open(path), (col * 512, row * 512))
    out.save(MOSAIC, quality=90)
    return out


def hedges():
    src = open(os.path.join(ROOT, 'src/world/landscape-layout.ts')).read()
    for m in re.finditer(r"kind: 'hedge', id: '([^']+)', points: (\[\[.*?\]\]),(.*?)\}", src):
        yield m.group(1), json.loads(m.group(2)), 'closed: true' in m.group(3)


def crop(x0, y0, x1, y1, scale=1.0, step=50, out=None, overlay=True):
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
    im = mosaic().crop((x0, y0, x1, y1)).resize((int((x1 - x0) * scale), int((y1 - y0) * scale)))
    draw = ImageDraw.Draw(im, 'RGBA')
    px = lambda u, v: ((u - x0) * scale, (v - y0) * scale)
    for g in range((x0 // step + 1) * step, x1, step):
        major = g % (2 * step) == 0
        draw.line([px(g, y0), px(g, y1)], fill=(255, 255, 255, 110 if major else 40))
        if major:
            draw.text((px(g, y0)[0] + 2, 2), str(g), fill=(255, 255, 0), font=font, stroke_width=2, stroke_fill=(0, 0, 0))
    for g in range((y0 // step + 1) * step, y1, step):
        major = g % (2 * step) == 0
        draw.line([px(x0, g), px(x1, g)], fill=(255, 255, 255, 110 if major else 40))
        if major:
            draw.text((2, px(x0, g)[1] + 2), str(g), fill=(0, 255, 255), font=font, stroke_width=2, stroke_fill=(0, 0, 0))
    if overlay:
        for hid, pts, closed in hedges():
            line = [px(*topx(*p)) for p in pts] + ([px(*topx(*pts[0]))] if closed else [])
            draw.line(line, fill=(255, 140, 0, 230) if closed else (255, 230, 0, 230), width=max(2, int(3 * scale)))
            draw.text(line[0], hid, fill=(255, 255, 255), font=font, stroke_width=2, stroke_fill=(0, 0, 0))
    out = out or f'/tmp/topview-{x0}-{y0}-{x1}-{y1}.jpg'
    im.save(out, quality=90)
    print(out)


if __name__ == '__main__':
    cmd, *rest = sys.argv[1:]
    if cmd == 'crop':
        nums = [int(v) for v in rest[:4]]
        opts = dict(zip(rest[4::2], rest[5::2])) if '--no-overlay' not in rest else dict(zip([r for r in rest[4:] if r != '--no-overlay'][::2], [r for r in rest[4:] if r != '--no-overlay'][1::2]))
        crop(*nums, scale=float(opts.get('--scale', 1)), step=int(opts.get('--step', 50)), out=opts.get('--out'), overlay='--no-overlay' not in rest)
    elif cmd in ('togame', 'topx'):
        f = togame if cmd == 'togame' else topx
        vals = [float(v) for v in rest]
        for i in range(0, len(vals), 2):
            print(*(round(v, 2) for v in f(vals[i], vals[i + 1])))
