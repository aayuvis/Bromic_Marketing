// Superyacht · Global (owner, 10 Dec 2026). Data: yacht-data.js (window.YACHT, from tools/build-yacht.mjs).
// #/y (overview) · #/y/seg · #/y/who · #/y/a/<key> · #/y/targets · #/y/rules · #/y/sources
(function () {
  const Y = () => window.YACHT || { accounts: [], segments: [] };
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return 'source'; } };
  const URLRE = /https?:\/\/[^\s;,)"']+/g;
  // A source is an id from the market file ("gob26"), a URL, or text with URLs in it.
  const srcs = (v) => {
    const sm = new Map((Y().msources || []).map((x) => [x.id, x])), out = [], seen = new Set();
    for (const t of (Array.isArray(v) ? v : [v]).join(';').split(/[;]/).map((x) => x.trim()).filter(Boolean)) {
      if (sm.has(t)) { const x = sm.get(t); if (!seen.has(t)) { seen.add(t); out.push(x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.publisher)}${x.year ? ' ' + esc(String(x.year).slice(0, 4)) : ''}</a>` : esc(x.publisher)); } continue; }
      for (const u of (t.match(URLRE) || [])) { const c = u.replace(/[.]$/, ''); if (seen.has(c)) continue; seen.add(c); out.push(`<a href="${esc(c)}" target="_blank" rel="noopener">${esc(host(c))}</a>`); }
    }
    return out.join(' · ');
  };
  const KINDS = ['New-build yard', 'Refit yard', 'Designer', 'Owner rep & management', 'Contractor & outfitter'];
  const REGIONS = ['Mediterranean', 'Northern Europe', 'North America', 'Middle East', 'Asia-Pacific', 'Global'];
  const ini = (n) => String(n || '').split(/\s+/).map((x) => x[0] || '').join('').slice(0, 2).toUpperCase();
  const st = { kind: 'all', region: 'all', q: '' };
  const tabs = (t) => `<nav class="yt-tabs" aria-label="Superyacht">${[['', 'Overview'], ['market', 'Market'], ['seg', 'Segments'], ['contacts', 'Contacts'], ['map', 'Connector chart'], ['who', 'Accounts'], ['targets', 'Targets & references'], ['rules', 'Shows & rules'], ['sources', 'Sources']].map(([k, l]) => `<a href="#/y${k ? '/' + k : ''}" ${t === k ? 'aria-current="page"' : ''}>${l}</a>`).join('')}</nav>`;
  const head = (t) => `<div class="crumbs"><a class="btn" href="#/">← BD Hub</a></div><div class="head ovhd">${!t && window.BRAND ? BRAND.catTile('marine', 'Marine · global', 'hdr') : ''}<div><div class="lbl">Market · Marine (global)</div>${window.BRAND ? BRAND.place('marine', 'Marine') : ''}<h1 style="font-size:clamp(32px,4vw,52px)">Marine: Superyachts</h1><div class="sub">Who decides what goes on the open decks, by size and by geography. Platinum Electric Marine, with Affinity controls.</div></div><div class="hnum"><b>${(Y().accounts || []).length}</b><span>accounts that decide what goes on deck</span></div></div>${tabs(t)}`;
  const foot = '<p class="note">Researched from public sources, Dec 2026. Every figure carries its source; where sources disagree both are shown. People: published professional details only, each with the page where the name and title were seen; no top executives. Not reviewed.</p>';
  const bars = (rows, lab, val, sub) => { const mx = Math.max(...rows.map((r) => +r[val] || 0), 1); return `<div class="yt-bars">${rows.map((r) => `<div class="yt-bar"><span class="l">${esc(r[lab])}</span><span class="b"><i style="width:${Math.max(2, (+r[val] || 0) / mx * 100)}%"></i></span><span class="v">${esc(r[val])}</span>${sub ? `<span class="s">${sub(r)}</span>` : ''}</div>`).join('')}</div>`; };

  function kpis() {
    const D = Y(), ob = D.orderbook || {}, tot = ob.total || {}, fl = (D.fleet.total || [])[0] || {}, del = (D.deliveries || []).filter((d) => +d.count).slice(-1)[0] || {},
      rf = ((D.refit || {}).count_per_year || []).slice(-1)[0] || {}, med = ((D.geography || {}).cruising_grounds || [])[0] || {};
    const k = (v, l, s) => `<div class="yt-k"><b>${esc(v)}</b><span>${esc(l)}</span><small>${s}</small></div>`;
    return `<div class="yt-kpis">${k(Number(fl.value || 0).toLocaleString() || fl.value, 'superyachts over 30 m in service' + (fl.year ? ', ' + fl.year : ''), srcs(fl.src))}
     ${k(Number(tot.value || 0).toLocaleString(), 'yachts 24 m+ on order or in build', srcs(tot.src))}
     ${k(del.count, 'new yachts delivered in ' + del.year, srcs(del.src))}
     ${k(String(rf.value || '').match(/[\d,]+/) ? String(rf.value).match(/[\d,]+\+?/)[0] + (/more than/.test(rf.value) ? '+' : '') : '', 'refits a year (' + (rf.year || '') + ')', srcs(rf.src))}
     ${k((String(med.share_or_note || '').match(/\d+%/) || [''])[0], 'of the fleet in the Mediterranean in summer', srcs(med.src))}</div>`;
  }
  function overview() {
    const D = Y(), ob = D.orderbook || {}, tot = ob.total || {}, fl = (D.fleet.total || [])[0] || {}, del = (D.deliveries || []).filter((d) => +d.count).slice(-1)[0] || {},
      rf = ((D.refit || {}).count_per_year || []).slice(-1)[0] || {}, med = ((D.geography || {}).cruising_grounds || [])[0] || {};
    const k = (v, l, s) => `<div class="yt-k"><b>${esc(v)}</b><span>${esc(l)}</span><small>${s}</small></div>`;
    const sizes = (ob.by_size || []).filter((r) => !/brief band|summed/i.test(r.band));
    const ctry = (ob.by_build_country || []).slice(0, 10);
    const ppl = D.accounts.reduce((n, a) => n + a.people.length, 0);
    return `${head('')}
    ${kpis()}
    <section class="yt-fit"><div><div class="lbl">The product</div><h2>One heater is approved for vessels</h2>
      <p><b>Platinum Smart-Heat Electric Marine</b>: Lloyd's Register approval for marine applications, AISI 316 stainless, IPX5, 2.3, 3.4 or 4.5 kW at 220–240 V or 208 V. Every heater goes in with an Affinity On/Off or Dimmer controller and the Bromic Smart-Heat app; app features need compatible Affinity controls, sold separately. Tungsten Coastal is not for marine craft.</p>
      <p class="sub">Gas is the hard way on board: the Red Ensign yacht code limits open-flame gas appliances on commercial yachts and bars catalytic heaters, so electric radiant heat is the natural fit. Warranty on vessels: 3 years per bromic.com; a NauticExpo listing says marine installs are not covered by the 5-year term. [[VERIFY: marine warranty, Product team]]</p></div>
      <div class="yt-who"><div class="lbl">Who decides, in order</div>${[['Designer and naval architect', 'Draws the sundeck, aft deck, beach club and bridge-deck dining; specifies the look and the heat first.'], ['Yard procurement and outfitting', 'Buys it, sets it on the option list for series yachts, and routes it through the electrical integrator.'], ["Owner's representative", 'Approves the specification and owner-furnished items on a custom build or refit.'], ['Refit yard project manager', 'Most heaters on existing yachts go in at a refit: about four in ten yachts are refitted each year.'], ['Management company technical manager, captain and engineer', 'Ask for it on the yacht they run, and sign off the load and the controls.']].map(([a, b], i) => `<div class="yt-step"><span>${i + 1}</span><div><b>${a}</b><p>${b}</p></div></div>`).join('')}</div></section>
    <section><h3>Start here <small>${D.accounts.length} accounts · ${ppl} named people</small></h3><div class="yt-cards">${D.accounts.filter((a) => a.people.length).slice(0, 9).map(card).join('')}</div><p><a class="btn pri" href="#/y/contacts">All contacts →</a> <a class="btn" href="#/y/map">Who works with whom →</a> <a class="btn" href="#/y/market">The market →</a></p></section>${foot}`;
  }


  // ---------- Market: size, build, refit and where the fleet goes ----------
  function market() {
    const D = Y(), ob = D.orderbook || {}, sizes = (ob.by_size || []).filter((r) => !/brief band|summed/i.test(r.band)), ctry = (ob.by_build_country || []).slice(0, 10);
    const dl = (D.deliveries || []).filter((d) => +d.count), rf = D.refit || {}, G = D.geography || {};
    return `${head('market')}${kpis()}
    <div class="yt-g2"><section><h3>Order book by size <small>yachts 24 m+</small></h3>${bars(sizes, 'band', 'count')}<p class="src">${srcs((sizes[0] || {}).src)}</p></section>
     <section><h3>Order book by build country</h3>${bars(ctry, 'country', 'count', (r) => r.avg_m ? `avg ${esc(r.avg_m)} m` : '')}<p class="src">${srcs((ctry[0] || {}).src)}</p></section></div>
    <div class="yt-g2"><section><h3>Where the fleet goes</h3>${((D.geography || {}).cruising_grounds || []).map((g) => `<div class="yt-li"><b>${esc(g.region)}</b> ${esc(g.share_or_note)}${g.season ? ` <span class="sub">· ${esc(g.season)}</span>` : ''} <span class="src">${srcs(g.src)}</span></div>`).join('')}
      <h3>Who owns it</h3>${((D.geography || {}).owner_nationality || []).map((g) => `<div class="yt-li"><b>${esc(g.nationality)}</b> ${esc(g.share)} <span class="src">${srcs(g.src)}</span></div>`).join('')}</section>
     <section><h3>Where refits happen</h3>${((D.geography || {}).refit_hubs || []).map((g) => `<div class="yt-li"><b>${esc(g.hub)}</b> ${esc((g.yards || []).join(', '))}${g.note ? ` <span class="sub">· ${esc(g.note)}</span>` : ''} <span class="src">${srcs(g.src)}</span></div>`).join('')}
      <h3>What is changing</h3>${(D.trends || []).slice(0, 6).map((t) => `<div class="yt-li"><b>${esc(t.trend)}</b> <span class="sub">${esc(t.evidence)}</span> <span class="src">${srcs(t.src)}</span></div>`).join('')}</section></div>

    <div class="yt-g2"><section><h3>Order book by type</h3>${bars(ob.by_type || [], 'type', 'count')}<p class="src">${srcs(ob.by_type_src)}</p>
      <h3>New yachts delivered a year</h3>${bars(dl.map((d) => ({ y: String(d.year), count: d.count })), 'y', 'count')}<p class="src">${srcs(dl.map((d) => d.src))}</p></section>
     <section><h3>Biggest builders <small>order book</small></h3>${bars((ob.top_builders || []).slice(0, 12), 'yard', 'count', (r) => r.avg_m ? `avg ${esc(r.avg_m)} m` : '')}<p class="src">${srcs(((ob.top_builders || [])[0] || {}).src)}</p></section></div>
    <div class="yt-g2"><section><h3>Fleet by size <small>in service, 30 m+</small></h3>${(D.fleet.by_size || []).map((r) => `<div class="yt-li"><b>${esc(r.band)}</b> ${esc(r.count)}${r.share ? ' · ' + esc(r.share) : ''} <span class="sub">${esc(r.note || '')}</span> <span class="src">${srcs(r.src)}</span></div>`).join('')}</section>
     <section><h3>The refit market</h3>${(rf.count_per_year || []).concat(rf.size || []).map((r) => `<div class="yt-li"><b>${esc(r.year)}</b> ${esc(r.value)} <span class="src">${srcs(r.src)}</span></div>`).join('')}${(rf.by_region || []).map((r) => `<div class="yt-li"><b>${esc(r.region || r.hub || '')}</b> ${esc(r.share || r.value || r.note || '')} <span class="src">${srcs(r.src)}</span></div>`).join('')}</section></div>
    ${(G.charter || []).length ? `<section><h3>Charter</h3>${[].concat(G.charter).map((r) => `<div class="yt-li">${esc(typeof r === 'string' ? r : r.value || r.note || r.fact || JSON.stringify(r))} <span class="src">${srcs(r.src || r)}</span></div>`).join('')}</section>` : ''}
    <section><h3>What is changing</h3>${(D.trends || []).map((t) => `<div class="yt-li"><b>${esc(t.trend)}</b> <span class="sub">${esc(t.evidence)}</span> <span class="src">${srcs(t.src)}</span></div>`).join('')}</section>${foot}`;
  }

  // ---------- Contacts: one table, every person, sorted by where they sit in the decision ----------
  const ROLES = [['design', 'Design & naval architecture'], ['buy', 'Procurement & purchasing'], ['build', 'Project, build & outfitting'], ['rep', "Owner's rep & technical management"], ['refit', 'Refit'], ['sales', 'Sales & commercial'], ['other', 'Other']];
  const roleOf = (p, a) => { const t = (p.title || '') + ' ' + (p.role || '');
    if (/procure|purchas|supply chain|buyer|sourcing|srm/i.test(t)) return 'buy';
    if (/owner.?s rep|superintendent|technical manag|yacht manag|fleet|owners rep/i.test(t) || a.kind === 'Owner rep & management' && !/sales|charter|broker/i.test(t)) return 'rep';
    if (/refit/i.test(t) && !/sales|commercial/i.test(t)) return 'refit';
    if (a.kind === 'Designer' || /design|naval architect|interior|exterior|creative|stylist/i.test(t)) return 'design';
    if (/project|build|production|construction|outfit|delivery|engineer|electric|technical|operations|warranty|after.?sales|life cycle/i.test(t)) return 'build';
    if (/sales|commercial|business dev|account|marketing|broker/i.test(t)) return 'sales';
    return a.kind === 'Refit yard' ? 'refit' : 'other'; };
  const RO = Object.fromEntries(ROLES.map((r, i) => [r[0], i])), STO = (s) => /^confirmed/.test(s) ? 0 : /^firm lead/.test(s) ? 1 : 2;
  const cst = { role: 'all', kind: 'all', region: 'all', q: '', conf: false };
  const rows = () => Y().accounts.flatMap((a) => a.people.map((p) => ({ p, a, r: roleOf(p, a) })));
  const crow = (x) => `<tr><td><b>${esc(x.p.name)}</b><br><small>${esc(x.p.title)}</small></td><td><span class="yt-role">${esc(ROLES[RO[x.r]][1])}</span></td><td><a href="#/y/a/${esc(x.a.k)}">${esc(x.a.n)}</a><br><small>${esc(x.a.kind)}</small></td><td>${esc(x.a.region)}<br><small>${esc(x.a.base)}</small></td>
    <td>${x.p.phone ? `<a href="tel:${esc(x.p.phone.replace(/[^\d+]/g, ''))}">${esc(x.p.phone)}</a>` : x.a.phone ? `<a href="tel:${esc(String(x.a.phone).split(';')[0].replace(/\(.*?\)/g, '').replace(/[^\d+]/g, ''))}">${esc(String(x.a.phone).split(';')[0])}</a> <small>main</small>` : ''}${x.p.email ? `<br><a href="mailto:${esc(x.p.email)}">${esc(x.p.email)}</a>` : ''}${x.p.linkedin ? `<br><a href="${esc(x.p.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>` : ''}</td>
    <td><small>${esc(x.p.status)}</small></td><td class="src">${srcs(x.p.src)}</td></tr>`;
  function ctable() { const q = cst.q.toLowerCase();
    const L = rows().filter((x) => (cst.role === 'all' || x.r === cst.role) && (cst.kind === 'all' || x.a.kind === cst.kind) && (cst.region === 'all' || x.a.region === cst.region) && (!cst.conf || /^confirmed/.test(x.p.status))
      && (!q || [x.p.name, x.p.title, x.a.n, x.a.base].join(' ').toLowerCase().includes(q))).sort((a, b) => RO[a.r] - RO[b.r] || STO(a.p.status) - STO(b.p.status) || a.a.n.localeCompare(b.a.n));
    return `<p class="sub">${L.length} people · ${new Set(L.map((x) => x.a.k)).size} firms · ${L.filter((x) => x.p.phone || x.p.email).length} with a direct line or email</p>
    <div class="xwrap"><table class="xtab yt-ct"><thead><tr><th>Person</th><th>Role in the decision</th><th>Firm</th><th>Region</th><th>Contact</th><th>Status</th><th>Seen at</th></tr></thead><tbody>${L.map(crow).join('') || '<tr><td colspan="7">Nothing matches.</td></tr>'}</tbody></table></div>`; }
  function contacts() { const R = rows(), cnt = (f) => R.filter(f).length;
    const ch = (name, list, cur, f) => `<div class="yt-f" data-c="${name}"><button data-v="all" aria-pressed="${cur === 'all'}">All</button>${list.filter(([v]) => cnt((x) => f(x, v))).map(([v, l]) => `<button data-v="${esc(v)}" aria-pressed="${cur === v}">${esc(l)} <small>${cnt((x) => f(x, v))}</small></button>`).join('')}</div>`;
    return `${head('contacts')}<p class="sub" style="max-width:860px">Every named person, by where they sit in the decision: design, procurement, the build, the owner's side, refit, sales. A direct line is shown where published; otherwise the firm's main line. Export takes the filtered list.</p>
    <div class="yt-filt">${ch('role', ROLES, cst.role, (x, v) => x.r === v)}${ch('kind', KINDS.map((k) => [k, k]), cst.kind, (x, v) => x.a.kind === v)}${ch('region', REGIONS.map((k) => [k, k]), cst.region, (x, v) => x.a.region === v)}
    <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><input id="ycq" type="search" placeholder="Search a person, firm or title" value="${esc(cst.q)}"><label class="tg"><input type="checkbox" id="ycc" ${cst.conf ? 'checked' : ''}> Confirmed only</label><button class="btn" id="ycsv" type="button">Export CSV</button></div></div>
    <div id="yct">${ctable()}</div>${foot}`; }
  const csv = () => { const q = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const L = [...document.querySelectorAll('#yct tbody tr')].length ? rows().filter((x) => (cst.role === 'all' || x.r === cst.role) && (cst.kind === 'all' || x.a.kind === cst.kind) && (cst.region === 'all' || x.a.region === cst.region) && (!cst.conf || /^confirmed/.test(x.p.status)) && (!cst.q || [x.p.name, x.p.title, x.a.n, x.a.base].join(' ').toLowerCase().includes(cst.q.toLowerCase()))) : [];
    const out = [['Name', 'Title', 'Role in the decision', 'Firm', 'Firm type', 'Region', 'Base', 'Direct phone', 'Email', 'LinkedIn', 'Firm main line', 'Status', 'Source']].concat(L.map((x) => [x.p.name, x.p.title, ROLES[RO[x.r]][1], x.a.n, x.a.kind, x.a.region, x.a.base, x.p.phone, x.p.email, x.p.linkedin, x.a.phone, x.p.status, [].concat(x.p.src).join(' ')]));
    const b = new Blob([out.map((r) => r.map(q).join(',')).join('\n')], { type: 'text/csv' }), u = URL.createObjectURL(b), l = document.createElement('a'); l.href = u; l.download = 'bromic-marine-contacts.csv'; l.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); };

  // ---------- Connector chart: designers and owner's reps on the left, the yards they build or refit with on the right ----------
  const nk = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const aliases = (a) => { const n = nk(a.n), base = n.split(/\s+[–-]\s+|\s*\(/)[0].trim(), out = new Set([base]);
    const par = (a.n.match(/\(([A-Z][A-Za-z&]{1,8})\)/) || [])[1]; if (par) out.add(nk(par));
    const w = base.split(/\s+/).filter((x) => !/^(yachts?|yachting|group|design|shipyards?|werft|the|&|and|of|de|yacht|marine|services|studio)$/.test(x)); if (w[0] && w[0].length >= 4) out.add(w[0]);
    const ini = a.n.replace(/\(.*?\)/g, '').split(/[\s–-]+/).filter((x) => /^[A-Z]/.test(x)); if (ini.length >= 3) out.add(nk(ini.map((x) => x[0]).join('')));
    return [...out].filter((x) => x.length >= 3); };
  function findAcc(text, kinds) { const t = ' ' + nk(text).replace(/[^a-z0-9& ]+/g, ' ') + ' ';
    const hit = Y().accounts.filter((a) => kinds.includes(a.kind) && aliases(a).some((al) => t.includes(' ' + al.replace(/[^a-z0-9& ]+/g, ' ') + ' ')));
    // One yard with a new-build and a refit arm: the refit arm only when the yacht is a refit.
    const refit = /refit/.test(t), first = (a) => aliases(a)[0].split(' ')[0];
    return hit.filter((a) => !hit.some((b) => b !== a && first(b) === first(a) && (refit ? b.kind === 'Refit yard' && a.kind !== 'Refit yard' : b.kind === 'New-build yard' && a.kind !== 'New-build yard'))); }
  function connector() {
    const D = Y(), Lk = ['Designer', 'Owner rep & management'], Rk = ['New-build yard', 'Refit yard'], E = new Map();
    const add = (l, r, yacht) => { for (const a of l) for (const b of r) { if (a.k === b.k) continue; const k = a.k + '|' + b.k; let e = E.get(k); if (!e) E.set(k, e = { a: a.k, b: b.k, ys: new Set() }); e.ys.add(yacht); } };
    for (const a of D.accounts) for (const q of a.projects || []) {
      const txt = [q.yard, q.note, q.yr].join(' ');
      if (Lk.includes(a.kind)) add([a], findAcc(txt, Rk), q.n);
      if (Rk.includes(a.kind)) add(findAcc(txt, Lk), [a], q.n);
    }
    for (const t of D.targets) add(findAcc([t.designer, t.owner_rep].join(' '), Lk), findAcc(t.yard, Rk), t.yacht_or_hull);
    for (const r of D.references) add(findAcc([r.designer, r.owner_or_operator].join(' '), Lk), findAcc(r.builder, Rk), r.yacht);
    const es = [...E.values()].map((e) => ({ a: e.a, b: e.b, w: e.ys.size, t: [...e.ys].join('; ') })), A = new Map(D.accounts.map((a) => [a.k, a]));
    const deg = (k) => es.filter((e) => e.a === k || e.b === k).reduce((s, e) => s + e.w, 0);
    const nd = (a) => ({ k: a.k, n: a.n.split(/\s+[–-]\s+/)[0], href: '#/y/a/' + a.k, sub: `${a.kind === 'Owner rep & management' ? "Owner's rep" : a.kind} · ${a.people.length} ${a.people.length === 1 ? 'person' : 'people'} · ${deg(a.k)} yacht link${deg(a.k) === 1 ? '' : 's'}` });
    const L = [...new Set(es.map((e) => e.a))].map((k) => A.get(k)).sort((x, y) => deg(y.k) - deg(x.k) || x.kind.localeCompare(y.kind)).map(nd);
    const R0 = [...new Set(es.map((e) => e.b))].map((k) => A.get(k)).map(nd);
    const R = window.PV && PV.cxOrder ? PV.cxOrder(L, R0, es) : R0;
    const pairs = es.slice().sort((a, b) => b.w - a.w), pt = (k) => [...new Set(es.filter((e) => e.a === k || e.b === k).map((e) => e.a === k ? e.b : e.a))].map((x) => A.get(x));
    const ys = (k) => new Set(es.filter((e) => e.a === k || e.b === k).flatMap((e) => e.t.split('; '))).size;
    const best = (x) => x.people.slice().sort((m, n) => STO(m.status) - STO(n.status) || !!n.phone - !!m.phone)[0];
    const tel = (v) => `<a href="tel:${esc(String(v).split(';')[0].replace(/\(.*?\)/g, '').replace(/[^\d+]/g, ''))}">${esc(String(v).split(';')[0])}</a>`;
    const linked = [...new Set(es.flatMap((e) => [e.a, e.b]))].map((k) => A.get(k)), top = linked.slice().sort((x, y) => pt(y.k).length * 2 + ys(y.k) - pt(x.k).length * 2 - ys(x.k));
    const nPpl = linked.reduce((n, x) => n + x.people.length, 0), nConf = linked.reduce((n, x) => n + x.people.filter((c) => /^confirmed/.test(c.status)).length, 0);
    const chart = window.PV && PV.cxChart ? PV.cxChart(L, R, es, { left: "Designers and owner's reps", right: 'Yards: new build and refit', label: 'Connector chart: superyacht designers and owner representatives and the yards they work with' }) : '<p class="empty">Loading the chart…</p>';
    return `${head('map')}<p class="intro">Who works with whom in Marine: ${linked.length} firms on ${new Set(es.flatMap((e) => e.t.split('; '))).size} yachts, ${es.length} designer-to-yard pairings, ${nPpl} named people (${nConf} confirmed). One relationship on the left opens every yard it is joined to on the right. Click a firm for its page; hover a line for the yachts behind it.</p>
    <div class="cx-kp"><div><b>${es.length}</b><span>pairings</span></div><div><b>${linked.filter((x) => pt(x.k).length > 1).length}</b><span>firms with 2+ partners</span></div><div><b>${nPpl}</b><span>people at linked firms</span></div><div><b>${linked.filter((x) => x.people.length).length}</b><span>firms with a named person</span></div></div>
    ${chart}
    <h2 class="cx-h2">The firms that connect most <small>${top.length}</small></h2>
    <div class="xwrap"><table class="xtab cx-tab"><thead><tr><th>Firm</th><th>Role</th><th>Yachts</th><th>Works with</th><th>People</th><th>Call first</th></tr></thead><tbody>
    ${top.map((x) => { const b = best(x), p = pt(x.k), nc = x.people.filter((c) => /^confirmed/.test(c.status)).length;
      return `<tr><td><a href="#/y/a/${esc(x.k)}"><b>${esc(x.n)}</b></a></td><td>${esc(x.kind === 'Owner rep & management' ? "Owner's rep" : x.kind)}<br><small>${esc(x.region)}</small></td><td>${ys(x.k)}</td>
      <td>${p.slice(0, 4).map((y) => `<a href="#/y/a/${esc(y.k)}">${esc(y.n.split(/\s+[–-]\s+/)[0])}</a>`).join(', ')}${p.length > 4 ? ` +${p.length - 4}` : ''}</td><td>${x.people.length}${nc ? ` <small>(${nc} confirmed)</small>` : ''}</td>
      <td>${b ? `<b>${esc(b.name)}</b> <small>${esc(b.title)}</small>${b.phone ? '<br>' + tel(b.phone) : x.phone ? '<br>' + tel(x.phone) + ' <small>main</small>' : ''}` : x.phone ? `<small>Main line</small> ${tel(x.phone)}` : '<small>No one named yet</small>'}</td></tr>`; }).join('')}</tbody></table></div>
    <h2 class="cx-h2">The yachts behind each line <small>${pairs.length}</small></h2><div class="xwrap"><table class="xtab cx-tab"><thead><tr><th>Designer or rep</th><th>Yard</th><th>Yachts</th></tr></thead><tbody>${pairs.map((e) => { const a = A.get(e.a), b = A.get(e.b);
      return `<tr><td><a href="#/y/a/${esc(a.k)}"><b>${esc(a.n)}</b></a></td><td><a href="#/y/a/${esc(b.k)}">${esc(b.n)}</a></td><td>${esc(e.t)}</td></tr>`; }).join('')}</tbody></table></div>
    <p class="note">Links come from the yachts each firm is credited on in public sources; a line is not a claim about a contract. Not reviewed.</p>${foot}`;
  }

  function segments() {
    const D = Y();
    return `${head('seg')}<p class="sub" style="max-width:820px">Nine segments, crossing size with where the yacht is built or refitted and where it cruises. Heaters per yacht are estimates from Bromic's own installs (2–9 a yacht) and 65–143 ft² a heater; no published deck areas by size were found.</p>
    <div class="xwrap"><table class="xtab yt-seg"><thead><tr><th>Segment</th><th>Size</th><th>Geography</th><th>Yachts</th><th>Heaters a yacht <small>(estimate)</small></th><th>Who decides</th><th>Route to market</th></tr></thead><tbody>
    ${D.segments.map((g) => `<tr><td><b>${esc(g.id)}</b> ${esc(g.name)}</td><td>${esc(g.size_band)}</td><td>${esc(g.geography)}</td><td>${esc(g.yachts_est)}</td><td>${esc(g.heaters_per_yacht_est)}<div class="sub">${esc(g.basis)}</div></td><td>${esc(g.who_decides)}</td><td>${esc(g.route_to_market)}</td></tr>`).join('')}</tbody></table></div>
    <div class="yt-g2"><section><h3>Fleet by size <small>in service, 30 m+</small></h3>${(D.fleet.by_size || []).map((r) => `<div class="yt-li"><b>${esc(r.band)}</b> ${esc(r.count)}${r.share ? ' · ' + esc(r.share) : ''} <span class="sub">${esc(r.note || '')}</span> <span class="src">${srcs(r.src)}</span></div>`).join('')}<p class="sub">${esc(D.fleet.notes || '')}</p></section>
     <section><h3>Biggest builders <small>order book</small></h3>${bars((D.orderbook.top_builders || []).slice(0, 12), 'yard', 'count', (r) => r.avg_m ? `avg ${esc(r.avg_m)} m` : '')}<p class="src">${srcs(((D.orderbook.top_builders || [])[0] || {}).src)}</p></section></div>${foot}`;
  }

  function card(a) {
    return `<a class="yt-card" href="#/y/a/${esc(a.k)}"><div class="yt-ch"><span class="chip">${esc(a.kind)}</span><span class="sub">${esc(a.region)}</span></div><b>${esc(a.n)}</b><div class="sub">${esc(a.base)}${a.size ? ' · ' + esc(a.size) + (/m\b/.test(a.size) ? '' : ' m') : ''}</div>
    ${a.bromic ? '<div class="yt-bro">Bromic on board</div>' : ''}<div class="yt-pp">${a.people.slice(0, 3).map((p) => `<span><i>${esc(ini(p.name))}</i>${esc(p.name)} <small>${esc(p.title)}</small></span>`).join('')}${a.people.length > 3 ? `<span class="sub">+ ${a.people.length - 3} more</span>` : ''}${a.people.length ? '' : '<span class="sub">Main line only</span>'}</div></a>`;
  }
  const match = (a) => (st.kind === 'all' || a.kind === st.kind || a.also === st.kind) && (st.region === 'all' || a.region === st.region)
    && (!st.q || (a.n + ' ' + a.base + ' ' + a.people.map((p) => p.name + ' ' + p.title).join(' ')).toLowerCase().includes(st.q.toLowerCase()));
  function whoList() {
    const L = Y().accounts.filter(match), n = L.reduce((s, a) => s + a.people.length, 0);
    return `<p class="sub">${L.length} accounts · ${n} people</p><div class="yt-cards">${L.map(card).join('') || '<p class="empty">Nothing matches.</p>'}</div>`;
  }
  function who() {
    const A = Y().accounts, cnt = (f) => A.filter(f).length;
    const chips = (name, list, cur) => `<div class="yt-f" data-f="${name}"><button data-v="all" aria-pressed="${cur === 'all'}">All</button>${list.map((v) => `<button data-v="${esc(v)}" aria-pressed="${cur === v}">${esc(v)} <small>${cnt((a) => (name === 'kind' ? a.kind === v || a.also === v : a.region === v))}</small></button>`).join('')}</div>`;
    return `${head('who')}<div class="yt-filt">${chips('kind', KINDS, st.kind)}${chips('region', REGIONS.filter((r) => cnt((a) => a.region === r)), st.region)}<input id="ytq" type="search" placeholder="Search a yard, studio or person" value="${esc(st.q)}"></div><div id="ytlist">${whoList()}</div>${foot}`;
  }

  function account(k) {
    const a = Y().accounts.find((x) => x.k === k); if (!a) return `${head('who')}<p class="empty">Not found.</p>`;
    const tel = (p) => String(p || '').split(/;/).map((x) => x.trim()).filter(Boolean).map((x) => `<a href="tel:${esc(x.replace(/\(.*?\)/g, '').replace(/[^\d+]/g, ''))}">${esc(x)}</a>`).join('<br>');
    return `<div class="crumbs"><a class="btn" href="#/y/who">← Decision makers</a></div>
    <div class="head"><div><div class="lbl">${esc(a.kind)}${a.also ? ' · ' + esc(a.also) : ''} · ${esc(a.region)}</div><h1 style="font-size:clamp(30px,3.6vw,46px)">${esc(a.n)}</h1><div class="sub">${esc([a.base, a.size && 'Size ' + a.size, a.type].filter(Boolean).join(' · '))}</div></div></div>
    <div class="yt-g2"><section>${a.note ? `<p>${esc(a.note)}</p>` : ''}${a.bromic ? `<p class="yt-bro">Bromic: ${esc(a.bromic)}</p>` : ''}
      <h3>People <small>${a.people.length}</small></h3>${a.people.map((p) => `<div class="acc"><div class="av">${esc(ini(p.name))}</div><div><b>${esc(p.name)}</b> <span class="t">· ${esc(p.title)}</span> <span class="chip">${esc(p.status)}</span>
        <div class="h">${[p.phone && `<a href="tel:${esc(p.phone.replace(/[^\d+]/g, ''))}">${esc(p.phone)}</a>`, p.email && `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>`, p.linkedin && `<a href="${esc(p.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>`].filter(Boolean).join(' · ')}</div><div class="src">Seen at ${srcs(p.src)}</div></div></div>`).join('') || '<p class="empty">No named person yet: start with the main line.</p>'}</section>
     <section><h3>Contact</h3><div class="yt-li">${a.phone ? tel(a.phone) : '<span class="sub">No published phone</span>'}</div>${a.email ? `<div class="yt-li">${a.email.split(', ').map((e) => `<a href="mailto:${esc(e)}">${esc(e)}</a>`).join('<br>')}</div>` : ''}${a.web ? `<div class="yt-li"><a href="https://${esc(a.web)}" target="_blank" rel="noopener">${esc(a.web)}</a></div>` : ''}${a.address ? `<div class="yt-li sub">${esc(a.address)}</div>` : ''}
      ${a.projects.length ? `<h3>Projects</h3>${a.projects.map((q) => `<div class="yt-li"><b>${esc(q.n)}</b>${q.len ? ` · ${q.len} m` : ''}${q.yard ? ' · ' + esc(q.yard) : ''}${q.yr ? ' · ' + esc(q.yr) : ''} <span class="sub">${esc(q.note)}</span> <span class="src">${srcs(q.src)}</span></div>`).join('')}` : ''}
      <h3>Sources</h3><p class="src">${srcs(a.src)}</p></section></div>${foot}`;
  }

  function targets() {
    const D = Y();
    return `${head('targets')}<h3>Next yachts to win <small>${D.targets.length}</small></h3><div class="xwrap"><table class="xtab"><thead><tr><th>Yacht or hull</th><th>Yard</th><th>Length</th><th>Delivery or refit</th><th>Why</th><th>Designer</th><th>Owner's rep</th><th>Source</th></tr></thead><tbody>
    ${D.targets.map((t) => `<tr><td><b>${esc(t.yacht_or_hull)}</b></td><td>${esc(t.yard)}</td><td>${t.length_m ? esc(t.length_m) + ' m' : ''}</td><td>${esc(t.delivery_or_refit)}</td><td>${esc(t.why)}</td><td>${esc(t.designer)}</td><td>${esc(t.owner_rep)}</td><td class="src">${srcs(t.src)}</td></tr>`).join('')}</tbody></table></div>
    <h3>Bromic on board already <small>${D.references.length} references</small></h3><div class="xwrap"><table class="xtab"><thead><tr><th>Yacht or ship</th><th>Builder</th><th>Length</th><th>Year</th><th>Type</th><th>Heaters</th><th>Where on deck</th><th>Designer</th><th>Source</th></tr></thead><tbody>
    ${D.references.map((r) => `<tr><td><b>${esc(r.yacht)}</b></td><td>${esc(r.builder)}</td><td>${r.length_m ? esc(r.length_m) + ' m' : ''}</td><td>${esc(r.year)}</td><td>${esc(r.type)}</td><td>${esc(r.heaters)}</td><td>${esc(r.location_on_deck)}</td><td>${esc(r.designer)}</td><td class="src">${srcs(r.src)}</td></tr>`).join('')}</tbody></table></div>
    <h3>Other heaters at sea</h3>${D.competitors.filter((c) => !/bromic/i.test(c.brand)).map((c) => `<div class="yt-li"><b>${esc(c.brand)}</b> ${esc(c.marine_approval)} <span class="sub">${esc(c.note)}</span> <span class="src">${srcs(c.src)}</span></div>`).join('')}
    <p class="sub">Competitor lines are factual and sourced; check with Specification and compliance before external use.</p>${foot}`;
  }

  function rules() {
    const D = Y();
    return `${head('rules')}<h3>Where these people meet</h3><div class="xwrap"><table class="xtab"><thead><tr><th>Show</th><th>Where</th><th>Dates</th><th>Why go</th><th>Source</th></tr></thead><tbody>
    ${D.events.map((e) => `<tr><td><b>${esc(e.name)}</b></td><td>${esc(e.city)}</td><td>${esc(e.dates)}</td><td>${esc(e.why)}</td><td class="src">${srcs(e.src)}</td></tr>`).join('')}</tbody></table></div>
    <h3>Rules on board</h3>${D.regulation.map((r) => `<div class="reg"><b>${esc(r.rule)}</b><div>${esc(r.what_it_means_for_deck_heating)}</div><div class="src">${srcs(r.src)}</div></div>`).join('')}
    <h3>Route to market</h3>${D.routeNotes.map((n) => `<div class="yt-li">${esc(String(n).replace(URLRE, '').replace(/Source:\s*;?\s*$/i, ''))} <span class="src">${srcs(n)}</span></div>`).join('')}${foot}`;
  }

  function sources() {
    return `${head('sources')}<ol class="yt-src">${(Y().msources || []).map((x) => `<li><b>${esc(x.publisher)}</b>, ${esc(x.title)}${x.year ? ` (${esc(x.year)})` : ''}${x.url ? ` · <a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(host(x.url))}</a>` : ''}</li>`).join('')}</ol>
    <p class="sub">Accounts, people, references and targets carry their own source links on each page.</p>${foot}`;
  }

  window.YV = {
    page(t, k) { return t === 'a' ? account(k) : t === 'market' ? market() : t === 'contacts' ? contacts() : t === 'map' ? connector() : t === 'seg' ? segments() : t === 'who' ? who() : t === 'targets' ? targets() : t === 'rules' ? rules() : t === 'sources' ? sources() : overview(); },
    bind(view) {
      view.querySelectorAll('.yt-f[data-f]').forEach((g) => g.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; st[g.dataset.f] = b.dataset.v;
        g.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); view.querySelector('#ytlist').innerHTML = whoList(); }));
      view.querySelectorAll('.yt-f[data-c]').forEach((g) => g.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; cst[g.dataset.c] = b.dataset.v;
        g.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); view.querySelector('#yct').innerHTML = ctable(); }));
      const cq = view.querySelector('#ycq'); if (cq) cq.addEventListener('input', () => { cst.q = cq.value.trim(); view.querySelector('#yct').innerHTML = ctable(); });
      const cc = view.querySelector('#ycc'); if (cc) cc.addEventListener('change', () => { cst.conf = cc.checked; view.querySelector('#yct').innerHTML = ctable(); });
      const cv = view.querySelector('#ycsv'); if (cv) cv.addEventListener('click', csv);
      const q = view.querySelector('#ytq'); if (q) q.addEventListener('input', () => { st.q = q.value.trim(); view.querySelector('#ytlist').innerHTML = whoList(); });
    },
  };
})();
