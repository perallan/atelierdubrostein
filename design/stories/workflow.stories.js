import { specimen } from './source.js';
import { codeExample } from './code-example.js';
import './workflow.css';

export default { title:'04 Arbeidsmåte/01 Bygg en side', id:'adb-workflow', tags:['autodocs'] };
export const Oppskrift = {
  name:'Fra innhold til publisering',
  render:()=> {
    const frame=specimen('<p class="eyebrow">04.01 / Arbeidsmåte</p><h2>Neste side.<br>Samme atelier.</h2><ol class="workflow-steps"><li><h3>Definer innhold og status</h3><p>Velg en stabil mappe-URL med avsluttende skråstrek. Avklar hva som er fakta, erfaring og foreløpig, og om siden skal indekseres. Produkt-sidene beholder sin avtalte soft-launch-status.</p></li><li><h3>Bruk riktig kilde</h3><p>Collection- og produktsider bygges fra scripts/build-products.py. Endre generatoren og bygg HTML, Markdown og JSON-LD sammen. En ny redaksjonell side bruker de samme delte ressursene og etablerte sideklassene.</p></li><li><h3>Koble på felles fundament</h3><p>Last lokal font-CSS, typography.css og tokens.css, deretter sidens stylesheet. Last interactions.css, navigation.css, leave.css og tilhørende navigation.js/leave.js. Gjenbruk header, fokus, pil og knapper.</p></li><li><h3>Gi siden riktige metadata</h3><p>Én H1, egen tittel og beskrivelse, canonical og OG-URL, faktisk OG-bilde og passende JSON-LD. Synlige FAQ-svar og strukturerte svar skal være identiske. Bruk samme GA4-oppsett som eksisterende sider; ingen treff fra lokal preview.</p></li><li><h3>Kontroller i nettleseren</h3><p>Bruk Jersey 01-sjekklisten. Se på mobil, desktop, zoom, tastatur, åpne paneler og feilsituasjoner. Et grønt bygg erstatter ikke denne runden.</p></li><li><h3>Publiser i riktig rekkefølge</h3><p>Last opp fonter, bilder, SVG og stilark/script først. Last opp HTML og Markdown til slutt. Regenerer cache-versjoner etter delte endringer. Kontroller produksjon, redirect og delebilde etter FTP. Worker og D1 deployes separat.</p></li></ol>');
    frame.append(codeExample('Vanlige kommandoer fra repo-roten', `python3 scripts/build-products.py
python3 scripts/check-products.py
npm run check:leave
npm run design:build
npm run og:render
git diff --check`));
    return frame;
  },
};
export const Ressurser = {
  name:'Filer og ansvar',
  render:()=> {
    const frame=specimen('<p class="eyebrow">Én kilde per ansvar</p><h2>Finn riktig<br>sted å endre.</h2><div class="workflow-resource-list"></div><p class="small">Ikke kopier komponent-CSS til den nye siden. Endres et delt mønster, sjekk eksisterende sider og dokumentasjonen samtidig. AGENTS.md er den fulle arbeidsavtalen.</p>');
    for(const [file,responsibility] of [['tokens.css','Semantiske farger og første layoutroller'],['typography.css + fonts/','Valgt brødtekstfont og lokale fontfiler'],['products/products.css','Komponenter på produktsidene'],['styles.css','Forsiden og Roads'],['interactions.css + icons.svg','Hover, fokus, underlinje og egne ikoner'],['navigation.css + navigation.js','Fast header og hash-fri scrolling'],['leave.css + leave.js','Avskjed, preview og browser-avreise'],['scripts/build-products.py','Produktinnhold, HTML, Markdown og JSON-LD'],['feedback/','Validering og privat D1-lagring'],['design/status.json','Status og endringslogg for designsystemet']]) {
      const row=document.createElement('div');
      const code=document.createElement('code');code.textContent=file;
      const description=document.createElement('p');description.textContent=responsibility;
      row.append(code,description);frame.querySelector('.workflow-resource-list').append(row);
    }
    return frame;
  },
};
