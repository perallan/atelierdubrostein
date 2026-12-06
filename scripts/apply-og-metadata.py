#!/usr/bin/env python3
"""Apply completed browser renders to all public HTML pages."""
import html
import re
from pathlib import Path
from social_images import rendered_image

ROOT = Path(__file__).resolve().parents[1]
for page_id, relative in [('home', 'index.html'), ('roads', 'roads/index.html'), ('products', 'products/index.html'), ('jersey-01', 'jersey-01/index.html'), ('bib-01', 'bib-01/index.html')]:
    image = rendered_image(page_id)
    if image is None:
        raise SystemExit('Render all OG images first with npm run og:render.')
    path = ROOT / relative
    source = path.read_text()
    tags = {'og:image': image['url'], 'og:image:type': image['mime'], 'og:image:width': str(image['width']), 'og:image:height': str(image['height']), 'og:image:alt': image['alt'], 'twitter:image': image['url'], 'twitter:image:alt': image['alt']}
    for key, value in tags.items():
        tag = f'<meta {("name" if key.startswith("twitter:") else "property")}="{key}" content="{html.escape(value, quote=True)}">'
        pattern = r'<meta\s+(?:name|property)="' + re.escape(key) + r'"[^>]*>'
        if re.search(pattern, source):
            source = re.sub(pattern, lambda _: tag, source)
        else:
            source = source.replace('</head>', '  ' + tag + '\n</head>', 1)
    path.write_text(source)
    print('Updated social metadata: /' + ('' if page_id == 'home' else page_id + '/'))
