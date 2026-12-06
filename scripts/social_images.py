"""Only reference completed, validated PNG renders in public metadata."""
import json
import struct
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://atelierdubrostein.no'


def rendered_image(page_id):
    path = ROOT / 'og/manifest.json'
    if not path.exists():
        return None
    manifest = json.loads(path.read_text())
    image = manifest['pages'][page_id]
    relative = Path(image['path'])
    if relative.is_absolute() or '..' in relative.parts:
        raise ValueError('Invalid OG image path')
    contents = (ROOT / relative).read_bytes()
    if contents[:8] != b'\x89PNG\r\n\x1a\n':
        raise ValueError('OG image must be a real PNG')
    dimensions = struct.unpack('>II', contents[16:24])
    if dimensions != (1200, 630):
        raise ValueError('OG image must be 1200 × 630')
    return dict(url=BASE + '/' + image['path'], alt=image['alt'], width=1200, height=630, mime='image/png')
