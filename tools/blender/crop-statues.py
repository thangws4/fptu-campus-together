"""Make tight statue reference crops from the cubemap tour faces (Pillow)."""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2] / 'reference'
# Only include views where the same object is actually visible. The other cube
# faces mostly point away from it; a second crop of the same face is not a view.
VIEWS = {
    'the-thinker': [('the-thinker', 'left', (.244, .277, .352, .483))],
    'four-wise-monkeys': [('four-wise-monkeys', 'left', (.361, .521, .679, .747))],
    'self-made-man': [('self-made-man', 'front', (.382, .159, .492, .461))],
    'vuon-coc-tien-si': [('vuon-coc-tien-si', 'left', (.176, .366, .360, .664))],
}

for name, views in VIEWS.items():
    out = ROOT / 'crops' / name
    out.mkdir(parents=True, exist_ok=True)
    for scene, face, (l, t, r, b) in views:
        with Image.open(ROOT / 'panos' / scene / f'{face}.jpg') as image:
            w, h = image.size
            image.crop((round(l*w), round(t*h), round(r*w), round(b*h))).save(out / f'{scene}-{face}.jpg', quality=96)
