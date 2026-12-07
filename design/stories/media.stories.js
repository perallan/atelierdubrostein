import { specimen, fragment } from './source.js';
import { codeExample } from './code-example.js';
import jerseySmall from '../../products/assets/jersey-front-720.jpg?url';
import jerseyLarge from '../../products/assets/jersey-front-1440.jpg?url';
import hangtags from '../../products/assets/adb-hangtags-draft.svg?url';
import careLabel from '../../products/assets/adb-care-label-jersey-01.svg?url';
import './editorial.css';

export default { title:'01 Grunnlag/06 Bilder og dokumentasjon', id:'adb-media', tags:['autodocs'] };
export const Produktfoto = {
  name:'Produktfoto og beskjæring',
  args:{ framing:'contain' },
  argTypes:{ framing:{ name:'Visning',control:'select',options:['contain','cover'] } },
  render:({framing})=> {
    const frame=specimen('<p class="eyebrow">01.06 / Faktiske plagg</p><h2>Vis det<br>vi faktisk har.</h2><p>Dette er produsentens fotografi av Jersey 01-prøven. Originalen endres ikke. Controls viser forskjellen på å bevare hele motivet og å beskjære det i en definert flate.</p><div class="media-photo-slot"></div><h3>Regler for produktbilder</h3><ul><li>Bruk ekte fotografier av riktig plagg og variant. Skill prøveplagg fra ferdig produksjon.</li><li>Vis hele plagget når passform og konstruksjon er poenget. Bruk tettere utsnitt for en konkret detalj.</li><li>Ikke beskjær bort detaljen teksten forklarer. Sett object-position bevisst.</li><li>Bevar originaler. Lag responsive eksportfiler, med faktiske bredder i srcset.</li><li>Sett width og height for å reservere plass, og bruk lazy-loading på bilder lenger ned.</li><li>Alternativ tekst beskriver det nyttige bildet viser. Bildeteksten gir kontekst og kilde.</li></ul><p class="small">Actionbilder fra Torrox legges til når de finnes. Eksemplet her er ikke dokumentasjon av bruk eller testing.</p>');
    const image=fragment('.hero-figure img');
    const originalSet=image.getAttribute('srcset');
    image.src=jerseyLarge;
    image.srcset=originalSet.replace('/products/assets/jersey-front-720.jpg',jerseySmall).replace('/products/assets/jersey-front-1440.jpg',jerseyLarge);
    image.sizes='(max-width: 760px) 90vw, 45vw';
    image.loading='lazy';image.removeAttribute('fetchpriority');
    image.style.objectFit=framing;
    const figure=document.createElement('figure');figure.className='media-reference-photo';
    const caption=document.createElement('figcaption');caption.textContent='Jersey 01 / Prøveplagg / Produsentens bilde';
    figure.append(image,caption);frame.querySelector('.media-photo-slot').append(figure);
    frame.append(codeExample('Responsive bilder / faktiske eksportbredder',`<img src="/products/assets/jersey-front-1440.jpg"
  srcset="/products/assets/jersey-front-720.jpg 480w,
          /products/assets/jersey-front-1440.jpg 961w"
  sizes="(max-width: 800px) 100vw, 50vw"
  width="961" height="1440"
  alt="Prøven av Jersey 01 sett forfra på utstillingsdukke"
  loading="lazy" decoding="async">`));
    return frame;
  },
};
export const Merking = {
  name:'SVG-skisser og forstørring',
  render:()=> {
    const frame=specimen('<p class="eyebrow">Vaskelapp og hangtag / Dokumentasjon under arbeid</p><h2>Også det med<br>liten skrift.</h2><p>Skisser presenteres som vektorgrafikk på en rolig papirflate. De har transparent bakgrunn og skalerer uten at vi lager skjermbilder av dem.</p><div class="media-paper"><div class="media-label-grid"></div><p class="media-draft-note">Foreløpig utforming – oppdateres fortløpende. Dette er designskisser, ikke produserte eller godkjente produksjonsfiler. L på hangtagen er et eksempel.</p></div><h3>Det vi vet, og det vi venter på</h3><p>Produsentens tekniske ark av 7. desember 2026 gir panelvis fibersammensetning og enkelte skriftlige vaskeråd. Oppfølgingssvaret bekrefter maks 30 °C, normalt eller skånsomt program i vaskepose, ingen bleking, tørketrommel eller stryking samt hengetørking. Skissene viser disse symbolene. ADB har valgt «Skal ikke renses» med overkrysset sirkel. ADB-størrelser og produksjonsgodkjenning gjenstår. En Jersey 01-vaskelapp skal ikke brukes som dokumentasjon på Bib 01.</p><p class="small">Klikk skissene for en lokal forstørringsdemo med nettstedets dialogstiler. Demoen sender ingen bildehendelser til GA.</p>');
    const dialog=fragment('.lightbox');dialog.classList.add('lightbox--paper');
    dialog.querySelector('.close').textContent='Lukk';
    const dialogImage=dialog.querySelector('img');
    const dialogCaption=dialog.querySelector('[data-lightbox-caption]');
    for(const [url,alt,caption] of [[careLabel,'Foreløpig vaskelapp for Jersey 01','Jersey 01 / Paneldata fra produsenten / Foreløpig utforming'],[hangtags,'Forside og bakside av den foreløpige hangtagen','Collection 01 / Hangtag / Designskisse']]) {
      const figure=document.createElement('figure');figure.className='media-label-reference';
      const button=document.createElement('button');button.type='button';button.className='photo-button';button.setAttribute('aria-label',`Forstørr: ${alt}`);
      const image=document.createElement('img');image.src=url;image.alt=alt;image.loading='lazy';image.decoding='async';
      image.width=url===careLabel?480:800;image.height=url===careLabel?840:620;
      const text=document.createElement('figcaption');text.textContent=caption;
      button.append(image);figure.append(button,text);frame.querySelector('.media-label-grid').append(figure);
      button.addEventListener('click',()=>{dialogImage.src=url;dialogImage.alt=alt;dialogCaption.textContent=caption;dialog.showModal();});
    }
    dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
    frame.append(dialog);return frame;
  },
};
