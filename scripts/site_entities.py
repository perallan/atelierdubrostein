"""Shared schema.org entities for every public page.

One source of truth for the organization, the brand and the website, so that
the homepage, Roads and the generated product pages describe the same
entities with the same stable @id values. The visible wordmark is set in
capitals (ATELIER DU BROSTEIN); running text uses Atelier du Brostein; ADB is
the established short form. All three are declared here, nothing else.

Only add a sameAs profile that the brand has confirmed and links to itself.
"""

BASE = 'https://atelierdubrostein.no'
NAME = 'ATELIER DU BROSTEIN'
ALTERNATE_NAMES = ['ADB', 'Atelier du Brostein']
MOTTO = 'Fint tøy. Stygt vær.'
SAME_AS = ['https://www.instagram.com/atelierdubrostein/']

ORGANIZATION_ID = BASE + '/#organization'
BRAND_ID = BASE + '/#brand'
WEBSITE_ID = BASE + '/#website'
LOGO_URL = BASE + '/icon-512.png'

ORGANIZATION = {
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    'name': NAME,
    'alternateName': ALTERNATE_NAMES,
    'url': BASE + '/',
    'logo': {'@type': 'ImageObject', 'url': LOGO_URL, 'width': 512, 'height': 512},
    'email': 'atelier@atelierdubrostein.no',
    'description': 'Atelier du Brostein (ADB) er et lite atelier for sykkeltøy fra Oslo. Sykkeltøy for landevei, brostein og dårlig dømmekraft.',
    'slogan': MOTTO,
    'address': {'@type': 'PostalAddress', 'addressLocality': 'Oslo', 'addressCountry': 'NO'},
    'brand': {'@id': BRAND_ID},
    'sameAs': SAME_AS,
}

BRAND = {
    '@type': 'Brand',
    '@id': BRAND_ID,
    'name': NAME,
    'alternateName': ALTERNATE_NAMES,
    'url': BASE + '/',
    'logo': LOGO_URL,
    'slogan': MOTTO,
}

WEBSITE = {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    'url': BASE + '/',
    'name': NAME,
    'alternateName': ALTERNATE_NAMES,
    'publisher': {'@id': ORGANIZATION_ID},
    'inLanguage': ['nb-NO', 'en'],
}

SITE_ENTITIES = [ORGANIZATION, BRAND, WEBSITE]
SHARED_IDS = {node['@id'] for node in SITE_ENTITIES}


def with_site_entities(graph):
    """Return graph with the shared nodes first and no stale copies of them."""
    return [dict(node) for node in SITE_ENTITIES] + [node for node in graph if node.get('@id') not in SHARED_IDS]
