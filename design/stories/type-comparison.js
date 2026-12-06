import { fragment } from './source.js';
import './type-comparison.css';

export const trialFamilies = [
  { key:'current', name:'Arial / Helvetica', stack:'Arial, Helvetica, sans-serif', note:'Tidligere uttrykk / referanse' },
  { key:'plex', name:'IBM Plex Sans', stack:'"IBM Plex Sans", Arial, sans-serif', note:'Teknisk og tydelig, med mer særpreg i detaljene' },
];
function fontStatus(section,family) {
  const status=section.querySelector('[data-font-status]');
  if (family.key==='current') { status.textContent='Systemfont / tidligere referanse'; return; }
  status.textContent='Kontrollerer lokal IBM Plex Sans …';
  document.fonts.load('400 17px "IBM Plex Sans"', 'ÆØÅ æøå').then(loaded=> {
    status.textContent=loaded.length ? 'IBM Plex Sans / valgt / lokalt lastet' : 'Fontfiler mangler — kjør npm run fonts:install. Viser reservefont.';
  }).catch(()=> { status.textContent='Fonten kunne ikke lastes — viser reservefont.'; });
}
export function comparison({ family='plex', size=17 }={}) {
  const frame=document.createElement('section');
  frame.className='adb-specimen sb-unstyled type-lab';
  frame.style.setProperty('--trial-size',`${size}px`);
  frame.innerHTML='<header class="type-lab-intro"><p class="eyebrow">Typografi / Arbeidsbenk</p><h2>Samme plagg.<br>Én valgt skrift.</h2><p>Vi sammenligner dagens brødtekst med valgt IBM Plex Sans. Tekst, farger, knapper og innhold er identisk. Impact beholdes i de store overskriftene.</p><p class="small">IBM Plex Sans er valgt for nettstedet og designsystemet. Fonten lastes lokalt etter npm run fonts:install. Arial/Helvetica vises her bare som tidligere referanse.</p></header><div class="type-lab-grid"></div>';
  for (const candidate of trialFamilies.filter(item=>family==='all'||family===item.key)) {
    const section=document.createElement('article');
    section.className='type-trial';
    section.style.setProperty('--trial-font',candidate.stack);
    section.innerHTML=`<header class="type-trial-name"><h3>${candidate.name}</h3><p>${candidate.note}</p><p data-font-status role="status" aria-live="polite"></p></header><div class="type-trial-content"><p class="eyebrow">Collection 01 / Sykkeltrøye</p><h3 class="type-trial-display">Jersey 01.</h3><nav aria-label="${candidate.name} navigasjon"><a href="#detaljer">Detaljer</a><a href="#passform">Passform</a><a href="#storrelser">Størrelser</a></nav><p class="lead">Lange dager. Korte ermer.</p><p>Sykkeltøy for landevei, brostein og dårlig dømmekraft.</p><p class="intro-copy">En mørk, kortermet sykkeltrøye fra Collection 01. Diskret foran. Tydelig bak. De første prøvene er her, og detaljene testes før første produksjon.</p><p class="type-trial-alphabet">ÆØÅ æøå · 0123456789<br>Fint tøy. Stygt vær.</p><div data-trial-action></div><form><label class="form-field"><span>Vanlig størrelse i sykkeltøy</span><span class="select-control"><select aria-label="Vanlig størrelse i sykkeltøy"><option>Velg hvis du vil</option><option>S</option><option>M</option><option>L</option><option>XL</option></select></span></label><label class="form-field"><span>Hva synes du om uttrykket?</span><textarea rows="2" placeholder="Ingen svar sendes fra denne siden."></textarea></label></form><div class="type-trial-card"><p class="eyebrow">Collection 01</p><h4>Jersey 01</h4><p>En trøye for lange dager på sykkelen. Pris kommer senere.</p><span class="small">Prøveplagg / Under utvikling</span></div></div>`;
    const button=fragment('.actions .button');
    button.href='#';
    section.querySelector('[data-trial-action]').append(button);
    const arrow=fragment('.select-control .adb-arrow');
    section.querySelector('.select-control').append(arrow);
    section.querySelectorAll('a').forEach(link=>link.addEventListener('click',event=>event.preventDefault()));
    section.querySelector('form').addEventListener('submit',event=>event.preventDefault());
    frame.querySelector('.type-lab-grid').append(section);
    fontStatus(section,candidate);
  }
  return frame;
}
