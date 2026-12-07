"""ADB label design studies. Native SVG geometry and text, no embedded raster art.

These are website previews, not approved production or care-label artwork.
Uses only the same Arial/Helvetica system font stack as the product pages.
"""
from pathlib import Path
from html import escape
from product_data import TECH, ORIGIN_LABEL, CARE_LABEL_LINES


def hangtags_svg():
    return '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 620" width="800" height="620" role="img" aria-labelledby="title desc">
  <title id="title">Atelier du Brostein — Collection 01 hangtag, forside og bakside</title>
  <desc id="desc">To sorte hangtags med gjennomgående hull og hvit typografi. Transparent bakgrunn. Foreløpig designutkast, ikke produsert.</desc>
  <defs>
    <path id="tag" fill-rule="evenodd" d="M8 0H344Q352 0 352 8V552Q352 560 344 560H8Q0 560 0 552V8Q0 0 8 0ZM191 42A15 15 0 1 0 161 42A15 15 0 1 0 191 42Z"/>
  </defs>
  <g transform="translate(24 30)"><use href="#tag" fill="#141413"/><path d="M8 1H344Q351 1 351 8V552Q351 559 344 559H8Q1 559 1 552V8Q1 1 8 1Z" fill="none" stroke="#373731" stroke-width="1"/></g>
  <g transform="translate(424 30)"><use href="#tag" fill="#141413"/><path d="M8 1H344Q351 1 351 8V552Q351 559 344 559H8Q1 559 1 552V8Q1 1 8 1Z" fill="none" stroke="#373731" stroke-width="1"/></g>
  <g fill="#eeede7" font-family="Arial, Helvetica, sans-serif" text-anchor="middle">
    <text x="200" y="287" font-size="21" letter-spacing="-.6">ATELIER DU BROSTEIN</text>
    <text x="200" y="386" font-size="13" letter-spacing="3.5">COLLECTION 01</text>
    <text x="200" y="541" font-size="15" font-style="italic" letter-spacing=".5">Fint tøy. Stygt vær.</text>
    <text x="711" y="62" font-size="10" letter-spacing="2.8">SIZE</text>
    <circle cx="711" cy="108" r="32" fill="#eeede7"/>
    <text x="711" y="123" font-size="44" fill="#141413">L</text>
    <text x="600" y="272" font-size="29" letter-spacing=".4">ATELIER DU</text>
    <text x="600" y="315" font-size="29" letter-spacing="2">BROSTEIN</text>
    <text x="600" y="386" font-size="12" letter-spacing="2.5">JERSEY / BIB SHORTS</text>
    <text x="600" y="541" font-size="14" letter-spacing="1.2">atelierdubrostein.no</text>
  </g>
</svg>
'''


def care_label_svg(product):
    slug = 'jersey-01' if product == 'Jersey 01' else 'bib-01'
    panel_text = ''.join(
        f'<text x="240" y="{280 + i * 46}" font-size="10" letter-spacing="1">{escape(panel)}</text>'
        f'<text x="240" y="{300 + i * 46}" font-size="14">{escape(composition)}</text>'
        for i, (panel, composition) in enumerate(TECH[slug]['label_lines'])
    )
    care_text = ''.join(f'<text x="240" y="{510 + i * 23}" font-size="12">{escape(line)}</text>' for i, line in enumerate(CARE_LABEL_LINES))
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 840" width="480" height="840" role="img" aria-labelledby="title desc">
  <title id="title">Atelier du Brostein — vaskelapp, {product}</title>
  <desc id="desc">Transparent designskisse med panelsammensetning og skriftlige vaskeråd fra produsentens tekniske ark 7. desember 2026. Symbolutkast for maks 30 grader, ingen bleking, ingen tørketrommel, hengetørking, ingen stryking og skal ikke renses. Størrelsesmerking er ikke fastsatt. Produksjonsland Kina er bekreftet av ADB. Ikke godkjent for produksjon.</desc>
  <rect x="12" y="12" width="456" height="816" rx="10" fill="none" stroke="#a5a49a" stroke-width="1"/>
  <g font-family="Arial, Helvetica, sans-serif" fill="#101010" text-anchor="middle">
    <text x="240" y="79" font-size="25" letter-spacing=".4">ATELIER DU</text>
    <text x="240" y="112" font-size="25" letter-spacing="2">BROSTEIN</text>
    <path d="M48 151H432M48 247H432M48 416H432M48 686H432" fill="none" stroke="#a5a49a" stroke-width="1"/>
    <text x="240" y="201" font-size="26" font-weight="700" letter-spacing="2">{product.upper()}</text>
    <text x="240" y="226" font-size="10" letter-spacing="1.4" fill="#505149">STØRRELSESMERKING FASTSETTES</text>
    {panel_text}
    {care_text}
    <text x="240" y="720" font-size="20">{ORIGIN_LABEL}</text>
    <text x="240" y="752" font-size="11" fill="#505149">Foreløpig utforming – oppdateres fortløpende</text>
    <text x="240" y="782" font-size="11" fill="#505149">Designutkast – ikke godkjent for produksjon</text>
    <text x="240" y="810" font-size="16" letter-spacing=".7">atelierdubrostein.no</text>
  </g>
  <g fill="none" stroke="#101010" stroke-width="2.5" stroke-linejoin="miter">
    <g transform="translate(35 435)" aria-label="Maks 30 grader, normalt program">
      <path d="M0 0L7 40H45L52 0M3 10Q9 5 15 10T27 10T39 10T49 10"/>
      <text x="26" y="31" fill="#101010" stroke="none" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="19">30</text>
    </g>
    <g transform="translate(105 435)" aria-label="Ingen bleking"><path d="M0 40L24 0L48 40ZM-2 -2L50 42M-2 42L50 -2"/></g>
    <g transform="translate(175 435)" aria-label="Ingen tørketrommel"><rect width="42" height="42"/><circle cx="21" cy="21" r="16"/><path d="M-3 -3L45 45M-3 45L45 -3"/></g>
    <g transform="translate(245 435)" aria-label="Hengetørking"><rect width="42" height="42"/><path d="M21 0V42"/></g>
    <g transform="translate(315 435)" aria-label="Ingen stryking"><path d="M0 38L9 18H36Q43 18 48 38ZM9 18V5H31M-3 -3L51 45M-3 45L51 -3"/></g>
    <g transform="translate(385 435)" aria-label="Skal ikke renses"><circle cx="21" cy="21" r="21"/><path d="M-3 -3L45 45M-3 45L45 -3"/></g>
  </g>
</svg>
'''


def build_artwork(destination: Path):
    destination.mkdir(parents=True, exist_ok=True)
    (destination / 'adb-hangtags-draft.svg').write_text(hangtags_svg(), encoding='utf-8')
    for slug, name in [('jersey-01', 'Jersey 01'), ('bib-01', 'Bib 01')]:
        (destination / f'adb-care-label-{slug}.svg').write_text(care_label_svg(name), encoding='utf-8')
