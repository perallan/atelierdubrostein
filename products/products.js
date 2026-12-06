// Forms work independently of analytics. No names, email or comments enter GA.
const product = document.body.dataset.product;
const form = document.querySelector('[data-feedback-form]');
const status = document.querySelector('[data-form-status]');
const submit = form.querySelector('button[type="submit"]');
const source = new URLSearchParams(location.search).get('source');
const sources = new Set(['facebook', 'instagram', 'linkedin', 'strava', 'bike2work', 'torrox', 'qr']);
const entrySource = sources.has(source) ? source : 'direct';
if (sources.has(source)) {
  document.querySelectorAll('a[href]').forEach(link => {
    const target = new URL(link.href, location.href);
    if (target.origin === location.origin && ['/products/', '/jersey-01/', '/bib-01/'].includes(target.pathname)) {
      target.searchParams.set('source', source);
      link.href = target.href;
    }
  });
}

// Use the site's existing Google tag. Do not also send the same events via
// Zaraz: a future migration must switch transport, not enable both.
function track(name, parameters = {}) {
  try {
    if (typeof window.gtag !== 'function') return;
    window.gtag('event', name, {
      product_id: product, collection: '01', entry_source: entrySource, ...parameters
    });
  } catch { /* Feedback and navigation must also work with blocked analytics. */ }
}

track('collection01_view');

document.querySelectorAll('[data-track]').forEach(element => {
  element.addEventListener(element.tagName === 'DETAILS' ? 'toggle' : 'click', () => {
    if (element.tagName === 'DETAILS' && !element.open) return;
    track(element.dataset.track, { detail_id: element.id });
  });
});

const lightbox = document.querySelector('.lightbox');
const lightboxImage = lightbox.querySelector('img');
const lightboxCaption = lightbox.querySelector('[data-lightbox-caption]');
document.querySelectorAll('[data-photo]').forEach(button => {
  button.addEventListener('click', () => {
    const thumbnail = button.querySelector('img');
    lightbox.classList.toggle('lightbox--paper', button.dataset.photoTheme === 'paper');
    lightboxImage.src = button.dataset.photo;
    lightboxImage.alt = thumbnail.alt;
    lightboxCaption.textContent = button.closest('figure').querySelector('figcaption').textContent;
    lightbox.showModal();
    track('product_image_view', { image_id: button.dataset.imageId });
  });
});
lightbox.querySelector('.close').addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', event => { if (event.target === lightbox) lightbox.close(); });

// One request ID per unchanged response makes retry after a timeout idempotent.
let requestId;
let started = false;
let pending = false;
let submitted = false;
form.addEventListener('input', () => {
  requestId = undefined;
  if (submitted) {
    submitted = false;
    submit.disabled = false;
    submit.textContent = 'Send anonymt';
    status.textContent = '';
  }
  if (!started) { track('product_feedback_start'); started = true; }
});
form.hidden = false;

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (pending || submitted || !form.reportValidity()) return;
  const values = new FormData(form);
  requestId ??= crypto.randomUUID();
  const response = {
    request_id: requestId,
    product_id: product,
    reaction: values.get('reaction'),
    usual_size: values.get('usual_size') || 'unspecified',
    fit_preference: values.get('fit_preference') || 'unspecified',
    purchase_intent: values.get('purchase_intent') || 'unspecified',
    hesitation: values.get('hesitation') || 'unspecified',
    comment: String(values.get('comment') || '').trim(),
    website: values.get('website') || '',
    entry_source: entrySource
  };
  pending = true;
  form.setAttribute('aria-busy', 'true');
  submit.disabled = true;
  // Freeze the submitted values while the request is pending.
  const controls = [...form.elements].filter(control => !control.disabled);
  controls.forEach(control => { control.disabled = true; });
  status.textContent = 'Sender …';
  try {
    const result = await fetch('/api/feedback', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      credentials: 'omit', body: JSON.stringify(response),
      signal: AbortSignal.timeout(12000)
    });
    const receipt = await result.json();
    if (!result.ok || receipt.saved !== true) throw new Error('Not saved');
    // Reset every field together only after the server confirms persistence.
    // The immutable response above still supplies the analytics parameters.
    form.reset();
    submitted = true;
    status.textContent = 'Takk! Tilbakemeldingen din er lagret.';
    submit.textContent = 'Svar sendt';
    track('product_feedback_submit', {
      reaction: response.reaction, usual_size: response.usual_size,
      fit_preference: response.fit_preference, purchase_intent: response.purchase_intent,
      hesitation: response.hesitation, price_status: 'not_announced'
    });
  } catch {
    status.textContent = 'Vi kunne ikke bekrefte at svaret ble lagret. Prøv igjen om litt. Det du har skrevet står her fortsatt.';
  } finally {
    controls.forEach(control => { control.disabled = false; });
    pending = false;
    form.removeAttribute('aria-busy');
    submit.disabled = submitted;
  }
});
