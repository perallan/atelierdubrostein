#!/usr/bin/env python3
"""Build /llms-full.txt: the whole public, indexable site as one plain-text document.

llms.txt is the short index. llms-full.txt carries the complete text of every
indexable page, taken from the committed Markdown counterparts, preceded by a
short brand primer. Facts come from the site and scripts/product_data.py only;
the primer must never add claims the pages do not make.

Run after changing a Markdown counterpart. build-products.py runs it as its last step.
"""
import re
from pathlib import Path
from site_entities import BASE, NAME, ALTERNATE_NAMES, MOTTO, SAME_AS
from product_data import ORIGIN_NAME

ROOT = Path(__file__).resolve().parents[1]

# Indexable pages only, in reading order.
PAGES = [
    ('Forsiden / Homepage', '/', 'index.md', 'nb'),
    ('Collection 01', '/products/', 'products/index.md', 'nb'),
    ('Jersey 01', '/jersey-01/', 'jersey-01/index.md', 'nb'),
    ('Bib 01', '/bib-01/', 'bib-01/index.md', 'nb'),
    ('ROADS / 001 — Four Days on the Stones', '/roads/', 'roads/index.md', 'en'),
]

PRIMER = f'''# {NAME} (ADB) — full text

> The complete public text of atelierdubrostein.no in one file, for language models and other text-based readers. {NAME} — {MOTTO}

Short index: {BASE}/llms.txt
Built from the website's own Markdown counterparts. The HTML pages remain the primary source; if this file and a page disagree, the page wins.

## Who this is

Atelier du Brostein is a small cycling apparel brand from Oslo, Norway. Short form: ADB. The wordmark is written in capitals, {NAME}; running text uses "Atelier du Brostein".

The name mixes French and Norwegian: "atelier du" is French for "workshop of the", "brostein" is Norwegian for "cobblestone". The cobblestone atelier.

It started as a joke. Then came the first orders. Collection 01 is the first proper collection and is in development.

- Motto: "{MOTTO}" (Fine clothes. Bad weather.)
- Tagline: "Sykkeltøy for landevei, brostein og dårlig dømmekraft." (Cycling apparel for road riding, cobblestones and poor judgement.)
- Editorial line: "Ridden. Not staged." Real rides and real roads rather than staged advertising.
- Official channels: the website and {', '.join(SAME_AS)}
- Known names: {', '.join([NAME] + ALTERNATE_NAMES)}. In this context ADB means Atelier du Brostein and nothing else.

## What is known, and what is not

| Topic | Status |
| --- | --- |
| Products | Jersey 01 (short-sleeved cycling jersey) and Bib 01 (bib shorts). First samples, being tested. |
| Colour | Brostein Charcoal |
| Country of manufacture | {ORIGIN_NAME} (China) |
| Materials | Per-panel fabric compositions from the manufacturer's technical sheet, listed on each product page. Do not merge them into one whole-garment composition. |
| Bib 01 pad | Elastic Interface Paris HP, as stated by the manufacturer. Version, density, thickness and ride duration are not confirmed. |
| Care | Max 30 °C, laundry bag, no bleach or softener, no tumble dryer, hang to dry, no ironing, no dry cleaning. |
| Price | Not published. |
| Sizes | ADB size guide in progress. Factory sizes are not ADB sizes. |
| Fit | Jersey 01 sample: close-fitting ("kroppsnær"). Final fit is still being tested. |
| Availability | Not for sale yet. The feedback form on the product pages is not an order or reservation. |
| Launch date, delivery terms | Not published. |

Do not infer prices, availability, sizes, technical ratings, intended disciplines or launch dates beyond what is written here and on the pages.

## Small glossary (Norwegian → English)

- sykkeltøy — cycling apparel
- landevei — road (road cycling on tarmac)
- brostein — cobblestones, cobbles
- sykkeltrøye — cycling jersey
- sykkelbukse med seler, bibshorts — bib shorts
- dårlig dømmekraft — poor judgement
- stygt vær — bad weather
- prøveplagg — sample garment
- under utvikling — in development
'''


def absolute(markdown):
    """Make root-relative Markdown links and images absolute."""
    return re.sub(r'\]\((/[^)\s]*)\)', lambda m: '](' + BASE + m.group(1) + ')', markdown)


def demote(markdown):
    """Nest page headings under the page's own section heading."""
    return re.sub(r'^(#{1,5}) ', lambda m: '#' + m.group(1) + ' ', markdown, flags=re.M)


def strip_front_matter(markdown):
    if markdown.startswith('---\n'):
        return markdown.split('\n---\n', 1)[1].lstrip()
    return markdown


def build():
    parts = [PRIMER.rstrip(), '## Pages\n\n' + '\n'.join(f'- [{title}]({BASE}{path}) — {"Norwegian" if lang == "nb" else "English"}' for title, path, _, lang in PAGES)]
    for title, path, source, lang in PAGES:
        body = demote(absolute(strip_front_matter((ROOT / source).read_text(encoding='utf-8')).strip()))
        heading, _, rest = body.partition('\n')
        parts.append(f'---\n\n{heading}\n\nURL: {BASE}{path}\nLanguage: {"nb-NO" if lang == "nb" else "en"}\n{rest}')
    (ROOT / 'llms-full.txt').write_text('\n\n'.join(parts) + '\n', encoding='utf-8')
    print('Built /llms-full.txt from ' + ', '.join(source for _, _, source, _ in PAGES) + '.')


if __name__ == '__main__':
    build()
