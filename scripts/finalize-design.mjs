// Finish the static Storybook manager page. Crawlers and social previews do not run the
// manager JavaScript, so the title, a short static introduction and the shared JSON-LD
// are written into the HTML itself. Storybook replaces the introduction inside #root
// as soon as the manager renders.
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const page = new URL('../design/storybook-static/index.html', import.meta.url);
const source = await readFile(page, 'utf8');
if (!/<title>[^<]*<\/title>/.test(source)) throw new Error('Storybook title missing');
if (!source.includes('<div id="root"></div>')) throw new Error('Storybook #root missing');
const icon = await readFile(new URL('../icon.svg', import.meta.url));
const iconName = `favicon-adb-${createHash('sha256').update(icon).digest('hex').slice(0,12)}.svg`;
await writeFile(new URL(`../design/storybook-static/${iconName}`, import.meta.url), icon);

const URL_DESIGN = 'https://atelierdubrostein.no/design/';
const DESCRIPTION = 'ADB Design er designsystemet til Atelier du Brostein (ADB): farger, typografi, logo og ikoner, lenker, knapper, bevegelse og tone. De samme byggesteinene som nettstedet og Collection 01 bruker.';

// Shared Organization, Brand and WebSite nodes come from the single Python source of truth.
const entities = JSON.parse(execFileSync('python3', ['-c', 'import json; from site_entities import SITE_ENTITIES; print(json.dumps(SITE_ENTITIES, ensure_ascii=False))'], { cwd: root + 'scripts', encoding: 'utf8' }));
const graph = [...entities, {
  '@type': 'WebPage',
  '@id': URL_DESIGN + '#webpage',
  url: URL_DESIGN,
  name: 'Et felles formspråk — ADB Design',
  description: DESCRIPTION,
  isPartOf: { '@id': 'https://atelierdubrostein.no/#website' },
  about: { '@id': 'https://atelierdubrostein.no/#brand' },
  publisher: { '@id': 'https://atelierdubrostein.no/#organization' },
  inLanguage: 'nb-NO',
}];
const jsonLd = `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;

// Visible without JavaScript; styled like the dark manager so the handover is quiet.
const intro = `<div id="root"><main class="adb-static-intro" style="min-height:100vh;box-sizing:border-box;margin:0;padding:clamp(28px,6vw,72px);background:#101010;color:#eeede7;font:16px/1.6 'IBM Plex Sans',Arial,Helvetica,sans-serif">
<p style="margin:0 0 40px;font-size:12px;font-weight:700;letter-spacing:.14em">ATELIER DU BROSTEIN. / DESIGN</p>
<h1 style="margin:0 0 24px;font:400 clamp(44px,8vw,96px)/.9 Impact,'Arial Narrow',Arial,sans-serif;text-transform:uppercase">Et felles formspråk.</h1>
<p style="max-width:560px;margin:0 0 16px;color:#c3c2b9">${DESCRIPTION}</p>
<p style="margin:0 0 32px;color:#c3c2b9">Fint tøy. Stygt vær.</p>
<nav aria-label="Atelier du Brostein"><a href="https://atelierdubrostein.no/" style="display:inline-block;white-space:nowrap;color:#eeede7;margin:0 24px 12px 0">Atelier du Brostein</a><a href="https://atelierdubrostein.no/products/" style="display:inline-block;white-space:nowrap;color:#eeede7;margin:0 24px 12px 0">Collection 01</a><a href="https://atelierdubrostein.no/roads/" style="display:inline-block;white-space:nowrap;color:#eeede7;margin:0 0 12px">Roads / 001</a></nav>
</main></div>`;

await writeFile(page, source
  .replace(/<title>[^<]*<\/title>/, '<title>Et felles formspråk — ADB Design</title>')
  .replace('href="./favicon.svg"', `href="./${iconName}"`)
  .replace('</head>', `${jsonLd}\n</head>`)
  .replace('<div id="root"></div>', intro));
