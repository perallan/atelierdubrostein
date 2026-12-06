#!/usr/bin/env python3
"""Build real HTML/CSS artwork for the five public-page social previews."""
import html
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CARDS = [
    dict(id='home', route='/', title='Atelier du Brostein', css='home', eyebrow='Atelier du Brostein / Oslo, Norge', lines=['Fint tøy.', 'Stygt vær.'], description=['Sykkeltøy for landevei, brostein', 'og dårlig dømmekraft.'], photos=['roads/assets/arenberg-perspective-1600.webp'], photo_class='road', label='Fint tøy. Stygt vær.', alt='Atelier du Brostein. Fint tøy. Stygt vær. Sykkeltøy for landevei, brostein og dårlig dømmekraft, med et fotografi av Arenberg.'),
    dict(id='roads', route='/roads/', title='Roads / 001 — Four Days on the Stones', css='roads', eyebrow='Roads / 001 — Field notes', lines=['Four days', 'on the stones.'], description=['Flanders. Oudenaarde. Arenberg.', 'Ridden. Not staged.'], photos=['roads/assets/flanders-road-1600.webp'], photo_class='road', label='Belgium & France / November 2026', alt='Roads / 001. Four Days on the Stones, med ADBs eget fotografi av en brosteinsvei i Flandern.'),
    dict(id='products', route='/products/', title='Collection 01 — Jersey 01 & Bib 01', css='collection', eyebrow='Atelier du Brostein / Collection 01', lines=['Collection', '01.'], description=['Sykkeltøy for landevei, brostein', 'og dårlig dømmekraft.'], photos=['products/assets/jersey-front-1440.jpg', 'products/assets/bib-front-1440.jpg'], photo_class='pair', label='Jersey 01 + Bib 01 / Første prøver', alt='Collection 01 fra Atelier du Brostein. Jersey 01 og Bib 01 på produsentens fotografier av de første prøveplaggene.'),
    dict(id='jersey-01', route='/jersey-01/', title='Jersey 01 — Collection 01', css='product', eyebrow='Collection 01 / Sykkeltrøye', lines=['Jersey', '01.'], description=['Lange dager. Korte ermer.', 'Fint tøy. Stygt vær.'], photos=['products/assets/jersey-front-1440.jpg'], photo_class='', label='Brostein Charcoal / Prøveplagg', alt='Jersey 01 fra Atelier du Brostein. Lange dager. Korte ermer. Produsentens fotografi av den mørke kortermede trøyen.'),
    dict(id='bib-01', route='/bib-01/', title='Bib 01 — Collection 01', css='product', eyebrow='Collection 01 / Sykkelbukse med seler', lines=['Bib', '01.'], description=['Flere timer. Færre unnskyldninger.', 'Fint tøy. Stygt vær.'], photos=['products/assets/bib-front-1440.jpg'], photo_class='', label='Brostein Charcoal / Prøveplagg', alt='Bib 01 fra Atelier du Brostein. Flere timer. Færre unnskyldninger. Produsentens fotografi av den mørke sykkelbuksen med seler.'),
]
directory = ROOT / 'og/templates'
directory.mkdir(parents=True, exist_ok=True)
for card in CARDS:
    for source in card['photos']:
        assert (ROOT / source).is_file(), source
    photos = ''.join(f'<img src="/{source}" alt="" decoding="sync">' for source in card['photos'])
    lines = ''.join(f'<span{(" class=muted" if i else "")}>{html.escape(line)}</span>' for i, line in enumerate(card['lines']))
    description = ''.join(f'<span>{html.escape(line)}</span>' for line in card['description'])
    page = f'''<!doctype html><html lang="{('en' if card['id'] == 'roads' else 'nb')}"><head><meta charset="utf-8"><meta name="viewport" content="width=1200"><meta name="robots" content="noindex, nofollow"><title>{html.escape(card['title'])} / OG artwork</title><link rel="stylesheet" href="/og/og.css"></head><body><article class="card {card['css']}"><div class="photo {card['photo_class']}">{photos}</div><div class="brand">ATELIER DU<br>BROSTEIN<span class="period">.</span></div><div class="index">ADB / {('ROADS 001' if card['id'] == 'roads' else 'COLLECTION 01')}</div><div class="copy"><p class="eyebrow">{html.escape(card['eyebrow'])}</p><h1 data-fit>{lines}</h1><p class="description" data-fit>{description}</p></div><div class="rule"></div><div class="footer"><span>atelierdubrostein.no</span><span>{html.escape(card['label'])}</span></div></article></body></html>'''
    (directory / f'{card["id"]}.html').write_text(page, encoding='utf-8')
(directory / 'cards.json').write_text(json.dumps(CARDS, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
links = ''.join(f'<article><h2>{html.escape(card["title"])}</h2><a href="templates/{card["id"]}.html"><div class="frame"><iframe src="templates/{card["id"]}.html" title="{html.escape(card["title"])}" loading="lazy" tabindex="-1"></iframe></div></a><p><a href="templates/{card["id"]}.html">Åpne malen i full størrelse</a></p></article>' for card in CARDS)
gallery = '''<!doctype html><html lang="nb"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><meta name="viewport" content="width=device-width"><title>ADB / Delebilder</title><style>*{box-sizing:border-box}body{background:#101010;color:#eeede7;font:16px/1.5 Arial,Helvetica,sans-serif;margin:40px}h1{font:900 54px Impact,'Arial Narrow',Arial,sans-serif;text-transform:uppercase}h2{font-size:18px}p{color:#b3b2aa}a{color:inherit;text-underline-offset:4px}a:hover{text-decoration-thickness:2px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(330px,1fr));gap:36px;max-width:1300px}.frame{height:201.6px;overflow:hidden;width:384px;max-width:100%;border:1px solid #45453f}iframe{width:1200px;height:630px;border:0;transform:scale(.32);transform-origin:top left;pointer-events:none}@media(max-width:450px){body{margin:20px}main{grid-template-columns:1fr}.frame{height:170px}iframe{transform:scale(.27)}}</style></head><body><h1>Fem sider.<br>Fem førsteinntrykk.</h1><p>HTML/CSS-maler for delebilder / 1200 × 630 / Ingen analyseverktøy lastes her.</p><main>''' + links + '</main></body></html>'
(ROOT / 'og/index.html').write_text(gallery, encoding='utf-8')
print('Built 5 OG templates. Preview: http://127.0.0.1:4173/og/')
