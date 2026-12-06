import { specimen } from './source.js';
import { contrast } from './contrast.js';

export default {
  title: '01 Grunnlag/03 Tilgjengelighet',
  id: 'adb-accessibility',
  includeStories: ['Retningslinjer', 'Kontraster'],
  tags: ['autodocs'],
};
export const Retningslinjer = {
  name: 'WCAG 2.2 AA',
  render: () => specimen(`<p class="eyebrow">01.03 / Tilgjengelighet</p><h2>Lesbart.<br>Brukbart.</h2><p>WCAG 2.2 AA er målet vårt. Dette er arbeidsregler og avgrensede kontroller, ikke en erklæring om at hele nettstedet er revidert og godkjent.</p><ul><li>Vanlig tekst: minst 4,5:1 kontrast. Stor tekst: minst 3:1.</li><li>Nødvendige kontrollgrenser, ikoner og fokustilstander: minst 3:1 mot tilstøtende bakgrunn. Dekorative skillelinjer brukes aldri som tekstfarge.</li><li>Tydelig tastaturfokus som ikke skjules. Alle funksjoner skal kunne brukes med tastatur.</li><li>Prosjektmål: minst 44 × 44 CSS-piksler for knapper. WCAG 2.2 AA har 24 × 24 som minimum med definerte unntak.</li><li>Lesbar ved 200 % tekstforstørrelse og reflow til 320 CSS-piksler. Ingen klipping av innhold.</li><li>Skjemafelter har synlige etiketter. Feil og bekreftelser gis i tekst og formidles til hjelpemidler.</li><li>Knapper har tydelig flate og ingen understrek. Løpende tekstlenker beholder et tydelig kjennetegn; farge alene er ikke nok.</li><li>Respekter redusert bevegelse. Hover må ha et tilsvarende synlig tastaturfokus.</li></ul><p class="small">Kontroller normale tilstander, hover, fokus, sending og feil i nettleseren. Automatiske tester og fargeberegninger erstatter ikke manuell gjennomgang.</p>`),
};
export const Kontraster = {
  render: () => {
    const style = getComputedStyle(document.documentElement);
    const color = name => style.getPropertyValue(`--${name}`).trim();
    const pairs = [
      ['Brødtekst / Ink',color('paper'),color('ink'),4.5],
      ['Sekundærtekst / Ink',color('muted'),color('ink'),4.5],
      ['Knapp / normal',color('ink'),color('paper'),4.5],
      ['Knapp / hover og fokus',color('paper'),color('ink'),4.5],
      ['Kort / hover-flate',color('paper'),'#242420',4.5],
      ['Sekundærtekst / kortflate',color('muted'),'#242420',4.5],
      ['Kontrollkant / felt','#77786d','#1b1b18',3],
    ];
    return specimen(`<p class="eyebrow">Fargepar / Beregnet etter WCAG</p><h2>Kontrastene våre.</h2><p>Verdiene paper, muted og ink hentes fra nettstedets CSS ved visning. Dette sjekker fargeparene, ikke nettleserens endelige stilkaskade eller alle komponenttilstander.</p><div class="sample-stack">${pairs.map(([name,foreground,background,minimum])=>{
      const ratio=contrast(foreground,background);
      return `<div style="padding:20px;background:${background};color:${foreground};border:1px solid #77786d"><strong>${name}</strong><br>${foreground} / ${background}<br>${ratio.toFixed(2)}:1 — krav ${minimum}:1 — ${ratio>=minimum?'Bestått':'Må rettes'}</div>`;
    }).join('')}</div>`);
  },
};
