// Checks the publishable artifact, not just source declarations.
import assert from 'node:assert/strict';
import { readFile, stat, readdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
const root=fileURLToPath(new URL('../',import.meta.url));
const output=resolve(root,'design/storybook-static');
const entries=JSON.parse(await readFile(resolve(output,'index.json'),'utf8')).entries;
const read=path=>readFile(resolve(root,path),'utf8');
assert.equal(Object.keys(entries)[0],'start--docs','Start must be first');
const titles=Object.values(entries).filter(entry=>entry.type==='docs').map(entry=>entry.title);
assert.deepEqual(titles,['Start','01 Grunnlag/01 Farger','01 Grunnlag/02 Typografi','01 Grunnlag/03 Tilgjengelighet','01 Grunnlag/04 Logo og ikoner','01 Grunnlag/05 Spacing og layout','01 Grunnlag/06 Bilder og dokumentasjon','01 Grunnlag/07 Språk og tone','01 Grunnlag/08 Semantiske tokens','02 Komponenter/01 Lenker og knapper','02 Komponenter/02 FAQ og størrelsesguide','03 Mønstre/01 Header','03 Mønstre/02 Tilbakemelding','03 Mønstre/03 Bevegelse','04 Arbeidsmåte/01 Bygg en side','04 Arbeidsmåte/02 Referanseside','04 Arbeidsmåte/03 Status og endringslogg']);
assert(!entries['adb-accessibility--contrast'],'Helper function must not become a story');
assert.equal(entries['adb-accordion--sporsmal'].name,'Spørsmål');
assert.equal(entries['adb-accordion--storrelse'].name,'Størrelse');
const welcome=await read('design/stories/welcome.js');
const targets=[...welcome.matchAll(/target:'([^']+)'/g)].map(match=>match[1]);
assert.equal(targets.length,titles.length-1,'Every documentation subpage needs a Start card');
assert.equal(new Set(targets).size,targets.length);
for(const id of targets) assert.equal(entries[id]?.type,'docs',`Broken Start target ${id}`);
for(const page of ['index.html','iframe.html']) {
  const html=await readFile(resolve(output,page),'utf8');
  assert(html.includes(page==='index.html'?'content="index, follow"':'content="noindex, follow"'));
  for(const [,attribute] of html.matchAll(/(?:src|href)="([^"#]+)"/g)) {
    if(/^(?:https?:|data:|#)/.test(attribute)) continue;
    assert(!attribute.startsWith('/'),`${page}: root asset would break /design/: ${attribute}`);
    const file=resolve(dirname(resolve(output,page)),attribute.split('?')[0]);
    assert((await stat(file)).isFile(),`Missing built asset ${attribute}`);
  }
}
const managerSource=await read('design/.storybook/manager.js');
assert(managerSource.includes("import '../../leave.js'"));
assert(managerSource.includes("import '../../leave.css'"));
assert(!(await read('design/.storybook/preview.js')).includes("import '../../leave.js'"),'Exit listeners belong in the manager only');
const managerHTML=await readFile(resolve(output,'index.html'),'utf8');
assert(managerHTML.includes('<title>Et felles formspråk — ADB Design</title>'));
// Crawlers without JavaScript must see the introduction and the shared ADB entities.
assert(managerHTML.includes('class="adb-static-intro"'),'Static introduction missing');
assert(managerHTML.includes('Atelier du Brostein (ADB)'),'Static introduction must name ADB');
const designGraph=JSON.parse(managerHTML.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];
const sharedEntities=JSON.parse((await import('node:child_process')).execFileSync('python3',['-c','import json; from site_entities import SITE_ENTITIES; print(json.dumps(SITE_ENTITIES, ensure_ascii=False))'],{cwd:resolve(root,'scripts'),encoding:'utf8'}));
for(const entity of sharedEntities) assert.deepEqual(designGraph.find(node=>node['@id']===entity['@id']),entity,`Shared entity drift on /design/: ${entity['@id']}`);
const faviconName=managerHTML.match(/href="\.\/(favicon-adb-[a-f0-9]{12}\.svg)"/)?.[1];
assert(faviconName,'ADB favicon must have a content-hashed URL');
assert.equal(await readFile(resolve(output,faviconName),'utf8'),await read('icon.svg'));
assert(managerHTML.includes('property="og:image" content="https://atelierdubrostein.no/og/images/design.png"'));
const headers=await readFile(resolve(output,'.htaccess'),'utf8');
assert.equal(await readFile(resolve(output,'favicon.svg'),'utf8'),await read('icon.svg'),'Storybook must use the ADB favicon');
assert(headers.includes('<Files "iframe.html">'));
assert(!headers.startsWith('Header always set X-Robots-Tag "noindex'));
// Symbol sprites must be standalone resources, never data URLs with fragments.
const builtAssets=await readdir(resolve(output,'assets'));
const sprite=builtAssets.find(name=>/^icons-.*\.svg$/.test(name));
assert(sprite,'Missing external SVG sprite: arrows may have been inlined');
const spriteText=await readFile(resolve(output,'assets',sprite),'utf8');
assert(spriteText.includes('<symbol id="arrow"'),'Arrow symbol missing');
const originalSprite=await read('icons.svg');
assert.equal(spriteText.trim(),originalSprite.trim(),'Use the original icon geometry');
const fonts=JSON.parse(await read('fonts/manifest.json'));
for(const {filename,sha256} of fonts.files) {
  const bytes=await readFile(resolve(root,'fonts',filename));
  assert.equal(bytes.subarray(0,4).toString(),'wOF2');
  assert.equal(createHash('sha256').update(bytes).digest('hex'),sha256);
}
console.log(`OK design: ${titles.length} docs, ${targets.length} Start cards, numeric menu, Norwegian labels, subpath assets, indexing and font checksums`);
