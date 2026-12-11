// Bromic connector proxy (Cloudflare Worker), for the IT team. See proxy/README.md.
// HubSpot, ZoomInfo, ConstructConnect, BCI Central and Glenigan refuse calls from a web page (CORS), so the hubs call this Worker:
//   <worker>/<connector>/<path>?<query>   e.g.  /hubspot/crm/v3/objects/contacts?limit=1
// It forwards to an ALLOW-LISTED upstream host only, adds CORS for the hubs' own origins only, signs the call with the Worker's own
// secret when it has one (KEY_<CONNECTOR>), else with the key the browser sent in X-Connector-Key, and never logs a body or a key.
// GET /health says which connectors hold a key here (never the key) and which hosts each may reach.
const CONNECTORS = {
  hubspot: { base: 'https://api.hubapi.com', hosts: ['api.hubapi.com'], auth: 'bearer' },
  zoominfo: { base: 'https://api.zoominfo.com', hosts: ['api.zoominfo.com'], auth: 'bearer' },        // [[VERIFY: vendor API docs — IT]]
  constructconnect: { base: '', hosts: [], auth: 'bearer' },                                           // [[VERIFY: vendor API docs — IT]]
  bci: { base: '', hosts: [], auth: 'bearer' },                                                        // [[VERIFY: vendor API docs — IT]]
  glenigan: { base: '', hosts: [], auth: 'bearer' },                                                   // [[VERIFY: vendor API docs — IT]]
};
const PASS_REQ = ['content-type', 'accept'];
const PASS_RES = ['content-type', 'retry-after', 'x-hubspot-ratelimit-remaining', 'x-hubspot-ratelimit-daily-remaining'];
const list = (v) => String(v || '').split(',').map((s) => s.trim()).filter(Boolean);
const up = (id) => id.toUpperCase().replace(/[^A-Z0-9]/g, '_');

function conf(env, id) {
  const c = CONNECTORS[id]; if (!c) return null;
  const hosts = list(env['HOSTS_' + up(id)]); // HOSTS_<ID> replaces the built-in allow-list when set
  return { base: env['BASE_' + up(id)] || c.base, hosts: hosts.length ? hosts : c.hosts, auth: env['AUTH_' + up(id)] || null, defAuth: c.auth, secret: env['KEY_' + up(id)] || '' };
}
function cors(env, origin) {
  const ok = list(env.ALLOWED_ORIGINS);
  if (!origin || !ok.includes(origin)) return null;
  return { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type,Accept,X-Connector-Key,X-Connector-Base,X-Connector-Auth', 'Access-Control-Max-Age': '600', Vary: 'Origin' };
}
const json = (o, status, h) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...(h || {}) } });
function authHeader(style, key) {
  if (!style || style === 'bearer') return ['Authorization', 'Bearer ' + key];
  if (style.startsWith('header:') && /^[A-Za-z0-9-]{1,64}$/.test(style.slice(7))) return [style.slice(7), key];
  return ['Authorization', 'Bearer ' + key];
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), origin = req.headers.get('Origin') || '';
    const ch = cors(env, origin);
    // Only the hubs' own pages may call it from a browser. A request with no Origin (a server, curl) is refused too, unless
    // ALLOW_NO_ORIGIN is "true" (for IT's own tests).
    if (!ch && !(origin === '' && env.ALLOW_NO_ORIGIN === 'true')) return json({ error: 'origin not allowed' }, 403);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: ch });
    // Optional: behind Cloudflare Access, require a signed-in user.
    if (env.REQUIRE_ACCESS === 'true' && !req.headers.get('Cf-Access-Authenticated-User-Email')) return json({ error: 'sign in required' }, 401, ch);

    const parts = url.pathname.split('/').filter(Boolean);
    if (parts[0] === 'health') {
      const out = {}; for (const id of Object.keys(CONNECTORS)) { const c = conf(env, id); out[id] = { secret: !!c.secret, hosts: c.hosts }; }
      return json({ ok: true, connectors: out }, 200, ch);
    }
    const id = parts.shift(), c = id && conf(env, id);
    if (!c) return json({ error: 'unknown connector' }, 404, ch);

    // The upstream: the browser may name a base URL (vendors whose host IT has not fixed), but only a host on the allow-list.
    let base;
    try { base = new URL(req.headers.get('X-Connector-Base') || c.base); } catch (e) { return json({ error: 'no base URL for this connector' }, 400, ch); }
    if (base.protocol !== 'https:' || !c.hosts.includes(base.hostname)) return json({ error: 'host not allowed for this connector', host: base.hostname }, 403, ch);
    const target = new URL(base.origin + base.pathname.replace(/\/+$/, '') + '/' + parts.join('/') + url.search);
    if (target.hostname !== base.hostname) return json({ error: 'host not allowed' }, 403, ch);

    const key = c.secret || req.headers.get('X-Connector-Key') || '';
    if (!key) return json({ error: 'no key: set KEY_' + up(id) + ' on the Worker or a key in Settings' }, 401, ch);
    const h = new Headers();
    for (const n of PASS_REQ) { const v = req.headers.get(n); if (v) h.set(n, v); }
    const [an, av] = authHeader(c.auth || req.headers.get('X-Connector-Auth') || c.defAuth, key); h.set(an, av);

    const r = await fetch(target.toString(), { method: req.method, headers: h, body: ['GET', 'HEAD'].includes(req.method) ? undefined : req.body, redirect: 'manual' });
    const out = new Headers(ch); out.set('Cache-Control', 'no-store');
    for (const n of PASS_RES) { const v = r.headers.get(n); if (v) out.set(n, v); }
    return new Response(r.body, { status: r.status, headers: out });
  },
};
