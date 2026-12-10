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
  const tabs = (t) => `<nav class="yt-tabs" aria-label="Superyacht">${[['', 'Overview'], ['seg', 'Segments'], ['who', 'Decision makers'], ['targets', 'Targets & references'], ['rules', 'Shows & rules'], ['sources', 'Sources']].map(([k, l]) => `<a href="#/y${k ? '/' + k : ''}" ${t === k ? 'aria-current="page"' : ''}>${l}</a>`).join('')}</nav>`;
  const head = (t) => `<div class="crumbs"><a class="btn" href="#/">← BD Hub</a></div><div class="head"><div><div class="lbl">Global segment · Marine</div><h1 style="font-size:clamp(32px,4vw,52px)">Superyachts</h1><div class="sub">Who decides what goes on the open decks, by size and by geography. Platinum Electric Marine, with Affinity controls.</div></div></div>${tabs(t)}`;
  const foot = '<p class="note">Researched from public sources, Dec 2026. Every figure carries its source; where sources disagree both are shown. People: published professional details only, each with the page where the name and title were seen; no top executives. Not reviewed.</p>';
  const bars = (rows, lab, val, sub) => { const mx = Math.max(...rows.map((r) => +r[val] || 0), 1); return `<div class="yt-bars">${rows.map((r) => `<div class="yt-bar"><span class="l">${esc(r[lab])}</span><span class="b"><i style="width:${Math.max(2, (+r[val] || 0) / mx * 100)}%"></i></span><span class="v">${esc(r[val])}</span>${sub ? `<span class="s">${sub(r)}</span>` : ''}</div>`).join('')}</div>`; };

  function overview() {
    const D = Y(), ob = D.orderbook || {}, tot = ob.total || {}, fl = (D.fleet.total || [])[0] || {}, del = (D.deliveries || []).filter((d) => +d.count).slice(-1)[0] || {},
      rf = ((D.refit || {}).count_per_year || []).slice(-1)[0] || {}, med = ((D.geography || {}).cruising_grounds || [])[0] || {};
    const k = (v, l, s) => `<div class="yt-k"><b>${esc(v)}</b><span>${esc(l)}</span><small>${s}</small></div>`;
    const sizes = (ob.by_size || []).filter((r) => !/brief band|summed/i.test(r.band));
    const ctry = (ob.by_build_country || []).slice(0, 10);
    const ppl = D.accounts.reduce((n, a) => n + a.people.length, 0);
    return `${head('')}
    <div class="yt-kpis">${k(Number(fl.value || 0).toLocaleString() || fl.value, 'superyachts over 30 m in service' + (fl.year ? ', ' + fl.year : ''), srcs(fl.src))}
     ${k(Number(tot.value || 0).toLocaleString(), 'yachts 24 m+ on order or in build', srcs(tot.src))}
     ${k(del.count, 'new yachts delivered in ' + del.year, srcs(del.src))}
     ${k(String(rf.value || '').match(/[\d,]+/) ? String(rf.value).match(/[\d,]+\+?/)[0] + (/more than/.test(rf.value) ? '+' : '') : '', 'refits a year (' + (rf.year || '') + ')', srcs(rf.src))}
     ${k((String(med.share_or_note || '').match(/\d+%/) || [''])[0], 'of the fleet in the Mediterranean in summer', srcs(med.src))}</div>
    <section class="yt-fit"><div><div class="lbl">The product</div><h2>One heater is approved for vessels</h2>
      <p><b>Platinum Smart-Heat Electric Marine</b>: Lloyd's Register approval for marine applications, AISI 316 stainless, IPX5, 2.3, 3.4 or 4.5 kW at 220–240 V or 208 V. Every heater goes in with an Affinity On/Off or Dimmer controller and the Bromic Smart-Heat app; app features need compatible Affinity controls, sold separately. Tungsten Coastal is not for marine craft.</p>
      <p class="sub">Gas is the hard way on board: the Red Ensign yacht code limits open-flame gas appliances on commercial yachts and bars catalytic heaters, so electric radiant heat is the natural fit. Warranty on vessels: 3 years per bromic.com; a NauticExpo listing says marine installs are not covered by the 5-year term. [[VERIFY: marine warranty, Product team]]</p></div>
      <div class="yt-who"><div class="lbl">Who decides, in order</div>${[['Designer and naval architect', 'Draws the sundeck, aft deck, beach club and bridge-deck dining; specifies the look and the heat first.'], ['Yard procurement and outfitting', 'Buys it, sets it on the option list for series yachts, and routes it through the electrical integrator.'], ["Owner's representative", 'Approves the specification and owner-furnished items on a custom build or refit.'], ['Refit yard project manager', 'Most heaters on existing yachts go in at a refit: about four in ten yachts are refitted each year.'], ['Management company technical manager, captain and engineer', 'Ask for it on the yacht they run, and sign off the load and the controls.']].map(([a, b], i) => `<div class="yt-step"><span>${i + 1}</span><div><b>${a}</b><p>${b}</p></div></div>`).join('')}</div></section>
    <div class="yt-g2"><section><h3>Order book by size <small>yachts 24 m+</small></h3>${bars(sizes, 'band', 'count')}<p class="src">${srcs((sizes[0] || {}).src)}</p></section>
     <section><h3>Order book by build country</h3>${bars(ctry, 'country', 'count', (r) => r.avg_m ? `avg ${esc(r.avg_m)} m` : '')}<p class="src">${srcs((ctry[0] || {}).src)}</p></section></div>
    <div class="yt-g2"><section><h3>Where the fleet goes</h3>${((D.geography || {}).cruising_grounds || []).map((g) => `<div class="yt-li"><b>${esc(g.region)}</b> ${esc(g.share_or_note)}${g.season ? ` <span class="sub">· ${esc(g.season)}</span>` : ''} <span class="src">${srcs(g.src)}</span></div>`).join('')}
      <h3>Who owns it</h3>${((D.geography || {}).owner_nationality || []).map((g) => `<div class="yt-li"><b>${esc(g.nationality)}</b> ${esc(g.share)} <span class="src">${srcs(g.src)}</span></div>`).join('')}</section>
     <section><h3>Where refits happen</h3>${((D.geography || {}).refit_hubs || []).map((g) => `<div class="yt-li"><b>${esc(g.hub)}</b> ${esc((g.yards || []).join(', '))}${g.note ? ` <span class="sub">· ${esc(g.note)}</span>` : ''} <span class="src">${srcs(g.src)}</span></div>`).join('')}
      <h3>What is changing</h3>${(D.trends || []).slice(0, 6).map((t) => `<div class="yt-li"><b>${esc(t.trend)}</b> <span class="sub">${esc(t.evidence)}</span> <span class="src">${srcs(t.src)}</span></div>`).join('')}</section></div>
    <section><h3>Start here <small>${D.accounts.length} accounts · ${ppl} named people</small></h3><div class="yt-cards">${D.accounts.filter((a) => a.people.length).slice(0, 9).map(card).join('')}</div><p><a class="btn pri" href="#/y/who">All decision makers →</a></p></section>${foot}`;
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
    page(t, k) { return t === 'a' ? account(k) : t === 'seg' ? segments() : t === 'who' ? who() : t === 'targets' ? targets() : t === 'rules' ? rules() : t === 'sources' ? sources() : overview(); },
    bind(view) {
      view.querySelectorAll('.yt-f').forEach((g) => g.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; st[g.dataset.f] = b.dataset.v;
        g.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); view.querySelector('#ytlist').innerHTML = whoList(); }));
      const q = view.querySelector('#ytq'); if (q) q.addEventListener('input', () => { st.q = q.value.trim(); view.querySelector('#ytlist').innerHTML = whoList(); });
    },
  };
})();
