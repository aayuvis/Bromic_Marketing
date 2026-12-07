// Sales Hub · Spec pipeline and Spec lead reports (SPR). Reads window.PIPE (pipeline.js) and the Sales Hub helpers (window.SHX).
// Every project is real and sourced; firms and roles only, no individual is named. Tracker state stays in this browser.
(function () {
const X = window.SHX, P = window.PIPE || { projects: [], firms: [], cities: {} }, SH = window.SH;
const { esc, lnk, M, CLIM, homeBtn } = X;
const CAT = { H: 'Hospitality', R: 'Restaurants', M: 'Multifamily', S: 'Senior living', W: 'Workplace', C: 'Clubs', V: 'Venues & food halls', P: 'Mixed-use' };
const CITY = (id) => SH.cities.find((c) => c.id === id) || { city: id };
const PJ = (id) => P.projects.find((p) => p.id === id);
const FIRM = new Map(P.firms.map((f) => [f.k, f]));
const NOW = 2026.93; // Dec 2026
const VERDICT = (p) => p.s === 'R' ? ['Retrofit', 'ret'] : p.s === 'A' ? (p.wc ? ['Pursue now · window closing', 'now'] : ['Pursue now', 'now']) : p.s === 'B' ? ['Nurture', 'nur'] : ['Watch', 'wat'];
const PHW = { Design: 6, Approved: 6, 'Under construction': 4, 'Fit-out': 2, Opened: 0 };
const score = (p) => ({ A: 30, B: 15, C: 5, R: 0 }[p.s] || 0) + (p.wc ? 12 : 0) + (p.hot ? (6 - p.hot) * 3 : 0) + ({ 1: 6, 2: 3 }[CITY(p.city).priority] || 0) + (PHW[p.ph] || 0);
const active = () => P.projects.filter((p) => p.s !== 'R'), retro = () => P.projects.filter((p) => p.s === 'R');

// ---------- tracker (this browser only) ----------
const STAGES = ['New', 'Contacted', 'Meeting held', 'Layout sent', 'Specified', 'Won', 'Lost'];
const TK = 'bromic-sales-hub-tracker-v1';
const tload = () => { try { return JSON.parse(localStorage.getItem(TK)) || {}; } catch (e) { return {}; } };
const tsave = (o) => { try { localStorage.setItem(TK, JSON.stringify(o)); } catch (e) { /* private window: not kept */ } };
const trk = (id) => tload()[id] || { stage: 'New', next: '', due: '', note: '' };
const stageSel = (id) => `<select class="stg" data-trk="${id}" data-f="stage" aria-label="Stage">${STAGES.map((s) => `<option ${trk(id).stage === s ? 'selected' : ''}>${s}</option>`).join('')}</select>`;

// ---------- sizing (templates/calculation-model.md) ----------
const COVER = { open: ['Open', .85], partly: ['Partly covered', 1], covered: ['Covered', 1.1] };
const PICK = (z) => z.cover === 'open'
  ? { n: 'Platinum Smart-Heat Electric 4500W', cov: 143, kw: 4.5, ctl: 'Affinity Smart-Heat Dimmer', mount: 'wall, beam or pole mounted, angled onto the seats' }
  : { n: 'Tungsten Smart-Heat Electric 4000W', cov: 130, kw: 4, ctl: 'Affinity Smart-Heat Dimmer', mount: z.cover === 'covered' ? 'recessed into the soffit or ceiling (Series II: dual fan-ventilated recess, no box to build)' : 'recessed or surface mounted in the canopy, pergola or shade structure' };
const units = (p) => M(p.m).units === 'imperial';
const cityClim = (p) => CLIM[CITY(p.city).clim || 'cool'];
const size = (p, z, areaIn) => {
  if (!areaIn) return null; const imp = units(p), ft2 = imp ? areaIn : areaIn * 10.764, pk = PICK(z), cl = cityClim(p), cv = COVER[z.cover];
  const n = Math.ceil(ft2 / (pk.cov * cv[1] * cl[1])); return { n, kw: +(n * pk.kw).toFixed(1), seats: Math.round(ft2 / 20), pk };
};

// ---------- shared bits ----------
const chip = (p) => { const [t, c] = VERDICT(p); return `<span class="vchip ${c}">${t}</span>`; };
const badge = (p) => `<span class="sc s${p.s}" title="${p.s === 'R' ? 'Opened: retrofit' : 'Priority ' + p.s}">${p.s}</span>`;
const teamLine = (p) => { const t = p.team || {}, rows = [['Arch', t.arch], ['Interiors', t.interiors], ['Landscape', t.landscape], ['Developer', t.developer], ['Operator', t.operator], ['GC', t.gc]].filter(([, v]) => v && !/^unknown/i.test(v)); return rows.length ? rows.map(([k, v]) => `<b>${k}</b> ${esc(v)}`).join(' · ') : '<b>Team</b> not published yet'; };
const row = (p, rank) => `<article class="prow${p.wc ? ' wc' : ''}">
  <div class="pl">${badge(p)}${rank ? `<div class="rk">#${rank}</div>` : ''}</div>
  <div class="pb"><a class="pn" href="#/p/${p.id}">${esc(p.n)}</a><div class="pa">${esc(CITY(p.city).city)} · ${esc((P.cities[p.city]?.zones || {})[p.z] || p.a)}</div>
   <div class="ptags"><span>${CAT[p.c]}</span><span>${esc(p.ph)}</span>${p.open ? `<span>Opens ${esc(p.open)}</span>` : ''}${p.wc ? '<span class="t-wc">Window closing</span>' : ''}${p.rv ? '<span>Renovation</span>' : ''}${p.zones.length ? `<span>${p.zones.length} outdoor zones</span>` : ''}${(p.contacts || []).length ? `<span class="t-ct">${p.contacts.length} contact${p.contacts.length > 1 ? 's' : ''}</span>` : ''}</div>
   <div class="pt">${teamLine(p)}</div>${p.why ? `<div class="pw">${esc(p.why)}</div>` : ''}</div>
  <div class="pr2"><a class="btn pri" href="#/p/${p.id}">Open SPR</a>${stageSel(p.id)}</div></article>`;

const norm2 = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12);
// ---------- pipeline ----------
const TABS = [['hot', 'Hot list'], ['projects', 'Projects'], ['retrofit', 'Retrofit'], ['firms', 'Firm roll-up'], ['windows', 'Windows'], ['contacts', 'Contacts'], ['tracker', 'My pipeline'], ['method', 'Method & gaps']];
let F = { q: '', cat: 'all', s: 'all' };
const inScope = (p, scope) => scope === 'all' || p.m === scope || p.city === scope || `${p.m}:${p.t}` === scope;
const scopeName = (scope) => scope === 'all' ? 'All markets' : M(scope) ? M(scope).n : scope.includes(':') ? `${M(scope.split(':')[0]).n} · ${M(scope.split(':')[0]).terr.find((t) => t[0] === scope.split(':')[1])[1]}` : CITY(scope).city;
const filt = (l) => { const q = F.q.toLowerCase(); return l.filter((p) => (F.cat === 'all' || p.c === F.cat) && (F.s === 'all' || (F.s === 'wc' ? p.wc : p.s === F.s)) && (!q || JSON.stringify(p).toLowerCase().includes(q))); };
const fbar = (withS) => `<div class="fbar"><input id="pq" type="search" placeholder="Search projects, firms, streets" value="${esc(F.q)}" aria-label="Search">
  ${withS ? `<select id="ps" aria-label="Priority"><option value="all">All priorities</option>${['A', 'B', 'C'].map((s) => `<option value="${s}" ${F.s === s ? 'selected' : ''}>${s} only</option>`).join('')}<option value="wc" ${F.s === 'wc' ? 'selected' : ''}>Window closing</option></select>` : ''}
  <span class="cats">${['all', ...Object.keys(CAT)].map((k) => `<button class="cat" data-cat="${k}" aria-pressed="${F.cat === k}">${k === 'all' ? 'All' : CAT[k]}</button>`).join('')}</span></div>`;
const scopeSel = (scope, tab) => {
  const ms = SH.markets.filter((m) => P.projects.some((p) => p.m === m.id));
  return `<select id="scope" aria-label="Scope" data-tab="${tab}"><option value="all">All markets</option>${ms.map((m) => `<optgroup label="${esc(m.n)}"><option value="${m.id}" ${scope === m.id ? 'selected' : ''}>All of ${esc(m.n)}</option>${m.terr.length > 1 ? m.terr.map(([k, n]) => `<option value="${m.id}:${k}" ${scope === m.id + ':' + k ? 'selected' : ''}>${esc(n)} territory</option>`).join('') : ''}${Object.keys(P.cities).filter((c) => CITY(c).m === m.id).map((c) => `<option value="${c}" ${scope === c ? 'selected' : ''}>${esc(CITY(c).city)}</option>`).join('')}</optgroup>`).join('')}</select>`;
};
function pipe(scope = 'all', tab = 'hot') {
  if (!TABS.some((t) => t[0] === tab)) tab = 'hot';
  const A = active().filter((p) => inScope(p, scope)), R = retro().filter((p) => inScope(p, scope));
  const firms = P.firms.filter((f) => f.projects.some((id) => inScope(PJ(id) || {}, scope)));
  const isCity = !!P.cities[scope];
  const stats = [[A.length, 'active projects'], [A.filter((p) => p.s === 'A').length, 'priority A'], [A.filter((p) => p.wc).length, 'window closing'], [R.length, 'retrofit'], [firms.length, 'firms'], [firms.filter((f) => f.cities.length > 1).length, 'multi-city firms'], [A.concat(R).reduce((n, p) => n + (p.contacts || []).length, 0), 'named contacts']];
  const body = { hot: () => vHot(A, scope), projects: () => vProjects(A), retrofit: () => vRetro(R), firms: () => vFirms(firms, scope), windows: () => vWindows(A), tracker: () => vTracker(scope), contacts: () => vContacts(A.concat(R), scope), method: () => vMethod(scope) }[tab]();
  return `<div class="crumbs">${homeBtn}${isCity ? `<a class="btn" href="#/c/${scope}/commercial">← ${esc(CITY(scope).city)} assessment</a>` : ''}</div>
  <div class="head"><div><div class="lbl">Spec pipeline · ${esc(scopeName(scope))}</div><h1 style="font-size:clamp(32px,4vw,48px)">${isCity ? esc(CITY(scope).city) + ' Spec Pipeline' : 'Spec Pipeline'}</h1>
   <div class="sub">Real projects where heat can still be specified, the firms behind them, and a lead report for each. Researched ${esc(P.built || 'Dec 2026')} from public sources.</div></div>${scopeSel(scope, tab)}</div>
  <div class="stats" style="margin-bottom:18px">${stats.map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`).join('')}</div>
  <nav class="ptabs" aria-label="Pipeline views">${TABS.map(([k, n]) => `<a href="#/pipe/${scope}/${k}" ${k === tab ? 'aria-current="page"' : ''}>${n}${k === 'tracker' ? ` <small>${Object.keys(tload()).filter((id) => PJ(id) && inScope(PJ(id), scope)).length}</small>` : ''}</a>`).join('')}</nav>
  <div id="pbody">${body}</div>`;
}
function vHot(A, scope) {
  const n = P.cities[scope] ? 10 : 25, l = A.slice().sort((a, b) => score(b) - score(a)).slice(0, n);
  return `<p class="intro">The ${n} projects where a call this month most likely changes the spec, ranked on priority, a closing window, the researcher's city rank, design phase and the city's priority. A flame edge means the window is closing.</p>
  <div class="lgd"><span><span class="sc sA">A</span>window open, real outdoor programme</span><span><span class="sc sB">B</span>nurture or late</span><span><span class="sc sC">C</span>watch</span><span><span class="sc sR">R</span>opened: retrofit</span></div>
  <div class="plist">${l.map((p, i) => row(p, i + 1)).join('') || '<p class="empty">No projects researched here yet.</p>'}</div>`;
}
function vProjects(A) {
  const l = filt(A).sort((a, b) => score(b) - score(a)), g = Object.keys(CAT).map((k) => [k, l.filter((p) => p.c === k)]).filter(([, x]) => x.length);
  return fbar(true) + (g.length ? g.map(([k, x]) => `<section class="pgrp"><h2>${CAT[k]} <small>${x.length}${x.filter((p) => p.rv).length ? ' · ' + x.filter((p) => p.rv).length + ' renovation' : ''}</small></h2><div class="plist">${x.map((p) => row(p)).join('')}</div></section>`).join('') : '<p class="empty">No projects match. Clear the search or pick All.</p>');
}
function vRetro(R) {
  const l = filt(R);
  return `<p class="intro">Opened since January 2025. These are retrofit and add-on conversations with the owner or operator: a terrace that empties when the evening turns cool is the opening line.</p>${fbar(false)}<div class="plist">${l.map((p) => row(p)).join('') || '<p class="empty">No retrofit properties here yet.</p>'}</div>`;
}
let FK = 'all';
function vFirms(firms, scope) {
  const kinds = ['all', 'Architect', 'Interiors', 'Landscape', 'Developer', 'Operator', 'Contractor', 'Restaurant group'];
  const l = firms.filter((f) => FK === 'all' || f.kind.includes(FK));
  return `<p class="intro">Every firm on a researched project, rolled up across cities and markets, so one relationship covers several jobs. A firm working in two or more cities is a <b>key account</b>: one owner, one pitch, every studio.</p>
  <div class="fbar"><span class="cats">${kinds.map((k) => `<button class="cat" data-fk="${k}" aria-pressed="${FK === k}">${k === 'all' ? 'All firms' : k}</button>`).join('')}</span></div>
  <div class="frm">${l.map((f) => { const ps = f.projects.map(PJ).filter(Boolean), ka = f.cities.length > 1, mk = [...new Set(f.cities.map((c) => CITY(c).m))];
    return `<article class="fcard${ka ? ' ka' : ''}"><div class="fh"><b>${esc(f.n)}</b>${ka ? '<span class="vchip now">Key account</span>' : ''}</div>
     <div class="fm">${esc(f.kind.join(', ') || 'Firm')} · ${ps.length} project${ps.length === 1 ? '' : 's'} · ${f.cities.map((c) => esc(CITY(c).city)).join(', ')}${mk.length > 1 ? ` · ${mk.length} markets` : ''}</div>
     ${Object.values(f.loc)[0] ? `<div class="fm">${esc(Object.values(f.loc)[0])}${f.web ? ' · ' + lnk('https://' + f.web, f.web) : ''}</div>` : f.web ? `<div class="fm">${lnk('https://' + f.web, f.web)}</div>` : ''}
     ${f.focus ? `<div class="fx">${esc(f.focus)}</div>` : ''}${firmLine(f) ? `<div class="fx cl">${firmLine(f)}</div>` : ''}
     ${(() => { const ppl = [...(f.people || []).map((c) => ({ ...c, status: c.status || 'firm lead' })), ...ps.flatMap((p) => (p.contacts || []).filter((c) => norm2(c.firm) === norm2(f.n)))].filter((c, i, a) => a.findIndex((x) => x.name === c.name) === i); return ppl.length ? `<div class="fpp">${ppl.slice(0, 4).map((c) => pcard(c, false)).join('')}</div>` : (f.roles ? `<div class="fx"><b>Ask for:</b> ${esc(f.roles)}</div>` : ''); })()}
     ${ps.length ? `<div class="fps">${ps.map((p) => `<a href="#/p/${p.id}">${badge(p)} ${esc(p.n)}</a>`).join('')}</div>` : ''}
     <div class="src">${f.src.slice(0, 2).map((u) => lnk(u)).join(' · ')}</div></article>`; }).join('') || '<p class="empty">No firms here yet.</p>'}</div>`;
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
let CQ = '';
function vContacts(l, scope) {
  const rows = [];
  l.forEach((p) => (p.contacts || []).forEach((c) => rows.push({ ...c, p })));
  const seen = new Set(); P.firms.filter((f) => f.projects.some((id) => inScope(PJ(id) || {}, scope))).forEach((f) => (f.people || []).forEach((c) => { const k = c.name + f.n; if (!rows.some((r) => r.name === c.name) && !seen.has(k)) { seen.add(k); rows.push({ ...c, firm: f.n, status: 'firm lead', role: (f.kind[0] || '').toLowerCase(), p: PJ(f.projects[0]) }); } }));
  const q = CQ.toLowerCase(), list = rows.filter((r) => !q || [r.name, r.title, r.firm, r.p && r.p.n, r.p && CITY(r.p.city).city].join(' ').toLowerCase().includes(q)).sort((a, b) => (ST[a.status] ?? 3) - (ST[b.status] ?? 3) || a.name.localeCompare(b.name));
  return `<p class="intro">Everyone named on a project in this view: architects, designers, developers, operators and contractors, with their published work phone, email and LinkedIn, and where each was found.</p>
  <div class="fbar"><input id="cq" type="search" placeholder="Search people, firms, projects, cities" value="${esc(CQ)}" aria-label="Search contacts"><button class="btn" data-cexport="${scope}">Export contacts CSV (${list.length})</button></div>
  <div class="ctab">${list.map((r) => `<div class="crow">${pcard(r)}<div class="cp">${r.p ? `<a href="#/p/${r.p.id}">${badge(r.p)} ${esc(r.p.n)}</a><div class="t">${esc(CITY(r.p.city).city)} · ${esc(RN[r.role] || r.role || '')}</div>` : ''}</div></div>`).join('') || '<p class="empty">No contacts in this view yet.</p>'}</div>`;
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
  return `<p class="intro">Your own pipeline: set a stage on any project and it appears here, with its next step and date. Kept in this browser only, on this device; export it to share or to move it into the CRM.</p>
  <div class="funnel">${by.map(([s, x]) => `<div class="fs"><b>${x.length}</b><span>${s}</span></div>`).join('')}</div>
  <div class="crumbs" style="margin-top:12px"><button class="btn" data-export="${scope}">Export CSV (${scope === 'all' ? 'whole pipeline' : esc(scopeName(scope))})</button></div>
  ${due.length ? `<section class="pgrp"><h2>Next steps <small>${due.length}</small></h2><div class="due">${due.map((p) => `<a href="#/p/${p.id}"><b>${esc(t[p.id].due)}</b> ${esc(t[p.id].next || 'Next step')} · ${esc(p.n)}</a>`).join('')}</div></section>` : ''}
  ${l.length ? by.filter(([, x]) => x.length).map(([s, x]) => `<section class="pgrp"><h2>${s} <small>${x.length}</small></h2><div class="plist">${x.map((p) => row(p)).join('')}</div></section>`).join('') : '<p class="empty">Nothing tracked yet. Set a stage on any project (the box beside Open SPR).</p>'}`;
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
function zonesTable(p) {
  const imp = units(p), u = imp ? 'ft²' : 'm²', st = tload()[p.id] || {}, areas = st.areas || {};
  return `<div class="ztab">${p.zones.map((z) => { const pk = PICK(z), aIn = areas[z.k] || (z.area ? (imp ? Math.round(z.area * 10.764) : z.area) : ''), s = size(p, z, +aIn);
    return `<div class="zrow"><div class="zk2">${z.k}</div><div><b>${esc(z.label)}</b> <span class="t">· ${esc(z.type)} · ${COVER[z.cover][0].toLowerCase()}${z.basis === 'assumed' ? ' (assumed)' : ''}</span>${z.note ? `<div class="t">${esc(z.note)}</div>` : ''}
      <div class="zp"><b>${pk.n}</b>, ${pk.mount}, on an <b>${pk.ctl}</b> with the Bromic Smart-Heat app.</div>
      <div class="zc"><label>Seating area <input type="number" min="0" step="1" inputmode="numeric" data-area="${p.id}" data-z="${z.k}" value="${esc(aIn)}" placeholder="${u}"> ${u}</label>
       <span class="zo" data-out="${z.k}">${s ? `= about ${s.seats} seats → <b>${s.n} × ${pk.n.replace('Smart-Heat Electric ', '')}</b> · ${s.kw} kW` : `Enter the area to size it (${pk.cov} ft² a heater before factors)`}</span></div></div></div>`; }).join('')}
   <div class="ztot" id="ztot">${totals(p)}</div>
   <p class="sub" style="font-size:13px;margin:8px 0 0">Heaters = area ÷ (coverage × cover × ${cityClim(p)[0].toLowerCase()} climate ${cityClim(p)[1]}). ${imp ? '' : 'Coverage is from Bromic US product data; the range, voltage and coverage for this market are to confirm with Product. '}Wi-Fi and app features need compatible Affinity controls, sold separately. Installed by a licensed electrician to the local electrical code. Areas you enter stay in this browser.</p></div>`;
}
function totals(p) {
  const imp = units(p), areas = (tload()[p.id] || {}).areas || {}; let n = 0, kw = 0, k = 0;
  p.zones.forEach((z) => { const a = +(areas[z.k] || (z.area ? (imp ? Math.round(z.area * 10.764) : z.area) : 0)); const s = size(p, z, a); if (s) { n += s.n; kw += s.kw; k++; } });
  return k ? `<b>${n} heaters · ${kw.toFixed(1)} kW connected</b> across ${k} of ${p.zones.length} zones, each zone on its own Affinity Smart-Heat Dimmer, with the Bromic Smart-Heat app. Share the kW with the electrical engineer before rough-in.` : 'Enter the zone areas to total the heaters and the electrical load.';
}
const ROLES = [['arch', 'Lead architect', 'Director of interior design, project director or project architect for the amenity levels'], ['local', 'Local architect', 'Project architect of record'], ['interiors', 'Interior designer', 'Hospitality design director or the FF&E lead'], ['landscape', 'Landscape architect', 'Principal or project landscape architect for the terraces and decks'], ['developer', 'Developer / owner', 'Development or project manager'], ['operator', 'Operator / brand', 'Technical services or design review for the brand'], ['gc', 'General contractor', 'Project manager; ask who holds the electrical package']];
// ---------- contacts (owner, 7 Dec 2026): published work details, each with its source ----------
const RO = { arch: 0, local: 1, interiors: 2, landscape: 3, developer: 4, operator: 5, gc: 6 }, ST = { confirmed: 0, 'firm lead': 1, likely: 2 };
const RN = { arch: 'Architect', local: 'Local architect', interiors: 'Interiors', landscape: 'Landscape', developer: 'Developer', operator: 'Operator', gc: 'Contractor' };
const people = (p) => (p.contacts || []).slice().sort((a, b) => (ST[a.status] ?? 3) - (ST[b.status] ?? 3) || (RO[a.role] ?? 9) - (RO[b.role] ?? 9));
const lead = (p) => { const l = people(p); return l.find((c) => c.role === 'arch' && c.status === 'confirmed') || l.find((c) => c.status === 'confirmed') || l.find((c) => c.role === 'arch') || l[0]; };
const ini = (n) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join('').toUpperCase();
const tel = (t) => t ? `<a href="tel:${esc(t.replace(/[^+\d]/g, ''))}">${esc(t)}</a>` : '';
const cline = (c) => [tel(c.phone), ...(c.emails && c.emails.length ? c.emails : c.email ? [c.email] : []).map((m) => `<a href="mailto:${esc(m)}">${esc(m)}</a>`), c.linkedin ? `<a href="${esc(c.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>` : '', c.src ? lnk(c.src, 'source') : ''].filter(Boolean).join(' · ');
const pcard = (c, firm) => `<div class="pc"><div class="av">${esc(ini(c.name))}</div><div><b>${esc(c.name)}</b> <span class="vchip ${c.status === 'confirmed' ? 'ok' : c.status === 'firm lead' ? 'nur' : 'wat'}">${esc(c.status)}</span><div class="t">${[c.title, firm !== false ? c.firm : ''].filter(Boolean).map(esc).join(' · ')}</div><div class="cl">${cline(c)}</div>${c.note ? `<div class="t">${esc(c.note)}</div>` : ''}</div></div>`;
const firmLine = (f) => f ? [tel(f.phone), ...(f.emails && f.emails.length ? f.emails : f.email ? [f.email] : []).map((m) => `<a href="mailto:${esc(m)}">${esc(m)}</a>`), f.web ? lnk('https://' + f.web, f.web) : '', f.address ? esc(f.address) : ''].filter(Boolean).join(' · ') : '';
function roster(p) {
  return `<table class="ros"><thead><tr><th>Role</th><th>Firm</th><th>People and contacts</th><th>Status</th></tr></thead><tbody>${ROLES.map(([k, r, ask]) => { const v = (p.team || {})[k], kn = v && !/^unknown/i.test(v); if (!kn && (k === 'local' || k === 'interiors' && !p.team?.arch)) return '';
    const f = kn ? p.firms.filter((x) => x[0] === k).map((x) => FIRM.get(x[1])).filter(Boolean) : [];
    return `<tr><td>${r}</td><td>${kn ? esc(v) + (f.length && f[0].web ? `<div class="t">${lnk('https://' + f[0].web, f[0].web)}${f[0].cities.length > 1 ? ' · key account, ' + f[0].cities.length + ' cities' : ''}</div>` : '') : '<span class="t">Not published</span>'}</td><td>${(() => { const ps = (p.contacts || []).filter((c) => c.role === k), fp = ps.length ? [] : (f[0]?.people || []).slice(0, 2);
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
const email = (p) => { const c = lead(p); return `${c && c.email ? 'To: ' + c.email + '\n' : ''}Subject: Heating for ${p.n}'s outdoor spaces

Hello${c ? ' ' + c.name.split(/\s+/)[0] : ''},

I came across ${p.n}${p.a ? ' (' + p.a + ')' : ''}${p.o ? '. ' + p.o.replace(/\.$/, '') + '.' : '.'}

Bromic Heating's design team can lay out heating for these outdoor areas on your plans at no cost: a 2D heating map showing where each heater goes, and an order list with the controls. It helps settle coverage and electrical loads before the outdoor package is fixed.

Would a short call next week be useful? I can send examples of hospitality terraces we have heated.

Kind regards,
`; };
function spr(id) {
  const p = PJ(id); if (!p) return '<p class="empty">Project not found.</p>' + homeBtn;
  const c = CITY(p.city), mk = M(p.m), [vt, vc] = VERDICT(p), st = trk(p.id), zname = (P.cities[p.city]?.zones || {})[p.z] || '';
  const others = P.projects.filter((q) => q.id !== p.id && q.firms.some((f) => p.firms.some((g) => g[1] === f[1]))).slice(0, 6);
  return `<div class="crumbs noprint">${homeBtn}<a class="btn" href="#/pipe/${p.city}/hot">← ${esc(c.city)} pipeline</a><a class="btn" href="#/pipe/all/hot">All markets</a><span class="sp"></span><button class="btn" data-copyemail="${p.id}">Copy first email</button><button class="btn pri" onclick="print()">Print or save as PDF</button></div>
  <article class="spr">
  <div class="sprh"><div><div class="lbl">Spec lead report · ${esc(c.city)}${zname ? ' · ' + esc(zname) : ''} · ${esc(mk.n)}</div><h1>${esc(p.n)}</h1><div class="sub">${esc(p.a)}</div>
   <div class="ptags" style="margin-top:10px"><span class="vchip ${vc}">${vt}</span><span>${CAT[p.c]}</span><span>${esc(p.ph)}</span>${p.open ? `<span>Opens ${esc(p.open)}</span>` : ''}${p.rv ? '<span>Renovation</span>' : ''}</div></div>
   <div class="trk noprint"><div class="lbl" style="color:var(--steel)">My pipeline</div>${stageSel(p.id)}<input type="text" data-trk="${p.id}" data-f="next" value="${esc(st.next)}" placeholder="Next step"><input type="date" data-trk="${p.id}" data-f="due" value="${esc(st.due)}" aria-label="Due"><textarea data-trk="${p.id}" data-f="note" placeholder="Notes (this browser only)">${esc(st.note)}</textarea></div></div>
  <div class="g2 sg"><section><h3>Verdict <span class="l">${vt}</span></h3><p class="why">${esc(p.why)}</p>${p.d ? `<p>${esc(p.d)}</p>` : ''}${p.o ? `<p><b>Outdoor programme:</b> ${esc(p.o)}</p>` : ''}
    <div class="spec"><b>Best first contact.</b> ${lead(p) ? '' : esc(p.first || 'The lead architect: ask for the project architect of the outdoor levels.')}${lead(p) ? pcard(lead(p)) + (p.first ? `<div class="t" style="margin-top:6px">${esc(p.first)}</div>` : '') : ''}</div></section>
   <section><h3>Outdoor zones <span class="l">${p.zones.length}</span></h3>${schematic(p)}</section></div>
  ${p.zones.length ? `<section class="sg"><h3>Heating options and sizing <span class="l">with controls</span></h3>${zonesTable(p)}</section>` : ''}
  <section class="sg"><h3>Project team <span class="l">${(p.contacts || []).length} people named</span></h3>${roster(p)}<p class="sub" style="font-size:13px">Published work contacts, each linked to where the name and title were found. <b>Confirmed</b>: a source ties the person to this project; <b>firm lead</b>: a principal or director, the best way in; <b>likely</b>: the right role at the firm. Titles and people move: check before calling.</p></section>
  <div class="g2 sg"><section><h3>Project intel</h3>${p.facts.length ? `<div class="kpis">${p.facts.map((f) => `<div><b>${esc(f.k)}</b><span>${esc(f.v || '')} ${f.src ? lnk(f.src) : ''}</span></div>`).join('')}</div>` : '<p class="empty">No figures published.</p>'}</section>
   <section><h3>Timeline</h3>${p.timeline.length ? `<ul class="tlv">${p.timeline.map((t) => `<li><b>${esc(t.d)}</b> ${esc(t.e)} ${t.src ? lnk(t.src) : ''}</li>`).join('')}${p.yr ? `<li class="win"><b>${(p.yr - 1.5).toFixed(0) === (p.yr - .5).toFixed(0) ? Math.floor(p.yr - 1) : Math.floor(p.yr - 1.5) + '–' + Math.floor(p.yr - .5)}</b> Spec window (assumed: 18 to 6 months before opening). ${NOW >= p.yr - 1.5 ? 'Open now.' : 'Not yet open.'}</li>` : ''}</ul>` : '<p class="empty">No dated milestones published.</p>'}</section></div>
  ${p.angle ? `<section class="sg"><h3>Design and revenue angle</h3><p>${esc(p.angle)}</p><p class="sub" style="font-size:14px">${c.climate ? esc(c.climate.text) + ' ' + lnk(c.climate.src) : ''}</p></section>` : ''}
  <section class="sg"><h3>Order of operations <span class="l">${p.zones.length ? 'zones ' + p.zones.map((z) => z.k).join(', ') : ''}</span></h3>${steps(p)}</section>
  ${others.length ? `<section class="sg noprint"><h3>Same firms, other jobs <span class="l">${others.length}</span></h3><div class="fps">${others.map((q) => `<a href="#/p/${q.id}">${badge(q)} ${esc(q.n)} · ${esc(CITY(q.city).city)}</a>`).join('')}</div></section>` : ''}
  ${p.verify ? `<section class="sg"><h3>To verify</h3><p>${esc(p.verify)}</p></section>` : ''}
  <section class="sg"><h3>Sources <span class="l">${p.src.length}</span></h3><div class="src" style="columns:2;column-gap:28px">${p.src.map((u) => `<div style="margin-bottom:4px">${lnk(u, u.replace(/^https?:\/\/(www\.)?/, '').slice(0, 90))}</div>`).join('')}</div>
   <p class="note">Researched ${esc(P.built || 'Dec 2026')} from public sources; check them before a call. Written with AI. Not reviewed.</p></section></article>`;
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
  v.addEventListener('input', (e) => {
    const a = e.target.closest('[data-area]'); if (a) { const o = tload(), r = o[a.dataset.area] = o[a.dataset.area] || { stage: 'New', next: '', due: '', note: '' }; r.areas = r.areas || {}; r.areas[a.dataset.z] = a.value; tsave(o);
      const p = PJ(a.dataset.area), z = p.zones.find((x) => x.k === a.dataset.z), s = size(p, z, +a.value), out = v.querySelector(`[data-out="${z.k}"]`);
      if (out) out.innerHTML = s ? `= about ${s.seats} seats → <b>${s.n} × ${s.pk.n.replace('Smart-Heat Electric ', '')}</b> · ${s.kw} kW` : `Enter the area to size it (${PICK(z).cov} ft² a heater before factors)`; const tt = document.getElementById('ztot'); if (tt) tt.innerHTML = totals(p); return; }
    const t = e.target.closest('[data-trk]'); if (t && t.tagName !== 'SELECT') { const o = tload(), r = o[t.dataset.trk] = o[t.dataset.trk] || { stage: 'New', next: '', due: '', note: '' }; r[t.dataset.f] = t.value; tsave(o); }
    if (e.target.id === 'cq') { CQ = e.target.value; const pos = e.target.selectionStart; rerender(); const n = document.getElementById('cq'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } return; }
    if (e.target.id === 'pq') { F.q = e.target.value; const pos = e.target.selectionStart; rerender(); const n = document.getElementById('pq'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }
  });
  v.addEventListener('change', (e) => {
    const t = e.target.closest('select[data-trk]'); if (t) { const o = tload(), r = o[t.dataset.trk] = o[t.dataset.trk] || { stage: 'New', next: '', due: '', note: '' }; r.stage = t.value; tsave(o); toast(`Stage set: ${t.value}. It is in My pipeline.`); return; }
    if (e.target.id === 'scope') location.hash = `#/pipe/${e.target.value}/${e.target.dataset.tab}`;
    if (e.target.id === 'ps') { F.s = e.target.value; rerender(); }
  });
  v.addEventListener('click', async (e) => {
    const c = e.target.closest('[data-cat]'); if (c) { F.cat = c.dataset.cat; rerender(); return; }
    const k = e.target.closest('[data-fk]'); if (k) { FK = k.dataset.fk; rerender(); return; }
    const x = e.target.closest('[data-export]'); if (x) { csv(x.dataset.export); return; }
    const cx = e.target.closest('[data-cexport]'); if (cx) { ccsv(cx.dataset.cexport); return; }
    const m = e.target.closest('[data-copyemail]'); if (m) { const t = email(PJ(m.dataset.copyemail)); try { await navigator.clipboard.writeText(t); toast('Email copied. Add the contact\'s name from the firm\'s site.'); } catch (_) { toast('Copy blocked by the browser.'); } }
  });
}
// City page: the city's pipeline in brief
function cityBlock(cityId) {
  const l = P.projects.filter((p) => p.city === cityId); if (!l.length) return '';
  const top = l.filter((p) => p.s !== 'R').sort((a, b) => score(b) - score(a)).slice(0, 5);
  return `<section style="margin-top:26px"><h3>Spec pipeline <span class="l">${l.length} projects</span></h3><div class="plist">${top.map((p, i) => row(p, i + 1)).join('')}</div><div class="crumbs" style="margin-top:12px"><a class="btn pri" href="#/pipe/${cityId}/hot">Open the ${esc(CITY(cityId).city)} pipeline</a><a class="btn" href="#/pipe/${cityId}/firms">Firm roll-up</a></div></section>`;
}
window.PV = { pipe, spr, bind, cityBlock, count: (f) => P.projects.filter(f).length, has: (c) => !!P.cities[c] };
})();
