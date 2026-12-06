import { specimen, fragment, link, collection } from './source.js';

export default { title: '02 Komponenter/01 Lenker og knapper', id: 'adb-links', tags: ['autodocs'] };
export const Retningslenke = {
  args: { direction: 'down', label: 'Se detaljene' },
  argTypes: { direction: { control: 'select', options: ['down', 'up', 'right', 'diagonal'] } },
  render: ({ direction, label }) => specimen(link(direction, label)),
};
export const Knapp = {
  args: { secondary: false, disabled: false, label: 'Si hva du synes' },
  render: ({ secondary, disabled, label }) => {
    const button = fragment('button[type="submit"]');
    button.type = 'button';
    button.classList.toggle('secondary', secondary);
    button.disabled = disabled;
    button.textContent = label;
    return specimen(button);
  },
};
export const Produktinngang = {
  render: () => {
    const card = fragment('.product-card', collection);
    card.querySelector('.card-photo').remove();
    card.querySelector('a').href = '#produkt';
    card.addEventListener('click', event => event.preventDefault());
    return specimen(card);
  },
};
export const Tastaturfokus = {
  name:'Tastaturfokus / prøv med Tab',
  render:()=> {
    const frame=specimen('<p class="eyebrow">Tastatur / Tydelig markering</p><h2>Fokuset skal<br>synes.</h2><p>Bruk Tab og Shift+Tab gjennom eksemplene. Primærknappen får mørk flate og lys tekst; sekundærknappen får lys flate og mørk tekst. Begge får en lys ramme med et mørkt mellomrom. Pil og tekstlenke beholder sin vanlige fokusbehandling.</p><div class="actions" data-keyboard-examples></div><p class="small">Dette bruker ekte :focus-visible. Ingen fokusklasse er simulert i visningen.</p>');
    const primary=fragment('button[type="submit"]');primary.type='button';primary.textContent='Primærknapp';
    const secondary=primary.cloneNode(true);secondary.classList.add('secondary');secondary.textContent='Sekundærknapp';
    frame.querySelector('[data-keyboard-examples]').append(primary,secondary,link('down','Se detaljene'));
    return frame;
  },
};
