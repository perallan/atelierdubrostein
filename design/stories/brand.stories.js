import { codeExample } from './code-example.js';
import { specimen, fragment, link } from './source.js';
import monogram from '../../icon.svg?url';
import './foundation-details.css';

export default {
  title:'01 Grunnlag/04 Logo og ikoner',
  id:'adb-brand',
  tags:['autodocs'],
};
export const Logo = {
  name:'Logo og frisone',
  render:()=> {
    const frame=specimen(`<p class="eyebrow">01.04 / Identitet</p><h2>Et lite atelier.<br>Et tydelig avtrykk.</h2><p>Ordmerket er det samme som på nettstedet. IBM Plex Sans brukes til løpende tekst; selve logoens tegnform og linjebryting beholdes.</p><div class="foundation-examples"><section><h3>Ordmerke / hovedvariant</h3><div class="logo-clearspace" data-wordmark></div><p class="small">Behold linjebryting, punktum, proporsjoner og avstand mellom bokstavene. Ingen kursiv, strekk eller ny font i logoen.</p></section><section><h3>Digitalt monogram</h3><img class="brand-monogram" src="${monogram}" width="128" height="128" alt="ADB — digitalt monogram fra nettstedets ikon"><p class="small">Eksisterende icon.svg til digitale flater. Dette er ikke en ny tegning av B-merket på klærne.</p></section></div><h3>Frisone og størrelse</h3><p>Gi ordmerket minst én versalhøyde med fri plass rundt. Frisoneillustrasjonen er hjelpegrafikk og skal ikke være med i selve logoen.</p><p>Headeren bruker 23px i utvidet tilstand og 16px i kompakt tilstand på desktop, 15px kompakt på mobil. Bruk disse etablerte størrelsene som referanse, og vurder lesbarhet ved mindre gjengivelse.</p><p class="small">Hovedregel: lyst ordmerke på mørk, rolig flate. Ikke legg logoen over urolige detaljer eller lag egne fargede varianter.</p>`);
    const logo=fragment('header .brand');
    logo.removeAttribute('href');
    frame.querySelector('[data-wordmark]').append(logo);
    frame.append(codeExample('Ordmerket i produktheaderen', fragment('header .brand').outerHTML));
    return frame;
  },
};
export const Ikoner = {
  name:'Piler og ikonregler',
  render:()=> {
    const frame=specimen('<p class="eyebrow">Egen geometri / Felles sprite</p><h2>Små piler.<br>Riktig retning.</h2><p>Alle fire retninger bruker samme symbol fra icons.svg#arrow. Firkantede avslutninger og mellomrommet mellom stamme og pilhode er en del av uttrykket.</p><div class="icon-reference-grid"></div><h3>Bruk og oppførsel</h3><ul><li>Ikonet følger tekstfargen med currentColor.</li><li>En pil støtter en tydelig etikett. Dekorative piler skjules for skjermlesere.</li><li>Understrek tilhører tekstetiketten på tekstlenker. Knapper har ingen understrek.</li><li>Kun pilen flytter seg 3px i meningsfull retning. Knappen blir stående stille.</li><li>Hover har et synlig alternativ ved tastaturfokus. Redusert bevegelse stopper dekorativ bevegelse.</li><li>Ikonknapper trenger et tilgjengelig navn og minst 44 × 44px som prosjektmål.</li></ul><p class="small">Vi tegner nye ikoner i den felles SVG-spriten når et faktisk behov oppstår. Ingen Unicode-piler, ikonfonter eller parallelle ikonbiblioteker.</p>');
    for(const [direction,label] of [['right','Videre'],['down','Se detaljene'],['up','Til toppen'],['diagonal','Utforsk']]) {
      const example=document.createElement('div');
      example.className='icon-reference';
      example.append(link(direction,label));
      const code=document.createElement('code');code.textContent=`adb-arrow--${direction}`;
      example.append(code);frame.querySelector('.icon-reference-grid').append(example);
    }
    frame.append(codeExample('En retningslenke', `<a class="adb-link" href="#detaljer">
  <span class="adb-link__label">Se detaljene</span>
  <svg class="adb-arrow adb-arrow--down" viewBox="0 0 32 24"
       aria-hidden="true" focusable="false">
    <use href="/icons.svg#arrow"></use>
  </svg>
</a>`));
    return frame;
  },
};
