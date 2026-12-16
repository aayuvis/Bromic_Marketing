// Builds apps/sales-hub/pipeline.js from the researched city files (one JSON per city, see the research brief):
//   node apps/sales-hub/tools/build-pipeline.mjs <dir with <city-id>.json> [<more dirs>...]
// Several dirs merge by city (a deeper research pass adds projects); a project already seen by name is skipped.
// Joins each project to its city, market and territory; rolls firms up across cities (one relationship, many jobs);
// parses the opening year for the window timeline; refuses a project without a source.
import fs from 'node:fs';
import path from 'node:path';
const HERE = path.dirname(new URL(import.meta.url).pathname);
const dirs = process.argv.slice(2); if (!dirs.length) throw new Error('usage: build-pipeline.mjs <dir> [<dir>...]');
globalThis.window = {}; await import(path.join(HERE, '..', 'data.js')); const SH = globalThis.window.SH;
const CAT = 'HRMSWCVPL', PH = ['Design', 'Approved', 'Under construction', 'Fit-out', 'Opened'];
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\(.*?\)/g, ' ')
  .replace(/&/g, ' and ').replace(/\b(the|inc|llc|ltd|limited|pty|gmbh|ag|bv|ab|as|spa|s\.p\.a|co|company|group|studio|studios|architects?|architecture|arquitectos|design|associates|partners|international|landscape)\b/g, ' ')
  .replace(/[^a-z0-9]+/g, ' ').trim();
const known = (v) => v && !/^(unknown|not published|n\/a|none|tbc|tbd)|not (yet )?(named|published|known|appointed|confirmed)|to be (named|appointed|confirmed)/i.test(String(v).trim());
// A bare word such as "Development" or "Group" is not an account (it would merge unrelated firms).
const GENERIC = /^(the )?(development|developments|developer|group|holdings|partners|associates|architects?|design|studio|hospitality|hotels?|resorts?|residences|construction|builders?|landscape|interiors?|operator|owner|private|council|city|trust|ltd|llc|inc)\.?$/i;
// One team field can hold several firms: "Snøhetta and Hassell; Arup". Keep "Skidmore, Owings & Merrill" whole (an ampersand joins one name).
// "Four Seasons Hotels and Resorts" is one firm, never "Four Seasons Hotels" plus "Resorts".
const KEEP = /\b(Hotels?|Resorts?|Inns?|Parks|Residences|Restaurants?|Spas?|Suites|Bars?|Casinos?|Clubs?)\s+(and|&)\s+(Resorts?|Residences|Spas?|Suites|Hotels?|Casinos?|Restaurants?|Bars?|Clubs?|Hospitality|Entertainment|Golf)\b/gi;
const split = (v) => (known(v) ? String(v).replace(/\(.*?\)/g, '').replace(KEEP, '$1\u00a7$3').split(/&|Warren and Mahoney|and (Partners|Associates|Co\b|Sons)/i.test(v) ? /;|\s\/\s/ : /;|\s\/\s|\s+and\s+|,\s+(?=[A-Z])/).map((x) => x.replace(/\u00a7/g, ' and ').trim()).filter((x) => known(x) && x.length > 2 && !GENERIC.test(x)) : []);
const yearOf = (s) => {
  const m = String(s || '').match(/(?:(Q[1-4])|(H[12])|(spring|summer|autumn|fall|winter|early|mid|late|end))?[\s-]*(20[2-3]\d)/i);
  if (!m) return null; const y = +m[4];
  const q = m[1] ? +m[1][1] : m[2] ? (m[2][1] === '1' ? 1.5 : 3.5) : m[3] ? ({ spring: 2, summer: 3, autumn: 4, fall: 4, winter: 1, early: 1.5, mid: 2.5, late: 4, end: 4 })[m[3].toLowerCase()] : 2.5;
  return +(y + (q - 1) / 4).toFixed(2);
};
// Corrections (tools/corrections.json): wrong architects, operators and websites found by later passes, each with its source.
const FIX = JSON.parse(fs.readFileSync(path.join(HERE, 'corrections.json')));
// FIXES=<dir of <group>-fixes.json> (from the contacts researchers) adds to them; corrections.json wins on a clash.
if (process.env.FIXES && fs.existsSync(process.env.FIXES)) for (const f of fs.readdirSync(process.env.FIXES).filter((x) => x.endsWith('-fixes.json'))) {
  let d; try { d = JSON.parse(fs.readFileSync(path.join(process.env.FIXES, f))); } catch (e) { console.log('warn: unreadable fixes', f); continue; }
  for (const [id, v] of Object.entries(d.projects || {})) FIX.projects[id] = { ...v, ...(FIX.projects[id] || {}) };
  for (const [n, v] of Object.entries(d.firms || {})) { const k = norm(n); FIX.firms[k] = { ...v, ...(FIX.firms[k] || {}) }; }
}
let fixed = 0, dropped = 0;
// Date added (owner, 9 Dec 2026: "add a tag of date added to the leads"): the day a lead first entered the pipeline, kept in
// tools/first-seen.json so a rebuild never moves it. A new lead takes the day its research file was written.
const SEENF = path.join(HERE, 'first-seen.json'), FIRST = fs.existsSync(SEENF) ? JSON.parse(fs.readFileSync(SEENF, 'utf8')) : {};
// A project already seen by name is skipped, except a home: its name is generic ("New dwelling, Remuera") and only its
// consent number tells two apart, so a home is keyed on its full name.
const dkey = (p) => (p.c === 'L' ? 'L:' + String(p.n || '').toLowerCase().trim() : norm(p.n));
const byCity = new Map();
for (const dir of dirs) for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json') && !x.startsWith('_'))) {
  let d; try { d = JSON.parse(fs.readFileSync(path.join(dir, f))); } catch (e) { console.log('warn: unreadable', dir, f); continue; }
  const fday = fs.statSync(path.join(dir, f)).mtime.toISOString().slice(0, 10); (d.projects || []).forEach((p) => { if (p && !p._da) p._da = fday; });
  const id = d.city || f.replace(/\.json$/, ''), m = byCity.get(id);
  if (!m) { byCity.set(id, { city: id, zones: { ...(d.zones || {}) }, projects: [...(d.projects || [])], firms: [...(d.firms || [])], gaps: [...(d.gaps || [])] }); continue; }
  Object.entries(d.zones || {}).forEach(([k, v]) => { if (!m.zones[k]) m.zones[k] = v; });
  const have = new Set(m.projects.map(dkey));
  for (const p of d.projects || []) if (!have.has(dkey(p))) { have.add(dkey(p)); m.projects.push(p); }
  m.firms.push(...(d.firms || [])); m.gaps.push(...(d.gaps || []));
}
const out = { built: new Date().toISOString().slice(0, 10), cities: {}, projects: [], firms: [] };
const firmMap = new Map(), warn = [];
const addFirm = (f, city) => {
  const k = norm(f.n); if (!k) return null;
  let r = firmMap.get(k);
  if (!r) { r = { k, n: f.n.replace(/\s*\(.*?\)\s*$/, ''), kind: new Set(), loc: {}, web: '', focus: '', roles: '', src: new Set(), cities: new Set(), projects: new Set() }; firmMap.set(k, r); }
  if (f.kind) String(f.kind).split(/[,/|]/).map((x) => x.trim()).filter(Boolean).forEach((x) => r.kind.add(x));
  if (f.loc) r.loc[city] = f.loc; if (f.web && /\./.test(f.web) && !/unknown|not found|verify/i.test(f.web) && !r.web) r.web = String(f.web).replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
  if (f.focus && f.focus.length > r.focus.length) r.focus = f.focus; if (f.roles && !r.roles) r.roles = f.roles;
  if (f.src) r.src.add(f.src); r.cities.add(city); return r;
};
// Plans in the public domain (owner, 7 Dec 2026): planning/DA pages, permit records, design-review packets, open-data API records.
const PK = ['planning', 'permit', 'drawings', 'api'];
const plansOf = (v) => (Array.isArray(v) ? v : []).filter((x) => x && /^https?:\/\/[^\s]+\.[^\s]+/.test(x.url || '')).slice(0, 8)
  .map((x) => ({ label: String(x.label || 'Public record').slice(0, 120), url: x.url, kind: PK.includes(x.kind) ? x.kind : 'planning' }));
const ROLE = { arch: 'Architect', interiors: 'Interiors', landscape: 'Landscape', local: 'Architect', developer: 'Developer', operator: 'Operator', gc: 'Contractor' };
for (const d of byCity.values()) {
  const id = d.city, c = SH.cities.find((x) => x.id === id);
  if (!c) { warn.push('no city ' + id); continue; }
  out.cities[id] = { zones: d.zones || {}, gaps: d.gaps || [] };
  for (const fm of d.firms || []) addFirm(fm, id);
  const seen = new Set();
  for (const p of d.projects || []) {
    // A source may arrive as one URL string or a list; keep only real URLs.
    p.src = (Array.isArray(p.src) ? p.src : [p.src]).flatMap((u) => String(u || '').split(/\s+/)).filter((u) => /^https?:\/\//.test(u));
    if (!p.src.length) { warn.push(`${id}: ${p.n} has no source, dropped`); continue; }
    let pid = (p.id || norm(p.n).replace(/ /g, '-')).toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').slice(0, 60);
    pid = id.split('-')[0] + '-' + pid.replace(new RegExp('^' + id.split('-')[0] + '-'), ''); if (seen.has(pid)) pid += '-2'; seen.add(pid);
    const fx = FIX.projects[pid];
    if (fx && fx.drop && fx.drop !== pid) { dropped++; continue; }
    if (fx) { fixed++; p.team = { ...(p.team || {}), ...(fx.team || {}) }; Object.assign(p, fx.set || {}); if (fx.fact) p.facts = [fx.fact, ...(p.facts || [])]; if (fx.verify) p.verify = fx.verify; }
    const ph = PH.find((x) => String(p.ph || '').toLowerCase().startsWith(x.toLowerCase().slice(0, 6))) || p.ph || 'Design';
    const team = p.team || {};
    const firms = [];
    for (const [role, v] of Object.entries(team)) for (const n of split(v)) {
      if (role === 'other') continue;
      const r = addFirm({ n, kind: ROLE[role] }, id); if (r) { r.projects.add(pid); firms.push([role, r.k]); }
    }
    out.projects.push({ id: pid, city: id, m: c.m, t: c.t, n: p.n, a: p.a || '', z: p.z || '', c: CAT.includes(p.c) ? p.c : 'H', ph,
      open: p.open || '', yr: yearOf(p.open), s: ph === 'Opened' ? 'R' : (['A', 'B', 'C'].includes(p.s) ? p.s : 'B'), wc: !!p.wc && ph !== 'Opened', hot: p.hot || null, rv: !!p.rv,
      d: p.d || '', o: p.o || '', zones: (p.zones || []).slice(0, 6).map((z, i) => ({ k: 'ABCDEF'[i], label: z.label, type: z.type || 'terrace', cover: ['open', 'partly', 'covered'].includes(z.cover) ? z.cover : 'partly', area: typeof z.area_m2 === 'number' ? z.area_m2 : null, basis: z.basis || 'assumed', note: z.note || '' })),
      team, firms, facts: (p.facts || []).slice(0, 8), timeline: p.timeline || [], why: p.why || '', angle: p.angle || '', first: p.first || '', verify: p.verify || '', src: p.src, plans: plansOf(p.plans), ...(+p.cost > 0 ? { cost: Math.round(+p.cost) } : {}), ...(p.matched ? { mt: true } : {}), da: (FIRST[pid] = FIRST[pid] || p._da || out.built) });
  }
}
// Contacts (owner, 7 Dec 2026: "we need names of architect and other contacts and their contact info"): published, professional
// details only, each with the source where the name and title were seen. CONTACTS=<dir of *-contacts.json>.
const CON = { projects: {}, firms: {} };
if (process.env.CONTACTS && fs.existsSync(process.env.CONTACTS)) for (const f of fs.readdirSync(process.env.CONTACTS).filter((x) => x.endsWith('-contacts.json'))) {
  try { const d = JSON.parse(fs.readFileSync(path.join(process.env.CONTACTS, f)));
    // Later passes add to earlier ones: people joined by name, a firm's blank fields filled, never overwritten.
    const byName = (a, b) => { const m = new Map(); for (const c of [...(a || []), ...(b || [])]) { const k = String(c.name || '').toLowerCase().trim(); if (!m.has(k)) m.set(k, c); } return [...m.values()]; };
    for (const [id, v] of Object.entries(d.projects || {})) if (Array.isArray(v)) CON.projects[id] = byName(CON.projects[id], v);
    for (const [n, v] of Object.entries(d.firms || {})) { const k = norm(n), o = CON.firms[k]; if (!o) { CON.firms[k] = v; continue; }
      for (const [f, x] of Object.entries(v)) if (f === 'people') o.people = byName(o.people, x); else if (x && !o[f]) o[f] = x; } }
  catch (e) { warn.push('contacts file unreadable: ' + f); }
}
const EM = /[A-Z0-9._%+'-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, mails = (v) => [...new Set((String(v || '').match(EM) || []).map((x) => x.toLowerCase()))];
// One clean address in `email` (the first published), every published address in `emails`.
// A firm's mailbox is not a person: "Bureau B+B (studio)", "PLP Architecture (new business)" stay on the firm, never in a people list.
const person0 = (c) => c.name && c.src && !/\((studio|firm|owner|project mailbox|new business|hotel|no individual)/i.test(c.name);
// Top executives are not who a rep calls (owner, 10 Dec 2026: "remove contacts like CEOs, they won't call us back"): CEOs,
// chief officers, presidents (not vice presidents), chairs, board members, managing directors and Geschäftsführer, executive
// directors and EVPs are dropped. Kept: project architects and managers, design, development and construction leads (VP and SVP
// included), studio founders and principals, owners named on a permit or registration.
const EXEC = /\b(ceo|c\.e\.o|co-ceo|chief\b[\w ,&-]*?\b(officer|executive)|chief executive|coo|cfo|cmo|cto|cio|cdo|(?<!vice[ -])president|co-president|chair(man|woman|person)?|board member|vorstand|representative director|managing director|geschäftsführer(in)?|executive director|executive vice president|evp)\b/i;
const exec = (c) => EXEC.test(String(c.title || ''));
let execDropped = 0;
const person = (c) => { if (!person0(c)) return false; if (exec(c)) { execDropped++; return false; } return true; };
const clean = (c) => ({ name: String(c.name || '').trim(), title: /not stated|unknown|^\(?n\/a/i.test(c.title || '') ? '' : (c.title || ''), firm: c.firm || '', role: c.role || '', status: c.status || 'likely', phone: c.phone || '', email: !/pattern|unverified/i.test(c.email || '') ? (mails(c.email)[0] || '') : '', emails: !/pattern|unverified/i.test(c.email || '') ? mails(c.email) : [], linkedin: /linkedin\.com/.test(c.linkedin || '') ? c.linkedin : '', src: c.src || '', note: c.note || (/pattern|unverified/i.test(c.email || '') ? c.email : '') });
for (const p of out.projects) p.contacts = (CON.projects[p.id] || []).filter(person).map(clean);
// Firms a project names but the city list did not describe still get a row; firms with no project stay as city accounts.
out.firms = [...firmMap.values()].map((r) => { const c = CON.firms[r.k] || {}; return { k: r.k, n: r.n, kind: [...r.kind], loc: r.loc, web: r.web || (/\./.test(c.web || '') ? String(c.web) : '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''), focus: r.focus, roles: r.roles, src: [...r.src], cities: [...r.cities], projects: [...r.projects],
  phone: c.phone || '', email: mails(c.email)[0] || '', emails: mails(c.email), address: c.address || '', csrc: c.src || '', people: (c.people || []).filter(person).map(clean) }; })
  .sort((a, b) => b.projects.length - a.projects.length || b.cities.length - a.cities.length || a.n.localeCompare(b.n));
for (const f of out.firms) { const fx = FIX.firms[f.k]; if (!fx) continue; fixed++; if ('web' in fx) f.web = fx.web; if (fx.n) f.n = fx.n; }
console.log('executives dropped', execDropped); console.log('corrections applied', fixed, 'duplicates dropped', dropped, 'of', Object.keys(FIX.projects).length + Object.keys(FIX.firms).length);
// Key accounts (owner, 7 Dec 2026: "the key commercial architects and commercial end users… with their contacts and active
// projects"). ACCOUNTS=<dir of <market>-<kind>.json>. An account matches a firm by name; its projects match pipeline projects by
// name in the same market (then the firm is linked to the project); the rest stay on the account as other active projects.
if (process.env.ACCOUNTS && fs.existsSync(process.env.ACCOUNTS)) {
  const fk = new Map(out.firms.map((f) => [f.k, f])), pk = new Map(out.projects.map((p) => [p.m + '|' + norm(p.n), p]));
  const cityId = (m, v) => { const t = norm(v); return (SH.cities.find((c) => c.m === m && (norm(c.city) === t || c.id === t.replace(/ /g, '-') || t.includes(norm(c.city)) || norm(c.city).includes(t))) || {}).id || ''; };
  for (const f of fs.readdirSync(process.env.ACCOUNTS).filter((x) => x.endsWith('.json'))) {
    let d; try { d = JSON.parse(fs.readFileSync(path.join(process.env.ACCOUNTS, f))); } catch (e) { warn.push('accounts file unreadable: ' + f); continue; }
    const m = d.market || f.split('-')[0], kind = /end/.test(d.kind || f) ? 'end-user' : 'architect';
    for (const a of d.accounts || []) {
      a.src = (Array.isArray(a.src) ? a.src : [a.src]).filter((u) => /^https?:\/\//.test(String(u || ''))); const k = norm(a.n); if (!k || !a.src.length) { warn.push('account without name or source: ' + (a.n || '?')); continue; }
      let r = fk.get(k);
      if (!r) { const c = CON.firms[k] || {}; r = { k, n: a.n, kind: [], loc: {}, web: '', focus: '', roles: '', src: [], cities: [], projects: [], phone: c.phone || '', email: mails(c.email)[0] || '', emails: mails(c.email), address: c.address || '', csrc: c.src || '', people: (c.people || []).filter(person).map(clean) }; fk.set(k, r); out.firms.push(r); }
      const role = kind === 'architect' ? 'Architect' : 'Operator'; if (!r.kind.includes(role)) r.kind.push(role);
      if (!r.web && /\./.test(a.web || '')) r.web = String(a.web).replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
      if (!r.phone && a.phone) r.phone = String(a.phone); if (!r.emails.length && mails(a.email).length) { r.emails = mails(a.email); r.email = r.emails[0]; }
      if (!r.focus && a.seg) r.focus = Array.isArray(a.seg) ? a.seg.join(', ') : String(a.seg);
      const have = new Set(r.people.map((x) => norm(x.name)));
      for (const c of (a.people || []).filter(person).map(clean)) if (!have.has(norm(c.name))) { have.add(norm(c.name)); r.people.push({ ...c, firm: c.firm || a.n }); }
      const key = (r.key = r.key || { markets: [], kind, seg: '', hq: '', offices: [], why: '', fit: 0, src: [], active: [] });
      if (!key.markets.includes(m)) key.markets.push(m);
      key.seg = key.seg || (Array.isArray(a.seg) ? a.seg.join(', ') : String(a.seg || '')); key.hq = key.hq || String(a.hq || '');
      key.offices = [...new Set([...key.offices, ...(Array.isArray(a.offices) ? a.offices : String(a.offices || '').split(/[;,]/)).map((x) => String(x).trim()).filter(Boolean)])];
      key.why = key.why || String(a.why || ''); key.fit = Math.max(key.fit, Math.min(5, +a.fit || 0)); key.src = [...new Set([...key.src, ...a.src])];
      for (const q of a.projects || []) {
        q.src = (Array.isArray(q.src) ? q.src : [q.src]).filter((u) => /^https?:\/\//.test(String(u || '')));
        if (!q.n || !q.src.length) continue;
        const hit = pk.get(m + '|' + norm(q.n));
        if (hit) { if (!r.projects.includes(hit.id)) r.projects.push(hit.id); if (!r.cities.includes(hit.city)) r.cities.push(hit.city);
          if (!hit.firms.some(([, x]) => x === k)) hit.firms.push([kind === 'architect' ? 'arch' : 'operator', k]);
          const pl = plansOf(q.plans).filter((x) => !hit.plans.some((y) => y.url === x.url)); hit.plans.push(...pl); continue; }
        const city = cityId(m, q.city);
        key.active.push({ n: q.n, m, city, t: city ? (SH.cities.find((c) => c.id === city) || {}).t || '' : '', place: String(q.city || ''), ph: q.ph || '', open: q.open || '', yr: yearOf(q.open), c: CAT.includes(q.c) ? q.c : '', o: q.o || '', src: q.src, plans: plansOf(q.plans) });
        if (city && !r.cities.includes(city)) r.cities.push(city);
      }
    }
  }
  out.keys = out.firms.filter((f) => f.key).length;
}
// Heater plans (owner, 8 Dec 2026): read from each project's public drawings by a researcher (HP=<dir of *-hp.json>,
// keyed by project id), priced at local list prices from tools/prices.json (each price with its seller and page). A key with no
// local price is left out of the total and named; currencies are never converted.
const PRICES = fs.existsSync(path.join(HERE, 'prices.json')) ? JSON.parse(fs.readFileSync(path.join(HERE, 'prices.json'))) : {};
const HPS = {};
if (process.env.HP && fs.existsSync(process.env.HP)) for (const f of fs.readdirSync(process.env.HP).filter((x) => x.endsWith('-hp.json')).sort()) {
  try { Object.assign(HPS, JSON.parse(fs.readFileSync(path.join(process.env.HP, f)))); } catch (e) { warn.push('heater plan file unreadable: ' + f); } }
const kwOf = (k) => { const m = /^(tungsten|platinum|eclipse)-(select|coastal|classic|electric|marine|freestanding)-(\d+)$/.exec(k); return m ? +m[3] / 1000 : 0; };
let hpN = 0, hpPriced = 0;
for (const p of out.projects) {
  const h = HPS[p.id]; if (!h || !Array.isArray(h.zones) || !h.zones.length) continue;
  const pm = PRICES[p.m] || {}, items = pm.items || {}, sum = {};
  for (const z of h.zones) for (const it of z.items || []) if (it && it.key && +it.qty > 0) sum[it.key] = (sum[it.key] || 0) + +it.qty;
  // Where Tungsten Series II is not listed locally yet (AU, NZ, UK, BNL sell Series I), price it at the local Series I model of the same
  // wattage and say so on the report.
  const priceOf = (k) => { if (items[k]) return [items[k], ''];
    const m = /^tungsten-(select|coastal|classic)-(\d+)$/.exec(k); if (m && items['tungsten-s1-' + m[2]]) return [items['tungsten-s1-' + m[2]], 'tungsten-s1-' + m[2]]; return [null, '']; };
  const lines = Object.entries(sum).map(([key, qty]) => { const [it, sub] = priceOf(key); return { key, qty, price: it ? +it.price : null, src: it ? it.src : '', sub }; });
  const heaters = lines.filter((l) => !l.key.startsWith('affinity')).reduce((n, l) => n + l.qty, 0);
  const total = lines.reduce((n, l) => n + (l.price ? l.price * l.qty : 0), 0);
  p.hp = { basis: h.basis || 'description', plan_src: /^https?:/.test(h.plan_src || '') ? h.plan_src : '', read: h.read || '', notes: h.notes || '', confidence: h.confidence || 'low',
    // The real drawing with the heat plan on it (owner, 8 Dec 2026): only sheets whose image is in plans/, never a private home.
    sheets: p.c === 'L' ? [] : (h.sheets || []).filter((sh) => sh && /^plans\/[\w.-]+\.webp$/.test(sh.img || '') && fs.existsSync(path.join(HERE, '..', sh.img)) && sh.w > 0 && sh.h > 0).slice(0, 4).map((sh) => ({
      img: sh.img, w: +sh.w, h: +sh.h, title: sh.title || '', credit: sh.credit || '', src: /^https?:/.test(sh.src || '') ? sh.src : '', page: sh.page || null, scale: sh.scale === 'read' ? 'read' : 'estimated',
      zones: (sh.zones || []).filter((z) => Array.isArray(z.poly) && z.poly.length > 2).map((z) => ({ z: +z.z || 0, poly: z.poly.map(([x, y]) => [+(+x).toFixed(4), +(+y).toFixed(4)]) })),
      heaters: (sh.heaters || []).filter((q) => q && q.x >= 0 && q.x <= 1 && q.y >= 0 && q.y <= 1).map((q) => ({ z: +q.z || 0, key: q.key || '', x: +(+q.x).toFixed(4), y: +(+q.y).toFixed(4), r: Math.min(.4, Math.max(.005, +q.r || .04)), rot: +q.rot || 0 })) })),
    zones: h.zones.slice(0, 10).map((z) => ({ label: z.label || '', size: z.size || '', area_m2: typeof z.area_m2 === 'number' ? z.area_m2 : null, est: !!z.est, cover: z.cover || 'partly', mount: z.mount || '', placement: z.placement || '', items: (z.items || []).filter((it) => it && it.key && +it.qty > 0) })),
    opp: { cur: pm.cur || '', sym: pm.sym || '', tax: pm.tax || '', total: Math.round(total), heaters, ctl: lines.filter((l) => l.key.startsWith('affinity')).reduce((n, l) => n + l.qty, 0),
      kw: +lines.reduce((n, l) => n + kwOf(l.key) * l.qty, 0).toFixed(1), gas: lines.filter((l) => /-gas/.test(l.key)).reduce((n, l) => n + l.qty, 0), lines,
      missing: lines.filter((l) => !l.price).map((l) => l.key), prices: [...new Set(lines.map((l) => l.src).filter(Boolean))].slice(0, 6) } };
  hpN++; if (total) hpPriced++;
}

// Heat fit, 1-10 (owner, 9 Dec 2026: "rank all projects... on their propensity to put luxury outdoor heating"). A transparent
// points model over what each record says; every point it gives is listed in `hfw`, so a rep can see why.
const LUX = /\b(aman|rosewood|four seasons|ritz[- ]carlton|mandarin oriental|six senses|park hyatt|st\.? regis|waldorf|bulgari|raffles|capella|edition|one ?& ?only|oetker|belmond|cheval blanc|peninsula|faena|bvlgari|banyan tree|auberge|rocco forte|maybourne|jumeirah|chedi|como |nobu|soho house|zannier|airelles|kempinski|fairmont|sofitel legend|six-star|5-star|five[- ]star|5\*|palace|ultra[- ]?luxury|luxury)\b/i;
const UPS = /\b(boutique|upscale|premium|design hotel|rooftop bar|members'? club|beach club|kimpton|hoxton|ace hotel|w hotel|conrad|intercontinental|jw marriott|autograph|tribute|curio|mgallery|hyatt|marriott|hilton|canopy|mondrian|andaz|thompson|1 hotel|equinox|penthouse|branded residences?|signature|waterfront|harbour|sky ?bar)\b/i;
const OUTZ = new Set(['rooftop', 'roof terrace', 'terrace', 'pool deck', 'pool_deck', 'courtyard', 'beach club', 'winter garden', 'patio', 'garden', 'deck', 'pavilion', 'verandah', 'pergola', 'balcony', 'canopy', 'marina', 'beer_garden', 'laneway', 'streetside', 'sidewalk cafe', 'event lawn', 'event_lawn', 'plaza']);
const BASE = { H: 3, R: 3, C: 2.5, L: 3, V: 2, P: 1.5, M: 1.5, W: 1.5, S: 1 };
const RULE = { paris: [-1, 'Open-air heat banned on French public land: private terraces only'], cannes: [-1, 'French public-land ban'], 'saint-tropez': [-1, 'French public-land ban'], nice: [-1, 'French public-land ban'], provence: [-1, 'French public-land ban'], bordeaux: [-1, 'French public-land ban'], biarritz: [-1, 'French public-land ban'],
  zurich: [-2, 'Zürich: electric outdoor heaters not allowed'], geneva: [-2, 'Geneva: direct electric outdoor heat banned'], lucerne: [-2, 'Lucerne: outdoor heating not allowed'], 'lausanne-montreux': [-1, 'Vaud: renewable-only (solar + battery route)'],
  'valais-ski': [-1.5, 'Valais: renewable-only outdoor heat'], 'graubunden-ski': [-1, 'Graubünden: renewable-only fixed heaters'], 'bernese-ski': [-1, 'Bern: renewable-only outdoor heat'], vienna: [0.5, 'Vienna: gas banned, electric allowed with controls'] };
const CLIMP = { cold: [1.5, 'Cold climate: long heat season'], cool: [1, 'Cool evenings most of the year'], mild: [0.3, 'Mild climate: shoulder-season and evening heat'] };
const PHP = { Design: [1.5, 'In design: heat can go into the drawings'], Approved: [1.5, 'Approved: spec window open'], 'Under construction': [1, 'Under construction: pre-wire still possible'], 'Fit-out': [0.5, 'Fit-out: late, retrofit-style'], Opened: [0.5, 'Opened: retrofit conversation'] };
for (const p of out.projects) {
  const c = SH.cities.find((x) => x.id === p.city) || {}, w = [];
  let v = BASE[p.c] || 1.5; w.push([v, { H: 'Hospitality', R: 'Restaurant or bar', C: 'Club', L: 'Luxury home', V: 'Venue', P: 'Mixed-use', M: 'Multifamily', W: 'Workplace', S: 'Senior living' }[p.c] || 'Project']);
  const txt = [p.n, p.d, p.o, p.why, p.team && p.team.operator, p.team && p.team.arch].join(' ');
  if (LUX.test(txt)) w.push([2, 'Luxury brand or five-star positioning']); else if (UPS.test(txt)) w.push([1, 'Upscale or boutique positioning']);
  if (p.cost) { if (p.cost >= 5e6) w.push([2, 'Cost of works ' + (p.cost / 1e6).toFixed(1) + 'M']); else if (p.cost >= 2e6) w.push([1.5, 'Cost of works ' + (p.cost / 1e6).toFixed(1) + 'M']); else if (p.cost >= 1e6) w.push([1, 'Cost of works ' + (p.cost / 1e6).toFixed(1) + 'M']); }
  const oz = p.zones.filter((z) => OUTZ.has(String(z.type).toLowerCase())), pub = oz.filter((z) => z.basis !== 'assumed');
  if (oz.length) w.push([Math.min(2, 0.75 + 0.5 * oz.length) - (pub.length ? 0 : 0.5), `${oz.length} outdoor zone${oz.length > 1 ? 's' : ''}${pub.length ? '' : ' (inferred)'}`]);
  if (oz.some((z) => /rooftop|roof terrace|pool|winter garden|beach club/i.test(z.type))) w.push([0.75, 'Rooftop, pool deck or winter garden']);
  if (oz.some((z) => z.cover === 'partly' || z.cover === 'covered')) w.push([0.5, 'Covered or part-covered: heaters can mount']);
  if (c.clim && CLIMP[c.clim]) w.push(CLIMP[c.clim]);
  if (c.ski) w.push([1, 'Ski resort: après-ski terraces']);
  if (PHP[p.ph]) w.push(PHP[p.ph]);
  if (p.hp && p.hp.opp && p.hp.opp.total) w.push([0.75, 'Heater plan sized from its drawings']);
  if (RULE[p.city]) w.push(RULE[p.city]);
  v = w.reduce((n, [x]) => n + x, 0);
  p.hf = Math.max(1, Math.min(10, Math.round(1 + (v - 4) * 9 / 7.5)));
  p.hfw = w.filter(([x]) => x).map(([x, t]) => (x > 0 ? '+' : '') + (+x.toFixed(2)) + ' ' + t);
}
{ const h = {}; out.projects.forEach((p) => { h[p.hf] = (h[p.hf] || 0) + 1; }); console.log('heat fit', JSON.stringify(h)); }
// History (owner, 11 Dec 2026): per project, the phase, opening and priority seen at each build, one entry each time they change.
// The NEXT build compares against it and marks a project that moved (p.ch: the build date and what it was before). With one
// snapshot there is nothing to compare, so nothing is marked. A rebuild on the same day replaces that day's entry.
const HISTF = path.join(HERE, 'history.json'), HIST = fs.existsSync(HISTF) ? JSON.parse(fs.readFileSync(HISTF, 'utf8')) : { builds: [], p: {} };
if (!HIST.builds.includes(out.built)) HIST.builds.push(out.built);
for (const p of out.projects) {
  const now = [out.built, p.ph || '', p.open || '', p.s || ''], l = HIST.p[p.id] || (HIST.p[p.id] = []), last = l[l.length - 1];
  if (!last) l.push(now);
  else if (last[1] !== now[1] || last[2] !== now[2] || last[3] !== now[3]) { if (last[0] === out.built) l[l.length - 1] = now; else l.push(now); }
  if (l.length > 1) { const b = l[l.length - 2], c = l[l.length - 1]; p.ch = { d: c[0], since: b[0], ph: b[1], open: b[2], s: b[3] }; }
}
out.hist = { builds: HIST.builds.slice(-12) };
fs.writeFileSync(HISTF, '{"builds":' + JSON.stringify(HIST.builds) + ',"p":{\n' + Object.keys(HIST.p).sort().map((k) => JSON.stringify(k) + ':' + JSON.stringify(HIST.p[k])).join(',\n') + '\n}}\n');
console.log('history', HIST.builds.length, 'builds;', out.projects.filter((p) => p.ch).length, 'projects changed since the build before');
fs.writeFileSync(SEENF, JSON.stringify(Object.fromEntries(Object.entries(FIRST).sort()), null, 0).replace(/,"/g, ',\n"') + '\n');
fs.writeFileSync(path.join(HERE, '..', 'pipeline.js'), '// Sales Hub spec pipeline: real projects and firms researched Dec 2026 from public sources (each project linked to its sources).\n// Generated by tools/build-pipeline.mjs. Contacts: published professional details only, each with its source.\nwindow.PIPE = ' + JSON.stringify(out) + ';\n');
// Split by market (owner, 11 Dec 2026: "a lighter BD Hub"): pipe/<market>.js holds one market's cities, projects and the firms on
// them (window.PIPE_PART[m]); pipe/index.js is small (every project's id, name, city, market, category and priority, for search and
// links across markets). The BD Hub loads the index and only the market a rep picked; "All" loads every part. pipeline.js stays.
{
  const PD = path.join(HERE, '..', 'pipe'); fs.mkdirSync(PD, { recursive: true });
  for (const f of fs.readdirSync(PD)) if (/\.js$/.test(f)) fs.rmSync(path.join(PD, f));
  const cm = (id) => (SH.cities.find((c) => c.id === id) || {}).m || '';
  const mks = [...new Set(out.projects.map((p) => p.m))].sort(), byM = {};
  for (const m of mks) {
    const ps = out.projects.filter((p) => p.m === m), ids = new Set(ps.map((p) => p.id)), cs = new Set(ps.map((p) => p.city));
    const fs2 = out.firms.filter((f) => f.projects.some((id) => ids.has(id)) || (f.key && (f.key.markets || []).includes(m)) || f.cities.some((c) => cm(c) === m));
    const part = { cities: Object.fromEntries(Object.entries(out.cities).filter(([c]) => cs.has(c) || cm(c) === m)), projects: ps, firms: fs2 };
    fs.writeFileSync(path.join(PD, m + '.js'), `// BD Hub spec pipeline, one market (${m}). Generated by tools/build-pipeline.mjs; never hand-edit.\n(window.PIPE_PART = window.PIPE_PART || {})[${JSON.stringify(m)}] = ` + JSON.stringify(part) + ';\n');
    byM[m] = { n: ps.length, kb: Math.round(fs.statSync(path.join(PD, m + '.js')).size / 1024) };
  }
  const idx = { built: out.built, hist: out.hist, keys: out.keys || 0, markets: byM, p: out.projects.map((p) => [p.id, p.n, p.city, p.m, p.c, p.s]) };
  fs.writeFileSync(path.join(PD, 'index.js'), '// BD Hub spec pipeline index: every project\'s id, name, city, market, category and priority. Generated by tools/build-pipeline.mjs.\nwindow.PIPE_INDEX = ' + JSON.stringify(idx) + ';\n');
  console.log('split by market', JSON.stringify(byM), 'index kb', Math.round(fs.statSync(path.join(PD, 'index.js')).size / 1024));
}
console.log('contacts', out.projects.reduce((n, p) => n + p.contacts.length, 0), 'firm people', out.firms.reduce((n, f) => n + f.people.length, 0), 'firms with phone', out.firms.filter((f) => f.phone).length);
console.log('plans on projects', out.projects.filter((p) => p.plans.length).length, 'key accounts', out.keys || 0, 'their other active projects', out.firms.reduce((n, f) => n + ((f.key && f.key.active.length) || 0), 0));
console.log('cities', Object.keys(out.cities).length, 'projects', out.projects.length, 'firms', out.firms.length, 'multi-city firms', out.firms.filter((f) => f.cities.length > 1).length);
console.log('heater plans', hpN, 'priced', hpPriced, 'luxury residential', out.projects.filter((p) => p.c === 'L').length);
warn.forEach((w) => console.log('warn:', w));
