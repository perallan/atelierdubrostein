#!/usr/bin/env python3
"""Check static drafts, linked assets, FAQ parity, GA and soft-launch boundaries."""
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids = set()
        self.links = []
        self.images = []
        self.graphs = []
        self.meta = {}
        self.h1s = 0
        self.capture = None
        self.script = ''
        self.faq_id = None
        self.faq_part = None
        self.faqs = {}

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if 'id' in a:
            assert a['id'] not in self.ids, 'Duplicate ID: ' + a['id']
            self.ids.add(a['id'])
        if tag == 'meta':
            self.meta[a.get('name', a.get('property'))] = a.get('content')
        if tag == 'h1':
            self.h1s += 1
        if tag == 'a' and 'href' in a:
            self.links.append(a['href'])
        if tag == 'link' and 'href' in a:
            self.links.append(a['href'])
        if tag == 'script' and 'src' in a:
            self.links.append(a['src'])
        if tag == 'img' and 'src' in a:
            assert a.get('alt'), 'Missing image alternative text'
            assert a.get('width') and a.get('height'), 'Missing intrinsic image dimensions'
            self.images.append(a['src'])
        if tag == 'script' and a.get('type') == 'application/ld+json':
            self.capture = 'json'
            self.script = ''
        if tag == 'details' and a.get('id', '').startswith('faq-'):
            self.faq_id = a['id']
            self.faqs[self.faq_id] = {'question': '', 'answer': ''}
        if self.faq_id and tag in ('summary', 'p'):
            self.faq_part = 'question' if tag == 'summary' else 'answer'

    def handle_data(self, data):
        if self.capture == 'json':
            self.script += data
        if self.faq_id and self.faq_part:
            self.faqs[self.faq_id][self.faq_part] += data

    def handle_endtag(self, tag):
        if tag == 'script' and self.capture == 'json':
            self.graphs.extend(json.loads(self.script)['@graph'])
            self.capture = None
        if tag in ('summary', 'p'):
            self.faq_part = None
        if tag == 'details':
            self.faq_id = None


for slug in ('products', 'jersey-01', 'bib-01'):
    source = (ROOT / slug / 'index.html').read_text()
    page = Page()
    page.feed(source)
    assert page.h1s == 1, slug
    indexed = slug in ('products', 'jersey-01', 'bib-01')  # approved 14 December 2026
    assert page.meta['robots'] == ('index, follow' if indexed else 'noindex, follow'), slug
    assert page.meta['og:url'] == 'https://atelierdubrostein.no/' + slug + '/', slug
    assert 'G-H5M2D723YM' in source and 'googletagmanager.com/gtag/js' in source, slug
    assert "location.hostname === 'atelierdubrostein.no'" in source, 'Local analytics isolation'
    assert 'fonts.googleapis.com' not in source and 'fonts.gstatic.com' not in source, 'No third-party body font requests'
    assert page.meta['description'] and page.meta['twitter:card'] == 'summary_large_image', slug
    for link in page.links + page.images:
        parsed = urlsplit(link)
        if link.startswith('#'):
            assert parsed.fragment in page.ids, (slug, link)
        elif link.startswith('/'):
            path = ROOT / parsed.path.lstrip('/')
            assert path.exists(), (slug, link)
    for node in page.graphs:
        if node['@type'] == 'Product':
            assert not {'offers', 'aggregateRating', 'review', 'gtin', 'material'} & node.keys()
        if node['@type'] == 'FAQPage':
            assert len(node['mainEntity']) == len(page.faqs)
            for question in node['mainEntity']:
                faq = page.faqs[urlsplit(question['@id']).fragment]
                assert faq['question'] == question['name']
                assert faq['answer'] == question['acceptedAnswer']['text']
    assert (ROOT / slug / 'index.md').exists(), slug
    # The homepage links to the Collection 01 overview (approved 14 December 2026), not to each product.
    assert ('href="/' + slug + '/"' in (ROOT / 'index.html').read_text()) == (slug == 'products'), ('index.html', slug)
    for public in ('sitemap.xml', 'llms.txt'):
        listed = re.search(r'https://atelierdubrostein\.no/' + slug + r'/(?![\w-])', (ROOT / public).read_text()) is not None
        assert listed == indexed, (public, slug, 'listed' if listed else 'missing')
    if indexed:
        assert 'https://atelierdubrostein.no/' + slug + '/' in (ROOT / 'llms-full.txt').read_text(), ('llms-full.txt', slug)
    print('OK /' + slug + '/: links, assets, metadata, JSON-LD, FAQ parity, GA, ' + ('index' if indexed else 'noindex'))

sys.path.insert(0, str(ROOT / 'scripts'))
from site_entities import SITE_ENTITIES, SHARED_IDS, NAME
for relative in ('index.html', 'roads/index.html', 'products/index.html', 'jersey-01/index.html', 'bib-01/index.html'):
    graphs = [node for block in re.findall(r'<script type="application/ld\+json">(.*?)</script>', (ROOT / relative).read_text(), re.S) for node in json.loads(block)['@graph']]
    nodes = {node.get('@id'): node for node in graphs}
    assert len(nodes) == len(graphs), ('Duplicate @id', relative)
    for entity in SITE_ENTITIES:
        assert nodes.get(entity['@id']) == entity, ('Shared entity drift', relative, entity['@id'])
    for node in graphs:
        refs = re.findall(r"'@id': '([^']+)'", repr({k: v for k, v in node.items() if k != '@id'}))
        for ref in refs:
            if ref.startswith('https://atelierdubrostein.no/#'):
                assert ref in nodes, ('Unresolved shared reference', relative, ref)
assert NAME == 'ATELIER DU BROSTEIN' and 'ADB' in SITE_ENTITIES[0]['alternateName']
print('OK shared JSON-LD: Organization, Brand and WebSite identical on all public pages (' + ', '.join(sorted(SHARED_IDS)) + ')')

js = (ROOT / 'products/products.js').read_text()
tracking = js[js.index("track('product_feedback_submit'"):js.index('} catch {', js.index("track('product_feedback_submit'"))]
assert 'comment' not in tracking and 'request_id' not in tracking
print('OK feedback: free text and request ID excluded from GA payload')
manifest = json.loads((ROOT / 'manifest.webmanifest').read_text())
for icon in manifest['icons']:
    assert (ROOT / icon['src'].lstrip('/')).exists(), ('Manifest icon missing', icon['src'])
print('OK manifest: all ' + str(len(manifest['icons'])) + ' icons exist')
css = (ROOT / 'products/products.css').read_text()
assert '@import' not in css and '@font-face' not in css and 'fonts.googleapis.com' not in css
assert 'var(--font-body)' in css
assert "'IBM Plex Sans'" in (ROOT / 'typography.css').read_text()
for relative in ('styles.css', 'index.html', 'roads/index.html'):
    text = (ROOT / relative).read_text()
    assert 'fonts.googleapis.com' not in text and 'fonts.gstatic.com' not in text, ('Runtime Google Fonts request', relative)
for stylesheet in ('dm-sans.css', 'instrument-serif.css'):
    css = (ROOT / 'fonts' / stylesheet).read_text()
    for name in re.findall(r"url\('\./([^']+)'\)", css):
        assert (ROOT / 'fonts' / name).exists(), name
    assert all('/fonts/' + stylesheet in (ROOT / page).read_text() for page in ('index.html', 'roads/index.html')), stylesheet
for slug in ('products', 'jersey-01', 'bib-01'):
    assert '/fonts/ibm-plex-sans.css' in (ROOT / slug / 'index.html').read_text()
    assert '/tokens.css' in (ROOT / slug / 'index.html').read_text()
manifest = ROOT / 'fonts/manifest.json'
if manifest.exists():
    for font in json.loads(manifest.read_text())['files']:
        assert (ROOT / 'fonts' / font['filename']).read_bytes()[:4] == b'wOF2'
    print('OK fonts: IBM Plex Sans selected, local WOFF2 files present')
else:
    print('PENDING fonts: IBM Plex Sans selected; run npm run fonts:install to fetch local WOFF2 files')
