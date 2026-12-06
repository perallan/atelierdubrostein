import { specimen } from './source.js';
import './editorial.css';

export default { title:'01 Grunnlag/07 Språk og tone', id:'adb-tone', tags:['autodocs'] };
export const Stemmen = {
  name:'ADB-stemmen',
  render:()=> specimen('<p class="eyebrow">01.07 / Språk og tone</p><h2>Litt glimt.<br>Klare ord.</h2><p>ADB høres ut som et menneske som sykler og bryr seg om klærne. Personlig, konkret og med tørr humor. Vi forklarer produktet slik at folk kan vurdere det selv.</p><div class="tone-quotation"><p>Fint tøy. Stygt vær.</p><p>Sykkeltøy for landevei, brostein og dårlig dømmekraft.</p></div><p class="small">Dette er de godkjente formuleringene. Behold ordlyden — særlig den dårlige dømmekraften.</p><h3>Fire skriveregler</h3><ol><li><strong>Fortell hva det er.</strong> Navngi plagget, detaljen eller handlingen.</li><li><strong>Vær ærlig om status.</strong> Skill mellom prøve, plan, erfaring og bekreftet spesifikasjon.</li><li><strong>La humoren ha en plass.</strong> Bruk den i overskrifter og fortelling. Feilmeldinger og vaskeanvisninger skal være presise.</li><li><strong>Gjør neste steg forståelig.</strong> Si hva knappen gjør, og hva som skjer etterpå.</li></ol><h3>Produkttekst</h3><div class="tone-sample"><p class="eyebrow">Collection 01 / Jersey 01</p><p class="lead">Lange dager. Korte ermer.</p><p>En mørk, kortermet sykkeltrøye fra Collection 01. Diskret foran. Tydelig bak. De første prøvene er her, og detaljene testes før første produksjon.</p><p class="small">Ingen priser, sertifiseringer, materialprosenter eller testresultater før de er bekreftet.</p></div><h3>Språk i grensesnittet</h3><p>Skriv norsk bokmål og bruk æ, ø og å i synlige etiketter: Spørsmål, Størrelse og Tilbakemelding. Produktnavnene Jersey 01, Bib 01 og Collection 01 beholdes. Unngå engelske systemord når et vanlig norsk ord fungerer.</p>'),
};
const situations={
  knapp:{label:'Knapp',text:'Send anonymt',note:'Én knapp sender hele skjemaet. Ingen bestilling eller reservasjon.'},
  sending:{label:'Pågår',text:'Sender …',note:'Vis at innsendingen pågår og hindre gjentatte klikk.'},
  bekreftelse:{label:'Bekreftelse',text:'Takk! Tilbakemeldingen din er lagret.',note:'Denne teksten brukes først når lagringen er bekreftet. Feltene tømmes etterpå.'},
  feil:{label:'Feil',text:'Vi fikk ikke lagret svaret. Prøv igjen.',note:'Eksempel på tone. Behold alle svar ved feil. Ikke si at noe er lagret når det ikke er det.'},
  status:{label:'Produktstatus',text:'Pris kommer senere / Under utvikling',note:'Tydelig forventningsavklaring, uten en oppdiktet lanseringsdato.'},
};
export const Mikrocopy = {
  name:'Knapper, status og feil',
  args:{situation:'bekreftelse'},
  argTypes:{situation:{name:'Situasjon',control:'select',options:Object.keys(situations)}},
  render:({situation})=> {
    const value=situations[situation];
    const frame=specimen('<p class="eyebrow">Korte tekster / Tydelig handling</p><h2>Små ord.<br>Stor betydning.</h2><div class="tone-sample"><p class="eyebrow" data-tone-label></p><p class="lead" data-tone-text></p><p class="intro-copy" data-tone-note></p></div><p>Humor skal ikke gjøre en feilmelding vanskeligere å forstå. Forklar hva som skjedde og hva brukeren kan gjøre videre.</p><p class="small">Eksemplene er språkveiledning. Endelig produkttekst og statuslogikk hører fortsatt hjemme i nettstedets eksisterende kildefiler.</p>');
    for(const field of ['label','text','note']) frame.querySelector(`[data-tone-${field}]`).textContent=value[field];
    return frame;
  },
};
