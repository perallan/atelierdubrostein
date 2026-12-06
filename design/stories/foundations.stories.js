import { comparison } from './type-comparison.js';
import { specimen } from './source.js';

export default { title: '01 Grunnlag/02 Typografi', id: 'adb-type', tags: ['autodocs'] };
export const Typografi = {
  render: () => specimen(`<p class="eyebrow">Atelier du Brostein / Collection 01</p><h1>Fint tøy.<span>Stygt vær.</span></h1><p class="lead">Sykkeltøy for landevei, brostein og dårlig dømmekraft.</p><p class="intro-copy">IBM Plex Sans til løpende tekst, navigasjon, knapper og skjema. Impact og Arial Narrow til store overskrifter. Fontfilene serveres lokalt; Arial/Helvetica er reservefonter.</p>`),
};

export const Sammenligning = {
  name: 'IBM Plex Sans / valgt',
  args: { family: 'plex', size: 17 },
  argTypes: {
    family: { name: 'Skrift', control: 'select', options: ['all','current','plex'] },
    size: { name: 'Tekststørrelse', control: { type: 'range', min: 15, max: 22, step: 1 } },
  },
  render: comparison,
};
