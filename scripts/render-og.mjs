// Render real HTML/CSS in installed Chrome. Output remains static PNG files.
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, stat, realpath } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';

let chromium;
try { ({ chromium } = await import('playwright-core')); }
catch { console.error('Run npm install in the project directory first.'); process.exit(1); }
const root = resolve(fileURLToPath(new URL('../', import.meta.url)));
const cards = JSON.parse(await readFile(resolve(root, 'og/templates/cards.json'), 'utf8'));
const output = resolve(root, 'og/images');
await mkdir(output, { recursive:true });
const mime = { '.woff2':'font/woff2', '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.jpg':'image/jpeg', '.webp':'image/webp', '.png':'image/png', '.svg':'image/svg+xml' };
const server = createServer(async (req, res) => {
  try {
    let path = resolve(root, '.' + new URL(req.url, 'http://localhost').pathname);
    path = await realpath(path);
    if (!path.startsWith(root + sep) || !(await stat(path)).isFile()) throw new Error('Invalid path');
    res.writeHead(200, { 'Content-Type':mime[extname(path)] || 'application/octet-stream', 'Cache-Control':'no-store' });
    res.end(await readFile(path));
  } catch { res.writeHead(404); res.end(); }
});
let browser;
try {
  await new Promise((done, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', done); });
  const origin = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch({ channel:'chrome', headless:true });
  const page = await browser.newPage({ viewport:{width:1200,height:630}, deviceScaleFactor:1, reducedMotion:'reduce' });
  const failed = [];
  page.on('response', response => { if (response.status() >= 400) failed.push(response.url()); });
  await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  const pages = {};
  for (const card of cards) {
    await page.goto(`${origin}/og/templates/${card.id}.html`, { waitUntil:'networkidle' });
    const layout = await page.evaluate(async () => {
      const bodyFont = await document.fonts.load('400 22px "IBM Plex Sans"', 'ÆØÅ æøå');
      if (!bodyFont.length) throw new Error('IBM Plex Sans is missing. Run npm run fonts:install before OG rendering.');
      await document.fonts.ready;
      await Promise.all([...document.images].map(image => image.decode()));
      return { width:document.documentElement.scrollWidth, height:document.documentElement.scrollHeight,
        overflow:[...document.querySelectorAll('[data-fit]')].some(element => element.scrollWidth > element.clientWidth) };
    });
    if (layout.width !== 1200 || layout.height !== 630 || layout.overflow || failed.length) {
      throw new Error(`Layout or image load failed for ${card.id}: ${JSON.stringify({layout,failed})}`);
    }
    const bytes = await page.screenshot({ type:'png', animations:'disabled', clip:{x:0,y:0,width:1200,height:630} });
    const hash = createHash('sha256').update(bytes).digest('hex').slice(0,12);
    const path = `og/images/${card.id}-${hash}.png`;
    await writeFile(resolve(root, path), bytes);
    pages[card.id] = { path, alt:card.alt, route:card.route };
    if (card.id === 'design') await writeFile(resolve(output, 'design.png'), bytes);
    console.log(`Rendered ${path} (1200 × 630, ${Math.round(bytes.length / 1024)} KiB)`);
  }
  // Publish the manifest only after every image rendered successfully. Keep old
  // image files: existing social shares may still request their original URLs.
  await writeFile(resolve(root, 'og/manifest.json'), JSON.stringify({ width:1200, height:630, pages }, null, 2) + '\n');
  execFileSync('python3', ['scripts/build-products.py'], { cwd:root, stdio:'inherit' });
  execFileSync('python3', ['scripts/apply-og-metadata.py'], { cwd:root, stdio:'inherit' });
  console.log('OG images and page metadata are ready. Upload the PNG files before the updated HTML.');
} catch (error) {
  console.error(`OG rendering failed: ${error.message}`);
  console.error('Existing metadata and old preview images have been preserved.');
  process.exitCode = 1;
} finally {
  await browser?.close();
  await new Promise(done => server.close(done));
}
