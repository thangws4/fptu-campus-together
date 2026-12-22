#!/usr/bin/env python3
"""Fit the Topview 1024x1024 down-face to the projected OSM campus."""
import json
from math import hypot, sqrt
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / 'reference' / 'osm'
# Pixel marks are centers of visible roofs, not geodetic survey marks.
ANCHORS = [
    ('Alpha', 550535266, 574, 918), ('Beta', 550535281, 594, 602),
    ('Delta', 1143860965, 695, 519), ('Epsilon', 1442851243, 697, 377),
    ('Gamma', 1143860954, 378, 269), ('Dom A', 550534422, 457, 606),
    ('Dom B', 550534423, 413, 676), ('Dom C', 550534429, 347, 632),
    ('Dom D', 550534430, 312, 691), ('Dom E', 550534425, 279, 369),
    ('Dom F', 550534424, 240, 434), ('Dom G', 1143860959, 215, 255),
    ('Dom H', 1143860960, 167, 320), ('Căng tin 1', 550534421, 420, 524),
    ('Căng tin 2', 1143860955, 310, 135),
]
features = {item['osm']: item for item in json.loads((ROOT / 'campus.json').read_text())['features']}
points = [(u, v, *features[f'way/{osm}']['center']) for _, osm, u, v in ANCHORS]
mu, mv, mx, mz = [sum(column) / len(points) for column in zip(*points)]
delta = [(u - mu, v - mv, x - mx, z - mz) for u, v, x, z in points]
denom = sum(u*u + v*v for u, v, _, _ in delta)
a = sum(u*x + v*z for u, v, x, z in delta) / denom
b = sum(v*x - u*z for u, v, x, z in delta) / denom
ox, oz = mx - a*mu - b*mv, mz + b*mu - a*mv

marks = []
for (name, osm, u, v), (_, _, x, z) in zip(ANCHORS, points):
    projected = [a*u + b*v + ox, -b*u + a*v + oz]
    marks.append({'name': name, 'osm': f'way/{osm}', 'pixel': [u, v], 'osmMeters': [x, z],
                  'fitMeters': [round(value, 3) for value in projected],
                  'errorMeters': round(hypot(x - projected[0], z - projected[1]), 3)})
rms = sqrt(sum(mark['errorMeters']**2 for mark in marks) / len(marks))
metadata = {'image': '../panos/topview/down.jpg', 'matrix': [[a, b, ox], [-b, a, oz]],
            'metersPerPixel': hypot(a, b), 'rmsMeters': round(rms, 3), 'anchors': marks}
(ROOT / 'topview-fit.json').write_text(json.dumps(metadata, ensure_ascii=False, indent=2) + '\n')
print(f"{len(marks)} mốc — {metadata['metersPerPixel']:.6f} m/px — RMS {rms:.3f} m — reference/osm/topview-fit.json")
