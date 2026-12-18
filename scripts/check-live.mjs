// Check the live site after an FTP upload: every same-site file the public pages refer to must
// answer 200 and, where the repository has the file, be the same version.
//
// Usage, from the repository root:
//   npm run check:live                 every page in sitemap.xml, plus llms, robots and sitemap
//   npm run check:live -- /jersey-01/  only the named start pages (their assets are still followed)
//
// The crawl starts from the pages, follows href/src/srcset/og:image links, url() and @import in
// CSS, icons in the web manifest and absolute site URLs in text files. It stays on the site and
// does not follow links into other pages' assets beyond what those files themselves load.
// Requests are made like a normal visitor, without a cache-buster, so a stale CDN copy is found.
// When a file fails, it is fetched once more with a cache-buster: if that copy is correct, the
// origin is fine and the CDN cache (Cloudflare or the webhotel's Varnish) needs purging.
//
// It also checks the security headers on the homepage and that source files such as the
// feedback Worker are not served.
//
// HTML is compared after decoding Cloudflare's email obfuscation, so a plain mailto: in the
// repository equals its obfuscated live form; the obfuscated form committed in index.html too. JavaScript inside
// the Storybook build is not parsed, so lazily imported chunks are only checked when linked.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export const ORIGIN = 'https://atelierdubrostein.no';
const root = fileURLToPath(new URL('../', import.meta.url));
const EXTRA_START = ['/llms.txt', '/llms-full.txt', '/robots.txt', '/sitemap.xml'];
const DELAY_MS = 250;
/** Headers the root .htaccess sets on every response. */
export const SECURITY_HEADERS = ['strict-transport-security', 'x-content-type-options', 'referrer-policy', 'x-frame-options', 'content-security-policy', 'permissions-policy'];
/** Source files that must never be served, even when uploaded by mistake. */
const BLOCKED = ['/feedback/worker.mjs', '/scripts/build-products.py', '/package.json', '/.env'];

/** Same-site URLs (without fragments) referred to by a file of the given content type. */
export function extractLinks(type, body, base) {
  const raw = [];
  if (type.includes('html')) {
    for (const [, value] of body.matchAll(/\s(?:href|src)="([^"]+)"/g)) raw.push(value);
    for (const [, value] of body.matchAll(/\ssrcset="([^"]+)"/g)) raw.push(...value.split(',').map(part => part.trim().split(/\s+/)[0]));
    for (const [, value] of body.matchAll(/<meta[^>]+content="(https?:\/\/[^"]+)"/g)) raw.push(value);
  } else if (type.includes('css')) {
    for (const [, , value] of body.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g)) raw.push(value);
    for (const [, value] of body.matchAll(/@import\s+['"]([^'"]+)['"]/g)) raw.push(value);
  } else if (type.includes('manifest') || type.includes('json')) {
    try { for (const icon of JSON.parse(body).icons || []) raw.push(icon.src); } catch { /* not a manifest */ }
  }
  if (!type.includes('html') && !type.includes('css')) {
    for (const [value] of body.matchAll(/https:\/\/atelierdubrostein\.no[^\s<>"')\]]*/g)) raw.push(value);
  }
  const links = new Set();
  for (const value of raw) {
    if (!value || /^(mailto|tel|data|javascript):/i.test(value) || value.startsWith('#')) continue;
    let url;
    try { url = new URL(value.replaceAll('&amp;', '&'), base); } catch { continue; }
    if (url.origin !== ORIGIN || url.pathname.startsWith('/cdn-cgi/')) continue;
    url.hash = '';
    links.add(url.href);
  }
  return [...links];
}

/** The repository file served at a URL, or null when the URL has no counterpart. */
export function localPath(href) {
  let path = decodeURIComponent(new URL(href).pathname);
  if (path.endsWith('/')) path += 'index.html';
  if (path.startsWith('/design/')) return 'design/storybook-static/' + path.slice('/design/'.length);
  return path.slice(1);
}

/** Cloudflare's email obfuscation: the first byte is a key that XORs the rest. */
export function decodeCfEmail(hex) {
  const key = parseInt(hex.slice(0, 2), 16);
  let out = '';
  for (let i = 2; i < hex.length; i += 2) out += String.fromCharCode(parseInt(hex.slice(i, i + 2), 16) ^ key);
  return decodeURIComponent(escape(out));
}

/** Undo Cloudflare's per-response email rewriting, so live HTML can be compared with the repo. */
export function normalizeHtml(html) {
  return html
    .replace(/<script[^>]*email-decode\.min\.js[^>]*><\/script>/g, '')
    .replace(/<span class="__cf_email__" data-cfemail="([0-9a-f]+)">[^<]*<\/span>/g, (_, hex) => decodeCfEmail(hex))
    .replace(/\/cdn-cgi\/l\/email-protection#([0-9a-f]+)/g, (_, hex) => 'mailto:' + decodeCfEmail(hex))
    .replace(/\s+(?=<\/body>|$)/g, '');
}

export function sitemapPaths(xml) {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map(([, loc]) => new URL(loc).pathname);
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function request(href) {
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(href, { redirect: 'manual', headers: { 'user-agent': 'adb-live-check' } });
    if (response.status !== 429 || attempt === 3) return response;
    await sleep(3000 * (attempt + 1));
  }
}

async function repositoryCopy(href) {
  const path = localPath(href);
  try { return await readFile(root + path); } catch { return null; }
}

function sameContent(type, live, local) {
  if (type.includes('html')) return normalizeHtml(live.toString('utf8')) === normalizeHtml(local.toString('utf8'));
  return live.equals(local);
}

/** Fetch a URL and classify it: ok, missing (non-200), redirect or stale (differs from repo). */
async function check(href) {
  const response = await request(href);
  const type = response.headers.get('content-type') || '';
  const cache = response.headers.get('cf-cache-status') || '';
  if (response.status >= 300 && response.status < 400) return { href, status: response.status, problem: 'redirect', detail: response.headers.get('location'), type };
  const body = Buffer.from(await response.arrayBuffer());
  if (response.status !== 200) return { href, status: response.status, problem: 'missing', type, cache };
  const local = await repositoryCopy(href);
  if (local && !sameContent(type, body, local)) return { href, status: 200, problem: 'stale', type, cache, body };
  return { href, status: 200, type, body };
}

/** Is the problem only in the CDN? Ask again with a cache-buster. */
async function originVerdict(result) {
  const url = new URL(result.href);
  url.searchParams.set('adb-live-check', Date.now().toString(36));
  const fresh = await check(url.href).catch(() => null);
  if (!fresh) return 'origin unreachable';
  if (fresh.status !== 200) return `origin also ${fresh.status}: upload the file`;
  const local = await repositoryCopy(result.href);
  if (local && !sameContent(fresh.type, fresh.body, local)) return 'origin has an older or different version: upload it again';
  return 'origin is correct: purge this URL in the CDN cache';
}

async function main(args) {
  const sitemap = await readFile(root + 'sitemap.xml', 'utf8');
  const starts = args.length ? args : [...sitemapPaths(sitemap), ...EXTRA_START];
  const queue = starts.map(path => new URL(path, ORIGIN).href);
  const seen = new Set(queue);
  const problems = [];
  let checked = 0;
  while (queue.length) {
    const href = queue.shift();
    let result;
    try { result = await check(href); } catch (error) { result = { href, problem: 'error', detail: error.message }; }
    checked++;
    if (result.problem) {
      if (result.problem !== 'redirect' && result.problem !== 'error') result.detail = await originVerdict(result);
      problems.push(result);
    }
    if (result.body && /html|css|text|json|manifest|xml/.test(result.type)) {
      for (const link of extractLinks(result.type, result.body.toString('utf8'), href)) {
        if (!seen.has(link)) { seen.add(link); queue.push(link); }
      }
    }
    await sleep(DELAY_MS);
  }
  const home = await request(ORIGIN + '/');
  const absent = SECURITY_HEADERS.filter(name => !home.headers.has(name));
  if (absent.length) problems.push({ href: ORIGIN + '/', status: home.status, problem: 'headers', detail: `missing ${absent.join(', ')}: upload the root .htaccess` });
  for (const path of BLOCKED) {
    await sleep(DELAY_MS);
    const response = await request(ORIGIN + path);
    if (response.status === 200) problems.push({ href: ORIGIN + path, status: 200, problem: 'exposed', detail: 'source file is served: upload the root .htaccess and delete it from the server' });
  }
  for (const { href, status, problem, detail, cache } of problems) {
    console.log(`${problem.padEnd(8)} ${status ?? ''} ${href}${cache ? ` (cf-cache-status ${cache})` : ''}${detail ? `\n         ${detail}` : ''}`);
  }
  const failures = problems.filter(problem => problem.problem !== 'redirect');
  console.log(`${checked} URLs checked: ${failures.length} problem(s), ${problems.length - failures.length} redirect(s).`);
  if (failures.length) process.exitCode = 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main(process.argv.slice(2));
