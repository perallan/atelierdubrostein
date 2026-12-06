import { specimen, fragment } from './source.js';
import './motion.css';

export default { title:'03 Mønstre/03 Bevegelse', id:'adb-motion', tags:['autodocs'] };
export const Avskjed = {
  name:'Avskjed / atelierstempelet',
  render:()=> {
    const frame=specimen('<p class="eyebrow">Bevegelse / En kort signatur</p><h2>Et siste<br>atelierstempel.</h2><p>Illustrasjonen bruker nettstedets faktiske leave.css. Her vises bare animasjonen i en avgrenset flate; Storybook registrerer ingen navigasjons- eller beforeunload-hendelser.</p><div class="motion-frame"><p class="eyebrow">Atelier du Brostein</p><p class="lead">Fint tøy.<br>Stygt vær.</p><div class="adb-leave" aria-hidden="true"><div class="adb-leave__stamp"><div class="adb-leave__wordmark" data-motion-wordmark></div><span class="adb-leave__rule"></span><p class="adb-leave__motto">Fint tøy. Stygt vær.</p></div></div></div><div class="actions"><button class="button" type="button">Spill animasjonen</button></div><p class="small" role="status" data-motion-status></p>');
    frame.querySelector('[data-motion-wordmark]').innerHTML=fragment('header .brand').innerHTML;
    const overlay=frame.querySelector('.adb-leave');
    const status=frame.querySelector('[data-motion-status]');
    frame.querySelector('button').addEventListener('click',()=> {
      overlay.classList.remove('is-active');
      if(matchMedia('(prefers-reduced-motion: reduce)').matches) {
        status.textContent='Redusert bevegelse er aktivert. Ingen avreiseanimasjon spilles.';return;
      }
      requestAnimationFrame(()=>requestAnimationFrame(()=> {
        overlay.classList.add('is-active');
        status.textContent='Demonstrasjon av CSS-effekten. Ingen navigasjon utføres.';
        frame.querySelector('button').textContent='Spill igjen';
      }));
    });
    return frame;
  },
};
export const Regler = {
  name:'Varighet og redusert bevegelse',
  render:()=> specimen('<p class="eyebrow">Små bevegelser / Tydelig mening</p><h2>Effekt med<br>en hensikt.</h2><ul><li>Piler: 3px i lenkens retning, omtrent 220ms.</li><li>Understrek på tekstlenker: omtrent 240ms. Ikonet står utenfor linjen.</li><li>Knapper: farge og flate skifter; selve knappen flyttes ikke.</li><li>Header: kompakt etter 64px scroll, omtrent 340ms overgang.</li><li>Avskjed: charcoal-paneler møtes ved midten på omtrent 180ms.</li><li>Redusert bevegelse stopper dekorativ bevegelse og bevarer tydelig fokus.</li></ul><h3>Når avskjeden aktiveres</h3><p>Eksterne lenker håndteres ved klikk og navigasjonshendelser. Bokmerker og adressefelt får en passiv beforeunload-fallback, uten dialog eller forsinkelse. Kjente interne navigasjoner, reload og skjemainnsendinger undertrykkes når destinasjonen er kjent.</p><p>beforeunload oppgir ingen destinasjon. En ukjent nettleseravreise kan derfor ikke klassifiseres like presist som et lenkeklikk. Nettleseren kan bytte side før en animasjon rekker å tegnes. Tilbake-knappen skal alltid gi en ren side.</p><p class="small">Ende-til-ende-kontroll skjer på nettstedet: klikk Instagram, åpne et eksternt bokmerke i samme fane, gå tilbake og prøv interne lenker. Preview finnes på alle sider med ?leave=preview. beforeunload kan påvirke Firefox sin back/forward-cache; vurder dette ved nettlesertesting.</p>'),
};
