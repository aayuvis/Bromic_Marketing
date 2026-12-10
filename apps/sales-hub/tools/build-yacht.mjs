#!/usr/bin/env node
// Superyacht (owner, 10 Dec 2026: "do super yacht globally and segment the market by size and geography; find key decision makers").
// Reads the research files in apps/sales-hub/research/yacht/ (market, yards-eu, yards-row-refit, designers, reps, installs) and
// writes apps/sales-hub/yacht-data.js (window.YACHT). Every figure keeps its source; people pass the same rules as the pipeline:
// published professional details only, a source for each, never a guessed email, no top executives.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DIR = path.join(HERE, '..', 'research', 'yacht');
const rd = (f) => { const p = path.join(DIR, f); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null; };
const market = rd('market.json') || {}, eu = rd('yards-eu.json') || {}, row = rd('yards-row-refit.json') || {},
  des = rd('designers.json') || {}, reps = rd('reps.json') || {}, ins = rd('installs.json') || {};

// The same rule as tools/build-pipeline.mjs (owner, 10 Dec 2026: "remove contacts like CEOs, they won't call us back").
const EXEC = /\b(ceo|c\.e\.o|co-ceo|chief\b[\w ,&-]*?\b(officer|executive)|chief executive|coo|cfo|cmo|cto|cio|cdo|(?<!vice[ -])president|co-president|chair(man|woman|person)?|board member|vorstand|representative director|managing director|geschäftsführer(in)?|executive director|executive vice president|evp)\b/i;
const URL = /https?:\/\/[^\s;,)"']+/g;
const urls = (v) => [...new Set(String(Array.isArray(v) ? v.join(' ') : v || '').match(URL) || [])].map((u) => u.replace(/[.]$/, ''));
const EM = /[A-Z0-9._%+'-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, mails = (v) => [...new Set((String(v || '').match(EM) || []).map((x) => x.toLowerCase()))];
const s = (v) => (v == null ? '' : Array.isArray(v) ? v.join('; ') : String(v)).trim();
let dropped = 0, noSrc = 0;
const person = (p) => {
  if (!p || !s(p.name) || /^\(|firm|studio|team$/i.test(s(p.name))) return null;
  if (EXEC.test(s(p.title))) { dropped++; return null; }
  const src = urls(p.src); if (!src.length) { noSrc++; return null; }
  return { name: s(p.name), title: s(p.title), role: s(p.role), status: s(p.status) || 'likely', phone: s(p.phone), email: /pattern|unverified|guess/i.test(s(p.email)) ? '' : (mails(p.email)[0] || ''), linkedin: /linkedin\.com/.test(s(p.linkedin)) ? s(p.linkedin) : '', src };
};
const REG = [[/netherlands|dutch|germany|norway|sweden|denmark|finland|poland|uk\b|united kingdom|england|scotland|falmouth|bremen|hamburg|amsterdam|london|guernsey/i, 'Northern Europe'],
  [/italy|spain|france|monaco|malta|greece|turkey|croatia|montenegro|portugal|cyprus|barcelona|palma|genoa|viareggio|la ciotat|antibes/i, 'Mediterranean'],
  [/usa|united states|\bus\b|florida|fort lauderdale|newport|seattle|canada|mexico/i, 'North America'],
  [/uae|dubai|abu dhabi|saudi|qatar|oman|red sea|neom/i, 'Middle East'],
  [/taiwan|china|japan|hong kong|singapore|thailand|australia|new zealand|auckland|kaohsiung/i, 'Asia-Pacific']];
const region = (...v) => { const t = v.map(s).join(' '); for (const [re, r] of REG) if (re.test(t)) return r; return 'Global'; };
const key = (n) => s(n).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);

const accounts = [];
const add = (kind, a, extra = {}) => {
  const people = (a.people || []).map(person).filter(Boolean);
  const src = urls([a.src, a.orderbook_src, a.ranking_src].filter(Boolean));
  accounts.push({ k: key(a.name), n: s(a.name), kind, group: s(a.group), base: s(a.base || a.hub || a.country || (a.sites || []).join(', ')),
    region: region(a.country, a.base, a.hub, (a.sites || []).join(' '), (a.offices || []).join(' ')),
    size: s(a.size_range_m || a.max_length_m), note: s(a.orderbook_note || a.capacity_note || a.ranking_note || a.what_they_decide || a.annual_refits_note),
    bromic: s(a.bromic_history), web: s(a.web).replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''), phone: s(a.phone), email: mails(a.email).join(', '), address: s(a.address || (a.offices || []).join('; ')),
    projects: (a.notable_projects || a.live_projects || []).slice(0, 8).map((q) => ({ n: s(q.name || q.yacht_or_hull), yard: s(q.yard), len: +q.length_m || 0, yr: s(q.year), note: s(q.note), src: urls(q.src) })),
    src, people, ...extra });
};
for (const a of eu.yards || []) add('New-build yard', a);
for (const a of row.newbuild || []) add('New-build yard', a);
for (const a of row.refit || []) add('Refit yard', a);
for (const a of des.studios || []) add('Designer', a, { type: s(a.type) });
for (const a of reps.firms || []) {
  const k = s(a.kind).toLowerCase();
  add(/outfit|electric|furniture|distribut|install/.test(k) ? 'Contractor & outfitter' : 'Owner rep & management', a, { type: s(a.kind) });
}
// One account per firm: a yard listed in two files keeps both sets of people.
const byK = new Map();
for (const a of accounts) { const o = byK.get(a.k); if (!o) { byK.set(a.k, a); continue; }
  const have = new Set(o.people.map((p) => p.name.toLowerCase())); for (const p of a.people) if (!have.has(p.name.toLowerCase())) o.people.push(p);
  for (const f of ['web', 'phone', 'email', 'address', 'size', 'note', 'bromic']) if (!o[f] && a[f]) o[f] = a[f];
  o.src = [...new Set([...o.src, ...a.src])]; if (o.kind !== a.kind) o.also = a.kind; }
const ACC = [...byK.values()].sort((a, b) => b.people.length - a.people.length || a.n.localeCompare(b.n));

const out = {
  built: new Date().toISOString().slice(0, 10),
  meta: market.meta || {}, fleet: market.fleet || {}, orderbook: market.orderbook || {}, deliveries: market.deliveries_per_year || [],
  geography: market.geography || {}, refit: market.refit_market || {}, trends: market.fleet_growth_and_trends || [], regulation: market.regulation || [],
  sizing: market.heater_sizing_basis || {}, segments: market.segments || [], msources: market.sources || [],
  accounts: ACC, references: ins.references || [], competitors: ins.competitors || [], targets: ins.targets || [],
  events: reps.events || [], routeNotes: [...(reps.route_to_market_notes || []), ...(ins.notes || [])],
};
const file = path.join(HERE, '..', 'yacht-data.js');
fs.writeFileSync(file, '// Generated by tools/build-yacht.mjs from research/yacht/*.json. Researched from public sources, Dec 2026. Not reviewed.\nwindow.YACHT = ' + JSON.stringify(out) + ';\n');
const ppl = ACC.reduce((n, a) => n + a.people.length, 0);
console.log('accounts', ACC.length, Object.entries(ACC.reduce((m, a) => (m[a.kind] = (m[a.kind] || 0) + 1, m), {})).map((x) => x.join(' ')).join(' · '));
console.log('people', ppl, 'executives dropped', dropped, 'without source dropped', noSrc, 'segments', out.segments.length, 'references', out.references.length, 'targets', out.targets.length);
