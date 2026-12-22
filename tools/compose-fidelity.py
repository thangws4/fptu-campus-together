#!/usr/bin/env python3
"""Build the documented 90° comparison sheets from private game captures."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import importlib.util
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree

from PIL import Image, ImageDraw, ImageFont

TOOLS = Path(__file__).resolve().parent
ROOT = TOOLS.parent
REFERENCE = ROOT / 'reference'
OUTPUT = ROOT / 'docs/screenshots/audit'
FACES = ('front', 'right', 'back', 'left', 'up', 'down')
LABELS = ('TRƯỚC', 'PHẢI', 'SAU', 'TRÁI', 'LÊN', 'XUỐNG')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('captures', type=Path, help='Directory written by capture-fidelity.mjs')
    parser.add_argument('scenes', nargs='*', help='Optional XML scene IDs or slugs')
    parser.add_argument('--before', type=Path, help='Baseline captures for scenes whose pose is identical')
    parser.add_argument('--down-cache', type=Path, help='Optional directory with downloaded down faces')
    args = parser.parse_args()
    tour = json.loads((REFERENCE / 'index.json').read_text())['scenes']
    selected = set(args.scenes)
    scenes = [s for s in tour if not selected or selected.intersection((s['sceneId'], s['slug']))]
    if not scenes:
        parser.error('Không có cảnh tour tương ứng')

    spec = importlib.util.spec_from_file_location('tour_capture', TOOLS / 'capture-tour.py')
    capture = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(capture)
    xml = {s.get('name'): s for s in ElementTree.parse(REFERENCE / '.tour.xml').getroot().findall('scene')}
    font_path = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
    with TemporaryDirectory(prefix='fidelity-down-') as tmp:
        cache = args.down_cache or Path(tmp)

        def prepare(s):
            slug = s['slug']
            for face in ('up', 'down'):
                path = cache / slug / f'{face}.jpg'
                if (REFERENCE / 'panos' / slug / f'{face}.jpg').is_file() or path.is_file():
                    continue
                image = xml[s['sceneId']].find('image')
                level = min(image.findall('level'), key=lambda node: int(node.get('tiledimagewidth')))
                _, job = capture.plan_face(image, level, face, str(path.resolve()), False)
                if failure := capture.capture_face(job):
                    raise RuntimeError(failure)

        with ThreadPoolExecutor(max_workers=8) as pool:
            list(pool.map(prepare, scenes))
        OUTPUT.mkdir(parents=True, exist_ok=True)
        for s in scenes:
            slug = s['slug']
            current = args.captures / slug
            pose = json.loads((current / 'pose.json').read_text())
            before = args.before / slug if args.before else None
            if before and json.loads((before / 'pose.json').read_text()) != pose:
                raise ValueError(f'{slug}: ảnh trước/sau không cùng tư thế camera')
            faces = FACES
            rows = 3 if before else 2
            side, title, labels, border = 320, 55, 21, 3
            canvas = Image.new('RGB', (len(faces) * (side + border) + border, title + rows * (side + labels + border)), '#151d29')
            draw = ImageDraw.Draw(canvas)
            big = ImageFont.truetype(font_path, 17)
            small = ImageFont.truetype(font_path, 13)
            draw.text((8, 4), f'{s["sceneId"]}  /  {s["titleVi"]}', font=big, fill='#eef1f4')
            draw.text((8, 29), f'12:00 trong game · FOV 90° · XYZ {pose["eye"]} m · Azimuth {pose["yaw"]:.1f}° · {pose["area"]}', font=small, fill='#b9ccda')
            for col, face in enumerate(faces):
                ref = REFERENCE / 'panos' / slug / f'{face}.jpg'
                if not ref.is_file():
                    ref = cache / slug / f'{face}.jpg'
                labeled = [('Tour FPT', ref)]
                if before:
                    labeled.append(('Game trước', before / f'{face}.png'))
                labeled.append(('Game sau' if before else 'Game', current / f'{face}.png'))
                for row, (caption, path) in enumerate(labeled):
                    x = border + col * (side + border)
                    y = title + row * (side + labels + border)
                    if caption == 'Game trước' and not path.is_file():
                        draw.text((x + 3, y + 1), f'{LABELS[col]} · không chụp trước', font=small, fill='#b9ccda')
                        continue
                    draw.text((x + 3, y + 1), f'{LABELS[col]} · {caption}', font=small, fill='white')
                    with Image.open(path) as image:
                        canvas.paste(image.convert('RGB').resize((side, side), Image.Resampling.LANCZOS), (x, y + labels))
            canvas.save(OUTPUT / f'{slug}.png', compress_level=2)
    print(f'Đã ghép {len(scenes)} cảnh: {OUTPUT.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
