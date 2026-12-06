import { specimen, fragment } from './source.js';

export default { title: '02 Komponenter/02 FAQ og størrelsesguide', id: 'adb-accordion', tags: ['autodocs'] };
export const Sporsmal = {
  name: 'Spørsmål',
  args: { open: true },
  render: ({ open }) => {
    const question = fragment('.faq details');
    question.open = open;
    return specimen(question);
  },
};
export const Storrelse = {
  name: 'Størrelse',
  args: { open: true },
  render: ({ open }) => {
    const section = fragment('#size-guide');
    const details = section.matches('details') ? section : section.querySelector('details');
    if (details) details.open = open;
    section.querySelectorAll('a').forEach(a => a.addEventListener('click', event => event.preventDefault()));
    return specimen(section);
  },
};
