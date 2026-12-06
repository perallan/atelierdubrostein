import { link } from './source.js';
import './welcome.css';

function stones() {
  return `<svg viewBox="0 0 600 260" aria-hidden="true" focusable="false"><g transform="translate(16 -8) rotate(-12 300 130)">${Array.from({length:6}, (_,row) => Array.from({length:9}, (_,col) => `<rect x="${col*78-(row%2)*39}" y="${row*54}" width="68" height="43" rx="7" fill="none" stroke="currentColor" stroke-width="1" opacity="${0.18+row*0.09}"/>`).join('')).join('')}</g></svg>`;
}
function specimenDrawing(type) {
  if (type === 'type') return '<div class="ds-type-art" aria-hidden="true">Aa<span>01.</span></div>';
  if (type === 'components') return `<svg viewBox="0 0 600 260" aria-hidden="true" focusable="false"><rect x="62" y="49" width="210" height="64" fill="currentColor"/><rect x="302" y="49" width="180" height="64" fill="none" stroke="currentColor"/><path d="M62 164H482M62 214H330" stroke="currentColor" opacity=".6"/><circle cx="463" cy="164" r="8" fill="currentColor"/></svg>`;
  return stones();
}
const groups = [
  { number:'01', title:'Grunnlag', description:'Fargene og typografien som gir ADB sitt uttrykk.', pages:[
    { number:'01.01', title:'Farger', text:'Ink, paper, muted og line. De faktiske fargevariablene fra nettstedet.', art:'colors', target:'adb-colors--docs' },
    { number:'01.02', title:'Typografi', text:'Store overskrifter, lesbar brødtekst og den eksisterende fontstakken.', art:'type', target:'adb-type--docs' },
    { number:'01.03', title:'Tilgjengelighet', text:'WCAG 2.2 AA, kontrastpar, tastaturfokus og regler for brukbare komponenter.', art:'components', target:'adb-accessibility--docs' },
    { number:'01.04', title:'Logo og ikoner', text:'Ordmerke, digitalt monogram, frisone og våre egne retningspiler.', art:'brand', target:'adb-brand--docs' },
    { number:'01.05', title:'Spacing og layout', text:'Avstandsskala, lesebredder, responsive kolonner og godkjent accordionrytme.', art:'spacing', target:'adb-layout--docs' },
    { number:'01.06', title:'Bilder og dokumentasjon', text:'Ekte produktbilder, bevisst beskjæring og vektorskisser med tydelig status.', art:'photo', target:'adb-media--docs' },
    { number:'01.07', title:'Språk og tone', text:'Personlig, konkret og med tørr humor. Klare ord der de trengs.', art:'tone', target:'adb-tone--docs' },
    { number:'01.08', title:'Semantiske tokens', text:'Navn på roller: tekst, flater, kontrollkanter og første layoutverdier.', art:'colors', target:'adb-tokens--docs' },
  ] },
  { number:'02', title:'Komponenter', description:'Små byggeklosser, med samme oppførsel på hele nettstedet.', pages:[
    { number:'02.01', title:'Lenker og knapper', text:'Egne SVG-piler, underlinjer, hover, fokus og produktinnganger.', art:'components', target:'adb-links--docs' },
    { number:'02.02', title:'FAQ og størrelsesguide', text:'Åpne og lukkede spørsmål med god luft og tydelig hierarki.', art:'accordion', target:'adb-accordion--docs' },
  ] },
  { number:'03', title:'Mønstre', description:'Komponentene satt sammen til gjenkjennelige deler av nettstedet.', pages:[
    { number:'03.01', title:'Header', text:'Utvidet og kompakt navigasjon på store og små skjermer.', art:'header', target:'adb-header--docs' },
    { number:'03.02', title:'Tilbakemelding', text:'Lav terskel, valgfrie detaljer og tydelige sendetilstander.', art:'feedback', target:'adb-feedback--docs' },
    { number:'03.03', title:'Bevegelse', text:'Hover, pilbevegelse, kompakt header og atelierets avskjedsstempel.', art:'stones', target:'adb-motion--docs' },
  ] },
  { number:'04', title:'Arbeidsmåte', description:'Fra første innhold til et kontrollert og publisert resultat.', pages:[
    { number:'04.01', title:'Bygg en side', text:'Sideoppskrift, felles ressurser, metadata, kontroller og publisering.', art:'components', target:'adb-workflow--docs' },
    { number:'04.02', title:'Referanseside', text:'Jersey 01 og en konkret sjekkliste for mobil, tastatur og samspill.', art:'header', target:'adb-reference--docs' },
    { number:'04.03', title:'Status og endringslogg', text:'Hva som er godkjent, implementert og fortsatt til gjennomgang.', art:'tone', target:'adb-status--docs' },
  ] },
];
function artwork(type) {
  if (type === 'photo') return '<svg viewBox="0 0 600 260" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="2"><rect x="110" y="36" width="156" height="188"/><rect x="296" y="74" width="194" height="150"/><circle cx="155" cy="80" r="13"/><path d="M124 200l48-62 42 32 36-59M314 202l52-72 51 43 55-66"/></g></svg>';
  if (type === 'tone') return '<svg viewBox="0 0 600 260" aria-hidden="true" focusable="false"><g fill="currentColor"><path d="M118 72h54v48h-28v28h-26zM198 72h54v48h-28v28h-26z"/><rect x="300" y="83" width="182" height="3"/><rect x="300" y="113" width="154" height="3"/><rect x="118" y="182" width="364" height="3"/><rect x="118" y="212" width="250" height="3"/></g></svg>';
  if (type === 'brand') return '<svg viewBox="0 0 600 260" aria-hidden="true" focusable="false"><rect x="92" y="50" width="416" height="160" fill="none" stroke="currentColor" stroke-dasharray="6 8"/><text x="136" y="125" fill="currentColor" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="38" letter-spacing="-1.8">ATELIER DU</text><text x="136" y="160" fill="currentColor" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="38" letter-spacing="-1.8">BROSTEIN.</text></svg>';
  if (type === 'spacing') return `<svg viewBox="0 0 600 260" aria-hidden="true" focusable="false">${[24,48,72,96,120,144].map((height,index)=>`<rect x="${100+index*65}" y="${200-height}" width="40" height="${height}" fill="currentColor" opacity="${.4+index*.12}"/>`).join('')}<path d="M80 214H520" stroke="currentColor"/></svg>`;
  if (type === 'colors') return `<div class="ds-color-art" aria-hidden="true">${['ink','line','muted','paper'].map(color=>`<span style="background:var(--${color})"></span>`).join('')}</div>`;
  if (type === 'accordion') return '<svg viewBox="0 0 600 260" aria-hidden="true" focusable="false"><path d="M65 65H535M65 145H535M65 220H535M85 101H365M475 102H499M487 90V114M85 181H305M475 181H499" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  if (type === 'header') return '<svg viewBox="0 0 600 260" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="2"><rect x="60" y="45" width="480" height="78"/><rect x="60" y="162" width="480" height="48"/><path d="M82 70H152M82 88H152M82 179H138M82 192H138M340 84H390M418 84H458M485 84H516M340 185H390M418 185H458M485 185H516"/></g></svg>';
  if (type === 'feedback') return '<svg viewBox="0 0 600 260" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="2"><rect x="70" y="40" width="130" height="46"/><rect x="214" y="40" width="130" height="46"/><rect x="358" y="40" width="172" height="46"/><rect x="70" y="112" width="460" height="95"/></g><path d="M88 142H350M88 165H275" stroke="currentColor" opacity=".4"/></svg>';
  return specimenDrawing(type);
}
function card(page) {
  const arrow = link('right').querySelector('svg').outerHTML;
  return `<a class="ds-entry" href="./?path=/docs/${page.target}" target="_top"><div class="ds-entry-art">${artwork(page.art)}</div><div class="ds-entry-copy"><p class="eyebrow">${page.number} / Atelier du Brostein</p><h3>${page.title}</h3><p>${page.text}</p><span class="button secondary ds-card-button"><span class="ds-button-label">Se ${page.title.toLowerCase()}</span>${arrow}</span></div></a>`;
}
export function welcomeMarkup() {
  const arrow = link('right').querySelector('svg').outerHTML;
  return `<div class="ds-home"><header class="ds-masthead"><span class="ds-wordmark">ATELIER DU<br>BROSTEIN.</span><span class="ds-edition">Design / Collection 01</span></header><section class="ds-hero"><div class="ds-hero-stones">${stones()}</div><p class="eyebrow">Start / ADB Designsystem</p><h1>Et felles<span class="ds-title-line">formspråk.</span></h1><p class="ds-intro">Detaljene som gjør Atelier du Brostein til Atelier du Brostein.</p><p class="ds-description">Designsystemet samler farger, typografi, komponenter og mønstre fra nettstedet. Her kan vi se hvordan de brukes, prøve ulike tilstander og bygge videre med samme visuelle språk.</p><a class="button" href="./?path=/docs/adb-colors--docs" target="_top"><span class="ds-button-label">Begynn med grunnlaget</span>${arrow}</a><p class="ds-caption">Arbeidsutgave 01 / Eksemplene bruker nettstedets faktiske CSS</p></section>${groups.map(group=>`<section class="ds-group" aria-labelledby="ds-group-${group.number}"><div class="ds-group-heading"><p class="eyebrow">${group.number} / Utforsk</p><h2 id="ds-group-${group.number}">${group.title}</h2><p>${group.description}</p></div><div class="ds-entries">${group.pages.map(card).join('')}</div></section>`).join('')}<footer class="ds-footer"><p>Fint tøy. Stygt vær.</p><p>Samme fonter. Egne ikoner. Kvalitet i alle ledd.</p></footer></div>`;
}
