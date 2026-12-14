import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { findKey, sitemapUrls, sitemapChanges, pageForFile, normalize, selectUrls, payload, ORIGIN } from './indexnow.mjs';

const root = new URL('../', import.meta.url);

test('the repository key file is a valid IndexNow key whose content is its own name', async () => {
  const key = await findKey(new URL('.', root).pathname);
  assert.match(key, /^[a-zA-Z0-9-]{8,128}$/);
  assert.equal((await readFile(new URL(key + '.txt', root), 'utf8')).trim(), key);
});

test('page files map to their public directory URLs', () => {
  assert.equal(pageForFile('index.html'), ORIGIN + '/');
  assert.equal(pageForFile('index.md'), ORIGIN + '/');
  assert.equal(pageForFile('jersey-01/index.html'), ORIGIN + '/jersey-01/');
  assert.equal(pageForFile('styles.css'), null);
  assert.equal(pageForFile('fonts/dm-sans.css'), null);
});

test('paths and URLs are normalized to canonical page URLs on this host only', () => {
  assert.equal(normalize('/bib-01'), ORIGIN + '/bib-01/');
  assert.equal(normalize('bib-01/?source=qr#faq'), ORIGIN + '/bib-01/');
  assert.equal(normalize(ORIGIN + '/'), ORIGIN + '/');
  assert.throws(() => normalize('https://example.com/'));
  assert.throws(() => normalize('http://atelierdubrostein.no/'));
});

test('only sitemap URLs are sent, in sitemap order, once each', async () => {
  const listed = sitemapUrls(await readFile(new URL('sitemap.xml', root), 'utf8'));
  assert.ok(listed.includes(ORIGIN + '/jersey-01/'));
  const { send, skipped } = selectUrls([ORIGIN + '/bib-01/', ORIGIN + '/jersey-01/', ORIGIN + '/bib-01/', ORIGIN + '/jersey-01/index.md'], listed);
  assert.deepEqual(send, [ORIGIN + '/jersey-01/', ORIGIN + '/bib-01/']);
  assert.deepEqual(skipped, [ORIGIN + '/jersey-01/index.md']);
});

test('sitemap changes find added pages and new lastmod dates', () => {
  const before = `<url><loc>${ORIGIN}/</loc><lastmod>2026-12-06</lastmod></url><url><loc>${ORIGIN}/roads/</loc><lastmod>2026-12-06</lastmod></url>`;
  const after = `<url><loc>${ORIGIN}/</loc><lastmod>2026-12-14</lastmod></url><url><loc>${ORIGIN}/roads/</loc><lastmod>2026-12-06</lastmod></url><url><loc>${ORIGIN}/bib-01/</loc><lastmod>2026-12-14</lastmod></url>`;
  assert.deepEqual(sitemapChanges(before, after), [ORIGIN + '/', ORIGIN + '/bib-01/']);
});

test('payload names the host and the hosted key file', () => {
  assert.deepEqual(payload('abc12345', [ORIGIN + '/']), { host: 'atelierdubrostein.no', key: 'abc12345', keyLocation: ORIGIN + '/abc12345.txt', urlList: [ORIGIN + '/'] });
});
