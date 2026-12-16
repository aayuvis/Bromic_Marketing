// Connectors and Settings for both hubs (owner, 11 Dec 2026: "connectors to zoom info, construct connect, bci and glennigans to start
// with along with hubspot"; "a settings button with pin protection to enter connector api, including Claude enterprise").
// Loaded with a plain <script> tag by the Content Hub and the BD Hub; it needs nothing else on the page.
//
// window.BZC (the contract the hubs build on):
//   list()                    → [{ id, name, kind, ready, needsProxy }]
//   ready(id)                 → true when a key is saved (or the proxy holds it) AND Settings are unlocked in this tab
//   openSettings(focusId?)    → the PIN-protected Settings sheet, opened on that connector
//   mountButton(el)           → a gear button "Settings" inside el (or el itself, when it is a button)
//   fetch(id, path, opts)     → Promise<Response>. CRM and data vendors go through the connector proxy (proxy/worker.js);
//                               'claude' goes straight to the Anthropic API (or the enterprise gateway set in Settings)
//   claude()                  → Promise<an Anthropic SDK client for the browser>; rejects when Claude is not ready
//   model()                   → the model chosen in Settings (picked from the Models API list at run time, never written in a file)
//   on('change', fn)          → fn() after unlock, lock, save or forget; returns an unsubscribe
// Extras the hubs may use:
//   connectLine(id)           → HTML: one plain line, "Connect HubSpot in Settings", with the gear (the no-key state of a feature)
//   status(id)                → 'off' | 'saved' | 'ok' | 'fail'
//   estimate({system,user})   → Promise<{ input, maxOut, remaining, ok }>: counted by the API before anything is sent
//   ask({system,user,effort,onText,signal}) → Promise<{ text, stop, usage, truncated }>: counts, refuses over budget, streams,
//                               (user may be a string or an array of content blocks, e.g. an image block and a text block)
//                               caches the system prompt, checks stop_reason (refusal → rejects; max_tokens → truncated: true)
//   budget()                  → { month, used, limit, remaining }
//
// Security, said plainly on the sheet: keys live only in this browser, encrypted with a key made from the PIN (PBKDF2 → AES-GCM),
// unlocked in memory for this tab only. The PIN is a deterrent, not security. Keys are never in the repo, the shared store, a URL
// or a log. The proxy can hold the keys as its own secrets instead, which is the recommended set-up.
(function () {
  if (window.BZC) return;
  const LS = 'bromic-bzc-v1', ITER = 310000;
  // The Anthropic SDK is loaded from jsDelivr at an exact version only when Claude is first used. It is not vendored here because the
  // SDK's own bundle carries model identifiers in its deprecation tables, and no file in this repo may carry one. IT can self-host
  // it: set window.BZC_SDK_URL before this script loads.
  const SDK_URL = window.BZC_SDK_URL || 'https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.20.0/+esm';
  const VERIFY = '[[VERIFY: vendor API docs — IT]]';
  // needsProxy: the vendor refuses calls from a web page (CORS), so the call goes through the connector proxy.
  const DEFS = [
    { id: 'hubspot', name: 'HubSpot', kind: 'crm', needsProxy: true, base: 'https://api.hubapi.com', auth: 'bearer', test: '/crm/v3/objects/contacts?limit=1',
      help: 'A private app access token (Settings → Integrations → Private apps in HubSpot) with the CRM contacts, companies and deals scopes, and sequences for enrolment.', fixed: true },
    { id: 'zoominfo', name: 'ZoomInfo', kind: 'data', needsProxy: true, base: 'https://api.zoominfo.com', auth: 'bearer', test: '',
      help: 'Needs a ZoomInfo API contract. Base URL, sign-in style and test path come from their API docs ' + VERIFY + '. Until then, import their CSV export.' },
    { id: 'constructconnect', name: 'ConstructConnect', kind: 'data', needsProxy: true, base: '', auth: 'bearer', test: '',
      help: 'Needs a ConstructConnect API contract ' + VERIFY + '. Until then, import their CSV or XLSX export.' },
    { id: 'bci', name: 'BCI Central', kind: 'data', needsProxy: true, base: '', auth: 'bearer', test: '',
      help: 'Needs a BCI Central API contract ' + VERIFY + '. Until then, import their CSV or XLSX export.' },
    { id: 'glenigan', name: 'Glenigan', kind: 'data', needsProxy: true, base: '', auth: 'bearer', test: '',
      help: 'Needs a Glenigan API contract ' + VERIFY + '. Until then, import their CSV or XLSX export.' },
    { id: 'claude', name: 'Claude', kind: 'ai', needsProxy: false, base: 'https://api.anthropic.com', auth: 'x-api-key', test: '/v1/models',
      help: 'An Anthropic Console API key, or the key your Claude Enterprise organisation issues for this use. Calls go from this browser straight to Anthropic, or to your enterprise gateway if you set one.' },
  ];
  const DEF = Object.fromEntries(DEFS.map((d) => [d.id, d]));

  // ---------- storage (plain settings + encrypted keys) ----------
  const read = () => { try { return JSON.parse(localStorage.getItem(LS) || 'null') || {}; } catch (e) { return {}; } };
  let C = read();
  const blank = () => ({ v: 1, salt: '', check: null, proxy: '', conn: {}, claude: { base: '', model: '', budget: 2000000, maxTokens: 16000, models: [] }, usage: { month: '', used: 0 } });
  C = { ...blank(), ...C, claude: { ...blank().claude, ...(C.claude || {}) }, usage: { ...blank().usage, ...(C.usage || {}) }, conn: C.conn || {} };
  const save = () => { try { localStorage.setItem(LS, JSON.stringify(C)); } catch (e) { /* storage blocked: settings last this tab only */ } };
  const cn = (id) => (C.conn[id] = C.conn[id] || { base: '', auth: '', test: '', proxyKey: false, key: null, st: 'off', msg: '' });

  // ---------- crypto ----------
  let AES = null; const MEM = {}; let fails = 0, waitUntil = 0;
  const te = new TextEncoder(), td = new TextDecoder();
  const b64 = (u8) => { let s = ''; u8 = new Uint8Array(u8); for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  async function derive(pin, salt) {
    const base = await crypto.subtle.importKey('raw', te.encode(pin), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function enc(key, txt) { const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, te.encode(txt)); return { iv: b64(iv), ct: b64(ct) }; }
  async function dec(key, o) { return td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(o.iv) }, key, unb64(o.ct))); }
  const hasPin = () => !!(C.salt && C.check);
  const unlocked = () => !!AES;
  async function setPin(pin) {
    const salt = crypto.getRandomValues(new Uint8Array(16)), key = await derive(pin, salt);
    const keep = {}; for (const id of Object.keys(MEM)) keep[id] = MEM[id];
    C.salt = b64(salt); C.check = await enc(key, 'bromic-ok');
    for (const id of Object.keys(C.conn)) C.conn[id].key = keep[id] ? await enc(key, keep[id]) : null; // a PIN change re-encrypts what is open
    AES = key; save(); emit();
  }
  async function unlock(pin) {
    if (Date.now() < waitUntil) throw new Error('wait');
    const key = await derive(pin, unb64(C.salt));
    try { if ((await dec(key, C.check)) !== 'bromic-ok') throw 0; } catch (e) { fails++; if (fails >= 5) { waitUntil = Date.now() + 30000; fails = 0; } throw new Error('pin'); }
    fails = 0; AES = key;
    for (const [id, c] of Object.entries(C.conn)) if (c.key) { try { MEM[id] = await dec(key, c.key); } catch (e) { c.key = null; } }
    emit();
  }
  function lock() { AES = null; for (const k of Object.keys(MEM)) delete MEM[k]; CLIENT = null; emit(); }
  function forget() { try { localStorage.removeItem(LS); } catch (e) { /* nothing kept */ } AES = null; for (const k of Object.keys(MEM)) delete MEM[k]; CLIENT = null; C = blank(); emit(); }
  async function setKey(id, key) {
    if (!AES) throw new Error('locked');
    const c = cn(id); key = String(key || '').trim();
    if (key) { c.key = await enc(AES, key); MEM[id] = key; } else { c.key = null; delete MEM[id]; }
    c.st = key || c.proxyKey ? 'saved' : 'off'; c.msg = ''; if (id === 'claude') CLIENT = null; save(); emit();
  }

  // ---------- events ----------
  const subs = new Set();
  function emit() { subs.forEach((f) => { try { f(); } catch (e) { /* a listener's own problem */ } }); if (SHEET && !SHEET.hidden) render(); paintGears(); }
  const on = (ev, fn) => { if (ev !== 'change' || typeof fn !== 'function') return () => {}; subs.add(fn); return () => subs.delete(fn); };

  // ---------- readiness ----------
  const hasKey = (id) => !!MEM[id] || (DEF[id] && DEF[id].needsProxy && !!cn(id).proxyKey);
  const baseOf = (id) => (cn(id).base || (id === 'claude' ? C.claude.base : '') || DEF[id].base || '').replace(/\/+$/, '');
  function ready(id) {
    const d = DEF[id]; if (!d || !AES || !hasKey(id)) return false;
    if (d.needsProxy && !C.proxy) return false;
    if (d.needsProxy && !d.fixed && !baseOf(id)) return false;
    return true;
  }
  const status = (id) => { if (!DEF[id]) return 'off'; const c = cn(id); if (!hasKey(id) && !c.key) return 'off'; return c.st === 'ok' || c.st === 'fail' ? c.st : 'saved'; };
  const list = () => DEFS.map((d) => ({ id: d.id, name: d.name, kind: d.kind, ready: ready(d.id), needsProxy: d.needsProxy }));

  // ---------- fetch ----------
  function authHeaders(id, key) {
    const a = cn(id).auth || DEF[id].auth;
    if (!key) return {};
    if (a === 'bearer') return { Authorization: 'Bearer ' + key };
    if (a === 'x-api-key') return { 'x-api-key': key };
    if (a.startsWith('header:')) return { [a.slice(7)]: key };
    return { Authorization: 'Bearer ' + key };
  }
  async function bfetch(id, path, opts) {
    opts = opts || {}; const d = DEF[id];
    if (!d) throw new Error('unknown connector ' + id);
    if (!ready(id)) { const e = new Error('not-ready'); e.code = 'not-ready'; e.connector = id; throw e; }
    path = String(path || '/'); if (!path.startsWith('/')) path = '/' + path;
    const headers = { ...(opts.headers || {}) };
    if (opts.body && typeof opts.body !== 'string' && !(opts.body instanceof FormData) && !(opts.body instanceof Blob)) { opts = { ...opts, body: JSON.stringify(opts.body) }; headers['Content-Type'] = headers['Content-Type'] || 'application/json'; }
    if (!d.needsProxy) {
      Object.assign(headers, authHeaders(id, MEM[id]), { 'anthropic-version': headers['anthropic-version'] || '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' });
      return fetch(baseOf(id) + path, { method: opts.method || 'GET', body: opts.body, headers, signal: opts.signal });
    }
    // Through the proxy: <proxy>/<connector><path>. The proxy picks the upstream host from its own allow-list and uses its own
    // secret when it has one; otherwise it passes on the key the browser sends here (over HTTPS, in a header, never in the URL).
    if (MEM[id]) headers['X-Connector-Key'] = MEM[id];
    if (!d.fixed && baseOf(id)) headers['X-Connector-Base'] = baseOf(id);
    headers['X-Connector-Auth'] = cn(id).auth || d.auth;
    return fetch(C.proxy.replace(/\/+$/, '') + '/' + id + path, { method: opts.method || 'GET', body: opts.body, headers, signal: opts.signal });
  }

  // ---------- Claude ----------
  let CLIENT = null, SDK = null;
  async function claude() {
    if (!ready('claude')) { const e = new Error('not-ready'); e.code = 'not-ready'; e.connector = 'claude'; throw e; }
    if (CLIENT) return CLIENT;
    SDK = SDK || (await import(SDK_URL));
    const Anthropic = SDK.default || SDK.Anthropic;
    CLIENT = new Anthropic({ apiKey: MEM.claude, ...(C.claude.base ? { baseURL: C.claude.base.replace(/\/+$/, '') } : {}), dangerouslyAllowBrowser: true, maxRetries: 2 });
    CLIENT.__SDK = Anthropic;
    return CLIENT;
  }
  // The Models API, read when Claude is tested: the picker lists what this key can use; the default is the newest Opus in the list
  // (the API lists newest first). Kept in this browser with the capabilities the request builder needs.
  async function refreshModels() {
    const c = await claude(), out = [];
    for await (const m of c.models.list({ limit: 100 })) {
      const cap = m.capabilities || {};
      const adaptive = !!(cap.thinking && cap.thinking.types && cap.thinking.types.adaptive && cap.thinking.types.adaptive.supported);
      const effort = !!(cap.effort && cap.effort.supported);
      out.push({ id: m.id, name: m.display_name || m.id, maxOut: m.max_tokens || 0, ctx: m.max_input_tokens || 0, adaptive, effort });
    }
    C.claude.models = out; if (C.claude.model && !out.some((m) => m.id === C.claude.model)) C.claude.model = ''; save();
    return out;
  }
  const model = () => { const ms = C.claude.models || []; if (C.claude.model && ms.some((m) => m.id === C.claude.model)) return C.claude.model; const op = ms.find((m) => /opus/i.test(m.name)); return (op || ms[0] || {}).id || ''; };
  const modelInfo = () => (C.claude.models || []).find((m) => m.id === model()) || {};
  const month = () => new Date().toISOString().slice(0, 7);
  function budget() { if (C.usage.month !== month()) { C.usage = { month: month(), used: 0 }; save(); } const limit = +C.claude.budget || 0; return { month: C.usage.month, used: C.usage.used, limit, remaining: Math.max(0, limit - C.usage.used) }; }
  function spend(u) {
    if (!u) return; budget();
    C.usage.used += (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.output_tokens || 0); save(); emit();
  }
  const maxOut = () => { const mi = modelInfo(), want = Math.max(1024, +C.claude.maxTokens || 16000); return mi.maxOut ? Math.min(want, mi.maxOut) : want; };
  // One request shape for every Claude feature: the big stable system prompt first and cached; the varying ask after it.
  function params({ system, user, effort }) {
    const mi = modelInfo(), p = {
      model: model(), max_tokens: maxOut(),
      system: [{ type: 'text', text: String(system || ''), cache_control: { type: 'ephemeral' } }],
      messages: [{ role: 'user', content: Array.isArray(user) ? user : String(user || '') }], // an array carries content blocks (an image and its text)
    };
    if (mi.adaptive) p.thinking = { type: 'adaptive' };
    if (mi.effort && effort) p.output_config = { effort };
    return p;
  }
  async function estimate(a) {
    const c = await claude(); if (!model()) await refreshModels();
    const p = params(a), r = await c.messages.countTokens({ model: p.model, system: p.system, messages: p.messages, ...(p.thinking ? { thinking: p.thinking } : {}) });
    const b = budget(), input = r.input_tokens;
    return { input, maxOut: p.max_tokens, remaining: b.remaining, limit: b.limit, ok: input + p.max_tokens <= b.remaining };
  }
  async function ask(a) {
    const c = await claude(); if (!model()) await refreshModels();
    const est = await estimate(a);
    if (a.onEstimate) a.onEstimate(est);
    if (!est.ok) { const e = new Error(`This request could use up to ${fmt(est.input + est.maxOut)} tokens and ${fmt(est.remaining)} are left this month in this browser. Raise the budget in Settings, or shorten the request.`); e.code = 'budget'; e.estimate = est; throw e; }
    const stream = c.messages.stream(params(a), a.signal ? { signal: a.signal } : undefined);
    let text = '';
    stream.on('text', (d) => { text += d; if (a.onText) a.onText(d, text); });
    const msg = await stream.finalMessage();
    spend(msg.usage);
    if (msg.stop_reason === 'refusal') { const e = new Error('Claude declined this request' + (msg.stop_details && msg.stop_details.explanation ? ': ' + msg.stop_details.explanation : '.')); e.code = 'refusal'; throw e; }
    text = msg.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
    return { text, stop: msg.stop_reason, usage: msg.usage, truncated: msg.stop_reason === 'max_tokens', estimate: est };
  }
  const fmt = (n) => Number(n || 0).toLocaleString('en-US');

  // ---------- tests ----------
  async function test(id) {
    const c = cn(id), d = DEF[id];
    try {
      if (id === 'claude') { const ms = await refreshModels(); c.st = 'ok'; c.msg = ms.length + ' models available to this key'; }
      else {
        if (!C.proxy) throw new Error('Set the connector proxy URL first');
        const tp = c.test || d.test; if (!tp) throw new Error('No test path yet: it comes from the vendor\'s API docs ' + VERIFY);
        const r = await bfetch(id, tp);
        if (!r.ok) throw new Error(r.status === 401 || r.status === 403 ? 'The key was refused (' + r.status + ')' : 'The service said ' + r.status);
        c.st = 'ok'; c.msg = 'Connected';
      }
    } catch (e) {
      c.st = 'fail';
      c.msg = e.code === 'not-ready' ? 'Add a key first' : (e.status === 401 ? 'The key was refused (401)' : e.status ? 'Anthropic said ' + e.status : e instanceof TypeError ? 'Could not reach it (network, CORS or the proxy)' : e.message);
    }
    save(); emit(); return c.st === 'ok';
  }
  async function testProxy() {
    if (!C.proxy) return { ok: false, msg: 'No proxy URL' };
    try {
      const r = await fetch(C.proxy.replace(/\/+$/, '') + '/health'); if (!r.ok) return { ok: false, msg: 'The proxy said ' + r.status };
      const j = await r.json(); const held = Object.entries(j.connectors || {}).filter(([, v]) => v && v.secret).map(([k]) => k);
      for (const id of held) if (DEF[id] && DEF[id].needsProxy) { cn(id).proxyKey = true; if (cn(id).st === 'off') cn(id).st = 'saved'; }
      save(); emit(); return { ok: true, msg: held.length ? 'Reached. The proxy holds keys for ' + held.map((k) => DEF[k] ? DEF[k].name : k).join(', ') + '.' : 'Reached. The proxy holds no keys of its own.' };
    } catch (e) { return { ok: false, msg: 'Could not reach the proxy' }; }
  }

  // ---------- UI ----------
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const GEAR = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/></svg>';
  const CSS = `
.bzc-gear{display:inline-flex;align-items:center;gap:8px;flex:none;border:1px solid var(--line-2,#C9C9C6);border-radius:999px;padding:8px 14px;background:var(--card,#fff);color:var(--ink,#231F20);font:600 11px/1 var(--sans,"Helvetica Neue",Helvetica,Arial,sans-serif);letter-spacing:.12em;text-transform:uppercase;cursor:pointer;white-space:nowrap;min-height:34px}
.bzc-gear:hover{border-color:var(--ink,#231F20)}.bzc-gear .bzc-dot{width:7px;height:7px;border-radius:50%;background:var(--line-2,#C9C9C6)}.bzc-gear[data-on="1"] .bzc-dot{background:#2E8B57}
@media (max-width:640px){.bzc-gear{padding:8px 10px}.bzc-gear .bzc-gl{display:none}}
.bzc-line{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:8px 0;font:300 15px/1.5 var(--sans,"Helvetica Neue",Helvetica,Arial,sans-serif);color:var(--ink-2,#4A4546)}
.bzc-sheet{position:fixed;inset:0;z-index:1000;display:flex;justify-content:flex-end;background:rgba(20,18,19,.42)}
.bzc-sheet[hidden]{display:none}
.bzc-p{width:min(620px,100%);height:100%;overflow-y:auto;background:var(--paper,#fff);color:var(--ink,#231F20);font:300 15px/1.55 var(--sans,"Helvetica Neue",Helvetica,Arial,sans-serif);padding:26px 26px 40px;box-shadow:-12px 0 40px rgba(0,0,0,.18)}
.bzc-p h2{font:400 30px/1.1 var(--serif,Didot,"Bodoni 72","Bodoni MT",serif);margin:0}.bzc-p h3{font:400 21px/1.2 var(--serif,Didot,"Bodoni 72","Bodoni MT",serif);margin:0}
.bzc-hd{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:14px}
.bzc-lbl{font:600 11px/1.3 var(--sans,"Helvetica Neue",Helvetica,Arial,sans-serif);letter-spacing:.14em;text-transform:uppercase;color:var(--flame-ink,#C7321A);margin:0 0 6px}
.bzc-x{border:1px solid var(--line-2,#C9C9C6);background:var(--card,#fff);color:inherit;border-radius:999px;width:38px;height:38px;cursor:pointer;font-size:20px;line-height:1;flex:none}
.bzc-note{font-size:13.5px;color:var(--steel,#71777D);border-left:2px solid var(--flame,#EF4123);padding:2px 0 2px 12px;margin:14px 0}
.bzc-note b{color:var(--ink,#231F20);font-weight:600}
.bzc-card{border:1px solid var(--line,#E3E3E1);border-radius:3px;margin:12px 0;background:var(--card,#fff)}
.bzc-card>summary{list-style:none;display:flex;align-items:center;gap:10px;padding:14px 16px;cursor:pointer}.bzc-card>summary::-webkit-details-marker{display:none}
.bzc-card>summary .bzc-st{margin-left:auto;font-size:12.5px;color:var(--steel,#71777D);text-align:right}
.bzc-b{padding:0 16px 16px}
.bzc-sd{width:9px;height:9px;border-radius:50%;flex:none;background:var(--line-2,#C9C9C6)}.bzc-sd.saved{background:#D9A21B}.bzc-sd.ok{background:#2E8B57}.bzc-sd.fail{background:var(--flame,#EF4123)}
.bzc-f{display:block;margin:10px 0}.bzc-f>span{display:block;font:600 11px/1.3 var(--sans,"Helvetica Neue",Helvetica,Arial,sans-serif);letter-spacing:.1em;text-transform:uppercase;color:var(--steel,#71777D);margin-bottom:5px}
.bzc-f input,.bzc-f select{width:100%;min-height:40px;border:1px solid var(--line-2,#C9C9C6);border-radius:3px;background:var(--paper,#fff);color:var(--ink,#231F20);font:400 15px/1.3 var(--sans,"Helvetica Neue",Helvetica,Arial,sans-serif);padding:8px 10px}
.bzc-f input:focus,.bzc-f select:focus{outline:2px solid var(--ink,#231F20);outline-offset:1px}
.bzc-kw{display:flex;gap:8px}.bzc-kw input{flex:1;min-width:0}
.bzc-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:12px}
.bzc-btn{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line-2,#C9C9C6);border-radius:999px;background:var(--card,#fff);color:var(--ink,#231F20);padding:8px 14px;font:600 13px/1 var(--sans,"Helvetica Neue",Helvetica,Arial,sans-serif);cursor:pointer;min-height:38px}
.bzc-btn:hover{border-color:var(--ink,#231F20)}.bzc-btn.pri{background:var(--ink,#231F20);color:var(--paper,#fff);border-color:var(--ink,#231F20)}.bzc-btn.warn{color:var(--flame-ink,#C7321A)}
.bzc-btn[disabled]{opacity:.5;cursor:default}
.bzc-msg{font-size:13.5px;color:var(--steel,#71777D)}.bzc-msg.bad{color:var(--flame-ink,#C7321A)}.bzc-msg.good{color:#2E7A50}
.bzc-ck{display:flex;gap:8px;align-items:center;font-size:14px;margin:8px 0}
.bzc-help{font-size:13.5px;color:var(--steel,#71777D);margin:0 0 8px}
.bzc-meter{height:6px;background:var(--line,#E3E3E1);border-radius:3px;overflow:hidden;margin:6px 0 2px}.bzc-meter i{display:block;height:100%;background:var(--ink,#231F20)}
.bzc-g2{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}@media (max-width:520px){.bzc-g2{grid-template-columns:1fr}.bzc-p{padding:20px 16px 36px}}
.bzc-foot{border-top:1px solid var(--line,#E3E3E1);margin-top:22px;padding-top:14px}
`;
  let SHEET = null, FOCUS = '', LAST = null, OPEN = {};
  function style() { if (document.getElementById('bzc-css')) return; const s = document.createElement('style'); s.id = 'bzc-css'; s.textContent = CSS; document.head.appendChild(s); }
  const dotTxt = { off: 'Not connected', saved: 'Key saved, not tested', ok: 'Connected', fail: 'Test failed' };
  const secNote = `<div class="bzc-note"><b>How keys are kept.</b> Keys stay only in this browser, encrypted with a key made from your PIN, and are unlocked in memory for this tab until you lock it or close it. They are never written to the repo, the team's shared file, a link or a log.
    <br><b>The PIN is a deterrent, not security.</b> Real protection comes from the private hosting the IT team is setting up and a server-side key store. The connector proxy can hold the keys as its own secrets instead, which is the recommended set-up: then nobody types a key here.</div>`;
  function pinView() {
    const set = !hasPin();
    return `<p class="bzc-help">${set ? 'Choose a PIN of 4 to 8 digits. It unlocks the connector keys in this browser.' : 'Enter your PIN to unlock the connector keys in this tab.'}</p>
    <form data-bzc-pin>
      <label class="bzc-f"><span>${set ? 'New PIN' : 'PIN'}</span><input type="password" inputmode="numeric" pattern="[0-9]{4,8}" maxlength="8" autocomplete="${set ? 'new-password' : 'current-password'}" name="pin" required></label>
      ${set ? '<label class="bzc-f"><span>Repeat the PIN</span><input type="password" inputmode="numeric" pattern="[0-9]{4,8}" maxlength="8" autocomplete="new-password" name="pin2" required></label>' : ''}
      <div class="bzc-row"><button class="bzc-btn pri" type="submit">${set ? 'Set PIN' : 'Unlock'}</button><span class="bzc-msg" data-bzc-pinmsg role="status"></span></div>
    </form>
    ${set ? '' : '<div class="bzc-foot"><button class="bzc-btn warn" type="button" data-bzc-forget>Forget all keys</button> <span class="bzc-msg">Forgot the PIN? This clears every key and setting saved here.</span></div>'}
    ${secNote}`;
  }
  const keyField = (id, label) => `<label class="bzc-f"><span>${label}</span><span class="bzc-kw"><input type="password" autocomplete="off" spellcheck="false" data-bzc-key="${id}" placeholder="${MEM[id] ? 'A key is saved: type to replace it' : 'Paste the key'}"><button class="bzc-btn" type="button" data-bzc-show="${id}" aria-label="Show or hide the key">Show</button></span></label>`;
  function connCard(d) {
    const c = cn(d.id), st = status(d.id), open = OPEN[d.id] || FOCUS === d.id;
    const head = `<summary><span class="bzc-sd ${st}" aria-hidden="true"></span><h3>${esc(d.name)}</h3><span class="bzc-st">${dotTxt[st]}${c.msg && st !== 'off' ? '<br>' + esc(c.msg) : ''}</span></summary>`;
    let body = `<p class="bzc-help">${esc(d.help)}</p>`;
    if (d.id === 'claude') {
      const b = budget(), ms = C.claude.models || [], cur = model();
      body += keyField('claude', 'API key') + `
        <label class="bzc-f"><span>Gateway URL (optional, for an enterprise gateway)</span><input type="url" data-bzc-cbase value="${esc(C.claude.base)}" placeholder="https://api.anthropic.com"></label>
        <label class="bzc-f"><span>Model</span><select data-bzc-model ${ms.length ? '' : 'disabled'}>${ms.length ? ms.map((m) => `<option value="${esc(m.id)}" ${m.id === cur ? 'selected' : ''}>${esc(m.name)}${m.id === cur && !C.claude.model ? ' (default: newest Opus)' : ''}</option>`).join('') : '<option>Test the key to list the models it can use</option>'}</select></label>
        <div class="bzc-g2"><label class="bzc-f"><span>Monthly token budget, this browser</span><input type="number" min="0" step="10000" data-bzc-budget value="${esc(C.claude.budget)}"></label>
        <label class="bzc-f"><span>Max output tokens a request</span><input type="number" min="1024" step="1000" data-bzc-max value="${esc(C.claude.maxTokens)}"></label></div>
        <div class="bzc-msg">Used in ${esc(b.month)}: ${fmt(b.used)} of ${fmt(b.limit)} tokens</div><div class="bzc-meter" aria-hidden="true"><i style="width:${b.limit ? Math.min(100, (100 * b.used) / b.limit).toFixed(1) : 0}%"></i></div>`;
    } else {
      body += keyField(d.id, d.id === 'hubspot' ? 'Private app access token' : 'API key or token');
      body += `<label class="bzc-ck"><input type="checkbox" data-bzc-pk="${d.id}" ${c.proxyKey ? 'checked' : ''}> The proxy holds this key (nothing to type here)</label>`;
      if (!d.fixed) body += `<label class="bzc-f"><span>API base URL ${VERIFY}</span><input type="url" data-bzc-base="${d.id}" value="${esc(c.base || d.base)}" placeholder="https://"></label>
        <div class="bzc-g2"><label class="bzc-f"><span>Sign-in style</span><select data-bzc-auth="${d.id}">${[['bearer', 'Authorization: Bearer'], ['header:X-Api-Key', 'X-Api-Key header'], ['header:Ocp-Apim-Subscription-Key', 'Subscription key header']].map(([v, t]) => `<option value="${v}" ${(c.auth || d.auth) === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
        <label class="bzc-f"><span>Test path</span><input type="text" data-bzc-tp="${d.id}" value="${esc(c.test)}" placeholder="/…"></label></div>`;
    }
    body += `<div class="bzc-row"><button class="bzc-btn pri" type="button" data-bzc-save="${d.id}">Save</button><button class="bzc-btn" type="button" data-bzc-test="${d.id}">Test</button>${MEM[d.id] ? `<button class="bzc-btn warn" type="button" data-bzc-rm="${d.id}">Remove key</button>` : ''}<span class="bzc-msg" data-bzc-msg="${d.id}" role="status"></span></div>`;
    return `<details class="bzc-card" id="bzc-c-${d.id}" data-bzc-card="${d.id}" ${open ? 'open' : ''}>${head}<div class="bzc-b">${body}</div></details>`;
  }
  function mainView() {
    return `<section class="bzc-card" style="padding:14px 16px"><h3>Connector proxy</h3>
      <p class="bzc-help">HubSpot, ZoomInfo, ConstructConnect, BCI Central and Glenigan do not accept calls from a web page, so they go through a small proxy the IT team runs (proxy/README.md). Claude does not need it.</p>
      <label class="bzc-f"><span>Connector proxy URL</span><input type="url" data-bzc-proxy value="${esc(C.proxy)}" placeholder="https://bromic-connectors.example.workers.dev"></label>
      <div class="bzc-row"><button class="bzc-btn pri" type="button" data-bzc-psave>Save</button><button class="bzc-btn" type="button" data-bzc-ptest>Test</button><span class="bzc-msg" data-bzc-pmsg role="status"></span></div></section>
      ${[DEF.claude, DEF.hubspot, DEF.zoominfo, DEF.constructconnect, DEF.bci, DEF.glenigan].map(connCard).join('')}
      <div class="bzc-foot bzc-row"><button class="bzc-btn pri" type="button" data-bzc-lock>Lock</button><button class="bzc-btn" type="button" data-bzc-chpin>Change PIN</button><button class="bzc-btn warn" type="button" data-bzc-forget>Forget all keys</button></div>
      ${secNote}`;
  }
  let CHPIN = false;
  function render() {
    if (!SHEET) return;
    const p = SHEET.querySelector('.bzc-p'), y = p.scrollTop;
    p.innerHTML = `<div class="bzc-hd"><div><p class="bzc-lbl">${unlocked() ? 'Unlocked in this tab' : 'Locked'}</p><h2 id="bzc-t">Settings</h2></div><button class="bzc-x" type="button" data-bzc-close aria-label="Close settings">×</button></div>
      ${!unlocked() || CHPIN ? (CHPIN ? chpinView() : pinView()) : mainView()}`;
    p.scrollTop = y;
    if (FOCUS && unlocked()) { const el = p.querySelector('#bzc-c-' + FOCUS); if (el) { el.scrollIntoView({ block: 'start' }); const i = el.querySelector('input'); if (i) i.focus(); } FOCUS = ''; }
    else if (!unlocked()) { const i = p.querySelector('input[name=pin]'); if (i) i.focus(); }
    else if (!p.contains(document.activeElement)) p.focus();
  }
  const chpinView = () => `<p class="bzc-help">Choose a new PIN of 4 to 8 digits. The saved keys are encrypted again with it.</p>
    <form data-bzc-pin data-new="1"><label class="bzc-f"><span>New PIN</span><input type="password" inputmode="numeric" pattern="[0-9]{4,8}" maxlength="8" autocomplete="new-password" name="pin" required></label>
    <label class="bzc-f"><span>Repeat the PIN</span><input type="password" inputmode="numeric" pattern="[0-9]{4,8}" maxlength="8" autocomplete="new-password" name="pin2" required></label>
    <div class="bzc-row"><button class="bzc-btn pri" type="submit">Change PIN</button><button class="bzc-btn" type="button" data-bzc-chcancel>Cancel</button><span class="bzc-msg" data-bzc-pinmsg role="status"></span></div></form>`;
  function ensureSheet() {
    if (SHEET) return SHEET; style();
    SHEET = document.createElement('div'); SHEET.className = 'bzc-sheet'; SHEET.hidden = true;
    SHEET.innerHTML = '<div class="bzc-p" role="dialog" aria-modal="true" aria-labelledby="bzc-t" tabindex="-1"></div>';
    document.body.appendChild(SHEET);
    SHEET.addEventListener('click', onClick); SHEET.addEventListener('submit', onSubmit); SHEET.addEventListener('toggle', (e) => { const d = e.target.closest && e.target.closest('[data-bzc-card]'); if (d) OPEN[d.dataset.bzcCard] = d.open; }, true);
    document.addEventListener('keydown', (e) => {
      if (!SHEET || SHEET.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key === 'Tab') { const f = [...SHEET.querySelectorAll('button,input,select,summary,[href]')].filter((x) => !x.disabled && x.offsetParent); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    });
    return SHEET;
  }
  function openSettings(focusId) { ensureSheet(); LAST = document.activeElement; FOCUS = DEF[focusId] ? focusId : ''; if (FOCUS) OPEN[FOCUS] = true; CHPIN = false; SHEET.hidden = false; document.documentElement.style.overflow = 'hidden'; render(); if (!FOCUS && unlocked()) SHEET.querySelector('.bzc-p').focus(); }
  function close() { if (!SHEET) return; SHEET.hidden = true; document.documentElement.style.overflow = ''; if (LAST && LAST.focus) try { LAST.focus(); } catch (e) { /* gone */ } }
  const msg = (sel, t, cls) => { const el = SHEET.querySelector(sel); if (el) { el.textContent = t; el.className = 'bzc-msg' + (cls ? ' ' + cls : ''); } };
  async function onSubmit(e) {
    const f = e.target.closest('[data-bzc-pin]'); if (!f) return; e.preventDefault();
    const pin = f.pin.value.trim(), pin2 = f.pin2 ? f.pin2.value.trim() : null;
    if (!/^\d{4,8}$/.test(pin)) return msg('[data-bzc-pinmsg]', 'Use 4 to 8 digits.', 'bad');
    if (pin2 !== null && pin !== pin2) return msg('[data-bzc-pinmsg]', 'The two PINs differ.', 'bad');
    msg('[data-bzc-pinmsg]', 'Working…');
    try { if (!hasPin() || f.dataset.new) { await setPin(pin); CHPIN = false; render(); } else await unlock(pin); }
    catch (err) { msg('[data-bzc-pinmsg]', err.message === 'wait' ? 'Too many tries. Wait 30 seconds.' : 'That PIN does not match.', 'bad'); f.pin.value = ''; f.pin.focus(); }
  }
  async function onClick(e) {
    const t = e.target;
    if (t === SHEET || t.closest('[data-bzc-close]')) return close();
    const b = t.closest('button'); if (!b) return;
    const ds = b.dataset;
    if ('bzcForget' in ds) { if (confirm('Forget every connector key, the PIN and these settings in this browser?')) { forget(); render(); } return; }
    if ('bzcLock' in ds) { lock(); return; }
    if ('bzcChpin' in ds) { CHPIN = true; render(); return; }
    if ('bzcChcancel' in ds) { CHPIN = false; render(); return; }
    if (ds.bzcShow) { const i = SHEET.querySelector(`[data-bzc-key="${ds.bzcShow}"]`); i.type = i.type === 'password' ? 'text' : 'password'; b.textContent = i.type === 'password' ? 'Show' : 'Hide'; return; }
    if ('bzcPsave' in ds) { C.proxy = SHEET.querySelector('[data-bzc-proxy]').value.trim().replace(/\/+$/, ''); if (C.proxy && !/^https:\/\//.test(C.proxy) && !/^http:\/\/(localhost|127\.0\.0\.1)/.test(C.proxy)) { msg('[data-bzc-pmsg]', 'Use an https:// address.', 'bad'); return; } save(); emit(); msg('[data-bzc-pmsg]', 'Saved.', 'good'); return; }
    if ('bzcPtest' in ds) { msg('[data-bzc-pmsg]', 'Testing…'); const r = await testProxy(); msg('[data-bzc-pmsg]', r.msg, r.ok ? 'good' : 'bad'); return; }
    if (ds.bzcRm) { await setKey(ds.bzcRm, ''); return; }
    if (ds.bzcSave) { await saveCard(ds.bzcSave); return; }
    if (ds.bzcTest) { const id = ds.bzcTest; await saveCard(id, true); msg(`[data-bzc-msg="${id}"]`, 'Testing…'); await test(id); return; }
  }
  async function saveCard(id, quiet) {
    const q = (s) => SHEET.querySelector(s), c = cn(id);
    const k = q(`[data-bzc-key="${id}"]`); const key = k ? k.value.trim() : '';
    if (id === 'claude') {
      const base = q('[data-bzc-cbase]').value.trim().replace(/\/+$/, ''); if (base && !/^https:\/\//.test(base)) { msg(`[data-bzc-msg="${id}"]`, 'Use an https:// address.', 'bad'); return; }
      if (base !== C.claude.base) { C.claude.base = base; CLIENT = null; }
      const m = q('[data-bzc-model]'); if (m && !m.disabled) C.claude.model = m.value === model() && !C.claude.model ? '' : m.value;
      C.claude.budget = Math.max(0, +q('[data-bzc-budget]').value || 0); C.claude.maxTokens = Math.max(1024, +q('[data-bzc-max]').value || 16000);
    } else {
      const pk = q(`[data-bzc-pk="${id}"]`); c.proxyKey = !!(pk && pk.checked);
      const bs = q(`[data-bzc-base="${id}"]`); if (bs) { const v = bs.value.trim().replace(/\/+$/, ''); if (v && !/^https:\/\//.test(v)) { msg(`[data-bzc-msg="${id}"]`, 'Use an https:// address.', 'bad'); return; } c.base = v; }
      const au = q(`[data-bzc-auth="${id}"]`); if (au) c.auth = au.value;
      const tp = q(`[data-bzc-tp="${id}"]`); if (tp) c.test = tp.value.trim();
    }
    if (key) await setKey(id, key); else { if (c.st === 'off' && hasKey(id)) c.st = 'saved'; if (!hasKey(id)) c.st = 'off'; save(); emit(); }
    if (!quiet) msg(`[data-bzc-msg="${id}"]`, 'Saved.', 'good');
  }

  // ---------- the gear button ----------
  const gears = new Set();
  function paintGears() { const on = DEFS.some((d) => ready(d.id)); gears.forEach((g) => { if (!g.isConnected) { gears.delete(g); return; } g.dataset.on = on ? '1' : '0'; g.title = on ? 'Settings: connectors unlocked in this tab' : 'Settings: connectors and keys (PIN)'; }); }
  function mountButton(el) {
    if (!el) return null; style();
    let b = el;
    if (el.tagName !== 'BUTTON') { b = el.querySelector('button.bzc-gear'); if (!b) { b = document.createElement('button'); el.appendChild(b); } }
    b.type = 'button'; b.classList.add('bzc-gear'); b.setAttribute('data-bzc-gear', ''); b.setAttribute('aria-label', 'Settings');
    if (!b.innerHTML.trim()) b.innerHTML = `<span class="bzc-dot" aria-hidden="true"></span>${GEAR}<span class="bzc-gl">Settings</span>`;
    if (!b.__bzc) { b.addEventListener('click', (e) => { e.preventDefault(); openSettings(); }); b.__bzc = 1; }
    gears.add(b); paintGears(); return b;
  }
  const connectLine = (id) => { const d = DEF[id] || { name: 'the connector' }; style(); return `<p class="bzc-line">Connect ${esc(d.name)} in Settings <button type="button" class="bzc-gear" data-bzc-open="${esc(id)}">${GEAR}<span class="bzc-gl">Settings</span></button></p>`; };
  document.addEventListener('click', (e) => { const o = e.target.closest && e.target.closest('[data-bzc-open]'); if (o) { e.preventDefault(); openSettings(o.getAttribute('data-bzc-open')); } });
  // Mount once the page is there: the element the hub leaves for it (#bz-gear), else beside the BD Hub's Sync, else before the
  // Content Hub's theme button. A page can opt out with <html data-bzc-auto="off"> and call mountButton itself.
  function auto() {
    if (document.documentElement.dataset.bzcAuto === 'off' || document.querySelector('[data-bzc-gear]')) return;
    const slot = document.getElementById('bz-gear'); if (slot) { mountButton(slot); return; }
    const sync = document.querySelector('[data-sync]'); if (sync && sync.parentNode) { const s = document.createElement('span'); s.style.display = 'contents'; sync.after(s); mountButton(s); return; }
    const th = document.getElementById('theme'); if (th && th.parentNode) { const s = document.createElement('span'); s.style.display = 'contents'; th.before(s); mountButton(s); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();

  window.BZC = { list, ready, openSettings, mountButton, fetch: bfetch, claude, model, on, connectLine, status, estimate, ask, budget, refreshModels, lock, isUnlocked: unlocked, hasPin, proxyUrl: () => C.proxy };
})();
