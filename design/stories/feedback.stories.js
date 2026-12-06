import { specimen, fragment } from './source.js';

export default { title: '03 Mønstre/02 Tilbakemelding', id: 'adb-feedback', tags: ['autodocs'] };
export const Skjema = {
  args: { state: 'ready' },
  argTypes: { state: { control: 'select', options: ['ready', 'sending', 'saved', 'error'] } },
  parameters: { docs: { description: { story: 'Visuell og lokal interaksjonsdemo. State-kontrollen viser UI-tilstander; nettverk, idempotens og lagring testes i feedback/worker.test.mjs og på produktsiden. Ingen svar sendes fra Storybook.' } } },
  render: ({ state }) => {
    const form = fragment('[data-feedback-form]');
    const submit = form.querySelector('[type="submit"]');
    const status = form.querySelector('[data-form-status]');
    form.querySelectorAll('input,select,textarea,button').forEach(field => { field.disabled = state === 'sending'; });
    form.setAttribute('aria-busy', String(state === 'sending'));
    if (state === 'sending') submit.textContent = 'Sender …';
    if (state === 'saved') {
      submit.textContent = 'Svar sendt';
      submit.disabled = true;
      status.textContent = 'Takk! Tilbakemeldingen din er lagret. (Demonstrasjon)';
    }
    if (state === 'error') status.textContent = 'Kunne ikke lagre svaret. Prøv igjen. (Demonstrasjon)';
    form.addEventListener('submit', event => {
      event.preventDefault();
      form.reset();
      submit.textContent = 'Svar sendt';
      submit.disabled = true;
      status.textContent = 'Takk! Dette var bare en lokal demonstrasjon. Ingenting er sendt.';
    });
    form.addEventListener('input', () => {
      submit.disabled = false;
      submit.textContent = 'Send anonymt';
      status.textContent = '';
    });
    return specimen(form);
  },
};
