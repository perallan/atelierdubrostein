import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import worker, { validateFeedback } from './worker.mjs';

const origin = 'https://atelierdubrostein.no';
function reply(overrides = {}) {
  return { request_id: crypto.randomUUID(), product_id: 'jersey-01', reaction: 'like',
    usual_size: 'unspecified', fit_preference: 'unspecified', purchase_intent: 'unspecified',
    hesitation: 'unspecified', entry_source: 'direct', comment: '', website: '', ...overrides };
}
function request(data, headers = {}, method = 'POST') {
  return new Request(origin + '/api/feedback', { method,
    headers: { Origin: origin, 'Content-Type': 'application/json', ...headers },
    ...(method === 'POST' ? { body: typeof data === 'string' ? data : JSON.stringify(data) } : {}) });
}
async function database() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(await readFile(new URL('./migrations/0001_feedback.sql', import.meta.url), 'utf8'));
  return {
    sqlite,
    DB: { prepare(sql) { return { bind(...values) { return {
      async run() { return sqlite.prepare(sql).run(...values); },
      async first() { return sqlite.prepare(sql).get(...values); }
    }; } }; } }
  };
}

test('one required reaction is enough; optional answers remain unspecified', async () => {
  const { sqlite, DB } = await database();
  try {
    const response = await worker.fetch(request(reply()), { DB });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { saved: true });
    const row = sqlite.prepare('SELECT * FROM feedback').get();
    assert.equal(row.reaction, 'like');
    assert.equal(row.usual_size, 'unspecified');
    assert.match(row.created_date, /^\d{4}-\d{2}-\d{2}$/);
  } finally { sqlite.close(); }
});

test('retry of unchanged payload creates one row; changed payload requires a fresh ID', async () => {
  const { sqlite, DB } = await database();
  try {
    const data = reply({ product_id: 'bib-01', usual_size: 'L', purchase_intent: 'maybe' });
    assert.equal((await worker.fetch(request(data), { DB })).status, 200);
    assert.equal((await worker.fetch(request(data), { DB })).status, 200);
    assert.equal(sqlite.prepare('SELECT count(*) AS n FROM feedback').get().n, 1);
    assert.equal((await worker.fetch(request({ ...data, reaction: 'unsure' }), { DB })).status, 409);
    assert.equal(sqlite.prepare('SELECT reaction FROM feedback').get().reaction, 'like');
  } finally { sqlite.close(); }
});

test('identity fields and arbitrary query/referrer data are never persisted', async () => {
  const { sqlite, DB } = await database();
  try {
    const data = reply({ email: 'private@example.test', ip: '192.0.2.1', user_agent: 'secret',
      referrer: 'https://example.test/?person=secret', comment: '  Fine ermer.  ' });
    const response = await worker.fetch(request(data, { 'CF-Connecting-IP': '192.0.2.2', Cookie: 'id=secret' }), { DB });
    assert.equal(response.status, 200);
    const row = sqlite.prepare('SELECT * FROM feedback').get();
    assert.equal(row.comment, 'Fine ermer.');
    assert.doesNotMatch(JSON.stringify(row), /private@|192\.0\.2|user_agent|referrer|secret/);
  } finally { sqlite.close(); }
});

test('all enum fields and the request ID are validated, not just the browser inputs', async () => {
  for (const field of ['product_id', 'reaction', 'usual_size', 'fit_preference', 'purchase_intent', 'hesitation', 'entry_source', 'request_id']) {
    const response = await worker.fetch(request(reply({ [field]: 'injected' })), {});
    assert.equal(response.status, 422, field);
  }
  assert.equal(validateFeedback(null), null);
  assert.equal(validateFeedback([]), null);
  assert.equal(validateFeedback(reply({ comment: 42 })), null);
  assert.equal(validateFeedback(reply({ comment: 'x'.repeat(501) })), null);
});

test('cross-origin, cross-site and non-JSON requests are rejected', async () => {
  assert.equal((await worker.fetch(request(reply(), { Origin: 'https://other.test' }), {})).status, 403);
  assert.equal((await worker.fetch(request(reply(), { 'Sec-Fetch-Site': 'cross-site' }), {})).status, 403);
  assert.equal((await worker.fetch(request(reply(), { 'Content-Type': 'text/plain' }), {})).status, 415);
  const missingOrigin = request(reply());
  missingOrigin.headers.delete('Origin');
  assert.equal((await worker.fetch(missingOrigin, {})).status, 403);
});

test('malformed and oversized bodies never reach storage', async () => {
  assert.equal((await worker.fetch(request('{'), {})).status, 400);
  assert.equal((await worker.fetch(request('x'.repeat(8193)), {})).status, 413);
  assert.equal((await worker.fetch(request('{}', { 'Content-Length': '9000' }), {})).status, 413);
  assert.equal((await worker.fetch(request(reply({ website: 'spam.test' })), {})).status, 422);
});

test('a missing or failing database never returns a success receipt', async () => {
  assert.equal((await worker.fetch(request(reply()), {})).status, 503);
  const failure = await worker.fetch(request(reply()), { DB: { prepare() { throw new Error('Unavailable'); } } });
  assert.equal(failure.status, 503);
  assert.deepEqual(await failure.json(), { saved: false });
});

test('local origin can be explicitly configured; other paths and methods stay closed', async () => {
  const { sqlite, DB } = await database();
  try {
    assert.equal((await worker.fetch(request(undefined, {}, 'GET'), { DB })).status, 405);
    assert.equal((await worker.fetch(new Request(origin + '/api/private'), { DB })).status, 404);
    const local = request(reply(), { Origin: 'http://127.0.0.1:4173' });
    assert.equal((await worker.fetch(local, { DB, FEEDBACK_ORIGIN: 'http://127.0.0.1:4173' })).status, 200);
  } finally { sqlite.close(); }
});
