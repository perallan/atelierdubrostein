import { specimen, fragment } from './source.js';
import './workflow.css';

export default { title:'04 Arbeidsmåte/02 Referanseside', id:'adb-reference', tags:['autodocs'] };
const checks=[
 ['Desktop og mobil','Test minst 320px, 390px, 800px og 1440px. Se etter klipping og horisontal scrolling.'],
 ['Typografi og zoom','Bekreft lastet IBM Plex Sans og norske tegn. Prøv 200 % tekstforstørrelse og reflow.'],
 ['Header og scroll','Scroll forbi 64px. Følg Se detaljene uten hash i URL. Overskrift og fokus må være synlige.'],
 ['Tastatur og lenker','Bruk Tab og Enter. Se tydelig fokus, label-only-understrek og pilebevegelse; knappene skal stå stille.'],
 ['FAQ og størrelsesguide','Åpne alle paneler. Sjekk lik sideluft og at lange svar får plass.'],
 ['Bilder og skisser','Forstørr bilder, lukk med Escape og kontroller fokus tilbake. Vaskelappene skal ha tydelig utkaststatus.'],
 ['Skjema: normal og feil','Kun reaksjon er påkrevd. Se alle valgfrie felt. Ved feil beholdes svarene; ved bekreftet lagring tømmes de. Bruk lokal preview for testdata.'],
 ['Avskjed og tilbake','Prøv ekstern lenke og Strava-bokmerke. Sluttilstanden skal stå under lasting. Gå tilbake og sjekk at ADB er ren.'],
 ['Redusert bevegelse','Slå på redusert bevegelse i system/nettleser. Dekorativ animasjon skal stoppe mens fokus og funksjon beholdes.'],
 ['Etter publisering','Kontroller faktiske font- og assetresponser, canonical/OG, slash-redirect og produksjonsfeedback ved relevante endringer. Fjern identifiserte testdata.'],
];
export const Sjekkliste = {
  name:'Jersey 01 / manuell gjennomgang',
  render:()=> {
    const frame=specimen('<p class="eyebrow">04.02 / Referanseside</p><h2>Én side.<br>Hele systemet.</h2><p>Jersey 01 samler header, typografi, lenker, knapper, bildegalleri, skisser, accordion og feedback. Bruk den som referanse når delte detaljer endres — og sjekk forsiden og Roads ved endringer som også treffer dem.</p><div class="actions" data-reference-action></div><p class="small">Avkrysningene er bare notater i denne visningen. De lagres ikke og er ingen testrapport. Velg først lokal preview for skjema-testing.</p><div class="reference-checklist"></div>');
    const button=fragment('.actions .button');button.removeAttribute('id');
    const local=['127.0.0.1','localhost'].includes(location.hostname);
    button.href=local?'http://127.0.0.1:4173/jersey-01/':'https://atelierdubrostein.no/jersey-01/';
    button.target='_blank';button.rel='noopener';button.textContent='Åpne referansesiden';
    frame.querySelector('[data-reference-action]').append(button);
    for(const [title,description] of checks) {
      const label=document.createElement('label');label.className='reference-check';
      const input=document.createElement('input');input.type='checkbox';
      const copy=document.createElement('span');
      const heading=document.createElement('strong');heading.textContent=title;
      const text=document.createElement('span');text.textContent=description;
      copy.append(heading,text);label.append(input,copy);frame.querySelector('.reference-checklist').append(label);
    }
    return frame;
  },
};
