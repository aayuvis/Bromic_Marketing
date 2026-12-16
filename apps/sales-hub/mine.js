// BD Hub · personal to each rep (owner, 14 Dec 2026, UI phase 3). Loaded after bd2.js; plugs into PV.hooks like it.
//   My patch (Home's first tile): a greeting by the time of day, the rep's name only if they typed it (never guessed), the patch they
//     chose in the pill bar as a badge with its market's emblem, the category most of its projects are, and one live count.
//   This week's heat: from HubSpot when it is connected (contacts sent from the BD Hub with sales activity in the last 7 days); always the
//     Hub's own sent markers (kind hs-sent). No number is made up: without HubSpot the tile says so and shows the connect line.
//   Flame badges: computed from real records only (sends by this rep, pins, windows reached while open).
//   Pinned: firms and projects a rep keeps an eye on (kind pin, synced like saved views), each with a dot when it has changed since it was pinned.
//   Territory scoreboard (#/board, under More): territories, never people.
//   Profile: the name (BDS.setMe), an optional photo and an accent colour kept in THIS browser only (localStorage bromic-bd-profile): the
//     photo is never uploaded, synced or sent anywhere.
(function () {
if (!window.PV || !PV.x || !window.BDS) return;
const X = PV.x, H = PV.hooks, ALL = PV.ALL;
const { PJ, FIRM, CITY, score, wstat, esc, M } = X;
const DAY = 864e5, PROF = 'bromic-bd-profile';
const ico = (n, s = 16) => (window.BI ? BI.svg(n, s) : '');
const segOk = (p) => X.segIn(p, PV.seg());
const inGeo = (p) => X.inScopeM(p, X.geoScope());
const weekAgo = () => Date.now() - 7 * DAY;
const ACC = [['flame', '#EF4123'], ['amber', '#F7A541'], ['steel', '#62686E'], ['sage', '#8FA07E'], ['lake', '#4F7187'], ['plum', '#7B6690']];

// ---------- profile (this browser only) ----------
const prof = () => { try { return JSON.parse(localStorage.getItem(PROF) || '{}') || {}; } catch (e) { return {}; } };
const setProf = (o) => { try { localStorage.setItem(PROF, JSON.stringify({ ...prof(), ...o })); return true; } catch (e) { return false; } };
const accent = () => (ACC.find((a) => a[0] === prof().acc) || ACC[0])[1];
const initials = (n) => String(n || '').trim().split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
const avatar = (sz = 56) => { const p = prof(), me = BDS.me();
  return p.photo ? `<img class="mav" src="${esc(p.photo)}" alt="" width="${sz}" height="${sz}">`
    : `<span class="mav mini" aria-hidden="true">${me ? esc(initials(me)) : ico('user', Math.round(sz / 2.4))}</span>`; };
const greet = () => { const h = new Date().getHours(); return h < 5 ? 'Good evening' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };
const first = () => (BDS.me() || '').trim().split(/\s+/)[0] || '';

function openProfile() {
  closeProfile(); const p = prof(), me = BDS.me() || '';
  document.body.insertAdjacentHTML('beforeend', `<div class="qvb" data-mpclose></div><aside class="qvp mprof" role="dialog" aria-modal="true" aria-labelledby="mph" tabindex="-1" style="--acc:${accent()}">
   <button type="button" class="qvx" data-mpclose aria-label="Close">${ico('x', 18) || '×'}</button><div class="lbl">Your profile</div><h2 id="mph" class="mpt">How The Hub Greets You</h2>
   <div class="mpav">${avatar(72)}<div><label class="btn" for="mpf">${ico('image', 16)} ${p.photo ? 'Change photo' : 'Add a photo'}</label><input id="mpf" type="file" accept="image/*" hidden>${p.photo ? ' <button type="button" class="btn" data-mpnophoto>Remove photo</button>' : ''}</div></div>
   <label class="mpl" for="mpn">Your name</label><input id="mpn" class="inp" type="text" autocomplete="name" value="${esc(me)}" placeholder="First and last name">
   <div class="mpl">Accent colour</div><div class="mpacc" role="radiogroup" aria-label="Accent colour">${ACC.map(([k, c]) => `<button type="button" role="radio" aria-checked="${(p.acc || 'flame') === k}" aria-label="${k}" data-mpacc="${k}" style="--sw:${c}"></button>`).join('')}</div>
   <p class="sub sm">Your photo and colour stay in this browser only: never uploaded, synced or sent anywhere. Your name marks what you send to HubSpot.</p>
   <div class="mpgo"><button type="button" class="btn pri" data-mpsave>Save</button></div></aside>`);
  const el = document.querySelector('.mprof'); requestAnimationFrame(() => el.classList.add('on')); document.getElementById('mpn').focus();
}
function closeProfile() { document.querySelectorAll('.mprof,[data-mpclose].qvb').forEach((e) => e.remove()); }
const refreshHome = () => { const h = (location.hash || '#/').split('?')[0]; if ((h === '#/' || h === '#' || h === '') && window.route) { route.last = null; route(); } };
function shrink(file) { // a square 160 px JPEG, made in the browser; the original file is not kept
  return new Promise((ok, no) => { const r = new FileReader(); r.onerror = no; r.onload = () => { const im = new Image(); im.onerror = no; im.onload = () => {
    const s = Math.min(im.width, im.height), c = document.createElement('canvas'); c.width = c.height = 160;
    c.getContext('2d').drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 160, 160); ok(c.toDataURL('image/jpeg', 0.82)); }; im.src = r.result; }; r.readAsDataURL(file); });
}
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-mprof]')) { openProfile(); return; }
  if (e.target.closest('[data-mpclose]')) { closeProfile(); return; }
  const a = e.target.closest('[data-mpacc]'); if (a) { a.parentNode.querySelectorAll('[data-mpacc]').forEach((b) => b.setAttribute('aria-checked', b === a)); return; }
  if (e.target.closest('[data-mpnophoto]')) { setProf({ photo: '' }); openProfile(); return; }
  if (e.target.closest('[data-mpsave]')) { const n = document.getElementById('mpn').value.trim(), k = document.querySelector('[data-mpacc][aria-checked="true"]');
    BDS.setMe(n); setProf({ acc: k ? k.dataset.mpacc : 'flame' }); closeProfile(); refreshHome(); }
});
document.addEventListener('change', async (e) => { if (e.target.id !== 'mpf' || !e.target.files[0]) return;
  try { const d = await shrink(e.target.files[0]); if (!setProf({ photo: d })) alert('This browser would not keep the photo.'); } catch (x) { alert('That file could not be read as a picture.'); }
  const n = document.getElementById('mpn'), keep = n ? n.value : '', ak = document.querySelector('[data-mpacc][aria-checked="true"]'), acc = ak ? ak.dataset.mpacc : '';
  openProfile(); const n2 = document.getElementById('mpn'); if (n2) n2.value = keep;
  if (acc) document.querySelectorAll('[data-mpacc]').forEach((b) => b.setAttribute('aria-checked', b.dataset.mpacc === acc)); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.querySelector('.mprof')) closeProfile(); });

// ---------- pins (kind pin: p:<project id> · f:<firm key>) ----------
const snapP = (p) => ({ n: p.n, m: p.m, city: p.city, ph: p.ph || '', open: p.open || '', s: p.s || '' });
const snapF = (f) => ({ n: f.n, np: (f.projects || []).length });
// Each rep's own shelf: the record id starts with the rep's name (or ~ before a name is set), so a synced pin never lands on a colleague's Home.
const who = () => (BDS.me() || '').trim().toLowerCase() || '~';
const PK = (t, id) => who() + '|' + t + ':' + id;
const myPins = () => { const pre = who() + '|'; return BDS.list('pin').filter((r) => r.id.startsWith(pre)).map((r) => ({ ...r, id: r.id.slice(pre.length) })); };
const pinned = (t, id) => !!BDS.get('pin', PK(t, id));
const pinBtn = (t, id, lbl) => { const on = pinned(t, id); return `<button type="button" class="pinb" data-pin="${t}|${esc(id)}" aria-pressed="${on}" title="${on ? 'Unpin' : 'Pin to My patch'}" aria-label="${on ? 'Unpin' : 'Pin'} ${esc(lbl)}">${ico('bookmark', 14)}<span>${on ? 'Pinned' : 'Pin'}</span></button>`; };
function pinChange(r) { // what moved since it was pinned, from the data itself
  const [t, id] = r.id.split(/:(.*)/s), s = r.data.snap || {};
  if (t === 'p') { const p = PJ(id); if (!p) return null; const ch = [];
    if ((p.ph || '') !== s.ph) ch.push(`stage now ${p.ph || 'not given'}`); if ((p.open || '') !== s.open) ch.push(`opening now ${p.open || 'not given'}`);
    if ((p.s || '') !== s.s) ch.push(`priority now ${p.s || '–'}`); if (p.ch && p.ch.d && p.ch.d > String(r.data.at || '').slice(0, 10)) ch.push('updated in a later research build');
    return ch; }
  const f = FIRM.get(id); if (!f) return null; const n = (f.projects || []).length; return n !== s.np ? [`${n} project${n === 1 ? '' : 's'} now (was ${s.np})`] : [];
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-pin]'); if (!b) return; e.preventDefault(); e.stopPropagation();
  const [t, id] = b.dataset.pin.split(/\|(.*)/s), k = PK(t, id);
  if (BDS.get('pin', k)) BDS.del('pin', k);
  else { const o = t === 'p' ? PJ(id) : FIRM.get(id); if (!o) return; BDS.put('pin', k, { t, at: new Date().toISOString(), snap: t === 'p' ? snapP(o) : snapF(o) }); }
  const on = !!BDS.get('pin', k); document.querySelectorAll(`[data-pin="${CSS.escape(b.dataset.pin)}"]`).forEach((x) => { x.setAttribute('aria-pressed', on); x.title = on ? 'Unpin' : 'Pin to My patch'; const s = x.querySelector('span'); if (s) s.textContent = on ? 'Pinned' : 'Pin'; });
  const sh = document.getElementById('pins'); if (sh) sh.outerHTML = pinsTile();
}, true);
const tag0 = H.tag; H.tag = (p, c) => (tag0 ? tag0(p, c) : '') + pinBtn('p', p.id, p.n);
H.firm.push((f) => `<div class="pinrow">${pinBtn('f', f.k, f.n)}<span class="sub sm">Pinned firms sit on Home, with a dot when their work changes.</span></div>`);
function pinsTile() {
  const l = myPins().sort((a, b) => String(b.data.at).localeCompare(String(a.data.at)));
  const row = (r) => { const [t, id] = r.id.split(/:(.*)/s), s = r.data.snap || {}, ch = pinChange(r), href = t === 'p' ? `#/p/${encodeURIComponent(id)}` : `#/f/${encodeURIComponent(id)}`;
    const o = t === 'p' ? PJ(id) : FIRM.get(id), nm = (o && o.n) || s.n || id, where = t === 'p' ? (CITY((o || s).city || '').city || '') : 'Firm';
    return `<li><a href="${href}">${ch && ch.length ? `<i class="chd" title="${esc(ch.join(' · '))}" aria-label="Changed since you pinned it: ${esc(ch.join(', '))}"></i>` : '<i class="chd off" aria-hidden="true"></i>'}<span><b>${esc(nm)}</b><small>${esc(where)}${ch && ch.length ? ' · ' + esc(ch[0]) : ''}</small></span></a>${pinBtn(t, id, nm)}</li>`; };
  return `<section class="tile t-pins" id="pins"><div class="tth"><div><div class="lbl">Pinned</div><h2>Your Shelf</h2></div></div>
   ${l.length ? `<ul class="pinl">${l.slice(0, 8).map(row).join('')}</ul>${l.length > 8 ? `<p class="sub sm">${l.length - 8} more pinned.</p>` : ''}`
     : `<p class="empty">Pin a project or a firm to keep it here. A dot shows when its stage, opening or projects change.</p>`}</section>`;
}

// ---------- this week's heat and the badges ----------
const sends = () => BDS.list('hs-sent').map((r) => ({ k: r.id, ...r.data }));
const mine = () => { const me = (BDS.me() || '').trim().toLowerCase(); return me ? sends().filter((s) => (s.by || '').trim().toLowerCase() === me) : []; };
let HS = { at: 0, n: null, err: '' };
async function hsWeek() { // contacts the BD Hub sent with any sales activity in the last 7 days (HubSpot's own count)
  if (Date.now() - HS.at < 10 * 6e4 && (HS.n != null || HS.err)) return HS;
  HS = { at: Date.now(), n: null, err: '' };
  try { const r = await BZC.fetch('hubspot', '/crm/v3/objects/contacts/search', { method: 'POST', body: JSON.stringify({ limit: 1, properties: ['email'],
    filterGroups: [{ filters: [{ propertyName: 'bromic_project', operator: 'HAS_PROPERTY' }, { propertyName: 'hs_last_sales_activity_timestamp', operator: 'GTE', value: String(weekAgo()) }] }] }) });
    if (r.ok) HS.n = (await r.json()).total; else HS.err = `HubSpot said ${r.status}`; } catch (e) { HS.err = 'HubSpot could not be reached'; }
  return HS;
}
function heatTile() {
  const all = sends(), wk = all.filter((s) => Date.parse(s.at) >= weekAgo()), mw = mine().filter((s) => Date.parse(s.at) >= weekAgo()), me = BDS.me();
  const ready = !!(window.BZC && BZC.ready && BZC.ready('hubspot'));
  if (ready) setTimeout(() => hsWeek().then((r) => { const el = document.getElementById('hsw'); if (el) el.innerHTML = r.n != null ? `<b>${r.n.toLocaleString()}</b><span>BD Hub contacts with sales activity in HubSpot this week</span>` : `<span class="sub sm">${esc(r.err)}</span>`; }), 0);
  return `<section class="tile t-heat" id="heat"><div class="tth"><div><div class="lbl">${ico('flame', 14)} This week</div><h2>This Week's Heat</h2></div></div>
   ${ready ? `<div class="hnum hot" id="hsw"><b>…</b><span>Reading HubSpot</span></div>` : `<div class="hnum"><b>${wk.length.toLocaleString()}</b><span>people sent to HubSpot from the Hub in 7 days</span></div>${BZC && BZC.connectLine ? BZC.connectLine('hubspot') : ''}`}
   <div class="hrow2">${ready ? `<div><b>${wk.length.toLocaleString()}</b><span>sent from the Hub, 7 days</span></div>` : ''}<div><b>${me ? mw.length.toLocaleString() : '–'}</b><span>${me ? 'sent by you, 7 days' : 'yours: add your name'}</span></div><div><b>${all.length.toLocaleString()}</b><span>sent, all time</span></div></div>
   <p class="sub sm">From the Hub's own sent markers${ready ? ' and HubSpot' : ''}. Calls and emails are logged in HubSpot.</p></section>`;
}
function badges() {
  const m = mine(), wk = m.filter((s) => Date.parse(s.at) >= weekAgo()), pins = myPins().length;
  const early = m.filter((s) => { const p = PJ(s.project); return p && s.at && wstat(p)[1] === 'now'; }).length;
  const proj = new Set(m.map((s) => s.project)).size;
  return [
    ['First Spark', 'Sent your first person to HubSpot', m.length >= 1, `${Math.min(m.length, 1)}/1`, 'bd_spark'],
    ['Five This Week', 'Sent five people in the last 7 days', wk.length >= 5, `${Math.min(wk.length, 5)}/5`, 'bd_five'],
    ['Twenty Sent', 'Sent twenty people in all', m.length >= 20, `${Math.min(m.length, 20)}/20`, 'bd_twenty'],
    ['In The Window', 'Reached three people while their spec window is open', early >= 3, `${Math.min(early, 3)}/3`, 'bd_window'],
    ['Five Projects', 'Sent people on five different projects', proj >= 5, `${Math.min(proj, 5)}/5`, 'bd_projects'],
    ['Keeping Watch', 'Pinned three firms or projects', pins >= 3, `${Math.min(pins, 3)}/3`, 'bd_watch']];
}
function badgeTile() {
  const me = BDS.me(), b = badges(), got = b.filter((x) => x[2]).length;
  return `<section class="tile t-badges" id="badges"><div class="tth"><div><div class="lbl">Flame badges</div><h2>${me ? `${got} of ${b.length} Lit` : 'Flame Badges'}</h2></div></div>
   ${me ? `<ul class="bdl">${b.map(([n, t, on, pr, ic]) => `<li class="${on ? 'on' : ''}"><span class="fl" aria-hidden="true">${ico(ic, 20)}</span><span><b>${esc(n)}</b><small>${esc(t)}</small></span><em>${on ? 'Lit' : esc(pr)}</em></li>`).join('')}</ul>
     <p class="sub sm">Counted from what you sent and pinned in the Hub. Never shown to anyone else.</p>`
     : `<p class="empty">Badges count what you send and pin. <button type="button" class="btn" data-mprof>Add your name</button></p>`}</section>`;
}

// ---------- My patch ----------
function patchTile() {
  const gs = X.geoScope(), nm = X.scopeName(gs), me = first(), A = ALL.filter((p) => p.s !== 'R' && segOk(p) && inGeo(p));
  const wc = A.filter((p) => p.wc).length, now = A.filter((p) => wstat(p)[1] === 'now').length;
  const g = X.geo(), cat = PV.seg() === 'res' ? 'res' : (() => { const c = {}; A.forEach((p) => { if (/^[HRPVWSC]$/.test(p.c)) c[p.c] = (c[p.c] || 0) + 1; }); return (Object.entries(c).sort((a, b) => b[1] - a[1])[0] || ['H'])[0]; })();
  const line = wc ? `${wc.toLocaleString()} spec window${wc === 1 ? '' : 's'} closing soon in ${nm}` : now ? `${now.toLocaleString()} spec window${now === 1 ? '' : 's'} open now in ${nm}` : `No spec windows open in ${nm} right now`;
  return `<section class="tile t-patch" id="patch" style="--acc:${accent()}">
   <div class="ptx"><button type="button" class="mpb" data-mprof aria-label="Your profile">${avatar(56)}</button>
    <div><div class="lbl">My patch · ${esc(nm)}${g.m === 'all' ? '' : ''}</div><h1 class="pgreet">${esc(greet())}${me ? ', ' + esc(me) : ''}</h1>
    <p class="pline"><a href="#/pipe/${esc(gs)}/projects?s=wc&amp;seg=${PV.seg() === 'res' ? 'res' : 'com'}">${esc(line)} ${ico('arrow', 14)}</a></p>
    ${me ? '' : '<p class="sub sm"><button type="button" class="lnk" data-mprof>Set your name</button> so the Hub can greet you and count your badges.</p>'}</div></div>
   <div class="pside"><div class="pbadge"><span class="pem" aria-hidden="true">${g.m === 'all' ? ico('globe', 40) : window.BI ? BI.mkt(g.m, 40) : ''}</span><span><span class="lbl">My patch</span><b>${esc(g.c ? CITY(g.c).city : nm)}</b>${g.c || g.t ? `<small>${esc(M(g.m).n)}</small>` : ''}</span></div>
    ${window.BRAND ? BRAND.catTile(cat, 'Most projects here', 'sm') : ''}</div></section>`;
}
const home0 = H.home;
H.home = () => { let h = home0 ? home0() : '';
  h = h.replace('<div class="bento home">', `<div class="bento home">${patchTile()}`);
  const extra = `${heatTile()}${badgeTile()}${pinsTile()}`;
  const re = /(<section class="tile t-new"[\s\S]*?<\/section>)/;
  return re.test(h) ? h.replace(re, (s) => s + extra) : h + extra;
};

// ---------- Territory scoreboard (#/board): territories, never people ----------
PV.board = () => {
  const g = X.geo(), sg = PV.seg() === 'res' ? 'res' : 'com', wk = weekAgo();
  const S = sends().filter((s) => Date.parse(s.at) >= wk).map((s) => PJ(s.project)).filter(Boolean);
  const rows = [];
  const add = (key, name, href, f) => { const A = ALL.filter((p) => p.s !== 'R' && segOk(p) && f(p)); if (!A.length) return;
    const named = A.filter((p) => (p.contacts || []).some((c) => c.name)).length;
    rows.push({ key, name, href, live: A.length, now: A.filter((p) => wstat(p)[1] === 'now').length, wc: A.filter((p) => p.wc).length, pct: Math.round(100 * named / A.length), sent: S.filter((p) => f(p)).length }); };
  if (g.m === 'all') for (const m of SH.markets) { const mk = M(m.id); if (!mk) continue; if (mk.terr.length > 1) mk.terr.forEach(([t, tn]) => add(m.id + ':' + t, `${mk.n} · ${tn}`, `#/o/${m.id}--${t}?seg=${sg}`, (p) => p.m === m.id && p.t === t)); else add(m.id, mk.n, `#/o/${m.id}?seg=${sg}`, (p) => p.m === m.id); }
  else { const mk = M(g.m); if (mk) { const terr = g.t ? mk.terr.filter((t) => t[0] === g.t) : mk.terr;
    if (terr.length > 1) terr.forEach(([t, tn]) => add(g.m + ':' + t, tn, `#/o/${g.m}--${t}?seg=${sg}`, (p) => p.m === g.m && p.t === t));
    else SH.cities.filter((c) => c.m === g.m && (!g.t || c.t === g.t)).forEach((c) => add(c.id, c.city, `#/o/${c.id}?seg=${sg}`, (p) => p.city === c.id)); } }
  rows.sort((a, b) => b.now - a.now || b.live - a.live);
  const top = rows[0], nm = X.scopeName(X.geoScope());
  const bar = (v) => `<span class="sbar"><i style="width:${v}%"></i></span>`;
  return `<div class="crumbs"><a class="btn" href="#/">← Home</a></div>
  <div class="head"><div><div class="lbl">Territory scoreboard · ${esc(nm)} · ${sg === 'res' ? 'Residential' : 'Commercial'}</div><h1>Where The Heat Is</h1>
   <div class="sub">Territories side by side: live projects, spec windows open now, how many have a person named, and people sent to HubSpot from the Hub this week. Teams, never individuals.</div></div>
   ${top ? `<div class="hnum hot"><b>${top.now.toLocaleString()}</b><span>windows open now in ${esc(top.name)}, the most of any ${g.m === 'all' || (M(g.m) && M(g.m).terr.length > 1 && !g.t) ? 'territory' : 'city'}</span></div>` : ''}</div>
  ${rows.length ? `<div class="tw"><table class="ros lt sbd"><thead><tr><th scope="col">${g.m === 'all' || (M(g.m) && M(g.m).terr.length > 1 && !g.t) ? 'Territory' : 'City'}</th><th scope="col" class="n">Live projects</th><th scope="col" class="n">Open now</th><th scope="col" class="n">Closing soon</th><th scope="col">Person named</th><th scope="col" class="n">Sent this week</th></tr></thead>
   <tbody>${rows.map((r) => `<tr><td><a href="${r.href}">${esc(r.name)}</a></td><td class="n">${r.live.toLocaleString()}</td><td class="n"><b>${r.now.toLocaleString()}</b></td><td class="n">${r.wc.toLocaleString()}</td><td class="pc">${bar(r.pct)}<span>${r.pct}%</span></td><td class="n">${r.sent.toLocaleString()}</td></tr>`).join('')}</tbody></table></div>`
    : `<p class="empty">No projects researched in ${esc(nm)} yet. <a href="#/o/all">See every market</a></p>`}
  <p class="note">Counts from the research pipeline and the Hub's own sent markers (shared through Sync). HubSpot holds each rep's activity. Not reviewed.</p>`;
};
})();
