// Local preview: node scripts/preview-products.mjs [port]
// Runs the real Worker handler against SQLite; never simulates a successful save.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { realpathSync } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import worker from '../feedback/worker.mjs';

const root = realpathSync(fileURLToPath(new URL('../', import.meta.url)));
const port = Number(process.argv[2] || 4173);
const origin = `http://127.0.0.1:${port}`;
const dbPath = resolve(tmpdir(), 'adb-product-feedback-preview.sqlite');
const sqlite = new DatabaseSync(dbPath);
sqlite.exec(await readFile(new URL('../feedback/migrations/0001_feedback.sql', import.meta.url), 'utf8'));
const DB = {
  prepare(sql) {
    return { bind(...values) {
      return {
        async run() { return sqlite.prepare(sql).run(...values); },
        async first() { return sqlite.prepare(sql).get(...values); }
      };
    } };
  }
};
const types = { '.woff2': 'font/woff2', '.html': 'text/html; charset=utf-8', '.md': 'text/markdown; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json' };

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, origin);
    if (url.pathname === '/api/feedback') {
      const request = new Request(url, { method: req.method, headers: req.headers,
        ...(req.method === 'POST' ? { body: req, duplex: 'half' } : {}) });
      const result = await worker.fetch(request, { DB, FEEDBACK_ORIGIN: origin });
      res.writeHead(result.status, Object.fromEntries(result.headers));
      res.end(Buffer.from(await result.arrayBuffer()));
      return;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); res.end(); return; }
    const pathname = decodeURIComponent(url.pathname);
    if (pathname.split('/').some(part => part.startsWith('.') && part !== '')) throw new Error('Private path');
    let path = resolve(root, '.' + pathname);
    if (!path.startsWith(root + sep) && path !== root) throw new Error('Outside root');
    if ((await stat(path)).isDirectory()) {
      if (!url.pathname.endsWith('/')) { res.writeHead(308, { Location: url.pathname + '/' + url.search }); res.end(); return; }
      path = resolve(path, 'index.html');
    }
    path = realpathSync(path);
    if (!path.startsWith(root + sep)) throw new Error('Outside root');
    const body = await readFile(path);
    res.writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Ikke funnet'); }
});
server.on('error', error => {
  console.error(`Could not start preview: ${error.message}`);
  sqlite.close();
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => {
  console.log(`ADB preview: ${origin}/products/`);
  console.log(`Local feedback: ${dbPath}`);
});
process.on('SIGINT', () => server.close(() => { sqlite.close(); process.exit(); }));
