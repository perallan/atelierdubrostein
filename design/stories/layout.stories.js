import { codeExample } from './code-example.js';
import { specimen, fragment } from './source.js';
import './foundation-details.css';

export default {
  title:'01 Grunnlag/05 Spacing og layout',
  id:'adb-layout',
  tags:['autodocs'],
};
export const Avstandsskala = {
  name:'Avstandsskala',
  render:()=> {
    const frame=specimen('<p class="eyebrow">01.05 / Rytme</p><h2>Luft er også<br>en del av designet.</h2><p>Referanseskala for nye detaljer og komposisjoner. Eksisterende, godkjente mål — som accordionens 26/18/30px — beholdes. Skalaen er ikke en påstand om at alle nettstedets avstander allerede er normalisert til tokens.</p><div class="spacing-reference"></div><h3>Bruk skalaen med hensikt</h3><p>4–12px til nært beslektede detaljer. 16–24px mellom felter og tekstelementer. 32–48px mellom grupper. 64–96px til større seksjonsskiller, justert for skjermbredden.</p>');
    for(const value of [4,8,12,16,24,32,48,64,96]) {
      const row=document.createElement('div');row.className='spacing-reference-row';
      const label=document.createElement('code');label.textContent=`${value}px`;
      const bar=document.createElement('span');bar.style.width=`${value}px`;bar.setAttribute('aria-hidden','true');
      row.append(label,bar);frame.querySelector('.spacing-reference').append(row);
    }
    return frame;
  },
};
export const Layout = {
  name:'Bredder og responsive oppsett',
  args:{ narrow:false },
  render:({narrow})=> {
    const frame=specimen(`<p class="eyebrow">Store flater / Lesbare linjer</p><h2>Samme rytme.<br>Ulik skjerm.</h2><ul><li>Produktsidenes hovedinnhold har maksbredden 1800px.</li><li>Produktseksjoner bruker 5vw sideluft på desktop og 6vw på mobil; store skjermer får 90px fra 1800px.</li><li>Ingress har maksbredden 550px, og produktbeskrivelsen 490px. Ikke strekk løpende tekst over hele skjermen.</li><li>Produktkort og seksjonsoverskrifter går fra to kolonner til én ved 800px.</li><li>Headeren bytter til mobiloppsett ved 760px. Breakpoints følger komponentens behov.</li><li>Faste headere skal ikke dekke innhold eller tastaturfokus. Scrollmål får 18px luft under kompakt header.</li></ul><div class="layout-reference ${narrow?'layout-reference--narrow':''}"><div class="layout-reference-grid"><div><strong>Produkt / 01</strong><p>Første kolonne</p></div><div><strong>Produkt / 02</strong><p>Andre kolonne</p></div></div></div><p class="small">Illustrasjonen viser kolonneprinsippet. Bruk Controls eller endre canvas-bredden for å se stabling. De reelle sidene testes også ved 320px og med tekstforstørrelse.</p>`);
    return frame;
  },
};
export const Accordionrytme = {
  name:'Godkjent accordionrytme',
  render:()=> {
    const frame=specimen('<p class="eyebrow">Spørsmål og svar / Samme innrykk</p><h2>Plass til svaret.</h2><p>Dette er den faktiske FAQ-komponenten fra produktsiden. Spørsmål og svar har samme horisontale innrykk: clamp(22px, 2.5vw, 36px). Spørsmålet får 26px vertikalt, svaret 18px over og 30px under. Ikonet har reservert plass.</p>');
    const faq=fragment('.faq details');faq.open=true;frame.append(faq);
    frame.append(codeExample('Felles accordionrytme / products.css', `details { --accordion-inset: clamp(22px, 2.5vw, 36px); }
summary { padding: 26px calc(var(--accordion-inset) + 34px) 26px var(--accordion-inset); }
details > p, details > div { padding: 18px var(--accordion-inset) 30px; }`));
    return frame;
  },
};
