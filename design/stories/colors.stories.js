import { specimen } from './source.js';

export default { title: '01 Grunnlag/01 Farger', id: 'adb-colors', tags: ['autodocs'] };
export const Farger = {
  render: () => specimen(`<p class="eyebrow">Farger fra products.css</p><div class="sample-grid">${['ink', 'paper', 'muted', 'line'].map(name => `<div><div class="swatch" style="background:var(--${name})"></div><code>--${name}</code></div>`).join('')}</div>`),
};
