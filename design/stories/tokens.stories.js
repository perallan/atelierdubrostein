import { specimen } from './source.js';
import { codeExample } from './code-example.js';
import './foundation-details.css';

export default { title:'01 Grunnlag/08 Semantiske tokens', id:'adb-tokens', tags:['autodocs'] };
const roles=[
 ['text-primary','Vanlig tekst'],['text-secondary','Sekundærtekst'],['surface','Sidebakgrunn'],
 ['surface-raised','Felt og opphøyde flater'],['surface-hover','Interaksjonsflate'],
 ['border-subtle','Dekorative skiller'],['border-control','Nødvendig kontrollkant'],['focus-ring','Tastaturfokus'],
 ['space-field','Avstand mellom felt'],['space-section','Vertikal seksjonsluft'],
 ['page-inline','Horisontal seksjonsluft'],['content-max','Maks innholdsbredde'],['reading-max','Maks ingressbredde'],
];
export const Roller = {
  name:'Roller og gjeldende verdier',
  render:()=> {
    const frame=specimen('<p class="eyebrow">01.08 / Navn med mening</p><h2>Rollen først.<br>Verdien ett sted.</h2><p>Et semantisk token beskriver hva en verdi brukes til. Bruk text-primary fremfor å velge en lys heksadesimalfarge hver gang. Verdiene under leses fra den faktiske tokens.css i denne visningen.</p><div class="semantic-token-list"></div><h3>Omfang i v1</h3><p>Produktsidene bruker dette første settet til farger, kontrollkanter, seksjonsluft, feltavstand og innholdsbredde. Forsiden og Roads laster også tokenfilen. Øvrige sidestiler migreres ved reelle endringer — vi påstår ikke at alle verdier allerede er samlet.</p><p class="small">Roads bruker historisk ink og paper med omvendt betydning. Nye komponenter bruker de semantiske rollene, ikke antagelser om disse gamle navnene. Border-subtle er ikke en tekstfarge eller en nødvendig kontrollkant.</p>');
    const styles=getComputedStyle(document.body);
    for(const [name,meaning] of roles) {
      const row=document.createElement('div');row.className='semantic-token-row';
      const code=document.createElement('code');code.textContent=`--${name}`;
      const description=document.createElement('span');description.textContent=meaning;
      const value=document.createElement('code');value.textContent=styles.getPropertyValue(`--${name}`).trim();
      row.append(code,description,value);frame.querySelector('.semantic-token-list').append(row);
    }
    frame.append(codeExample('Bruk rollene i en ny komponent', `.example {
  color: var(--text-primary);
  background: var(--surface-raised);
  border: 1px solid var(--border-control);
  padding: var(--space-field);
}
.example:focus-visible {
  outline: 3px solid var(--focus-ring);
  outline-offset: 5px;
}`));
    return frame;
  },
};
