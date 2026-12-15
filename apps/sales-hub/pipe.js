// Sales Hub · Spec pipeline, lead reports, today's calls, search and firm pages. Reads window.PIPE (pipeline.js) and the Sales Hub
// helpers (window.SHX). Every project is real and sourced; people are named from published sources with their work contacts
// (owner, 7 Dec 2026). Tracker state stays in this browser.
(function () {
const X = window.SHX, P = window.PIPE || { projects: [], firms: [], cities: {} }, SH = window.SH;
const { esc, lnk, M, CLIM, homeBtn } = X;
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return 'source'; } };
const CAT = { H: 'Hospitality', R: 'Restaurants', M: 'Multifamily', S: 'Senior living', W: 'Workplace', C: 'Clubs', V: 'Venues & food halls', P: 'Mixed-use', L: 'Luxury residential' };
const CITY = (id) => SH.cities.find((c) => c.id === id) || { city: id };
// Commercial / Residential (owner, 8 Dec 2026: "a switch tab up top for residential and commercial"). The switch lives in the
// browser; every list, count and search follows it. A lead report opens whichever segment it is in.
const ALL = P.projects.slice(), SEGK = 'bromic-sh-seg', SKI = new Set((window.SH ? SH.cities : []).filter((c) => c.ski).map((c) => c.id)),
  segOf = (p) => (SKI.has(p.city) ? 'ski' : p.c === 'L' || p.c === 'M' ? 'res' : 'com'); // homes and apartments/branded residences (owner, 8 Dec 2026); ski resorts a sub-segment of Commercial (9 Dec)
// Ski resorts are a filter inside the pipeline only, held for this page and never saved: a saved 'ski' once narrowed Home's
// markets to the three with resorts (owner, 9 Dec 2026). A 'ski' left in a browser from before reads as Commercial.
let SKION = false;
const onPipe = () => /^#\/pipe\//.test(location.hash);
const seg = () => { if (SKION && onPipe()) return 'ski'; try { return localStorage.getItem(SEGK) === 'res' ? 'res' : 'com'; } catch (e) { return 'com'; } };
const segIn = (p, g) => (g === 'res' ? segOf(p) === 'res' : g === 'ski' ? segOf(p) === 'ski' : segOf(p) !== 'res'); // ski resorts sit under Commercial (owner, 9 Dec 2026)
const applySeg = () => { const g = seg(); P.projects = ALL.filter((p) => segIn(p, g)); };
const setSeg = (g) => { SKION = g === 'ski'; if (!SKION) { try { localStorage.setItem(SEGK, g); } catch (e) { /* private window: this visit only */ } } applySeg(); };
// Leaving the pipeline drops the ski filter before anything else renders.
const skiCheck = () => { if (SKION && !onPipe()) { SKION = false; applySeg(); } };
applySeg();
const PIX = new Map(ALL.map((p) => [p.id, p]));
const PJ = (id) => PIX.get(id);
const FIRM = new Map(P.firms.map((f) => [f.k, f]));
// The pipeline arrives one market at a time (pipe/<market>.js, owner, 11 Dec 2026: "a lighter BD Hub"): a part adds its projects,
// cities and firms here; a firm seen in two markets keeps one record with both lists.
const addPart = (part) => { if (!part) return 0; let n = 0;
  for (const p of part.projects || []) if (!PIX.has(p.id)) { ALL.push(p); PIX.set(p.id, p); n++; }
  Object.assign(P.cities, part.cities || {});
  for (const f of part.firms || []) { const o = FIRM.get(f.k); if (!o) { FIRM.set(f.k, f); P.firms.push(f); } else { o.projects = [...new Set([...o.projects, ...f.projects])]; o.cities = [...new Set([...o.cities, ...f.cities])]; } }
  if (window.PIPE) window.PIPE.projects = ALL; applySeg(); return n; };
// ---------- Market → territory or city, chosen once in the pill bar under the top bar and kept for this browser (owner, 11 Dec 2026:
// "operated by sales people in a geography so a filter or pill selector is needed upfront"). Kept in the shared store under this
// browser's own id, so it never changes a colleague's choice; everything (Home, lists, People, search, the map panel) follows it.
const DEVK = 'bromic-bd-device', MK = 'bromic-sales-hub-market';
const devId = (() => { try { let d = localStorage.getItem(DEVK); if (!d) { d = 'b-' + Math.random().toString(36).slice(2, 10); localStorage.setItem(DEVK, d); } return d; } catch (e) { return 'b-session'; } })();
const geo = () => { const g = (window.BDS && BDS.get('geo', devId)) || null; if (g && g.m) return { m: g.m, t: g.t || '', c: g.c || '' }; let m = 'all'; try { m = localStorage.getItem(MK) || 'all'; } catch (e) { /* none */ } return { m, t: '', c: '' }; };
const geoScope = (g = geo()) => g.c || (g.t && g.m !== 'all' ? g.m + ':' + g.t : g.m) || 'all';
const myMkt = () => geo().m;
let RR = () => {};
const setGeo = (g) => { g = { m: g.m || 'all', t: g.m === 'all' ? '' : g.t || '', c: g.m === 'all' ? '' : g.c || '' }; if (window.BDS) BDS.put('geo', devId, g); try { localStorage.setItem(MK, g.m); } catch (e) { /* none */ }
  const go = () => { const h = location.hash.split('?'), seg0 = h[0].split('/'); if (seg0[1] === 'pipe') { location.hash = `#/pipe/${geoScope(g)}/${seg0[3] || 'hot'}${h[1] ? '?' + h[1] : ''}`; } else RR(); };
  if (window.BDLOAD) window.BDLOAD(g.m).then(go); else go(); };
const NOW = 2026.93; // Dec 2026
const VERDICT = (p) => p.s === 'R' ? ['Retrofit', 'ret'] : p.s === 'A' ? (p.wc ? ['Pursue now · window closing', 'now'] : ['Pursue now', 'now']) : p.s === 'B' ? ['Nurture', 'nur'] : ['Watch', 'wat'];
const PHW = { Design: 6, Approved: 6, 'Under construction': 4, 'Fit-out': 2, Opened: 0 };
const score = (p) => ({ A: 30, B: 15, C: 5, R: 0 }[p.s] || 0) + (p.wc ? 12 : 0) + (p.hot ? (6 - p.hot) * 3 : 0) + ({ 1: 6, 2: 3 }[CITY(p.city).priority] || 0) + (PHW[p.ph] || 0);
const active = () => P.projects.filter((p) => p.s !== 'R'), retro = () => P.projects.filter((p) => p.s === 'R');
// ---------- timing: when it opens, where the spec window is ----------
const mo = (p) => p.yr ? Math.round((p.yr - NOW) * 12) : null;
const when = (p) => { const m = mo(p); if (p.s === 'R') return 'Opened'; if (m == null) return 'Opening not published'; if (m < 0) return 'Published date passed'; if (m === 0) return 'Opens this month'; return m < 24 ? `Opens in ${m} mo` : `Opens in ${+(m / 12).toFixed(1)} yrs`; };
const wstat = (p) => {
  if (p.s === 'R') return ['Retrofit', 'ret']; if (p.wc) return ['Window closing', 'now']; if (!p.yr) return ['Window: date unknown', 'wat'];
  const a = p.yr - 1.5, b = p.yr - .5; if (NOW < a) return [`Window opens in ${Math.round((a - NOW) * 12)} mo`, 'wat'];
  return NOW <= b ? [`Window open · ${Math.max(1, Math.round((b - NOW) * 12))} mo left`, 'now'] : ['Packages being bought', 'now'];
};
const meter = (p) => { if (!p.yr || p.s === 'R') return ''; const a = p.yr - 2, f = (y) => Math.max(0, Math.min(100, (y - a) / 2 * 100));
  return `<div class="mtr" role="img" aria-label="${esc(when(p))}; spec window 18 to 6 months before opening"><i class="w" style="left:${f(p.yr - 1.5)}%;width:${f(p.yr - .5) - f(p.yr - 1.5)}%"></i><i class="n" style="left:${f(NOW)}%"></i><i class="o"></i></div><div class="mtl"><span>Window</span><span>Opening</span></div>`; };
const IC = {
  tel: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1.9.4 1.8.7 2.7a2 2 0 01-.5 2.1L8 9.8a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.4c.9.3 1.8.6 2.7.7a2 2 0 011.7 2z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/></svg>',
  copy: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 00-2-2H5a2 2 0 00-2 2v9a2 2 0 002 2h3"/></svg>',
  doc: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/></svg>',
  print: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 9V3h12v6M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="7"/></svg>',
  srch: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>'
};

// Extension points (bd2.js fills them): home() is Home · spr[] fn(p) → { who, seq, facts } adds to a lead report's blocks · firm[] fn(f)
//   → HTML on a firm page · tag(p) → the card's badge · person(c, p) → a person's HubSpot badge · filters[] { key, label, chips, test(p, v), more }
//   adds a chip group to every pipeline tab (?<key>=) · more[] fn(scope, tab) → HTML in the filter bar's More.
// What a CRM does (stages, activity, outcomes, owners, forecasts) lives in HubSpot (owner, 11 Dec 2026): the BD Hub hands people over.
const H = { home: null, spr: [], firm: [], filters: [], more: [], person: null, tag: null, cardAction: null };

// ---------- heater plan and opportunity (owner, 8 Dec 2026: "look at the floor plans and recommend heater placement… how many
// and an estimated opportunity size in local currency"). Read from the public drawings by a researcher; priced in tools/prices.json.
const COVER = { open: ['Open', .85], partly: ['Partly covered', 1], covered: ['Covered', 1.1] };
const KEYN = (k) => { const [r, a, b] = k.split('-'); if (a === 's1') return `Tungsten Smart-Heat Electric ${+b / 1000} kW (Series I)`; if (r === 'affinity') return ({ dimmer: 'Affinity Smart-Heat Dimmer', onoff: 'Affinity Smart-Heat On/Off controller', eclipse: 'Affinity Eclipse controller' }[a] || k) + (/^\d+ch$/.test(b || '') ? `, ${parseInt(b)}-channel` : ', 1-channel');
  const R = { tungsten: 'Tungsten', platinum: 'Platinum', eclipse: 'Eclipse' }[r] || r, w = +b || +a;
  if (a === 'gas') return `${R} Smart-Heat Gas ${b ? (+b).toLocaleString('en') + ' BTU' : 'Freestanding'}`;
  const tier = { select: ' Select', coastal: ' Coastal', classic: ' Classic', marine: ' Marine', freestanding: ' Freestanding', electric: '' }[a] ?? '';
  return `${R}${tier} Smart-Heat Electric${w ? ' ' + (w >= 1000 && w % 1000 === 0 ? w / 1000 + ' kW' : w + ' W') : ''}`; };
// Rough rates to USD, used only to rank opportunities across markets, never shown as a value.
const FX = { USD: 1, CAD: .72, AUD: .65, NZD: .59, GBP: 1.27, EUR: 1.08, SEK: .095, NOK: .093, DKK: .145, JPY: .0066 };
const money = (o, v) => `${o.sym}${Math.round(v).toLocaleString('en')}`;
const oppOf = (p) => p.hp && p.hp.opp && p.hp.opp.total ? p.hp.opp : null;

// ---------- shared bits ----------


const badge = (p) => `<span class="sc s${p.s}" title="${p.s === 'R' ? 'Opened: retrofit' : 'Priority ' + p.s}">${p.s}</span>`;

// One card per project: when, why, who to call (with one-tap call and email), the report and the stage.
// A firm's main line is only offered for a project in the same country (a Denver number is no use on a Munich job).
const CC = { us: '1', ca: '1', au: '61', nz: '64', jp: '81', uk: '44', de: '49', it: '39', bnl: '3[12]|352', ne: '4[5-7]|358', fr: '33|377', cee: '48|42[01]|36|40|359|38[1-9]|355|30' };
const localLine = (ph, m) => { const d = String(ph || '').replace(/[^\d+]/g, ''); if (!d) return false; if (!d.startsWith('+')) return true; return new RegExp('^\\+(' + (CC[m] || '\\d+') + ')').test(d); };
const reach = (p) => {
  const c = lead(p), fs = p.firms.map(([r, k]) => [r, FIRM.get(k)]).filter(([, f]) => f).map(([r, f]) => [r, localLine(f.phone, p.m) ? f : { ...f, phone: '' }]), cf = c && fs.find(([, f]) => norm2(f.n) === norm2(c.firm));
  const ff = (fs.find(([r, f]) => r === 'arch' && f.phone) || fs.find(([, f]) => f.phone) || fs.find(([, f]) => f.email) || [])[1];
  return { c, phone: c ? c.phone || (cf && cf[1].phone) || '' : ff ? ff.phone : '', phoneFirm: !!(c ? !c.phone && cf && cf[1].phone : ff && ff.phone),
    email: c ? c.email || '' : ff ? ff.email || '' : '', firm: c ? null : ff || (fs[0] || [])[1] };
};
const mailto = (p, to) => `mailto:${encodeURIComponent(to || '').replace(/%40/g, '@')}?subject=${encodeURIComponent(subj(p))}&body=${encodeURIComponent(body(p))}`;
const acts = (p, r, big) => `<div class="acts">${r.phone ? `<a class="ib call" href="tel:${esc(r.phone.replace(/[^+\d]/g, ''))}" title="${r.phoneFirm ? 'Firm line' : 'Direct'}: ${esc(r.phone)}">${IC.tel}<span>${big ? esc(r.phone) : 'Call'}</span></a>` : ''}<a class="ib" href="${esc(mailto(p, r.email))}" title="${r.email ? 'Email draft to ' + esc(r.email) : 'Email draft (add the address)'}">${IC.mail}<span>Email</span></a>${big ? `<button class="ib" data-copyemail="${p.id}">${IC.copy}<span>Copy email</span></button>${r.c && r.c.linkedin ? `<a class="ib" href="${esc(r.c.linkedin)}" target="_blank" rel="noopener"><span>LinkedIn</span></a>` : ''}` : ''}</div>`;

const norm2 = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12);
// ---------- evidence (owner, 11 Dec 2026): confirmed, firm lead and likely read differently at a glance ----------
const EV = { confirmed: ['c', 'Confirmed', 'A source ties this person to this project'], 'firm lead': ['f', 'Firm lead', 'A principal or director at the firm: the best way in'], likely: ['l', 'Likely', 'The right role at the firm; no source ties them to this project'] };
const CHK = '<svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true"><path d="M2 6.4l2.6 2.4L10 3.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
const ev = (s) => { const x = EV[s] || EV.likely; return `<span class="ev ev-${x[0]}" title="${x[2]}">${x[0] === 'c' ? CHK : ''}${x[1]}</span>`; };
// Sources more than 12 months old are dimmed. Only a date the data has: a year and month in the source's own address. A past
// timeline event dated within the last 12 months and cited to the same source shows it is newer, so it stays full strength.
const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'], MONN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const NM = new Date().getFullYear() * 12 + new Date().getMonth();
const urlDate = (u) => { const m = String(u || '').match(/[/_-](20[0-2]\d)[/_-](0[1-9]|1[0-2])(?=[/_.-]|$)/); return m ? +m[1] * 12 + (+m[2] - 1) : null; };
const tlDate = (d) => { const s = String(d || '').toLowerCase(), y = s.match(/\b(20\d\d)\b/); if (!y) return null; const m = MON.findIndex((x) => s.includes(x)); return +y[1] * 12 + (m < 0 ? 0 : m); };
const srcOld = (u, p) => { const d = urlDate(u); if (d == null || NM - d <= 12) return 0;
  for (const t of (p && p.timeline) || []) if (t.src === u) { const td = tlDate(t.d); if (td != null && td <= NM && NM - td <= 12) return 0; } return d; };
const slnk = (u, t, p) => { const d = srcOld(u, p), a = lnk(u, t); return d ? a.replace('<a ', `<a class="old" title="Source dated ${MONN[d % 12]} ${Math.floor(d / 12)}: more than 12 months old" `) : a; };
// ---------- new since my last visit: the visit before this one, kept in this browser (a visit is a gap of four hours) ----------
const LVK = 'bromic-bd-lastvisit';
const LV = (() => { let o = {}; try { o = JSON.parse(localStorage.getItem(LVK) || '{}') || {}; } catch (e) { o = {}; } const t = Date.now();
  if (!o.last || t - Date.parse(o.last) > 4 * 36e5) o.prev = o.last || ''; o.last = new Date(t).toISOString(); try { localStorage.setItem(LVK, JSON.stringify(o)); } catch (e) { /* not kept */ } return o; })();
const isNew = (p) => !!(LV.prev && p.da && p.da > LV.prev.slice(0, 10));
const newDot = (p) => isNew(p) ? '<i class="ndot" title="New since your last visit"><span class="vh">New since your last visit</span></i>' : '';
// ---------- the project card (owner, 11 Dec 2026): one component on the hot list, projects, retrofit, firm pages, connectors and Home ----------
// Name, phase, the spec-window meter, the person to call first and one action (call, else email, else the lead report).
const PHC = { Design: 'd', Approved: 'a', 'Under construction': 'u', 'Fit-out': 'f', Opened: 'o' };
const phChip = (p) => `<span class="phc ph-${PHC[p.ph] || 'x'}">${esc(p.ph || 'Phase not published')}</span>`;
// The card (owner, 14 Dec 2026: "cards that scan in 2 s"): a category colour strip and icon, the name in Didot, the spec window as a bar
// that grows hotter as it closes, the person's initials with their role, and one action. Badges (In HubSpot, New, Changed) stay.
const catOf = (p) => p.s === 'R' ? 'ret' : segOf(p) === 'ski' ? 'ski' : segOf(p) === 'res' ? 'res' : CAT[p.c] ? p.c : 'P';
const catName = (k, p) => k === 'ret' ? 'Retrofit' : k === 'ski' ? 'Ski resort' : k === 'res' ? (CAT[p.c] || 'Residential') : (CSUB.find((x) => x[0] === k) || [, CAT[k] || ''])[1];
// heat(p): how far the spec window has run, 0–100, and a level h0 (not open yet or unknown) … h3 (closing or past).
const heat = (p) => { const [wt, wcl] = wstat(p); if (p.s === 'R') return { pct: 0, lvl: 0, wt };
  if (p.wc) return { pct: 92, lvl: 3, wt }; if (!p.yr) return { pct: 0, lvl: 0, wt };
  const a = p.yr - 1.5, b = p.yr - .5; if (NOW < a) return { pct: Math.max(4, 30 - (a - NOW) * 20), lvl: 0, wt };
  const f = Math.min(1, (NOW - a) / (b - a)); return { pct: Math.round(30 + f * 70), lvl: f > .75 ? 3 : f > .4 ? 2 : 1, wt }; };
const wbar = (p, cls = '') => { const h = heat(p); return `<div class="wbar h${h.lvl}${cls ? ' ' + cls : ''}">${window.BRAND && BRAND.gauge ? BRAND.gauge(h.pct, h.lvl, h.wt) : ''}<span class="wt">${esc(h.wt)}</span><span class="bar" role="img" aria-label="${esc(h.wt)}"><i style="--w:${h.pct}%"></i></span></div>`; };
const RSHORT = { arch: 'Architect', local: 'Architect', interiors: 'Interiors', landscape: 'Landscape', developer: 'Developer', operator: 'Operator', gc: 'Builder' };
function card(p, o = {}) {
  const r = reach(p), c = r.c, k = catOf(p), BI = window.BI;
  const whoL = c ? `<div class="pwho"><span class="ini ${window.BRAND ? BRAND.conf(c.status) : ''}" title="${window.BRAND ? BRAND.CONFN[BRAND.conf(c.status)] : ''}">${esc(ini(c.name))}${BI ? BI.role(c.role, 14) : ''}</span><div><b>${esc(c.name)}</b><small>${[RSHORT[c.role], c.title, c.firm].filter(Boolean).map(esc).join(' · ')}</small></div></div>`
    : r.firm ? `<div class="pwho"><span class="ini" aria-hidden="true">${esc(ini(r.firm.n))}</span><div><b>${esc(r.firm.n)}</b><small>No person named yet</small></div></div>` : `<div class="pwho"><span class="ini" aria-hidden="true">?</span><div><b>No firm named yet</b><small>Ask the developer who designs the outdoor areas</small></div></div>`;
  const bd = `${H.tag ? H.tag(p, c) : ''}${isNew(p) ? '<span class="bdg nw" title="New since your last visit">New</span>' : ''}${p.ch ? `<span class="bdg chg" title="Changed in the build of ${esc(daTxt(p.ch.d))}">Changed</span>` : ''}`;
  return `<article class="pj pj4${p.wc ? ' wc' : ''}${isNew(p) || p.ch ? ' fresh' : ''}" data-pid="${esc(p.id)}" style="--cat:var(--cat-${k})"><i class="pjs" aria-hidden="true"></i>
   <div class="pjc">${BI ? BI.cat(k, 16) : ''}<span>${esc(catName(k, p))}</span><span class="sp"></span><span>${o.rank ? `#${o.rank} · ` : ''}${esc(CITY(p.city).city)}</span></div>
   <a class="pn" href="#/p/${p.id}">${esc(p.n)}</a>
   ${p.why ? `<p class="pky">${esc(p.why)}</p>` : ''}
   ${wbar(p)}
   ${p.s !== 'R' && p.ph && window.BRAND ? BRAND.stepper(p.ph, 'sm') : ''}
   ${whoL}
   <div class="pjf"><div class="pkb">${bd}</div><a class="btn" href="#/p/${p.id}">Open lead${BI ? BI.svg('arrow', 14) : ''}</a></div></article>`;
}
const cards = (l, o = {}) => `<div class="pkg">${l.map((p, i) => card(p, { ...o, rank: o.ranked ? i + 1 : 0 })).join('')}</div>`;
// Sort columns over a list of cards: score, opening, people named, last updated; the active one flips on a second click.
const SCOLS = [['score', 'Score'], ['open', 'Opening'], ['ppl', 'People named'], ['upd', 'Last updated']];
const sortBar = () => `<div class="scol" role="group" aria-label="Sort by"><span class="lbl">Sort by</span>${SCOLS.map(([k, t]) => `<button type="button" data-sort="${k}" aria-pressed="${F.o === k}">${t}${F.o === k ? `<i aria-hidden="true">${F.dir === 'rev' ? '↑' : '↓'}</i>` : ''}</button>`).join('')}</div>`;
// Thin states: where few projects have a person, say so and open the gap list.
const thin = (l, href) => { const n = l.length, w = l.filter((p) => (p.contacts || []).length).length; if (!n || w / n >= .5) return '';
  return `<a class="thin" href="${href}"><b>${w} of ${n.toLocaleString()}</b> projects have a contact – start here <span aria-hidden="true">→</span></a>`; };
const gapHref = (scope) => `#/pipe/${scope}/projects${toQ({ ...F, np: true, pe: false, o: 'score', dir: '', q: '', cat: 'all' })}`;
// ---------- pipeline ----------
// Who works with whom moved to each market's Network tab (owner, 14 Dec 2026); #/pipe/<scope>/links redirects there.
// Firms and Accounts are one list, and Windows is the Hot list's Timeline view (owner, 14 Dec 2026); #/pipe/<s>/accounts, /keys and
// /windows redirect there.
const TABS = [['hot', 'Hot list'], ['projects', 'Projects'], ['firms', 'Firms'], ['retrofit', 'Retrofit'], ['method', 'Method & gaps']];
// Commercial sub-segments (owner, 14 Dec 2026: "further segmentation of the commercial side… into overall and sub segments"): the
// categories the projects already carry, plus the ski resorts; kept in the URL as ?cs=<code> and applied on every commercial view.
const CSUB = [['H', 'Hotels & hospitality'], ['R', 'Restaurants & bars'], ['P', 'Mixed-use'], ['V', 'Venues & food halls'], ['W', 'Workplace'], ['S', 'Senior living'], ['C', 'Clubs'], ['ski', 'Ski resorts']];
const CSMIN = 5; // a sub-segment shows where a scope has at least this many projects
const csOk = (p, cs) => !cs || (cs === 'ski' ? segOf(p) === 'ski' : p.c === cs);
const csName = (cs) => (CSUB.find((x) => x[0] === cs) || [, ''])[1];
// The Network tab's scope id: a market, region (<m>--<t>) or city, as the market overview names them; 'all' for every market.
const netScope = (scope) => !scope || scope === 'all' ? 'all' : scope.includes(':') ? scope.replace(':', '--') : scope;
const netHref = (scope, o = {}) => { const u = new URLSearchParams(); const g = o.seg || (seg() === 'res' ? 'res' : 'com'); u.set('seg', g); if (g !== 'res' && o.cs) u.set('cs', o.cs); u.set('from', o.from || location.hash || '#/'); return `#/n/${netScope(scope)}?${u}`; };
// Every filter lives in the URL (owner, 11 Dec 2026): #/pipe/<scope>/<tab>?s=A&ph=Design… so a view can be shared, saved and kept across tabs.
const FD = { v: '', mon: '', fv: '', cs: '', q: '', cat: 'all', s: 'all', hf: 0, o: 'score', dir: '', da: 'all', ph: 'all', pl: false, pe: false, np: false, ak: 'all', cq: '', as: 'score' };
let F = { ...FD };
const fromQ = (qs) => { const u = new URLSearchParams(qs || ''), o = { ...FD };
  for (const k of Object.keys(FD)) if (u.has(k)) { const v = u.get(k); o[k] = typeof FD[k] === 'boolean' ? v === '1' : typeof FD[k] === 'number' ? +v || 0 : v; }
  if (u.has('fk') && !u.has('ak')) o.ak = u.get('fk'); // the old Firms tab's kind filter
  for (const x of H.filters) o[x.key] = u.get(x.key) || ''; return o; };
const toQ = (o = F) => { const u = new URLSearchParams();
  for (const k of Object.keys(FD)) if (o[k] !== FD[k] && o[k] !== undefined) u.set(k, typeof FD[k] === 'boolean' ? (o[k] ? '1' : '0') : o[k]);
  for (const x of H.filters) if (o[x.key]) u.set(x.key, o[x.key]);
  // The segment rides in every pipeline URL (owner, 14 Dec 2026), so market and segment move together.
  if (seg() !== 'ski') u.set('seg', seg()); const s = u.toString(); return s ? '?' + s : ''; };
const hpath = () => (location.hash || '#/').split('?')[0];
const setF = (ch) => { Object.assign(F, ch); PN = 60; history.replaceState(null, '', hpath() + toQ()); RR(); };
let PN = 60; // project cards shown before "Show more"
// The core filters (priority, phase and the next phase's own) apply on every pipeline tab.
const coreOk = (p) => (seg() === 'res' || csOk(p, F.cs)) && (F.s === 'all' || (F.s === 'wc' ? p.wc : p.s === F.s)) && (F.ph === 'all' || p.ph === F.ph) && H.filters.every((x) => !F[x.key] || x.test(p, F[x.key]));
const coreOn = () => !!F.cs || F.s !== 'all' || F.ph !== 'all' || H.filters.some((x) => F[x.key]);
let LASTM = ''; // the market the rep came from (a pipeline scope or a lead report)
let CUR = { scope: 'all', tab: 'hot', list: [] }; // the pipeline view on screen, for exports
const isKey = (f) => !!f.key || f.cities.length > 1;
// A researched key account is in scope when it works there: a pipeline job, an other active project, or the market itself.
const keyIn = (f, scope) => !!f.key && (scope === 'all' || f.key.markets.includes(scope) || f.key.active.some((a) => inScope(a, scope)) || f.projects.some((id) => inScope(PJ(id) || {}, scope)));
const PLK = { planning: 'Planning application', permit: 'Permit record', drawings: 'Drawings', api: 'Open-data record' };
// Sources sit collapsed behind their count everywhere (owner, 14 Dec 2026: "Sources (6)").
const srcBox = (us, inner) => { us = (us || []).filter((u, i, a) => u && a.indexOf(u) === i); return us.length ? `<details class="srcd"><summary>Sources (${us.length})</summary><div class="src">${inner || us.map((u) => lnk(u)).join(' · ')}</div></details>` : ''; };
const plansList = (l) => `<ul class="plans">${l.map((x) => `<li><span class="pk ${x.kind}">${PLK[x.kind] || 'Record'}</span> <a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.label)}</a> <span class="t">${esc(host(x.url))}</span></li>`).join('')}</ul>`;
const inScopeM = (p, scope) => scope === 'all' || p.m === scope || p.city === scope || `${p.m}:${p.t}` === scope;
const inScope = (p, scope) => segIn(p, seg()) && (scope === 'all' || p.m === scope || p.city === scope || `${p.m}:${p.t}` === scope);
const scopeName = (scope) => scope === 'all' ? 'All markets' : M(scope) ? M(scope).n : scope.includes(':') ? `${M(scope.split(':')[0]).n} · ${M(scope.split(':')[0]).terr.find((t) => t[0] === scope.split(':')[1])[1]}` : CITY(scope).city;
// Date added, phase, plans and people filters, and the sort (owner, 9 Dec 2026: "filtering/sorting by different parameters including dates added").
const TODAY = new Date().toISOString().slice(0, 10), dAgo = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
const daOk = (p) => F.da === 'all' || (F.da === '7' ? p.da >= dAgo(7) : F.da === '30' ? p.da >= dAgo(30) : p.da === F.da);
const daTxt = (d) => { if (!d) return ''; const x = new Date(d + 'T12:00:00'); return x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: x.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' }); };
const SORTS = [['score', 'Best to call first'], ['hf', 'Heat fit, highest'], ['da', 'Date added, newest'], ['da1', 'Date added, oldest'], ['open', 'Opening, soonest'], ['s', 'Priority A → C'], ['n', 'Name A–Z'], ['city', 'City A–Z'], ['ppl', 'Most people named'], ['upd', 'Last updated']];
const sortL = (l) => { const k = F.o, yr = (p) => p.yr == null ? 9999 : p.yr;
  const f = { score: (a, b) => score(b) - score(a), hf: (a, b) => (b.hf || 0) - (a.hf || 0) || score(b) - score(a), da: (a, b) => (b.da || '').localeCompare(a.da || '') || score(b) - score(a), da1: (a, b) => (a.da || '').localeCompare(b.da || '') || score(b) - score(a),
    open: (a, b) => yr(a) - yr(b) || score(b) - score(a), s: (a, b) => a.s.localeCompare(b.s) || score(b) - score(a), n: (a, b) => a.n.localeCompare(b.n), city: (a, b) => CITY(a.city).city.localeCompare(CITY(b.city).city) || score(b) - score(a),
    ppl: (a, b) => (b.contacts || []).length - (a.contacts || []).length || score(b) - score(a), upd: (a, b) => upd(b).localeCompare(upd(a)) || score(b) - score(a) }[k] || ((a, b) => score(b) - score(a));
  const out = l.slice().sort(f); return F.dir === 'rev' ? out.reverse() : out; };
// "Last updated": the later of the date the research added it and the build that saw it change.
const upd = (p) => p.ch && p.ch.d > (p.da || '') ? p.ch.d : p.da || '';
const filt = (l) => { const q = F.q.toLowerCase(); return l.filter((p) => (F.cat === 'all' || p.c === F.cat) && (F.s === 'all' || (F.s === 'wc' ? p.wc : p.s === F.s)) && daOk(p) && (!F.hf || (p.hf || 0) >= F.hf) && (F.ph === 'all' || p.ph === F.ph) && (!F.pl || (p.plans || []).length) && (!F.pe || (p.contacts || []).length) && (!F.np || !(p.contacts || []).length) && (!q || JSON.stringify(p).toLowerCase().includes(q))); };
// One row: search, then everything rarely used behind More (owner, 11 Dec 2026: few controls, plain words).
const fbar = (withS, l0) => { const ds = {}; (l0 || []).forEach((p) => { if (p.da) ds[p.da] = (ds[p.da] || 0) + 1; }); const n = (f) => (l0 || []).filter(f).length;
  // One search for the whole BD Hub, in the top bar (owner, 14 Dec 2026); a ?q= in a shared link still filters, shown as a chip.
  return `<div class="fbar">${F.q ? `<button type="button" class="cat" aria-pressed="true" data-fset="q" data-v="">“${esc(F.q)}” ×</button>` : ''}
  ${F.np ? `<button type="button" class="cat" aria-pressed="true" data-fset="np" data-v="">No one named yet ×</button>` : ''}
  ${moreMenu(`${sortBar()}
  ${seg() !== 'res' ? '' : `<div class="mrw"><span class="fgl">Type</span>${['all', 'M', 'L'].map((k) => `<button class="cat" data-cat="${k}" aria-pressed="${F.cat === k}">${k === 'all' ? 'All' : CAT[k]}</button>`).join('')}</div>`}
  <div class="mrw"><select id="pda" aria-label="Date added"><option value="all">Added: any date</option><option value="7" ${F.da === '7' ? 'selected' : ''}>Added in the last 7 days (${n((p) => p.da >= dAgo(7))})</option><option value="30" ${F.da === '30' ? 'selected' : ''}>Added in the last 30 days (${n((p) => p.da >= dAgo(30))})</option>${Object.keys(ds).sort().reverse().map((d) => `<option value="${d}" ${F.da === d ? 'selected' : ''}>Added ${daTxt(d)} (${ds[d]})</option>`).join('')}</select>
  <select id="phf" aria-label="Heat fit"><option value="0">Heat fit: any</option>${[9, 8, 7, 6, 5].map((k) => `<option value="${k}" ${F.hf === k ? 'selected' : ''}>Heat fit ${k}+ (${n((p) => (p.hf || 0) >= k)})</option>`).join('')}</select></div>
  <div class="mrw"><label class="tg"><input type="checkbox" id="ppl" ${F.pl ? 'checked' : ''}> Plans public</label><label class="tg"><input type="checkbox" id="ppe" ${F.pe ? 'checked' : ''}> People named</label><label class="tg"><input type="checkbox" id="pnp" ${F.np ? 'checked' : ''}> No one named yet</label></div>`)}</div>`; };
const moreMenu = (inner) => `<details class="more"><summary>More</summary><div class="morep">${inner}</div></details>`;
const scopeSel = (scope, tab) => {
  const ms = SH.markets.filter((m) => P.projects.some((p) => p.m === m.id));
  return `<select id="scope" aria-label="Scope" data-tab="${tab}"><option value="all">All markets</option>${ms.map((m) => `<optgroup label="${esc(m.n)}"><option value="${m.id}" ${scope === m.id ? 'selected' : ''}>All of ${esc(m.n)}</option>${m.terr.length > 1 ? m.terr.map(([k, n]) => `<option value="${m.id}:${k}" ${scope === m.id + ':' + k ? 'selected' : ''}>${esc(n)} territory</option>`).join('') : ''}${SH.cities.filter((c) => c.m === m.id && P.projects.some((p) => p.city === c.id)).map((c) => c.id).sort((x, y) => P.projects.filter((p) => p.city === y).length - P.projects.filter((p) => p.city === x).length).map((c) => `<option value="${c}" ${scope === c ? 'selected' : ''}>${esc(CITY(c).city)}</option>`).join('')}</optgroup>`).join('')}</select>`;
};
// The sticky filter chips (owner, 11 Dec 2026): market, city, phase and priority on every pipeline tab, kept in the URL across tabs.
const PHASES = ['Design', 'Approved', 'Under construction', 'Fit-out', 'Opened'];
const views = () => (window.BDS ? BDS.list('view').map((v) => ({ id: v.id, ...v.data })).filter((v) => v.hash).sort((a, b) => String(a.name).localeCompare(String(b.name))) : []);
function chipBar(scope, tab) {
  const has = new Map(); for (const p of P.projects) has.set(p.city, (has.get(p.city) || 0) + 1);
  const ms = SH.markets.filter((m) => P.projects.some((p) => p.m === m.id));
  const mk = scope === 'all' ? '' : P.cities[scope] ? CITY(scope).m : scope.split(':')[0], base = scope.includes(':') ? scope : mk, tt = scope.includes(':') ? scope.split(':')[1] : (P.cities[scope] ? CITY(scope).t : '');
  const cs = mk ? SH.cities.filter((c) => c.m === mk && has.get(c.id) && (!scope.includes(':') || c.t === tt)).sort((a, b) => has.get(b.id) - has.get(a.id)) : [];
  const grp = (key, label, opts) => `<span class="fg" role="group" aria-label="${label}"><span class="fgl">${label}</span>${opts.map(([v, l]) => `<button type="button" class="cat" data-fset="${key}" data-v="${esc(v)}" aria-pressed="${String(F[key]) === String(v) || (!F[key] && v === '')}">${esc(l)}</button>`).join('')}</span>`;
  const vs = views();
  return `<div class="fchips">
   <label class="fc"><span>Market</span><select id="fmk" data-tab="${tab}" aria-label="Market"><option value="all">All markets</option>${ms.map((m) => `<option value="${m.id}" ${mk === m.id && (base === m.id || P.cities[scope]) && !scope.includes(':') ? 'selected' : ''}>${esc(m.n)}</option>${m.terr.length > 1 ? m.terr.map(([k, n]) => `<option value="${m.id}:${k}" ${scope === m.id + ':' + k ? 'selected' : ''}>${esc(m.n)} · ${esc(n)}</option>`).join('') : ''}`).join('')}</select></label>
   ${mk ? `<label class="fc"><span>City</span><select id="fct" data-tab="${tab}" aria-label="City"><option value="${esc(base)}">All cities</option>${cs.map((c) => `<option value="${c.id}" ${scope === c.id ? 'selected' : ''}>${esc(c.city)} (${has.get(c.id)})</option>`).join('')}</select></label>` : ''}
   <label class="fc"><span>Build stage</span><select id="fph" aria-label="Build stage"><option value="all">Any</option>${PHASES.filter((x) => P.projects.some((p) => p.ph === x)).map((x) => `<option ${F.ph === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
   ${grp('s', 'Priority', [['all', 'All'], ['A', 'Call now (A)'], ['wc', 'Closing soon']])}
   ${H.filters.filter((x) => !x.more).map((x) => grp(x.key, x.label, [['', 'All'], ...x.chips])).join('')}
   ${coreOn() || toQ().replace(/[?&]seg=\w+$/, '') ? `<a class="linkb" href="#/pipe/${scope}/${tab}">Clear filters</a>` : ''}
   <details class="more"><summary>More</summary><div class="morep">
    ${grp('s', 'Priority', [['B', 'B: keep warm'], ['C', 'C: watch']])}
    ${H.filters.filter((x) => x.more).map((x) => grp(x.key, x.label, [['', 'All'], ...x.chips])).join('')}
    <div class="mrw"><span class="fgl">Saved views</span>${vs.length ? vs.map((v) => `<a href="${esc(v.hash)}">${esc(v.name)}</a>`).join('') : '<span class="t">None yet</span>'}</div>
    <button type="button" class="btn" data-saveview>Save this view</button>${H.more.map((fn) => { try { return fn(scope, tab) || ''; } catch (e) { return ''; } }).join('')}</div></details></div>`;
}
function pipe(scope = 'all', tab = 'hot', qs = '') {
  F = fromQ(qs);
  LASTM = scope === 'all' ? '' : (P.cities[scope] ? CITY(scope).m : scope.split(':')[0]);
  if (tab === 'keys' || tab === 'accounts') { if (tab === 'keys') F.ak = 'key'; tab = 'firms'; }
  if (tab === 'windows') { tab = 'hot'; F.v = 'timeline'; }
  if (!TABS.some((t) => t[0] === tab)) tab = 'hot';
  const A = active().filter((p) => inScope(p, scope) && coreOk(p)), R = retro().filter((p) => inScope(p, scope) && coreOk(p));
  CUR = { scope, tab, list: tab === 'retrofit' ? filt(R) : tab === 'projects' ? filt(A) : A.concat(R) };
  const firms = P.firms.filter((f) => f.projects.some((id) => { const q = PJ(id); return q && inScope(q, scope) && coreOk(q); }) || (!coreOn() && keyIn(f, scope))), keys = P.firms.filter((f) => keyIn(f, scope));
  const isCity = !!P.cities[scope];
  const nCon = A.concat(R).reduce((n, p) => n + (p.contacts || []).length, 0), q = toQ();
  const kq = (ch) => toQ({ ...F, ...ch });
  const stats = [[A.length, 'active projects', 'projects', { s: 'all' }], [A.filter((p) => p.s === 'A').length, 'priority A', 'projects', { s: 'A' }], [A.filter((p) => p.wc).length, 'window closing', 'projects', { s: 'wc' }], [R.length, 'retrofit', 'retrofit', null], [keys.length || firms.filter(isKey).length, 'key accounts', 'firms', { ak: 'key' }], [nCon, 'people named', '#/people', null]];
  const body = { hot: () => vHot(A, scope), projects: () => vProjects(A), retrofit: () => vRetro(R), firms: () => vAccounts(A.concat(R), scope, keys), method: () => vMethod(scope) }[tab]();
  return `<div class="crumbs">${homeBtn}${isCity ? `<a class="btn" href="#/o/${scope}?seg=${seg() === 'res' ? 'res' : 'com'}">← ${esc(CITY(scope).city)} report</a>` : ''}</div>
  <div class="head ph"><div><div class="lbl">Spec pipeline · ${esc(scopeName(scope))}</div><h1>${isCity ? esc(CITY(scope).city) + ' Pipeline' : 'Spec Pipeline'}</h1>
   <div class="sub">Real projects where heat can still be specified. Researched ${esc(P.built || 'Dec 2026')} from public sources.</div></div></div>
  <div class="kstrip">${stats.map(([n, l, tb, ch]) => `<a href="${tb[0] === '#' ? tb : `#/pipe/${scope}/${tb}${ch ? kq(ch) : q}`}"${tb === tab && (!ch || Object.entries(ch).every(([k, v]) => F[k] === v)) ? ' aria-current="true"' : ''}><b>${n.toLocaleString()}</b><span>${l}</span></a>`).join('')}</div>
  ${!F.np ? thin(A, gapHref(scope)) : ''}
  ${subSeg(scope, tab)}
  <div class="fstick">${chipBar(scope, tab)}
  <nav class="ptabs" aria-label="Pipeline views">${TABS.map(([k, n]) => `<a href="#/pipe/${scope}/${k}${q}" ${k === tab ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav></div>
  <div id="pbody">${body}</div>`;
}
// One row of pills over the commercial views: Overall, then each sub-segment with its projects in this scope.
function subSeg(scope, tab) {
  if (seg() === 'res') return '';
  const base = ALL.filter((p) => segOf(p) !== 'res' && inScopeM(p, scope)), cur = seg() === 'ski' && !F.cs ? 'ski' : F.cs;
  const subs = CSUB.map(([k, n]) => [k, n, base.filter((p) => csOk(p, k)).length]).filter(([k, , c]) => c >= CSMIN || k === cur);
  if (!subs.length) return '';
  return `<nav class="subseg cssub" aria-label="Commercial sub-segment"><button type="button" data-cs="" ${!cur ? 'aria-current="page"' : ''}>Overall <small>${base.length.toLocaleString()}</small></button>${subs.map(([k, n, c]) => `<button type="button" data-cs="${k}" ${cur === k ? 'aria-current="page"' : ''}>${esc(n)} <small>${c.toLocaleString()}</small></button>`).join('')}</nav>`;
}
// The Hot list has two views (owner, 14 Dec 2026): the ranked list, and the timeline of opening dates and spec windows (?v=timeline).
const vTog = () => `<span class="vtog" role="group" aria-label="View">${[['', 'List'], ['timeline', 'Timeline']].map(([k, n]) => `<button type="button" data-fset="v" data-v="${k}" aria-pressed="${F.v === k}">${n}</button>`).join('')}</span>`;
// The next 12 months as a heat strip (owner, 14 Dec 2026): each month glows by how many spec windows are open in it. A month opens the
// Timeline filtered to the projects whose window covers it.
const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const M0 = Math.floor(NOW * 12);
const monT = (i) => (M0 + i + 0.5) / 12;
const winIn = (p, i) => !!p.yr && p.s !== 'R' && p.yr - 1.5 <= monT(i) && monT(i) <= p.yr - 0.5;
function heatStrip(A) {
  const n = Array.from({ length: 12 }, (_, i) => A.filter((p) => winIn(p, i)).length), mx = Math.max(1, ...n), mn = Math.min(...n.filter((c) => c > 0), mx);
  const step = (c) => !c ? 0 : mx === mn ? 3 : 1 + Math.min(4, Math.floor((c - mn) / (mx - mn) * 5)); // relative: the hottest months stand out
  return `<div class="hstrip" role="group" aria-label="Spec windows open, the next 12 months">${n.map((c, i) => { const m = (M0 + i) % 12, y = Math.floor((M0 + i) / 12);
    return `<button type="button" class="hm${step(c)}" data-hmon="${i}" aria-pressed="${F.mon === String(i)}" title="${c} spec window${c === 1 ? '' : 's'} open in ${MN[m]} ${y}"><span>${MN[m]}${m === 0 || i === 0 ? ` <small>${y}</small>` : ''}</span><b>${c}</b></button>`; }).join('')}</div>`;
}
function vHot(A, scope) {
  if (F.v === 'timeline') return `<div class="fbar">${vTog()}</div>${heatStrip(A)}` + vWindows(F.mon !== '' ? A.filter((p) => winIn(p, +F.mon)) : A);
  const n = P.cities[scope] ? 10 : 25, top = A.slice().sort((a, b) => score(b) - score(a)).slice(0, n), l = F.o === 'score' && !F.dir ? top : sortL(top);
  return `<p class="intro">The ${n} projects most likely to get Bromic specified from a call this month. A flame edge: the window is closing.</p>
  <div class="fbar">${vTog()}${moreMenu(sortBar())}</div>${heatStrip(A)}${l.length ? cards(l, { ranked: F.o === 'score' && !F.dir }) : '<p class="empty">No projects match here yet. Clear a filter above, or pick another market.</p>'}`;
}
const more = (n) => n > PN ? `<p class="note" style="text-align:center"><button class="btn" data-pmore>Show ${Math.min(60, n - PN)} more</button> ${PN} of ${n.toLocaleString()}</p>` : '';
function vProjects(A) {
  const l = sortL(filt(A)), shown = l.slice(0, PN), g = F.o === 'score' && !F.dir ? Object.keys(CAT).map((k) => [k, shown.filter((p) => p.c === k)]).filter(([, x]) => x.length) : shown.length ? [['', shown]] : [];
  return fbar(true, A) + `<p class="cnt">${l.length.toLocaleString()} of ${A.length.toLocaleString()} projects${F.np ? ' with no one named yet: find the design team first' : ''}</p>` + (g.length ? g.map(([k, x]) => !k ? cards(x) : `<section class="pgrp"><h2>${CAT[k]} <small>${l.filter((p) => p.c === k).length}${x.filter((p) => p.rv).length ? ' · ' + x.filter((p) => p.rv).length + ' renovation' : ''}</small></h2>${cards(x)}</section>`).join('') + more(l.length) : '<p class="empty">No projects match. Clear the search or pick All.</p>');
}
function vRetro(R) {
  const l = sortL(filt(R));
  return `<p class="intro">Opened since January 2025. These are retrofit and add-on conversations with the owner or operator: a terrace that empties when the evening turns cool is the opening line.</p>${fbar(false, R)}${l.length ? cards(l.slice(0, PN)) + more(l.length) : '<p class="empty">No retrofit properties here yet.</p>'}`;
}
const fit = (n) => `<span class="fit" title="Fit for outdoor heat: ${n} of 5">${[1, 2, 3, 4, 5].map((i) => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</span>`;
// ---------- Connectors (owner, 10 Dec 2026): who works with whom, built from the firms named on each project and the enriched contacts ----------
// A connector chart: design firms (architects, interiors, landscape) on the left, the owners, operators and builders they deliver for on the right,
// one line per pair that shares a project (thicker = more projects). Then the firms that connect most, and the people named on more than one project.
const cxCut = (t, n) => (t = String(t || '')).length > n ? t.slice(0, n - 1) + '…' : t;
function cxChart(L, R, E, o = {}) { // L, R: [{k, n, sub, href}] in order; E: [{a, b, w, t}] (a in L, b in R)
  const rh = 36, n = Math.max(L.length, R.length, 1), H = n * rh + 24, W = 960, x1 = 330, x2 = 630;
  const pos = (arr) => new Map(arr.map((x, i) => [x.k, 18 + (n - arr.length) * rh / 2 + i * rh + rh / 2]));
  const yL = pos(L), yR = pos(R), mx = Math.max(1, ...E.map((e) => e.w));
  const node = (x, side, y) => `<a href="${esc(x.href || '#')}"><g class="cx-n" data-k="${esc(x.k)}"><circle cx="${side ? x2 : x1}" cy="${y}" r="5.5"/>
    <text x="${side ? x2 + 12 : x1 - 12}" y="${y - 2}" text-anchor="${side ? 'start' : 'end'}" class="cx-t">${esc(cxCut(x.n, 38))}</text>
    <text x="${side ? x2 + 12 : x1 - 12}" y="${y + 12}" text-anchor="${side ? 'start' : 'end'}" class="cx-s">${esc(cxCut(x.sub, 46))}</text><title>${esc(x.n)}${x.sub ? ' · ' + esc(x.sub) : ''}</title></g></a>`;
  return `<div class="cx-wrap"><div class="cx-h"><span>${esc(o.left || 'Design')}</span><span>${esc(o.right || 'Delivery')}</span></div>
  <svg class="cx" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label || 'Connector chart')}">
  ${E.filter((e) => yL.has(e.a) && yR.has(e.b)).map((e) => { const a = yL.get(e.a), b = yR.get(e.b), m = (x1 + x2) / 2;
    return `<path class="cx-e" data-a="${esc(e.a)}" data-b="${esc(e.b)}" d="M${x1},${a} C${m},${a} ${m},${b} ${x2},${b}" stroke-width="${1.2 + 5 * (e.w - 1) / Math.max(1, mx - 1)}"><title>${esc(e.t || '')}</title></path>`; }).join('')}
  ${L.map((x) => node(x, 0, yL.get(x.k))).join('')}${R.map((x) => node(x, 1, yR.get(x.k))).join('')}</svg></div>`;
}
// Orders the right side by the average position of its partners on the left, so lines cross as little as possible.
const cxOrder = (L, R, E) => { const iL = new Map(L.map((x, i) => [x.k, i])), bc = (k) => { const l = E.filter((e) => e.b === k && iL.has(e.a)); return l.length ? l.reduce((s, e) => s + iL.get(e.a) * e.w, 0) / l.reduce((s, e) => s + e.w, 0) : 1e9; };
  return R.map((x) => [x, bc(x.k)]).sort((a, b) => a[1] - b[1]).map((x) => x[0]); };
const DSIDE = new Set(['arch', 'interiors', 'landscape', 'local']), RLN = { arch: 'Architect', local: 'Local architect', interiors: 'Interiors', landscape: 'Landscape', developer: 'Developer', operator: 'Operator', gc: 'Builder' };
const cxJunk = (n) => /applicant|not in the|not shown|not named|not stated|unknown|undisclosed|confidential|tbc\b/i.test(n || '');
let LKQ = 'all';
function vLinks(A, scope, o = {}) {
  const nodes = new Map(), pairs = new Map(), ppl = new Map();
  const peopleOf = (f) => { const s = new Map(); for (const c of f.people || []) if (c.name) s.set(c.name.toLowerCase(), c); return s; };
  for (const p of A) {
    const fs = (p.firms || []).map(([r, k]) => [r, FIRM.get(k)]).filter(([, f]) => f && !cxJunk(f.n));
    for (const [r, f] of fs) { let n = nodes.get(f.k); if (!n) nodes.set(f.k, n = { f, d: 0, o: 0, roles: new Set(), ps: new Set(), partners: new Set(), people: peopleOf(f) }); n.roles.add(r); n.ps.add(p.id); DSIDE.has(r) ? n.d++ : n.o++; }
    for (const c of p.contacts || []) { if (!c.name) continue; const k = c.name.toLowerCase(); let x = ppl.get(k); if (!x) ppl.set(k, x = { c, ps: [] }); if (!x.ps.includes(p)) x.ps.push(p); if ((ST[c.status] ?? 3) < (ST[x.c.status] ?? 3)) x.c = c;
      const fn = fs.find(([, f]) => norm2(f.n) === norm2(c.firm)); if (fn) nodes.get(fn[1].k).people.set(k, c); }
    const Ld = fs.filter(([r]) => DSIDE.has(r)), Ro = fs.filter(([r]) => !DSIDE.has(r));
    for (const [, a] of Ld) for (const [, b] of Ro) { if (a.k === b.k) continue; const k = a.k + '|' + b.k; let e = pairs.get(k); if (!e) pairs.set(k, e = { a: a.k, b: b.k, ps: [] }); if (!e.ps.includes(p)) e.ps.push(p); nodes.get(a.k).partners.add(b.k); nodes.get(b.k).partners.add(a.k); }
  }
  const N = [...nodes.values()], side = (n) => n.d >= n.o ? 'd' : 'o', conf = (n) => [...n.people.values()].filter((c) => c.status === 'confirmed').length;
  const sc = (n) => n.partners.size * 2 + n.ps.size + Math.min(6, n.people.size) * 0.5;
  const cap = P.cities[scope] ? 16 : 22;
  const Lk = N.filter((n) => side(n) === 'd' && n.partners.size).sort((a, b) => sc(b) - sc(a)).slice(0, cap), keep = new Set(Lk.map((n) => n.f.k));
  const Rk = N.filter((n) => side(n) === 'o' && [...n.partners].some((k) => keep.has(k))).sort((a, b) => sc(b) - sc(a)).slice(0, cap);
  const E = [...pairs.values()].map((e) => ({ a: e.a, b: e.b, w: e.ps.length, t: `${nodes.get(e.a).f.n} + ${nodes.get(e.b).f.n}: ${e.ps.map((p) => p.n).join('; ')}` }));
  const nd = (n) => ({ k: n.f.k, n: n.f.n, href: '#/f/' + encodeURIComponent(n.f.k), sub: `${[...n.roles].map((r) => RLN[r] || r).join(', ')} · ${n.ps.size} project${n.ps.size === 1 ? '' : 's'} · ${n.people.size} ${n.people.size === 1 ? 'person' : 'people'}` });
  const Ln = Lk.map(nd), Rn = cxOrder(Ln, Rk.map(nd), E);
  const top = N.filter((n) => n.partners.size + n.ps.size > 2).sort((a, b) => sc(b) - sc(a)).slice(0, 40);
  const best = (n) => [...n.people.values()].sort((a, b) => (ST[a.status] ?? 3) - (ST[b.status] ?? 3) || !!b.phone - !!a.phone)[0];
  const multi = [...ppl.values()].filter((x) => x.ps.length > 1 && !/\((studio|firm|owner|project mailbox|new business|hotel|no individual)/i.test(x.c.name)).sort((a, b) => b.ps.length - a.ps.length || (ST[a.c.status] ?? 3) - (ST[b.c.status] ?? 3));
  const nPpl = ppl.size, nConf = [...ppl.values()].filter((x) => x.c.status === 'confirmed').length;
  const q = LKQ;
  return `<p class="intro">${esc(o.name || scopeName(scope))}: ${N.length} firms on ${A.length} projects, ${pairs.size} design-to-delivery pairings, ${nPpl} named people (${nConf} confirmed). Click a firm for its page; hover a line for the projects behind it.</p>
  <div class="cx-kp"><div><b>${pairs.size}</b><span>pairings</span></div><div><b>${N.filter((n) => n.partners.size > 1).length}</b><span>firms with 2+ partners</span></div><div><b>${multi.length}</b><span>people on 2+ projects</span></div><div><b>${N.filter((n) => n.people.size).length}</b><span>firms with a named person</span></div></div>
  ${Ln.length ? cxChart(Ln, Rn, E, { left: 'Architects, interiors, landscape', right: 'Developers, operators, builders', label: 'Connector chart: design firms and the owners, operators and builders they work with' }) : '<p class="empty">No project here names both a designer and an owner, operator or builder yet.</p>'}
  ${(() => { const pj = [...new Set([...pairs.values()].sort((a, b) => b.ps.length - a.ps.length).slice(0, 12).flatMap((e) => e.ps))].filter((p) => p.s !== 'R').sort((a, b) => score(b) - score(a)).slice(0, 6);
    return pj.length ? `<h2 class="cx-h2">Projects behind the strongest pairings <small>${pj.length}</small></h2>${cards(pj)}` : ''; })()}
  <h2 class="cx-h2">The firms that connect most <small>${top.length}</small></h2>
  <div class="xwrap"><table class="xtab cx-tab"><thead><tr><th>Firm</th><th>Role</th><th>Projects</th><th>Works with</th><th>People</th><th>Call first</th></tr></thead><tbody>
  ${top.map((n) => { const b = best(n), pt = [...n.partners].map((k) => nodes.get(k)).sort((x, y) => sc(y) - sc(x));
    return `<tr><td><a href="#/f/${encodeURIComponent(n.f.k)}"><b>${esc(n.f.n)}</b></a></td><td>${[...n.roles].map((r) => RLN[r] || r).join(', ')}</td><td>${n.ps.size}</td>
    <td>${pt.slice(0, 4).map((x) => `<a href="#/f/${encodeURIComponent(x.f.k)}">${esc(x.f.n)}</a>`).join(', ')}${pt.length > 4 ? ` +${pt.length - 4}` : ''}</td><td>${n.people.size}${conf(n) ? ` <small>(${conf(n)} confirmed)</small>` : ''}</td>
    <td>${b ? `<b>${esc(b.name)}</b> <small>${esc(b.title || '')}</small>${b.phone ? `<br><a href="tel:${esc(String(b.phone).replace(/[^\d+]/g, ''))}">${esc(b.phone)}</a>` : n.f.phone ? `<br><a href="tel:${esc(String(n.f.phone).replace(/[^\d+]/g, ''))}">${esc(n.f.phone)}</a> <small>main</small>` : ''}` : n.f.phone ? `<small>Main line</small> <a href="tel:${esc(String(n.f.phone).replace(/[^\d+]/g, ''))}">${esc(n.f.phone)}</a>` : '<small>No one named yet</small>'}</td></tr>`; }).join('')}</tbody></table></div>
  <h2 class="cx-h2">People named on more than one project <small>${multi.length}</small></h2>
  ${multi.length ? `<div class="xwrap"><table class="xtab cx-tab"><thead><tr><th>Person</th><th>Firm</th><th>Projects</th><th>Contact</th><th>Status</th></tr></thead><tbody>${multi.slice(0, 80).map((x) => `<tr><td><b>${esc(x.c.name)}</b><br><small>${esc(x.c.title || '')}</small></td><td>${esc(x.c.firm || '')}</td><td>${x.ps.map((p) => `<a href="#/p/${p.id}">${esc(p.n)}</a>`).join('<br>')}</td>
    <td>${[x.c.phone && `<a href="tel:${esc(String(x.c.phone).replace(/[^\d+]/g, ''))}">${esc(x.c.phone)}</a>`, x.c.email && `<a href="mailto:${esc(x.c.email)}">${esc(x.c.email)}</a>`, x.c.linkedin && `<a href="${esc(x.c.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>`].filter(Boolean).join('<br>')}</td><td>${esc(x.c.status || '')}</td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">No one is named on two projects here yet.</p>'}
  <p class="note">Built from the firms each researched project names and the contacts found on public pages (project credits, DA documents, firm pages). A line means the two firms are named on the same project; it is not a claim about their contract. Not reviewed.</p>`;
}
// ---------- Accounts: the pipeline pivoted from projects to the firms behind them (owner, 8 Dec 2026) ----------
// One row per firm with live projects in scope: how many, how hot, how big, who to call. Opens to its projects.
const usdOf = (p) => { const o = oppOf(p); return o ? o.total * (FX[o.cur] || 1) : 0; };
function accountsOf(A) {
  const by = new Map();
  for (const p of A) for (const [role, n] of (p.firms || [])) { const f = FIRM.get(n); if (!f) continue;
    let a = by.get(f.k); if (!a) by.set(f.k, a = { f, ps: [], roles: new Set() }); if (!a.ps.includes(p)) a.ps.push(p); a.roles.add(role); }
  const out = [...by.values()].map((a) => { const ps = a.ps.sort((x, y) => score(y) - score(x)), mk = new Set(ps.map((p) => p.m)), cs = new Set(ps.map((p) => p.city));
    const ppl = [...(a.f.people || []), ...ps.flatMap((p) => (p.contacts || []).filter((c) => norm2(c.firm) === norm2(a.f.n)))].filter((c, i, l) => c && c.name && l.findIndex((x) => x.name === c.name) === i);
    const yrs = ps.map((p) => p.yr).filter((y) => y && y >= NOW).sort();
    return { ...a, ps, mk, cs, ppl, nA: ps.filter((p) => p.s === 'A').length, nWc: ps.filter((p) => p.wc).length, usd: ps.reduce((t, p) => t + usdOf(p), 0), next: yrs[0],
      sc: ps.slice(0, 6).reduce((t, p, i) => t + score(p) / (1 + i * .35), 0) + (cs.size > 1 ? 8 : 0) + (mk.size > 1 ? 8 : 0) + Math.min(ppl.length, 3) * 2 }; });
  return out;
}
// The Spec Desk's 100 researched Australian accounts live here too (owner, 8 Dec 2026: no desk on its own). Each joins the
// pipeline firm of the same name; the rest stand as accounts of their own. Their one-pager and deep dive open in the desk.
const DESK = (window.AU_ACC || []).map((a, i) => ({ ...a, id: 1000 + i, f100: a.fit, fit: Math.max(1, Math.min(5, Math.round(a.fit / 20))) })); // the desk scores fit out of 100
const DKIND = { Architecture: 'Architect', 'Interior design': 'Interiors', 'Hospitality design': 'Interiors', 'Landscape architecture': 'Landscape', Developer: 'Developer' };
const AUC = { sydney: ['Sydney'], brisbane: ['Brisbane'], 'gold-coast': ['Gold Coast'], canberra: ['Canberra'], melbourne: ['Melbourne'], adelaide: ['Adelaide'], perth: ['Perth', 'Fremantle'], hobart: ['Hobart'] };
const deskIn = (scope) => { if (seg() !== 'com') return []; if (scope === 'all' || scope === 'au' || /^au:/.test(scope)) return DESK;
  const c = CITY(scope); if (c.m !== 'au') return []; const k = Object.keys(AUC).find((x) => scope.includes(x)); return k ? DESK.filter((a) => AUC[k].some((n) => (a.city || '').includes(n))) : []; };
const deskBtns = (ds) => ds.map((d) => `<span class="dsk"><b>Researched account${ds.length > 1 ? ` · ${esc(d.city)}` : ''}</b> fit ${d.f100}/100 · <a href="#/desk/acc-${d.id}">One-pager</a> · <a href="#/desk/deep-${d.id}">Deep dive</a></span>`).join('');
// Firms, Accounts and Key accounts are one list (owner, 8 and 14 Dec 2026): every firm with work here, the researched key accounts and
// the 100 researched Australian accounts, each as a card. "Key" = researched in depth, or working in two or more cities; its fit and
// why stay on the card.
let AN = 60;
function vAccounts(A, scope, keys) {
  const kinds = ['all', 'key', 'desk', 'Developer', 'Operator', 'Restaurant group', 'Architect', 'Interiors', 'Landscape', 'Contractor'];
  const ds = deskIn(scope), base = accountsOf(A), dn = (d) => norm2(d.name.split(' · ')[0]), have = new Set(base.map((a) => a.f.k));
  for (const f of keys || []) if (!have.has(f.k)) base.push({ f, ps: [], cs: new Set(f.cities), mk: new Set(f.cities.map((c) => CITY(c).m)), ppl: (f.people || []).slice(), nA: 0, nWc: 0, usd: 0, sc: 0 });
  for (const a of base) { const m = ds.filter((d) => dn(d) === norm2(a.f.n)); if (m.length) a.desk = m;
    a.key = !!a.f.key || (a.f.cities || []).length > 1 || !!a.desk; a.fit = a.f.key ? a.f.key.fit : a.desk ? Math.max(...a.desk.map((d) => d.fit)) : 0;
    a.other = a.f.key ? a.f.key.active.length : 0; a.sc += a.fit * 4 + a.other * 1.5; }
  const used = new Set(base.flatMap((a) => (a.desk || []).map((d) => d.id))), groups = new Map();
  for (const d of ds) if (!used.has(d.id)) { const k = dn(d); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(d); }
  for (const g of groups.values()) { const d = g[0], fitv = Math.max(...g.map((x) => x.fit));
    base.push({ f: { k: null, n: d.name.split(' · ')[0], kind: [DKIND[d.type] || d.type] }, ps: [], cs: new Set(), mk: new Set(['au']), ppl: [], nA: 0, nWc: 0, usd: 0, desk: g, dcities: g.map((x) => x.city),
      key: true, fit: fitv, other: g.reduce((n, x) => n + (x.pipe || []).length, 0), sc: fitv * 2 + g.reduce((n, x) => n + (x.pipe || []).length, 0) * 2 }); }
  for (const a of base) a.ppl = a.ppl.slice().sort((x, y) => (ST[x.status] ?? 3) - (ST[y.status] ?? 3));
  const cnt = { all: base.length, key: base.filter((a) => a.key).length, desk: base.filter((a) => a.desk).length };
  let l = base.filter((a) => F.ak === 'all' || (F.ak === 'key' ? a.key : F.ak === 'desk' ? a.desk : a.f.kind.includes(F.ak) || (a.f.key && ((F.ak === 'Architect' && a.f.key.kind === 'architect') || (F.ak === 'Operator' && a.f.key.kind === 'end-user')))));
  l.sort((a, b) => F.as === 'projects' ? b.ps.length + b.other - a.ps.length - a.other || b.sc - a.sc : F.as === 'opp' ? b.usd - a.usd || b.sc - a.sc : F.as === 'fit' ? b.fit - a.fit || b.sc - a.sc : b.sc - a.sc);
  const tot = l.length; l = l.slice(0, AN);
  const fmtUsd = (v) => `US$${v >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : Math.round(v / 1e3) + 'k'}`;
  const yrTxt = (y) => { const m = Math.round((y - NOW) * 12); return m <= 0 ? 'opening now' : m < 24 ? `${m} mo` : `${Math.floor(y)}`; };
  const kindTxt = (a) => a.f.key ? (a.f.key.kind === 'architect' ? 'Architect / designer' : 'Owner / operator') + (a.f.key.seg ? ' · ' + a.f.key.seg : '') : (a.f.kind.join(', ') || 'Firm');
  const where = (a) => { const c = a.dcities || [...a.cs].map((x) => CITY(x).city); return c.slice(0, 4).join(', ') + (c.length > 4 ? ` +${c.length - 4}` : '') + (a.mk.size > 1 ? ` · ${a.mk.size} markets` : ''); };
  const href = (a) => a.f.k ? '#/f/' + encodeURIComponent(a.f.k) : '#/desk/acc-' + a.desk[0].id;
  const locLine = (f) => { const l = f.loc && Object.values(f.loc)[0]; return [l && esc(l), f.web && lnk('https://' + f.web, f.web)].filter(Boolean).join(' · '); };
  const card = (a, i) => { const why = a.f.key && a.f.key.why || (a.desk && (a.desk[0].why || a.desk[0].focus)) || '';
    const stats = !a.f.k ? [[a.other, 'projects in research'], [a.desk.length, a.desk.length === 1 ? 'studio' : 'studios'], [Math.max(...a.desk.map((d) => d.f100)) + '/100', 'fit for outdoor heat']] : [[a.ps.length, 'live here'], [a.nA, 'priority A'], [a.nWc, 'closing', a.nWc ? 'hot' : ''], a.other ? [a.other, a.f.k ? 'other active' : 'in research'] : null, a.usd ? [fmtUsd(a.usd), 'from plans'] : a.next ? [yrTxt(a.next), 'next opens'] : null].filter(Boolean);
    return `<article class="akc${a.key ? ' key' : ''}"><header><span class="ar">${i + 1}</span><div class="ah"><a href="${href(a)}"><b>${esc(a.f.n)}</b></a>
      <div class="am">${esc(kindTxt(a))} · ${esc(where(a))}</div>${a.f.k && locLine(a.f) ? `<div class="am">${locLine(a.f)}</div>` : ''}</div><div class="ab">${a.fit ? fit(a.fit) : ''}${a.desk ? '<i class="dtag">Researched</i>' : a.key ? '<i class="dtag k">Key</i>' : ''}</div></header>
     ${why ? `<p class="aw">${esc(why)}</p>` : ''}
     <div class="as">${stats.map(([n, t, c]) => `<span class="${c || ''}"><b>${n}</b>${t}</span>`).join('')}</div>
     ${a.ppl.length ? `<div class="ap">${a.ppl.slice(0, 2).map((c) => pcard(c, false)).join('')}${a.ppl.length > 2 ? `<a class="more" href="${href(a)}">+${a.ppl.length - 2} more people</a>` : ''}</div>` : a.desk ? `<div class="ap ask"><span>Ask for</span> ${esc((a.desk[0].roles || []).slice(0, 3).join(' · '))}</div>` : ''}
     ${a.ps.length || (a.f.key && a.other) ? `<div class="fps">${a.ps.slice(0, 4).map((p) => `<a href="#/p/${p.id}">${badge(p)} ${esc(p.n)}</a>`).join('')}${a.f.key ? a.f.key.active.slice(0, Math.max(0, 4 - a.ps.length)).map((x) => `<a href="${href(a)}"><span class="sc o">·</span>${esc(x.n)}</a>`).join('') : ''}</div>` : ''}
     <footer>${a.f.k && firmLine(a.f) ? `<div class="cl">${firmLine(a.f)}</div>` : ''}${a.f.k ? srcBox(a.f.src) : ''}<div class="acts">${a.f.k ? `<a class="btn" href="${href(a)}">Firm page →</a>` : ''}${(a.desk || []).map((d) => `<a class="btn" href="#/desk/acc-${d.id}">One-pager${a.f.k ? '' : ' →'}${a.desk.length > 1 ? ' · ' + esc(d.city) : ''}</a><a class="btn" href="#/desk/deep-${d.id}">Deep dive</a>`).join('')}</div></footer></article>`; };
  return `${F.ak === 'desk' && window.DESKV ? DESKV.regSw('au') : ''}<p class="intro">Every firm with work here, ranked by what can still be specified. <b>Key</b> accounts work across cities or have been researched in depth. <a class="netl" href="${esc(netHref(scope, { cs: F.cs }))}">Who works with whom →</a></p>
  <div class="fbar"><span class="cats">${kinds.filter((k) => k !== 'desk' || ds.length).map((k) => `<button class="cat" data-ak="${k}" aria-pressed="${F.ak === k}">${k === 'all' ? 'All firms' : k === 'key' ? 'Key accounts' : k === 'desk' ? 'Researched' : k}${cnt[k] != null ? ` <small>${cnt[k]}</small>` : ''}</button>`).join('')}</span>
   <span class="vtog" role="group" aria-label="View">${[['', 'Table'], ['cards', 'Cards']].map(([k, n]) => `<button type="button" data-fset="fv" data-v="${k}" aria-pressed="${F.fv === k}">${n}</button>`).join('')}</span>
   <label class="asort">Sort <select data-as aria-label="Sort accounts">${[['score', 'Best to call'], ['projects', 'Most projects'], ['opp', 'Largest opportunity'], ['fit', 'Best fit']].map(([k, n]) => `<option value="${k}" ${F.as === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
  ${F.fv === 'cards' ? `<div class="akg">${l.map(card).join('') || '<p class="empty">No accounts here yet.</p>'}</div>` : l.length ? `<div class="tw stk"><table class="ros ftb nosort"><thead><tr><th class="rk">#</th><th>Firm</th><th>Where</th><th class="n">Live here</th><th class="n">Priority A</th><th class="n">Closing</th><th>Fit</th><th></th></tr></thead><tbody>${l.map((a, i) => {
    const qk = window.BRAND ? BRAND.qvSet('firm:' + (a.f.k || a.f.n), `<div class="qvcard">${card(a, i)}</div>`) : '';
    return `<tr${a.key ? ' class="key"' : ''}><td class="rk">${i + 1}</td><td><button type="button" class="qvn" data-qv="${esc(qk)}" aria-label="Quick view: ${esc(a.f.n)}"><b>${esc(a.f.n)}</b></button>${a.desk ? ' <i class="dtag">Researched</i>' : a.key ? ' <i class="dtag k">Key</i>' : ''}<div class="t">${esc(kindTxt(a))}</div></td><td>${esc(where(a))}</td><td class="n">${a.ps.length || (a.other ? `<span class="t">${a.other} in research</span>` : 0)}</td><td class="n">${a.nA || ''}</td><td class="n${a.nWc ? ' hot' : ''}">${a.nWc || ''}</td><td>${a.fit ? fit(a.fit) : ''}</td><td><a class="btn" href="${href(a)}">Open</a></td></tr>`; }).join('')}</tbody></table></div>` : '<p class="empty">No accounts here yet.</p>'}
  ${tot > l.length ? `<p class="note" style="text-align:center"><button class="btn" data-amore>Show ${Math.min(60, tot - l.length)} more</button> ${l.length} of ${tot}</p>` : ''}`;
}
function vWindows(A) {
  const l = A.filter((p) => p.yr && p.yr >= NOW).sort((a, b) => a.yr - b.yr), past = A.filter((p) => p.yr && p.yr < NOW), x0 = 2026.5, x1 = 2030.5, W = 1000, L = 300, rh = 26, H = l.length * rh + 40;
  const X = (y) => L + (Math.min(Math.max(y, x0), x1) - x0) / (x1 - x0) * (W - L - 10);
  const yrs = []; for (let y = 2027; y <= 2030; y++) yrs.push(y);
  const none = A.length - l.length;
  const monChip = F.mon !== '' ? `<p class="fmon"><button type="button" class="cat" aria-pressed="true" data-fset="mon" data-v="">Windows open in ${MN[(M0 + +F.mon) % 12]} ${Math.floor((M0 + +F.mon) / 12)} ×</button></p>` : '';
  return `${monChip}<p class="intro">When each project opens, and the window when heat is decided: assumed here as 18 to 6 months before opening (design development to the FF&amp;E and electrical packages). Projects whose shaded window has already started are the ones to call now.</p>
  <div class="tl"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Opening dates and spec windows">
   ${yrs.map((y) => `<line x1="${X(y)}" x2="${X(y)}" y1="20" y2="${H}" class="gl"/><text x="${X(y) + 4}" y="14" class="ax">${y}</text>`).join('')}
   <line x1="${X(NOW)}" x2="${X(NOW)}" y1="18" y2="${H}" class="nowl"/><text x="${X(NOW) - 4}" y="${H - 4}" class="ax" text-anchor="end">Today</text>
   ${l.map((p, i) => { const y = 30 + i * rh, a = X(p.yr - 1.5), b = X(p.yr - .5), open = NOW >= p.yr - 1.5 && NOW <= p.yr - .3;
     return `<a href="#/p/${p.id}"><text x="${L - 10}" y="${y + 13}" text-anchor="end" class="tn">${esc(p.n.length > 40 ? p.n.slice(0, 38) + '…' : p.n)}</text>
      <rect x="${a}" y="${y + 3}" width="${Math.max(b - a, 2)}" height="14" rx="2" class="${open ? 'win on' : 'win'}"/><circle cx="${X(p.yr)}" cy="${y + 10}" r="5" class="od s${p.s}"/></a>`; }).join('')}
  </svg></div><div class="lgd"><span><i class="sw1"></i>spec window, open now</span><span><i class="sw2"></i>spec window, later</span><span><i class="sw3"></i>opening</span></div>
  ${past.length ? `<section class="pgrp"><h2>Published date already passed <small>${past.length}</small></h2><p class="intro">The date a source gave has passed while the project is still listed as not open: it slipped, or it is opening now. Confirm before calling; if it has opened, it is a retrofit lead.</p><div class="fps">${past.map((p) => `<a href="#/p/${p.id}">${badge(p)} ${esc(p.n)} · ${esc(CITY(p.city).city)} · ${esc(p.open)}</a>`).join('')}</div></section>` : ''}
  ${none ? `<p class="note">${none} project${none === 1 ? ' has' : 's have'} no published opening date and ${none === 1 ? 'is' : 'are'} left off the chart.</p>` : ''}`;
}
function vMethod(scope) {
  const cs = Object.keys(P.cities).filter((c) => scope === 'all' || CITY(c).m === scope || c === scope || `${CITY(c).m}:${CITY(c).t}` === scope);
  return `<div class="notes"><div class="nt"><b>How projects are scored</b><ul><li><b>A</b>: the design window is open now or within 12 months, and the outdoor programme is real.</li><li><b>B</b>: nurture. Late construction, a long-range concept, an unverified status or a modest outdoor programme.</li><li><b>C</b>: watch. Stalled, proposed only, or little outdoor space.</li><li><b>Window closing</b>: opening within about 9 months, or FF&amp;E and site packages likely being bought now.</li><li><b>R</b>: opened since January 2025, moved to the retrofit list.</li></ul></div>
  <div class="nt"><b>How each lead report is built</b><ul><li>Outdoor zones come from the published programme; where a source does not say, the zone is marked assumed.</li><li>Heaters: area ÷ (coverage × cover × climate), the Hub's one calculation model. Covered and partly covered zones take Tungsten Smart-Heat Electric 4000W (130 ft²); open zones Platinum Smart-Heat Electric 4500W (143 ft²). Every zone has its Affinity Smart-Heat Dimmer and the Bromic Smart-Heat app. Outside the US the range, voltage and coverage are to confirm with Product.</li><li>No area is invented: a zone is sized only when the area is published or the rep enters it.</li><li>People: named from published sources (firm team pages, project credits, press releases, public LinkedIn profiles), with the firm's main line and published work email. Every person links to where the name and title were found. No guessed emails, no personal numbers.</li><li>What Bromic offers on a call: the free design service (a dedicated designer, a 2D heating map and a personalised order list, ${lnk('https://www.bromic.com/talk-to-sales/', 'bromic.com')}) and, in the US, the one-hour AIA lunch-and-learn (1 LU).</li></ul></div>
  <div class="nt"><b>Known gaps by city</b><ul>${cs.map((c) => `<li><b>${esc(CITY(c).city)}</b>: ${esc((P.cities[c].gaps || []).join(' ') || 'None recorded.')}</li>`).join('')}</ul></div>
  <div class="nt"><b>Coverage</b><ul><li>${Object.keys(P.cities).length} priority-1 cities researched in Dec 2026; the other priority cities follow.</li><li>Public sources only: brand and developer releases, planning records where online, trade and design press, firm sites. Each project links its sources; check them before a call.</li><li>Written with AI and not reviewed.</li></ul></div></div>`;
}

// ---------- Spec lead report ----------
const ROLES = [['arch', 'Lead architect', 'Director of interior design, project director or project architect for the amenity levels'], ['local', 'Local architect', 'Project architect of record'], ['interiors', 'Interior designer', 'Hospitality design director or the FF&E lead'], ['landscape', 'Landscape architect', 'Principal or project landscape architect for the terraces and decks'], ['developer', 'Developer / owner', 'Development or project manager'], ['operator', 'Operator / brand', 'Technical services or design review for the brand'], ['gc', 'General contractor', 'Project manager; ask who holds the electrical package']];
// ---------- contacts (owner, 7 Dec 2026): published work details, each with its source ----------
const RO = { arch: 0, local: 1, interiors: 2, landscape: 3, developer: 4, operator: 5, gc: 6 }, ST = { confirmed: 0, 'firm lead': 1, likely: 2 };
const RN = { arch: 'Architect', local: 'Local architect', interiors: 'Interiors', landscape: 'Landscape', developer: 'Developer', operator: 'Operator', gc: 'Contractor' };
const people = (p) => (p.contacts || []).slice().sort((a, b) => (ST[a.status] ?? 3) - (ST[b.status] ?? 3) || (RO[a.role] ?? 9) - (RO[b.role] ?? 9));
const lead = (p) => { const l = people(p); return l.find((c) => c.role === 'arch' && c.status === 'confirmed') || l.find((c) => c.status === 'confirmed') || l.find((c) => c.role === 'arch') || l[0]; };
const ini = (n) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join('').toUpperCase();
const tel = (t) => t ? `<a href="tel:${esc(t.replace(/[^+\d]/g, ''))}">${esc(t)}</a>` : '';
const cline = (c) => [tel(c.phone), ...(c.emails && c.emails.length ? c.emails : c.email ? [c.email] : []).map((m) => `<a href="mailto:${esc(m)}">${esc(m)}</a>`), c.linkedin ? `<a href="${esc(c.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>` : '', c.src ? slnk(c.src, 'source') : ''].filter(Boolean).join(' · ');
const pcard = (c, firm) => `<div class="pc"><div class="av">${esc(ini(c.name))}</div><div><b>${esc(c.name)}</b> ${ev(c.status)}<div class="t">${[c.title, firm !== false ? c.firm : ''].filter(Boolean).map(esc).join(' · ')}</div><div class="cl">${cline(c)}</div>${c.note ? `<div class="t">${esc(c.note)}</div>` : ''}${H.person ? H.person(c) : ''}</div></div>`;
const firmLine = (f) => f ? [tel(f.phone), ...(f.emails && f.emails.length ? f.emails : f.email ? [f.email] : []).map((m) => `<a href="mailto:${esc(m)}">${esc(m)}</a>`), f.web ? lnk('https://' + f.web, f.web) : '', f.address ? esc(f.address) : ''].filter(Boolean).join(' · ') : '';
const subj = (p) => `Heating for ${p.n}'s outdoor spaces`;
const body = (p) => { const c = lead(p); return `Hello${c ? ' ' + c.name.split(/\s+/)[0] : ''},

I came across ${p.n}${p.a ? ' (' + p.a + ')' : ''}${p.o ? '. ' + p.o.replace(/\.$/, '') + '.' : '.'}

Bromic Heating's design team can lay out heating for these outdoor areas on your plans at no cost: a 2D heating map showing where each heater goes, and an order list with the controls. It helps settle coverage and electrical loads before the outdoor package is fixed.

Would a short call next week be useful? I can send examples of hospitality terraces we have heated.

Kind regards,
`; };
const email = (p) => { const r = reach(p); return `${r.email ? 'To: ' + r.email + '\n' : ''}Subject: ${subj(p)}\n\n${body(p)}`; };
// The lead report in four blocks (owner, 11 Dec 2026: "too many things in a particular lead… see what can be culled"; 14 Dec 2026: facts
// before the sequence): 1 Who and why now · 2 Project facts (spaces, floor plan / drawings links, one sizing line, team, timeline) ·
// 3 Proposed sequence (bd2.js, sent to HubSpot) · 4 Sources, collapsed.
// Floor plans are linked, never redrawn (owner, 14 Dec 2026: "add a link for that please instead of wasting tokens in replicating it"):
// the drawings a researcher read first, then the planning, permit and open-data records, each with its own label and source.
const PLO = { drawings: 0, planning: 1, permit: 2, api: 3 };
const planLinks = (p) => { const out = [], seen = new Set(), add = (url, label, kind, src) => { if (!url || seen.has(url)) return; seen.add(url); out.push({ url, label, kind, src }); };
  for (const sh of (p.hp && p.hp.sheets) || []) add(sh.src, sh.title, 'drawings', sh.credit);
  for (const x of (p.plans || []).slice().sort((a, b) => (PLO[a.kind] ?? 4) - (PLO[b.kind] ?? 4))) add(x.url, x.label, x.kind);
  if (p.hp && p.hp.plan_src) add(p.hp.plan_src, 'Drawings read for the heater count', 'drawings');
  return out; };
const planBlock = (p) => { const l = planLinks(p);
  if (!l.length) return '<p class="t fpl0">No public plans found.</p>';
  return `<div class="fpl"><div class="lbl">Floor plan / drawings</div><ul>${l.map((x) => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${IC.doc}<span>${esc(x.label)}</span></a><span class="t">${esc(PLK[x.kind] || 'Record')} · ${esc(x.src || host(x.url))}</span></li>`).join('')}</ul></div>`; };
// Sizing: area ÷ (coverage × cover × climate), the Hub's one calculation model; a zone is counted only where its area is published.
const SZCOV = { open: 143, partly: 130, covered: 130 };
const sizeLine = (p) => {
  const o = oppOf(p); if (o && o.heaters) return { n: o.heaters, txt: `About ${o.heaters} heaters with Affinity Smart-Heat controls and the Bromic Smart-Heat app, read from the project's drawings.` };
  const cl = (CLIM[CITY(p.city).clim || 'cool'] || CLIM.cool)[1], z = p.zones.filter((q) => +q.area > 0);
  if (!z.length) return { n: 0, txt: p.zones.length ? `${p.zones.length} outdoor space${p.zones.length > 1 ? 's' : ''}; no areas published yet, so no heater count. Ask the architect for the outdoor plans.` : 'No outdoor spaces published yet. Ask the architect for the outdoor plans.' };
  const n = z.reduce((t, q) => t + Math.ceil(+q.area * 10.7639 / ((SZCOV[q.cover] || 130) * ((COVER[q.cover] || COVER.partly)[1]) * cl)), 0);
  return { n, txt: `About ${n} heaters with Affinity Smart-Heat controls and the Bromic Smart-Heat app, for the ${z.length === p.zones.length ? '' : z.length + ' of ' + p.zones.length + ' '}spaces with a published area (area ÷ coverage × cover × climate).` };
};
// The outdoor spaces as a schematic (owner, 14 Dec 2026): boxes sized by published area (equal where none is published), shaded by cover.
// Never a floor plan: the plans themselves are linked beside it.
const zoneSvg = (p) => { const z = p.zones || []; if (!z.length) return '<p class="t">No outdoor spaces published yet.</p>';
  const W = 320, G = 6, per = z.length > 4 ? 3 : 2, rows = []; for (let i = 0; i < z.length; i += per) rows.push(z.slice(i, i + per));
  const rh = z.length > 4 ? 58 : 74, H = rows.length * (rh + G) - G; let y = 0, out = '';
  for (const r of rows) { const wt = r.map((q) => Math.sqrt(+q.area || 40)), tot = wt.reduce((a, b) => a + b, 0), free = W - G * (r.length - 1); let x = 0;
    r.forEach((q, i) => { const w = free * wt[i] / tot, cv = q.cover in COVER ? q.cover : 'partly';
      out += `<g class="zs ${cv}"><rect x="${x.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="${rh}" rx="6"/><text x="${(x + 10).toFixed(1)}" y="${y + 22}" class="zk">${esc(q.k)}</text><text x="${(x + 10).toFixed(1)}" y="${y + 40}" class="zl">${esc(String(q.label).slice(0, Math.max(6, Math.floor(w / 7.2))))}</text>${q.area ? `<text x="${(x + w - 10).toFixed(1)}" y="${y + rh - 10}" class="za" text-anchor="end">${q.area} m²</text>` : ''}</g>`; x += w + G; });
    y += rh + G; }
  return `<figure class="zsch"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Schematic of the outdoor spaces, not a floor plan">${out}</svg><figcaption>Schematic, not a floor plan. <span class="zlg"><i class="covered"></i>covered <i class="partly"></i>partly <i class="open"></i>open</span></figcaption></figure>`; };
// The spaces as pictograms (phase 4): one icon per zone with its label and area, beside the schematic.
const spaceRow = (p) => { const z = p.zones || []; if (!z.length) return '';
  return `<ul class="sprow">${z.map((q) => `<li>${window.BI ? BI.space(q, 22) : ''}<span><b>${esc(q.label)}</b><small>${+q.area > 0 ? ((SH.markets.find((m) => m.id === p.m) || {}).units === 'imperial' ? Math.round(+q.area * 10.7639).toLocaleString() + ' ft²' : Math.round(+q.area).toLocaleString() + ' m²') : 'area not published'} · ${esc((COVER[q.cover] || COVER.partly)[0].toLowerCase())}</small></span></li>`).join('')}</ul>`; };
function spr(id) {
  const p = PJ(id); if (!p) return '<p class="empty">Project not found.</p>' + homeBtn;
  LASTM = p.m;
  const c = CITY(p.city), mk = M(p.m), [vt, vc] = VERDICT(p), zname = (P.cities[p.city]?.zones || {})[p.z] || '';
  const r = reach(p), [wt, wcl] = wstat(p), sz = sizeLine(p), t = p.team || {};
  const ext = (k) => H.spr.map((f) => { try { return (f(p) || {})[k] || ''; } catch (e) { return ''; } }).join('');
  const lp = r.c;
  // 1 · Who and why now
  const who1 = `<section class="blk b1"><div class="blkh"><span class="bn">1</span><h2>Who and why now</h2></div>
   <div class="g2 b1g"><div class="b1p">${lp ? `<div class="wp"><div class="av ${window.BRAND ? BRAND.conf(lp.status) : ''}">${esc(ini(lp.name))}</div><div><b>${esc(lp.name)}</b> ${ev(lp.status)}<div class="t">${[lp.title, lp.firm].filter(Boolean).map(esc).join(' · ')}</div>${H.person ? H.person(lp, p) : ''}</div></div>`
      : r.firm ? `<div class="wp"><div class="av fa">${esc(ini(r.firm.n))}</div><div><b>${esc(r.firm.n)}</b><div class="t">No person named yet: ask for the ${esc(((ROLES.find((x) => x[0] === ((p.firms.find((f) => FIRM.get(f[1]) === r.firm) || ['arch'])[0])) || ROLES[0])[2]).split(/,| or /)[0].toLowerCase())}</div></div></div>`
      : `<p class="t">No firm named yet: ${esc(p.first || 'ask the developer who designs the outdoor areas')}</p>`}${acts(p, r, true)}${ext('who')}</div>
    <div class="b1w"><p class="why big">${esc(p.why || p.first || vt)}</p></div></div></section>`;
  const winCard = `<section class="rc rwin"><div class="b1d"><div><span class="lbl">Opening</span><b>${esc(when(p))}</b><small>${esc(p.open || 'not published')}</small></div><div><span class="lbl">Spec window</span><b class="${wcl === 'now' ? 'hot' : ''}">${esc(wt)}</b><small>Heat is decided 18 to 6 months before opening</small></div></div>${(() => { const h = heat(p); return p.s !== 'R' && window.BRAND ? `<div class="rgauge">${BRAND.gauge(h.pct, h.lvl, h.wt)}<span>${esc(h.wt)}</span></div>` : ''; })()}${meter(p)}</section>`;
  // 3 · Proposed sequence
  const seq = ext('seq') || `<section class="blk b3"><div class="blkh"><span class="bn">3</span><h2>Proposed sequence</h2></div><pre class="mailx">${esc(email(p))}</pre></section>`;
  // 2 · Project facts
  const teamRows = ROLES.map(([k, rl]) => { const v = t[k]; if (!v || /^unknown/i.test(v)) return ''; const f = p.firms.filter((x) => x[0] === k).map((x) => FIRM.get(x[1])).filter(Boolean)[0], ps = (p.contacts || []).filter((x) => x.role === k);
    return `<tr><td>${rl}</td><td>${f ? `<a href="#/f/${encodeURIComponent(f.k)}">${esc(v)}</a>` : esc(v)}</td><td><div class="tps">${ps.length ? ps.map((x) => `<div class="tp"><b>${esc(x.name)}</b> ${ev(x.status)}<span class="t"> ${esc(x.title || '')}</span>${H.person ? H.person(x, p) : ''}<div class="cl">${cline(x)}</div></div>`).join('') : f && firmLine(f) ? `<span class="cl">${firmLine(f)}</span>` : '<span class="t">No one named yet</span>'}</div></td></tr>`; }).join('');
  const facts = `<section class="blk b2"><div class="blkh"><span class="bn">2</span><h2>Project facts</h2><span class="l">${esc(CAT[p.c] || '')} · ${esc(p.ph || '')}${p.rv ? ' · renovation' : ''}</span></div>
   ${p.d ? `<p>${esc(p.d)}</p>` : ''}
   ${p.zones.length || p.o ? `<h3>Outdoor spaces${p.zones.length ? ` <span class="l">${p.zones.length}</span>` : ''}</h3>` : ''}${p.o ? `<p>${esc(p.o)}</p>` : ''}${p.zones.length ? `<ul class="zl3">${p.zones.map((z) => `<li><b>${esc(z.k)}</b> ${esc(z.label)} <span class="t">· ${esc((COVER[z.cover] || COVER.partly)[0].toLowerCase())}${z.area ? ' · ' + z.area + ' m²' : ''}${z.basis === 'assumed' ? ' · assumed' : ''}</span></li>`).join('')}</ul>` : ''}
   ${teamRows ? `<h3>Team <span class="l">${(p.contacts || []).length} people named</span></h3><div class="tw"><table class="ros nosort"><thead><tr><th>Role</th><th>Firm</th><th>People</th></tr></thead><tbody>${teamRows}</tbody></table></div>` : ''}
   ${t.other && !/^unknown/i.test(t.other) ? `<p class="sub sm">Also credited: ${esc(t.other)}</p>` : ''}
   ${ext('facts')}</section>
  <section class="rc rtl">${p.timeline.length || p.yr ? `<h3>Timeline</h3><ul class="tlv">${p.timeline.map((x) => `<li><b>${esc(x.d)}</b> ${esc(x.e)} ${x.src ? slnk(x.src, '', p) : ''}</li>`).join('')}${p.yr ? `<li class="win"><b>${Math.floor(p.yr - 1.5)}–${Math.floor(p.yr - .5)}</b> Spec window (assumed: 18 to 6 months before opening).</li>` : ''}</ul>` : ''}</section>`;
  // 4 · Sources (collapsed)
  const nOld = p.src.filter((u) => srcOld(u, p)).length;
  const sources = `<details class="blk b4"><summary><span class="bn">4</span><h2>Sources (${p.src.length})</h2>${nOld ? `<span class="l">${nOld} older than 12 months</span>` : ''}</summary>
   ${p.verify ? `<p><b>To verify:</b> ${esc(p.verify)}</p>` : ''}
   <div class="src" style="columns:2;column-gap:28px">${p.src.map((u) => `<div style="margin-bottom:4px">${slnk(u, u.replace(/^https?:\/\/(www\.)?/, '').slice(0, 90), p)}</div>`).join('')}</div>
   <p class="note">Researched ${esc(P.built || 'Dec 2026')} from public sources; check them before a call. Written with AI. Not reviewed.</p></details>`;
  return `<div class="crumbs noprint">${homeBtn}<a class="btn" href="#/pipe/${p.city}/hot">← ${esc(c.city)}</a><span class="sp"></span><button class="btn" onclick="print()">${IC.print} Print or PDF</button></div>
  <article class="spr spr4">
  <div class="sprh"><div><div class="lbl">Lead report · ${esc(c.city)}${zname ? ' · ' + esc(zname) : ''} · ${esc(mk.n)}</div><h1>${esc(p.n)}${newDot(p)}</h1><div class="sub">${esc(p.a)}</div>
   <div class="ptags" style="margin-top:10px">${window.BRAND ? BRAND.place(p.m, c.city) : ''}<span class="vchip ${vc}">${vt}</span>${p.s === 'R' || !window.BRAND || !p.ph ? phChip(p) : ''}${H.tag ? H.tag(p, lp) : ''}</div>${p.s !== 'R' && window.BRAND && p.ph ? BRAND.stepper(p.ph) : ''}</div>
   ${(() => { const m = mo(p); return `<div class="hnum${wcl === 'now' ? ' hot' : ''}">${p.s === 'R' ? '<b>Open</b><span>opened: a retrofit conversation</span>' : m == null ? `<b>TBC</b><span>opening not published · ${esc(wt)}</span>` : m < 0 ? `<b>${esc(String(p.open || 'Past'))}</b><span>published opening has passed</span>` : `<b>${m}</b><span>months to opening · ${esc(wt)}</span>`}</div>`; })()}</div>
  <div class="magg"><div class="magl">${who1}${facts.replace(/<section class="rc rtl">[\s\S]*$/, '')}${seq}</div>
   <aside class="magr" aria-label="At a glance"><div class="rail">
    ${window.BRAND ? BRAND.catTile(catOf(p), c.city + ' · ' + mk.n, 'mood') : ''}
    ${winCard}
    <section class="rc rsz"><h3>Sizing</h3><p>${esc(sz.txt)}</p><div class="racts noprint"><a class="btn" href="#/p/${p.id}/proposal">${IC.doc} Sizing &amp; proposal</a>${p.s !== 'R' ? `<button type="button" class="btn" data-fabsend>${window.BI ? BI.svg('send', 16) : ''} Send to HubSpot</button>` : ''}</div></section>
    <section class="rc rzs"><h3>Outdoor spaces</h3>${spaceRow(p)}${zoneSvg(p)}${planBlock(p)}</section>
    ${window.HLAY ? HLAY.block(p) : '<section class="rc rlay" data-hlay="' + esc(p.id) + '"></section>'}
    ${(facts.match(/<section class="rc rtl">[\s\S]*$/) || [''])[0]}
   </div></aside></div>
  <footer class="magf">${sources}</footer>
  </article>`;
}

// ---------- events ----------
const toast = (m) => { let el = document.getElementById('toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; document.body.appendChild(el); } el.textContent = m; el.className = 'on'; clearTimeout(toast.t); toast.t = setTimeout(() => (el.className = ''), 2600); };
function bind(rerender) {
  const v = document.getElementById('view');
  RR = () => { const y = scrollY; rerender(); scrollTo(0, y); };
  const cxHi = (e, on) => { const g = e.target.closest && e.target.closest('.cx-n'); if (!g) return; const svg = g.closest('svg'), k = g.dataset.k; svg.classList.toggle('hi', on);
    svg.querySelectorAll('.cx-e').forEach((p) => p.classList.toggle('on', on && (p.dataset.a === k || p.dataset.b === k)));
    const ks = new Set([k]); if (on) svg.querySelectorAll('.cx-e.on').forEach((p) => { ks.add(p.dataset.a); ks.add(p.dataset.b); }); svg.querySelectorAll('.cx-n').forEach((n) => n.classList.toggle('on', on && ks.has(n.dataset.k))); };
  v.addEventListener('mouseover', (e) => cxHi(e, true)); v.addEventListener('mouseout', (e) => cxHi(e, false));
  addEventListener('beforeprint', () => document.querySelectorAll('details.blk, details.srcd').forEach((d) => { d.open = true; }));
  const keepFocus = (id, fn) => { const el = document.getElementById(id), pos = el ? el.selectionStart : 0; fn(); const n = document.getElementById(id); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (_) { /* not a text field */ } } };
  v.addEventListener('input', (e) => {
    if (e.target.id === 'gq') { const r = document.getElementById('gres'); if (r) r.innerHTML = search(e.target.value); return; }
    if (e.target.id === 'pq') keepFocus('pq', () => setF({ q: e.target.value }));
  });
  v.addEventListener('change', (e) => {
    if (e.target.id === 'fmk' || e.target.id === 'fct') { location.hash = `#/pipe/${e.target.value}/${e.target.dataset.tab}${toQ()}`; return; }
    if (e.target.id === 'fph') { setF({ ph: e.target.value }); return; }
    if (e.target.id === 'fview') { if (e.target.value) location.hash = e.target.value; return; }
    const id = e.target.id, val = e.target.value;
    if (id === 'po') setF({ o: val, dir: '' }); if (id === 'pda') setF({ da: val }); if (id === 'phf') setF({ hf: +val });
    if (id === 'ppl') setF({ pl: e.target.checked }); if (id === 'ppe') setF({ pe: e.target.checked, np: e.target.checked ? false : F.np }); if (id === 'pnp') setF({ np: e.target.checked, pe: e.target.checked ? false : F.pe });
  });
  v.addEventListener('click', async (e) => {
    const hm = e.target.closest('[data-hm]'); if (hm) { setGeo({ m: hm.dataset.hm, t: '', c: '' }); return; }
    const hmo = e.target.closest('[data-hmon]'); if (hmo) { setF({ v: 'timeline', mon: F.v === 'timeline' && F.mon === hmo.dataset.hmon ? '' : hmo.dataset.hmon }); return; }
    const fs = e.target.closest('[data-fset]'); if (fs) { const k = fs.dataset.fset; setF({ [k]: typeof FD[k] === 'boolean' ? fs.dataset.v === '1' : fs.dataset.v }); return; }
    const so = e.target.closest('[data-sort]'); if (so) { const k = so.dataset.sort; setF(F.o === k ? { dir: F.dir === 'rev' ? '' : 'rev' } : { o: k, dir: '' }); return; }
    if (e.target.closest('[data-saveview]')) { saveView(); return; }
    const dv = e.target.closest('[data-delview]'); if (dv) { const x = views().find((w) => w.id === dv.dataset.delview); if (x && confirm(`Remove the saved view "${x.name}"?`)) { BDS.del('view', x.id); rerender(); } return; }
    if (e.target.closest('[data-pmore]')) { PN += 60; RR(); return; }
    const ss = e.target.closest('[data-sseg]'); if (ss) { SSEG = ss.dataset.sseg; document.querySelectorAll('[data-sseg]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.sseg === SSEG)); document.querySelectorAll('[data-sq]').forEach((g) => { const r = document.getElementById(g.dataset.sq); if (r) r.innerHTML = search(g.value); }); const g = ss.closest('.sbox') && ss.closest('.sbox').querySelector('[data-sq]'); if (g) g.focus(); return; }
    const sb = e.target.closest('[data-subseg]'); if (sb) { setSeg(sb.dataset.subseg); rerender(); return; }
    const csb = e.target.closest('[data-cs]'); if (csb) { if (seg() === 'ski') setSeg('com'); setF({ cs: csb.dataset.cs }); return; }
    const c = e.target.closest('[data-cat]'); if (c) { setF({ cat: c.dataset.cat }); return; }
    const jp = e.target.closest('[data-jump]'); if (jp) { e.preventDefault(); const el = document.getElementById(jp.dataset.jump); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    const ak = e.target.closest('[data-ak]'); if (ak) { AN = 60; setF({ ak: ak.dataset.ak }); return; }
    if (e.target.closest('[data-amore]')) { AN += 60; RR(); return; }
    const m = e.target.closest('[data-copyemail]'); if (m) { const t = email(PJ(m.dataset.copyemail)); try { await navigator.clipboard.writeText(t); toast('Email copied with the greeting and the address where published.'); } catch (_) { toast('Copy blocked by the browser.'); } }
  });
  bindSearch(); bindSync(rerender); bindPanel();
}
// Saved views (owner, 11 Dec 2026): a name for the current URL, kept in the shared store (kind 'view'), so a view syncs to the team.
function saveView() {
  if (!window.BDS) return; const n = prompt('Name this view', scopeName(hpath().split('/')[2] || 'all') + (coreOn() ? ' · filtered' : ''));
  if (!n || !n.trim()) return; const id = slug(n) + '-' + Date.now().toString(36);
  BDS.put('view', id, { name: n.trim(), hash: location.hash, created: new Date().toISOString() }); toast(`Saved "${n.trim()}". It is on Home and in Saved views; Sync shares it.`); RR();
}
// ---------- Search anywhere (owner, 11 Dec 2026): "/" opens it on any page; results grouped by type; arrows move, Enter opens ----------
function searchOverlay() {
  let o = document.getElementById('sov'); if (o) return o;
  o = document.createElement('div'); o.id = 'sov'; o.className = 'sov'; o.hidden = true; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Search the BD Hub');
  o.innerHTML = `<div class="sovb">${searchBox(false, 'o')}<p class="sovh"><kbd>↑</kbd> <kbd>↓</kbd> to move · <kbd>Enter</kbd> to open · <kbd>Esc</kbd> to close</p></div>`;
  document.body.appendChild(o); return o;
}
const openSearch = () => { if (/^#\/s(\?|$)/.test(location.hash)) { const g = document.getElementById('gq'); if (g) g.focus(); return; } const o = searchOverlay(); o.hidden = false; document.body.classList.add('sovon'); const g = document.getElementById('oq'); g.focus(); g.select(); };
const closeSearch = () => { const o = document.getElementById('sov'); if (o && !o.hidden) { o.hidden = true; document.body.classList.remove('sovon'); } };
function bindSearch() {
  const items = (box) => [...box.querySelectorAll('a.sr, [data-go]')];
  document.addEventListener('keydown', (e) => {
    const t = e.target, typing = t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
    if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); openSearch(); return; }
    if (e.key === 'Escape') { closeSearch(); closePanel(); return; }
    const box = t && t.closest && t.closest('.sbox'); if (!box) return;
    const res = box.querySelector('.gres'); if (!res) return; const l = items(res); if (!l.length) return;
    const i = l.indexOf(t.closest('a.sr, [data-go]'));
    if (e.key === 'ArrowDown') { e.preventDefault(); l[Math.min(l.length - 1, i + 1)].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (i <= 0) box.querySelector('[data-sq]').focus(); else l[i - 1].focus(); }
    else if (e.key === 'Enter') { const go = t.closest('[data-go]'); if (go && go === t) { e.preventDefault(); location.hash = go.dataset.go; closeSearch(); } else if (t.matches('[data-sq]')) { e.preventDefault(); const f = l[0]; if (f) { location.hash = f.getAttribute('href') || f.dataset.go; closeSearch(); } } }
  });
  document.addEventListener('input', (e) => { const g = e.target.closest && e.target.closest('[data-sq]'); if (!g || g.id === 'gq') return; const r = document.getElementById(g.dataset.sq); if (r) r.innerHTML = search(g.value); });
  document.addEventListener('click', (e) => {
    const o = document.getElementById('sov'); if (o && !o.hidden) { if (e.target === o) { closeSearch(); return; } if (e.target.closest('#sov a[href^="#"]')) closeSearch(); const go = e.target.closest('#sov [data-go]'); if (go && !e.target.closest('a')) { location.hash = go.dataset.go; closeSearch(); } }
    const so = e.target.closest('[data-opensearch]'); if (so) { e.preventDefault(); openSearch(); }
    if (!o || o.hidden) { const go = e.target.closest('#view [data-go]'); if (go && !e.target.closest('a,button')) location.hash = go.dataset.go; }
  });
  document.addEventListener('click', (e) => { const ss = e.target.closest('#sov [data-sseg]'); if (!ss) return; SSEG = ss.dataset.sseg; document.querySelectorAll('[data-sseg]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.sseg === SSEG)); const g = document.getElementById('oq'); if (g) { document.getElementById('ores').innerHTML = search(g.value); g.focus(); } });
}
// ---------- Sync: the shared store's panel (store.js) ----------
function syncState() { if (!window.BDS) return ''; const n = BDS.pending(); return n ? `${n} to sync` : 'Synced'; }
function bindSync(rerender) {
  if (!window.BDS) return;
  const badge = () => { const b = document.querySelector('[data-sync] .x'), n = BDS.pending(); if (b) b.textContent = n ? `Sync · ${n}` : 'Sync'; document.querySelectorAll('[data-sync]').forEach((x) => { x.classList.toggle('due', !!n); x.title = n ? `Sync: ${n} change${n === 1 ? '' : 's'} to share with the team` : 'Sync with the team'; x.setAttribute('aria-label', x.title); }); };
  BDS.on(badge); badge();
  BDS.loadPublished().then((n) => { if (n) { badge(); rerender(); } });
  document.addEventListener('click', async (e) => {
    const s = e.target.closest('[data-sync]'); if (s) { e.preventDefault(); syncPanel(); return; }
    const a = e.target.closest('[data-sp]'); if (!a) return; const k = a.dataset.sp;
    if (k === 'close') { closeSync(); return; }
    if (k === 'now') { a.disabled = true; a.textContent = 'Syncing…'; try { const r = await BDS.sync(); if (r.ok) { toast(`Synced: ${r.pushed} sent, ${r.merged} received from the team.`); closeSync(); rerender(); } else { toast(r.reason === 'token' ? 'Add a GitHub token first.' : String(r.reason)); syncPanel(); } } catch (err) { toast('Sync failed: ' + (err.message || err) + '. Export JSON instead.'); syncPanel(); } return; }
    if (k === 'token') { const t = document.getElementById('sp-tok'), w = document.getElementById('sp-who'), r = document.getElementById('sp-rem'); if (w && w.value.trim()) BDS.setMe(w.value); if (t && t.value.trim()) { BDS.setToken(t.value, r && r.checked); toast('Token kept in this browser.'); } syncPanel(); return; }
    if (k === 'export') { BDS.exportJSON(); return; }
    if (k === 'issue') { BDS.openIssue(); toast('Copied. Paste the JSON into the issue that opened.'); return; }
    if (k === 'import') { const f = document.getElementById('sp-file'); if (f) f.click(); }
  });
  document.addEventListener('change', (e) => { if (e.target.id !== 'sp-file' || !e.target.files[0]) return; e.target.files[0].text().then((t) => { try { const n = BDS.importJSON(t); toast(`${n} record${n === 1 ? '' : 's'} merged.`); rerender(); syncPanel(); } catch (err) { toast('Not a BD Hub state file.'); } }); });
}
const closeSync = () => { const o = document.getElementById('syncp'); if (o) o.remove(); };
function syncPanel() {
  closeSync(); const n = BDS.pending(), ls = BDS.lastSync(), tok = BDS.hasToken();
  const o = document.createElement('div'); o.id = 'syncp'; o.className = 'syncp'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Sync with the team');
  o.innerHTML = `<div class="spb"><button class="spx" data-sp="close" aria-label="Close">×</button><div class="lbl">Shared with the team</div><h2>Sync</h2>
   <p class="sub">Stages, notes and saved views are kept in this browser the moment you make them. Sync merges them with the team's file (${esc(BDS.repo.path)}), newest change first.</p>
   <div class="kstrip"><div><b>${n}</b><span>change${n === 1 ? '' : 's'} not yet synced</span></div><div><b>${ls ? esc(daTxt(ls.slice(0, 10))) : 'Never'}</b><span>last sync from here</span></div></div>
   ${tok ? `<button class="btn pri" data-sp="now">Sync now</button>` : `<div class="spt"><label>Your name <input id="sp-who" value="${esc(BDS.me())}" placeholder="Shown on your changes"></label><label>GitHub token <input id="sp-tok" type="password" autocomplete="off" placeholder="Fine-grained, Contents: read and write"></label><label class="tg"><input id="sp-rem" type="checkbox" checked> Remember on this device</label><button class="btn pri" data-sp="token">Keep token</button><p class="sub sm">The same token the Content Hub's editor uses. Without one, export the file or send it as an issue.</p></div>`}
   <div class="acts" style="margin-top:12px"><button class="btn" data-sp="export">Export JSON</button><button class="btn" data-sp="issue">Open an issue</button><button class="btn" data-sp="import">Import JSON</button><input id="sp-file" type="file" accept="application/json,.json" hidden></div></div>`;
  o.addEventListener('click', (e) => { if (e.target === o) closeSync(); });
  document.body.appendChild(o); const f = o.querySelector('button.pri, input'); if (f) f.focus();
}
// ---------- Map: a city's top three calls in a side panel, and pins shaded by spec-window urgency ----------
const URGK = 'bromic-bd-urg';
const urgOn = () => { try { return localStorage.getItem(URGK) === '1'; } catch (e) { return false; } };
// 3: a window open or closing now · 2: a window opens within six months · 1: projects, later windows · 0: no projects
const urg = (cityId) => { const l = ALL.filter((p) => p.city === cityId && p.s !== 'R' && segIn(p, seg())); if (!l.length) return 0;
  if (l.some((p) => wstat(p)[1] === 'now')) return 3; if (l.some((p) => p.yr && p.yr - 1.5 > NOW && p.yr - 1.5 <= NOW + .5)) return 2; return 1; };
const URGL = ['No projects yet', 'Later windows', 'A window opens within 6 months', 'A window open or closing now'];
const urgToggle = () => `<button type="button" class="lg urgb" data-urg aria-pressed="${urgOn()}"><i class="k u3"></i>Shade by spec window</button>`;
const urgKey = () => urgOn() ? `<div class="wkey ukey">${[3, 2, 1, 0].map((u) => `<span><i class="k pinu u${u}"></i>${URGL[u]}</span>`).join('')}</div>` : '';
const closePanel = () => { const o = document.getElementById('cpan'); if (o) o.remove(); document.querySelectorAll('.pin.sel,.wpn.sel').forEach((x) => x.classList.remove('sel')); };
function cityPanel(id) {
  closePanel(); const c = CITY(id); if (!c.id) return;
  const l = ALL.filter((p) => p.city === id && segIn(p, seg())), A = l.filter((p) => p.s !== 'R').sort((a, b) => score(b) - score(a)), top = A.slice(0, 3), u = urg(id);
  const o = document.createElement('aside'); o.id = 'cpan'; o.className = 'cpan'; o.setAttribute('aria-label', c.city + ': top calls');
  o.innerHTML = `<button class="spx" data-cpx aria-label="Close">×</button><div class="lbl">${esc((M(c.m) || {}).n || '')} · Priority ${c.priority}</div><h2>${esc(c.city)}</h2>
   <p class="sub sm"><i class="k pinu u${u}"></i> ${URGL[u]} · ${A.length} active · ${A.filter((p) => p.s === 'A').length} priority A · ${A.filter((p) => (p.contacts || []).length).length} with a contact</p>
   <h3 class="cph">Top calls</h3>${top.length ? cards(top, { ranked: true }) : '<p class="empty">No projects researched here yet.</p>'}
   <div class="acts" style="margin-top:12px">${P.cities[id] ? `<a class="btn pri" href="#/pipe/${id}/hot">City pipeline</a>` : ''}<a class="btn" href="#/o/${id}?seg=${seg() === 'res' ? 'res' : 'com'}">City report</a></div>`;
  document.body.appendChild(o); o.querySelector('.spx').focus();
  document.querySelectorAll(`.pin[data-c="${id}"],.wpn[data-c="${id}"]`).forEach((x) => x.classList.add('sel'));
}
function bindPanel() {
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-cpx]')) { closePanel(); return; }
    const ub = e.target.closest('[data-urg]'); if (ub) { try { localStorage.setItem(URGK, urgOn() ? '0' : '1'); } catch (_) { /* not kept */ } RR(); return; }
    const pin = e.target.closest('.map .pin, .wmap .wpn'); if (pin) { e.preventDefault(); e.stopPropagation(); cityPanel(pin.dataset.c); return; }
    const cp = document.getElementById('cpan'); if (cp && !cp.contains(e.target) && !e.target.closest('.map,.wmap')) closePanel();
    if (cp && e.target.closest('#cpan a[href^="#/"]')) closePanel();
  }, true);
}
// Tables (owner, 11 Dec 2026): every table sorts by a click on its column; under 600px each row becomes a card with its labels.
function enhance(root) {
  (root || document).querySelectorAll('table').forEach((t) => {
    if (t.dataset.enh) return; t.dataset.enh = '1'; const hs = [...(t.tHead ? t.tHead.rows[0].cells : [])]; if (!hs.length) return;
    if (!t.classList.contains('nocard')) { t.classList.add('cardt'); [...t.tBodies].forEach((b) => [...b.rows].forEach((r) => [...r.cells].forEach((c, i) => { if (!c.hasAttribute('data-l')) c.setAttribute('data-l', (hs[i] && hs[i].textContent.trim()) || ''); }))); }
    if (t.classList.contains('nosort') || !t.tBodies[0] || t.tBodies[0].rows.length < 2) return;
    hs.forEach((h, i) => { if (!h.textContent.trim()) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'thb'; b.innerHTML = h.innerHTML; h.textContent = ''; h.appendChild(b);
      b.addEventListener('click', () => { const cur = h.getAttribute('aria-sort'), rows = [...t.tBodies[0].rows], key = (r) => { const c = r.cells[i]; if (!c) return ''; const v = c.dataset.v != null ? c.dataset.v : c.textContent.trim(); if (/^\d{4}-\d\d/.test(v)) return v; const n = parseFloat(String(v).replace(/^[^\d-]*(?=\d)/, '').replace(/,/g, '')); return /^\s*[^\w]{0,4}-?\d/.test(v) && isFinite(n) ? n : String(v).toLowerCase(); };
        const num = rows.some((r) => typeof key(r) === 'number'), dir = cur ? (cur === 'ascending' ? -1 : 1) : (num ? -1 : 1);
        rows.sort((a, b) => { const x = key(a), y = key(b); if (x === y) return 0; if (x === '' || y === '') return x === '' ? 1 : -1; return (x < y ? -1 : 1) * dir; }).forEach((r) => t.tBodies[0].appendChild(r));
        hs.forEach((o) => o.removeAttribute('aria-sort')); h.setAttribute('aria-sort', dir === 1 ? 'ascending' : 'descending'); }); });
  });
}

// ---------- Search: projects, people, firms, cities ----------
function search(q) {
  q = String(q || '').trim().toLowerCase(); if (q.length < 2) return '';
  const has = (...x) => x.join(' ').toLowerCase().includes(q);
  const gs = geoScope(), SP = ALL.filter((p) => (SSEG === 'all' || segIn(p, SSEG)) && inScopeM(p, gs));
  const prAll = SP.filter((p) => has(p.n, CITY(p.city).city, p.a, CAT[p.c], SEGW[p.c], segOf(p) === 'ski' ? 'ski resort' : '', ...Object.values(p.team || {}))).sort((a, b) => score(b) - score(a)), pr = prAll.slice(0, 8);
  const seen = new Set(), ppl = [];
  SP.forEach((p) => (p.contacts || []).forEach((c) => { if (has(c.name, c.firm, c.title) && !seen.has(c.name)) { seen.add(c.name); ppl.push({ c, p }); } }));
  const inSP = SSEG === 'all' ? null : new Set(SP.map((p) => p.id)), fIn = (f) => !inSP || (f.projects || []).some((id) => inSP.has(id));
  P.firms.filter(fIn).forEach((f) => (f.people || []).forEach((c) => { if (has(c.name, f.n, c.title) && !seen.has(c.name)) { seen.add(c.name); ppl.push({ c: { ...c, firm: c.firm || f.n }, f }); } }));
  const fs = P.firms.filter((f) => fIn(f) && has(f.n)).slice(0, 6), cs = SH.cities.filter((c) => (SSEG !== 'ski' || c.ski) && has(c.city)).slice(0, 4);
  const g = (t, n, h) => n ? `<div class="sg2"><div class="lbl" style="color:var(--steel)">${t} <small>${n}</small></div>${h}</div>` : '';
  const out = g('Projects', prAll.length, pr.map((p) => `<a class="sr" href="#/p/${p.id}">${badge(p)}<span><b>${esc(p.n)}</b><small>${esc(CITY(p.city).city)} · ${segOf(p) === 'ski' ? 'Ski resort · ' : ''}${esc(CAT[p.c] || '')} · ${esc(when(p))}</small></span></a>`).join(''))
    + g('People', ppl.length, ppl.slice(0, 10).map(({ c, p, f }) => `<div class="sr" tabindex="0" data-go="${p ? '#/p/' + p.id : '#/f/' + encodeURIComponent(f.k)}"><div class="av">${esc(ini(c.name))}</div><span><b>${esc(c.name)}</b> ${ev(c.status || 'firm lead')}<small>${[c.title, c.firm, p && p.n].filter(Boolean).map(esc).join(' · ')}</small></span><span class="sact">${c.phone ? `<a class="ib call" href="tel:${esc(c.phone.replace(/[^+\d]/g, ''))}" aria-label="Call ${esc(c.name)}">${IC.tel}</a>` : ''}${c.email ? `<a class="ib" href="mailto:${esc(c.email)}" aria-label="Email ${esc(c.name)}">${IC.mail}</a>` : ''}</span></div>`).join(''))
    + g('Firms', fs.length, fs.map((f) => `<a class="sr" href="#/f/${encodeURIComponent(f.k)}"><div class="av fa">${esc(ini(f.n))}</div><span><b>${esc(f.n)}</b><small>${esc(f.kind.join(', ') || 'Firm')} · ${f.projects.length} project${f.projects.length === 1 ? '' : 's'} · ${f.cities.map((c) => esc(CITY(c).city)).join(', ')}</small></span></a>`).join(''))
    + g('Cities', cs.length, cs.map((c) => `<a class="sr" href="#/o/${c.id}${SSEG === 'res' ? '?seg=res' : SSEG === 'com' ? '?seg=com' : SSEG === 'ski' ? '?seg=com&cs=ski' : ''}"><span><b>${esc(c.city)}</b><small>${esc(M(c.m).n)}${P.cities[c.id] ? ' · ' + SP.filter((p) => p.city === c.id).length + ' projects' : ''}</small></span></a>`).join(''));
  // Projects outside the chosen geography, from the small index (pipe/index.js): their market loads when one is opened.
  const IX = (window.PIPE_INDEX && PIPE_INDEX.p) || [], inG = new Set(SP.map((p) => p.id)), oth = gs === "all" ? [] : IX.filter((r) => !inG.has(r[0]) && String(r[1]).toLowerCase().includes(q)).slice(0, 6);
  const out2 = out + g('Other markets', oth.length, oth.map((r) => `<a class="sr" href="#/p/${esc(r[0])}"><span><b>${esc(r[1])}</b><small>${esc(CITY(r[2]).city)} · ${esc((M(r[3]) || {}).n || '')}</small></span></a>`).join(''));
  return out2 || `<p class="empty">Nothing matches "${esc(q)}"${SSEG === 'all' ? '' : ' in ' + SSEGS.find((x) => x[0] === SSEG)[1].toLowerCase()}${gs === 'all' ? '' : ' in ' + esc(scopeName(gs))}.</p>`;
}
// Search by segment (owner, 9 Dec 2026): All · Commercial · Residential · Ski resorts, across every market, whatever the
// header's switch says. Typing a segment's word (hotels, clubs, homes, ski) also finds its projects.
let SSEG = 'all';
const SSEGS = [['all', 'All'], ['com', 'Commercial'], ['res', 'Residential'], ['ski', 'Commercial · Ski resorts']];
const sChips = () => `<div class="sseg" role="group" aria-label="Search in">${SSEGS.map(([k, n]) => `<button type="button" class="cat" data-sseg="${k}" aria-pressed="${SSEG === k}">${n}</button>`).join('')}</div>`;
const SEGW = { H: 'hotel hotels hospitality resort', R: 'restaurant restaurants dining', M: 'multifamily apartments residences branded', S: 'senior living aged care', W: 'workplace office offices', C: 'club clubs golf', V: 'venue venues food hall', P: 'mixed-use mixed use', L: 'luxury home homes house residential' };
const searchBox = (auto, px = 'g') => `<div class="sbox"><div class="gsearch">${IC.srch}<input id="${px}q" data-sq="${px}res" type="search" placeholder="Search a project, person, firm or city" aria-label="Search the BD Hub" autocomplete="off"${auto ? ' autofocus' : ''}><kbd class="skey" title="Press / on any page">/</kbd></div>${sChips()}<div id="${px}res" class="gres" aria-live="polite"></div></div>`;
// ---------- Firm page: one relationship, every job ----------
// A firm page puts the market the rep came from first.
// Which market a person belongs to: the project they were found on, else a city named in their title or note.
const CNAMES = SH.cities.map((c) => [c.city.toLowerCase().split(/[\s-]+/)[0], c.m]).filter(([n]) => n.length > 3);
const mOfText = (t) => { t = String(t || '').toLowerCase(); const hit = CNAMES.find(([n]) => t.includes(n)); return hit ? hit[1] : ''; };
function firm(k) {
  const f = FIRM.get(decodeURIComponent(k)); if (!f) return `<div class="crumbs">${homeBtn}</div><p class="empty">Firm not found.</p>`;
  const ps = f.projects.map(PJ).filter(Boolean).sort((a, b) => score(b) - score(a)), ka = isKey(f), K = f.key;
  const ppl = [...(f.people || []).map((c) => ({ ...c, status: c.status || 'firm lead', m: mOfText(c.title + ' ' + c.note + ' ' + c.firm) })), ...ps.flatMap((p) => (p.contacts || []).filter((c) => norm2(c.firm) === norm2(f.n)).map((c) => ({ ...c, m: p.m, note: (c.note ? c.note.replace(/[.\s]*$/, '. ') : '') + 'On ' + p.n + '.' })))].filter((c, i, a) => a.findIndex((x) => x.name === c.name) === i).sort((a, b) => (ST[a.status] ?? 3) - (ST[b.status] ?? 3));
  const act = K ? K.active : [];
  // One section per market, the rep's own market first; people with no office named sit under "Firm-wide".
  const mk = [...new Set([...ps.map((p) => p.m), ...act.map((a) => a.m).filter(Boolean), ...ppl.map((c) => c.m).filter(Boolean)])]
    .sort((a, b) => (b === LASTM) - (a === LASTM) || ps.filter((p) => p.m === b).length - ps.filter((p) => p.m === a).length);
  const mName = (m) => (M(m) || {}).n || m.toUpperCase();
  const wide = ppl.filter((c) => !c.m);
  const actTable = (l) => `<div class="tw"><table class="ros lt"><thead><tr><th>Project</th><th>Where</th><th>Phase</th><th>Opens</th><th>Plans and sources</th></tr></thead><tbody>${l.slice().sort((a, b) => (a.yr || 9999) - (b.yr || 9999)).map((a) => `<tr><td><b>${esc(a.n)}</b>${a.c ? ` <span class="t">${esc(CAT[a.c] || '')}</span>` : ''}${a.o ? `<div class="t">${esc(a.o)}</div>` : ''}</td><td>${esc(a.city ? CITY(a.city).city : a.place)}</td><td>${esc(a.ph)}</td><td>${esc(a.open)}</td><td>${a.plans.length ? plansList(a.plans) : ''}<div class="src">${a.src.map((u) => lnk(u)).join(' · ')}</div></td></tr>`).join('')}</tbody></table></div>`;
  const offLine = (c, l) => /^out of market/i.test(l) ? `<b>${esc(CITY(c).city)}</b> job · run from ${esc(l.replace(/^out of market:?\s*/i, '') || 'another office')}` : `<b>${esc(CITY(c).city)}</b> · ${esc(l)}`;
  const sec = (m) => { const P1 = ps.filter((p) => p.m === m), A1 = act.filter((a) => a.m === m), C1 = ppl.filter((c) => c.m === m), offs = Object.entries(f.loc).filter(([c]) => CITY(c).m === m);
    return `<section class="sg mkt"><h2>${esc(mName(m))} <small>${P1.length} project${P1.length === 1 ? '' : 's'}${A1.length ? ` · ${A1.length} more active` : ''} · ${C1.length} ${C1.length === 1 ? 'person' : 'people'}</small></h2>
     ${offs.length ? `<p class="sub" style="font-size:14px;margin:0 0 10px">${offs.map(([c, l]) => offLine(c, l)).join(' &nbsp;·&nbsp; ')}</p>` : ''}
     ${C1.length ? `<h3>People</h3><div class="pgrid">${C1.map((c) => pcard(c, false)).join('')}</div>` : ''}
     ${P1.length ? `<h3>Projects in the pipeline</h3>${cards(P1)}` : ''}
     ${A1.length ? `<h3>Other active projects <span class="l">not yet in the pipeline</span></h3>${actTable(A1)}` : ''}</section>`; };
  const keyMk = K ? K.markets.map(mName) : [], also = mk.filter((m) => !(K && K.markets.includes(m))).map(mName);
  return `<div class="crumbs noprint">${homeBtn}<a class="btn" href="#/pipe/${LASTM || 'all'}/firms">← Firms</a><span class="sp"></span><a class="btn" href="${esc(netHref(LASTM || 'all'))}">Who works with whom</a><button class="btn" onclick="print()">${IC.print} Print for a meeting</button></div>
  <div class="head"><div><div class="lbl">${esc(f.kind.join(' · ') || 'Firm')}${ka ? ' · key account' : ''}</div><h1 style="font-size:clamp(32px,4vw,48px)">${esc(f.n)}</h1><div class="sub">${esc(f.focus || '')}</div>${firmLine(f) ? `<div class="cl" style="margin-top:8px;font-size:15px">${firmLine(f)}</div>` : ''}</div>
   <div class="stats"><div><b>${ps.length + act.length}</b><span>projects</span></div><div><b>${mk.length}</b><span>market${mk.length === 1 ? '' : 's'}</span></div><div><b>${ppl.length}</b><span>people</span></div></div></div>
  ${K ? `<div class="spec" style="margin-bottom:18px"><b>Key account in ${esc(keyMk.join(', '))}${K.kind === 'architect' ? ' (architect / designer)' : ' (owner / operator)'}.</b> ${fit(K.fit)} ${esc(K.why || '')}${K.seg ? ` <span class="t">Work: ${esc(K.seg)}.</span>` : ''}${K.hq ? ` <span class="t">HQ ${esc(K.hq)}${K.offices.length ? '; offices ' + esc(K.offices.join(', ')) : ''}.</span>` : ''}${also.length ? ` <span class="t">Also on jobs in ${esc(also.join(', '))}: each market below has its own office and people.</span>` : ''}</div>` : ka ? `<div class="spec" style="margin-bottom:18px"><b>Key account.</b> ${ps.length} jobs in ${f.cities.length} cities${mk.length > 1 ? ` across ${mk.length} markets` : ''}: one owner, one pitch, a single standard for outdoor heat across the portfolio. Each market below has its own office and people.</div>` : ''}
  ${H.firm.map((fn) => { try { return fn(f) || ''; } catch (e) { return ''; } }).join('')}
  ${mk.length > 1 ? `<div class="fbar"><span class="cats">${mk.map((m) => `<a class="cat" href="#mk-${m}" data-jump="mk-${m}">${esc(mName(m))}</a>`).join('')}</span></div>` : ''}
  ${mk.map((m) => sec(m).replace('<section class="sg mkt">', `<section class="sg mkt" id="mk-${m}">`)).join('')}
  ${wide.length ? `<section class="sg"><h3>Firm-wide <span class="l">no office named in the source</span></h3><div class="pgrid">${wide.map((c) => pcard(c, false)).join('')}</div></section>` : ''}
  ${srcBox([...f.src, ...(K ? K.src : []), f.csrc])}`;
}
// City page: the city's pipeline in brief
function cityBlock(cityId) {
  const l = P.projects.filter((p) => p.city === cityId); if (!l.length) return '';
  const top = l.filter((p) => p.s !== 'R').sort((a, b) => score(b) - score(a)).slice(0, 6);
  return `<section style="margin-top:26px"><h3>Spec pipeline <span class="l">${l.length} projects</span></h3>${thin(l, '#/pipe/' + cityId + '/projects?np=1')}${cards(top, { ranked: true })}<div class="crumbs" style="margin-top:12px"><a class="btn pri" href="#/pipe/${cityId}/hot">Open the ${esc(CITY(cityId).city)} pipeline</a><a class="btn" href="#/pipe/${cityId}/firms">Firm roll-up</a></div></section>`;
}

// Country PDF (owner, 9 Dec 2026: "export the entire country details in pdf"): every city's projects, teams and people, printed from ALL segments.
const ROLE = { arch: 'Architect', interiors: 'Interiors', landscape: 'Landscape', local: 'Local architect', developer: 'Developer', operator: 'Operator', gc: 'Builder', other: 'Other' };
function pdfCity(cityId) {
  const l = ALL.filter((p) => p.city === cityId && p.s !== 'R').sort((a, b) => (b.hf || 0) - (a.hf || 0) || score(b) - score(a)); if (!l.length) return '';
  return `<section class="xp"><h3>Spec pipeline <span class="l">${l.length} projects</span></h3>${l.map((p) => `<div class="xpr"><div class="xh"><b>${esc(p.n)}</b><span class="xs s${p.s}">${p.s}</span><span>${esc([p.hf ? 'Heat fit ' + p.hf + '/10' : '', p.ph, p.open, p.da ? 'added ' + p.da : ''].filter(Boolean).join(' · '))}</span></div>
   <div>${esc(p.d || '')}${p.o ? ` <i>Outdoors:</i> ${esc(p.o)}` : ''}</div>${p.angle ? `<div><i>Angle:</i> ${esc(p.angle)}</div>` : ''}
   <div class="xt">${Object.entries(p.team || {}).filter(([, v]) => v && v !== 'unknown').map(([k, v]) => `<span><i>${ROLE[k] || k}:</i> ${esc(v)}</span>`).join('')}</div>
   ${(p.contacts || []).length ? `<div class="xc">${p.contacts.map((c) => `<span><b>${esc(c.name)}</b>${c.title ? ', ' + esc(c.title) : ''}${c.firm ? ' · ' + esc(c.firm) : ''} <small>(${esc(c.status || '')})</small>${c.phone ? ' · ' + esc(c.phone) : ''}${c.email ? ' · ' + esc(c.email) : ''}</span>`).join('')}</div>` : ''}</div>`).join('')}</section>`;
}
function pdfFirms(m) {
  const n = {}; ALL.filter((p) => p.m === m).forEach((p) => (p.firms || []).forEach(([, k]) => { n[k] = (n[k] || 0) + 1; }));
  const fs = P.firms.filter((f) => n[f.k]).sort((a, b) => (b.key ? 1 : 0) - (a.key ? 1 : 0) || n[b.k] - n[a.k]).slice(0, 30);
  return fs.length ? `<div class="xwrap"><table class="xtab"><thead><tr><th>Firm</th><th>Kind</th><th>Projects</th><th>Contact</th></tr></thead><tbody>${fs.map((f) => `<tr><td><b>${esc(f.n)}</b>${f.key ? ' <small>key account</small>' : ''}</td><td>${esc((f.kind || []).join(', '))}</td><td>${n[f.k]}</td><td>${esc([f.phone, f.web].filter(Boolean).join(' · '))}</td></tr>`).join('')}</tbody></table></div>` : '';
}
const slug = (x) => String(x).toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// bd2.js reads these.
const X2 = { ini, P, PJ, FIRM, CITY, CAT, score, wstat, when, meter, reach, lead, people, email, subj, body, mailto, IC, esc, lnk, homeBtn, M, oppOf, usdOf, money, KEYN, COVER, FX, NOW,
  srcBox, slug, toast, inScope, inScopeM, active, retro, segIn, segOf, ST, RN, ROLES, pcard, daTxt, srcOld, urlDate, NM, moreMenu, phChip, badge, ini, cline, firmLine, sizeLine, norm2,
  geo, geoScope, setGeo, devId, scopeName, CSUB, CSMIN, csOk, csName, netScope, netHref, cur: () => CUR, F: () => F, setF, rr: () => RR() };
window.PV = { x: X2, heat, wbar, catOf, catName, vLinks, netScope, netHref, card, cards, ev, slnk, thin, isNew, upd, hooks: H, enhance, urg, urgOn, urgToggle, urgKey, cityPanel, openSearch, views, toQ, syncState, cxChart, cxOrder, ALL, addPart, skiCheck, pdfCity, pdfFirms, seg, setSeg, oppOf, money, pipe, spr, bind, cityBlock, search, searchBox, firm, myMkt, geo, geoScope, setGeo, count: (f) => P.projects.filter(f).length, has: (c) => !!P.cities[c] };
})();
