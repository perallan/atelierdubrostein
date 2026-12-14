#!/usr/bin/env python3
"""Generate committed static product pages with matching HTML, FAQ JSON-LD and Markdown."""
import html
import hashlib
import json
import struct
from functools import lru_cache
from pathlib import Path
from label_artwork import build_artwork
from social_images import rendered_image
from product_data import TECH, TECH_SOURCE, CARE_STEPS, CARE_PENDING, CARE_ANSWER, ORIGIN_NAME
from site_entities import with_site_entities, BRAND_ID, ORGANIZATION_ID, WEBSITE_ID

ROOT = Path(__file__).resolve().parents[1]
build_artwork(ROOT / 'products/assets')
BASE = 'https://atelierdubrostein.no'
# Per Allan approved indexing of the two product pages on 14 December 2026.
# The Collection 01 overview stays noindex, follow until approved separately.
INDEXED = {'jersey-01', 'bib-01'}
PRODUCTS = [
    {
        'slug': 'jersey-01', 'name': 'Jersey 01', 'category': 'Sykkeltrøye',
        'headline': 'Lange dager.<br>Korte ermer.',
        'description': 'En mørk, kortermet sykkeltrøye fra Collection 01. Diskret foran. Tydelig bak. De første prøvene er her, og detaljene testes før første produksjon.',
        'hero': 'jersey-front', 'hero_alt': 'Prøven av Jersey 01 sett forfra på utstillingsdukke, med brystlogo og B på ermet.',
        'gallery': [
            ('jersey-back', 'Jersey 01 sett bakfra med rygglogo og lommer.', 'Rygg og lommer / Logoen på prøven justeres før produksjon.'),
            ('jersey-sleeve', 'Nærbilde av erme med B-logo og strukturert stoff.', 'Ermet / Struktur og en liten B.'),
            ('jersey-grip', 'Ermet brettet opp slik at innsiden av gripebåndet vises.', 'Ermegrep / Innsiden teller også.'),
            ('jersey-pockets', 'Baklommene på prøveplagget med B-logo og refleksdetalj.', 'Baklommer / Til det du tar med på tur.'),
            ('jersey-hem', 'Trøyas innside med paneler, sømmer og gripebånd i nederkant.', 'På innsiden / Paneler, sømmer og nederkant.'),
            ('jersey-front', 'Hele trøyas front på utstillingsdukke.', 'Front / Mørk trøye. Diskret identitet.'),
        ],
        'specs': [('Plagg', 'Kortermet sykkeltrøye'), ('Kolleksjon', 'Collection 01'), ('Farge', 'Brostein Charcoal'), ('Produksjonsland', ORIGIN_NAME), ('Detaljer på prøven', 'Gjennomgående glidelås, baklommer og grep i ermer og nederkant'), ('Glidelås', 'YKK'), ('Baklommer', 'Tre forsterkede baklommer'), ('Materialer per panel', 'Se materialoversikten nedenfor'), ('Endelige størrelser', 'Under arbeid – egen ADB-størrelsesguide kommer')],
        'test_note': 'Første erfaring fra Per Allan: Trøya holdt seg på plass under den første sykkeltesten. Videre testing skal si mer om passform og komfort over tid.',
        'specific_faq': ('Hvordan sitter trøya?', 'Prøven har en kroppsnær passform. Vi tester den på flere ryttere før vi fastsetter størrelsesguiden. Bilder av plagget i bruk og mål på testerne kommer etter hvert.'),
    },
    {
        'slug': 'bib-01', 'name': 'Bib 01', 'category': 'Sykkelbukse med seler',
        'headline': 'Flere timer.<br>Færre unnskyldninger.',
        'description': 'En mørk bibshorts fra Collection 01. Brede seler, et diskret uttrykk og oppmerksomhet på det som møter kroppen. Prøven er under testing.',
        'hero': 'bib-front', 'hero_alt': 'Prøven av Bib 01 på utstillingsdukke, med brede seler og diskret tekst langs låret.',
        'gallery': [
            ('bib-straps', 'Brede seler og et perforert ryggpanel på prøven.', 'Over skuldrene / Brede seler og perforert rygg.'),
            ('bib-grip', 'Benavslutningen brettet utover for å vise innsiden av gripebåndet.', 'Benavslutning / Et bredt gripebånd på innsiden.'),
            ('bib-pad', 'Biben vrengt for å vise padens form og ulike soner.', 'Paden / Elastic Interface Paris HP, oppgitt av produsenten.'),
            ('bib-logo', 'Nærbilde av Atelier du Brostein-teksten på bibens lår.', 'Identitet / En diskret signatur.'),
            ('bib-front', 'Bib 01 sett forfra og fra siden på utstillingsdukke.', 'Helheten / Første prøveplagg.'),
        ],
        'specs': [('Plagg', 'Kort sykkelbukse med seler'), ('Kolleksjon', 'Collection 01'), ('Farge', 'Brostein Charcoal'), ('Produksjonsland', ORIGIN_NAME), ('Detaljer på prøven', 'Brede seler, perforert ryggpanel og brede gripebånd ved lårene'), ('Pad', 'Elastic Interface Paris HP, oppgitt i produsentens tekniske ark'), ('Benavslutning', 'Sømløst gripebånd, oppgitt av produsenten'), ('Materialer per panel', 'Se materialoversikten nedenfor'), ('Endelige størrelser', 'Under arbeid – egen ADB-størrelsesguide kommer')],
        'test_note': 'Første erfaring fra Per Allan: Paden opplevdes svært komfortabel under den første sykkeltesten. Komfort på lengre turer og selene testes videre.',
        'specific_faq': ('Hvilken pad er det i biben?', 'Produsentens tekniske ark oppgir Elastic Interface Paris HP i prøven. Versjon, skumtetthet, tykkelse og dokumentert turlengde er ikke avklart. Vi publiserer ikke et bestemt antall timer uten dokumentasjon.'),
    },
]


def esc(value):
    return html.escape(str(value), quote=True)


@lru_cache(maxsize=None)
def asset_url(path):
    fingerprint = hashlib.sha256((ROOT / path).read_bytes()).hexdigest()[:12]
    return '/' + path + '?v=' + fingerprint


def arrow(direction='right'):
    return f'<svg class="adb-arrow adb-arrow--{direction}" viewBox="0 0 32 24" aria-hidden="true" focusable="false"><use href="/icons.svg#arrow"></use></svg>'


def text_link(href, label, direction='down', extra_class=''):
    return f'<a class="adb-link {extra_class}" href="{esc(href)}"><span class="adb-link__label">{esc(label)}</span>{arrow(direction)}</a>'


def document_preview(filename, alt, caption, image_id, width, height):
    if not (ROOT / 'products/assets' / filename).exists():
        return ''
    source = asset_url('products/assets/' + filename)
    return f'<figure class="document-preview"><button class="photo-button" type="button" data-photo="{source}" data-photo-theme="paper" data-image-id="{image_id}" aria-label="Forstørr: {esc(alt)}"><img src="{source}" alt="{esc(alt)}" width="{width}" height="{height}" loading="lazy" decoding="async"></button><figcaption>{esc(caption)}</figcaption></figure>'


def documentation(product):
    care = document_preview(f'adb-care-label-{product["slug"]}.svg', f'Foreløpig vaskelappdesign for {product["name"]} med panelsammensetning fra produsenten. Størrelsesmerking er ikke fastsatt.', f'{product["name"]} / Foreløpig utforming – oppdateres fortløpende.', 'care-label-draft', 480, 840)
    hangtag = document_preview('adb-hangtags-draft.svg', 'Designskisse av forsiden og baksiden på den svarte hangtagen for Collection 01.', 'Collection 01 / Forside og bakside / Foreløpig utforming.', 'hangtag-draft', 800, 620)
    return f'''<section class="section light" id="dokumentasjon" aria-labelledby="docs-title"><div class="section-head"><div><p class="eyebrow">03 / Materialer, vask &amp; merking</p><h2 id="docs-title">Også det med liten skrift.</h2></div><p>Fra merket i nakken til lappen som følger med. Vi utvikler vår egen merking for Collection 01, og viser arbeidet underveis.</p></div><div class="document-grid"><article class="document"><span class="status">01 / På innsiden</span><h3>Vaskelappen</h3>{care}<p>Designskisse for {product["name"]} med panelsammensetning og skriftlige vaskeråd fra produsentens tekniske ark. Vaskerådene er oppdatert etter produsentens svar. Størrelsesmerking og endelig etikettutforming må ferdigstilles før produksjon.</p></article><article class="document"><span class="status">02 / Førsteinntrykket</span><h3>Hangtagen</h3>{hangtag}<p>Atelieret på forsiden. Produkt, størrelse og nettadresse på baksiden. Her vist med L som eksempel på størrelsesmerking.</p></article></div><div class="document-footnote"><p>Foreløpig utforming – oppdateres fortløpende. Designutkast – ikke godkjent for produksjon. Opplysningene om materialer, 30 °C vask og produksjonsland er avklart; selve merkingen er ikke ferdigstilt.</p><p>Paneldata er hentet fra produsentens tekniske ark av 7. desember 2026. Maks 30 °C, vaskepose, ingen bleking, tørketrommel eller stryking; heng til lufttørking. Skal ikke renses.</p></div></section>'''


def technical_details(product):
    panels = ''.join(f'<div><dt>{esc(panel)}</dt><dd>{esc(fabric)} · {esc(composition)} · {weight} g/m²</dd></div>' for panel, fabric, composition, weight in TECH[product['slug']]['panels'])
    steps = ''.join(f'<li>{esc(step)}</li>' for step in CARE_STEPS)
    return f'<h3>Materialer per panel</h3><dl class="specs">{panels}</dl><p class="small">{esc(TECH_SOURCE)} Stoffvektene gjelder stoffet, ikke hele plagget. Separate gripebånd er ikke spesifisert.</p><h3>Vask og stell</h3><ul>{steps}</ul><p class="small">{esc(CARE_PENDING)}</p>'


def technical_markdown(product):
    panels = '\n'.join(f'- {panel}: {fabric}; {composition}; {weight} g/m².' for panel, fabric, composition, weight in TECH[product['slug']]['panels'])
    return '\n\n## Materialer per panel\n\n' + panels + '\n\n' + TECH_SOURCE + ' Stoffvektene gjelder stoffet, ikke hele plagget. Separate gripebånd er ikke spesifisert.\n\n## Vaskeråd fra produsenten\n\n' + '\n'.join('- ' + step for step in CARE_STEPS) + '\n\n' + CARE_PENDING


@lru_cache(maxsize=None)
def image_size(name, size):
    # Read JPEG SOF dimensions without an imaging dependency or platform tools.
    with (ROOT / 'products/assets' / f'{name}-{size}.jpg').open('rb') as stream:
        assert stream.read(2) == b'\xff\xd8'
        while True:
            assert stream.read(1) == b'\xff'
            marker = stream.read(1)[0]
            while marker == 255:
                marker = stream.read(1)[0]
            length = struct.unpack('>H', stream.read(2))[0]
            segment = stream.read(length - 2)
            if marker in (0xc0, 0xc1, 0xc2):
                height, width = struct.unpack('>HH', segment[1:5])
                return width, height


def photo(name, alt, hero=False):
    width, height = image_size(name, 1440)
    small_width, _ = image_size(name, 720)
    sizes = '(max-width: 800px) 100vw, 50vw' if hero else '(max-width: 400px) 88vw, (max-width: 800px) 43vw, 29vw'
    loading = 'fetchpriority="high"' if hero else 'loading="lazy"'
    return f'<img src="/products/assets/{name}-1440.jpg" srcset="/products/assets/{name}-720.jpg {small_width}w, /products/assets/{name}-1440.jpg {width}w" sizes="{sizes}" width="{width}" height="{height}" alt="{esc(alt)}" {loading} decoding="async">'


def head(slug, title, description, image, graph):
    url = f'{BASE}/{slug}/'
    dimensions = image_size(image, 1440)
    social = rendered_image(slug) or dict(url=f'{BASE}/products/assets/{image}-1440.jpg', alt=title + ' – prøve fra Collection 01', width=dimensions[0], height=dimensions[1], mime='image/jpeg')
    structured_data = json.dumps({'@context': 'https://schema.org', '@graph': with_site_entities(graph)}, ensure_ascii=False).replace('<', '\\u003c')
    return f'''<!doctype html>
<html lang="nb">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>{esc(title)} | Atelier du Brostein</title>
  <meta name="description" content="{esc(description)}">
  <meta name="robots" content="{'index, follow' if slug in INDEXED else 'noindex, follow'}">
  <meta name="theme-color" content="#101010">
  <link rel="canonical" href="{url}">
  <link rel="alternate" type="text/markdown" href="{url}index.md" title="Siden som Markdown">
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" href="/icon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="manifest" href="/manifest.webmanifest">
  <link rel="stylesheet" href="{asset_url('fonts/ibm-plex-sans.css')}">
  <link rel="stylesheet" href="{asset_url('typography.css')}">
  <link rel="stylesheet" href="{asset_url('tokens.css')}">
  <link rel="stylesheet" href="{asset_url('products/products.css')}">
  <link rel="stylesheet" href="{asset_url('interactions.css')}">
  <link rel="stylesheet" href="{asset_url('navigation.css')}">
  <script src="{asset_url('navigation.js')}" defer></script>
  <link rel="stylesheet" href="{asset_url('leave.css')}">
  <script src="{asset_url('leave.js')}" defer></script>
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Atelier du Brostein">
  <meta property="og:title" content="{esc(title)}">
  <meta property="og:description" content="{esc(description)}">
  <meta property="og:url" content="{url}">
  <meta property="og:locale" content="nb_NO">
  <meta property="og:image" content="{social['url']}">
  <meta property="og:image:type" content="{social['mime']}">
  <meta property="og:image:width" content="{social['width']}">
  <meta property="og:image:height" content="{social['height']}">
  <meta property="og:image:alt" content="{esc(social['alt'])}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{esc(title)}">
  <meta name="twitter:description" content="{esc(description)}">
  <meta name="twitter:image" content="{social['url']}">
  <meta name="twitter:image:alt" content="{esc(social['alt'])}">
  <script type="application/ld+json">{structured_data}</script>
  <!-- Existing site GA4 property; local previews queue calls without sending data. -->
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag() {{ dataLayer.push(arguments); }}
    gtag('js', new Date());
    gtag('config', 'G-H5M2D723YM', {{
      page_location: location.origin + location.pathname,
      page_referrer: document.referrer.split('?')[0].split('#')[0]
    }});
    if (location.hostname === 'atelierdubrostein.no' || location.hostname === 'www.atelierdubrostein.no') {{
      const tag = document.createElement('script');
      tag.async = true;
      tag.src = 'https://www.googletagmanager.com/gtag/js?id=G-H5M2D723YM';
      document.head.append(tag);
    }}
  </script>
</head>'''


def header(slug):
    links = ''
    for p in PRODUCTS:
        current = ' aria-current="page"' if slug == p['slug'] else ''
        links += f'<a href="/{p["slug"]}/"{current}>{p["name"]}</a>'
    return f'''<a class="skip" href="#main">Hopp til innhold</a>
<header class="masthead"><a class="brand" href="/" aria-label="Atelier du Brostein – forsiden">ATELIER DU<br>BROSTEIN.</a><nav aria-label="Collection 01">{links}</nav></header>
<p class="draft">COLLECTION 01 / Forhåndsvisning · Prøveplagg under testing · Pris kommer senere</p>'''


def footer():
    return '<footer><span>© 2026 Atelier du Brostein (ADB)</span><a href="/products/">Collection 01</a><a href="mailto:atelier@atelierdubrostein.no">atelier@atelierdubrostein.no</a>' + text_link('https://www.instagram.com/atelierdubrostein/', 'Instagram', 'diagonal') + '</footer>'


def options(name, label, values):
    return f'<label class="form-field"><span>{label}</span><span class="select-control"><select name="{name}"><option value="">Velg hvis du vil</option>' + ''.join(f'<option value="{value}">{text}</option>' for value, text in values) + '</select>' + arrow('down') + '</span></label>'


def feedback():
    fields = options('usual_size', 'Vanlig størrelse i sykkeltøy', [(s, s) for s in ('XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL')] + [('unsure', 'Vet ikke')])
    fields += options('fit_preference', 'Passformen du foretrekker', [('race', 'Tett / race'), ('regular', 'Kroppsnær med litt rom'), ('relaxed', 'Romsligere'), ('unsure', 'Vet ikke')])
    fields += options('purchase_intent', 'Kunne du tenke deg å kjøpe dette?', [('likely', 'Ja, hvis pris og passform passer'), ('maybe', 'Kanskje – vil vite mer'), ('unlikely', 'Lite sannsynlig'), ('no', 'Nei')])
    fields += options('hesitation', 'Hva trenger du mest å vite før du bestemmer deg?', [('price', 'Pris'), ('sizing', 'Størrelse og passform'), ('materials', 'Materialer og kvalitet'), ('testing', 'Erfaringer fra testing'), ('delivery', 'Når det kan leveres'), ('nothing', 'Ingenting spesielt'), ('other', 'Noe annet')])
    return f'''<section class="section" id="interesse" aria-labelledby="feedback-title">
<div class="feedback-layout"><div><p class="eyebrow">Din mening / Ingen kjøpsplikt</p><h2 id="feedback-title">Hva tenker du?</h2><p class="intro-copy">Første kolleksjon blir liten. Din mening hjelper oss med både plaggene og hvilke størrelser vi skal lage.</p><p class="small">Vi ber ikke om navn, e-post eller innlogging. Ett valg er nok. Pris er ikke fastsatt, så kjøpsinteresse er helt uforpliktende.</p></div>
<div><form data-feedback-form hidden>
<fieldset><legend>Hva synes du om produktet?</legend><div class="choices">
<label class="choice"><input type="radio" name="reaction" value="like" required><span>Liker</span></label>
<label class="choice"><input type="radio" name="reaction" value="unsure"><span>Usikker</span></label>
<label class="choice"><input type="radio" name="reaction" value="not_for_me"><span>Ikke for meg</span></label>
</div></fieldset>
<fieldset class="optional-fields"><legend>Størrelse og flere innspill <span class="small">Helt frivillig</span></legend><p class="small">Svar gjerne på det du vil. Send-knappen sender hele skjemaet samlet.</p>{fields}
<label class="form-field"><span>Noe vi bør vite? <span class="small">Maks 500 tegn</span></span><textarea name="comment" maxlength="500" rows="3" aria-describedby="comment-help"></textarea></label><p class="small" id="comment-help">Unngå navn, kontaktopplysninger og andre personlige opplysninger.</p></fieldset>
<div class="trap" aria-hidden="true"><label>La dette feltet stå tomt<input name="website" tabindex="-1" autocomplete="off"></label></div>
<button class="button" type="submit">Send anonymt</button><p class="form-status" data-form-status role="status" aria-live="polite"></p>
<p class="small" style="margin-top:18px">Svarene brukes til å utvikle Collection 01. Kommentarer publiseres ikke automatisk. Vi lagrer ikke IP-adresse med svaret. Bruken av nettstedet måles med Google Analytics; kommentaren sendes ikke dit.</p>
</form><noscript><p>Skjemaet trenger JavaScript. Du kan også sende oss dine tanker på <a href="mailto:atelier@atelierdubrostein.no">e-post</a>.</p></noscript><p class="small">Vil du ha svar eller beskjed når plagget er klart? <a data-track="product_contact_click" id="contact" href="mailto:atelier@atelierdubrostein.no?subject=Collection%2001">Send oss en e-post</a>.</p></div></div></section>'''


for p in PRODUCTS:
    slug, name = p['slug'], p['name']
    url = f'{BASE}/{slug}/'
    faqs = [
        ('Kan jeg kjøpe dette nå?', 'Ikke ennå. Collection 01 er under utvikling, og vi samler erfaringer og interesse før første produksjon. Skjemaet på siden er ikke en bestilling eller reservasjon.'),
        ('Hva vil det koste?', 'Prisen kommer senere. Når vi spør om kjøpsinteresse nå, gjelder det med forbehold om pris og passform.'),
        ('Hvordan velger jeg størrelse?', 'En egen ADB-størrelsesguide er under arbeid. Oppgi gjerne størrelsen du vanligvis bruker i sykkeltøy i skjemaet. Dette er ikke et bindende størrelsesvalg.'),
        p['specific_faq'],
        ('Hvordan skal plagget vaskes?', CARE_ANSWER),
        ('Viser bildene det ferdige produktet?', 'Bildene viser de første prøveplaggene fotografert hos produsenten. Merking og enkelte detaljer kan bli justert før produksjon. Bilder fra bruk kommer etter hvert.'),
        ('Er tilbakemeldingen anonym?', 'Du trenger ikke oppgi navn, e-post eller logge inn. Vi lagrer ikke IP-adresse med svaret. Unngå personlige opplysninger i kommentaren. Nettstedet bruker Google Analytics, men friteksten sendes ikke til analyseverktøyet.'),
    ]
    graph = [
        {'@type': 'WebPage', '@id': url + '#webpage', 'url': url, 'name': name + ' – ' + p['category'], 'inLanguage': 'nb-NO', 'isPartOf': {'@id': WEBSITE_ID}, 'mainEntity': {'@id': url + '#product'}, 'hasPart': {'@id': url + '#faq'}, 'breadcrumb': {'@id': url + '#breadcrumbs'}},
        {'@type': 'Product', '@id': url + '#product', 'name': name, 'url': url, 'description': p['description'], 'category': p['category'], 'color': 'Brostein Charcoal', 'countryOfOrigin': {'@type': 'Country', 'name': ORIGIN_NAME}, 'brand': {'@id': BRAND_ID}, 'image': [f'{BASE}/products/assets/{p["hero"]}-1440.jpg']},
        {'@type': 'BreadcrumbList', '@id': url + '#breadcrumbs', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Atelier du Brostein', 'item': BASE + '/'},
            {'@type': 'ListItem', 'position': 2, 'name': 'Collection 01', 'item': BASE + '/products/'},
            {'@type': 'ListItem', 'position': 3, 'name': name, 'item': url}]},
        {'@type': 'FAQPage', '@id': url + '#faq', 'url': url + '#faq', 'isPartOf': {'@id': url + '#webpage'}, 'about': {'@id': url + '#product'}, 'mainEntity': [
            {'@type': 'Question', '@id': url + f'#faq-{i}', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for i, (q, a) in enumerate(faqs, 1)]},
    ]
    gallery = ''.join(f'<figure><button class="photo-button" type="button" data-photo="/products/assets/{asset}-1440.jpg" data-image-id="{asset}" aria-label="Forstørr: {esc(alt)}">{photo(asset, alt)}</button><figcaption>{esc(caption)}</figcaption></figure>' for asset, alt, caption in p['gallery'])
    specs = ''.join(f'<div><dt>{esc(k)}</dt><dd>{esc(v)}</dd></div>' for k, v in p['specs'])
    faq_html = ''.join(f'<details id="faq-{i}" data-track="product_faq_open"><summary>{esc(q)}</summary><p>{esc(a)}</p></details>' for i, (q, a) in enumerate(faqs, 1))
    other = next(item for item in PRODUCTS if item != p)
    content = head(slug, name + ' – ' + p['category'] + ' / Collection 01', p['description'], p['hero'], graph)
    content += f'''<body class="page-products" data-product="{slug}">{header(slug)}
<main id="main"><section class="hero" aria-labelledby="product-name"><div class="intro"><p class="eyebrow"><a href="/products/">Collection 01</a> / {p['category']}</p><h1 id="product-name">{name.split()[0]}<span>01.</span></h1><p class="lead">{p['headline']}</p><p class="intro-copy">{p['description']}</p><div class="actions"><a class="button" href="#interesse" data-track="product_interest_click" id="hero-interest">Si hva du synes</a>{text_link("#detaljer", "Se detaljene")}</div><p class="small">Pris kommer senere / Under utvikling</p></div><figure class="hero-figure">{photo(p['hero'], p['hero_alt'], True)}<figcaption>Prøveplagg / Produsentens bilde / Endelige detaljer kan avvike</figcaption></figure></section>
<nav class="section-nav" aria-label="På denne siden"><a href="#detaljer">Detaljer</a><a href="#passform">Passform</a><a href="#dokumentasjon">Materialer &amp; vask</a><a href="#testnotater">Testnotater</a><a href="#faq">Spørsmål &amp; svar</a></nav>
<section class="section" id="detaljer" aria-labelledby="details-title"><div class="section-head"><div><p class="eyebrow">01 / Detaljene</p><h2 id="details-title">Se litt nærmere.</h2></div><p>De første prøvene er her. Dette er detaljene vi jobber videre med. Trykk på bildene for å se dem større.</p></div><div class="gallery">{gallery}</div><dl class="specs" style="margin-top:40px">{specs}</dl>{technical_details(p)}</section>
<section class="section" id="passform" aria-labelledby="fit-title"><div class="section-head"><div><p class="eyebrow">02 / Passform &amp; størrelser</p><h2 id="fit-title">Riktig på kroppen.</h2></div><p>Størrelsen på lappen skal gi mening. Vi tester prøvene på flere ryttere og lager en egen størrelsesguide med tydelige mål.</p></div><details id="size-guide" data-track="size_guide_view"><summary>Størrelsesguide / Under arbeid</summary><p>Vi fastsetter ADB-størrelsene etter måling og testing. Fabrikkens størrelsesmerking er ikke den endelige ADB-guiden. Her kommer kroppsmål, plaggmål og forklaring på hvordan du måler.</p><p>Inntil da: Fortell oss gjerne hvilken størrelse du vanligvis bruker i sykkeltøy. Det hjelper oss å planlegge første bestilling.</p></details><p class="small" style="margin-top:22px">{text_link("#interesse", "Del størrelsen du vanligvis bruker")}</p></section>
{documentation(p)}
<section class="section" id="testnotater" aria-labelledby="test-title"><div class="field-note"><p class="eyebrow">04 / Fra sykkelen</p><h2 id="test-title">Ridden. Not staged.</h2><p>{p['test_note']}</p><p class="small">Per Allan / Grunnlegger av ADB / Førsteinntrykk fra prøveplagget, desember 2026.</p><p class="small">Bilder og flere erfaringer fra bruk kommer etter hvert. Allan og vennene hans tar med klærne på sykkeltur til Torrox fra 15. desember. Testnotater legges til når vi har dem.</p></div></section>
<section class="section" id="faq" aria-labelledby="faq-title"><div class="section-head"><div><p class="eyebrow">05 / Før du bestemmer deg</p><h2 id="faq-title">Godt spørsmål.</h2></div><p>Det vi vet nå, og det vi fortsatt jobber med å avklare.</p></div><div class="faq">{faq_html}</div></section>
{feedback()}<aside class="section sibling" aria-label="Det andre plagget"><div><p class="eyebrow">Resten av Collection 01</p>{text_link('/' + other['slug'] + '/', other['name'], 'diagonal')}</div><p class="small">Sykkeltøy for landevei, brostein<br>og dårlig dømmekraft.</p></aside></main>
{footer()}<dialog class="lightbox" aria-label="Forstørret produktbilde"><button class="close" type="button" autofocus>Lukk ✕</button><img alt=""><p data-lightbox-caption></p></dialog><script src="{asset_url('products/products.js')}" defer></script></body></html>'''
    directory = ROOT / slug
    directory.mkdir(exist_ok=True)
    (directory / 'index.html').write_text(content, encoding='utf-8')
    markdown = f'# {name}\n\nCollection 01 / Forhåndsvisning. Pris kommer senere.\n\n{p["description"]}\n\n'
    markdown += '## Produktopplysninger\n\n' + '\n'.join(f'- {k}: {v}' for k, v in p['specs'])
    markdown += technical_markdown(p)
    markdown += '\n\n## Passform og størrelser\n\nEgen ADB-størrelsesguide er under arbeid. Fabrikkstørrelser er ikke endelige ADB-størrelser.\n\n## Materialer, vask og merking\n\nForeløpig utforming – oppdateres fortløpende. Designutkast – ikke godkjent for produksjon. Opplysningene om materialer, 30 °C vask og produksjonsland er avklart; selve merkingen er ikke ferdigstilt. Paneldata og skriftlige vaskeråd kommer fra produsentens tekniske ark av 7. desember 2026. Vaskeråd er bekreftet i produsentens oppfølgingssvar 7. desember 2026. ADB-størrelsesmerking og endelig produksjonsetikett gjenstår. Produksjonsland: Kina. Hangtagen viser L kun som et eksempel.\n\n![Foreløpig vaskelappdesign](/products/assets/adb-care-label-' + p['slug'] + '.svg)\n\n![Foreløpig hangtag-design for Collection 01, forside og bakside](/products/assets/adb-hangtags-draft.svg)\n\n## Testnotater\n\n' + p['test_note'] + '\n\nPer Allan, grunnlegger av ADB. Førsteinntrykk, desember 2026. Flere erfaringer og bilder fra bruk kommer etter hvert.\n\n## Spørsmål og svar\n\n'
    markdown += '\n\n'.join(f'### {q}\n\n{a}' for q, a in faqs)
    markdown += f'\n\n## Din mening\n\nPå [produktsiden]({url}#interesse) kan du gi en kort tilbakemelding uten navn, e-post eller innlogging. Vanlig størrelse, passform, kjøpsinteresse, usikkerhet og kommentar er frivillig. Unngå personlige opplysninger i kommentaren.\n'
    (directory / 'index.md').write_text(markdown, encoding='utf-8')

url = BASE + '/products/'
graph = [
    {'@type': 'CollectionPage', '@id': url + '#webpage', 'url': url, 'name': 'Collection 01 – Atelier du Brostein', 'inLanguage': 'nb-NO', 'isPartOf': {'@id': WEBSITE_ID}, 'about': {'@id': ORGANIZATION_ID}, 'mainEntity': {'@id': url + '#products'}},
    {'@type': 'ItemList', '@id': url + '#products', 'itemListElement': [{'@type': 'ListItem', 'position': i, 'name': p['name'], 'url': f'{BASE}/{p["slug"]}/'} for i, p in enumerate(PRODUCTS, 1)]},
]
content = head('products', 'Collection 01 – Jersey 01 & Bib 01', 'Sykkeltøy for landevei, brostein og dårlig dømmekraft. Se de første prøvene av Jersey 01 og Bib 01, og vær med på å forme Collection 01.', 'jersey-front', graph)
cards = ''.join(f'''<article class="product-card"><a href="/{p['slug']}/" data-product-link="{p['slug']}"><div class="card-photo">{photo(p['hero'], p['hero_alt'], True)}</div><div class="card-copy"><p class="eyebrow">Collection 01 / {p['category']}</p><h2>{p['name']}{arrow('diagonal')}</h2><p>{p['description']}</p><span class="card-cta adb-link__label">Se plagget &amp; si hva du synes</span></div></a></article>''' for p in PRODUCTS)
content += f'''<body class="page-products">{header('products')}<main id="main"><section class="collection-intro"><p class="eyebrow">Atelier du Brostein / Collection 01</p><h1>Fint tøy.<br><span>Stygt vær.</span></h1><p class="collection-punchline">Sykkeltøy for landevei, brostein<br class="desktop-break"> og dårlig dømmekraft.</p><p class="intro-copy">To plagg. De første prøvene. Nå trenger vi noen ærlige meninger før den første lille bestillingen.</p>{text_link("#plagg", "Ta en nærmere titt", "down", "text-link")}<span class="collection-number" aria-hidden="true">01</span></section><section class="product-cards" id="plagg" aria-label="Plaggene i Collection 01">{cards}</section><section class="section collection-story"><div><p class="eyebrow">Et lite atelier / Oslo, Norge</p><h2>Startet som en spøk.<br>Nå kan vi ta det på.</h2></div><div><p>Atelier du Brostein (ADB) er et lite sykkelprosjekt med en urimelig forkjærlighet for brostein. Vi jobber med passform, komfort og de små detaljene før første produksjon.</p><p>På produktsidene kan du se nærmere på prøvene og si hva du synes. Ingen innlogging. Ingen kjøpsplikt. Ett svar er nok – og om du deler størrelsen din, hjelper det oss å planlegge.</p><p class="small">Pris og endelige størrelsesguider kommer senere. Bildene viser prøveplagg hos produsenten. Bilder fra bruk og flere testnotater kommer etter hvert.</p></div></section></main>{footer()}
<script>
const allowedSources = ['facebook','instagram','linkedin','strava','bike2work','torrox','qr'];
const entry = new URLSearchParams(location.search).get('source');
gtag('event', 'collection01_landing_view', {{collection:'01', entry_source:allowedSources.includes(entry) ? entry : 'direct'}});
document.querySelectorAll('[data-product-link]').forEach(link => {{
  if (allowedSources.includes(entry)) link.href += '?source=' + entry;
  link.addEventListener('click', () => gtag('event', 'collection01_product_click', {{product_id:link.dataset.productLink, collection:'01', entry_source:allowedSources.includes(entry) ? entry : 'direct'}}));
}});
</script></body></html>'''
(ROOT / 'products/index.html').write_text(content, encoding='utf-8')
(ROOT / 'products/index.md').write_text('''# Collection 01

Fint tøy. Stygt vær.

Sykkeltøy for landevei, brostein og dårlig dømmekraft.

To plagg. De første prøvene. Nå trenger vi noen ærlige meninger før den første lille bestillingen.

''' + '\n\n'.join(f'## [{p["name"]}]({BASE}/{p["slug"]}/)\n\n{p["description"]}' for p in PRODUCTS) + '''

## Et lite atelier

Atelier du Brostein (ADB) er et lite sykkelprosjekt fra Oslo. Vi jobber med passform, komfort og detaljene før første produksjon. Pris og endelige størrelsesguider kommer senere. Bildene viser prøveplagg hos produsenten; bilder fra bruk og flere testnotater kommer etter hvert.

På produktsidene kan du dele din mening uten navn, e-post eller innlogging. Størrelse og flere detaljer er frivillig. Ingen kjøpsplikt.
''', encoding='utf-8')
print('Built /products/, /jersey-01/ and /bib-01/ with matching Markdown and JSON-LD.')

# Keep the full-text LLM file in step with the Markdown counterparts.
import runpy
runpy.run_path(str(ROOT / 'scripts/build-llms-full.py'), run_name='__main__')
