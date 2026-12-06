import { specimen } from './source.js';
import status from '../status.json';
import './workflow.css';

export default { title:'04 Arbeidsmåte/03 Status og endringslogg', id:'adb-status', tags:['autodocs'] };
export const Status = {
  name:'Status for v1',
  render:()=> {
    const frame=specimen('<p class="eyebrow">04.03 / Levende dokumentasjon</p><h2>Hva er klart?<br>Hva gjenstår?</h2><p class="lead" data-release-status></p><p>Godkjent designretning, implementert kode og verifisert produksjon er ulike ting. Statusen under skiller mellom dem. Kilden er design/status.json.</p><div class="design-status-list"></div>');
    frame.querySelector('[data-release-status]').textContent=`${status.version} / ${status.stage} / Oppdatert ${status.updated}`;
    for(const item of status.decisions) {
      const section=document.createElement('section');section.className='design-status-item';
      const title=document.createElement('h3');title.textContent=item.area;
      const badge=document.createElement('p');badge.className='eyebrow';badge.textContent=item.status;
      const description=document.createElement('p');description.textContent=item.detail;
      section.append(title,badge,description);frame.querySelector('.design-status-list').append(section);
    }
    return frame;
  },
};
export const Endringslogg = {
  name:'Endringslogg',
  render:()=> {
    const frame=specimen('<p class="eyebrow">Endringer / Hva påvirkes</p><h2>Ta vare på<br>beslutningene.</h2><p>Når en delt komponent endres, noter hva som endret seg, hvorfor og hvilke sider som bør kontrolleres. Publisering og manuell kvalitetssikring føres som egne bekreftelser når de er gjort.</p><div class="design-change-list"></div>');
    for(const entry of status.changes) {
      const section=document.createElement('section');section.className='design-status-item';
      const date=document.createElement('p');date.className='eyebrow';date.textContent=entry.date;
      const title=document.createElement('h3');title.textContent=entry.title;
      const list=document.createElement('ul');
      for(const text of entry.items) {const item=document.createElement('li');item.textContent=text;list.append(item);}
      section.append(date,title,list);frame.querySelector('.design-change-list').append(section);
    }
    return frame;
  },
};
