import test from 'node:test';
import assert from 'node:assert/strict';
import { extractLinks, localPath, normalizeHtml, sitemapPaths } from './check-live.mjs';

const base = 'https://atelierdubrostein.no/products/';

test('HTML links include src, srcset and og:image, but stay on the site', () => {
  const html = `<link rel="stylesheet" href="/tokens.css?v=abc"><img src="assets/a.jpg" srcset="assets/a-720.jpg 720w, assets/a-1440.jpg 1440w">
    <meta property="og:image" content="https://atelierdubrostein.no/og/p.png"><a href="#faq">x</a><a href="mailto:a@b.no">m</a>
    <a href="https://www.instagram.com/atelierdubrostein/">i</a><script src="/cdn-cgi/scripts/x.js"></script><a href="/jersey-01/#detaljer">j</a>`;
  assert.deepEqual(extractLinks('text/html', html, base).sort(), [
    'https://atelierdubrostein.no/jersey-01/',
    'https://atelierdubrostein.no/og/p.png',
    'https://atelierdubrostein.no/products/assets/a-1440.jpg',
    'https://atelierdubrostein.no/products/assets/a-720.jpg',
    'https://atelierdubrostein.no/products/assets/a.jpg',
    'https://atelierdubrostein.no/tokens.css?v=abc',
  ]);
});

test('CSS links resolve url() and @import relative to the stylesheet', () => {
  const css = `@import "/fonts/x.css"; @font-face { src: url('ibm-latin.woff2') format('woff2'); } .a { background: url(data:image/png;base64,AA) }`;
  assert.deepEqual(extractLinks('text/css', css, 'https://atelierdubrostein.no/fonts/ibm.css').sort(), [
    'https://atelierdubrostein.no/fonts/ibm-latin.woff2',
    'https://atelierdubrostein.no/fonts/x.css',
  ]);
});

test('text files contribute absolute site URLs only', () => {
  const text = '- [Bib 01](https://atelierdubrostein.no/bib-01/): bib. See https://example.com/ too.';
  assert.deepEqual(extractLinks('text/plain', text, 'https://atelierdubrostein.no/llms.txt'), ['https://atelierdubrostein.no/bib-01/']);
});

test('URLs map to repository files, including the Storybook build', () => {
  assert.equal(localPath('https://atelierdubrostein.no/'), 'index.html');
  assert.equal(localPath('https://atelierdubrostein.no/jersey-01/?source=x'), 'jersey-01/index.html');
  assert.equal(localPath('https://atelierdubrostein.no/tokens.css?v=1'), 'tokens.css');
  assert.equal(localPath('https://atelierdubrostein.no/design/sb-manager/runtime.js'), 'design/storybook-static/sb-manager/runtime.js');
});

test('Cloudflare email obfuscation is decoded back to the plain mailto link', () => {
  const hex = email => { const key = 0x42; return key.toString(16) + [...email].map(c => (c.charCodeAt(0) ^ key).toString(16).padStart(2, '0')).join(''); };
  const live = `<a href="/cdn-cgi/l/email-protection#${hex('a@b.no?subject=Hei')}">Skriv</a><a href="/cdn-cgi/l/email-protection#${hex('a@b.no')}"><span class="__cf_email__" data-cfemail="${hex('a@b.no')}">[email&#160;protected]</span></a><script data-cfasync="false" src="/cdn-cgi/scripts/5c5dd728/cloudflare-static/email-decode.min.js"></script></body>`;
  const repo = '<a href="mailto:a@b.no?subject=Hei">Skriv</a><a href="mailto:a@b.no">a@b.no</a></body>';
  assert.equal(normalizeHtml(live), normalizeHtml(repo));
});

test('sitemap paths', () => {
  assert.deepEqual(sitemapPaths('<url><loc>https://atelierdubrostein.no/</loc></url><url><loc> https://atelierdubrostein.no/roads/ </loc></url>'), ['/', '/roads/']);
});
