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
const PJ = (id) => ALL.find((p) => p.id === id);
const FIRM = new Map(P.firms.map((f) => [f.k, f]));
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

// ---------- tracker (this browser only) ----------
const STAGES = ['New', 'Contacted', 'Meeting held', 'Layout sent', 'Specified', 'Won', 'Lost'];
// The tracker lives in the shared store (store.js, kind 'tracker'): kept here at once, merged into the team file on Sync.
const T0 = { stage: 'New', next: '', due: '', note: '' };
const tload = () => (window.BDS ? BDS.map('tracker') : {});
const trk = (id) => ({ ...T0, ...((window.BDS && BDS.get('tracker', id)) || {}) });
const tset = (id, f, v) => { if (window.BDS) BDS.put('tracker', id, { ...trk(id), [f]: v }); };
// Extension points for the next phase (daily call list, activity, proposals, meeting prep, owners): each returns HTML or nothing.
//   homeCalls(mk) replaces Home's "My calls today" body · home[] adds blocks to Home's glance · spr[] fn(p) → { call, why, zones, team, sources }
//   adds to a lead report's sections · firm[] fn(f) → HTML on a firm page · cardAction(p, reach) → the card's one action · filters[] { key, label,
//   chips: [[value, label]], test(p, value) } adds a chip group to every pipeline tab (kept in the URL as ?<key>=) · updated(p) → ISO date of our
//   last touch, for "Last updated" sorts.
const H = { homeCalls: null, home: [], spr: [], firm: [], cardAction: null, filters: [], updated: null, more: [], person: null, tag: null };
//   more[] fn(scope, tab) → HTML inside the filter bar's More · person(c) → HTML under a person (our last touch) · tag(p) → a chip on the card
const stageSel = (id) => `<select class="stg" data-trk="${id}" data-f="stage" aria-label="Stage">${STAGES.map((s) => `<option ${trk(id).stage === s ? 'selected' : ''}>${s}</option>`).join('')}</select>`;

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
const oppChip = (p) => { const o = oppOf(p); return o ? `<span class="t-opp" title="Estimated opportunity at local list prices: ${o.heaters} heaters with controls">${money(o, o.total)}</span>` : ''; };
// The project's own drawing with the heat plan drawn on it: zones outlined, each heater at its mounting point with its coverage.
const ZC = ['#EF4123', '#E8A33D', '#2F7FBF', '#4C9A5B', '#8E5BB5', '#C2477A'];
function planSvg(p, h, sh, si) {
  const W = sh.w, H = sh.h, id = `pl${si}`, n = sh.heaters.length;
  return `<figure class="plan prt"><div class="planbox"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(sh.title)} with ${n} proposed heaters marked">
   <defs><radialGradient id="${id}g"><stop offset="0" stop-color="#EF4123" stop-opacity=".42"/><stop offset=".7" stop-color="#EF4123" stop-opacity=".16"/><stop offset="1" stop-color="#EF4123" stop-opacity="0"/></radialGradient></defs>
   <image href="${esc(sh.img)}" x="0" y="0" width="${W}" height="${H}"/>
   ${sh.zones.map((z) => `<polygon points="${z.poly.map(([x, y]) => `${(x * W).toFixed(1)},${(y * H).toFixed(1)}`).join(' ')}" fill="${ZC[z.z % 6]}" fill-opacity=".08" stroke="${ZC[z.z % 6]}" stroke-width="${W / 400}" stroke-dasharray="${W / 120} ${W / 200}"/>`).join('')}
   ${sh.heaters.map((q) => `<circle cx="${q.x * W}" cy="${q.y * H}" r="${q.r * W}" fill="url(#${id}g)"/>`).join('')}
   ${sh.heaters.map((q, i) => { const s = W / 90, x = q.x * W, y = q.y * H; return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${q.rot})"><rect x="${-s * 1.6}" y="${-s * .45}" width="${s * 3.2}" height="${s * .9}" rx="${s * .2}" fill="#1b1b1b" stroke="#fff" stroke-width="${s * .15}"/><rect x="${-s * 1.3}" y="${-s * .2}" width="${s * 2.6}" height="${s * .4}" fill="#EF4123"/></g><text x="${x.toFixed(1)}" y="${(y - s * 1.1).toFixed(1)}" text-anchor="middle" font-size="${s * 1.1}" font-weight="700" fill="#1b1b1b" stroke="#fff" stroke-width="${s * .25}" paint-order="stroke">${i + 1}</text><title>Heater ${i + 1}: ${esc(KEYN(q.key))}${h.zones[q.z] ? ' · ' + esc(h.zones[q.z].label) : ''}</title>`; }).join('')}
  </svg></div><figcaption><b>${esc(sh.title)}</b> · ${n} heaters proposed${sh.scale === 'estimated' ? ' · coverage drawn to an estimated scale' : ' · coverage drawn to the sheet scale'}<br><span class="t">Drawing: ${esc(sh.credit || 'project team')}, from the public record${sh.page ? ', page ' + sh.page : ''} ${sh.src ? lnk(sh.src) : ''}. Heat plan drawn by Bromic on the public drawing for discussion with this project's design team; not a construction document.</span>
  <div class="plk">${h.zones.map((z, i) => sh.heaters.some((q) => q.z === i) ? `<span><i style="border-color:${ZC[i % 6]}"></i>${esc(z.label)}: ${sh.heaters.filter((q) => q.z === i).length}</span>` : '').join('')}</div></figcaption></figure>`;
}
function hpSec(p) {
  const h = p.hp;
  if (!h) return `<section class="sg"><h3>Heater plan and opportunity</h3><p class="sub" style="font-size:14px">${(p.plans || []).length ? 'The public plans are listed under Plans in the public domain; they have not been read into a heater plan yet.' : 'No floor plans are public yet. Ask the architect for the outdoor level plans and sections; the heater plan follows from them.'}</p></section>`;
  const o = h.opp || {}, cf = { high: 'ok', medium: 'nur', low: 'wat' }[h.confidence] || 'wat';
  const line = (it) => { const pr = o.lines && o.lines.find((l) => l.key === it.key); return `<li><b>${it.qty} ×</b> ${esc(KEYN(it.key))}${pr && pr.price ? ` <span class="t">· ${money(o, pr.price)} each = ${money(o, pr.price * it.qty)}${pr.sub ? ' (priced at the local Series I model; Series II not listed here yet)' : ''}</span>` : ''}</li>`; };
  return `<section class="sg"><h3>Heater plan and opportunity <span class="l">from the ${esc(h.basis === 'description' ? 'published description' : h.basis || 'plans')}</span></h3>
   ${o.total ? `<div class="oppb"><div><div class="lbl">Estimated opportunity</div><b>${money(o, o.total)}</b><span class="t">${esc(o.cur)} at local list prices${o.tax ? ', ' + esc(o.tax) : ''}</span></div><div><div class="lbl">Heaters</div><b>${o.heaters}</b><span class="t">${o.kw ? o.kw + ' kW electric' : ''}${o.gas ? (o.kw ? ' · ' : '') + o.gas + ' gas' : ''}</span></div><div><div class="lbl">Controllers</div><b>${o.ctl}</b><span class="t">Affinity, one channel a zone</span></div></div>` : ''}
   ${(h.sheets || []).length ? `<p class="plnote noprint">${IC.print} The project's own drawing${h.sheets.length > 1 ? 's' : ''} with this heat plan drawn on ${h.sheets.length > 1 ? 'them prints' : 'it prints'} with the report: <button class="btn" onclick="print()">Print or PDF</button> and send it to the design team.</p>` : ''}
   ${(h.sheets || []).map((sh, si) => planSvg(p, h, sh, si)).join('')}
   <div class="hpz">${(h.zones || []).map((z, i) => `<div class="zrow"><div class="zk2">${'ABCDEFGHIJ'[i] || i + 1}</div><div><b>${esc(z.label)}</b> <span class="t">· ${esc(z.size || '')}${z.area_m2 ? ` · ${z.area_m2} m²` : ''}${z.est ? ' (estimate)' : ''} · ${esc((COVER[z.cover] || ['', 0])[0].toLowerCase())}${z.mount ? ' · ' + esc(z.mount) : ''}</span>
     <div class="zp">${esc(z.placement || '')}</div><ul class="hpi">${(z.items || []).map(line).join('')}</ul></div></div>`).join('')}</div>
   ${o.missing && o.missing.length ? `<p class="t" style="margin:8px 0 0">No local list price found for ${o.missing.map((k) => esc(KEYN(k))).join(', ')}; left out of the total.</p>` : ''}
   <p class="sub" style="font-size:13px;margin:10px 0 0"><span class="vchip ${cf}">${esc(h.confidence || 'low')} confidence</span> ${esc(h.read || '')} ${h.plan_src ? lnk(h.plan_src) : ''}${h.notes ? '<br>' + esc(h.notes) : ''}<br>Every zone runs on Affinity Smart-Heat controls with the Bromic Smart-Heat app (Wi-Fi and app features need compatible Affinity controls, sold separately). An estimate from public drawings: confirm sizes, mounting and loads with the architect, and installation by a licensed electrician or gas fitter to local code.${o.prices ? ' Prices: ' + o.prices.map((u) => lnk(u)).join(' · ') : ''}</p></section>`;
}

// ---------- shared bits ----------
const chip = (p) => { const [t, c] = VERDICT(p); return `<span class="vchip ${c}">${t}</span>`; };
const hfChip = (p) => p.hf ? `<span class="t-hf h${p.hf >= 8 ? 'hi' : p.hf >= 6 ? 'md' : 'lo'}" title="Heat fit ${p.hf}/10: ${esc((p.hfw || []).join('; '))}">Heat fit ${p.hf}/10</span>` : '';
const badge = (p) => `<span class="sc s${p.s}" title="${p.s === 'R' ? 'Opened: retrofit' : 'Priority ' + p.s}">${p.s}</span>`;
const teamLine = (p) => { const t = p.team || {}, rows = [['Arch', t.arch], ['Interiors', t.interiors], ['Landscape', t.landscape], ['Developer', t.developer], ['Operator', t.operator], ['GC', t.gc]].filter(([, v]) => v && !/^unknown/i.test(v)); return rows.length ? rows.map(([k, v]) => `<b>${k}</b> ${esc(v)}`).join(' · ') : '<b>Team</b> not published yet'; };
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
const who = (p, big) => { const r = reach(p), c = r.c;
  return `<div class="who${big ? ' big' : ''}"><div class="lbl wl">Call first</div>${c ? `<div class="wp"><div class="av">${esc(ini(c.name))}</div><div><b>${esc(c.name)}</b>${big ? ' ' + ev(c.status) : ''}<div class="t">${[c.title, c.firm].filter(Boolean).map(esc).join(' · ')}</div></div></div>`
    : r.firm ? `<div class="wp"><div class="av fa">${esc(ini(r.firm.n))}</div><div><b>${esc(r.firm.n)}</b><div class="t">No person named yet · ask for ${esc((ROLES.find((x) => x[0] === (p.firms.find((f) => FIRM.get(f[1]) === r.firm) || ['arch'])[0]) || ROLES[0])[2].split(/,| or /)[0].toLowerCase())}</div></div></div>`
    : `<div class="t">No firm named yet: ${esc(p.first || 'ask the developer who designs the outdoor areas')}</div>`}${acts(p, r, big)}</div>`; };
const row = (p, rank) => { const [wt, wcl] = wstat(p);
  return `<article class="prow${p.wc ? ' wc' : ''}">
  <div class="pl">${badge(p)}${rank ? `<div class="rk">#${rank}</div>` : ''}</div>
  <div class="pb"><a class="pn" href="#/p/${p.id}">${esc(p.n)}</a><div class="pa">${esc(CITY(p.city).city)} · ${esc((P.cities[p.city]?.zones || {})[p.z] || p.a)}</div>
   <div class="ptags">${hfChip(p)}${ownChip(p)}${p.da ? `<span class="t-da${p.da >= dAgo(7) ? ' new' : ''}" title="Date added to the pipeline">Added ${esc(daTxt(p.da))}</span>` : ''}<span class="t-when" title="${esc(p.open || '')}">${esc(when(p))}</span><span class="t-w ${wcl}">${esc(wt)}</span>${oppChip(p)}<span>${CAT[p.c]}</span><span>${esc(p.ph)}</span>${p.rv ? '<span>Renovation</span>' : ''}${p.zones.length ? `<span>${p.zones.length} outdoor zone${p.zones.length > 1 ? 's' : ''}</span>` : ''}${(p.plans || []).length ? `<a class="t-pl" href="#/p/${p.id}" title="Plans or permit records are public">Plans public</a>` : ''}</div>
   ${p.why ? `<div class="pw">${esc(p.why)}</div>` : ''}<div class="pt">${teamLine(p)}</div></div>
  <div class="pr2">${who(p)}<div class="pact"><a class="btn pri" href="#/p/${p.id}">${IC.doc} Lead report</a>${stageSel(p.id)}</div></div></article>`; };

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
function card(p, o = {}) {
  const [wt, wcl] = wstat(p), r = reach(p), c = r.c;
  const whoL = c ? `<b>${esc(c.name)}</b><span class="t">${[c.title, c.firm].filter(Boolean).map(esc).join(' · ')}</span>`
    : r.firm ? `<b>${esc(r.firm.n)}</b><span class="t">No person named yet</span>` : `<span class="t">${esc(p.first || 'No firm named yet: ask the developer who designs the outdoor areas')}</span>`;
  const own = H.cardAction && H.cardAction(p, r);
  const act = own || (r.phone ? `<a class="ib call" href="tel:${esc(r.phone.replace(/[^+\d]/g, ''))}" title="${r.phoneFirm ? 'Firm line' : 'Direct'}: ${esc(r.phone)}">${IC.tel}<span>Call</span></a>`
    : r.email ? `<a class="ib" href="${esc(mailto(p, r.email))}">${IC.mail}<span>Email</span></a>` : '');
  void wt;
  return `<article class="pj${p.wc ? ' wc' : ''}" data-pid="${esc(p.id)}"><div class="pkt"><a class="pn" href="#/p/${p.id}">${esc(p.n)}</a>${newDot(p)}<div class="pa">${o.rank ? `#${o.rank} · ` : ''}${esc(CITY(p.city).city)}</div></div>
   <div class="pkm">${phChip(p)}<span class="pkwt ${wcl}">${esc(wt)}</span>${H.tag ? H.tag(p) : ''}</div>${meter(p)}
   ${p.why ? `<p class="pky">${esc(p.why)}</p>` : ''}
   <div class="pkw"><div class="pkp"><span class="lbl wl">Call</span>${whoL}</div>${act ? `<div class="pka">${act}</div>` : ''}</div>
   <a class="pkr" href="#/p/${p.id}">Full report →</a></article>`;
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
const TABS = [['hot', 'Hot list'], ['projects', 'Projects'], ['accounts', 'Accounts'], ['retrofit', 'Retrofit'], ['firms', 'Firm roll-up'], ['windows', 'Windows'], ['contacts', 'Contacts'], ['links', 'Connectors'], ['tracker', 'My pipeline'], ['method', 'Method & gaps']];
// Every filter lives in the URL (owner, 11 Dec 2026): #/pipe/<scope>/<tab>?s=A&ph=Design… so a view can be shared, saved and kept across tabs.
const FD = { q: '', cat: 'all', s: 'all', hf: 0, o: 'score', dir: '', da: 'all', ph: 'all', pl: false, pe: false, np: false, ak: 'all', fk: 'all', kk: 'all', cq: '', as: 'score' };
let F = { ...FD };
const fromQ = (qs) => { const u = new URLSearchParams(qs || ''), o = { ...FD };
  for (const k of Object.keys(FD)) if (u.has(k)) { const v = u.get(k); o[k] = typeof FD[k] === 'boolean' ? v === '1' : typeof FD[k] === 'number' ? +v || 0 : v; }
  for (const x of H.filters) o[x.key] = u.get(x.key) || ''; return o; };
const toQ = (o = F) => { const u = new URLSearchParams();
  for (const k of Object.keys(FD)) if (o[k] !== FD[k] && o[k] !== undefined) u.set(k, typeof FD[k] === 'boolean' ? (o[k] ? '1' : '0') : o[k]);
  for (const x of H.filters) if (o[x.key]) u.set(x.key, o[x.key]); const s = u.toString(); return s ? '?' + s : ''; };
const hpath = () => (location.hash || '#/').split('?')[0];
let RR = () => {};
const setF = (ch) => { Object.assign(F, ch); PN = 60; history.replaceState(null, '', hpath() + toQ()); RR(); };
let PN = 60; // project cards shown before "Show more"
// The core filters (priority, phase and the next phase's own) apply on every pipeline tab.
const coreOk = (p) => (F.s === 'all' || (F.s === 'wc' ? p.wc : p.s === F.s)) && (F.ph === 'all' || p.ph === F.ph) && H.filters.every((x) => !F[x.key] || x.test(p, F[x.key]));
const coreOn = () => F.s !== 'all' || F.ph !== 'all' || H.filters.some((x) => F[x.key]);
let LASTM = ''; // the market the rep came from (a pipeline scope or a lead report)
let CUR = { scope: 'all', tab: 'hot', list: [] }; // the pipeline view on screen, for exports
const isKey = (f) => !!f.key || f.cities.length > 1;
// A researched key account is in scope when it works there: a pipeline job, an other active project, or the market itself.
const keyIn = (f, scope) => !!f.key && (scope === 'all' || f.key.markets.includes(scope) || f.key.active.some((a) => inScope(a, scope)) || f.projects.some((id) => inScope(PJ(id) || {}, scope)));
const PLK = { planning: 'Planning application', permit: 'Permit record', drawings: 'Drawings', api: 'Open-data record' };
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
// "Last updated": the later of the date the research added it and our own last touch (tracker here; activity from the next phase).
const upd = (p) => { let d = p.da || ''; const t = window.BDS ? BDS.stamp('tracker', p.id) : ''; if (t > d) d = t; const h = H.updated && H.updated(p); if (h && h > d) d = h; return d; };
const filt = (l) => { const q = F.q.toLowerCase(); return l.filter((p) => (F.cat === 'all' || p.c === F.cat) && (F.s === 'all' || (F.s === 'wc' ? p.wc : p.s === F.s)) && daOk(p) && (!F.hf || (p.hf || 0) >= F.hf) && (F.ph === 'all' || p.ph === F.ph) && (!F.pl || (p.plans || []).length) && (!F.pe || (p.contacts || []).length) && (!F.np || !(p.contacts || []).length) && (!q || JSON.stringify(p).toLowerCase().includes(q))); };
// One row: search, then everything rarely used behind More (owner, 11 Dec 2026: few controls, plain words).
const fbar = (withS, l0) => { const ds = {}; (l0 || []).forEach((p) => { if (p.da) ds[p.da] = (ds[p.da] || 0) + 1; }); const n = (f) => (l0 || []).filter(f).length;
  return `<div class="fbar"><input id="pq" type="search" placeholder="Search projects, firms, streets" value="${esc(F.q)}" aria-label="Search">
  ${F.np ? `<button type="button" class="cat" aria-pressed="true" data-fset="np" data-v="">No one named yet ×</button>` : ''}
  ${moreMenu(`${sortBar()}
  <div class="mrw"><span class="fgl">Type</span>${['all', ...Object.keys(CAT)].map((k) => `<button class="cat" data-cat="${k}" aria-pressed="${F.cat === k}">${k === 'all' ? 'All' : CAT[k]}</button>`).join('')}</div>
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
   ${coreOn() || toQ() ? `<a class="linkb" href="#/pipe/${scope}/${tab}">Clear filters</a>` : ''}
   <details class="more"><summary>More</summary><div class="morep">
    ${grp('s', 'Priority', [['B', 'B: keep warm'], ['C', 'C: watch']])}
    ${H.filters.filter((x) => x.more).map((x) => grp(x.key, x.label, [['', 'All'], ...x.chips])).join('')}
    <div class="mrw"><span class="fgl">Saved views</span>${vs.length ? vs.map((v) => `<a href="${esc(v.hash)}">${esc(v.name)}</a>`).join('') : '<span class="t">None yet</span>'}</div>
    <button type="button" class="btn" data-saveview>Save this view</button>${H.more.map((fn) => { try { return fn(scope, tab) || ''; } catch (e) { return ''; } }).join('')}</div></details></div>`;
}
function pipe(scope = 'all', tab = 'hot', qs = '') {
  F = fromQ(qs);
  LASTM = scope === 'all' ? '' : (P.cities[scope] ? CITY(scope).m : scope.split(':')[0]);
  if (tab === 'keys') { tab = 'accounts'; F.ak = 'key'; }
  if (!TABS.some((t) => t[0] === tab)) tab = 'hot';
  const A = active().filter((p) => inScope(p, scope) && coreOk(p)), R = retro().filter((p) => inScope(p, scope) && coreOk(p));
  CUR = { scope, tab, list: tab === 'retrofit' ? filt(R) : tab === 'projects' ? filt(A) : A.concat(R) };
  const firms = P.firms.filter((f) => f.projects.some((id) => { const q = PJ(id); return q && inScope(q, scope) && coreOk(q); }) || (!coreOn() && keyIn(f, scope))), keys = P.firms.filter((f) => keyIn(f, scope));
  const isCity = !!P.cities[scope];
  const nCon = A.concat(R).reduce((n, p) => n + (p.contacts || []).length, 0), q = toQ();
  const kq = (ch) => toQ({ ...F, ...ch });
  const stats = [[A.length, 'active projects', 'projects', { s: 'all' }], [A.filter((p) => p.s === 'A').length, 'priority A', 'projects', { s: 'A' }], [A.filter((p) => p.wc).length, 'window closing', 'projects', { s: 'wc' }], [R.length, 'retrofit', 'retrofit', null], [keys.length || firms.filter(isKey).length, 'key accounts', 'accounts', { ak: 'key' }], [nCon, 'people named', 'contacts', null]];
  const body = { hot: () => vHot(A, scope), projects: () => vProjects(A), retrofit: () => vRetro(R), accounts: () => vAccounts(A, scope, keys), firms: () => vFirms(firms, scope), windows: () => vWindows(A), tracker: () => vTracker(scope), contacts: () => vContacts(A.concat(R), scope), links: () => vLinks(A.concat(R), scope), method: () => vMethod(scope) }[tab]();
  return `<div class="crumbs">${homeBtn}${isCity ? `<a class="btn" href="#/c/${scope}/commercial">← ${esc(CITY(scope).city)} assessment</a>` : ''}</div>
  <div class="head ph"><div><div class="lbl">Spec pipeline · ${esc(scopeName(scope))}</div><h1>${isCity ? esc(CITY(scope).city) + ' Pipeline' : 'Spec Pipeline'}</h1>
   <div class="sub">Real projects where heat can still be specified. Researched ${esc(P.built || 'Dec 2026')} from public sources.</div></div><div class="phr"><a class="btn" href="#/mgr">Manager view</a></div></div>
  <div class="kstrip">${stats.map(([n, l, tb, ch]) => `<a href="#/pipe/${scope}/${tb}${ch ? kq(ch) : q}"${tb === tab && (!ch || Object.entries(ch).every(([k, v]) => F[k] === v)) ? ' aria-current="true"' : ''}><b>${n.toLocaleString()}</b><span>${l}</span></a>`).join('')}</div>
  ${tab !== 'contacts' && !F.np ? thin(A, gapHref(scope)) : ''}
  ${seg() !== 'res' && ALL.some((p) => SKI.has(p.city) && inScopeM(p, scope)) ? `<nav class="subseg" aria-label="Commercial"><button data-subseg="com" ${seg() === 'com' ? 'aria-current="page"' : ''}>All commercial</button><button data-subseg="ski" ${seg() === 'ski' ? 'aria-current="page"' : ''}>Ski resorts <small>${ALL.filter((p) => SKI.has(p.city) && inScopeM(p, scope)).length}</small></button></nav>` : ''}
  <div class="fstick">${chipBar(scope, tab)}
  <nav class="ptabs" aria-label="Pipeline views">${TABS.map(([k, n]) => `<a href="#/pipe/${scope}/${k}${q}" ${k === tab ? 'aria-current="page"' : ''}>${n}${k === 'tracker' ? ` <small>${Object.keys(tload()).filter((id) => PJ(id) && inScope(PJ(id), scope)).length}</small>` : ''}</a>`).join('')}</nav></div>
  <div id="pbody">${body}</div>`;
}
function vHot(A, scope) {
  const n = P.cities[scope] ? 10 : 25, top = A.slice().sort((a, b) => score(b) - score(a)).slice(0, n), l = F.o === 'score' && !F.dir ? top : sortL(top);
  return `<p class="intro">The ${n} projects where a call this month is most likely to get Bromic specified. A flame edge means the window is closing; a flame dot means new since your last visit.</p>
  <div class="fbar">${moreMenu(sortBar())}</div>${l.length ? cards(l, { ranked: F.o === 'score' && !F.dir }) : '<p class="empty">No projects match here yet. Clear a filter above, or pick another market.</p>'}`;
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
function vKeys(keys, scope) {
  const l = keys.filter((f) => F.kk === 'all' || f.key.kind === F.kk).sort((a, b) => b.key.fit - a.key.fit || (b.projects.length + b.key.active.length) - (a.projects.length + a.key.active.length));
  const nA = keys.filter((f) => f.key.kind === 'architect').length, nE = keys.length - nA;
  if (!keys.length) return '<p class="empty">No researched key accounts in this scope yet. The firm roll-up shows firms working in two or more cities.</p>';
  return `<p class="intro">The commercial architects and the owners and operators who decide outdoor heat across many jobs. Each has its people, the jobs in this pipeline and their other active projects, with plans linked where they are public. Give each one an owner.</p>
  <div class="fbar"><span class="cats">${[['all', 'All', keys.length], ['architect', 'Architects and designers', nA], ['end-user', 'Owners and operators', nE]].map(([k, n, c]) => `<button class="cat" data-kk="${k}" aria-pressed="${F.kk === k}">${n} <small>${c}</small></button>`).join('')}</span></div>
  <div class="frm">${l.map((f) => { const ps = f.projects.map(PJ).filter(Boolean), ac = f.key.active, npl = ps.reduce((n, p) => n + (p.plans || []).length, 0) + ac.reduce((n, a) => n + a.plans.length, 0);
    const ppl = [...(f.people || []), ...ps.flatMap((p) => (p.contacts || []).filter((c) => norm2(c.firm) === norm2(f.n)))].filter((c, i, a) => a.findIndex((x) => x.name === c.name) === i).sort((a, b) => (ST[a.status] ?? 3) - (ST[b.status] ?? 3));
    return `<article class="fcard ka"><div class="fh"><a href="#/f/${encodeURIComponent(f.k)}"><b>${esc(f.n)}</b></a>${fit(f.key.fit)}</div>
     <div class="fm">${f.key.kind === 'architect' ? 'Architect / designer' : 'Owner / operator'}${f.key.seg ? ' · ' + esc(f.key.seg) : ''}${f.key.hq ? ' · HQ ' + esc(f.key.hq) : ''}</div>
     ${f.key.why ? `<div class="fx">${esc(f.key.why)}</div>` : ''}${firmLine(f) ? `<div class="fx cl">${firmLine(f)}</div>` : ''}
     ${ppl.length ? `<div class="fpp">${ppl.slice(0, 3).map((c) => pcard(c, false)).join('')}</div>` : ''}
     <div class="kn"><span><b>${ps.length}</b> in this pipeline</span><span><b>${ac.length}</b> other active</span><span><b>${npl}</b> plans linked</span><span><b>${ppl.length}</b> people</span></div>
     ${ps.length || ac.length ? `<div class="fps">${ps.slice(0, 6).map((p) => `<a href="#/p/${p.id}">${badge(p)} ${esc(p.n)}</a>`).join('')}${ac.slice(0, Math.max(0, 6 - ps.length)).map((a) => `<a href="#/f/${encodeURIComponent(f.k)}">${esc(a.n)} · ${esc(a.city ? CITY(a.city).city : a.place)}</a>`).join('')}</div>` : ''}
     <a class="btn" href="#/f/${encodeURIComponent(f.k)}">Account page →</a></article>`; }).join('')}</div>`;
}
function vFirms(firms, scope) {
  const kinds = ['all', 'key', 'Architect', 'Interiors', 'Landscape', 'Developer', 'Operator', 'Contractor', 'Restaurant group'];
  const l = firms.filter((f) => F.fk === 'all' || (F.fk === 'key' ? isKey(f) : f.kind.includes(F.fk)));
  return `<p class="intro">Every firm on a researched project, rolled up across cities and markets, so one relationship covers several jobs. A firm working in two or more cities is a <b>key account</b>: one owner, one pitch, every studio.</p>
  <div class="fbar"><span class="cats">${kinds.map((k) => `<button class="cat" data-fk="${k}" aria-pressed="${F.fk === k}">${k === 'all' ? 'All firms' : k === 'key' ? 'Key accounts' : k}</button>`).join('')}</span></div>
  <div class="frm">${l.map((f) => { const ps = f.projects.map(PJ).filter(Boolean), ka = isKey(f), mk = [...new Set(f.cities.map((c) => CITY(c).m))];
    return `<article class="fcard${ka ? ' ka' : ''}"><div class="fh"><a href="#/f/${encodeURIComponent(f.k)}"><b>${esc(f.n)}</b></a>${ka ? '<span class="vchip now">Key account</span>' : ''}</div>
     <div class="fm">${esc(f.kind.join(', ') || 'Firm')} · ${ps.length} project${ps.length === 1 ? '' : 's'} · ${f.cities.map((c) => esc(CITY(c).city)).join(', ')}${mk.length > 1 ? ` · ${mk.length} markets` : ''}</div>
     ${Object.values(f.loc)[0] ? `<div class="fm">${esc(Object.values(f.loc)[0])}${f.web ? ' · ' + lnk('https://' + f.web, f.web) : ''}</div>` : f.web ? `<div class="fm">${lnk('https://' + f.web, f.web)}</div>` : ''}
     ${f.focus ? `<div class="fx">${esc(f.focus)}</div>` : ''}${firmLine(f) ? `<div class="fx cl">${firmLine(f)}</div>` : ''}
     ${(() => { const ppl = [...(f.people || []).map((c) => ({ ...c, status: c.status || 'firm lead' })), ...ps.flatMap((p) => (p.contacts || []).filter((c) => norm2(c.firm) === norm2(f.n)))].filter((c, i, a) => a.findIndex((x) => x.name === c.name) === i); return ppl.length ? `<div class="fpp">${ppl.slice(0, 4).map((c) => pcard(c, false)).join('')}</div>` : (f.roles ? `<div class="fx"><b>Ask for:</b> ${esc(f.roles)}</div>` : ''); })()}
     ${ps.length ? `<div class="fps">${ps.map((p) => `<a href="#/p/${p.id}">${badge(p)} ${esc(p.n)}</a>`).join('')}</div>` : ''}
     <div class="src">${f.src.slice(0, 2).map((u) => lnk(u)).join(' · ')}</div></article>`; }).join('') || '<p class="empty">No firms here yet.</p>'}</div>`;
}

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
function vLinks(A, scope) {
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
  return `<p class="intro">Who works with whom in ${esc(scopeName(scope))}: ${N.length} firms on ${A.length} projects, ${pairs.size} design-to-delivery pairings, ${nPpl} named people (${nConf} confirmed). One relationship on the left opens every partner it is joined to on the right. Click a firm for its page; hover a line for the projects behind it.</p>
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
// Accounts and Key accounts are one tab (owner, 8 Dec 2026): every firm with live work here, the researched key accounts and the
// Spec Desk's Australian accounts, each as a card. "Key" = researched, or working in two or more cities.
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
  const card = (a, i) => { const why = a.f.key && a.f.key.why || (a.desk && (a.desk[0].why || a.desk[0].focus)) || '';
    const stats = !a.f.k ? [[a.other, 'projects in research'], [a.desk.length, a.desk.length === 1 ? 'studio' : 'studios'], [Math.max(...a.desk.map((d) => d.f100)) + '/100', 'fit for outdoor heat']] : [[a.ps.length, 'live here'], [a.nA, 'priority A'], [a.nWc, 'closing', a.nWc ? 'hot' : ''], a.other ? [a.other, a.f.k ? 'other active' : 'in research'] : null, a.usd ? [fmtUsd(a.usd), 'from plans'] : a.next ? [yrTxt(a.next), 'next opens'] : null].filter(Boolean);
    return `<article class="akc${a.key ? ' key' : ''}"><header><span class="ar">${i + 1}</span><div class="ah"><a href="${href(a)}"><b>${esc(a.f.n)}</b></a>
      <div class="am">${esc(kindTxt(a))} · ${esc(where(a))}</div></div><div class="ab">${a.fit ? fit(a.fit) : ''}${a.desk ? '<i class="dtag">Researched</i>' : a.key ? '<i class="dtag k">Key</i>' : ''}</div></header>
     ${why ? `<p class="aw">${esc(why)}</p>` : ''}
     <div class="as">${stats.map(([n, t, c]) => `<span class="${c || ''}"><b>${n}</b>${t}</span>`).join('')}</div>
     ${a.ppl.length ? `<div class="ap">${a.ppl.slice(0, 2).map((c) => pcard(c, false)).join('')}${a.ppl.length > 2 ? `<a class="more" href="${href(a)}">+${a.ppl.length - 2} more people</a>` : ''}</div>` : a.desk ? `<div class="ap ask"><span>Ask for</span> ${esc((a.desk[0].roles || []).slice(0, 3).join(' · '))}</div>` : ''}
     ${a.ps.length || (a.f.key && a.other) ? `<div class="fps">${a.ps.slice(0, 4).map((p) => `<a href="#/p/${p.id}">${badge(p)} ${esc(p.n)}</a>`).join('')}${a.f.key ? a.f.key.active.slice(0, Math.max(0, 4 - a.ps.length)).map((x) => `<a href="${href(a)}"><span class="sc o">·</span>${esc(x.n)}</a>`).join('') : ''}</div>` : ''}
     <footer>${a.f.k && firmLine(a.f) ? `<div class="cl">${firmLine(a.f)}</div>` : ''}<div class="acts">${a.f.k ? `<a class="btn" href="${href(a)}">Account page →</a>` : ''}${(a.desk || []).map((d) => `<a class="btn" href="#/desk/acc-${d.id}">One-pager${a.f.k ? '' : ' →'}${a.desk.length > 1 ? ' · ' + esc(d.city) : ''}</a><a class="btn" href="#/desk/deep-${d.id}">Deep dive</a>`).join('')}</div></footer></article>`; };
  return `<p class="intro">Every developer, operator, restaurant group and design firm with work here, ranked by what can still be specified, how hot and how big. <b>Key</b> accounts work across cities or have been researched in depth: one owner, one pitch, every studio.</p>
  <div class="fbar"><span class="cats">${kinds.filter((k) => k !== 'desk' || ds.length).map((k) => `<button class="cat" data-ak="${k}" aria-pressed="${F.ak === k}">${k === 'all' ? 'All' : k === 'key' ? 'Key accounts' : k === 'desk' ? 'Researched' : k}${cnt[k] != null ? ` <small>${cnt[k]}</small>` : ''}</button>`).join('')}</span>
   <label class="asort">Sort <select data-as aria-label="Sort accounts">${[['score', 'Best to call'], ['projects', 'Most projects'], ['opp', 'Largest opportunity'], ['fit', 'Best fit']].map(([k, n]) => `<option value="${k}" ${F.as === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
  <div class="akg">${l.map(card).join('') || '<p class="empty">No accounts here yet.</p>'}</div>
  ${tot > l.length ? `<p class="note" style="text-align:center"><button class="btn" data-amore>Show ${Math.min(60, tot - l.length)} more</button> ${l.length} of ${tot}</p>` : ''}`;
}
function vWindows(A) {
  const l = A.filter((p) => p.yr && p.yr >= NOW).sort((a, b) => a.yr - b.yr), past = A.filter((p) => p.yr && p.yr < NOW), x0 = 2026.5, x1 = 2030.5, W = 1000, L = 300, rh = 26, H = l.length * rh + 40;
  const X = (y) => L + (Math.min(Math.max(y, x0), x1) - x0) / (x1 - x0) * (W - L - 10);
  const yrs = []; for (let y = 2027; y <= 2030; y++) yrs.push(y);
  const none = A.length - l.length;
  return `<p class="intro">When each project opens, and the window when heat is decided: assumed here as 18 to 6 months before opening (design development to the FF&amp;E and electrical packages). Projects whose shaded window has already started are the ones to call now.</p>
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
function vContacts(l, scope) {
  const rows = [];
  l.forEach((p) => (p.contacts || []).forEach((c) => rows.push({ ...c, p })));
  const seen = new Set(); P.firms.filter((f) => f.projects.some((id) => inScope(PJ(id) || {}, scope))).forEach((f) => (f.people || []).forEach((c) => { const k = c.name + f.n; if (!rows.some((r) => r.name === c.name) && !seen.has(k)) { seen.add(k); rows.push({ ...c, firm: f.n, status: 'firm lead', role: (f.kind[0] || '').toLowerCase(), p: PJ(f.projects[0]) }); } }));
  const q = F.cq.toLowerCase(), list = rows.filter((r) => !q || [r.name, r.title, r.firm, r.p && r.p.n, r.p && CITY(r.p.city).city].join(' ').toLowerCase().includes(q)).sort((a, b) => (ST[a.status] ?? 3) - (ST[b.status] ?? 3) || a.name.localeCompare(b.name));
  const cap = 400, yr = (p) => p && p.yr ? p.yr : 9999;
  return `<p class="intro">Everyone named on a project in this view: architects, designers, developers, operators and contractors, with their published work phone, email and LinkedIn, and where each was found. Click a column to sort.</p>
  ${thin(l, gapHref(scope))}
  <div class="fbar"><input id="cq" type="search" placeholder="Search people, firms, projects, cities" value="${esc(F.cq)}" aria-label="Search contacts"><button class="btn" data-cexport="${scope}">Export contacts CSV (${list.length})</button></div>
  <div class="lgd">${ev('confirmed')}<span>a source ties them to the project</span>${ev('firm lead')}<span>a principal: the best way in</span>${ev('likely')}<span>the right role at the firm</span></div>
  ${list.length ? `<div class="tw"><table class="ros ctab2"><thead><tr><th>Person</th><th>Evidence</th><th>Contact</th><th>Project</th><th>Opening</th><th>Score</th><th>Last updated</th></tr></thead><tbody>${list.slice(0, cap).map((r) => `<tr><td data-v="${esc(r.name)}"><b>${esc(r.name)}</b><div class="t">${[r.title, r.firm].filter(Boolean).map(esc).join(' · ')}</div></td><td data-v="${ST[r.status] ?? 3}">${ev(r.status)}</td><td class="cl">${cline(r) || '<span class="t">Firm line only</span>'}</td>
   <td data-v="${esc(r.p ? r.p.n : '')}">${r.p ? `<a href="#/p/${r.p.id}">${badge(r.p)} ${esc(r.p.n)}</a><div class="t">${esc(CITY(r.p.city).city)} · ${esc(RN[r.role] || r.role || '')}</div>` : ''}</td><td data-v="${yr(r.p)}">${r.p ? esc(when(r.p)) : ''}</td><td data-v="${r.p ? score(r.p) : 0}">${r.p ? score(r.p) : ''}</td><td data-v="${r.p ? upd(r.p) : ''}">${r.p ? esc(daTxt(upd(r.p).slice(0, 10))) : ''}</td></tr>`).join('')}</tbody></table></div>${list.length > cap ? `<p class="note">The first ${cap} of ${list.length.toLocaleString()}, confirmed first. Search to narrow, or export the CSV for all.</p>` : ''}` : `<p class="empty">No contacts in this view yet. ${l.length ? `<a href="${gapHref(scope)}">Start with the projects that have no one named →</a>` : ''}</p>`}`;
}
const ccsv = (scope) => {
  const l = P.projects.filter((p) => inScope(p, scope)), rows = [['Name', 'Title', 'Firm', 'Role', 'Status', 'Phone', 'Email', 'LinkedIn', 'Project', 'City', 'Source']];
  l.forEach((p) => (p.contacts || []).forEach((c) => rows.push([c.name, c.title, c.firm, RN[c.role] || c.role, c.status, c.phone, c.email, c.linkedin, p.n, CITY(p.city).city, c.src])));
  const b = new Blob([rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')], { type: 'text/csv' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `bromic-contacts-${scope}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
function vTracker(scope) {
  const t = tload(), ids = Object.keys(t).filter((id) => PJ(id) && inScope(PJ(id), scope)), l = ids.map(PJ);
  const by = STAGES.map((s) => [s, l.filter((p) => t[p.id].stage === s)]);
  const due = l.filter((p) => t[p.id].due).sort((a, b) => t[a.id].due.localeCompare(t[b.id].due));
  return `<p class="intro">Your own pipeline: set a stage on any project and it appears here, with its next step and date. Kept in this browser at once and shared with the team on Sync; the export is under More.</p>
  <div class="funnel">${by.map(([s, x]) => `<div class="fs"><b>${x.length}</b><span>${s}</span></div>`).join('')}</div>
  <div class="fbar" style="margin-top:12px">${moreMenu(`<button class="btn" data-export="${scope}">Export CSV (${scope === 'all' ? 'whole pipeline' : esc(scopeName(scope))})</button>${H.more.map((fn) => { try { return fn(scope, 'tracker') || ''; } catch (e) { return ''; } }).join('')}`)}</div>
  ${due.length ? `<section class="pgrp"><h2>Next steps <small>${due.length}</small></h2><div class="due">${due.map((p) => `<a href="#/p/${p.id}"><b>${esc(t[p.id].due)}</b> ${esc(t[p.id].next || 'Next step')} · ${esc(p.n)}</a>`).join('')}</div></section>` : ''}
  ${l.length ? by.filter(([, x]) => x.length).map(([s, x]) => `<section class="pgrp"><h2>${s} <small>${x.length}</small></h2><div class="plist">${x.map((p) => row(p)).join('')}</div></section>`).join('') : '<p class="empty">Nothing tracked yet. Set a stage on any project (the box under Lead report).</p>'}`;
}
function vMethod(scope) {
  const cs = Object.keys(P.cities).filter((c) => scope === 'all' || CITY(c).m === scope || c === scope || `${CITY(c).m}:${CITY(c).t}` === scope);
  return `<div class="notes"><div class="nt"><b>How projects are scored</b><ul><li><b>A</b>: the design window is open now or within 12 months, and the outdoor programme is real.</li><li><b>B</b>: nurture. Late construction, a long-range concept, an unverified status or a modest outdoor programme.</li><li><b>C</b>: watch. Stalled, proposed only, or little outdoor space.</li><li><b>Window closing</b>: opening within about 9 months, or FF&amp;E and site packages likely being bought now.</li><li><b>R</b>: opened since January 2025, moved to the retrofit list.</li></ul></div>
  <div class="nt"><b>How each lead report is built</b><ul><li>Outdoor zones come from the published programme; where a source does not say, the zone is marked assumed.</li><li>Heaters: area ÷ (coverage × cover × climate), the Hub's one calculation model. Covered and partly covered zones take Tungsten Smart-Heat Electric 4000W (130 ft²); open zones Platinum Smart-Heat Electric 4500W (143 ft²). Every zone has its Affinity Smart-Heat Dimmer and the Bromic Smart-Heat app. Outside the US the range, voltage and coverage are to confirm with Product.</li><li>No area is invented: a zone is sized only when the area is published or the rep enters it.</li><li>People: named from published sources (firm team pages, project credits, press releases, public LinkedIn profiles), with the firm's main line and published work email. Every person links to where the name and title were found. No guessed emails, no personal numbers.</li><li>What Bromic offers on a call: the free design service (a dedicated designer, a 2D heating map and a personalised order list, ${lnk('https://www.bromic.com/talk-to-sales/', 'bromic.com')}) and, in the US, the one-hour AIA lunch-and-learn (1 LU).</li></ul></div>
  <div class="nt"><b>Known gaps by city</b><ul>${cs.map((c) => `<li><b>${esc(CITY(c).city)}</b>: ${esc((P.cities[c].gaps || []).join(' ') || 'None recorded.')}</li>`).join('')}</ul></div>
  <div class="nt"><b>Coverage</b><ul><li>${Object.keys(P.cities).length} priority-1 cities researched in Dec 2026; the other priority cities follow.</li><li>Public sources only: brand and developer releases, planning records where online, trade and design press, firm sites. Each project links its sources; check them before a call.</li><li>Written with AI and not reviewed.</li></ul></div></div>`;
}

// ---------- Spec lead report ----------
const ZCOL = { open: 'var(--sea2)', partly: 'var(--flame-wash)', covered: 'var(--paper-2)' };
function schematic(p) {
  const z = p.zones; if (!z.length) return '<div class="schem empty">No outdoor zones published yet.</div>';
  const W = 560, H = 300, n = z.length, cols = n <= 2 ? n : n <= 4 ? 2 : 3, rows = Math.ceil(n / cols), gw = (W - 40) / cols, gh = (H - 70) / rows;
  return `<svg class="schem" viewBox="0 0 ${W} ${H}" role="img" aria-label="Schematic of the outdoor zones"><rect x="20" y="20" width="${W - 40}" height="22" class="bld"/><text x="${W / 2}" y="35" text-anchor="middle" class="bt">${esc(p.c === 'R' ? 'Restaurant / indoor dining' : p.c === 'M' ? 'Building · amenity level' : 'Building · glass line')}</text>
   ${z.map((q, i) => { const cx = 20 + (i % cols) * gw, cy = 52 + Math.floor(i / cols) * gh; return `<g><rect x="${cx + 4}" y="${cy + 4}" width="${gw - 8}" height="${gh - 8}" rx="3" fill="${ZCOL[q.cover]}" class="zr"/>
     ${[0, 1, 2].map((j) => `<path d="M${cx + 24 + j * 22} ${cy + gh - 22}a9 9 0 0118 0" class="heat"/>`).join('')}
     <circle cx="${cx + 24}" cy="${cy + 24}" r="13" class="zk"/><text x="${cx + 24}" y="${cy + 29}" text-anchor="middle" class="zkt">${q.k}</text>
     <text x="${cx + 44}" y="${cy + 22}" class="zl">${esc(q.label.length > 34 ? q.label.slice(0, 32) + '…' : q.label)}</text><text x="${cx + 44}" y="${cy + 38}" class="zs">${COVER[q.cover][0]}${q.area ? ' · ' + q.area + ' m²' : ''}${q.basis === 'assumed' ? ' · assumed' : ''}</text></g>`; }).join('')}
   <text x="${W - 20}" y="${H - 6}" text-anchor="end" class="ax">Schematic · not to scale · flame arcs mark proposed heat</text></svg>`;
}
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
function roster(p) {
  return `<table class="ros"><thead><tr><th>Role</th><th>Firm</th><th>People and contacts</th><th>Status</th></tr></thead><tbody>${ROLES.map(([k, r, ask]) => { const v = (p.team || {})[k], kn = v && !/^unknown/i.test(v); if (!kn && (k === 'local' || k === 'interiors' && !p.team?.arch)) return '';
    const f = kn ? p.firms.filter((x) => x[0] === k).map((x) => FIRM.get(x[1])).filter(Boolean) : [];
    return `<tr><td>${r}</td><td>${kn ? (f.length ? `<a href="#/f/${encodeURIComponent(f[0].k)}">${esc(v)}</a>` : esc(v)) + (f.length && f[0].web ? `<div class="t">${lnk('https://' + f[0].web, f[0].web)}${f[0].cities.length > 1 ? ' · key account, ' + f[0].cities.length + ' cities' : ''}</div>` : '') : '<span class="t">Not published</span>'}</td><td>${(() => { const ps = (p.contacts || []).filter((c) => c.role === k), fp = ps.length ? [] : (f[0]?.people || []).slice(0, 2);
      return (ps.length ? ps.map((c) => pcard(c, false)).join('') : fp.length ? fp.map((c) => pcard({ ...c, status: 'firm lead' }, false)).join('') : `<span class="t">${kn ? 'Ask for: ' + esc(ask) : 'Ask the ' + (k === 'gc' ? 'project director who holds the construction contract' : 'lead architect who holds this role')}</span>`)
       + (f[0] && firmLine(f[0]) ? `<div class="cl fl"><b>Firm</b> ${firmLine(f[0])}</div>` : ''); })()}</td><td>${(p.contacts || []).some((c) => c.role === k && c.status === 'confirmed') ? '<span class="vchip ok">Named</span>' : kn ? '<span class="vchip nur">Firm known</span>' : '<span class="vchip wat">To find</span>'}</td></tr>`; }).join('')}</tbody></table>
   ${p.team?.other && !/^unknown/i.test(p.team.other) ? `<p class="sub" style="font-size:14px">Also credited: ${esc(p.team.other)}</p>` : ''}`;
}
function steps(p) {
  const t = p.team || {}, kn = (k) => t[k] && !/^unknown/i.test(t[k]), us = p.m === 'us', zn = p.zones.map((z) => z.k).join(', ') || 'the terraces';
  const L = [], who = (k, fb) => { const c = people(p).find((x) => x.role === k); return c ? `${c.name}${c.title ? ', ' + c.title : ''}${c.firm ? ' (' + c.firm + ')' : ''}${c.phone ? ' · ' + c.phone : ''}` : fb; }, ld = lead(p);
  L.push([ld ? `${ld.name}${ld.title ? ', ' + ld.title : ''}${ld.firm ? ' (' + ld.firm + ')' : ''}${ld.phone ? ' · ' + ld.phone : ''}${ld.email ? ' · ' + ld.email : ''}` : p.first || (kn('arch') ? `${t.arch}: the project architect for the outdoor levels.` : 'The developer\'s project manager: ask who is designing the outdoor areas.'), `I came across ${p.n}${p.o ? ' and its outdoor programme' : ''}. Bromic's design team can lay out heating for ${p.zones.length ? 'zones ' + zn : 'the terraces'} on your plans at no cost: a 2D heating map and an order list with the controls, before the outdoor package is fixed.`]);
  if (kn('landscape')) L.push([who('landscape', `${t.landscape}: landscape.`), `We'd like to bring heat into the shade and planting layout early, so the heaters sit inside canopies and pergolas rather than on the open deck.`]);
  if (kn('interiors')) L.push([who('interiors', `${t.interiors}: interiors and FF&E.`), `Recessed Tungsten Smart-Heat units disappear into the soffit, and the Affinity dimmer sets the warmth for each zone, so the outdoor rooms read as calmly as the inside.`]);
  if (kn('operator')) L.push([who('operator', `${t.operator}: technical services.`), `We want the heating on ${p.n}'s outdoor spaces to meet the brand's standards; the design team can share loads, mounting details and the controls schedule for review.`]);
  L.push([kn('gc') ? who('gc', `${t.gc}: the electrical package.`) : 'The contractor and electrical sub-contractor, once named.', `Heater circuits, loads and mounting points on the outdoor levels, coordinated before rough-in. Every zone on its own Affinity Smart-Heat Dimmer.`]);
  if (kn('developer')) L.push([who('developer', `${t.developer}: once the design side is engaged.`), `Open the conversation on their other developments; a single standard for outdoor heat across the portfolio.`]);
  if (us) L.push(['The design studio, any time.', 'Offer the one-hour AIA-approved lunch-and-learn on outdoor heating (1 LU) to the whole studio.']);
  return `<ol class="ops">${L.map(([w, s]) => `<li><b>${esc(w)}</b><q>${esc(s)}</q></li>`).join('')}</ol>`;
}
const subj = (p) => `Heating for ${p.n}'s outdoor spaces`;
const body = (p) => { const c = lead(p); return `Hello${c ? ' ' + c.name.split(/\s+/)[0] : ''},

I came across ${p.n}${p.a ? ' (' + p.a + ')' : ''}${p.o ? '. ' + p.o.replace(/\.$/, '') + '.' : '.'}

Bromic Heating's design team can lay out heating for these outdoor areas on your plans at no cost: a 2D heating map showing where each heater goes, and an order list with the controls. It helps settle coverage and electrical loads before the outdoor package is fixed.

Would a short call next week be useful? I can send examples of hospitality terraces we have heated.

Kind regards,
`; };
const email = (p) => { const r = reach(p); return `${r.email ? 'To: ' + r.email + '\n' : ''}Subject: ${subj(p)}\n\n${body(p)}`; };
// The lead report in five collapsible sections, in the order a rep uses them (owner, 11 Dec 2026): Call → Why → Zones & sizing →
// Team → Sources. Each section's open or closed state is kept in this browser; printing opens them all; the call bar stays pinned.
const RSK = 'bromic-bd-rs';
const rsState = () => { try { return JSON.parse(localStorage.getItem(RSK) || '{}') || {}; } catch (e) { return {}; } };
const RS = [['call', 'Call'], ['why', 'Why'], ['zones', 'Zones & sizing'], ['team', 'Team'], ['sources', 'Sources']];
function spr(id) {
  const p = PJ(id); if (!p) return '<p class="empty">Project not found.</p>' + homeBtn;
  LASTM = p.m;
  const c = CITY(p.city), mk = M(p.m), [vt, vc] = VERDICT(p), st = trk(p.id), zname = (P.cities[p.city]?.zones || {})[p.z] || '';
  const others = ALL.filter((q) => q.id !== p.id && q.firms.some((f) => p.firms.some((g) => g[1] === f[1]))).slice(0, 6);
  const r = reach(p), [wt, wcl] = wstat(p), nConf = (p.contacts || []).filter((x) => x.status === 'confirmed').length, rs = rsState();
  const ext = (k) => H.spr.map((f) => { try { return (f(p) || {})[k] || ''; } catch (e) { return ''; } }).join('');
  const sec = (k, title, lab, html) => `<details class="rs" data-rs="${k}" id="rs-${k}"${rs[k] === false ? '' : ' open'}><summary><h2>${title}</h2><span class="l">${lab || ''}</span><i class="chev" aria-hidden="true"></i></summary><div class="rsb">${ext(k + 'Top')}${html}${ext(k)}</div></details>`;
  const call = `${p.first ? `<div class="spec"><b>Who to call and why.</b> ${esc(p.first)}</div>` : ''}
   <section class="sg"><h3>Order of operations <span class="l">${p.zones.length ? 'zones ' + p.zones.map((z) => z.k).join(', ') : ''}</span></h3>${steps(p)}</section>
   <section class="sg"><h3>First email <span class="l">draft</span></h3><pre class="mailx">${esc(email(p))}</pre><div class="acts noprint"><a class="ib" href="${esc(mailto(p, r.email))}">${IC.mail}<span>Open in mail</span></a><button class="ib" data-copyemail="${p.id}">${IC.copy}<span>Copy email</span></button></div></section>
   <section class="sg noprint"><h3>My stage and notes <span class="l">synced with the team on Sync</span></h3><div class="trk">${stageSel(p.id)}<input type="text" data-trk="${p.id}" data-f="next" value="${esc(st.next)}" placeholder="Next step, e.g. send the 2D heating map" aria-label="Next step"><input type="date" data-trk="${p.id}" data-f="due" value="${esc(st.due)}" aria-label="Due date"><textarea data-trk="${p.id}" data-f="note" placeholder="Notes from calls and meetings" aria-label="Notes">${esc(st.note)}</textarea></div></section>`;
  const why = `<div class="g2"><section><h3>Verdict <span class="l">${vt}</span></h3>${p.d ? `<p>${esc(p.d)}</p>` : ''}${p.o ? `<p><b>Outdoor programme:</b> ${esc(p.o)}</p>` : ''}</section>
    <section><h3>Timeline</h3>${p.timeline.length ? `<ul class="tlv">${p.timeline.map((t) => `<li><b>${esc(t.d)}</b> ${esc(t.e)} ${t.src ? slnk(t.src, '', p) : ''}</li>`).join('')}${p.yr ? `<li class="win"><b>${(p.yr - 1.5).toFixed(0) === (p.yr - .5).toFixed(0) ? Math.floor(p.yr - 1) : Math.floor(p.yr - 1.5) + '–' + Math.floor(p.yr - .5)}</b> Spec window (assumed: 18 to 6 months before opening). ${NOW >= p.yr - 1.5 ? 'Open now.' : 'Not yet open.'}</li>` : ''}</ul>` : '<p class="empty">No dated milestones published.</p>'}</section></div>
   ${p.hf ? `<section class="sg"><h3>Heat fit <span class="l">${p.hf}/10</span></h3><p class="sub" style="font-size:14px;margin:0 0 6px">How likely this project is to put in luxury outdoor heat, from what the record says. Each point:</p><ul class="hfl">${(p.hfw || []).map((x) => `<li class="${x[0] === '-' ? 'neg' : ''}">${esc(x)}</li>`).join('')}</ul></section>` : ''}
   ${p.angle ? `<section class="sg"><h3>Design and revenue angle</h3><p>${esc(p.angle)}</p><p class="sub" style="font-size:14px">${c.climate ? esc(c.climate.text) + ' ' + slnk(c.climate.src) : ''}</p></section>` : ''}
   <section class="sg"><h3>Project intel</h3>${p.facts.length ? `<div class="kpis">${p.facts.map((f) => `<div><b>${esc(f.k)}</b><span>${esc(f.v || '')} ${f.src ? slnk(f.src, '', p) : ''}</span></div>`).join('')}</div>` : '<p class="empty">No figures published.</p>'}</section>`;
  const zones = `<section class="sg"><h3>Outdoor zones <span class="l">${p.zones.length}</span></h3>${schematic(p)}</section>${hpSec(p)}`;
  const team = `<section class="sg"><h3>Project team <span class="l">${(p.contacts || []).length} people named · ${nConf} confirmed</span></h3>${roster(p)}<p class="sub" style="font-size:13px">Published work contacts, each linked to where the name and title were found. ${ev('confirmed')} a source ties the person to this project; ${ev('firm lead')} a principal or director, the best way in; ${ev('likely')} the right role at the firm. Titles and people move: check before calling.</p></section>
   ${others.length ? `<section class="sg noprint"><h3>Same firms, other jobs <span class="l">${others.length}</span></h3><div class="fps">${others.map((q) => `<a href="#/p/${q.id}">${badge(q)} ${esc(q.n)} · ${esc(CITY(q.city).city)}</a>`).join('')}</div></section>` : ''}`;
  const nOld = p.src.filter((u) => srcOld(u, p)).length;
  const sources = `<section class="sg"><h3>Plans in the public domain <span class="l">${(p.plans || []).length || 'none found yet'}</span></h3>${(p.plans || []).length ? plansList(p.plans) + '<p class="sub" style="font-size:13px">Drawings and applications show where the terraces and roofs are: size the heat from them before the first call.</p>' : `<p class="empty">No planning application, permit or open-data record was found for this project in the research pass. Ask the architect for the current outdoor plans, or search ${esc(c.city)}'s planning portal.</p>`}</section>
   ${p.verify ? `<section class="sg"><h3>To verify</h3><p>${esc(p.verify)}</p></section>` : ''}
   <section class="sg"><h3>Sources <span class="l">${p.src.length}${nOld ? ` · ${nOld} more than 12 months old, dimmed` : ''}</span></h3><div class="src" style="columns:2;column-gap:28px">${p.src.map((u) => `<div style="margin-bottom:4px">${slnk(u, u.replace(/^https?:\/\/(www\.)?/, '').slice(0, 90), p)}</div>`).join('')}</div>
   <p class="note">Researched ${esc(P.built || 'Dec 2026')} from public sources; check them before a call. A source is dated only where its address carries a year and month. Written with AI. Not reviewed.</p></section>`;
  return `<div class="crumbs noprint">${homeBtn}<a class="btn" href="#/pipe/${p.city}/hot">← ${esc(c.city)} pipeline</a><span class="sp"></span><button class="btn" onclick="print()">${IC.print} Print or PDF</button></div>
  <article class="spr">
  <div class="sprh"><div><div class="lbl">Spec lead report · ${esc(c.city)}${zname ? ' · ' + esc(zname) : ''} · ${esc(mk.n)}</div><h1>${esc(p.n)}${newDot(p)}</h1><div class="sub">${esc(p.a)}</div>
   <div class="ptags" style="margin-top:10px"><span class="vchip ${vc}">${vt}</span>${phChip(p)}<span>${CAT[p.c]}</span>${p.rv ? '<span>Renovation</span>' : ''}</div>
   <p class="why big">${esc(p.why)}</p></div>
   ${who(p, true)}</div>
  <div class="glance"><div><span>Heat fit</span><b>${p.hf || '–'}/10</b><small>propensity for luxury outdoor heat</small></div><div><span>Added</span><b>${esc(daTxt(p.da) || '–')}</b><small>to the pipeline</small></div><div><span>Opening</span><b>${esc(when(p))}</b><small>${esc(p.open || 'not published')}</small>${meter(p)}</div>
   <div><span>Spec window</span><b class="${wcl === 'now' ? 'hot' : ''}">${esc(wt)}</b><small>Heat is decided 18 to 6 months before opening</small></div>
   ${ownSel(p)}
   ${oppOf(p) ? `<div><span>Opportunity</span><b class="hot">${money(oppOf(p), oppOf(p).total)}</b><small>${oppOf(p).heaters} heaters with Affinity controls · from the ${esc(p.hp.basis === 'description' ? 'description' : 'plans')}</small></div>` : `<div><span>Outdoor zones</span><b>${p.zones.length || 'None'} ${p.zones.length ? '' : 'published'}</b><small>${esc([...new Set(p.zones.map((z) => z.type))].join(', ') || 'ask for the outdoor plans')}</small></div>`}
   <div><span>People named</span><b>${(p.contacts || []).length}</b><small>${nConf} confirmed on this project</small></div>
   <div class="noprint"><span>My stage</span>${stageSel(p.id)}<small>${st.due ? 'Next: ' + esc(st.due) : 'Kept here, shared on Sync'}</small></div></div>
  <div class="sbar noprint"><b>${esc(p.n)}</b>${r.c ? `<span class="t">${esc(r.c.name)}</span>` : ''}<span class="sp"></span>${acts(p, r, false)}${stageSel(p.id)}</div>
  <nav class="rsnav noprint" aria-label="Sections">${RS.map(([k, n]) => `<a href="#rs-${k}" data-rsgo="${k}">${n}</a>`).join('')}<button type="button" class="linkb" data-rsall>Open all</button></nav>
  ${sec('call', 'Call', r.c ? esc(r.c.name) : 'who to reach first', call)}
  ${sec('why', 'Why', esc(vt), why)}
  ${sec('zones', 'Zones &amp; sizing', p.zones.length ? `${p.zones.length} zone${p.zones.length > 1 ? 's' : ''}${oppOf(p) ? ' · ' + oppOf(p).heaters + ' heaters' : ''}` : 'no zones published', zones)}
  ${sec('team', 'Team', `${(p.contacts || []).length} people`, team)}
  ${sec('sources', 'Sources', `${p.src.length} sources · ${(p.plans || []).length} plans`, sources)}
  </article>`;
}

// ---------- events ----------
const csv = (scope) => {
  const t = tload(), rows = [['Project', 'City', 'Market', 'Category', 'Phase', 'Opens', 'Priority', 'Window closing', 'Architect', 'Landscape', 'Developer', 'Operator', 'First contact', 'Title', 'Firm', 'Email', 'Phone', 'LinkedIn', 'Stage', 'Next step', 'Due', 'Notes', 'Source']];
  P.projects.filter((p) => inScope(p, scope)).forEach((p) => { const s = t[p.id] || {}; rows.push([p.n, CITY(p.city).city, M(p.m).n, CAT[p.c], p.ph, p.open, p.s, p.wc ? 'yes' : '', p.team.arch, p.team.landscape, p.team.developer, p.team.operator, ...(() => { const c = lead(p) || {}; const f = c.name ? null : FIRM.get((p.firms[0] || [])[1]) || {}; return [c.name || '', c.title || '', c.firm || (f && f.n) || '', c.email || (f && f.email) || '', c.phone || (f && f.phone) || '', c.linkedin || '']; })(), s.stage || '', s.next || '', s.due || '', s.note || '', p.src[0]]); });
  const b = new Blob([rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')], { type: 'text/csv' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `bromic-spec-pipeline-${scope}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
const toast = (m) => { let el = document.getElementById('toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; document.body.appendChild(el); } el.textContent = m; el.className = 'on'; clearTimeout(toast.t); toast.t = setTimeout(() => (el.className = ''), 2600); };
function bind(rerender) {
  const v = document.getElementById('view');
  RR = () => { const y = scrollY; rerender(); scrollTo(0, y); };
  const cxHi = (e, on) => { const g = e.target.closest && e.target.closest('.cx-n'); if (!g) return; const svg = g.closest('svg'), k = g.dataset.k; svg.classList.toggle('hi', on);
    svg.querySelectorAll('.cx-e').forEach((p) => p.classList.toggle('on', on && (p.dataset.a === k || p.dataset.b === k)));
    const ks = new Set([k]); if (on) svg.querySelectorAll('.cx-e.on').forEach((p) => { ks.add(p.dataset.a); ks.add(p.dataset.b); }); svg.querySelectorAll('.cx-n').forEach((n) => n.classList.toggle('on', on && ks.has(n.dataset.k))); };
  v.addEventListener('mouseover', (e) => cxHi(e, true)); v.addEventListener('mouseout', (e) => cxHi(e, false));
  addEventListener('scroll', () => { const b = document.querySelector('.sbar'), g = document.querySelector('.glance'); if (b && g) b.classList.toggle('on', g.getBoundingClientRect().bottom < 0); }, { passive: true });
  v.addEventListener('submit', (e) => { const f = e.target.closest('form[data-asg-add]'); if (!f) return; e.preventDefault(); const n = f.n.value.trim(); if (!n) return; let id = slug(n), i = 2; while (REP(id)) id = slug(n) + '-' + i++; BDS.put('rep', id, { name: n, title: f.t.value.trim(), team: f.dataset.asgAdd }); rerender(); toast(n + ' added. Assign markets, cities or opportunities below; Sync shares it.'); });
  aLoad(rerender);
  // Lead report sections: remember open or closed; printing opens every section.
  v.addEventListener('toggle', (e) => { const d = e.target; if (!d.matches || !d.matches('details.rs')) return; const o = rsState(); o[d.dataset.rs] = d.open; try { localStorage.setItem(RSK, JSON.stringify(o)); } catch (_) { /* not kept */ } }, true);
  addEventListener('beforeprint', () => document.querySelectorAll('details.rs').forEach((d) => { d.open = true; }));
  const keepFocus = (id, fn) => { const el = document.getElementById(id), pos = el ? el.selectionStart : 0; fn(); const n = document.getElementById(id); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (_) { /* not a text field */ } } };
  v.addEventListener('input', (e) => {
    const t = e.target.closest('[data-trk]'); if (t && t.tagName !== 'SELECT') { tset(t.dataset.trk, t.dataset.f, t.value); return; }
    if (e.target.id === 'gq') { const r = document.getElementById('gres'); if (r) r.innerHTML = search(e.target.value); return; }
    if (e.target.id === 'cq') { keepFocus('cq', () => setF({ cq: e.target.value })); return; }
    if (e.target.id === 'pq') keepFocus('pq', () => setF({ q: e.target.value }));
  });
  v.addEventListener('change', (e) => {
    const t = e.target.closest('select[data-trk]'); if (t) { tset(t.dataset.trk, 'stage', t.value); v.querySelectorAll(`select[data-trk="${t.dataset.trk}"]`).forEach((x) => { x.value = t.value; }); toast(`Stage set: ${t.value}. It is in My pipeline; Sync shares it with the team.`); return; }
    if (e.target.id === 'fmk' || e.target.id === 'fct') { location.hash = `#/pipe/${e.target.value}/${e.target.dataset.tab}${toQ()}`; return; }
    if (e.target.id === 'fph') { setF({ ph: e.target.value }); return; }
    if (e.target.id === 'fview') { if (e.target.value) location.hash = e.target.value; return; }
    const id = e.target.id, val = e.target.value;
    if (id === 'po') setF({ o: val, dir: '' }); if (id === 'pda') setF({ da: val }); if (id === 'phf') setF({ hf: +val });
    if (id === 'ppl') setF({ pl: e.target.checked }); if (id === 'ppe') setF({ pe: e.target.checked, np: e.target.checked ? false : F.np }); if (id === 'pnp') setF({ np: e.target.checked, pe: e.target.checked ? false : F.pe });
    if (e.target.matches('select[data-as]')) setF({ as: val });
    const ap = e.target.closest('select[data-asg-p],select[data-asg-t],select[data-asg-c],select[data-asg-m],select[data-asg-a]'); if (ap) { const d = ap.dataset, [bag, k] = d.asgP ? ['proj', d.asgP] : d.asgT ? ['terr', d.asgT] : d.asgC ? ['city', d.asgC] : d.asgM ? ['mkt', d.asgM] : ['acct', d.asgA]; aSet(bag, k, ap.value); const y = scrollY; rerender(); scrollTo(0, y); toast('Owner set. Sync shares it with the team.'); }
  });
  v.addEventListener('click', async (e) => {
    const hm = e.target.closest('[data-hm]'); if (hm) { try { localStorage.setItem(MK, hm.dataset.hm); } catch (_) { /* not kept */ } rerender(); return; }
    const fs = e.target.closest('[data-fset]'); if (fs) { const k = fs.dataset.fset; setF({ [k]: typeof FD[k] === 'boolean' ? fs.dataset.v === '1' : fs.dataset.v }); return; }
    const so = e.target.closest('[data-sort]'); if (so) { const k = so.dataset.sort; setF(F.o === k ? { dir: F.dir === 'rev' ? '' : 'rev' } : { o: k, dir: '' }); return; }
    if (e.target.closest('[data-saveview]')) { saveView(); return; }
    const dv = e.target.closest('[data-delview]'); if (dv) { const x = views().find((w) => w.id === dv.dataset.delview); if (x && confirm(`Remove the saved view "${x.name}"?`)) { BDS.del('view', x.id); rerender(); } return; }
    if (e.target.closest('[data-pmore]')) { PN += 60; RR(); return; }
    const rg = e.target.closest('[data-rsgo]'); if (rg) { e.preventDefault(); const d = document.getElementById('rs-' + rg.dataset.rsgo); if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' }); } return; }
    if (e.target.closest('[data-rsall]')) { const ds = [...v.querySelectorAll('details.rs')], op = ds.some((d) => !d.open); ds.forEach((d) => { d.open = op; }); return; }
    const ss = e.target.closest('[data-sseg]'); if (ss) { SSEG = ss.dataset.sseg; document.querySelectorAll('[data-sseg]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.sseg === SSEG)); document.querySelectorAll('[data-sq]').forEach((g) => { const r = document.getElementById(g.dataset.sq); if (r) r.innerHTML = search(g.value); }); const g = ss.closest('.sbox') && ss.closest('.sbox').querySelector('[data-sq]'); if (g) g.focus(); return; }
    const sb = e.target.closest('[data-subseg]'); if (sb) { setSeg(sb.dataset.subseg); rerender(); return; }
    const c = e.target.closest('[data-cat]'); if (c) { setF({ cat: c.dataset.cat }); return; }
    const jp = e.target.closest('[data-jump]'); if (jp) { e.preventDefault(); const el = document.getElementById(jp.dataset.jump); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    const kk = e.target.closest('[data-kk]'); if (kk) { setF({ kk: kk.dataset.kk }); return; }
    const k = e.target.closest('[data-fk]'); if (k) { setF({ fk: k.dataset.fk }); return; }
    const ak = e.target.closest('[data-ak]'); if (ak) { AN = 60; setF({ ak: ak.dataset.ak }); return; }
    if (e.target.closest('[data-amore]')) { AN += 60; RR(); return; }
    const ad = e.target.closest('[data-asg-del]'); if (ad) { const id = ad.dataset.asgDel, r = REP(id); if (r && confirm('Remove ' + r.name + '? Their territories and opportunities become unassigned.')) { ['mkt', 'terr', 'city', 'acct', 'proj'].forEach((b) => Object.keys(ASG[b]).forEach((k) => { if (ASG[b][k] === id) aSet(b, k, ''); })); BDS.del('rep', id); rerender(); } return; }
    const ab = e.target.closest('[data-asg]'); if (ab) { if (ab.dataset.asg === 'csv') aCsv(); return; }
    const x = e.target.closest('[data-export]'); if (x) { csv(x.dataset.export); return; }
    const cx = e.target.closest('[data-cexport]'); if (cx) { ccsv(cx.dataset.cexport); return; }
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
   <div class="acts" style="margin-top:12px">${P.cities[id] ? `<a class="btn pri" href="#/pipe/${id}/hot">City pipeline</a>` : ''}<a class="btn" href="#/c/${id}/${seg() === 'res' ? 'residential' : 'commercial'}">City plan</a></div>`;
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

// ---------- Today (home): the calls that can change a spec this week, and my follow-ups ----------
const MK = 'bromic-sales-hub-market';
const myMkt = () => { try { return localStorage.getItem(MK) || 'all'; } catch (e) { return 'all'; } };
// Home (owner, 11 Dec 2026: "Home too long"): three blocks, My calls today · My market at a glance · Search.
// "My calls today" is filled by the next phase's daily call list (H.homeCalls); until then it shows the calls that can change a spec.
function homeCalls() {
  skiCheck();
  const mk = myMkt(), inM = (p) => mk === 'all' || p.m === mk, own = H.homeCalls && H.homeCalls(mk);
  const top = active().filter(inM).sort((a, b) => score(b) - score(a)).slice(0, 6);
  const t = tload(), fol = Object.keys(t).filter((id) => PJ(id) && inM(PJ(id)) && t[id].due && !['Won', 'Lost'].includes(t[id].stage)).sort((a, b) => t[a].due.localeCompare(t[b].due)).slice(0, 5);
  const d0 = new Date().toISOString().slice(0, 10);
  return `<section class="today hb" id="calls"><div class="th"><div><div class="lbl">Today${mk === 'all' ? '' : ' · ' + esc((M(mk) || {}).n || '')}</div><h2>My calls today</h2></div><a class="btn" href="#/pipe/${mk}/hot">Full hot list →</a></div>
   ${own || (top.length ? cards(top, { ranked: true }) : '<p class="empty">No projects researched in this market yet. Choose another market below.</p>')}
   ${fol.length ? `<div class="fol"><div class="lbl" style="color:var(--steel)">My next steps</div><div class="due">${fol.map((id) => `<a href="#/p/${id}" class="${t[id].due < d0 ? 'late' : ''}"><b>${esc(t[id].due)}</b><span>${esc(t[id].next || 'Next step')}</span><em>${esc(PJ(id).n)} · ${esc(t[id].stage)}</em></a>`).join('')}</div></div>` : ''}</section>`;
}
function glance() {
  const mk = myMkt(), ms = SH.markets.filter((m) => P.projects.some((p) => p.m === m.id)), inM = (p) => mk === 'all' || p.m === mk;
  const A = active().filter(inM), t = tload(), vs = views(), nCity = new Set(A.map((p) => p.city)).size;
  const ext = H.home.map((f) => { try { return f(mk) || ''; } catch (e) { return ''; } }).join('');
  return `<section class="today hb" id="glance"><div class="th"><div><div class="lbl">At a glance</div><h2>My market</h2></div><span class="acts"><a class="btn" href="${mk === 'all' ? '#/markets' : '#/m/' + mk + '/commercial'}">${mk === 'all' ? 'Markets &amp; segments' : esc((M(mk) || {}).n) + ' plan'} →</a></span></div>
   <div class="mchips" role="group" aria-label="My market"><span class="lbl" style="color:var(--steel)">My market</span>${[['all', 'All'], ...ms.map((m) => [m.id, m.n])].map(([k, n]) => `<button class="cat" data-hm="${k}" aria-pressed="${mk === k}">${esc(n)}</button>`).join('')}${window.YACHT ? '<a class="cat" href="#/y" style="text-decoration:none">Marine</a>' : ''}</div>
   <div class="kstrip">${[[A.length, 'active projects', `#/pipe/${mk}/projects`], [A.filter((p) => p.wc).length, 'window closing', `#/pipe/${mk}/projects?s=wc`], [A.filter((p) => p.s === 'A').length, 'priority A', `#/pipe/${mk}/projects?s=A`], [retro().filter(inM).length, 'retrofit', `#/pipe/${mk}/retrofit`], [P.projects.filter(inM).reduce((n, p) => n + (p.contacts || []).length, 0), 'people to call', `#/pipe/${mk}/contacts`], [Object.keys(t).filter((id) => PJ(id) && inM(PJ(id))).length, 'in my pipeline', `#/pipe/${mk}/tracker`], [nCity, 'cities with projects', mk === 'all' ? '#/markets' : `#/m/${mk}/commercial`]].map(([n, l, h]) => `<a href="${h}"><b>${n.toLocaleString()}</b><span>${l}</span></a>`).join('')}</div>
   ${thin(A, `#/pipe/${mk}/projects?np=1`)}
   ${ext}
   <div class="svl"><span class="lbl" style="color:var(--steel)">Saved views</span>${vs.length ? vs.map((v) => `<span class="svc"><a href="${esc(v.hash)}">${esc(v.name)}</a><button type="button" data-delview="${esc(v.id)}" aria-label="Remove ${esc(v.name)}">×</button></span>`).join('') : '<span class="t">None yet. Filter any pipeline tab and choose Save view; the link is shareable too.</span>'}</div></section>`;
}
// ---------- Search: projects, people, firms, cities ----------
function search(q) {
  q = String(q || '').trim().toLowerCase(); if (q.length < 2) return '';
  const has = (...x) => x.join(' ').toLowerCase().includes(q);
  const SP = ALL.filter((p) => SSEG === 'all' || segIn(p, SSEG));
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
    + g('Cities', cs.length, cs.map((c) => `<a class="sr" href="#/c/${c.id}/${SSEG === 'res' ? 'residential' : 'commercial'}"><span><b>${esc(c.city)}</b><small>${esc(M(c.m).n)}${P.cities[c.id] ? ' · ' + SP.filter((p) => p.city === c.id).length + ' projects' : ''}</small></span></a>`).join(''));
  return out || `<p class="empty">Nothing matches "${esc(q)}"${SSEG === 'all' ? '' : ' in ' + SSEGS.find((x) => x[0] === SSEG)[1].toLowerCase()}.</p>`;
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
     <h3>People</h3>${C1.length ? `<div class="pgrid">${C1.map((c) => pcard(c, false)).join('')}</div>` : `<p class="empty">No one named for ${esc(mName(m))} yet. ${wide.length ? 'Start with the firm-wide contacts below and ask for the person who runs this market.' : 'Ask the main line for the person who leads hospitality or outdoor work here.'}</p>`}
     ${P1.length ? `<h3>Projects in the pipeline</h3>${cards(P1)}` : ''}
     ${A1.length ? `<h3>Other active projects <span class="l">not yet in the pipeline</span></h3>${actTable(A1)}` : ''}</section>`; };
  const keyMk = K ? K.markets.map(mName) : [], also = mk.filter((m) => !(K && K.markets.includes(m))).map(mName);
  return `<div class="crumbs">${homeBtn}<a class="btn" href="#/pipe/${LASTM || 'all'}/firms">← Firm roll-up</a></div>
  <div class="head"><div><div class="lbl">${esc(f.kind.join(' · ') || 'Firm')}${ka ? ' · key account' : ''}</div><h1 style="font-size:clamp(32px,4vw,48px)">${esc(f.n)}</h1><div class="sub">${esc(f.focus || '')}</div>${firmLine(f) ? `<div class="cl" style="margin-top:8px;font-size:15px">${firmLine(f)}</div>` : ''}</div>
   <div class="stats"><div><b>${ps.length + act.length}</b><span>projects</span></div><div><b>${mk.length}</b><span>market${mk.length === 1 ? '' : 's'}</span></div><div><b>${ppl.length}</b><span>people</span></div></div></div>
  ${K ? `<div class="spec" style="margin-bottom:18px"><b>Key account in ${esc(keyMk.join(', '))}${K.kind === 'architect' ? ' (architect / designer)' : ' (owner / operator)'}.</b> ${fit(K.fit)} ${esc(K.why || '')}${K.seg ? ` <span class="t">Work: ${esc(K.seg)}.</span>` : ''}${K.hq ? ` <span class="t">HQ ${esc(K.hq)}${K.offices.length ? '; offices ' + esc(K.offices.join(', ')) : ''}.</span>` : ''}${also.length ? ` <span class="t">Also on jobs in ${esc(also.join(', '))}: each market below has its own office and people.</span>` : ''}</div>` : ka ? `<div class="spec" style="margin-bottom:18px"><b>Key account.</b> ${ps.length} jobs in ${f.cities.length} cities${mk.length > 1 ? ` across ${mk.length} markets` : ''}: one owner, one pitch, a single standard for outdoor heat across the portfolio. Each market below has its own office and people.</div>` : ''}
  ${H.firm.map((fn) => { try { return fn(f) || ''; } catch (e) { return ''; } }).join('')}
  ${mk.length > 1 ? `<div class="fbar"><span class="cats">${mk.map((m) => `<a class="cat" href="#mk-${m}" data-jump="mk-${m}">${esc(mName(m))}</a>`).join('')}</span></div>` : ''}
  ${mk.map((m) => sec(m).replace('<section class="sg mkt">', `<section class="sg mkt" id="mk-${m}">`)).join('')}
  ${wide.length ? `<section class="sg"><h3>Firm-wide <span class="l">no office named in the source</span></h3><div class="pgrid">${wide.map((c) => pcard(c, false)).join('')}</div></section>` : ''}
  <div class="src">${[...f.src, ...(K ? K.src : [])].filter((u, i, a) => a.indexOf(u) === i).map((u) => lnk(u)).join(' · ')}${f.csrc ? ' · ' + lnk(f.csrc, 'contact source') : ''}</div>`;
}
// ---------- Pipeline health (from the former Leader view, owner, 8 Dec 2026: one management screen) ----------
// Spec windows by quarter and the biggest opportunities read from plans, for any slice of the pipeline.
const qLbl = (y) => `${Math.floor(y)} Q${Math.floor((y % 1) * 4) + 1}`;
const winQ = (p) => p.yr && p.s !== 'R' ? +(Math.floor((p.yr - 1.5) * 4) / 4).toFixed(2) : null;
function mQuarters(l) {
  const qs = []; for (let y = 2026.75; y < 2029.5; y += .25) qs.push(+y.toFixed(2));
  const mx = Math.max(...qs.map((x) => l.filter((p) => winQ(p) === x).length), 1);
  return `<section class="sg"><h3>Spec windows opening by quarter <span class="l">capacity plan</span></h3><p class="sub" style="font-size:14px;margin-top:0">Projects whose spec window (18 months before opening) starts each quarter, split by priority. Plan rep time and design-team layouts against it.</p>
   <div class="qbars">${qs.map((x) => { const q = l.filter((p) => winQ(p) === x), a = q.filter((p) => p.s === 'A').length, b = q.length - a;
     return `<div class="qb${x <= NOW && NOW < x + .25 ? ' now' : ''}"><div class="qc"><i class="a" style="height:${a / mx * 100}%" title="${a} priority A"></i><i class="b" style="height:${b / mx * 100}%" title="${b} B or C"></i></div><b>${q.length}</b><span>${qLbl(x)}</span></div>`; }).join('')}</div>
   <div class="lgd" style="margin-top:8px"><span><i class="sw1"></i>priority A</span><span><i class="sw2"></i>B or C</span><span>Earlier windows already open: ${l.filter((p) => winQ(p) != null && winQ(p) < qs[0]).length} projects</span></div></section>`;
}
function mBigOpps(l0, n = 10) {
  const l = l0.filter((p) => p.s !== 'R' && oppOf(p)).sort((a, b) => usdOf(b) - usdOf(a)).slice(0, n);
  return l.length ? `<section class="sg"><h3>Biggest opportunities read from plans <span class="l">top ${l.length}</span></h3><div class="kal">${l.map((p) => `<a href="#/p/${p.id}"><b>${esc(p.n)}</b><span>${esc(CITY(p.city).city)} · ${esc(when(p))} · ${oppOf(p).heaters} heaters</span><em>${money(oppOf(p), oppOf(p).total)}</em></a>`).join('')}</div><p class="sub" style="font-size:13px">Ranked across markets on rough exchange rates (ranking only; each value shows in its own currency at local list prices).</p></section>` : '';
}
// ---------- Manager's view (owner, 8 Dec 2026): the owner over three regional managers, drill down to market and city ----------
// Counts both segments (commercial and residential), whatever the switch says, and splits them.
const ORG = { n: 'Aayush Vishnoi', t: 'President, Global Heating',
  teams: [{ id: 'us', n: 'US Spec', mgr: 'Shaughn Ritchie', m: ['us'] }, { id: 'anzjp', n: 'ANZJP', mgr: 'Lukasz Jakobik', m: ['au', 'nz', 'jp'] }, { id: 'eu', n: 'EU', mgr: 'Jody Santamaria', m: ['uk', 'bnl', 'fr', 'de', 'it', 'ne', 'cee'] }] };
const TEAM = (id) => ORG.teams.find((t) => t.id === id);
function mstats(l) {
  const A = l.filter((p) => p.s !== 'R'), t = tload(), q2 = NOW + .5;
  const usd = A.reduce((s, p) => s + usdOf(p), 0), firms = new Set(A.flatMap((p) => (p.firms || []).map((f) => f[1])));
  return { act: A.length, a: A.filter((p) => p.s === 'A').length, wc: A.filter((p) => p.wc).length, r: l.length - A.length, res: A.filter((p) => segOf(p) === 'res').length,
    conf: A.length ? Math.round(A.filter((p) => (p.contacts || []).some((c) => c.status === 'confirmed')).length / A.length * 100) : 0,
    usd, plans: A.filter((p) => oppOf(p)).length, acc: firms.size, soon: A.filter((p) => p.yr && p.yr - 1.5 >= NOW - .25 && p.yr - 1.5 < q2).length,
    thin: A.filter((p) => p.s === 'A' && !(p.contacts || []).length).length, worked: l.filter((p) => t[p.id] && t[p.id].stage !== 'New').length };
}
const usdTxt = (v) => v ? `US$${v >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : Math.round(v / 1e3) + 'k'}` : '–';
const ini2 = (n) => n.split(/\s+/).map((x) => x[0]).join('').slice(0, 2);
const mKpi = (st) => `<div class="kstrip">${[[st.act, 'active projects'], [st.a, 'priority A'], [st.wc, 'window closing'], [st.soon, 'windows opening in 6 mo'], [st.acc, 'accounts'], [st.conf + '%', 'with a confirmed person'], [usdTxt(st.usd), `read from ${st.plans} plans`]].map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`).join('')}</div>`;
const mTable = (rows, first) => `<div class="tw"><table class="ros lt"><thead><tr><th>${first}</th><th>Active</th><th>A</th><th>Closing</th><th>Opening 6 mo</th><th>Residential</th><th>Accounts</th><th>Confirmed person</th><th>A, no person</th><th>From plans</th><th></th></tr></thead><tbody>
  ${rows.map(([name, st, href, go]) => `<tr><td>${name}</td><td>${st.act}</td><td>${st.a}</td><td>${st.wc}</td><td>${st.soon}</td><td>${st.res}</td><td>${st.acc}</td><td><span class="pbar"><i style="width:${st.conf}%"></i></span>${st.conf}%</td><td>${st.thin}</td><td>${usdTxt(st.usd)}</td><td><a href="${href}">${go} →</a></td></tr>`).join('')}</tbody></table></div>`;
const mCrumb = (team, m) => `<nav class="mcrumb" aria-label="Manager levels"><a href="#/mgr">${esc(ORG.n)}</a>${team ? ` › <a href="#/mgr/${team.id}">${esc(team.mgr)} · ${esc(team.n)}</a>` : ''}${m ? ` › <span>${esc(M(m).n)}</span>` : ''}</nav>`;
const mTop = (l, n) => l.filter((p) => p.s !== 'R').sort((a, b) => score(b) - score(a)).slice(0, n);
const mAcc = (l, n) => accountsOf(l.filter((p) => p.s !== 'R')).sort((a, b) => b.sc - a.sc).slice(0, n);
const mAccList = (l) => `<div class="kal">${mAcc(l, 10).map((a) => `<a href="#/f/${encodeURIComponent(a.f.k)}"><b>${esc(a.f.n)}</b><span>${esc(a.f.kind.join(', ') || 'Firm')} · ${a.ps.length} projects · ${a.nA} A${a.nWc ? ` · ${a.nWc} closing` : ''}</span><em>${esc([...a.cs].slice(0, 3).map((c) => CITY(c).city).join(', '))}</em></a>`).join('') || '<p class="empty">No accounts yet.</p>'}</div>`;
const mThin = (l) => { const t = l.filter((p) => p.s === 'A' && !(p.contacts || []).length).sort((a, b) => score(b) - score(a)).slice(0, 10);
  return `<div class="kal">${t.map((p) => `<a href="#/p/${p.id}"><b>${esc(p.n)}</b><span>${esc(CITY(p.city).city)} · ${esc(when(p))}</span><em>${esc(p.first || 'find the design team')}</em></a>`).join('') || '<p class="empty">Every priority A project has a person.</p>'}</div>`; };
function manager(teamId, mId, repId) {
  const team = teamId && TEAM(teamId), inT = (t) => (p) => t.m.includes(p.m);
  if (team && mId === 'rep') return aRep(team, repId);
  if (mId && team && team.m.includes(mId)) {
    const l = ALL.filter((p) => p.m === mId), cs = [...new Set(l.map((p) => p.city))].map((c) => [c, l.filter((p) => p.city === c)]).sort((a, b) => mstats(b[1]).a - mstats(a[1]).a);
    return `<div class="crumbs">${homeBtn}</div>${mCrumb(team, mId)}
    <div class="head"><div><div class="lbl">Manager's view · ${esc(team.mgr)}</div><h1 style="font-size:clamp(32px,4vw,48px)">${esc(M(mId).n)}</h1><div class="sub">${cs.length} researched cities. Commercial and residential together; the pipeline follows the switch at the top.</div></div><div class="phr"><a class="btn" href="#/pipe/${mId}/hot">Pipeline</a><a class="btn" href="#/pipe/${mId}/accounts">By account</a></div></div>
    ${mKpi(mstats(l))}
    <section class="sg"><h3>By city <span class="l">${cs.length}</span></h3>${mTable(cs.map(([c, x]) => [esc(CITY(c).city), mstats(x), `#/pipe/${c}/hot`, 'Pipeline']), 'City')}</section>
    <section class="sg"><h3>Calls that can change a spec <span class="l">top 8</span></h3><div class="plist">${mTop(l, 8).map((p, i) => row(p, i + 1)).join('')}</div></section>
    ${mQuarters(l)}${mBigOpps(l, 8)}
    <div class="g2 sg"><section><h3>Accounts to own <span class="l">top 10</span></h3>${mAccList(l)}</section><section><h3>Priority A with no person yet</h3>${mThin(l)}</section></div>`;
  }
  if (team) {
    const l = ALL.filter(inT(team)), st = mstats(l);
    return `<div class="crumbs">${homeBtn}</div>${mCrumb(team)}
    <div class="head"><div><div class="lbl">Manager's view · ${esc(team.n)}</div><h1 style="font-size:clamp(32px,4vw,48px)"><span class="mav big">${esc(ini2(team.mgr))}</span>${esc(team.mgr)}</h1><div class="sub">Manager, ${esc(team.n)}: ${team.m.map((m) => esc(M(m).n)).join(', ')}. Reports to ${esc(ORG.n)}.</div></div><div class="phr">${team.m.length === 1 ? `<a class="btn" href="#/pipe/${team.m[0]}/hot">Pipeline</a><a class="btn" href="#/pipe/${team.m[0]}/accounts">By account</a>` : ''}</div></div>
    ${mKpi(st)}
    <p class="sub sm">${repsOf(team.id).length - 1} reps · ${ALL.filter((p) => team.m.includes(p.m) && p.s === 'A' && !ownerOf(p)).length} priority A with no owner · <a href="#/mgr/${team.id}?t=owners">Owners and reps →</a></p>
    <section class="sg"><h3>By market <span class="l">drill down</span></h3>${mTable(team.m.map((m) => [`<a href="#/mgr/${team.id}/${m}"><b>${esc(M(m).n)}</b></a>`, mstats(ALL.filter((p) => p.m === m)), `#/mgr/${team.id}/${m}`, 'Open']), 'Market')}</section>
    ${team.m.length === 1 ? `<section class="sg"><h3>By city <span class="l">drill down</span></h3>${mTable([...new Set(l.map((p) => p.city))].map((c) => [esc(CITY(c).city), mstats(l.filter((p) => p.city === c)), `#/pipe/${c}/hot`, 'Pipeline']).sort((a, b) => b[1].a - a[1].a), 'City')}</section>` : ''}
    <section class="sg"><h3>Calls that can change a spec <span class="l">top 10</span></h3><div class="plist">${mTop(l, 10).map((p, i) => row(p, i + 1)).join('')}</div></section>
    ${mQuarters(l)}${mBigOpps(l)}
    <div class="g2 sg"><section><h3>Accounts to own <span class="l">top 10</span></h3>${mAccList(l)}</section><section><h3>Priority A with no person yet <span class="l">${st.thin}</span></h3>${mThin(l)}</section></div>`;
  }
  const g = mstats(ALL), un = SH.markets.filter((m) => !ORG.teams.some((t) => t.m.includes(m.id)) && ALL.some((p) => p.m === m.id));
  const card = (t) => { const st = mstats(ALL.filter(inT(t)));
    return `<a class="mcard" href="#/mgr/${t.id}"><div class="mh"><span class="mav">${esc(ini2(t.mgr))}</span><div><b>${esc(t.mgr)}</b><small>Manager, ${esc(t.n)}</small></div></div>
     <div class="mm">${t.m.map((m) => esc(M(m).n)).join(' · ')}</div>
     <div class="mn">${[[st.act, 'active'], [st.a, 'priority A'], [st.wc, 'closing'], [st.soon, 'opening 6 mo'], [usdTxt(st.usd), 'from plans'], [st.conf + '%', 'confirmed person']].map(([n, l]) => `<span><b>${n}</b>${l}</span>`).join('')}</div><div class="mm">${repsOf(t.id).length - 1} rep${repsOf(t.id).length === 2 ? "" : "s"} · ${ALL.filter((p) => t.m.includes(p.m) && p.s === 'A' && !ownerOf(p)).length} priority A with no owner</div><div class="go">Drill down and assign →</div></a>`; };
  return `<div class="crumbs">${homeBtn}</div>${mCrumb()}
  <div class="head"><div><div class="lbl">Manager's view</div><h1 style="font-size:clamp(32px,4vw,48px)"><span class="mav big">${esc(ini2(ORG.n))}</span>${esc(ORG.n)}</h1><div class="sub">${esc(ORG.t)}. Three regional managers; open a region, then a market, then a city.</div></div></div>
  ${mKpi(g)}
  <div class="morg">${ORG.teams.map(card).join('')}</div>
  ${un.length ? `<p class="note">Reporting to ${esc(ORG.n)} directly, no regional manager named yet: ${un.map((m) => `<a href="#/pipe/${m.id}/hot">${esc(M(m.id).n)}</a> (${mstats(ALL.filter((p) => p.m === m.id)).act} active)`).join(', ')}.</p>` : ''}
  <section class="sg"><h3>Regions side by side</h3>${mTable([...ORG.teams.map((t) => [`<b>${esc(t.n)}</b> <span class="t">${esc(t.mgr)}</span>`, mstats(ALL.filter(inT(t))), `#/mgr/${t.id}`, 'Open']), ...un.map((m) => [`<b>${esc(M(m.id).n)}</b> <span class="t">no manager named</span>`, mstats(ALL.filter((p) => p.m === m.id)), `#/pipe/${m.id}/hot`, 'Pipeline'])], 'Region')}
   <p class="sub" style="font-size:13px">"From plans" is the opportunity read from public drawings, converted to US dollars at rough rates for ranking only. Tracker progress lives on each rep's own device and is not rolled up here.</p></section>
  <section class="sg"><h3>Every market <span class="l">coverage</span></h3>${mTable(SH.markets.filter((m) => ALL.some((p) => p.m === m.id)).map((m) => { const t = teamOfM(m.id); return [`<b>${esc(m.n)}</b> <span class="t">${t ? esc(t.mgr) : 'no manager named'}</span>`, mstats(ALL.filter((p) => p.m === m.id)), t ? `#/mgr/${t.id}/${m.id}` : `#/pipe/${m.id}/hot`, t ? 'Open' : 'Pipeline']; }).sort((a, b) => b[1].a - a[1].a), 'Market')}</section>
  ${mQuarters(ALL)}
  ${mBigOpps(ALL, 12)}
  <div class="g2 sg"><section><h3>Accounts to own <span class="l">top 10</span></h3>${mAccList(ALL)}</section><section><h3>Priority A with no person yet <span class="l">${g.thin}</span></h3>${mThin(ALL)}</section></div>`;
}
// ---------- Assignments (owner, 8 Dec 2026: "ability to assign territories/opportunities to sales reps"; 11 Dec 2026: owner per
// market, city and key account, rep list edited on the page, starting empty) ----------
// Kept in the shared store (store.js): kind 'rep' (id → { name, title, team }) and kind 'assign' (id '<bag>:<key>' → { rep }), bags
// mkt, terr, city, acct (a firm key) and proj. The most specific wins: opportunity, then key account, city, territory, market. Saved here
// at once and shared with the team on Sync. apps/sales-hub/assign.json (how the Manager view published before) is merged in once.
const aEmpty = () => ({ reps: [], mkt: {}, terr: {}, city: {}, acct: {}, proj: {}, updated: '' });
let ASG = aEmpty();
const aRead = () => { const a = aEmpty(); if (window.BDS) { a.reps = BDS.list('rep').map((r) => ({ id: r.id, ...(r.data || {}) })).filter((r) => r.name).sort((x, y) => String(x.name).localeCompare(String(y.name)));
  for (const r of BDS.list('assign')) { const i = r.id.indexOf(':'), bag = r.id.slice(0, i), k = r.id.slice(i + 1); if (a[bag] && r.data && r.data.rep) a[bag][k] = r.data.rep; } } ASG = a; };
const aSet = (bag, k, rep) => { if (!window.BDS) return; if (rep) BDS.put('assign', bag + ':' + k, { rep }); else BDS.del('assign', bag + ':' + k); };
if (window.BDS) { aRead(); BDS.on((kind) => { if (kind === 'rep' || kind === 'assign' || kind === '*') aRead(); }); }
const AMK = 'bromic-bd-asg-migrated';
const aLoad = (after) => { let done = false; try { done = localStorage.getItem(AMK) === '1'; } catch (e) { /* private window */ } if (done || !window.BDS) return;
  const take = (d) => { if (!d) return 0; let n = 0; for (const r of d.reps || []) if (r.id && !BDS.get('rep', r.id)) { BDS.put('rep', r.id, { name: r.name, title: r.title || '', team: r.team }); n++; }
    for (const bag of ['mkt', 'terr', 'city', 'acct', 'proj']) for (const [k, v] of Object.entries(d[bag] || {})) if (v && !BDS.get('assign', bag + ':' + k)) { aSet(bag, k, v); n++; } return n; };
  let n = 0; try { const old = JSON.parse(localStorage.getItem('bromic-sh-assign-v1') || 'null'); if (old && old.doc) n += take(old.doc); } catch (e) { /* none kept */ }
  fetch('assign.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((d) => { n += take(d); try { localStorage.setItem(AMK, '1'); } catch (e) { /* not kept */ } if (n && after) after(); }).catch(() => {}); };
const slug = (s) => String(s).toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const mgrRep = (t) => ({ id: 'mgr-' + t.id, name: t.mgr, title: 'Manager, ' + t.n, team: t.id });
const repsOf = (tid) => { const t = TEAM(tid); return t ? [mgrRep(t), ...ASG.reps.filter((r) => r.team === tid)] : []; };
const allReps = () => [...ORG.teams.map(mgrRep), ...ASG.reps];
const REP = (id) => { if (!id) return null; const t = ORG.teams.find((x) => 'mgr-' + x.id === id); return t ? mgrRep(t) : ASG.reps.find((r) => r.id === id) || null; };
const teamOfM = (m) => ORG.teams.find((t) => t.m.includes(m));
const ownerOf = (p) => { const c = CITY(p.city), tk = p.m + ':' + (c.t || ((M(p.m) || { terr: [] }).terr[0] || [''])[0]);
  if (ASG.proj[p.id] && REP(ASG.proj[p.id])) return { r: REP(ASG.proj[p.id]), via: 'opportunity' };
  for (const [, k] of p.firms || []) if (ASG.acct[k] && REP(ASG.acct[k])) return { r: REP(ASG.acct[k]), via: 'key account' };
  if (ASG.city[p.city] && REP(ASG.city[p.city])) return { r: REP(ASG.city[p.city]), via: 'city' };
  if (ASG.terr[tk] && REP(ASG.terr[tk])) return { r: REP(ASG.terr[tk]), via: 'territory' };
  if (ASG.mkt[p.m] && REP(ASG.mkt[p.m])) return { r: REP(ASG.mkt[p.m]), via: 'market' }; return null; };
// Who is using this browser: the rep whose name matches the name on the Sync panel (store.js me()).
const myRep = () => { const n = String(window.BDS ? BDS.me() : '').trim().toLowerCase(); return n ? allReps().find((r) => String(r.name).trim().toLowerCase() === n) || null : null; };
const isMine = (p) => { const r = myRep(), o = r && ownerOf(p); return !!(o && o.r.id === r.id); };
const ownChip = (p) => { const o = ownerOf(p); return o ? `<span class="t-own" title="Assigned by ${o.via}">${esc(o.r.name)}</span>` : ''; };
const repOpts = (tid, cur, none) => `<option value="">${none}</option>${(tid ? repsOf(tid) : allReps()).map((r) => `<option value="${esc(r.id)}" ${cur === r.id ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}`;
const ownSel = (p) => { const t = teamOfM(p.m); if (!t) return ''; const o = ownerOf(p);
  return `<div><span>Owner</span><select data-asg-p="${p.id}" aria-label="Assign this opportunity">${repOpts(t.id, ASG.proj[p.id] || '', o && o.via !== 'opportunity' ? `${esc(o.r.name)} (by ${o.via})` : 'Unassigned')}</select><small>${o ? 'Assigned by ' + o.via : 'Set in the Manager view or here'}</small></div>`; };
function aBar() {
  return `<div class="abar"><span class="t">Owners are kept here at once and shared with the team on Sync. Reps start empty: add your team below.</span><span class="sp"></span>${moreMenu('<button class="btn" data-asg="csv">Export owners CSV</button>')}</div>`;
}
function aTeam(team) {
  const l = ALL.filter((p) => team.m.includes(p.m) && p.s !== 'R'), reps = repsOf(team.id);
  const mine = (r) => l.filter((p) => { const o = ownerOf(p); return o && o.r.id === r.id; });
  const unA = l.filter((p) => p.s === 'A' && !ownerOf(p)).sort((a, b) => score(b) - score(a));
  const terrRows = team.m.flatMap((m) => { const mk = M(m), ml = l.filter((p) => p.m === m); return [`<tr class="amkt"><td><b>${esc(mk.n)}</b> <span class="t">whole market</span></td><td>${ml.length}</td><td>${ml.filter((p) => p.s === 'A').length}</td><td><select data-asg-m="${m}" aria-label="Owner of ${esc(mk.n)}">${repOpts(team.id, ASG.mkt[m] || '', 'Unassigned')}</select></td></tr>`, ...mk.terr.map(([k, n]) => { const cs = SH.cities.filter((c) => c.m === m && (c.t || mk.terr[0][0]) === k && ALL.some((p) => p.city === c.id));
    const tl = l.filter((p) => p.m === m && cs.some((c) => c.id === p.city));
    return `<tr class="aterr"><td><b>${esc(mk.n)}${mk.terr.length > 1 ? ' · ' + esc(n) : ''}</b></td><td>${tl.length}</td><td>${tl.filter((p) => p.s === 'A').length}</td><td><select data-asg-t="${m}:${k}" aria-label="Owner of ${esc(n)}">${repOpts(team.id, ASG.terr[m + ':' + k] || '', 'Market owner')}</select></td></tr>`
      + cs.map((c) => { const cl = l.filter((p) => p.city === c.id); return `<tr class="acity"><td>${esc(c.city)}</td><td>${cl.length}</td><td>${cl.filter((p) => p.s === 'A').length}</td><td><select data-asg-c="${c.id}" aria-label="Owner of ${esc(c.city)}">${repOpts(team.id, ASG.city[c.id] || '', 'Territory owner')}</select></td></tr>`; }).join(''); })]; });
  return `<section class="sg" id="assign"><h3>Reps, territories and opportunities <span class="l">assign</span></h3>
   ${aBar()}
   <div class="areps">${reps.map((r) => { const ml = mine(r); return `<div class="arep"><span class="mav">${esc(ini2(r.name))}</span><div><a href="#/mgr/${team.id}/rep/${esc(r.id)}"><b>${esc(r.name)}</b></a><small>${esc(r.title || 'Sales rep')}</small><small>${ml.length} opportunities · ${ml.filter((p) => p.s === 'A').length} A · ${ml.filter((p) => p.wc).length} closing</small></div>${r.id.startsWith('mgr-') ? '' : `<button class="x" data-asg-del="${esc(r.id)}" aria-label="Remove ${esc(r.name)}">×</button>`}</div>`; }).join('')}
    <form class="aadd" data-asg-add="${team.id}"><input name="n" placeholder="Rep's name" aria-label="Rep's name" required><input name="t" placeholder="Title or patch (optional)" aria-label="Title"><button class="btn" type="submit">Add rep</button></form></div>
   <div class="tw"><table class="ros lt atab"><thead><tr><th>Territory and city</th><th>Active</th><th>A</th><th>Owner</th></tr></thead><tbody>${terrRows.join('')}</tbody></table></div>
   <h3 style="margin-top:22px">Priority A with no owner <span class="l">${unA.length}</span></h3>
   ${unA.length ? `<div class="tw"><table class="ros lt atab"><thead><tr><th>Opportunity</th><th>City</th><th>Window</th><th>Assign</th></tr></thead><tbody>${unA.slice(0, 30).map((p) => `<tr><td><a href="#/p/${p.id}">${esc(p.n)}</a></td><td>${esc(CITY(p.city).city)}</td><td>${esc(wstat(p)[0])}</td><td><select data-asg-p="${p.id}" aria-label="Assign ${esc(p.n)}">${repOpts(team.id, '', 'Unassigned')}</select></td></tr>`).join('')}</tbody></table></div>${unA.length > 30 ? `<p class="note">The first 30 by score; assign a territory or city to cover the rest.</p>` : ''}` : '<p class="empty">Every priority A opportunity has an owner.</p>'}
  </section>`;
}
function aRep(team, id) {
  const r = REP(id); if (!r) return `<p class="empty">No such rep. <a href="#/mgr/${team.id}">Back to ${esc(team.mgr)}</a></p>`;
  const l = ALL.filter((p) => { const o = ownerOf(p); return o && o.r.id === r.id; }), A = l.filter((p) => p.s !== 'R');
  const ts = Object.entries(ASG.terr).filter(([, v]) => v === r.id).map(([k]) => { const [m, t] = k.split(':'), mk = M(m); return mk.n + (mk.terr.length > 1 ? ' · ' + (mk.terr.find((x) => x[0] === t) || [, t])[1] : ''); });
  const cs = Object.entries(ASG.city).filter(([, v]) => v === r.id).map(([c]) => CITY(c).city);
  return `<div class="crumbs">${homeBtn}</div><nav class="mcrumb" aria-label="Manager levels"><a href="#/mgr">${esc(ORG.n)}</a> › <a href="#/mgr/${team.id}">${esc(team.mgr)} · ${esc(team.n)}</a> › <span>${esc(r.name)}</span></nav>
  <div class="head"><div><div class="lbl">Rep · ${esc(team.n)}</div><h1 style="font-size:clamp(32px,4vw,48px)"><span class="mav big">${esc(ini2(r.name))}</span>${esc(r.name)}</h1><div class="sub">${esc(r.title || 'Sales rep')}. Markets: ${esc(Object.entries(ASG.mkt).filter(([, v]) => v === r.id).map(([k]) => (M(k) || {}).n).join(', ') || 'none')}. Territories: ${esc(ts.join(', ') || 'none')}. Cities: ${esc(cs.join(', ') || 'none')}. Plus ${Object.values(ASG.proj).filter((v) => v === r.id).length} opportunities assigned one by one.</div></div></div>
  ${mKpi(mstats(l))}
  <section class="sg"><h3>Opportunities <span class="l">${A.length}, best to call first</span></h3><div class="plist">${A.sort((a, b) => score(b) - score(a)).slice(0, 60).map((p, i) => row(p, i + 1)).join('') || '<p class="empty">Nothing assigned yet.</p>'}</div>${A.length > 60 ? `<p class="note">The first 60 of ${A.length}.</p>` : ''}</section>`;
}
function aCsv() {
  const q = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"', rows = [['Kind', 'Key', 'Name', 'Owner', 'Team']];
  Object.entries(ASG.mkt).forEach(([k, v]) => rows.push(['Market', k, (M(k) || {}).n, (REP(v) || {}).name, (REP(v) || {}).team]));
  Object.entries(ASG.terr).forEach(([k, v]) => rows.push(['Territory', k, k, (REP(v) || {}).name, (REP(v) || {}).team]));
  Object.entries(ASG.acct).forEach(([k, v]) => rows.push(['Key account', k, (FIRM.get(k) || {}).n, (REP(v) || {}).name, (REP(v) || {}).team]));
  Object.entries(ASG.city).forEach(([k, v]) => rows.push(['City', k, CITY(k).city, (REP(v) || {}).name, (REP(v) || {}).team]));
  Object.entries(ASG.proj).forEach(([k, v]) => rows.push(['Opportunity', k, (PJ(k) || {}).n, (REP(v) || {}).name, (REP(v) || {}).team]));
  const b = new Blob(['﻿' + rows.map((r) => r.map(q).join(',')).join('\r\n')], { type: 'text/csv' }), u = URL.createObjectURL(b), a = document.createElement('a');
  a.href = u; a.download = 'bromic-assignments-' + new Date().toISOString().slice(0, 10) + '.csv'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000);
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
// Phase 2 (bd2.js) reads these.
const X2 = { P, PJ, FIRM, CITY, CAT, score, wstat, when, meter, reach, lead, people, email, subj, body, mailto, IC, esc, lnk, homeBtn, M, tload, tset, trk, STAGES, oppOf, usdOf, money, KEYN, COVER, FX, NOW, accountsOf,
  aTeam, ownerOf, REP, repsOf, allReps, myRep, isMine, ownChip, repOpts, ORG, TEAM, teamOfM, mstats, mKpi, mCrumb, ini2, slug, toast, inScope, active, retro, segIn, segOf, ST, pcard, daTxt, srcOld, urlDate, NM, moreMenu, phChip, badge, winQ, qLbl, usdTxt,
  cur: () => CUR, F: () => F, ASG: () => ASG, setF, rr: () => RR() };
window.PV = { x: X2, card, cards, ev, slnk, thin, isNew, upd, hooks: H, enhance, urg, urgOn, urgToggle, urgKey, cityPanel, openSearch, homeCalls, glance, views, toQ, syncState, today: homeCalls, cxChart, cxOrder, ALL, skiCheck, pdfCity, pdfFirms, manager, seg, setSeg, oppOf, money, pipe, spr, bind, cityBlock, search, searchBox, firm, myMkt, count: (f) => P.projects.filter(f).length, has: (c) => !!P.cities[c] };
})();
