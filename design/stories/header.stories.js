import { specimen, fragment } from './source.js';

export default { title: '03 Mønstre/01 Header', id: 'adb-header', tags: ['autodocs'] };
export const Produktside = {
  args: { compact: false },
  parameters: { docs: { description: { story: 'Utvidet og kompakt header fra produktsiden. Kontrollert klasse viser utseendet; selve scroll-overgangen testes på nettstedet med navigation.js. Bruk Storybooks viewport-verktøy for mobil.' } } },
  render: ({ compact }) => {
    const container = document.createElement('div');
    container.className = 'page-products adb-header-specimen sb-unstyled';
    const header = fragment('header.masthead');
    header.classList.toggle('is-compact', compact);
    header.querySelectorAll('a').forEach(a => a.addEventListener('click', event => event.preventDefault()));
    container.append(header, specimen('<p class="eyebrow">Samme header / to tilstander</p><p class="lead">Fint tøy. Stygt vær.</p>'));
    return container;
  },
};
