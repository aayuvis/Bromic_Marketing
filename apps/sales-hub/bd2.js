// BD Hub, lighter (owner, 11 Dec 2026: "the tool is too dense as it is acting like a crm… the crm is hubspot"). The BD Hub finds the
// project, finds the person, proposes why now and what to say, then hands the person to HubSpot. Plugs into pipe.js through PV.hooks.
//   Geography pill bar (market → territory or city) · Home: the next 10 people and what is new · People (#/people) · Research coverage
//   (#/mgr) · the lead report's proposed sequence · HubSpot: "In HubSpot" badges and Send (through window.BZC, apps/shared/connectors.js;
//   keys never pass through here) · the proposal builder (#/p/<id>/proposal).
// The shared store (store.js) keeps: saved views, this browser's geography (kind geo), HubSpot look-ups for 24 hours (kind hs), what was
// sent to HubSpot (kind hs-sent) and the sequence mapping (kind hs-map). Nothing else: stages, activity and owners live in HubSpot.
(function () {
if (!window.PV || !PV.x || !window.BDS) return;
const X = PV.x, H = PV.hooks, ALL = PV.ALL;
const { PJ, FIRM, CITY, score, wstat, reach, IC, esc, homeBtn, M, money, KEYN, COVER, NOW, people, lead } = X;
const CLIM = (window.SHX && SHX.CLIM) || { mild: ['Mild', 1], cool: ['Cool', 0.85], cold: ['Cold', 0.7] };
const HUB = '../../#/'; // the Content Hub, one level up from apps/sales-hub
const ld = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const dAgo = (iso) => iso ? Math.floor((Date.now() - Date.parse(iso)) / 864e5) : null;
const segOk = (p) => X.segIn(p, PV.seg());
const inGeo = (p) => X.inScopeM(p, X.geoScope());
const csvOut = (name, rows) => { const q = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  const b = new Blob(['﻿' + rows.map((r) => r.map(q).join(',')).join('\r\n')], { type: 'text/csv' }), u = URL.createObjectURL(b), a = document.createElement('a');
  a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1500); };

// ---------- 1 · The geography pill bar: Market → Territory or City, one row that scrolls sideways inside itself ----------
const IXM = (window.PIPE_INDEX && PIPE_INDEX.markets) || {};
// A page about one place shows that place in the bar (coordinator, 15 Dec 2026: "highlight the market of the page being shown"): reports,
// networks, lead reports, firm pages with work in one market and the desk. It does not change the chosen geography; a tap still does.
const pageGeo = () => { const [hp] = (location.hash || '#/').split('?'), h = hp.replace(/^#\/?/, '').split('/');
  try {
    if ((h[0] === 'o' || h[0] === 'n') && window.OVV) { const sc = OVV.parse(decodeURIComponent(h[1] || 'all')); if (!sc) return null; return sc.lvl === 'all' ? { m: 'all', t: '', c: '' } : { m: sc.m, t: sc.lvl === 'region' ? sc.t : '', c: sc.lvl === 'city' ? sc.c.id : '' }; }
    if (h[0] === 'p' && h[1]) { const p = X.PJ(decodeURIComponent(h[1])); return p ? { m: p.m, t: '', c: p.city } : null; }
    if (h[0] === 'f' && h[1]) { const f = X.FIRM.get(decodeURIComponent(h[1])); if (!f) return null; const ms = new Set(f.projects.map((id) => (X.PJ(id) || {}).m).filter(Boolean)); return ms.size === 1 ? { m: [...ms][0], t: '', c: '' } : { m: 'none', t: '', c: '' }; }
    if (h[0] === 'pipe' && h[1]) { const sc = decodeURIComponent(h[1]); if (sc === 'all') return { m: 'all', t: '', c: '' }; if (M(sc)) return { m: sc, t: '', c: '' };
      if (sc.includes(':')) { const [m, t] = sc.split(':'); return M(m) ? { m, t, c: '' } : null; } const c = X.CITY(sc); return c && c.m ? { m: c.m, t: '', c: sc } : null; }
    if (h[0] === 'desk') return h[1] === 'us' ? { m: 'none', t: '', c: '' } : { m: 'au', t: '', c: '' };
  } catch (e) { /* fall back to the chosen geography */ }
  return null; };
PV.pageGeo = pageGeo;
PV.geoBar = () => {
  const g = pageGeo() || X.geo(), ms = SH.markets.filter((m) => IXM[m.id] || ALL.some((p) => p.m === m.id));
  const pill = (attr, v, label, on, extra = '') => `<button type="button" class="gp${on ? ' on' : ''}" ${attr}="${esc(v)}" aria-pressed="${on}">${esc(label)}${extra}</button>`;
  // Marine is a market of its own, after Central & Eastern Europe (owner, 14 Dec 2026); it opens the superyacht plan (#/y).
  const onY = /^#\/y(\/|$|\?)/.test(location.hash), marine = window.YACHT ? `<a class="gp${onY ? ' on' : ''}" href="#/y"${onY ? ' aria-current="page"' : ''}>Marine</a>` : '';
  // The segment, first in the bar (owner, 14 Dec 2026: no switch in the header): each pill puts ?seg= in this page's URL, so the market and
  // the segment move together. Shown where a page lists projects or people; a report and a network carry their own segment pills.
  const [hp, hq = ''] = (location.hash || '#/').split('?'), rt = hp.slice(2).split('/')[0];
  const sg = ['', 'pipe', 'people', 'mgr', 's', 'board'].includes(rt) ? (() => { const cur = PV.seg() === 'res' ? 'res' : 'com', href = (k) => { const v = new URLSearchParams(hq); v.set('seg', k); if (k === 'res') v.delete('cs'); return (hp === '#' ? '#/' : hp) + '?' + v; };
    return `<span class="gl">Segment</span><span class="segc" role="group" aria-label="Segment">${[['com', 'Commercial'], ['res', 'Residential']].map(([k, n]) => `<a class="gp${cur === k ? ' on' : ''}" href="${esc(href(k))}"${cur === k ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</span><span class="gsep" aria-hidden="true">|</span>`; })() : '';
  if (g.m === 'all' || g.m === 'none' || onY) return `<div class="geor">${onY ? '' : sg}<span class="gl">Market</span>${pill('data-geo-m', 'all', 'All markets', !onY && g.m === 'all')}${ms.map((m) => pill('data-geo-m', m.id, m.n, false)).join('')}${marine}</div>`;
  const mk = M(g.m) || { n: g.m, terr: [] }, cnt = new Map(); for (const p of ALL) if (p.m === g.m) cnt.set(p.city, (cnt.get(p.city) || 0) + 1);
  const cs = SH.cities.filter((c) => c.m === g.m && cnt.get(c.id) && (!g.t || c.t === g.t)).sort((a, b) => cnt.get(b.id) - cnt.get(a.id));
  return `<div class="geor">${sg}<span class="gl">Market</span>${pill('data-geo-m', 'all', 'All', false)}${pill('data-geo-m', g.m, mk.n, true)}
   ${mk.terr.length > 1 ? `<span class="gsep" aria-hidden="true">›</span>${pill('data-geo-t', '', 'All territories', !g.t && !g.c)}${mk.terr.map(([k, n]) => pill('data-geo-t', k, n, g.t === k && !g.c)).join('')}` : ''}
   <span class="gsep" aria-hidden="true">›</span>${mk.terr.length > 1 ? '' : pill('data-geo-c', '', 'All cities', !g.c)}${cs.map((c) => pill('data-geo-c', c.id, c.city, g.c === c.id, ` <small>${cnt.get(c.id)}</small>`)).join('')}</div>`;
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-geo-m],[data-geo-t],[data-geo-c]'); if (!b) return;
  const g = X.geo(), d = b.dataset;
  if (/^#\/y(\/|$|\?)/.test(location.hash)) { X.setGeo({ m: d.geoM || 'all', t: '', c: '' }); location.hash = '#/'; return; }
  if (d.geoM != null) X.setGeo({ m: d.geoM, t: '', c: '' });
  else if (d.geoT != null) X.setGeo({ ...g, t: d.geoT, c: '' });
  else X.setGeo({ ...g, t: d.geoC ? (CITY(d.geoC).t || g.t) : g.t, c: d.geoC });
});

// ---------- 2 · People: one record per person across projects ----------
const nrm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, ' ').trim();
// A shared inbox (info@, admin@, office@…) is the firm's, not the person's: HubSpot would merge everyone behind it into one contact.
const ROLEBOX = /^(info|admin|office|hello|enquiries|enquiry|inquiries|reception|studio|contact|mail|sales|general|team|projects|accounts|careers|media|press|marketing|design)@/i;
const mailOf = (c) => [c.email, ...(c.emails || [])].map((x) => String(x || '').trim()).find((x) => x && !ROLEBOX.test(x)) || '';
const pkey = (c) => mailOf(c) ? 'e:' + mailOf(c).toLowerCase() : 'n:' + nrm(c.name) + '|' + X.norm2(c.firm);
const ROLEOF = (c) => { const t = String(c.title || '').toLowerCase();
  if (/electric|mep\b|m&e|mechanical|services engineer/.test(t)) return 'mep';
  return { arch: 'architect', local: 'architect', interiors: 'interior', landscape: 'landscape', developer: 'developer', operator: 'operator', gc: 'builder' }[c.role] || (/landscape/.test(t) ? 'landscape' : /interior/.test(t) ? 'interior' : /architect/.test(t) ? 'architect' : /construct|builder|contractor/.test(t) ? 'builder' : 'developer'); };
const RL = { architect: 'Architect', interior: 'Interior designer', landscape: 'Landscape architect', developer: 'Developer', operator: 'Operator / hotel', builder: 'Builder / contractor', mep: 'Electrical / MEP' };
function peopleIn(ps) {
  const by = new Map();
  for (const p of ps) for (const c of p.contacts || []) { if (!c.name) continue; const k = pkey(c); let o = by.get(k); if (!o) { o = { k, c, ps: [], role: ROLEOF(c) }; by.set(k, o); } o.ps.push(p); if (!mailOf(o.c) && mailOf(c)) o.c = c; }
  for (const o of by.values()) o.ps.sort((a, b) => score(b) - score(a));
  return [...by.values()];
}

// ---------- 3 · HubSpot: look-ups (badge) and Send. Every call goes through BZC; without it, nothing shows. ----------
const HSI = '<svg class="hsi" viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><circle cx="9.6" cy="9.8" r="3.1" fill="none" stroke="#FF7A59" stroke-width="1.8"/><path d="M9.6 6.7V3.6M7.3 8.1L4 5.6M7.4 12l-2.6 2.2" stroke="#FF7A59" stroke-width="1.6" stroke-linecap="round"/><circle cx="9.6" cy="2.8" r="1.4" fill="#FF7A59"/><circle cx="3.2" cy="5" r="1.4" fill="#FF7A59"/><circle cx="4.2" cy="14.6" r="1.2" fill="#FF7A59"/></svg>';
const hsReady = () => !!(window.BZC && BZC.ready && BZC.ready('hubspot'));
const DAY = 864e5;
const hsGet = (k) => { const r = BDS.get('hs', k); return r && r.at && Date.now() - Date.parse(r.at) < DAY ? r : null; };
const sentOf = (k) => BDS.get('hs-sent', k);
const dshort = (iso) => iso ? X.daTxt(String(iso).slice(0, 10)) : '';
function badgeHtml(k) {
  const r = hsGet(k), s = sentOf(k), out = [];
  if (r && r.id) out.push(`<span class="hsb" title="In HubSpot${r.owner ? ', owner ' + esc(r.owner) : ''}${r.last ? ', last activity ' + esc(dshort(r.last)) : ''}">${HSI}<b>In HubSpot</b>${r.owner ? `<span>${esc(r.owner)}</span>` : ''}${r.last ? `<span>${esc(dshort(r.last))}</span>` : ''}</span>`);
  if (s) out.push(`<span class="hsb sent" title="Sent to HubSpot by ${esc(s.by || 'the team')}${s.seqName ? ' · ' + esc(s.seqName) : ''}">${r && r.id ? '' : HSI}Sent ${esc(dshort(s.at))}${s.enrolled ? ' · in sequence' : ''}</span>`);
  return out.join('');
}
const slot = (c) => { if (!c || !c.name) return ''; const k = pkey(c); return `<span class="hss" data-hsk="${esc(k)}" data-hse="${esc(mailOf(c))}" data-hsn="${esc(c.name)}" data-hsf="${esc(c.firm || '')}">${badgeHtml(k)}</span>`; };
H.person = (c) => slot(c);
H.tag = (p, c) => slot(c || lead(p));
// Owners: id → name, read once a tab.
let OWN = null;
async function owners() { if (OWN) return OWN; OWN = {}; try { const r = await BZC.fetch('hubspot', '/crm/v3/owners/?limit=500'); if (r.ok) { const j = await r.json(); for (const o of j.results || []) OWN[o.id] = [o.firstName, o.lastName].filter(Boolean).join(' ') || o.email || ''; } } catch (e) { /* no owners scope: names stay blank */ } return OWN; }
const PROPS = ['email', 'firstname', 'lastname', 'company', 'hubspot_owner_id', 'notes_last_contacted', 'hs_last_sales_activity_timestamp', 'lastmodifieddate'];
const keep = async (k, o) => { const ow = o && o.properties ? (await owners())[o.properties.hubspot_owner_id] || '' : ''; const pr = (o && o.properties) || {};
  BDS.put('hs', k, o ? { id: String(o.id), owner: ow, last: pr.hs_last_sales_activity_timestamp || pr.notes_last_contacted || '', at: new Date().toISOString() } : { id: '', at: new Date().toISOString() }); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function hsCall(path, opts, tries = 3) { // respects HubSpot's rate limits: a 429 waits and tries again
  for (let i = 0; i < tries; i++) { const r = await BZC.fetch('hubspot', path, opts || {}); if (r.status !== 429) return r; await wait(1100 * (i + 1)); }
  return BZC.fetch('hubspot', path, opts || {});
}
const nameParts = (n) => { const w = String(n || '').trim().split(/\s+/); return [w[0] || '', w.slice(1).join(' ')]; };
let LQ = new Map(), LBUSY = false;
async function lookup(list) { // list: [{k, e, n, f}] → caches each answer for 24 h in BDS (kind hs)
  if (!hsReady()) return 0; let n = 0;
  const byE = list.filter((x) => x.e), byN = list.filter((x) => !x.e);
  for (let i = 0; i < byE.length; i += 100) { const ch = byE.slice(i, i + 100);
    const r = await hsCall('/crm/v3/objects/contacts/batch/read', { method: 'POST', body: { idProperty: 'email', properties: PROPS, inputs: ch.map((x) => ({ id: x.e })) } });
    const j = r.ok || r.status === 207 ? await r.json() : { results: [] }, hit = new Map((j.results || []).map((o) => [String((o.properties || {}).email || '').toLowerCase(), o]));
    for (const x of ch) { await keep(x.k, hit.get(x.e.toLowerCase()) || null); n++; } }
  for (let i = 0; i < byN.length; i += 5) { const ch = byN.slice(i, i + 5); // the search API takes five filter groups a request
    const fg = ch.map((x) => { const [fn, ln] = nameParts(x.n), fl = [{ propertyName: 'firstname', operator: 'EQ', value: fn }]; if (ln) fl.push({ propertyName: 'lastname', operator: 'EQ', value: ln }); return { filters: fl }; });
    const r = await hsCall('/crm/v3/objects/contacts/search', { method: 'POST', body: { filterGroups: fg, properties: PROPS, limit: 100 } });
    const res = r.ok ? ((await r.json()).results || []) : [];
    for (const x of ch) { const [fn, ln] = nameParts(x.n), firm = nrm(x.f).split(' ')[0] || '';
      const m = res.filter((o) => nrm(o.properties.firstname) === nrm(fn) && nrm(o.properties.lastname) === nrm(ln)), o = m.find((q) => firm && nrm(q.properties.company).includes(firm)) || (m.length === 1 && !firm ? m[0] : null);
      await keep(x.k, o); n++; }
    await wait(260); }
  return n;
}
function paintBadges(root) { (root || document).querySelectorAll('.hss[data-hsk]').forEach((s) => { s.innerHTML = badgeHtml(s.dataset.hsk); }); }
async function lookupInView() { // the people on screen, batched; already-cached people are skipped
  if (!hsReady() || LBUSY) return; const want = [];
  document.querySelectorAll('#view .hss[data-hsk]').forEach((s) => { const k = s.dataset.hsk; if (!hsGet(k) && !LQ.has(k)) { LQ.set(k, 1); want.push({ k, e: s.dataset.hse, n: s.dataset.hsn, f: s.dataset.hsf }); } });
  if (!want.length) return; LBUSY = true;
  try { await lookup(want.slice(0, 200)); } catch (e) { /* a failed look-up shows no badge */ } finally { LBUSY = false; paintBadges(); }
}
const enh0 = PV.enhance;
PV.enhance = (root) => { enh0(root); setTimeout(lookupInView, 50); };
if (window.BZC && BZC.on) BZC.on('change', () => { LQ = new Map(); OWN = null; setTimeout(lookupInView, 50); });

// ---------- 4 · What to send: a case study, a kit and a one-pager for the project's type (from content-links.js) ----------
const L = () => window.HUBLINKS || null;
const CMAP = {
  H: { seg: ['hotel-resort', 'bar-rooftop'], kits: ['A11', 'A02-commercial', 'A12'], retail: ['range-selector', 'controls'] },
  R: { seg: ['restaurant', 'bar-rooftop'], kits: ['A02-commercial', 'A11'], retail: ['range-selector', 'sizing'] },
  C: { seg: ['golf-country-club', 'pub-club'], kits: ['A02-commercial', 'A11'], retail: ['range-selector', 'controls'] },
  V: { seg: ['stadium-arena', 'retail-precinct', 'restaurant'], kits: ['A02-commercial', 'A11'], retail: ['range-selector', 'sizing'] },
  P: { seg: ['retail-precinct', 'restaurant', 'multifamily'], kits: ['A11', 'A02-commercial', 'A12'], retail: ['range-selector', 'controls'] },
  M: { seg: ['multifamily', 'hotel-resort'], kits: ['A02-pro', 'A16', 'A12'], retail: ['range-selector', 'controls'] },
  S: { seg: ['healthcare', 'multifamily'], kits: ['A02-pro', 'A11'], retail: ['range-selector', 'controls'] },
  W: { seg: ['workplace', 'multifamily'], kits: ['A11', 'A12'], retail: ['range-selector', 'controls'] },
  L: { seg: ['single-family'], kits: ['A02-pro', 'A15', 'A16'], retail: ['range-selector', 'tungsten-series-ii'] } };
const MKT = { us: ['US'], ca: ['CA'], au: ['AU'], nz: ['NZ'], uk: ['UK'], bnl: ['BE', 'NL'], de: ['DACH'], it: [], fr: [], ne: [], cee: [], jp: [] };
const EU = new Set(['bnl', 'de', 'it', 'fr', 'ne', 'cee']);
function caseFor(p) {
  const l = L(); if (!l) return null;
  const segs = new Set((CMAP[p.c] || CMAP.H).seg), mks = new Set([...(MKT[p.m] || []), ...(EU.has(p.m) ? ['EU'] : [])]), city = CITY(p.city).city.toLowerCase().split(/[\s(,]+/)[0];
  const r = l.cases.map((c) => { const near = city.length > 3 && c.loc.toLowerCase().includes(city), sg = c.seg.some((s) => segs.has(s)), mk = c.mk.some((m) => mks.has(m));
    return { c, v: (near ? 4 : 0) + (sg ? 3 : 0) + (mk ? 2 : 0) + (c.kind === 'case-study' ? 1.5 : c.kind === 'project' ? 0.5 : 0), ok: sg || near }; }).filter((x) => x.ok).sort((a, b) => b.v - a.v)[0];
  return r ? { t: r.c.t.replace(/\s+[-–]\s+Bromic.*$/, ''), href: HUB + 'cases/' + encodeURIComponent(r.c.id), k: 'Case study' } : null;
}
const kitFor = (p) => { const l = L(); if (!l) return null; const k = (CMAP[p.c] || CMAP.H).kits.map((id) => l.kits.find((x) => x.id === id)).filter(Boolean)[0]; return k ? { t: k.t, href: HUB + 'item/' + encodeURIComponent(k.id), k: 'Spec kit' } : null; };
const oneFor = (p) => { const l = L(); if (!l) return null; const k = (CMAP[p.c] || CMAP.H).retail.map((id) => l.retail.find((x) => x.id === id)).filter(Boolean)[0]; return k ? { t: k.t, href: HUB + 'retail/' + encodeURIComponent(k.id), k: 'One-pager' } : null; };
const abs = (h) => { try { return new URL(h, location.href).href; } catch (e) { return h; } };

// ---------- 5 · The proposed sequence: 3–4 steps chosen by the person's role, written from the project's own facts ----------
// Bromic voice: short, "you" and "we", no exclamation marks. Every heater with its Affinity Smart-Heat controller and the app.
const CTL = 'every heater with its Affinity Smart-Heat controller and the Bromic Smart-Heat app';
function facts(p, c) {
  const first = c ? c.name.split(/\s+/)[0] : '', sp = p.zones.slice(0, 3).map((z) => z.label.toLowerCase()), spaces = sp.length ? sp.join(', ').replace(/, ([^,]*)$/, ' and $1') : 'the outdoor spaces';
  return { first, hi: `Hello${first ? ' ' + first : ''},`, N: p.n, city: CITY(p.city).city, spaces, opens: p.open && !/not published/i.test(p.open) ? p.open : '', firm: (c && c.firm) || '', o: p.o ? p.o.replace(/\.$/, '') + '.' : '', us: p.m === 'us' };
}
function stepsFor(p, c, role) {
  const f = facts(p, c), cs = caseFor(p), kit = kitFor(p), one = oneFor(p), sig = '\n\nKind regards,\n', lnk = (a) => a ? `\n\n${a.k}: ${a.t}\n${abs(a.href)}` : '';
  const intro = `I saw ${f.firm ? f.firm + ' is' : 'you are'} working on ${f.N} in ${f.city}${f.opens ? ', opening ' + f.opens : ''}.${f.o ? ' ' + f.o : ''}`;
  const T = {
    architect: [
      ['email', 1, `Heat for the outdoor spaces at ${f.N}`, `${f.hi}\n\n${intro}\n\nWe can lay out heating for ${f.spaces} on your plans at no cost: a 2D heating map and an order list, ${CTL}. It settles coverage and electrical loads before the outdoor package is fixed.${lnk(cs)}${sig}`, cs],
      ['call', 4, `Call ${f.first || 'the project architect'} about ${f.N}`, `Ask who holds the outdoor package and when the electrical drawings are issued. Offer the free heating layout.`, null],
      ['email', 8, `Spec details for ${f.N}`, `${f.hi}\n\nTo make the specification easy, here is our spec kit: cut sheets, CAD and the controls schedule, ${CTL}.${f.us ? ' We also run a one-hour AIA-approved lunch-and-learn on outdoor heating (1 LU) for the studio.' : ''}${lnk(kit)}${sig}`, kit],
      ['linkedin', 12, `Connect with ${f.first || 'the architect'} on LinkedIn`, `A short note: we would be glad to help with the heating on ${f.N}.`, null]],
    interior: [
      ['email', 1, `Outdoor rooms at ${f.N}`, `${f.hi}\n\n${intro}\n\nRecessed Tungsten Smart-Heat heaters sit flush in the soffit, and an Affinity Smart-Heat Dimmer sets the warmth for each space, with the Bromic Smart-Heat app. The outdoor rooms read as calmly as the inside.${lnk(cs)}${sig}`, cs],
      ['call', 5, `Call ${f.first || 'the designer'} about ${f.N}`, `Ask which outdoor spaces are in their scope and who selects the FF&E. Offer finishes and a heating layout.`, null],
      ['email', 9, `Finishes and controls for ${f.N}`, `${f.hi}\n\nHere is a one-page guide to the range, finishes and controls, ${CTL}.${lnk(one)}${sig}`, one]],
    landscape: [
      ['email', 1, `Heat in the landscape at ${f.N}`, `${f.hi}\n\n${intro}\n\nBringing heat into the shade and planting layout early puts heaters inside canopies and pergolas rather than on the open deck. We can lay out ${f.spaces} on your plans at no cost, ${CTL}.${lnk(cs)}${sig}`, cs],
      ['call', 4, `Call ${f.first || 'the landscape architect'} about ${f.N}`, `Ask where the shade structures sit and who coordinates power to them.`, null],
      ['email', 8, `Mounting and CAD for ${f.N}`, `${f.hi}\n\nOur spec kit has the CAD, mounting details and clearances for pergolas and canopies.${lnk(kit)}${sig}`, kit]],
    developer: [
      ['email', 1, `Outdoor heat at ${f.N}`, `${f.hi}\n\n${intro}\n\nHeated outdoor spaces are used for more of the year. Our design team can lay out ${f.spaces} at no cost, ${CTL}, and set one standard across your projects.${lnk(cs)}${sig}`, cs],
      ['call', 5, `Call ${f.first || 'the development manager'} about ${f.N}`, `Ask who designs the outdoor areas and when the package is tendered.`, null],
      ['email', 10, `One standard for outdoor heat`, `${f.hi}\n\nA one-page overview of the range and controls, for this and your other developments.${lnk(one)}${sig}`, one]],
    operator: [
      ['email', 1, `Guest comfort on the terraces at ${f.N}`, `${f.hi}\n\n${intro}\n\nWe would like the heating on ${f.spaces} to meet your brand standards. Our design team can share loads, mounting details and the controls schedule for review, ${CTL}.${lnk(cs)}${sig}`, cs],
      ['call', 5, `Call ${f.first || 'technical services'} about ${f.N}`, `Ask for the brand's outdoor heating standard and who reviews it.`, null],
      ['linkedin', 9, `Connect with ${f.first || 'the operator'} on LinkedIn`, `A short note about ${f.N} and other properties in the portfolio.`, null]],
    builder: [
      ['email', 1, `Heater circuits for ${f.N}`, `${f.hi}\n\n${intro}\n\nWe can coordinate heater circuits, loads and mounting points for ${f.spaces} before rough-in, ${CTL}.${lnk(kit)}${sig}`, kit],
      ['call', 3, `Call ${f.first || 'the project manager'} about ${f.N}`, `Ask who holds the electrical package and when rough-in starts.`, null],
      ['email', 7, `Pre-wire checklist for ${f.N}`, `${f.hi}\n\nA one-page guide to sizing and pre-wire, so the heaters go in once.${lnk(one)}${sig}`, one]],
    mep: [
      ['email', 1, `Heater loads for ${f.N}`, `${f.hi}\n\n${intro}\n\nWe can send heater loads, circuits and the controls schedule for ${f.spaces}: one Affinity Smart-Heat channel a zone, with the Bromic Smart-Heat app, and the local disconnecting means your electrician provides where the electrical code requires it.${lnk(kit)}${sig}`, kit],
      ['call', 4, `Call ${f.first || 'the electrical engineer'} about ${f.N}`, `Confirm voltage, circuits per zone and where the controllers sit.`, null],
      ['email', 8, `CAD and wiring for ${f.N}`, `${f.hi}\n\nThe spec kit has the CAD and wiring details for each heater and controller.${lnk(kit)}${sig}`, kit]] };
  return (T[role] || T.architect).map(([type, day, subj, body, a]) => ({ type, day, subj, body, asset: a }));
}
const SEQ = new Map(); // edits stay on this page: project|person → steps
const seqOf = (p, c, role) => { const k = p.id + '|' + pkey(c) + '|' + role; if (!SEQ.has(k)) SEQ.set(k, stepsFor(p, c, role)); return SEQ.get(k); };
const STEPN = { email: 'Email', call: 'Call task', linkedin: 'LinkedIn' };
const PICK = new Map(); // project → chosen person key and role
function seqBlock(p) {
  const ps = people(p), lp = lead(p);
  if (!ps.length) return `<section class="blk b3"><div class="blkh"><span class="bn">3</span><h2>Proposed sequence</h2></div><p class="empty">No one is named on this project yet, so there is no one to send. Find the design team first: ${esc(p.first || 'ask the developer who designs the outdoor areas')}.</p></section>`;
  const pick = PICK.get(p.id) || {}, c = ps.find((x) => pkey(x) === pick.k) || lp, role = pick.role || ROLEOF(c), st = seqOf(p, c, role), em = mailOf(c);
  return `<section class="blk b3" data-seqp="${esc(p.id)}"><div class="blkh"><span class="bn">3</span><h2>Proposed sequence</h2><span class="l">edit before sending</span></div>
   <div class="sqh"><label class="fc"><span>Person</span><select data-sqk aria-label="Person">${ps.map((x) => `<option value="${esc(pkey(x))}" ${pkey(x) === pkey(c) ? 'selected' : ''}>${esc(x.name)}${x.firm ? ' · ' + esc(x.firm) : ''}</option>`).join('')}</select></label>
    <label class="fc"><span>Sequence</span><select data-sqr aria-label="Sequence">${Object.entries(RL).map(([k, n]) => `<option value="${k}" ${k === role ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
   ${em ? '' : '<p class="sub sm">No published personal email for this person (a firm’s shared inbox does not count): HubSpot can hold the contact without one, but cannot enrol them in a sequence until an email is added there. We never guess an email.</p>'}
   <ol class="sq">${st.map((s, i) => `<li><div class="sqm"><b>${STEPN[s.type]}</b><span class="t">day ${s.day}</span>${s.asset ? `<a href="${esc(s.asset.href)}" target="_blank" rel="noopener" class="sqa">${esc(s.asset.k)}: ${esc(s.asset.t)}</a>` : ''}</div>
     <input type="text" data-sqi="${i}" data-sqf="subj" value="${esc(s.subj)}" aria-label="Step ${i + 1} subject"><textarea data-sqi="${i}" data-sqf="body" rows="${s.type === 'email' ? 7 : 2}" aria-label="Step ${i + 1} text">${esc(s.body)}</textarea></li>`).join('')}</ol>
   <div class="acts noprint"><button type="button" class="btn pri" data-hssend="one">${HSI} Send to HubSpot</button>${ps.length > 1 ? `<button type="button" class="btn" data-hssend="team">Send the team (${ps.length})</button>` : ''}<button type="button" class="linkb" data-sqreset>Reset the text</button><button type="button" class="linkb" data-hsmap>HubSpot sequences</button></div>
   <p class="sub sm">Written from this project's facts. Each person goes to HubSpot with the project and these steps as contact properties, then into the HubSpot sequence for their role. Not reviewed.</p></section>`;
}
H.spr.push((p) => ({ seq: seqBlock(p) }));
const rerenderSeq = (pid) => { const el = document.querySelector(`[data-seqp="${CSS.escape(pid)}"]`), p = PJ(pid); if (el && p) { el.outerHTML = seqBlock(p); PV.enhance(document.getElementById('view')); } };
document.addEventListener('change', (e) => {
  const b = e.target.closest('[data-seqp]'); if (!b) return; const pid = b.dataset.seqp;
  if (e.target.matches('[data-sqk]')) { const c = people(PJ(pid)).find((x) => pkey(x) === e.target.value); PICK.set(pid, { k: e.target.value, role: c ? ROLEOF(c) : '' }); rerenderSeq(pid); }
  else if (e.target.matches('[data-sqr]')) { PICK.set(pid, { ...(PICK.get(pid) || {}), k: b.querySelector('[data-sqk]').value, role: e.target.value }); rerenderSeq(pid); }
});
document.addEventListener('input', (e) => { const t = e.target.closest('[data-sqi]'), b = t && t.closest('[data-seqp]'); if (!b) return; const p = PJ(b.dataset.seqp), pick = PICK.get(p.id) || {}, c = people(p).find((x) => pkey(x) === pick.k) || lead(p);
  const st = seqOf(p, c, pick.role || ROLEOF(c)); st[+t.dataset.sqi][t.dataset.sqf] = t.value; });

// ---------- 6 · Send to HubSpot ----------
// The mapping (role → sequence id; territory → sender email) is kept for the team in the shared store (kind hs-map). The enrolment
// endpoint follows HubSpot's Sequences API (POST /automation/sequences/2026-09/serviceaccounts/enrollments, body sequenceId, contactId,
// senderEmail; Sales Hub Professional seat, a connected inbox; scopes in docs/hubspot-setup.md). The path is editable in case HubSpot moves it.
const ENROL = '/automation/sequences/2026-09/serviceaccounts/enrollments';
const hsMap = () => ({ seq: {}, sender: {}, enrol: ENROL, ...(BDS.get('hs-map', 'default') || {}) });
const terrKey = (p) => p.m + ':' + (CITY(p.city).t || '');
const senderFor = (p) => { const m = hsMap().sender; return m[terrKey(p)] || m[p.m] || m.all || ''; };
const domainOf = (u) => String(u || '').replace(/^https?:\/\//, '').replace(/^www\./, '').split(/[/?#]/)[0].toLowerCase();
const firmOf = (p, c) => { for (const [, k] of p.firms || []) { const f = FIRM.get(k); if (f && X.norm2(f.n) === X.norm2(c.firm)) return f; } return null; };
const props = (p, c, st) => { const [fn, ln] = nameParts(c.name), o = { firstname: fn, lastname: ln, jobtitle: c.title || '', company: c.firm || '', bromic_project: p.n, bromic_project_url: location.href.split('#')[0] + '#/p/' + p.id,
  bromic_why_now: [wstat(p)[0], p.why].filter(Boolean).join(' · ').slice(0, 1000), bromic_opening: p.open || '', bromic_city: CITY(p.city).city };
  if (mailOf(c)) o.email = mailOf(c); if (c.phone) o.phone = c.phone;
  st.forEach((s, i) => { o[`bromic_sequence_step_${i + 1}_subject`] = s.subj; o[`bromic_sequence_step_${i + 1}_body`] = s.body; }); return o; };
const stripCustom = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => !/^bromic_/.test(k)));
async function hsJson(path, method, body) { const r = await hsCall(path, { method, body }); const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch (e) { j = { message: t }; } return { ok: r.ok, status: r.status, j }; }
async function company(c, f) {
  const d = domainOf(f && f.web), name = (f && f.n) || c.firm; if (!name) return null;
  const filt = d ? { propertyName: 'domain', operator: 'EQ', value: d } : { propertyName: 'name', operator: 'EQ', value: name };
  const s = await hsJson('/crm/v3/objects/companies/search', 'POST', { filterGroups: [{ filters: [filt] }], properties: ['name', 'domain'], limit: 1 });
  if (s.ok && s.j.results && s.j.results[0]) return s.j.results[0].id;
  const cr = await hsJson('/crm/v3/objects/companies', 'POST', { properties: { name, ...(d ? { domain: d } : {}), ...(f && f.phone ? { phone: f.phone } : {}) } });
  return cr.ok ? cr.j.id : null;
}
async function sendOne(p, c, st, role, note) {
  const k = pkey(c), em = mailOf(c); let pr = props(p, c, st), warn = '';
  const up = async (pp) => { if (em) return hsJson('/crm/v3/objects/contacts/batch/upsert', 'POST', { inputs: [{ idProperty: 'email', id: em, properties: pp }] });
    const known = hsGet(k); if (known && known.id) return hsJson('/crm/v3/objects/contacts/' + known.id, 'PATCH', { properties: pp });
    await lookup([{ k, e: '', n: c.name, f: c.firm || '' }]); const k2 = hsGet(k); if (k2 && k2.id) return hsJson('/crm/v3/objects/contacts/' + k2.id, 'PATCH', { properties: pp });
    return hsJson('/crm/v3/objects/contacts', 'POST', { properties: pp }); };
  let r = await up(pr);
  if (!r.ok && /PROPERTY_DOESNT_EXIST|does not exist/i.test(JSON.stringify(r.j || ''))) { pr = stripCustom(pr); r = await up(pr); warn = 'Sent without the project fields: create the bromic_ properties in HubSpot (docs/hubspot-setup.md).'; }
  if (!r.ok) return { ok: false, msg: `HubSpot said ${r.status}${r.j && r.j.message ? ': ' + String(r.j.message).slice(0, 140) : ''}` };
  const cid = String((r.j.results ? (r.j.results[0] || {}).id : r.j.id) || ''); if (!cid) return { ok: false, msg: 'HubSpot gave no contact id' };
  try { const co = await company(c, firmOf(p, c)); if (co) await hsJson(`/crm/v4/objects/contacts/${cid}/associations/default/companies/${co}`, 'PUT'); } catch (e) { warn += ' Company not linked.'; }
  const m = hsMap(), seq = m.seq[role], snd = senderFor(p); let enrolled = false, emsg = '';
  if (!em) emsg = 'Created without an email, so it cannot be enrolled: add the email in HubSpot.';
  else if (!seq || !snd) emsg = `No HubSpot sequence${!seq ? ' for ' + RL[role] : ''}${!snd ? (seq ? '' : ' or') + ' sender for this territory' : ''} set: open HubSpot sequences to map it.`;
  else { const e2 = await hsJson(m.enrol || ENROL, 'POST', { sequenceId: String(seq), contactId: cid, senderEmail: snd }); enrolled = e2.ok; if (!e2.ok) emsg = `Enrolment refused (${e2.status}${e2.j && e2.j.message ? ': ' + String(e2.j.message).slice(0, 120) : ''}).`; }
  BDS.put('hs-sent', k, { at: new Date().toISOString(), by: BDS.me() || '', project: p.id, role, seq: seq || '', seqName: RL[role], contactId: cid, enrolled, note: note || '' });
  BDS.put('hs', k, { ...(BDS.get('hs', k) || {}), id: cid, at: new Date().toISOString() });
  return { ok: true, enrolled, msg: [enrolled ? 'In the sequence.' : emsg, warn].filter(Boolean).join(' ') };
}
// The Send sheet: who goes, with which sequence, then each result. Without HubSpot: the connect line and a HubSpot import file.
const closeSend = () => { const o = document.getElementById('hsp'); if (o) o.remove(); };
function sheet(html) { closeSend(); const o = document.createElement('div'); o.id = 'hsp'; o.className = 'syncp'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Send to HubSpot');
  o.innerHTML = `<div class="spb hsb2"><button class="spx" data-hsx aria-label="Close">×</button>${html}</div>`; o.addEventListener('click', (e) => { if (e.target === o) closeSend(); }); document.body.appendChild(o); const f = o.querySelector('button.pri, select, input'); if (f) f.focus(); return o; }
let JOB = null; // [{ p, c, role, st }]
function openSend(job, title) {
  JOB = job; const n = job.length, noE = job.filter((x) => !mailOf(x.c)).length;
  if (!hsReady()) {
    sheet(`<div class="lbl">Send to HubSpot</div><h2>${esc(title)}</h2><p>${n} ${n === 1 ? 'person' : 'people'}.</p>${window.BZC && BZC.connectLine ? BZC.connectLine('hubspot') : '<p class="bzc-line">Connect HubSpot in Settings.</p>'}
      <p class="sub sm">Or download them as a HubSpot import file (contacts with the project and the proposed steps as columns) and import it in HubSpot.</p><div class="acts"><button type="button" class="btn" data-hscsv>Download the import file</button></div>`); return;
  }
  const roles = [...new Set(job.map((x) => x.role))];
  sheet(`<div class="lbl">Send to HubSpot</div><h2>${esc(title)}</h2>
   <p>${n} ${n === 1 ? 'person' : 'people'} · ${roles.map((r) => esc(RL[r])).join(', ')}${noE ? ` · <b>${noE}</b> without a published personal email: created in HubSpot, not enrolled` : ''}.</p>
   ${job.length > 1 ? `<label class="fc"><span>Sequence</span><select data-hsrole aria-label="Sequence for everyone"><option value="">Each person's role</option>${Object.entries(RL).map(([k, v]) => `<option value="${k}">${v} for everyone</option>`).join('')}</select></label>` : ''}
   <p class="sub sm">Each person is matched by email (else name and firm), created or updated with the company, given the project's fields and enrolled in the HubSpot sequence mapped to the role.</p>
   <div class="acts"><button type="button" class="btn pri" data-hsgo>Send ${n}</button><button type="button" class="btn" data-hsmap>HubSpot sequences</button></div><ol class="hsres" id="hsres"></ol>`);
}
async function runSend() {
  const sel = document.querySelector('[data-hsrole]'), force = sel ? sel.value : '', res = document.getElementById('hsres'), go = document.querySelector('[data-hsgo]'); if (go) { go.disabled = true; go.textContent = 'Sending…'; }
  let ok = 0, en = 0;
  for (const x of JOB) { const role = force || x.role, st = force && force !== x.role ? stepsFor(x.p, x.c, role) : x.st || stepsFor(x.p, x.c, role);
    const li = document.createElement('li'); li.innerHTML = `<b>${esc(x.c.name)}</b> <span class="t">${esc(x.p.n)}</span> <span class="hsst">sending…</span>`; res.appendChild(li);
    let r; try { r = await sendOne(x.p, x.c, st, role); } catch (e) { r = { ok: false, msg: e.code === 'not-ready' ? 'HubSpot is locked: unlock Settings.' : 'Could not reach HubSpot through the proxy.' }; }
    if (r.ok) { ok++; if (r.enrolled) en++; } li.querySelector('.hsst').textContent = r.ok ? 'Sent. ' + (r.msg || '') : r.msg; li.className = r.ok ? 'ok' : 'no'; }
  if (go) { go.textContent = `Done: ${ok} sent, ${en} in a sequence`; } paintBadges(); X.toast(`${ok} sent to HubSpot, ${en} enrolled.`);
}
function sendCsv() {
  const rows = [['First Name', 'Last Name', 'Email', 'Phone Number', 'Job Title', 'Company Name', 'Company Domain Name', 'City', 'bromic_project', 'bromic_project_url', 'bromic_why_now', 'bromic_opening', 'bromic_city', 'Sequence (role)',
    ...[1, 2, 3, 4].flatMap((i) => [`bromic_sequence_step_${i}_subject`, `bromic_sequence_step_${i}_body`])]];
  for (const x of JOB || []) { const st = x.st || stepsFor(x.p, x.c, x.role), pr = props(x.p, x.c, st), f = firmOf(x.p, x.c);
    rows.push([pr.firstname, pr.lastname, pr.email || '', pr.phone || '', pr.jobtitle, pr.company, domainOf(f && f.web), pr.bromic_city, pr.bromic_project, pr.bromic_project_url, pr.bromic_why_now, pr.bromic_opening, pr.bromic_city, RL[x.role],
      ...[0, 1, 2, 3].flatMap((i) => st[i] ? [st[i].subj, st[i].body] : ['', ''])]); }
  csvOut(`hubspot-import-${ld()}.csv`, rows); X.toast(`${rows.length - 1} people in the import file. Nothing was enrolled.`);
}
function mapSheet() {
  const m = hsMap(), g = X.geo(), ts = [];
  for (const mk of SH.markets) { if (g.m !== 'all' && g.m !== mk.id) continue; if (mk.terr.length > 1) mk.terr.forEach(([k, n]) => ts.push([mk.id + ':' + k, mk.n + ' · ' + n])); else ts.push([mk.id, mk.n]); }
  sheet(`<div class="lbl">HubSpot</div><h2>Sequences</h2><p class="sub sm">The sequence each role is enrolled in, and the HubSpot user whose connected inbox sends it in each territory. Build the sequences in HubSpot first (docs/hubspot-setup.md). Shared with the team on Sync; no keys here.</p>
   <form data-hsmapf><h3>Sequence id by role</h3><div class="hsmg">${Object.entries(RL).map(([k, n]) => `<label>${n}<input name="seq:${k}" value="${esc(m.seq[k] || '')}" inputmode="numeric" placeholder="Sequence id"></label>`).join('')}</div>
   <h3>Sender by territory</h3><div class="hsmg"><label>Everywhere else<input name="snd:all" type="email" value="${esc(m.sender.all || '')}" placeholder="name@bromic.com"></label>${ts.map(([k, n]) => `<label>${esc(n)}<input name="snd:${esc(k)}" type="email" value="${esc(m.sender[k] || '')}" placeholder="Connected inbox"></label>`).join('')}</div>
   <details><summary>Enrolment endpoint</summary><label>Path<input name="enrol" value="${esc(m.enrol || ENROL)}"></label></details>
   <div class="acts"><button class="btn pri" type="submit">Save</button></div></form>`);
}
document.addEventListener('submit', (e) => { const f = e.target.closest('form[data-hsmapf]'); if (!f) return; e.preventDefault(); const m = hsMap();
  for (const el of f.elements) { if (!el.name) continue; const v = el.value.trim(); if (el.name === 'enrol') m.enrol = v || ENROL; else { const [k, id] = [el.name.slice(0, 3), el.name.slice(4)]; const bag = k === 'seq' ? m.seq : m.sender; if (v) bag[id] = v; else delete bag[id]; } }
  BDS.put('hs-map', 'default', m); closeSend(); X.toast('Saved. Sync shares the mapping with the team.'); });
const jobFor = (p, c) => { const role = ROLEOF(c); return { p, c, role, st: null }; };
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-hsx]')) { closeSend(); return; }
  if (e.target.closest('[data-hsgo]')) { runSend(); return; }
  if (e.target.closest('[data-hscsv]')) { sendCsv(); return; }
  if (e.target.closest('[data-hsmap]')) { mapSheet(); return; }
  const s = e.target.closest('[data-hssend]'); if (s) { const b = s.closest('[data-seqp]'), p = PJ(b.dataset.seqp), pick = PICK.get(p.id) || {}, c = people(p).find((x) => pkey(x) === pick.k) || lead(p);
    if (s.dataset.hssend === 'one') { const role = pick.role || ROLEOF(c); openSend([{ p, c, role, st: seqOf(p, c, role) }], c.name); }
    else openSend(people(p).map((x) => (pkey(x) === pkey(c) ? { p, c: x, role: pick.role || ROLEOF(x), st: seqOf(p, x, pick.role || ROLEOF(x)) } : jobFor(p, x))), `The team on ${p.n}`); return; }
  const q = e.target.closest('[data-hsq]'); if (q) { const v = q.dataset.hsq, i = v.indexOf('|'), pid = v.slice(0, i), k = v.slice(i + 1), p = PJ(pid), c = p && people(p).find((x) => pkey(x) === k); if (c) openSend([jobFor(p, c)], c.name); return; }
  if (e.target.closest('[data-bulk]')) { const ks = [...document.querySelectorAll('[data-pick]:checked')].map((x) => x.dataset.pick), PEO = peopleIn(ALL.filter((p) => p.s !== 'R' && inGeo(p)));
    const job = ks.map((k) => PEO.find((o) => o.k === k)).filter(Boolean).map((o) => jobFor(o.ps[0], o.c)); if (job.length) openSend(job, `${job.length} people`); return; }
  if (e.target.closest('[data-pickall]')) { const on = e.target.closest('[data-pickall]').checked; document.querySelectorAll('[data-pick]').forEach((x) => { x.checked = on; }); bulkBar(); return; }
  if (e.target.closest('[data-pick]')) { bulkBar(); return; }
  if (e.target.closest('[data-projsend]')) { const l = X.cur().list.filter((p) => p.s !== 'R'), PEO = peopleIn(l); if (!PEO.length) { X.toast('No one is named on these projects yet.'); return; } openSend(PEO.map((o) => jobFor(o.ps[0], o.c)), `The people on ${l.length} projects`); }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSend(); });
const bulkBar = () => { const n = document.querySelectorAll('[data-pick]:checked').length, b = document.getElementById('bulkb'); if (b) { b.hidden = !n; b.querySelector('b').textContent = n; } };
H.more.push((scope, tab) => tab === 'projects' || tab === 'hot' ? `<div class="mrw"><span class="fgl">HubSpot</span><button type="button" class="btn" data-projsend>Send the people on these projects</button></div>` : '');

// ---------- 7 · Home: the market ribbon, then two blocks ----------
// The ribbon (owner, 14 Dec 2026: "on top of top 10 leads to contact have a ribbon for the market with key facts and then the link to the
// market report for that segment"): counts from the pipeline and the city's own assessment (data.js), nothing typed here.
function ribbon(gs) {
  const g = X.geo(), sg = PV.seg() === 'res' ? 'res' : 'com', segW = sg === 'res' ? 'residential' : 'commercial', rq = '?seg=' + sg;
  const l = ALL.filter((p) => segOk(p) && inGeo(p)), A = l.filter((p) => p.s !== 'R');
  const ppl = new Set(); A.forEach((p) => (p.contacts || []).forEach((c) => c.name && ppl.add(c.name.toLowerCase())));
  const pq = (o) => `#/pipe/${esc(gs)}/projects?${new URLSearchParams({ ...o, seg: sg })}`;
  const f = [[A.length, 'live projects', pq({})], [A.filter((p) => p.s === 'A').length, 'priority A', pq({ s: 'A' })], [ppl.size, 'people named', '#/people']];
  let href, label;
  if (g.m === 'all') { f.push([new Set(l.map((p) => p.m)).size, 'markets', '#/o/all' + rq]); href = '#/o/all' + rq; label = `All markets ${segW} report`; }
  else if (g.c) { const c = CITY(g.c); if (c.season) f.push([c.season, 'heat season', `#/o/${g.c}${rq}`]); href = `#/o/${g.c}${rq}`; label = `${c.city} ${segW} report`; }
  else { const cs = SH.cities.filter((c) => c.m === g.m && (!g.t || c.t === g.t) && l.some((p) => p.city === c.id)); f.push([cs.length, cs.length === 1 ? 'city researched' : 'cities researched', `#/o/${g.t ? g.m + '--' + g.t : g.m}${rq}`]); href = `#/o/${g.t ? g.m + '--' + g.t : g.m}${rq}`; label = `${X.scopeName(gs)} ${segW} report`; }
  const v = (x) => typeof x === 'number' ? x.toLocaleString() : esc(x), now = A.filter((p) => wstat(p)[1] === 'now').length;
  return { A, html: `<section class="tile t-hero" aria-label="${esc(X.scopeName(gs))} at a glance"><div><span class="lbl">${esc(X.scopeName(gs))} · ${sg === 'res' ? 'Residential' : 'Commercial'}</span></div>
   <div class="hnum hot"><b>${now.toLocaleString()}</b><span>spec windows open now: heat is being decided on these projects</span></div>
   <div class="hrow">${f.map(([n, t, h]) => `<a href="${h}"><b>${v(n)}</b>${esc(t)}</a>`).join('')}</div>
   <div><a class="btn" href="${href}">${window.BI ? BI.svg('file', 16) : ''}${esc(label)}</a></div></section>` };
}
const wf = (p) => (wstat(p)[1] === 'now' ? 1.5 : p.yr && p.yr - 1.5 <= NOW + 0.5 ? 1.2 : p.yr ? 1 : 0.8);
const sink = (k) => { const s = sentOf(k), r = hsGet(k) || BDS.get('hs', k); if (s && dAgo(s.at) < 14) return 0.2; if (r && r.last && dAgo(r.last) < 30) return 0.3; return 1; };
const whyNow = (p) => `${wstat(p)[0]}${p.why ? ' · ' + p.why : ''}`;
// One call, one row (owner, 14 Dec 2026: "cards that scan in 2 s"): rank, initials with role, the person, the project with its window
// bar, one action. The first row's Send is the screen's one flame button.
function personCard(o, i) {
  const p = o.ps[0], c = o.c, BI = window.BI;
  return `<div class="crw"><span class="rk">${i + 1}</span>
   <div class="pwho"><span class="ini ${window.BRAND ? BRAND.conf(c.status) : ''}" title="${window.BRAND ? BRAND.CONFN[BRAND.conf(c.status)] : ''}">${esc(X.ini ? X.ini(c.name) : c.name.split(/\s+/).map((x) => x[0]).slice(0, 2).join(''))}${BI ? BI.role(c.role, 14) : ''}</span><div><b>${esc(c.name)}</b><small>${[RL[o.role], c.title, c.firm].filter(Boolean).map(esc).join(' · ')}</small><div class="pcb">${slot(c)}</div></div></div>
   <div class="cpj"><a href="#/p/${p.id}" title="${esc(whyNow(p))}">${esc(p.n)}</a><span class="t">${esc(CITY(p.city).city)}${o.ps.length > 1 ? ` · +${o.ps.length - 1} more` : ''}</span>${PV.wbar(p)}</div>
   <div class="acts"><button type="button" class="btn${i === 0 ? ' pri' : ''}" data-hsq="${esc(p.id)}|${esc(o.k)}">${HSI} Send</button><a class="btn" href="#/p/${p.id}" aria-label="Open the lead report for ${esc(p.n)}">Open</a></div></div>`;
}
H.home = () => {
  PV.skiCheck(); const gs = X.geoScope(), A = ALL.filter((p) => p.s !== 'R' && segOk(p) && inGeo(p));
  const PEO = peopleIn(A).map((o) => ({ ...o, r: score(o.ps[0]) * wf(o.ps[0]) * sink(o.k) })).sort((a, b) => b.r - a.r);
  const seen = new Set(), top = []; for (const o of PEO) { if (seen.has(o.ps[0].id) && PEO.length > 20) continue; seen.add(o.ps[0].id); top.push(o); if (top.length === 10) break; }
  const wk = new Date(Date.now() - 7 * DAY).toISOString().slice(0, 10), nw = ALL.filter((p) => segOk(p) && inGeo(p) && ((p.da && p.da >= wk) || (p.ch && p.ch.d >= wk))).sort((a, b) => score(b) - score(a));
  const nm = esc(X.scopeName(gs)), sg = PV.seg() === 'res' ? 'res' : 'com', rb = ribbon(gs), BI = window.BI;
  const wc = A.filter((p) => p.wc).length, nobody = A.filter((p) => !(p.contacts || []).length).length;
  const stat = (n, t, href, hot, ic) => `<a class="tile t-stat" href="${href}"><span class="lbl">${BI ? BI.svg(ic, 14) : ''} ${t[0]}</span><div class="hnum${hot ? ' hot' : ''}"><b>${n.toLocaleString()}</b><span>${t[1]}</span></div><span class="go">${t[2]} ${BI ? BI.svg('arrow', 14) : '→'}</span></a>`;
  return `<div class="bento home">${rb.html}
   <div class="tile t-stack">${stat(wc, ['Closing', 'spec windows closing', 'Open the hot list'], `#/pipe/${esc(gs)}/projects?s=wc&seg=${sg}`, true, 'flame')}${stat(nobody, ['To research', 'live projects with no one named yet', 'Find the design team'], `#/pipe/${esc(gs)}/projects?np=1&seg=${sg}`, false, 'search')}</div>
   <section class="tile t-calls" id="next"><div class="tth"><div><div class="lbl">${nm}</div><h2>Your next 10 people to contact</h2></div><a class="btn" href="#/people">Everyone</a></div>
   ${top.length ? `<div class="calls">${top.map(personCard).join('')}</div>` : `<p class="empty">No one is named on a project in ${nm} yet. <a href="#/pipe/${esc(gs)}/projects?np=1">Projects that need a person →</a></p>`}
   <p class="sub sm">Best first: project score × how open the spec window is. People already in HubSpot with a recent touch, or sent in the last two weeks, sink.</p></section>
   <section class="tile t-new" id="new"><div class="tth"><div><div class="lbl">${nm}</div><h2>New this week</h2></div></div>
   ${nw.length ? `<div class="nlist">${nw.slice(0, 8).map((p) => `<a href="#/p/${p.id}"><span>${esc(CITY(p.city).city)}${p.ch ? ' · changed' : ' · new'}</span><b>${esc(p.n)}</b></a>`).join('')}</div>${nw.length > 8 ? `<a class="go" href="#/pipe/${esc(gs)}/projects?o=da">${nw.length - 8} more ${BI ? BI.svg('arrow', 14) : '→'}</a>` : ''}`
     : `<p class="sub">Nothing new or changed in ${nm} in the last seven days. <a href="#/pipe/${esc(gs)}/projects?o=da">Projects by date researched</a></p>`}</section>
   ${X.geo().m === 'all' && window.SHX && SHX.worldBlock ? `<section class="tile" id="world"><div class="tth"><div><div class="lbl">All markets</div><h2>Markets</h2></div><a class="btn" href="#/o/all">Report</a></div>${SHX.worldBlock('home')}</section>` : ''}
  </div>
  <p class="note">Research from public sources, Dec 2026: check before use. HubSpot is the record of every call and email. Not reviewed.</p>`;
};

// ---------- 8 · People (#/people): one list per territory ----------
let PN = 200;
PV.people = (qs) => {
  const u = new URLSearchParams(qs || ''), rf = u.get('r') || '', af = u.get('a') === '1', q = (u.get('q') || '').toLowerCase(), gs = X.geoScope();
  const A = ALL.filter((p) => p.s !== 'R' && segOk(p) && inGeo(p) && (!af || p.s === 'A'));
  let PEO = peopleIn(A).filter((o) => (!rf || o.role === rf) && (!q || [o.c.name, o.c.title, o.c.firm, o.ps[0].n].join(' ').toLowerCase().includes(q))).sort((a, b) => score(b.ps[0]) - score(a.ps[0]));
  const nAll = PEO.length; PEO = PEO.slice(0, PN);
  const groups = new Map(); for (const o of PEO) { const p = o.ps[0], mk = M(p.m) || { n: p.m, terr: [] }, t = mk.terr.find((x) => x[0] === CITY(p.city).t), k = mk.n + (mk.terr.length > 1 && t ? ' · ' + t[1] : ''); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(o); }
  const qh = (ch) => { const v = new URLSearchParams(qs || ''); for (const [k, x] of Object.entries(ch)) { if (x) v.set(k, x); else v.delete(k); } const s = v.toString(); return '#/people' + (s ? '?' + s : ''); };
  const qv = (o) => !window.BRAND ? '' : BRAND.qvSet('person:' + o.k, `<div class="lbl">${esc(RL[o.role] || '')}</div><h2 class="qvh">${esc(o.c.name)}</h2><p class="sub">${esc([o.c.title, o.c.firm].filter(Boolean).join(' · '))} ${PV.ev(o.c.status)}</p>
    ${slot(o.c)}<h3>${o.ps.length} project${o.ps.length === 1 ? '' : 's'}</h3><div class="qvps">${o.ps.map((q) => `<a class="qvpj" href="#/p/${q.id}"><b>${esc(q.n)}</b><span class="t">${esc(CITY(q.city).city)} · ${esc(q.ph || '')} · ${esc(q.s)}</span>${PV.wbar ? PV.wbar(q) : ''}</a>`).join('')}</div>
    <div class="qva"><button type="button" class="btn pri" data-hsq="${esc(o.ps[0].id)}|${esc(o.k)}">Send to HubSpot</button><a class="btn" href="#/p/${o.ps[0].id}">Open lead</a></div><p class="note">Named from published sources, work details only. Not reviewed.</p>`);
  const row = (o) => { const p = o.ps[0]; return `<tr><td class="ck"><input type="checkbox" data-pick="${esc(o.k)}" aria-label="Pick ${esc(o.c.name)}"></td><td><button type="button" class="qvn" data-qv="${esc(qv(o))}" aria-label="Quick view: ${esc(o.c.name)}"><b>${esc(o.c.name)}</b></button> ${PV.ev(o.c.status)}<div class="t">${esc(o.c.title || '')}</div></td><td>${esc(RL[o.role])}</td><td>${esc(o.c.firm || '')}</td>
    <td><a href="#/p/${p.id}">${esc(p.n)}</a>${o.ps.length > 1 ? ` <span class="t">+${o.ps.length - 1}</span>` : ''}<div class="t">${esc(CITY(p.city).city)} · ${esc(p.s)}</div></td><td>${slot(o.c)}</td><td><button type="button" class="btn" data-hsq="${esc(p.id)}|${esc(o.k)}">Send</button></td></tr>`; };
  return `<div class="crumbs">${homeBtn}</div><div class="head"><div><div class="lbl">People · ${esc(X.scopeName(gs))}</div><h1 style="font-size:clamp(32px,4vw,48px)">People</h1><div class="sub">Everyone named on a live project here, best project first. Tick several and send them to HubSpot with one sequence.</div></div><div class="hnum ppl"><b>${nAll.toLocaleString()}</b><span>${nAll === 1 ? 'person' : 'people'} named on live projects</span></div><div class="phr"><a class="btn" href="${esc(PV.netHref(gs))}">Who works with whom →</a><button type="button" class="btn" data-hsmap>HubSpot sequences</button></div></div>
  <div class="fbar pfb">${q ? `<a class="cat" aria-pressed="true" href="${qh({ q: '' })}">“${esc(u.get('q'))}” ×</a>` : ''}
   <span class="cats">${[['', 'All roles'], ...Object.entries(RL)].map(([k, n]) => `<a class="cat" href="${qh({ r: k })}" aria-pressed="${rf === k}">${n}</a>`).join('')}</span>
   <a class="cat" href="${qh({ a: af ? '' : '1' })}" aria-pressed="${af}">Priority A projects only</a></div>
  ${hsReady() ? '' : `<div class="hsoff">${window.BZC && BZC.connectLine ? BZC.connectLine('hubspot') : '<p class="bzc-line">Connect HubSpot in Settings.</p>'}</div>`}
  <div class="bulk" id="bulkb" hidden><span><b>0</b> picked</span><button type="button" class="btn pri" data-bulk>${HSI} Send to HubSpot</button></div>
  ${nAll > PEO.length ? `<p class="cnt">Showing the first ${PEO.length}</p>` : ''}
  ${PEO.length ? [...groups.entries()].map(([k, l]) => `<section class="pgrp"><h2>${esc(k)} <small>${l.length}</small></h2><div class="tw stk"><table class="ros ptb nosort"><thead><tr><th class="ck"><input type="checkbox" data-pickall aria-label="Pick all in ${esc(k)}"></th><th>Name</th><th>Role</th><th>Firm</th><th>Projects</th><th>HubSpot</th><th></th></tr></thead><tbody>${l.map(row).join('')}</tbody></table></div></section>`).join('')
    : `<p class="empty">No one named here yet. <a href="#/pipe/${esc(gs)}/projects?np=1">Projects that need a person →</a></p>`}
  ${nAll > PEO.length ? `<p class="note" style="text-align:center"><button class="btn" data-pplmore>Show ${Math.min(200, nAll - PEO.length)} more</button></p>` : ''}
  <p class="note">Named from published sources, work details only, each linked on the lead report. Not reviewed.</p>`;
};
document.addEventListener('click', (e) => { if (e.target.closest('[data-pplmore]')) { PN += 200; X.rr(); } });
let PQT = 0;
document.addEventListener('input', (e) => { if (e.target.id !== 'peq') return; clearTimeout(PQT); const v = e.target.value; PQT = setTimeout(() => { const u = new URLSearchParams((location.hash.split('?')[1]) || ''); if (v) u.set('q', v); else u.delete('q'); history.replaceState(null, '', '#/people' + (u.toString() ? '?' + u : '')); X.rr(); const n = document.getElementById('peq'); if (n) { n.focus(); n.setSelectionRange(v.length, v.length); } }, 250); });

// ---------- 9 · Research coverage (#/mgr): per territory and city ----------
function stale(p) { if (p.s === 'R') return false; if (p.yr && p.yr < NOW && !/open/i.test(p.ph)) return true; const ds = (p.src || []).map(X.urlDate).filter((d) => d != null); return ds.length > 0 && ds.length === (p.src || []).length && ds.every((d) => X.NM - d > 12); }
PV.coverage = () => {
  const gs = X.geoScope(), l = ALL.filter((p) => X.inScopeM(p, gs));
  const hsPct = (ps) => { const lp = ps.map(lead).filter(Boolean); if (!lp.length) return '–'; const known = lp.map((c) => BDS.get('hs', pkey(c))).filter((r) => r && r.at); if (!known.length) return '–'; return Math.round(known.filter((r) => r.id).length / lp.length * 100) + '%'; };
  const rowsOf = (key) => { const m = new Map(); for (const p of l) { const k = key(p); if (!m.has(k)) m.set(k, []); m.get(k).push(p); } return [...m.entries()].sort((a, b) => b[1].length - a[1].length); };
  const stat = (ps) => { const A = ps.filter((p) => p.s !== 'R'); return { n: ps.length, a: A.length, ppl: A.length ? Math.round(A.filter((p) => (p.contacts || []).length).length / A.length * 100) : 0, hs: hsPct(A), st: ps.filter(stale).length, last: ps.map((p) => p.da).filter(Boolean).sort().pop() || '' }; };
  const tName = (k) => { const [m, t] = k.split(':'), mk = M(m) || { n: m, terr: [] }; const x = mk.terr.find((y) => y[0] === t); return mk.n + (mk.terr.length > 1 && x ? ' · ' + x[1] : ''); };
  const tab = (rows, first, href) => `<div class="tw"><table class="ros lt"><thead><tr><th>${first}</th><th>Projects</th><th>Active</th><th>With a named person</th><th>Already in HubSpot</th><th>Stale research</th><th>Last added</th></tr></thead><tbody>${rows.map(([k, ps]) => { const s = stat(ps); return `<tr><td>${href(k)}</td><td>${s.n}</td><td>${s.a}</td><td data-v="${s.ppl}"><span class="pbar"><i style="width:${s.ppl}%"></i></span>${s.ppl}%</td><td>${s.hs}</td><td>${s.st || ''}</td><td data-v="${s.last}">${esc(X.daTxt(s.last))}</td></tr>`; }).join('')}</tbody></table></div>`;
  const T = rowsOf((p) => p.m + ':' + (CITY(p.city).t || '')), C = rowsOf((p) => p.city), s = stat(l);
  return `<div class="crumbs">${homeBtn}</div><div class="head"><div><div class="lbl">Research coverage · ${esc(X.scopeName(gs))}</div><h1 style="font-size:clamp(32px,4vw,48px)">Research Coverage</h1><div class="sub">How well each territory and city is researched, and how much of it is already in HubSpot. Calls, owners and results are in HubSpot.</div></div>
   <div class="phr">${hsReady() ? '<button type="button" class="btn" data-covlook>Check the lead people in HubSpot</button>' : ''}</div></div>
  <div class="kstrip"><div><b>${s.n.toLocaleString()}</b><span>projects</span></div><div><b>${s.ppl}%</b><span>active with a named person</span></div><div><b>${s.hs}</b><span>lead person in HubSpot</span></div><div><b>${s.st}</b><span>stale</span></div></div>
  ${hsReady() ? '' : `<div class="hsoff">${window.BZC && BZC.connectLine ? BZC.connectLine('hubspot') : '<p class="bzc-line">Connect HubSpot in Settings.</p>'}</div>`}
  <section class="sg"><h3>Coverage by territory <span class="l">three rings</span></h3><div class="rings">${T.map(([k, ps]) => { const st = stat(ps), fr = st.n ? Math.round((st.n - st.st) / st.n * 100) : 0, hs = /%$/.test(st.hs) ? parseInt(st.hs, 10) : null;
      const R = [[fr, 'fresh'], [st.ppl, 'ppl'], [hs, 'hs']], ring = (v, r, c) => { const L = 2 * Math.PI * r; return `<circle r="${r}" class="rbg"/>${v == null ? '' : `<circle r="${r}" class="rv ${c}" stroke-dasharray="${(L * v / 100).toFixed(1)} ${L.toFixed(1)}"/>`}`; };
      return `<a class="ring" href="#/pipe/${esc(k.endsWith(':') ? k.slice(0, -1) : k)}/hot"><svg viewBox="-50 -50 100 100" aria-hidden="true"><g transform="rotate(-90)">${R.map(([v, c], i) => ring(v, 42 - i * 11, c)).join('')}</g></svg><div><b>${esc(tName(k))}</b><span><i class="fresh"></i>${fr}% research fresh</span><span><i class="ppl"></i>${st.ppl}% with a named person</span><span><i class="hs"></i>${hs == null ? 'HubSpot: not checked' : hs + '% in HubSpot'}</span><small>${st.n.toLocaleString()} projects</small></div></a>`; }).join('')}</div></section>
  <section class="sg"><h3>By territory <span class="l">${T.length}</span></h3>${tab(T, 'Territory', (k) => `<a href="#/pipe/${esc(k.endsWith(':') ? k.slice(0, -1) : k)}/hot">${esc(tName(k))}</a>`)}</section>
  <section class="sg"><h3>By city <span class="l">${C.length}</span></h3>${tab(C, 'City', (k) => `<a href="#/pipe/${esc(k)}/hot">${esc(CITY(k).city)}</a>`)}</section>
  <p class="note">Already in HubSpot: of the active projects' call-first people, the share HubSpot knows, from look-ups in the last day ("–" until they are checked). Stale: a published opening date that has passed while the project is not marked opened, or every source dated more than 12 months ago. Not reviewed.</p>`;
};
document.addEventListener('click', async (e) => { const b = e.target.closest('[data-covlook]'); if (!b) return; b.disabled = true; b.textContent = 'Checking…';
  const l = ALL.filter((p) => p.s !== 'R' && X.inScopeM(p, X.geoScope())).map(lead).filter(Boolean).filter((c) => !hsGet(pkey(c))).slice(0, 500);
  const n = await lookup([...new Map(l.map((c) => [pkey(c), { k: pkey(c), e: mailOf(c), n: c.name, f: c.firm || '' }])).values()]).catch(() => 0); X.toast(`${n} people checked in HubSpot.`); X.rr(); });

// ---------- 10 · Alerts as a filter ----------
if (ALL.some((p) => p.ch)) H.filters.push({ key: 'chg', label: 'Changed', more: true, chips: [['1', 'Since the last research']], test: (p) => !!p.ch });

// ---------- 11 · Sizing & proposal (#/p/<id>/proposal), from the lead report's one button ----------
let PRICES = null, PRL = false;
const loadPrices = () => { if (PRICES || PRL) return; PRL = true; fetch('tools/prices.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : {})).then((j) => { PRICES = j || {}; X.rr(); }).catch(() => { PRICES = {}; X.rr(); }); };
const HEAT = ['tungsten-select-2000', 'tungsten-select-3000', 'tungsten-select-4000', 'tungsten-select-6000', 'tungsten-coastal-4000', 'tungsten-coastal-6000', 'tungsten-s1-2000', 'tungsten-s1-3000', 'tungsten-s1-4000', 'tungsten-s1-6000', 'platinum-electric-2300', 'platinum-electric-3400', 'platinum-electric-4500', 'eclipse-electric-2900'];
const CTLS = ['affinity-dimmer', 'affinity-dimmer-2ch', 'affinity-dimmer-5ch', 'affinity-onoff', 'affinity-onoff-2ch', 'affinity-onoff-5ch', 'affinity-eclipse', 'affinity-eclipse-5ch'];
const isEcl = (k) => /^eclipse/.test(k), ctlOk = (h, c) => isEcl(h) === /eclipse/.test(c);
// The Hub's calculation model (templates/calculation-model.md): covered or partly covered zones Tungsten Smart-Heat Electric 4000W
// (130 ft²), open zones Platinum Smart-Heat Electric 4500W (143 ft²).
const COV = { 'tungsten-select-4000': 130, 'tungsten-s1-4000': 130, 'platinum-electric-4500': 143 };
const PROP = new Map();
function propOf(p) {
  if (PROP.has(p.id)) return PROP.get(p.id);
  const pm = (PRICES || {})[p.m] || { items: {} }, tung = pm.items['tungsten-select-4000'] || !pm.items['tungsten-s1-4000'] ? 'tungsten-select-4000' : 'tungsten-s1-4000';
  let z;
  if (p.hp && (p.hp.zones || []).length) z = p.hp.zones.map((q) => { const it = q.items || [], h = it.find((x) => !/^affinity/.test(x.key)), c = it.find((x) => /^affinity/.test(x.key));
    return { label: q.label, area: q.area_m2 || '', cover: q.cover || 'partly', h: h ? h.key : tung, q: h ? h.qty : 0, c: c ? c.key : (h && isEcl(h.key) ? 'affinity-eclipse' : 'affinity-dimmer'), cq: c ? c.qty : 1, from: 'plan', extra: it.filter((x) => x !== h && x !== c) }; });
  else z = (p.zones.length ? p.zones : [{ label: 'Outdoor area', cover: 'partly' }]).map((q) => ({ label: q.label, area: q.area || '', cover: q.cover || 'partly', h: q.cover === 'open' ? 'platinum-electric-4500' : tung, q: 0, c: 'affinity-dimmer', cq: 1, from: 'zone', extra: [] }));
  z.forEach((q) => { if (!q.q && q.area) q.q = sizeQ(p, q); });
  const o = { z }; PROP.set(p.id, o); return o;
}
function sizeQ(p, q) { const cov = COV[q.h], a = +q.area; if (!cov || !a) return q.q || 0; const cl = (CLIM[CITY(p.city).clim || 'cool'] || CLIM.cool)[1], cf = (COVER[q.cover] || COVER.partly)[1]; return Math.ceil(a * 10.7639 / (cov * cf * cl)); }
function proposal(id) {
  const p = PJ(id); if (!p) return `<div class="crumbs">${homeBtn}</div><p class="empty">Project not found.</p>`;
  if (!PRICES) { loadPrices(); return `<div class="crumbs">${homeBtn}</div><p class="empty">Loading the price list…</p>`; }
  const pm = PRICES[p.m] || null, o = propOf(p), r = reach(p), me = BDS.me(), cl = CLIM[CITY(p.city).clim || 'cool'] || CLIM.cool;
  // Where a market lists no Series II Tungsten yet, the line is priced at its Series I model, as the heater plans are, and says so.
  const pr = (k) => { const it = (pm && pm.items) || {}, s1 = (k.match(/^tungsten-(?:select|coastal)-(\d+)$/) || [])[1]; return it[k] && it[k].price ? it[k] : s1 && it['tungsten-s1-' + s1] && it['tungsten-s1-' + s1].price ? { ...it['tungsten-s1-' + s1], sub: true } : null; };
  let nSub = 0;
  const opt = (l, cur) => [...new Set([cur, ...l])].map((k) => `<option value="${k}" ${k === cur ? 'selected' : ''}>${esc(KEYN(k))}</option>`).join('');
  let tot = 0, nUn = 0; const used = new Set();
  const cell = (k, q) => { const x = pr(k); if (!x || !q) { if (q) nUn++; return `<td class="num" data-l="Each">${q ? '<span class="t">Price on request</span>' : ''}</td><td class="num" data-l="Line">–</td>`; } used.add(x.sub ? k.replace(/-(select|coastal)-/, '-s1-') : k); if (x.sub) nSub++; tot += x.price * q; return `<td class="num" data-l="Each">${money(pm, x.price)}${x.sub ? '<sup>*</sup>' : ''}</td><td class="num" data-l="Line">${money(pm, x.price * q)}</td>`; };
  const rows = o.z.map((q, i) => `<tbody class="pz"><tr class="zh"><td colspan="5"><b>${'ABCDEFGHIJ'[i] || i + 1} · ${esc(q.label)}</b> <span class="t">${esc((COVER[q.cover] || COVER.partly)[0].toLowerCase())}${q.from === 'plan' ? ' · from the heater plan read from its drawings' : ''}</span>
     <label class="noprint pza">Area <input type="number" min="0" step="1" value="${esc(q.area)}" data-pz="${i}" data-pf="area" aria-label="Area in square metres"> m²</label><span class="onlyprint t">${q.area ? esc(q.area) + ' m²' : ''}</span></td></tr>
    <tr><td data-l="Item"><select class="noprint" data-pz="${i}" data-pf="h" aria-label="Heater">${opt(HEAT, q.h)}</select><span class="onlyprint">${esc(KEYN(q.h))}</span></td><td class="num" data-l="Qty"><input type="number" min="0" value="${q.q || 0}" data-pz="${i}" data-pf="q" aria-label="Heaters"></td>${cell(q.h, +q.q)}</tr>
    ${(q.extra || []).map((x) => `<tr><td data-l="Item">${esc(KEYN(x.key))}</td><td class="num" data-l="Qty">${x.qty}</td>${cell(x.key, x.qty)}</tr>`).join('')}
    <tr><td data-l="Item"><select class="noprint" data-pz="${i}" data-pf="c" aria-label="Controller">${opt(CTLS.filter((c) => ctlOk(q.h, c)), q.c)}</select><span class="onlyprint">${esc(KEYN(q.c))}</span></td><td class="num" data-l="Qty"><input type="number" min="1" value="${q.cq || 1}" data-pz="${i}" data-pf="cq" aria-label="Controllers"></td>${cell(q.c, +q.cq || 1)}</tr></tbody>`).join('');
  const notes = [...used].map((k) => pr(k)).filter(Boolean).filter((x, i, a) => a.findIndex((y) => y.seller === x.seller && y.seen === x.seen) === i);
  const nH = o.z.reduce((n, q) => n + (+q.q || 0) + (q.extra || []).filter((x) => !/^affinity/.test(x.key)).reduce((m, x) => m + x.qty, 0), 0);
  return `<div class="crumbs noprint">${homeBtn}<a class="btn" href="#/p/${p.id}">← Lead report</a><span class="sp"></span><button class="btn pri" onclick="print()">${IC.print} Print or PDF</button></div>
  <article class="prop"><div class="proph"><img src="../../images/portfolio/bromic-logo.png" alt="Bromic Heating" class="plogo"><div><div class="lbl">Heating proposal · draft · ${esc(X.daTxt(ld()))}</div><h1>${esc(p.n)}</h1><div class="sub">${esc(p.a || CITY(p.city).city)}</div>
   <p class="sub sm">${r.c ? `For ${esc(r.c.name)}${r.c.firm ? ', ' + esc(r.c.firm) : ''}` : r.firm ? `For ${esc(r.firm.n)}` : ''}${me ? ` · prepared by ${esc(me)}, Bromic Heating` : ''}</p></div></div>
  <p class="noprint sub sm">Built from the lead report's spaces${p.hp ? ' and the heater plan read from the public drawings' : ''}. Change a model or a quantity; an area sizes the default heater by the Hub's calculation model (area ÷ (coverage × cover × climate, ${esc(cl[0].toLowerCase())} ${cl[1]})). Changes stay on this page until you leave it.</p>
  <div class="tw"><table class="ptab nosort nocard"><thead><tr><th>Item</th><th class="num">Qty</th><th class="num">List price each</th><th class="num">Line</th></tr></thead>${rows}
   <tbody><tr><td data-l="Item">Bromic Smart-Heat app <span class="t">· with compatible Affinity controls</span></td><td class="num" data-l="Qty">–</td><td class="num" data-l="Each">–</td><td class="num" data-l="Line">–</td></tr></tbody>
   <tfoot><tr><td><b>${nH} heaters · ${o.z.length} zone${o.z.length === 1 ? '' : 's'}</b></td><td></td><td class="num">${tot ? 'Total at list' : ''}</td><td class="num"><b>${tot ? money(pm, tot) : 'Price on request'}</b></td></tr></tfoot></table></div>
  ${nSub ? '<p class="sub sm"><sup>*</sup> Priced at the local Series I model; Series II is not listed in this market yet.</p>' : ''}
  ${nUn ? `<p class="sub sm">${nUn} line${nUn === 1 ? ' has' : 's have'} no published list price in ${esc((M(p.m) || {}).n || 'this market')}: price on request${tot ? '; the total covers the priced lines only' : ''}.</p>` : ''}
  <div class="pnote"><p><b>Controls.</b> Every zone runs on its Affinity Smart-Heat controller (the Affinity Eclipse controller for Eclipse) with the Bromic Smart-Heat app. Wi-Fi and app features need compatible Affinity controls, sold separately. Channel loads, circuits and the local disconnecting means your electrician provides where the electrical code requires it are confirmed with the electrician.</p>
   <p><b>Prices.</b> ${pm ? `List prices in ${esc(pm.cur)}, ${esc(pm.tax || '')}, as published${notes.length ? ': ' + notes.map((x) => `${esc(x.seller)} (seen ${esc(x.seen)})`).join('; ') : ''}. List or retail prices, not project pricing: Bromic or your dealer quotes the project.` : 'No published list prices for this market in our data: price on request from Bromic.'}</p>
   <p><b>Sizing.</b> An estimate from public information${p.hp ? ' and drawings' : ''}: confirm areas, mounting heights and loads with the design team. Installation by a licensed electrician to local code.</p></div>
  <p class="note noprint">A draft for discussion, not a quotation. Not reviewed.</p></article>`;
}
const spr0 = PV.spr;
PV.spr = (id) => ((location.hash.split('?')[0].split('/')[3] === 'proposal') ? proposal(id) : spr0(id));
document.addEventListener('change', (e) => { const t = e.target.closest('[data-pz]'); if (!t) return; const id = location.hash.split('?')[0].split('/')[2], p = PJ(id); if (!p) return;
  const q = propOf(p).z[+t.dataset.pz], f = t.dataset.pf; if (!q) return;
  if (f === 'area') { q.area = t.value; q.q = sizeQ(p, { ...q, q: 0 }) || q.q; }
  else if (f === 'h') { q.h = t.value; if (!ctlOk(q.h, q.c)) q.c = isEcl(q.h) ? 'affinity-eclipse' : 'affinity-dimmer'; if (q.area && COV[q.h]) q.q = sizeQ(p, { ...q, q: 0 }); }
  else if (f === 'c') q.c = t.value; else q[f] = Math.max(0, +t.value || 0);
  X.rr(); });

// Exposed for tests and the coordinator.
PV.hs = { lookup, sendOne, stepsFor, peopleIn, pkey, ROLEOF, hsMap, ENROL };
})();
