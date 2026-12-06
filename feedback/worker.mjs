const ENUMS = {
  product_id: ['jersey-01', 'bib-01'],
  reaction: ['like', 'unsure', 'not_for_me'],
  usual_size: ['unspecified', 'unsure', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'],
  fit_preference: ['unspecified', 'unsure', 'race', 'regular', 'relaxed'],
  purchase_intent: ['unspecified', 'likely', 'maybe', 'unlikely', 'no'],
  hesitation: ['unspecified', 'price', 'sizing', 'materials', 'testing', 'delivery', 'nothing', 'other'],
  entry_source: ['direct', 'facebook', 'instagram', 'linkedin', 'strava', 'bike2work', 'torrox', 'qr']
};

export function validateFeedback(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  if (typeof input.request_id !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(input.request_id)) return null;
  const data = { request_id: input.request_id };
  for (const [name, allowed] of Object.entries(ENUMS)) {
    if (!allowed.includes(input[name])) return null;
    data[name] = input[name];
  }
  if (typeof input.comment !== 'string' || [...input.comment].length > 500) return null;
  data.comment = input.comment.trim();
  return data; // Unknown fields, including identity and browser data, are dropped.
}

function json(status, body) {
  return Response.json(body, { status, headers: {
    'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'
  } });
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/api/feedback') return json(404, { saved: false });
    if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
    // No CORS: the public API accepts same-origin form requests only.
    const origin = request.headers.get('Origin');
    const allowedOrigin = env.FEEDBACK_ORIGIN || 'https://atelierdubrostein.no';
    if (origin !== allowedOrigin) return json(403, { saved: false });
    if (request.headers.get('Sec-Fetch-Site') === 'cross-site') return json(403, { saved: false });
    if (!request.headers.get('Content-Type')?.startsWith('application/json')) return json(415, { saved: false });
    if (Number(request.headers.get('Content-Length')) > 8192) return json(413, { saved: false });

    let input;
    try {
      // Bound the streamed body too; Content-Length is not required or trusted.
      const reader = request.body?.getReader();
      if (!reader) return json(400, { saved: false });
      const chunks = [];
      let length = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        length += value.byteLength;
        if (length > 8192) { await reader.cancel(); return json(413, { saved: false }); }
        chunks.push(value);
      }
      const bytes = new Uint8Array(length);
      let offset = 0;
      for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
      input = JSON.parse(new TextDecoder().decode(bytes));
    } catch { return json(400, { saved: false }); }

    if (input?.website) return json(422, { saved: false });
    const data = validateFeedback(input);
    if (!data) return json(422, { saved: false });
    if (!env.DB) return json(503, { saved: false });
    try {
      // Retry-safe insert. Keep the exact response payload for conflict checking,
      // but never retain request headers, IP, user agent, cookies or full URLs.
      const payload = JSON.stringify(data);
      await env.DB.prepare(`INSERT OR IGNORE INTO feedback
        (request_id, product_id, reaction, usual_size, fit_preference,
         purchase_intent, hesitation, entry_source, comment, payload)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(
          data.request_id, data.product_id, data.reaction, data.usual_size,
          data.fit_preference, data.purchase_intent, data.hesitation,
          data.entry_source, data.comment, payload
        ).run();
      const saved = await env.DB.prepare('SELECT payload FROM feedback WHERE request_id = ?')
        .bind(data.request_id).first();
      if (!saved) return json(503, { saved: false });
      if (saved.payload !== payload) return json(409, { saved: false });
      return json(200, { saved: true });
    } catch {
      return json(503, { saved: false });
    }
  }
};
