"""ADB label design studies. Native SVG geometry and text, no embedded raster art.

These are website previews, not approved production or care-label artwork.
Uses only the same Arial/Helvetica system font stack as the product pages.
"""
from pathlib import Path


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
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 720" width="480" height="720" role="img" aria-labelledby="title desc">
  <title id="title">Atelier du Brostein — vaskelapp, {product}</title>
  <desc id="desc">Transparent designskisse med sort typografi og tegnede vaskesymboler. Materialer, størrelse og vaskeanvisninger bekreftes av produsenten før produksjon.</desc>
  <rect x="12" y="12" width="456" height="696" rx="10" fill="none" stroke="#a5a49a" stroke-width="1"/>
  <g font-family="Arial, Helvetica, sans-serif" fill="#101010" text-anchor="middle">
    <text x="240" y="79" font-size="25" letter-spacing=".4">ATELIER DU</text>
    <text x="240" y="112" font-size="25" letter-spacing="2">BROSTEIN</text>
    <path d="M48 151H432M48 247H432M48 550H432" fill="none" stroke="#a5a49a" stroke-width="1"/>
    <text x="240" y="201" font-size="26" font-weight="700" letter-spacing="2">{product.upper()}</text>
    <text x="240" y="226" font-size="10" letter-spacing="1.4" fill="#62635a">STØRRELSESMERKING FASTSETTES</text>
    <text x="240" y="298" font-size="16" font-weight="700" letter-spacing="1.1">FIBERSAMMENSETNING</text>
    <text x="240" y="323" font-size="13" fill="#62635a">Bekreftes av produsenten</text>
    <text x="240" y="485" font-size="10" letter-spacing="1.2" fill="#62635a">FORELØPIGE VASKESYMBOLER</text>
    <text x="240" y="507" font-size="12" fill="#62635a">Ikke en endelig vaskeanvisning</text>
    <text x="240" y="601" font-size="20">Made in China</text>
    <text x="240" y="654" font-size="16" letter-spacing=".7">atelierdubrostein.no</text>
  </g>
  <!-- Symbol studies only. No washing temperature is asserted before confirmation. -->
  <g fill="none" stroke="#101010" stroke-width="3" stroke-linecap="square" stroke-linejoin="miter">
    <g transform="translate(55 382)">
      <path d="M0 3L8 54H53L61 3M4 14Q12 7 20 14T36 14T53 14"/>
      <path d="M24 34H37" stroke="#77786d"/>
    </g>
    <g transform="translate(155 382)">
      <path d="M0 54L30 1L60 54ZM-2 0L62 58M-2 58L62 0"/>
    </g>
    <g transform="translate(263 382)">
      <rect x="2" y="2" width="52" height="52"/>
      <circle cx="28" cy="28" r="20"/>
      <path d="M-2 -2L58 58M-2 58L58 -2"/>
    </g>
    <g transform="translate(364 382)">
      <path d="M0 44L10 20H42Q52 20 56 44ZM10 20V8H36M-2 0L60 58M-2 58L60 0"/>
    </g>
  </g>
</svg>
'''


def build_artwork(destination: Path):
    destination.mkdir(parents=True, exist_ok=True)
    (destination / 'adb-hangtags-draft.svg').write_text(hangtags_svg(), encoding='utf-8')
    for slug, name in [('jersey-01', 'Jersey 01'), ('bib-01', 'Bib 01')]:
        (destination / f'adb-care-label-{slug}.svg').write_text(care_label_svg(name), encoding='utf-8')
