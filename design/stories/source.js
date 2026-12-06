import jersey from '../../jersey-01/index.html?raw';
import collection from '../../products/index.html?raw';
// <use href="file.svg#symbol"> needs a real same-origin SVG resource.
// A tiny sprite otherwise becomes a data URL in Vite and renders blank.
import icons from '../../icons.svg?url&no-inline';

// Reuse generated page markup. Missing selectors fail visibly when the site changes.
export function fragment(selector, page = jersey) {
  const document = new DOMParser().parseFromString(page, 'text/html');
  const node = document.querySelector(selector);
  if (!node) throw new Error(`ADB specimen not found: ${selector}`);
  const result = node.cloneNode(true);
  result.removeAttribute('hidden');
  result.querySelectorAll('use').forEach(use => {
    const symbol = use.getAttribute('href').split('#')[1];
    use.setAttribute('href', `${icons}#${symbol}`);
  });
  return result;
}
export function specimen(content) {
  const frame = document.createElement('div');
  frame.className = 'adb-specimen sb-unstyled';
  if (typeof content === 'string') frame.innerHTML = content;
  else frame.append(content);
  return frame;
}
export function link(direction = 'down', label = 'Se detaljene') {
  const element = fragment('.actions .adb-link');
  element.href = '#eksempel';
  element.querySelector('.adb-link__label').textContent = label;
  element.querySelector('svg').setAttribute('class', `adb-arrow adb-arrow--${direction}`);
  element.addEventListener('click', event => event.preventDefault());
  return element;
}
export { collection };
