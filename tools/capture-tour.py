#!/usr/bin/env python3
"""Rebuild the campus visual reference from the university's public krpano tour.

Run with Python 3 and Pillow: python3 tools/capture-tour.py
Each output is an undistorted 90° cubemap face assembled from the smallest
published multiresolution level's JPEG tiles (not a game texture).
"""

import argparse
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
import json
from pathlib import Path
import re
import unicodedata
from urllib.parse import urljoin
from urllib.request import Request, urlopen
from xml.etree import ElementTree as ET
from PIL import Image

ROOT = Path(__file__).resolve().parents[1] / 'reference'
TOUR = 'https://viewdaihoc.fpt.edu.vn/fpt-ha-noi/'
DATA = urljoin(TOUR, 'Tour360data/')
# Compatibility aliases for references already linked from the project.
LEGACY_SLUGS = {
    24: 'toan-canh-ben-ngoai', 27: 'toan-canh-ben-trong', 28: 'topview',
    15: 'duong-30m-tren-cao', 16: 'duong-30m', 12: 'cong-chinh',
    19: 'ho-sen', 22: 'ho-thien-nga', 21: 'ho-sung', 11: 'cau-meta',
    14: 'doi-tung', 13: 'doi-thong', 23: 'rung-truc',
    30: 'the-thinker', 18: 'four-wise-monkeys', 29: 'self-made-man', 31: 'vuon-coc-tien-si',
    50: 'alpha', 56: 'beta', 66: 'delta', 73: 'epsilon', 78: 'gamma',
    108: 'ktx-abcd', 110: 'ktx-efgh', 82: 'can-tin-1', 84: 'can-tin-2',
    92: 'khu-dich-vu', 86: 'highlands', 96: 'san-bong-1', 94: 'san-bong-2',
    97: 'san-bong-3-va-4', 98: 'bong-ro-bong-chuyen', 100: 'street-workout',
    102: 'vo-duong-1', 103: 'vo-duong-2', 104: 'vo-duong-3',
}
LEGACY_DOWN = {24, 27, 28, 15, 108, 110, 94, 96, 97, 98, 102, 103, 104}
# The ATM, the clinic's first viewpoint, and the laundry are photographed from outdoors.
OUTDOOR_VIEWPOINTS = {'pano81', 'pano88', 'pano111'}
BUILDINGS = {'Tòa Alpha', 'Tòa Beta', 'Tòa Delta', 'Tòa Epsilon', 'Tòa Gamma'}
GROUP_NAMES = {
    'Tổng quan': ('tong-quan', 'Campus overview'),
    'Khu dịch vụ': ('dich-vu', 'Campus services'),
    'Ký túc xá': ('ktx', 'Residence halls'),
    'Khu thể thao': ('the-thao', 'Sports facilities'),
}
# The publisher's English XML currently repeats the Vietnamese titles.
ENGLISH_LABELS = {
    'Toàn cảnh bên ngoài': 'Exterior panorama',
    'Toàn cảnh từ bên trong': 'Panorama from inside the campus',
    'Topview': 'Top view',
    'Đường 30m': '30-meter road',
    'Cổng soát vé xe': 'Vehicle ticket gate',
    'Hồ Sen': 'Lotus Lake',
    'Cầu Meta': 'Meta Bridge',
    'Vườn Cóc Tiến sĩ': 'PhD Toad Garden',
    'Hồ Thiên Nga': 'Swan Lake',
    'Đồi Tùng': 'Juniper Hill',
    'Đồi Thông': 'Pine Hill',
    'Hồ Súng': 'Water Lily Lake',
    'Rừng Trúc': 'Bamboo Grove',
    'Sảnh Penrose': 'Penrose Lobby',
    'Phòng tuyển sinh': 'Admissions Office',
    'Phòng dịch vụ sinh viên': 'Student Services Office',
    'Phòng tâm lý': 'Counseling Room',
    'Khu trưng bày linh vật': 'Mascot Exhibition',
    'Bảo tàng - Phòng truyền thống': 'Museum and Heritage Room',
    'Phòng họp lớn': 'Large Meeting Room',
    'Phòng học giật cấp': 'Tiered Classroom',
    'Phòng học điển hình 30 chỗ': 'Typical 30-seat Classroom',
    'Phòng học điển hình': 'Typical Classroom',
    'Phòng Studio': 'Studio',
    'Sảnh thiết kế đồ họa': 'Graphic Design Lobby',
    'Phòng học Thiết kế đồ họa': 'Graphic Design Classroom',
    'Phòng Lab 1': 'Lab 1',
    'Sảnh trống đồng': 'Bronze Drum Lobby',
    'Sảnh chính': 'Main Lobby',
    'Thư viện': 'Library',
    'Trung tâm khởi nghiệp & nghiên cứu': 'Entrepreneurship and Research Center',
    'Phòng thí nhiệm đổi mới & sáng tạo SAP': 'SAP Innovation and Creativity Lab',
    'Phòng học Nhạc cụ dân tộc': 'Traditional Instruments Classroom',
    'Phòng diễn án bộ môn Luật': 'Mock Courtroom',
    'Hội trường': 'Auditorium',
    'Siêu thị': 'Supermarket',
    'Phòng y tế': 'Clinic',
    'Phòng thiền': 'Meditation Room',
    'Khu giặt là': 'Laundry Area',
    'Street Work Out': 'Street Workout',
    'Sân bóng rỗ - bóng chuyền': 'Basketball and Volleyball Courts',
}
FACES = [
    ('front', 0, 0), ('right', 90, 0), ('back', 180, 0), ('left', -90, 0),
    ('up', 0, -90), ('down', 0, 90),
]


def slugify(title):
    text = unicodedata.normalize('NFKD', title.lower().replace('đ', 'd'))
    return re.sub('[^a-z0-9]+', '-', text.encode('ascii', 'ignore').decode()).strip('-')


def translate_title(title):
    for pattern, english in (
        (r'Tượng (.+)', r'\1 Statue'),
        (r'Trước tòa nhà (.+)', r'Outside \1 Building'),
        (r'Căn tin (\d+)', r'Canteen \1'),
        (r'Khu KTX ([A-Z-]+)', r'Residence Halls \1'),
        (r'Phòng (\d+) giường', r'\1-bed Room'),
        (r'Sân bóng đá (.+)', r'Football Field \1'),
        (r'Võ đường (\d+)', r'Martial Arts Pavilion \1'),
    ):
        match = re.fullmatch(pattern, title)
        if match:
            return match.expand(english)
    return ENGLISH_LABELS.get(title, title)


def is_interior(group, title):
    # Semi-open canteens and martial arts halls count as roofed interiors.
    if group in BUILDINGS:
        return not title.startswith('Trước tòa nhà ')
    if group == 'Ký túc xá':
        return not title.startswith('Khu KTX ')
    return group == 'Khu dịch vụ' or (group == 'Khu thể thao' and title.startswith('Võ đường '))


def download(url):
    request = Request(url, headers={'User-Agent': 'Mozilla/5.0', 'Referer': TOUR})
    with urlopen(request, timeout=25) as response:
        return response.read()


def capture_face(job):
    path, size, side, tiles, force = job
    if path.is_file() and not force:
        return
    try:
        output = Image.new('RGB', (size, size))
        for x, y, url in tiles:
            try:
                with Image.open(BytesIO(download(url))) as tile:
                    output.paste(tile, (x * side, y * side))
            except (OSError, ValueError) as error:
                return f'{url}: {error}'
        path.parent.mkdir(parents=True, exist_ok=True)
        transient = path.with_suffix('.tmp')
        output.save(transient, format='JPEG', quality=91, optimize=True)
        transient.replace(path)
    except OSError as error:
        return str(error)


def plan_face(image, level, view, path, force):
    size = int(level.get('tiledimagewidth'))
    side = int(image.get('tilesize'))
    base = int(image.get('baseindex'))
    count = (size + side - 1) // side
    pattern = urljoin(DATA, level.find(view).get('url').replace('%FIRSTXML%/', ''))
    tiles = [(x, y, pattern.replace('%u', str(x + base)).replace('%v', str(y + base)))
             for y in range(count) for x in range(count)]
    return pattern, (ROOT / path, size, side, tiles, force)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--force', action='store_true', help='redownload existing panorama JPEGs')
    args = parser.parse_args()
    ROOT.mkdir(parents=True, exist_ok=True)
    config_url = urljoin(DATA, 'Tour360.xml')
    guide_url = urljoin(DATA, 'pano/Images/FPTMC.gif')
    guide_path = ROOT / 'FPTMC.gif'
    with ThreadPoolExecutor(max_workers=12) as pool:
        config = pool.submit(download, config_url)
        translations = [pool.submit(download, urljoin(DATA, f'Tour360_messages_{lang}.xml'))
                        for lang in ('vi', 'en')]
        guide = pool.submit(download, guide_url) if not guide_path.is_file() else None
        xml = ET.fromstring(config.result())
        labels = {d.get('name'): d.text for result in translations
                  for d in ET.fromstring(result.result()).findall('data')}
        groups = {g.get('name'): labels.get('vi_' + g.get('titleid'), g.get('name'))
                  for g in xml.findall('panoramagroup')}
        scenes = xml.findall('scene')
        if not scenes:
            raise ValueError('Tour360.xml has no scenes')

        reserved = set(LEGACY_SLUGS.values())
        used = set()
        jobs = []
        records = []
        failures = []
        for scene in scenes:
            scene_id = scene.get('name')
            suffix = scene_id.removeprefix('pano')
            number = int(suffix) if suffix.isascii() and suffix.isdecimal() else None
            title_id = scene.get('titleid', scene_id + '_title')
            title_vi = labels.get('vi_' + title_id) or scene.get('title') or scene_id
            title_en = labels.get('en_' + title_id)
            if not title_en or title_en == title_vi:
                title_en = translate_title(title_vi)
            group_id = scene.get('group', '')
            group = groups.get(group_id, group_id)
            if group in BUILDINGS:
                building = group.split()[-1]
                prefix, group_en = slugify(building), f'{building} Building'
            else:
                building = None
                prefix, group_en = GROUP_NAMES.get(group, (slugify(group) or 'campus', group))
            interior = scene_id not in OUTDOOR_VIEWPOINTS and is_interior(group, title_vi)
            slug = LEGACY_SLUGS.get(number)
            if slug is None:
                slug = f'{prefix}-{slugify(title_vi) or scene_id}'
                if slug in used or slug in reserved:
                    slug = f'{slug}-{scene_id}'
            used.add(slug)
            location = None
            if scene.get('latitude') is not None:
                location = {'latitude': float(scene.get('latitude')), 'longitude': float(scene.get('longitude'))}
            record = {
                'name': title_vi, 'titleVi': title_vi, 'titleEn': title_en,
                'slug': slug, 'sceneId': scene_id, 'groupId': group_id, 'group': group,
                'groupEn': group_en, 'building': building, 'interior': interior,
                'sourceUrl': f'{TOUR}?s={scene_id}', 'location': location, 'files': [], 'views': [],
            }
            records.append(record)
            if interior or number not in LEGACY_SLUGS:
                faces = FACES
            else:
                # Keep every historical exterior face (some legacy scenes only had four).
                faces = FACES[:4] + ([FACES[-1]] if number in LEGACY_DOWN else [])
            image = scene.find("image[@type='CUBE'][@multires='true']")
            levels = image.findall('level') if image is not None else []
            if not levels:
                failures.append({'sceneId': scene_id, 'slug': slug,
                                 'reason': 'No tiled cubemap level in XML'})
                continue
            level = min(levels, key=lambda item: int(item.get('tiledimagewidth')))
            for face, yaw, pitch in faces:
                path = Path('panos') / slug / f'{face}.jpg'
                if level.find(face) is None:
                    failures.append({'sceneId': scene_id, 'slug': slug, 'face': face,
                                     'reason': 'Face is absent in the cubemap level'})
                    continue
                pattern, job = plan_face(image, level, face, path, args.force)
                view = {'file': path.as_posix(), 'face': face, 'yawDeg': yaw,
                        'pitchDeg': pitch, 'fovDeg': 90, 'tileUrlPattern': pattern}
                jobs.append((record, view, job))
        outcomes = pool.map(capture_face, (job for _, _, job in jobs))
        for index, ((record, view, _), error) in enumerate(zip(jobs, outcomes), start=1):
            if error is None:
                record['files'].append(view['file'])
                record['views'].append(view)
            else:
                failures.append({'sceneId': record['sceneId'], 'slug': record['slug'],
                                 'face': view['face'], 'reason': error})
            if index % 20 == 0:
                print(f'{index}/{len(jobs)} ảnh', flush=True)
        if guide is not None:
            guide_path.write_bytes(guide.result())

    failed_ids = {failure['sceneId'] for failure in failures}
    captured = len(records) - len(failed_ids)
    image_count = sum(len(record['files']) for record in records)
    manifest = {
        'tourUrl': TOUR, 'sceneXml': config_url,
        'tourGuideImage': {'file': guide_path.name, 'sourceUrl': guide_url},
        'xmlSceneCount': len(scenes), 'capturedSceneCount': captured,
        'imageCount': image_count, 'failures': failures, 'scenes': records,
    }
    temporary = ROOT / 'index.json.tmp'
    temporary.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    temporary.replace(ROOT / 'index.json')
    print(f'{captured}/{len(scenes)} cảnh — {image_count} ảnh JPG — reference/index.json')
    for failure in failures:
        print(f"{failure['sceneId']} ({failure['slug']}) {failure.get('face', '')}: {failure['reason']}")
    return int(bool(failures))


if __name__ == '__main__':
    raise SystemExit(main())
