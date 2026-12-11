// BD Hub upgrade, phase 2 (owner, 11 Dec 2026: "do all"; "enough information but simple for a sales rep"). Plugs into pipe.js
// through PV.hooks and PV.x; everything a rep makes is kept in the shared store (store.js) and shared with the team on Sync.
// Kinds: activity (a logged call, email or meeting with its outcome), outcome (a project's spec'd or lost, and lost to whom),
// rep and assign (owners, written by pipe.js), forecast-settings (the stage probabilities a leader sets).
//   Reps: today's five calls (Home), one-tap logging, alerts, proposal builder (#/p/<id>/proposal), firm relationship and meeting prep
//   (#/f/<key>/prep), content to bring, HubSpot exports. Leaders: the Manager view (#/mgr, #/lead) gains tabs: Activity, Win/loss,
//   Forecast, Owners, Research.
(function () {
if (!window.PV || !PV.x || !window.BDS) return;
const X = PV.x, H = PV.hooks, ALL = PV.ALL;
const { PJ, FIRM, CITY, CAT, score, wstat, when, reach, email, mailto, IC, esc, homeBtn, M, tset, trk, oppOf, money, KEYN, COVER, FX, NOW } = X;
const CLIM = (window.SHX && SHX.CLIM) || { mild: ['Mild', 1], cool: ['Cool', 0.85], cold: ['Cold', 0.7] };
const HUB = '../../#/'; // the Content Hub, one level up from apps/sales-hub
const ld = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const dAgo = (iso) => iso ? Math.floor((Date.now() - Date.parse(iso)) / 864e5) : null;
const ago = (iso) => { const n = dAgo(iso); return n == null ? '' : n <= 0 ? 'today' : n === 1 ? 'yesterday' : n < 14 ? n + ' days ago' : X.daTxt(iso.slice(0, 10)); };
const csvOut = (name, rows) => { const q = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  const b = new Blob(['﻿' + rows.map((r) => r.map(q).join(',')).join('\r\n')], { type: 'text/csv' }), u = URL.createObjectURL(b), a = document.createElement('a');
  a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1500); };
const segOk = (p) => X.segIn(p, PV.seg());

// ---------- 12 · Activity: one tap plus an outcome ----------
const OUT = { none: 'No answer', spoke: 'Spoke', specd: "Spec'd", lost: 'Lost' };
const CHN = { call: 'Call', email: 'Email', meet: 'Meeting' };
const COMP = ['Infratech', 'Heatscope', 'Heatstrip', 'Other', 'Not known'];
let ACT = null;
const acts = () => ACT || (ACT = BDS.list('activity').map((r) => ({ id: r.id, by: r.by, ...(r.data || {}) })).filter((a) => a.at && (a.p || a.f)).sort((a, b) => b.at.localeCompare(a.at)));
BDS.on((k) => { if (k === 'activity' || k === '*') ACT = null; });
const actsOf = (pid) => acts().filter((a) => a.p === pid);
const lastAct = (pid) => actsOf(pid)[0] || null;
const outOf = (pid) => { const o = BDS.get('outcome', pid); if (o && o.r) return o; const s = trk(pid).stage; return s === 'Won' || s === 'Specified' ? { r: 'specd', via: 'stage' } : s === 'Lost' ? { r: 'lost', via: 'stage' } : null; };
const repName = (a) => (a.rep && X.REP(a.rep) ? X.REP(a.rep).name : a.by || '');
function logAct(d) {
  const r = X.myRep(), id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  BDS.put('activity', id, { ...d, at: new Date().toISOString(), rep: r ? r.id : '' });
  if (d.p && (d.o === 'specd' || d.o === 'lost')) { BDS.put('outcome', d.p, { r: d.o, to: d.to || '', at: new Date().toISOString(), rep: r ? r.id : '' }); tset(d.p, 'stage', d.o === 'specd' ? 'Specified' : 'Lost'); }
  else if (d.p && d.o === 'spoke' && trk(d.p).stage === 'New') tset(d.p, 'stage', 'Contacted');
  return id;
}
const closeLog = () => { const o = document.getElementById('logp'); if (o) o.remove(); };
let LOG = null; // { p, f, c, ch, id }
function openLog(o) {
  closeLog(); LOG = { ch: 'call', ...o }; const p = o.p && PJ(o.p), f = o.f && FIRM.get(o.f), r = p ? reach(p) : null;
  const who = o.c || (r && r.c ? r.c.name : '') || (f ? f.n : '');
  const el = document.createElement('div'); el.id = 'logp'; el.className = 'syncp logp'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Log a touch');
  el.innerHTML = `<div class="spb lpb"><button class="spx" data-lg="x" aria-label="Close">×</button><div class="lbl">Log a touch</div><h2>${esc(p ? p.n : f ? f.n : '')}</h2>${who ? `<p class="sub sm">${esc(who)}</p>` : ''}
   <div class="lch" role="group" aria-label="How">${Object.entries(CHN).map(([k, n]) => `<button type="button" class="cat" data-lch="${k}" aria-pressed="${k === 'call'}">${n}</button>`).join('')}</div>
   <input type="text" id="lgnote" class="lgnote" placeholder="Note (optional, before you tap the outcome)" aria-label="Note">
   <div class="lout" role="group" aria-label="Outcome">${Object.entries(OUT).map(([k, n]) => `<button type="button" class="btn${k === 'spoke' ? ' pri' : ''}" data-lo="${k}">${n}</button>`).join('')}</div>
   <p class="sub sm">One tap on the outcome saves it. Spec'd and Lost also close the project's outcome. Shared with the team on Sync.</p></div>`;
  el.addEventListener('click', (e) => { if (e.target === el) closeLog(); });
  document.body.appendChild(el); const b = el.querySelector('[data-lo="spoke"]'); if (b) b.focus();
}
function lostTo(id) {
  const el = document.querySelector('#logp .spb'); if (!el) return;
  el.innerHTML = `<button class="spx" data-lg="x" aria-label="Close">×</button><div class="lbl">Logged · lost</div><h2>Lost to whom?</h2><div class="lout">${COMP.map((c) => `<button type="button" class="btn" data-lto="${esc(c)}" data-aid="${id}">${esc(c)}</button>`).join('')}</div><p class="sub sm">For the win/loss report. Skip if you do not know.</p>`;
}
document.addEventListener('click', (e) => {
  const lg = e.target.closest('[data-log]'); if (lg) { e.preventDefault(); openLog({ p: lg.dataset.log || '', f: lg.dataset.logf || '', c: lg.dataset.logc || '' }); return; }
  const la = e.target.closest('[data-logafter]'); if (la) { const pid = la.dataset.logafter; setTimeout(() => openLog({ p: pid }), 350); return; } // the tel: link dials; the log waits for the rep
  const ch = e.target.closest('[data-lch]'); if (ch && LOG) { LOG.ch = ch.dataset.lch; document.querySelectorAll('[data-lch]').forEach((b) => b.setAttribute('aria-pressed', String(b === ch))); return; }
  const lo = e.target.closest('[data-lo]'); if (lo && LOG) { const n = document.getElementById('lgnote'), o = lo.dataset.lo;
    const id = logAct({ p: LOG.p, f: LOG.f || (LOG.p ? ((PJ(LOG.p).firms || [])[0] || [])[1] || '' : ''), c: LOG.c || (LOG.p && reach(PJ(LOG.p)).c ? reach(PJ(LOG.p)).c.name : ''), ch: LOG.ch, o, note: n ? n.value.trim() : '' });
    X.toast(`Logged: ${CHN[LOG.ch]} · ${OUT[o]}. Sync shares it.`); if (o === 'lost' && LOG.p) { lostTo(id); return; } closeLog(); X.rr(); return; }
  const lt = e.target.closest('[data-lto]'); if (lt && LOG) { const to = lt.dataset.lto, a = BDS.get('activity', lt.dataset.aid); if (a) BDS.put('activity', lt.dataset.aid, { ...a, to }); if (LOG.p) BDS.patch('outcome', LOG.p, { to }); closeLog(); X.rr(); return; }
  if (e.target.closest('[data-lg="x"]')) { closeLog(); X.rr(); }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLog(); });
document.addEventListener('change', (e) => {
  const s = e.target.closest('select[data-outto]'); if (s) { BDS.patch('outcome', s.dataset.outto, { to: s.value }); X.toast('Saved. Sync shares it.'); return; }
  const me = e.target.closest('select[data-iam]'); if (me) { BDS.setMe(me.value); X.toast(me.value ? `You are ${me.value}. Mine now follows your owners.` : 'Cleared.'); X.rr(); }
});

// The card's one action: call (which then asks for the outcome), else email; and Log beside it.
H.cardAction = (p, r) => `${r.phone ? `<a class="ib call" href="tel:${esc(r.phone.replace(/[^+\d]/g, ''))}" data-logafter="${esc(p.id)}" title="${r.phoneFirm ? 'Firm line' : 'Direct'}: ${esc(r.phone)}">${IC.tel}<span>Call</span></a>`
  : r.email ? `<a class="ib" href="${esc(mailto(p, r.email))}">${IC.mail}<span>Email</span></a>` : ''}<button type="button" class="ib lgb" data-log="${esc(p.id)}" aria-label="Log a call or email on ${esc(p.n)}">Log</button>`;
const outChip = (p) => { const o = outOf(p.id); return o ? `<span class="t-out ${o.r}">${o.r === 'specd' ? "Spec'd" : 'Lost' + (o.to ? ' to ' + esc(o.to) : '')}</span>` : ''; };
const chgTxt = (p) => { const c = p.ch; if (!c) return ''; const bits = []; if (c.ph !== p.ph) bits.push(`${c.ph || 'no phase'} → ${p.ph}`); if (c.open !== p.open) bits.push(`opening now ${p.open || 'not published'}`); if (c.s !== p.s) bits.push(`priority ${c.s} → ${p.s}`); return bits.join(' · '); };
H.tag = (p) => { const a = lastAct(p.id);
  return `${p.ch ? `<span class="t-chg" title="${esc(chgTxt(p))}">Changed ${esc(X.daTxt(p.ch.d))}</span>` : ''}${outChip(p) || (a ? `<span class="t-touch" title="${esc(CHN[a.ch] || 'Touch')} by ${esc(repName(a))}">${esc(OUT[a.o] || 'Touched')} · ${esc(ago(a.at))}</span>` : '')}`; };
H.updated = (p) => { const a = lastAct(p.id), o = BDS.get('outcome', p.id); return [a && a.at, o && o.at].filter(Boolean).sort().pop() || ''; };
H.person = (c) => { const l = acts().filter((a) => a.c && a.c === c.name); return l.length ? `<div class="t ptouch">Ours: ${esc(OUT[l[0].o] || 'touched')} ${esc(ago(l[0].at))}${l.length > 1 ? ` · ${l.length} touches` : ''}</div>` : ''; };
const actList = (l, withProj) => l.length ? `<ul class="actl">${l.slice(0, 12).map((a) => `<li><b>${esc(X.daTxt(a.at.slice(0, 10)))}</b> ${esc(CHN[a.ch] || 'Touch')} · <span class="o-${a.o}">${esc(OUT[a.o] || '')}${a.to ? ' to ' + esc(a.to) : ''}</span>${a.c ? ' · ' + esc(a.c) : ''}${withProj && a.p && PJ(a.p) ? ` · <a href="#/p/${a.p}">${esc(PJ(a.p).n)}</a>` : ''} <span class="t">${esc(repName(a))}</span>${a.note ? `<div class="t">${esc(a.note)}</div>` : ''}</li>`).join('')}</ul>${l.length > 12 ? `<p class="t">${l.length - 12} earlier touches.</p>` : ''}` : '<p class="empty">Nothing logged yet.</p>';

// ---------- 17 · What to bring: a case study, a kit and a one-pager for the project's type ----------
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
function casesFor(ps, n = 1) {
  const l = L(); if (!l) return [];
  const segs = new Set(ps.flatMap((p) => (CMAP[p.c] || CMAP.H).seg)), mks = new Set(ps.flatMap((p) => [...(MKT[p.m] || []), ...(EU.has(p.m) ? ['EU'] : [])])), cities = [...new Set(ps.map((p) => CITY(p.city).city.toLowerCase().split(/[\s(,]+/)[0]))].filter((c) => c.length > 3);
  return l.cases.map((c) => { const loc = c.loc.toLowerCase(), near = cities.some((x) => loc.includes(x)), seg = c.seg.some((s) => segs.has(s)), mk = c.mk.some((m) => mks.has(m));
    return { c, near, seg, mk, v: (near ? 4 : 0) + (seg ? 3 : 0) + (mk ? 2 : 0) + (c.kind === 'case-study' ? 1.5 : c.kind === 'project' ? 0.5 : 0) }; })
    .filter((x) => x.seg || x.near).sort((a, b) => b.v - a.v).slice(0, n);
}
const kindTxt = (k) => k === 'case-study' ? 'Bromic case study' : k === 'project' ? 'Bromic gallery project' : 'Found on the web, draft';
const caseLink = (x) => `<a class="cl2" href="${HUB}cases/${encodeURIComponent(x.c.id)}" target="_blank" rel="noopener"><span class="k">${x.near ? 'Nearby install' : 'Case study'}</span><b>${esc(x.c.t.replace(/\s+[-–]\s+Bromic.*$/, ''))}</b><small>${esc(x.c.loc || '')} · ${esc(kindTxt(x.c.kind))}</small></a>`;
const kitsFor = (ps) => { const l = L(); if (!l) return []; const want = [...new Set(ps.flatMap((p) => (CMAP[p.c] || CMAP.H).kits))]; return want.map((id) => l.kits.find((k) => k.id === id)).filter(Boolean); };
const oneFor = (ps) => { const l = L(); if (!l) return []; const want = [...new Set(ps.flatMap((p) => (CMAP[p.c] || CMAP.H).retail))]; return want.map((id) => l.retail.find((k) => k.id === id)).filter(Boolean); };
const KT = { 'spec-kit': 'Spec kit', 'sales-kit': 'Sales kit', 'gated-guide': 'Guide' };
const kitLink = (k) => `<a class="cl2" href="${HUB}item/${encodeURIComponent(k.id)}" target="_blank" rel="noopener"><span class="k">${KT[k.type] || 'Kit'}</span><b>${esc(k.t)}</b><small>Content Hub</small></a>`;
const oneLink = (k) => `<a class="cl2" href="${HUB}retail/${encodeURIComponent(k.id)}" target="_blank" rel="noopener"><span class="k">One-pager</span><b>${esc(k.t)}</b><small>Prints to one page</small></a>`;
function bring(p) {
  if (!L()) return `<section class="sg"><h3>Bring to the call</h3><p class="sub sm">Case studies, spec kits and one-pagers are in the <a href="${HUB}cases" target="_blank" rel="noopener">Content Hub</a>.</p></section>`;
  const c = casesFor([p], 1), k = kitsFor([p])[0], o = oneFor([p])[0];
  return `<section class="sg"><h3>Bring to the call <span class="l">${esc(CAT[p.c] || 'project')}</span></h3><div class="cl2g">${c.map(caseLink).join('')}${k ? kitLink(k) : ''}${o ? oneLink(o) : ''}</div></section>`;
}

// ---------- 13 · Alerts: what moved since the last research ----------
const anyChg = ALL.some((p) => p.ch);
if (anyChg) H.filters.push({ key: 'chg', label: 'Changed', more: true, chips: [['1', 'Since the last research']], test: (p) => !!p.ch });
// ---------- 21 · Mine ----------
H.filters.unshift({ key: 'mine', label: 'Owner', chips: [['me', 'Mine'], ['none', 'No owner']], test: (p, v) => v === 'me' ? X.isMine(p) : !X.ownerOf(p) });

// ---------- 11 · Today's five calls ----------
const DK = 'bromic-bd-today';
const closed = (p) => !!outOf(p.id);
function rank(p) {
  const w = wstat(p)[1] === 'now' ? 1.5 : p.yr && p.yr - 1.5 <= NOW + 0.5 ? 1.2 : p.yr ? 1 : 0.8;
  const a = lastAct(p.id), d = a ? dAgo(a.at) : null, t = d == null ? 1 : d < 14 ? 0 : d < 30 ? 0.5 : 1;
  return score(p) * w * t + ((p.contacts || []).length ? 0.5 : 0);
}
function dailyIds(mk) {
  const me = X.myRep(), key = [ld(), mk, me ? me.id : '', PV.seg()].join('|');
  let st = null; try { st = JSON.parse(localStorage.getItem(DK) || 'null'); } catch (e) { st = null; }
  if (st && st.key === key && st.ids.length && st.ids.every((id) => PJ(id))) return { ids: st.ids, mine: st.mine };
  const pool = ALL.filter((p) => p.s !== 'R' && segOk(p) && (mk === 'all' || p.m === mk) && !closed(p)), mineL = me ? pool.filter(X.isMine) : [];
  const base = mineL.length >= 5 ? mineL : pool, ids = base.map((p) => [p, rank(p)]).filter(([, r]) => r > 0).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([p]) => p.id);
  try { localStorage.setItem(DK, JSON.stringify({ key, ids, mine: base === mineL })); } catch (e) { /* this visit only */ }
  return { ids, mine: base === mineL };
}
H.homeCalls = (mk) => {
  const { ids, mine } = dailyIds(mk), d0 = ld(), ps = ids.map(PJ).filter(Boolean);
  const done = (p) => actsOf(p.id).find((a) => a.at && ld(new Date(a.at)) === d0), nd = ps.filter(done).length;
  if (!ps.length) return '<p class="empty">No calls to make here today: every project is touched in the last two weeks or closed. Choose another market below.</p>';
  return `<p class="dhead"><b>${nd} of ${ps.length} done.</b> ${mine ? 'From the projects you own.' : 'Ranked by spec window, score and no touch in the last two weeks.'} Tap Call, then the outcome.</p>
   <div class="pkg dcalls">${ps.map((p, i) => { const a = done(p);
     return `<div class="dcall${a ? ' done' : ''}">${a ? `<div class="dk">Done · ${esc(OUT[a.o] || '')}</div>` : ''}${PV.card(p, { rank: i + 1 })}
      <details class="dmail"><summary>Email draft</summary><pre class="mailx">${esc(email(p))}</pre><div class="acts"><a class="ib" href="${esc(mailto(p, reach(p).email))}">${IC.mail}<span>Open in mail</span></a><button class="ib" data-copyemail="${p.id}">${IC.copy}<span>Copy</span></button><button class="ib" data-log="${p.id}">Log email</button></div></details></div>`; }).join('')}</div>`;
};
// Home's glance: who you are (so Mine works), then what moved since the last research.
H.home.push((mk) => {
  const me = X.myRep(), reps = X.allReps(), inM = (p) => (mk === 'all' || p.m === mk) && segOk(p);
  const who = me ? `<p class="iam">You are <b>${esc(me.name)}</b>${(() => { const n = ALL.filter((p) => p.s !== 'R' && X.isMine(p)).length; return n ? ` · <a href="#/pipe/${mk}/projects?mine=me">${n} projects you own →</a>` : ' · nothing assigned to you yet'; })()} <button type="button" class="linkb" data-iamx>Change</button></p>`
    : `<label class="iam">I am <select data-iam aria-label="Who you are"><option value="">Choose your name</option>${reps.map((r) => `<option>${esc(r.name)}</option>`).join('')}</select> <span class="t">so Mine and today's calls follow what you own. Reps are added in the Manager view.</span></label>`;
  const ch = ALL.filter((p) => p.ch && inM(p)).sort((a, b) => score(b) - score(a));
  const al = ch.length ? `<div class="alrt"><div class="lbl" style="color:var(--steel)">Moved since the research before · ${ch.length}</div>${ch.slice(0, 4).map((p) => `<a href="#/p/${p.id}"><b>${esc(p.n)}</b><span>${esc(chgTxt(p))}</span></a>`).join('')}${ch.length > 4 ? `<a class="linkb" href="#/pipe/${mk}/projects?chg=1">All ${ch.length} →</a>` : ''}</div>` : '';
  return who + al;
});
document.addEventListener('click', (e) => { if (e.target.closest('[data-iamx]')) { BDS.setMe(''); X.rr(); } });

// ---------- lead report additions ----------
H.spr.push((p) => {
  const l = actsOf(p.id), o = BDS.get('outcome', p.id), oc = outOf(p.id);
  const callTop = `<section class="sg"><h3>Our activity <span class="l">${l.length ? l.length + ' logged' : 'none yet'}</span></h3>
    <div class="acts noprint"><button class="btn pri" data-log="${p.id}">Log a call or email</button></div>
    ${oc ? `<p class="oc">Outcome: <b>${oc.r === 'specd' ? "Spec'd" : 'Lost'}</b>${oc.r === 'lost' ? ` to <select data-outto="${p.id}" aria-label="Lost to">${['', ...COMP].map((c) => `<option ${((o && o.to) || '') === c ? 'selected' : ''} value="${esc(c)}">${c || 'not recorded'}</option>`).join('')}</select>` : ''}${o && o.at ? ` <span class="t">${esc(X.daTxt(o.at.slice(0, 10)))}</span>` : ''}</p>` : ''}
    ${actList(l)}</section>`, call = bring(p);
  const why = p.ch ? `<p class="spec"><b>Changed since the research of ${esc(X.daTxt(p.ch.since))}:</b> ${esc(chgTxt(p))}.</p>` : '';
  const zones = `<p class="noprint" style="margin-top:14px"><a class="btn pri" href="#/p/${p.id}/proposal">${IC.doc} Build a proposal from these zones</a></p>`;
  return { callTop, call, why, zones };
});

// ---------- 15 · Firm relationship, owner and meeting prep ----------
const firmPs = (f) => f.projects.map(PJ).filter(Boolean);
H.firm.push((f) => {
  const ps = firmPs(f), ids = new Set(ps.map((p) => p.id)), l = acts().filter((a) => ids.has(a.p) || a.f === f.k), spoke = [...new Set(l.filter((a) => a.c && a.o !== 'none').map((a) => a.c))];
  const own = X.ASG().acct[f.k], won = ps.filter((p) => (outOf(p.id) || {}).r === 'specd').length, lost = ps.filter((p) => (outOf(p.id) || {}).r === 'lost').length;
  const rows = ps.filter((p) => actsOf(p.id).length || outOf(p.id)).concat(ps.filter((p) => !actsOf(p.id).length && !outOf(p.id) && p.s !== 'R')).slice(0, 30);
  return `<section class="rel"><div class="relh"><div><div class="lbl">Our relationship</div><div class="reln"><span><b>${l.length}</b> touches</span><span><b>${spoke.length}</b> people spoken to</span><span><b>${won}</b> spec'd</span><span><b>${lost}</b> lost</span>${l[0] ? `<span>last ${esc(ago(l[0].at))}</span>` : ''}</div></div>
   <div class="relact"><label class="fc"><span>Account owner</span><select data-asg-a="${esc(f.k)}" aria-label="Account owner">${X.repOpts(null, own || '', 'No owner')}</select></label><a class="btn pri" href="#/f/${encodeURIComponent(f.k)}/prep">Meeting prep</a><button class="btn" data-log="" data-logf="${esc(f.k)}">Log a touch</button></div></div>
   ${spoke.length ? `<p class="sub sm">Spoken to: ${spoke.map(esc).join(', ')}</p>` : ''}
   <details class="reld"${l.length ? ' open' : ''}><summary>Projects and our activity · ${ps.length}</summary><div class="tw"><table class="ros"><thead><tr><th>Project</th><th>City</th><th>Phase</th><th>Touches</th><th>Last</th><th>Outcome</th><th>Owner</th></tr></thead><tbody>${rows.map((p) => { const a = actsOf(p.id), oc = outOf(p.id), ow = X.ownerOf(p);
     return `<tr><td><a href="#/p/${p.id}">${esc(p.n)}</a></td><td>${esc(CITY(p.city).city)}</td><td>${esc(p.ph)}</td><td data-v="${a.length}">${a.length}</td><td data-v="${a[0] ? a[0].at : ''}">${a[0] ? esc(OUT[a[0].o]) + ' · ' + esc(ago(a[0].at)) : '<span class="t">none</span>'}</td><td>${oc ? (oc.r === 'specd' ? "Spec'd" : 'Lost' + (oc.to ? ' to ' + esc(oc.to) : '')) : ''}</td><td>${ow ? esc(ow.r.name) : ''}</td></tr>`; }).join('')}</tbody></table></div>
   ${l.length ? `<h4>Log</h4>${actList(l, true)}` : ''}</details></section>`;
});

// ---------- 16 · Meeting prep: one printable page per account ----------
function prep(k) {
  const f = FIRM.get(decodeURIComponent(k)); if (!f) return `<div class="crumbs">${homeBtn}</div><p class="empty">Firm not found.</p>`;
  const ps = firmPs(f), live = ps.filter((p) => p.s !== 'R').sort((a, b) => score(b) - score(a)), l = acts().filter((a) => ps.some((p) => p.id === a.p) || a.f === f.k);
  const ppl = [...(f.people || []).map((c) => ({ ...c, status: c.status || 'firm lead' })), ...ps.flatMap((p) => (p.contacts || []).filter((c) => String(c.firm || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12) === f.n.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12)))].filter((c, i, a) => c.name && a.findIndex((x) => x.name === c.name) === i).sort((a, b) => (X.ST[a.status] ?? 3) - (X.ST[b.status] ?? 3)).slice(0, 8);
  const cs = casesFor(live.length ? live : ps, 6), kits = kitsFor(live.length ? live : ps), ones = oneFor(live.length ? live : ps), own = X.REP(X.ASG().acct[f.k]);
  const cities = [...new Set(ps.map((p) => CITY(p.city).city))];
  return `<div class="crumbs noprint">${homeBtn}<a class="btn" href="#/f/${encodeURIComponent(f.k)}">← ${esc(f.n)}</a><span class="sp"></span><button class="btn pri" onclick="print()">${IC.print} Print or PDF</button></div>
  <article class="prep"><div class="head"><div><div class="lbl">Meeting prep · ${esc(X.daTxt(ld()))}${own ? ' · owner ' + esc(own.name) : ''}</div><h1 style="font-size:clamp(30px,4vw,44px)">${esc(f.n)}</h1><div class="sub">${esc(f.kind.join(', ') || 'Firm')} · ${esc(cities.slice(0, 6).join(', '))}${cities.length > 6 ? ' +' + (cities.length - 6) : ''}</div></div>
   <div class="stats"><div><b>${live.length}</b><span>live projects</span></div><div><b>${l.length}</b><span>our touches</span></div><div><b>${ppl.length}</b><span>people</span></div></div></div>
  ${f.focus || (f.key && f.key.why) ? `<p class="why">${esc((f.key && f.key.why) || f.focus)}</p>` : ''}
  <section class="sg"><h3>Live projects <span class="l">${live.length}, best first</span></h3>${live.length ? `<div class="tw"><table class="ros"><thead><tr><th>Project</th><th>City</th><th>Phase</th><th>Opens</th><th>Window</th><th>Zones</th><th>Ours</th></tr></thead><tbody>${live.slice(0, 15).map((p) => { const a = lastAct(p.id), oc = outOf(p.id);
    return `<tr><td><a href="#/p/${p.id}">${esc(p.n)}</a>${p.why ? `<div class="t">${esc(p.why)}</div>` : ''}</td><td>${esc(CITY(p.city).city)}</td><td>${esc(p.ph)}</td><td>${esc(when(p))}</td><td>${esc(wstat(p)[0])}</td><td>${p.zones.map((z) => esc(z.label)).join('; ') || '<span class="t">ask for the outdoor plans</span>'}</td><td>${oc ? (oc.r === 'specd' ? "Spec'd" : 'Lost') : a ? esc(OUT[a.o]) + ', ' + esc(ago(a.at)) : '<span class="t">not yet</span>'}</td></tr>`; }).join('')}</tbody></table></div>${live.length > 15 ? `<p class="t">The first 15 of ${live.length}.</p>` : ''}` : '<p class="empty">No live projects in the pipeline: a retrofit or portfolio conversation.</p>'}</section>
  <div class="g2"><section class="sg"><h3>People <span class="l">${ppl.length}</span></h3>${ppl.length ? ppl.map((c) => X.pcard(c, false)).join('') : '<p class="empty">No one named yet: ask the main line for the person who leads outdoor or hospitality work.</p>'}</section>
   <section class="sg"><h3>Our history <span class="l">${l.length}</span></h3>${actList(l, true)}</section></div>
  <section class="sg"><h3>Bromic installs and case studies to show <span class="l">${cs.length}</span></h3>${cs.length ? `<div class="cl2g">${cs.map(caseLink).join('')}</div>` : `<p class="empty">${L() ? 'No close match: browse every case study in the' : 'Case studies are in the'} <a href="${HUB}cases" target="_blank" rel="noopener">Content Hub</a>.</p>`}</section>
  <section class="sg"><h3>To leave behind <span class="l">from the Content Hub</span></h3>${kits.length || ones.length ? `<div class="cl2g">${kits.slice(0, 3).map(kitLink).join('')}${ones.slice(0, 2).map(oneLink).join('')}</div>` : `<p class="sub sm"><a href="${HUB}retail" target="_blank" rel="noopener">Sales &amp; Retail</a> and <a href="${HUB}whitepapers" target="_blank" rel="noopener">Downloads</a> in the Content Hub.</p>`}</section>
  <section class="sg"><h3>What we offer</h3><ul class="offer"><li>Bromic's free design service: a dedicated designer, a 2D heating map and a personalised order list for each outdoor area.</li><li>Every heater with its Affinity Smart-Heat controller (Affinity Eclipse controller for Eclipse) and the Bromic Smart-Heat app. Wi-Fi and app features need compatible Affinity controls, sold separately.</li>${ps.some((p) => p.m === 'us') ? '<li>In the US, the one-hour AIA-approved lunch-and-learn on outdoor heating (1 LU) for the studio.</li>' : ''}</ul></section>
  <p class="note">Research from public sources; check before the meeting. Our activity is what the team has logged and shared on Sync. Not reviewed.</p></article>`;
}
const firm0 = PV.firm;
PV.firm = (k) => ((location.hash.split('?')[0].split('/')[3] === 'prep') ? prep(k) : firm0(k));

// ---------- 14 · Proposal builder ----------
let PRICES = null, PRL = false;
const loadPrices = () => { if (PRICES || PRL) return; PRL = true; fetch('tools/prices.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : {})).then((j) => { PRICES = j || {}; X.rr(); }).catch(() => { PRICES = {}; X.rr(); }); };
const HEAT = ['tungsten-select-2000', 'tungsten-select-3000', 'tungsten-select-4000', 'tungsten-select-6000', 'tungsten-coastal-4000', 'tungsten-coastal-6000', 'tungsten-s1-2000', 'tungsten-s1-3000', 'tungsten-s1-4000', 'tungsten-s1-6000', 'platinum-electric-2300', 'platinum-electric-3400', 'platinum-electric-4500', 'eclipse-electric-2900'];
const CTL = ['affinity-dimmer', 'affinity-dimmer-2ch', 'affinity-dimmer-5ch', 'affinity-onoff', 'affinity-onoff-2ch', 'affinity-onoff-5ch', 'affinity-eclipse', 'affinity-eclipse-5ch'];
const isEcl = (k) => /^eclipse/.test(k), ctlOk = (h, c) => isEcl(h) === /eclipse/.test(c);
// The Hub's calculation model (templates/calculation-model.md) with the lead report's two defaults: covered or partly covered zones
// Tungsten Smart-Heat Electric 4000W (130 ft²), open zones Platinum Smart-Heat Electric 4500W (143 ft²).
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
  const pm = PRICES[p.m] || null, o = propOf(p), r = reach(p), me = X.myRep(), cl = CLIM[CITY(p.city).clim || 'cool'] || CLIM.cool;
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
    <tr><td data-l="Item"><select class="noprint" data-pz="${i}" data-pf="c" aria-label="Controller">${opt(CTL.filter((c) => ctlOk(q.h, c)), q.c)}</select><span class="onlyprint">${esc(KEYN(q.c))}</span></td><td class="num" data-l="Qty"><input type="number" min="1" value="${q.cq || 1}" data-pz="${i}" data-pf="cq" aria-label="Controllers"></td>${cell(q.c, +q.cq || 1)}</tr></tbody>`).join('');
  const notes = [...used].map((k) => pr(k)).filter(Boolean).filter((x, i, a) => a.findIndex((y) => y.seller === x.seller && y.seen === x.seen) === i);
  const nH = o.z.reduce((n, q) => n + (+q.q || 0) + (q.extra || []).filter((x) => !/^affinity/.test(x.key)).reduce((m, x) => m + x.qty, 0), 0);
  return `<div class="crumbs noprint">${homeBtn}<a class="btn" href="#/p/${p.id}">← Lead report</a><span class="sp"></span><button class="btn pri" onclick="print()">${IC.print} Print or PDF</button></div>
  <article class="prop"><div class="proph"><img src="../../images/portfolio/bromic-logo.png" alt="Bromic Heating" class="plogo"><div><div class="lbl">Heating proposal · draft · ${esc(X.daTxt(ld()))}</div><h1>${esc(p.n)}</h1><div class="sub">${esc(p.a || CITY(p.city).city)}</div>
   <p class="sub sm">${r.c ? `For ${esc(r.c.name)}${r.c.firm ? ', ' + esc(r.c.firm) : ''}` : r.firm ? `For ${esc(r.firm.n)}` : ''}${me ? ` · prepared by ${esc(me.name)}, Bromic Heating` : ''}</p></div></div>
  <p class="noprint sub sm">Built from the lead report's zones${p.hp ? ' and the heater plan read from the public drawings' : ''}. Change a model or a quantity; an area sizes the default heater by the Hub's calculation model (area ÷ (coverage × cover × climate, ${esc(cl[0].toLowerCase())} ${cl[1]})). Changes stay on this page until you leave it.</p>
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

// ---------- 24 · HubSpot exports from the view on screen ----------
const CTRY = { us: 'United States', ca: 'Canada', au: 'Australia', nz: 'New Zealand', uk: 'United Kingdom', de: 'Germany', it: 'Italy', fr: 'France', jp: 'Japan' };
const STAGE_HS = { New: 'Appointment Scheduled', Contacted: 'Qualified To Buy', 'Meeting held': 'Presentation Scheduled', 'Layout sent': 'Decision Maker Bought-In', Specified: 'Contract Sent', Won: 'Closed Won', Lost: 'Closed Lost' };
const domain = (u) => String(u || '').replace(/^https?:\/\//, '').replace(/^www\./, '').split(/[/?#]/)[0].toLowerCase();
const nameSplit = (n) => { const w = String(n || '').trim().split(/\s+/); return [w[0] || '', w.slice(1).join(' ')]; };
const viewList = () => { const c = X.cur(); return c.tab === 'tracker' ? Object.keys(X.tload()).map(PJ).filter((p) => p && X.inScope(p, c.scope)) : c.list; };
function hsExport(kind) {
  const l = viewList(), c = X.cur(), tag = `${c.scope}-${c.tab}-${ld()}`;
  if (kind === 'contacts') {
    const seen = new Set(), rows = [['First Name', 'Last Name', 'Email', 'Phone Number', 'Job Title', 'Company Name', 'City', 'Country/Region', 'LinkedIn URL', 'Project', 'Evidence', 'Source URL']];
    for (const p of l) for (const x of p.contacts || []) { const k = x.email ? x.email.toLowerCase() : (x.name + '|' + (x.firm || '')).toLowerCase(); if (!x.name || seen.has(k)) continue; seen.add(k); const [fn, ln] = nameSplit(x.name);
      rows.push([fn, ln, x.email || '', x.phone || '', x.title || '', x.firm || '', CITY(p.city).city, CTRY[p.m] || '', x.linkedin || '', p.n, x.status || '', x.src || '']); }
    csvOut(`hubspot-contacts-${tag}.csv`, rows); X.toast(`${rows.length - 1} contacts, one row each (deduplicated by email, else name and firm).`); return;
  }
  if (kind === 'companies') {
    const seen = new Set(), rows = [['Name', 'Company Domain Name', 'Phone Number', 'City', 'Country/Region', 'Type', 'Projects in view']];
    const n = new Map(); for (const p of l) for (const [, k] of p.firms || []) n.set(k, (n.get(k) || 0) + 1);
    for (const [k, cnt] of n) { const f = FIRM.get(k); if (!f) continue; const d = domain(f.web), key = d || f.n.toLowerCase(); if (seen.has(key)) continue; seen.add(key); const c0 = f.cities[0];
      rows.push([f.n, d, f.phone || '', c0 ? CITY(c0).city : '', c0 ? CTRY[CITY(c0).m] || '' : '', f.kind.join('; '), cnt]); }
    csvOut(`hubspot-companies-${tag}.csv`, rows); X.toast(`${rows.length - 1} companies (deduplicated by web domain, else name).`); return;
  }
  const rows = [['Deal Name', 'Pipeline', 'Deal Stage', 'Amount', 'Currency', 'Close Date', 'Deal Owner', 'Company Name', 'Company Domain Name', 'Contact Email', 'City', 'Priority', 'Lead report']];
  const base = location.href.split('#')[0];
  for (const p of l) { const t = trk(p.id), oc = BDS.get('outcome', p.id), st = oc && oc.r === 'lost' ? 'Closed Lost' : STAGE_HS[t.stage] || 'Appointment Scheduled', o = oppOf(p), r = reach(p), fk = ((p.firms || []).find(([ro]) => ro === 'arch') || (p.firms || [])[0] || [])[1], f = fk && FIRM.get(fk), ow = X.ownerOf(p);
    const close = p.yr ? (() => { const y = p.yr - 0.5, yy = Math.floor(y), mm = Math.min(12, Math.floor((y - yy) * 12) + 1); return `${yy}-${String(mm).padStart(2, '0')}-01`; })() : '';
    rows.push([p.n, 'Sales Pipeline', st, o ? Math.round(o.total) : '', o ? o.cur : '', close, ow ? ow.r.name : '', f ? f.n : '', f ? domain(f.web) : '', r.email || '', CITY(p.city).city, p.s, base + '#/p/' + p.id]); }
  csvOut(`hubspot-deals-${tag}.csv`, rows); X.toast(`${rows.length - 1} deals. Stage from My stage; amount only where a heater plan is priced.`);
}
H.more.push(() => `<div class="mrw hsx"><span class="fgl">HubSpot</span><button type="button" class="btn" data-hs="contacts">Contacts</button><button type="button" class="btn" data-hs="companies">Companies</button><button type="button" class="btn" data-hs="deals">Deals</button><span class="t">CSV in HubSpot's import format, from this view</span></div>`);
document.addEventListener('click', (e) => { const b = e.target.closest('[data-hs]'); if (b) hsExport(b.dataset.hs); });

// ---------- Leaders (18–22): tabs on the Manager view (#/mgr; #/lead redirects there) ----------
const LT = [['overview', 'Overview'], ['activity', 'Activity'], ['winloss', 'Win/loss'], ['forecast', 'Forecast'], ['owners', 'Owners'], ['research', 'Research']];
const ltab = () => { const t = new URLSearchParams(location.hash.split('?')[1] || '').get('t') || 'overview'; return LT.some((x) => x[0] === t) ? t : 'overview'; };
const lnav = (base, cur) => `<nav class="ptabs ltabs" aria-label="Manager views">${LT.map(([k, n]) => `<a href="${base}${k === 'overview' ? '' : '?t=' + k}" ${k === cur ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`;
const scopeOf = (teamId, mId) => { const t = teamId && X.TEAM(teamId); if (t && mId && t.m.includes(mId)) return { t, m: mId, l: ALL.filter((p) => p.m === mId), n: M(mId).n }; if (t) return { t, l: ALL.filter((p) => t.m.includes(p.m)), n: t.n + ' · ' + t.mgr }; return { l: ALL, n: 'All markets' }; };
const mgr0 = PV.manager;
PV.manager = (teamId, mId, repId) => {
  if (mId === 'rep') return mgr0(teamId, mId, repId);
  const s = scopeOf(teamId, mId), base = '#/mgr' + (s.t ? '/' + s.t.id : '') + (s.m ? '/' + s.m : ''), tab = ltab(), nav = lnav(base, tab);
  if (tab === 'overview') { const h = mgr0(teamId, mId, repId), i = h.indexOf('<div class="kstrip">'); return i < 0 ? nav + h : h.slice(0, i) + nav + h.slice(i); }
  const body = { activity: lActivity, winloss: lWin, forecast: lForecast, owners: lOwners, research: lResearch }[tab](s);
  return `<div class="crumbs">${homeBtn}</div>${X.mCrumb(s.t, s.m)}<div class="head"><div><div class="lbl">Manager's view · ${esc(s.n)}</div><h1 style="font-size:clamp(32px,4vw,48px)">${esc(LT.find((x) => x[0] === tab)[1])}</h1></div></div>${nav}${body}`;
};
// 18 · Activity and coverage
function weeks(n) { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); const o = []; for (let i = n - 1; i >= 0; i--) { const s = new Date(d); s.setDate(d.getDate() - 7 * i); o.push(s); } return o; }
function lActivity(s) {
  const ids = new Set(s.l.map((p) => p.id)), fks = new Set(s.l.flatMap((p) => (p.firms || []).map((f) => f[1]))), l = acts().filter((a) => ids.has(a.p) || (!a.p && fks.has(a.f)));
  const W = weeks(8), wk = (a) => { const t = Date.parse(a.at); for (let i = W.length - 1; i >= 0; i--) if (t >= W[i].getTime()) return i; return -1; };
  const A = s.l.filter((p) => p.s === 'A' && segOk(p)), d30 = Date.now() - 30 * 864e5, touched = (p) => actsOf(p.id).some((a) => Date.parse(a.at) >= d30);
  const reps = new Map(); const add = (k, n) => { if (!reps.has(k)) reps.set(k, { n, w: W.map(() => 0), tot: 0, A: [] }); return reps.get(k); };
  for (const a of l) { const r = add(a.rep || 'n:' + (a.by || ''), repName(a) || 'Name not set'), i = wk(a); if (i >= 0) r.w[i]++; r.tot++; }
  for (const p of A) { const o = X.ownerOf(p); if (o) add(o.r.id, o.r.name).A.push(p); }
  const rows = [...reps.values()].sort((a, b) => b.tot - a.tot || b.A.length - a.A.length), un = A.filter((p) => !touched(p)).sort((a, b) => score(b) - score(a));
  return `<div class="kstrip"><div><b>${l.filter((a) => Date.parse(a.at) >= W[W.length - 1].getTime()).length}</b><span>touches this week</span></div><div><b>${l.filter((a) => Date.parse(a.at) >= d30).length}</b><span>in the last 30 days</span></div><div><b>${A.length}</b><span>priority A projects</span></div><div><b>${A.length ? Math.round(A.filter(touched).length / A.length * 100) : 0}%</b><span>A touched in 30 days</span></div></div>
  <section class="sg"><h3>Touches per rep per week <span class="l">calls, emails, meetings</span></h3>${rows.length ? `<div class="tw"><table class="ros lt"><thead><tr><th>Rep</th>${W.map((w) => `<th>${esc(w.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }))}</th>`).join('')}<th>Total</th><th>A owned</th><th>A touched 30 d</th></tr></thead><tbody>${rows.map((r) => `<tr><td>${esc(r.n)}</td>${r.w.map((n) => `<td>${n || ''}</td>`).join('')}<td><b>${r.tot}</b></td><td>${r.A.length}</td><td>${r.A.length ? `${r.A.filter(touched).length} (${Math.round(r.A.filter(touched).length / r.A.length * 100)}%)` : '–'}</td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">No touches logged here yet. Reps log a call with one tap on any project card; Sync brings everyone\'s in.</p>'}</section>
  <section class="sg"><h3>Priority A with no touch in 30 days <span class="l">${un.length}</span></h3>${un.length ? `<div class="tw"><table class="ros lt"><thead><tr><th>Project</th><th>City</th><th>Window</th><th>Owner</th><th>Last touch</th></tr></thead><tbody>${un.slice(0, 30).map((p) => { const o = X.ownerOf(p), a = lastAct(p.id); return `<tr><td><a href="#/p/${p.id}">${esc(p.n)}</a></td><td>${esc(CITY(p.city).city)}</td><td>${esc(wstat(p)[0])}</td><td>${o ? esc(o.r.name) : '<span class="t">no owner</span>'}</td><td>${a ? esc(ago(a.at)) : '<span class="t">never</span>'}</td></tr>`; }).join('')}</tbody></table></div>${un.length > 30 ? `<p class="note">The first 30 of ${un.length}, best first.</p>` : ''}` : '<p class="empty">Every priority A project was touched in the last 30 days.</p>'}</section>
  <p class="note">From the activity the team logs in the BD Hub and shares on Sync; a rep is who logged it. Follows the Commercial / Residential switch.</p>`;
}
// 19 · Win/loss
function lWin(s) {
  const l = s.l.map((p) => [p, outOf(p.id)]).filter(([, o]) => o), won = l.filter(([, o]) => o.r === 'specd'), lost = l.filter(([, o]) => o.r === 'lost');
  const to = COMP.map((c) => [c, lost.filter(([, o]) => (o.to || 'Not known') === c).length]), mx = Math.max(1, ...to.map((x) => x[1]));
  const by = [...new Set(l.map(([p]) => p.m))].map((m) => [m, won.filter(([p]) => p.m === m).length, lost.filter(([p]) => p.m === m).length]);
  return `<div class="kstrip"><div><b>${won.length}</b><span>spec'd</span></div><div><b>${lost.length}</b><span>lost</span></div><div><b>${l.length ? Math.round(won.length / l.length * 100) + '%' : '–'}</b><span>win rate, decided projects</span></div></div>
  <div class="g2"><section class="sg"><h3>Lost to <span class="l">${lost.length}</span></h3>${lost.length ? `<div class="wbar">${to.map(([c, n]) => `<div><span>${esc(c)}</span><i style="width:${n / mx * 100}%"></i><b>${n}</b></div>`).join('')}</div>` : '<p class="empty">No losses recorded.</p>'}</section>
   <section class="sg"><h3>By market</h3>${by.length ? `<div class="tw"><table class="ros lt"><thead><tr><th>Market</th><th>Spec'd</th><th>Lost</th><th>Win rate</th></tr></thead><tbody>${by.map(([m, w, x]) => `<tr><td>${esc((M(m) || {}).n || m)}</td><td>${w}</td><td>${x}</td><td>${w + x ? Math.round(w / (w + x) * 100) + '%' : '–'}</td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">Nothing decided yet.</p>'}</section></div>
  <section class="sg"><h3>Decisions <span class="l">${l.length}</span></h3>${l.length ? `<div class="tw"><table class="ros lt"><thead><tr><th>Project</th><th>City</th><th>Outcome</th><th>Lost to</th><th>When</th></tr></thead><tbody>${l.sort((a, b) => String(b[1].at || '').localeCompare(String(a[1].at || ''))).slice(0, 60).map(([p, o]) => `<tr><td><a href="#/p/${p.id}">${esc(p.n)}</a></td><td>${esc(CITY(p.city).city)}</td><td>${o.r === 'specd' ? "Spec'd" : 'Lost'}</td><td>${esc(o.r === 'lost' ? o.to || 'Not known' : '')}</td><td data-v="${esc(o.at || '')}">${o.at ? esc(X.daTxt(o.at.slice(0, 10))) : '<span class="t">from My stage</span>'}</td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">Reps record an outcome when they log a call (Spec\'d or Lost, and lost to whom), or set My stage to Specified, Won or Lost.</p>'}</section>
  <p class="note">Competitor names are what the rep recorded; no claim about any product. Both segments.</p>`;
}
// 20 · Forecast
const PD = { Design: 10, Approved: 25, 'Under construction': 40, 'Fit-out': 60, Opened: 0, Specd: 75 };
const fset = () => ({ ...PD, ...(BDS.get('forecast-settings', 'default') || {}) });
const bucket = (ph) => { const s = String(ph || '').toLowerCase();
  if (/^(opened|completed|reopen|operating|renovated|existing)/.test(s)) return 'Opened'; if (/fit-?out|pre-opening|^opening/.test(s)) return 'Fit-out';
  if (/under construction|^works|excavation|construction certificate|partly in use/.test(s)) return 'Under construction';
  if (/^approved|permit (issued|granted)|^awarded|^signed|outline permit|start permit|in force|^acquired|permit;|^permit$|amended permit|temporary/.test(s)) return 'Approved'; return 'Design'; };
function lForecast(s) {
  const st = fset(), l = s.l.filter((p) => segOk(p) && oppOf(p)), q = new Map(), top = [];
  let tl = 0, tw = 0;
  for (const p of l) { const o = oppOf(p), oc = outOf(p.id); if (oc && oc.r === 'lost') continue; const b = oc && oc.r === 'specd' ? 'Specd' : p.s === 'R' ? 'Opened' : bucket(p.ph), pr = (+st[b] || 0) / 100;
    const usd = o.total * (FX[o.cur] || 1), k = p.yr ? X.qLbl(p.yr - 0.5) : 'No date'; const r = q.get(k) || { n: 0, l: 0, w: 0 }; r.n++; r.l += usd; r.w += usd * pr; q.set(k, r); tl += usd; tw += usd * pr; top.push([p, o, b, pr, usd * pr]); }
  const qs = [...q.entries()].sort((a, b) => (a[0] === 'No date') - (b[0] === 'No date') || a[0].localeCompare(b[0])), u = X.usdTxt, mx = Math.max(1, ...qs.map(([, r]) => r.w));
  const nAct = s.l.filter((p) => p.s !== 'R' && segOk(p)).length;
  return `<div class="kstrip"><div><b>${u(tw)}</b><span>weighted estimate</span></div><div><b>${u(tl)}</b><span>at list, before weighting</span></div><div><b>${l.length}</b><span>projects with a priced heater plan</span></div><div><b>${nAct}</b><span>active projects in all</span></div></div>
  <section class="sg"><h3>By quarter heat is bought <span class="l">about 6 months before opening</span></h3>${qs.length ? `<div class="tw"><table class="ros lt nocard"><thead><tr><th>Quarter</th><th>Projects</th><th>At list</th><th>Weighted</th><th></th></tr></thead><tbody>${qs.map(([k, r]) => `<tr><td>${esc(k)}</td><td>${r.n}</td><td data-v="${Math.round(r.l)}">${u(r.l)}</td><td data-v="${Math.round(r.w)}"><b>${u(r.w)}</b></td><td class="fbarc"><i style="width:${r.w / mx * 100}%"></i></td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">No project here has a priced heater plan yet.</p>'}</section>
  <section class="sg"><h3>Largest weighted <span class="l">top 12</span></h3>${top.length ? `<div class="tw"><table class="ros lt"><thead><tr><th>Project</th><th>Stage</th><th>Probability</th><th>At list</th><th>Weighted (US$)</th></tr></thead><tbody>${top.sort((a, b) => b[4] - a[4]).slice(0, 12).map(([p, o, b, pr, w]) => `<tr><td><a href="#/p/${p.id}">${esc(p.n)}</a><div class="t">${esc(CITY(p.city).city)} · ${esc(p.ph)}</div></td><td>${esc(b === 'Specd' ? "Spec'd" : b)}</td><td>${Math.round(pr * 100)}%</td><td data-v="${o.total}">${money(o, o.total)}</td><td data-v="${Math.round(w)}">${u(w)}</td></tr>`).join('')}</tbody></table></div>` : ''}</section>
  <details class="sg fset"><summary><h3>Stage probabilities <span class="l">stated defaults, editable</span></h3></summary><div class="fsg">${Object.keys(PD).map((k) => `<label>${k === 'Specd' ? "Spec'd (outcome logged)" : esc(k)} <input type="number" min="0" max="100" step="5" value="${+st[k]}" data-fc="${k}" aria-label="${esc(k)} probability"> %</label>`).join('')}</div>
   <p class="sub sm">Defaults: Design 10%, Approved 25%, Under construction 40%, Fit-out 60%, Opened 0% (new-build). Spec'd 75% is ours, for projects whose outcome a rep logged; lost projects are left out. Saved for the team on Sync. Other recorded phases (planning, permits, tenders…) count as Design or Approved by their wording.</p><button type="button" class="btn" data-fcreset>Back to the defaults</button></details>
  <p class="note">An estimate: the heater counts from each project's heater plan (read from public drawings) × local list prices × the stage probability, converted to US dollars at rough rates for adding up. Projects without a priced heater plan are not in it. Not a sales forecast commitment. Follows the Commercial / Residential switch.</p>`;
}
document.addEventListener('change', (e) => { const i = e.target.closest('[data-fc]'); if (!i) return; BDS.patch('forecast-settings', 'default', { [i.dataset.fc]: Math.max(0, Math.min(100, +i.value || 0)) }); X.rr(); });
document.addEventListener('click', (e) => { if (e.target.closest('[data-fcreset]')) { BDS.put('forecast-settings', 'default', { ...PD }); X.rr(); } });
// 21 · Owners
function lOwners(s) {
  if (s.t) return X.aTeam(s.t) + lKeyOwners(s);
  return `<p class="sub">Owners are set per regional team: market, territory, city, key account and opportunity. The most specific wins.</p><div class="morg">${X.ORG.teams.map((t) => `<a class="mcard" href="#/mgr/${t.id}?t=owners"><div class="mh"><span class="mav">${esc(X.ini2(t.mgr))}</span><div><b>${esc(t.n)}</b><small>${esc(t.mgr)} · ${X.repsOf(t.id).length - 1} reps</small></div></div><div class="mm">${t.m.map((m) => esc(M(m).n)).join(' · ')}</div><div class="mm">${ALL.filter((p) => t.m.includes(p.m) && p.s === 'A' && !X.ownerOf(p)).length} priority A with no owner</div><div class="go">Assign →</div></a>`).join('')}</div>${lKeyOwners(s)}`;
}
function lKeyOwners(s) {
  const ks = X.accountsOf(s.l.filter((p) => p.s !== 'R')).filter((a) => a.f.key || a.cs.size > 1).sort((a, b) => b.sc - a.sc).slice(0, 25), A = X.ASG().acct;
  return `<section class="sg"><h3>Key accounts <span class="l">top ${ks.length}</span></h3>${ks.length ? `<div class="tw"><table class="ros lt atab"><thead><tr><th>Account</th><th>Projects</th><th>Cities</th><th>Owner</th></tr></thead><tbody>${ks.map((a) => `<tr><td><a href="#/f/${encodeURIComponent(a.f.k)}">${esc(a.f.n)}</a></td><td>${a.ps.length}</td><td>${a.cs.size}</td><td><select data-asg-a="${esc(a.f.k)}" aria-label="Owner of ${esc(a.f.n)}">${X.repOpts(s.t ? s.t.id : null, A[a.f.k] || '', 'No owner')}</select></td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">No key accounts here.</p>'}</section>`;
}
// 22 · Research freshness
function stale(p) { if (p.s === 'R') return false; if (p.yr && p.yr < NOW && !/open/i.test(p.ph)) return true; const ds = (p.src || []).map(X.urlDate).filter((d) => d != null); return ds.length > 0 && ds.length === (p.src || []).length && ds.every((d) => X.NM - d > 12); }
function lResearch(s) {
  const cs = [...new Set(s.l.map((p) => p.city))].map((c) => { const l = s.l.filter((p) => p.city === c), da = l.map((p) => p.da).filter(Boolean).sort(), A = l.filter((p) => p.s !== 'R');
    return { c, n: l.length, last: da[da.length - 1] || '', first: da[0] || '', ppl: A.length ? Math.round(A.filter((p) => (p.contacts || []).length).length / A.length * 100) : 0, st: l.filter(stale).length, ch: l.filter((p) => p.ch).length }; }).sort((a, b) => b.n - a.n);
  const tot = s.l.length, st = s.l.filter(stale).length;
  return `<div class="kstrip"><div><b>${cs.length}</b><span>cities researched</span></div><div><b>${tot.toLocaleString()}</b><span>projects</span></div><div><b>${st}</b><span>stale</span></div><div><b>${(window.PIPE && PIPE.built) ? esc(X.daTxt(PIPE.built)) : '–'}</b><span>last build</span></div></div>
  <section class="sg"><h3>By city <span class="l">${cs.length}</span></h3><div class="tw"><table class="ros lt"><thead><tr><th>City</th><th>Projects</th><th>Last researched</th><th>First researched</th><th>With a person</th><th>Stale</th><th>Changed</th></tr></thead><tbody>${cs.map((x) => `<tr><td><a href="#/pipe/${esc(x.c)}/hot">${esc(CITY(x.c).city)}</a></td><td>${x.n}</td><td data-v="${x.last}">${esc(X.daTxt(x.last))}</td><td data-v="${x.first}">${esc(X.daTxt(x.first))}</td><td data-v="${x.ppl}"><span class="pbar"><i style="width:${x.ppl}%"></i></span>${x.ppl}%</td><td>${x.st || ''}</td><td>${x.ch || ''}</td></tr>`).join('')}</tbody></table></div></section>
  <p class="note">Last and first researched: the dates projects first entered the pipeline (tools/first-seen.json). With a person: active projects with a named contact. Stale: a published opening date that has passed while the project is not marked opened, or every source dated (by its address) more than 12 months ago. Changed: phase, opening or priority moved since the build before (tools/history.json; nothing shows until there are two builds). Both segments.</p>`;
}
})();
