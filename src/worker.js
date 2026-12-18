// How Many Drinks — Cloudflare Worker
// Serves the static app from ./public and counts drinks in fridge photos with Claude (POST /api/count).

const CATS = ['Soft drink','Water','Sparkling water','Juice','Energy drink','Sports drink','Iced tea / coffee','Milk / dairy','Beer','Cider','Wine','Spirits / RTD','Kombucha','Other'];
const MAX_PHOTOS = 6;
const MAX_BYTES = 5 * 1024 * 1024; // per photo, after the app shrinks it (~300 KB typical)
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const PROMPT = n => `You are doing a stocktake of drinks in a fridge from ${n} photo${n > 1 ? 's' : ''}. ${n > 1 ? 'The photos may show different shelves/doors of the SAME fridge, or overlap; do not double-count the same physical item seen in two photos.' : ''}
Work like a stock counter, one shelf at a time:
1. Find every door/section and every shelf (top to bottom), including door racks. Cans are often stacked two or more high on one shelf: treat each stacked layer as its own row. A stacked layer can look like the top of the can below it, so look for a seam or a second label partway up a column; if a column is taller than one can, it is a stack.
2. For each row, go left to right and record runs of identical products with how many units are in the run. Count units by counting the columns across the full width of the shelf; check your number against the shelf width so none are skipped at the edges.
3. Count only units you can actually see (front-facing, or clearly visible behind). Do not guess hidden stock. Ignore food and non-drink items.
Use the brand/variant from the label when readable (e.g. "Coca-Cola No Sugar"); when unreadable, describe it by colour and type and use the SAME description everywhere that product appears. Identify beer, cider and RTDs by brand or by typical look (stubbies, beer-style cans) rather than defaulting to soft drink.
For a sealed multipack, count the units inside if the pack size is printed, and set "pack".
Categories, use exactly one of: ${CATS.join(', ')}.
If the photo does not show a fridge or drinks, return {"shelves":[],"notes":"No drinks found in the photo."}.
Return JSON only, no prose:
{"shelves":[{"where":"e.g. Left door, shelf 2, back row","runs":[{"name":"","size":"e.g. 375ml can / 330ml bottle / 1L carton, or empty","pack":"","category":"","count":integer,"confidence":"high|medium|low"}]}],"notes":"one short sentence on anything that limited the count, or empty"}`;

const SECURITY_HEADERS = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(self), microphone=(), geolocation=()',
};

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
});

function withHeaders(res) {
  const r = new Response(res.body, res);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) r.headers.set(k, v);
  return r;
}

function toBase64(buf) {
  const bytes = new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

async function count(request, env) {
  if (!env.ANTHROPIC_API_KEY) return json({ error: 'not_configured' }, 503);

  const ip = request.headers.get('cf-connecting-ip') || 'anon';
  if (env.LIMITER) {
    const { success } = await env.LIMITER.limit({ key: ip });
    if (!success) return json({ error: 'rate_limited' }, 429);
  }

  let form;
  try { form = await request.formData(); } catch { return json({ error: 'bad_request' }, 400); }
  const files = form.getAll('photo').filter(f => f && typeof f === 'object' && 'arrayBuffer' in f);
  if (!files.length) return json({ error: 'no_photos' }, 400);
  if (files.length > MAX_PHOTOS) return json({ error: 'too_many_photos' }, 400);

  const content = [];
  for (const f of files) {
    if (!TYPES.includes(f.type) || f.size > MAX_BYTES) return json({ error: 'bad_photo' }, 400);
    content.push({ type: 'image', source: { type: 'base64', media_type: f.type, data: toBase64(await f.arrayBuffer()) } });
  }
  content.push({ type: 'text', text: PROMPT(files.length) });

  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({ model: env.MODEL || 'claude-sonnet-5-5', max_tokens: 8000, messages: [{ role: 'user', content }] }),
  });
  if (r.status === 429) return json({ error: 'busy' }, 503);
  if (!r.ok) { console.log('anthropic', r.status, await r.text()); return json({ error: 'upstream' }, 502); }

  const data = await r.json();
  const text = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
  const a = text.indexOf('{'), b = text.lastIndexOf('}');
  let out;
  try { out = JSON.parse(text.slice(a, b + 1)); } catch { return json({ error: 'unreadable' }, 502); }
  return json({ shelves: Array.isArray(out.shelves) ? out.shelves : [], notes: String(out.notes || '') });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname.startsWith('www.')) {
      url.hostname = url.hostname.slice(4);
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname === '/api/count') {
      if (request.method !== 'POST') return withHeaders(json({ error: 'method' }, 405));
      try { return withHeaders(await count(request, env)); }
      catch (e) { console.log(e); return withHeaders(json({ error: 'server' }, 500)); }
    }
    return withHeaders(await env.ASSETS.fetch(request));
  },
};
