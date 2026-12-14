// Tell IndexNow search engines (Bing, Yandex, Seznam, Naver …) which public pages changed.
//
// Usage, from the repository root, after the FTP upload is finished:
//   node scripts/indexnow.mjs --changed <git-ref>      pages changed since <git-ref> (dry run)
//   node scripts/indexnow.mjs --all                    every URL in sitemap.xml (dry run)
//   node scripts/indexnow.mjs /jersey-01/ /bib-01/      named pages (dry run)
//   add --send to actually notify IndexNow.
//
// Only URLs listed in sitemap.xml are sent: noindex pages, Markdown copies and assets are
// skipped. Before sending, the live key file must match the key in the repository, so a
// submission never runs against a site that cannot prove ownership. Run it after uploading:
// IndexNow makes crawlers fetch the pages at once, and they should find the new version.
import { readFile, readdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const HOST = 'atelierdubrostein.no';
export const ORIGIN = `https://${HOST}`;
export const ENDPOINT = 'https://api.indexnow.org/indexnow';
const root = fileURLToPath(new URL('../', import.meta.url));

/** The key is the name of a root .txt file whose only content is that same key. */
export async function findKey(directory = root) {
  for (const name of await readdir(directory)) {
    const match = name.match(/^([a-zA-Z0-9-]{8,128})\.txt$/);
    if (!match) continue;
    const content = (await readFile(directory + '/' + name, 'utf8')).trim();
    if (content === match[1]) return content;
  }
  throw Error('No IndexNow key file (<key>.txt containing <key>) in the repository root.');
}

export function sitemapUrls(xml) {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map(m => m[1]);
}

/** URLs that are new in the sitemap or have a different lastmod than before. */
export function sitemapChanges(beforeXml, afterXml) {
  const entries = xml => new Map([...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, body]) => [body.match(/<loc>\s*([^<\s]+)/)?.[1], body.match(/<lastmod>\s*([^<\s]+)/)?.[1] || '']));
  const before = entries(beforeXml);
  return [...entries(afterXml)].filter(([url, lastmod]) => url && before.get(url) !== lastmod).map(([url]) => url);
}

/** Map a repository path to the public page it changes, or null if it is not a page. */
export function pageForFile(file) {
  const match = file.match(/^(?:(.+)\/)?index\.(?:html|md)$/);
  if (!match) return null;
  return match[1] ? `${ORIGIN}/${match[1]}/` : `${ORIGIN}/`;
}

/** Accept full URLs on this host or root-relative paths; return a normalized URL. */
export function normalize(value) {
  const url = new URL(value, ORIGIN + '/');
  if (url.host !== HOST || url.protocol !== 'https:') throw Error(`Not a URL on ${ORIGIN}: ${value}`);
  url.hash = '';
  url.search = '';
  if (!url.pathname.endsWith('/') && !/\.[a-z0-9]+$/i.test(url.pathname)) url.pathname += '/';
  return url.href;
}

/** Keep only sitemap URLs, in sitemap order, without duplicates. */
export function selectUrls(candidates, listed) {
  const wanted = new Set(candidates);
  return {
    send: listed.filter(url => wanted.has(url)),
    skipped: [...wanted].filter(url => !listed.includes(url)),
  };
}

export function payload(key, urlList) {
  return { host: HOST, key, keyLocation: `${ORIGIN}/${key}.txt`, urlList };
}

const MEANING = {
  200: 'OK: URLs received.',
  202: 'Accepted: URLs received; the key is being validated.',
  400: 'Bad request: invalid format.',
  403: 'Forbidden: the key is not valid or the key file was not found.',
  422: 'Unprocessable: a URL does not belong to the host, or the key does not match.',
  429: 'Too many requests: wait before submitting again.',
};

async function main(argv) {
  const send = argv.includes('--send');
  const args = argv.filter(arg => arg !== '--send');
  const listed = sitemapUrls(await readFile(root + 'sitemap.xml', 'utf8'));
  let candidates;
  if (args[0] === '--all') {
    candidates = listed;
  } else if (args[0] === '--changed') {
    if (!args[1]) throw Error('Give a git ref, e.g. --changed HEAD~1 or --changed origin/main.');
    const files = execFileSync('git', ['diff', '--name-only', `${args[1]}..HEAD`], { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean);
    candidates = files.map(pageForFile).filter(Boolean);
    if (files.includes('sitemap.xml')) {
      // Pages added to the sitemap, or given a new lastmod, count as changed too.
      let before = '';
      try { before = execFileSync('git', ['show', `${args[1]}:sitemap.xml`], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch {}
      candidates.push(...sitemapChanges(before, await readFile(root + 'sitemap.xml', 'utf8')));
    }
  } else if (args.length) {
    candidates = args.map(normalize);
  } else {
    throw Error('Nothing to do. Use --changed <git-ref>, --all or one or more page paths. Add --send to submit.');
  }

  const { send: urls, skipped } = selectUrls(candidates, listed);
  for (const url of skipped) console.log(`Skip (not in sitemap.xml): ${url}`);
  if (!urls.length) {
    console.log('No indexable pages to submit.');
    return;
  }
  const key = await findKey();
  console.log(`${urls.length} URL(s):\n${urls.map(url => '  ' + url).join('\n')}`);
  if (!send) {
    console.log('Dry run. Add --send to notify IndexNow.');
    return;
  }

  const live = await fetch(`${ORIGIN}/${key}.txt`, { signal: AbortSignal.timeout(20000) });
  const liveKey = live.ok ? (await live.text()).trim() : '';
  if (liveKey !== key) throw Error(`Live key file ${ORIGIN}/${key}.txt is missing or different (HTTP ${live.status}). Upload it first.`);

  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload(key, urls)),
    signal: AbortSignal.timeout(30000),
  });
  const message = MEANING[response.status] || (await response.text()).slice(0, 300);
  console.log(`IndexNow: HTTP ${response.status}. ${message}`);
  if (!response.ok) process.exitCode = 1;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main(process.argv.slice(2)).catch(error => {
    console.error(`IndexNow failed: ${error.message}`);
    process.exitCode = 1;
  });
}
