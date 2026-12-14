// BD Hub · the 100 researched Australian accounts (owner, 14 Dec 2026: "drop the Spec Desk iframe… show the accounts natively").
// Reads window.AU_ACC (apps/spec-desk/au-accounts.js, every fact linked to its source). #/desk/acc-<id> is the account one-pager and
// #/desk/deep-<id> the deep dive (id = 1000 + the account's place in the file, as the Spec Desk numbered them); #/desk lists them in
// Firms. Roles only, never a guessed name: the rep finds the person on the firm's team page or LinkedIn. Seats are the rep's to enter;
// sizing is metric (20 ft² ≈ 1.86 m² a seat; coverage converted from Bromic US product data, the AU 230 V figures to confirm).
// Every heater comes with its Affinity Smart-Heat controls and the Bromic Smart-Heat app. Status and touches live in HubSpot.
(function () {
  const AU = window.AU_ACC || [];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return 'source'; } };
  const lnk = (u, t) => u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t || host(u))}</a>` : '';
  const ACC = AU.map((a, i) => ({ ...a, id: 1000 + i, clim: { VIC: 'cool', SA: 'cool', ACT: 'cold', TAS: 'cold' }[a.state] || 'mild' }));
  const byId = (id) => ACC.find((a) => a.id === +id);
  // Sizing: the calculation model (templates/calculation-model.md). Coverage in ft² from Bromic product data.
  const HEAT = { tung4: { n: 'Tungsten Smart-Heat Electric 4000W', cov: 130 }, tung6: { n: 'Tungsten Smart-Heat Electric 6000W', cov: 160 } };
  const CLIM = { mild: ['Mild', 1], cool: ['Cool', 0.85], cold: ['Cold', 0.7] }, M2 = 0.0929, SEATS = {};
  const sizeOf = (a) => { const seats = SEATS[a.id] || 60, area = seats * 20, eff = HEAT.tung4.cov * 1 * CLIM[a.clim][1], n = Math.ceil(area / eff);
    return { seats, n, m2: Math.round(area * M2), covm2: (HEAT.tung4.cov * M2).toFixed(1), zones: Math.max(2, Math.ceil(n / 4)) }; };
  // The BD Hub's own pages for the account: its firm (by the pipeline's firm key, as the desk matched it) and its city's report.
  const fkey = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\(.*?\)/g, ' ').replace(/&/g, ' and ').replace(/\b(the|inc|llc|ltd|limited|pty|gmbh|ag|bv|ab|as|spa|s\.p\.a|co|company|group|studio|studios|architects?|architecture|arquitectos|design|associates|partners|international|landscape)\b/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
  const HUBCITY = { Sydney: 'sydney', Brisbane: 'brisbane', 'Gold Coast': 'gold-coast', Canberra: 'canberra', Melbourne: 'melbourne', Adelaide: 'adelaide', Perth: 'perth', Fremantle: 'perth', Hobart: 'hobart' };
  const firmOf = (a) => { const k = fkey(a.name.split('·')[0]), F = (window.PIPE && window.PIPE.firms) || []; return F.find((f) => f.k === k) || F.find((f) => fkey(f.n) === k) || null; };
  const cityOf = (a) => { const ck = Object.keys(HUBCITY).find((n) => (a.city || '').includes(n)); return ck && window.SH ? SH.cities.find((c) => c.m === 'au' && c.id.includes(HUBCITY[ck])) : null; };
  const hubLinks = (a) => { const f = firmOf(a), c = cityOf(a);
    return (f ? `<a class="btn" href="#/f/${encodeURIComponent(f.k)}">Firm page · ${f.projects.length} pipeline project${f.projects.length === 1 ? '' : 's'}</a>` : '') + (c ? `<a class="btn" href="#/o/${esc(c.id)}?seg=com">${esc(c.city)} report</a>` : ''); };
  const ROLEH = ['Signs off the outdoor concept; the person to win', 'Owns the drawings on the live job; asks for spec sheets and CAD', 'Writes the specification; needs product data and the controls schedule'];
  const STG = ['Concept', 'Development application', 'Approved', 'Under construction', 'Open'];
  const seatCtl = (a) => `<span class="dseat" role="group" aria-label="Outdoor seats"><button type="button" data-dseat="-10" aria-label="Fewer seats">−</button><b>${sizeOf(a).seats} seats</b><button type="button" data-dseat="10" aria-label="More seats">+</button></span>`;
  const table = (head, rows) => `<div class="xwrap"><table class="xtab"><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
  const pastT = (a) => a.past.length ? table(['Project', 'Year', 'Outdoor'], a.past.map((q) => `<tr><td><b>${esc(q.n)}</b><div class="t">${esc(q.kind || '')}${q.loc ? ' · ' + esc(q.loc) : ''} · ${lnk(q.src)}</div></td><td>${q.yr || '—'}</td><td>${esc(q.outdoor || '')}</td></tr>`)) : '<p class="sub">None found in public sources.</p>';
  const head = (a, kind) => `<div class="crumbs"><a class="btn" href="#/desk">← Researched accounts</a></div>
    <div class="head"><div><div class="lbl">${kind} · ${esc(a.type)} · ${esc(a.city)}${a.state ? ', ' + esc(a.state) : ''}</div><h1 style="font-size:clamp(30px,4vw,48px)">${esc(a.name)}</h1></div><div class="phr">${hubLinks(a)}${a.website ? `<a class="btn" href="${esc(a.website)}" target="_blank" rel="noopener">Website</a>` : ''}</div></div>
    <nav class="ovtabs" aria-label="Views"><a href="#/desk/acc-${a.id}" ${kind === 'Account one-pager' ? 'aria-current="page"' : ''}>One-pager</a><a href="#/desk/deep-${a.id}" ${kind === 'Account deep dive' ? 'aria-current="page"' : ''}>Deep dive</a></nav>`;
  const foot = (a) => `<p class="note">Researched Dec 2026 from ${a.sources.length} public source${a.sources.length === 1 ? '' : 's'}; check before you call. Roles only: the names are on the firm's team page or LinkedIn. AU 230 V coverage: to confirm with the Bromic AU product team. Calls and emails are recorded in HubSpot. Not reviewed.</p>`;

  function onePager(a) {
    const old = a.past[0], pp = a.pipe[0], tgt = pp || old, z = sizeOf(a);
    const mail = `Subject: Heat for ${tgt ? tgt.n : 'your next outdoor room'}\n\nHi [first name],\n\n${pp ? `I saw ${pp.n} is at ${pp.stage.toLowerCase()} stage.` : old ? `I've been looking at ${old.n}.` : "I've been looking at your hospitality work."} With ${CLIM[a.clim][0].toLowerCase()} evenings in ${a.city}, heating is easiest to plan while the structure and the electrical are still on the drawings.\n\nI've sketched a first layout for about ${z.seats} outdoor seats: ${z.n} Tungsten Smart-Heat Electric heaters with Affinity Smart-Heat Dimmer controls, zoned by area and run from the Bromic Smart-Heat app. Fifteen minutes on a call and I'll send the CAD and spec section to match your set.\n\nYour name\nBromic Heating`;
    return `${head(a, 'Account one-pager')}
    <div class="facts"><div><div class="k">Fit for outdoor heat</div><div class="v">${a.fit} / 100</div></div><div><div class="k">Size</div><div class="v">${a.size ? esc(a.size) + (a.type === 'Developer' ? '' : ' people') : 'Not published'}</div></div><div><div class="k">Outdoor work found</div><div class="v">${a.past.length} projects</div></div><div><div class="k">Live pipeline</div><div class="v">${a.pipe.length ? a.pipe.length + ' found' : 'None public'}</div></div><div><div class="k">Climate (sizing)</div><div class="v">${CLIM[a.clim][0]}</div></div><div><div class="k">Sources</div><div class="v">${a.sources.length}</div></div></div>
    <p class="why"><b>Why them:</b> ${esc(a.why)} ${esc(a.focus || '')}</p>
    <div class="g2">
     <section><h3>Who to call <span class="l">3 roles</span></h3>${a.roles.map((r, i) => `<div class="acc"><div class="av">${i + 1}</div><div><b>${esc(r)}</b> <span class="t">· name from the team page or LinkedIn</span><div class="h">${esc(ROLEH[i] || '')}${i === 1 ? '. <b>Start here.</b>' : ''}</div></div></div>`).join('')}
      <h3 style="margin-top:22px">Sizing <span class="l">${pp ? 'pipeline' : 'retrofit'} · ${esc(tgt ? tgt.n : 'example')}</span></h3>
      <div class="spec">${seatCtl(a)}<br>${z.n} × Tungsten Smart-Heat Electric 4000W, with Affinity Smart-Heat Dimmer controls in ${z.zones} zones and the Bromic Smart-Heat app. Wi-Fi and app features need compatible Affinity controls, sold separately.
       <div class="sum">${z.seats} seats × 1.86 m² = ${z.m2} m² ÷ (${z.covm2} m² × partly covered 1.0 × ${CLIM[a.clim][0].toLowerCase()} ${CLIM[a.clim][1]}) = ${z.n}</div>
       <div class="sum">Seats are an assumption until you have the drawings. Coverage converted from Bromic US product data; AU 230 V coverage to confirm. Installed by a licensed electrician to AS/NZS 3000.</div></div></section>
     <section><h3>Live pipeline <span class="l">${a.pipe.length} found</span></h3>${a.pipe.length ? table(['Project', 'Stage', 'Opens', 'Outdoor'], a.pipe.map((q) => `<tr><td><b>${esc(q.n)}</b><div class="t">${q.loc ? esc(q.loc) + ' · ' : ''}${lnk(q.src)}</div></td><td>${esc(q.stage)}</td><td>${esc(q.open || '—')}</td><td>${esc(q.outdoor || '')}</td></tr>`)) : '<p class="sub">No public pipeline found. Ask in the first call what is on the boards with outdoor seating.</p>'}
      <h3 style="margin-top:22px">Past projects <span class="l">with outdoor space</span></h3>${pastT(a)}</section>
    </div>
    <div class="g2">
     <section><h3>Outreach plan <span class="l">4 touches, 5 weeks</span></h3><div class="steps">
      <div class="step"><div class="w">Week 1<span>Email</span></div><div>To the ${esc(a.roles[1] || 'project lead')} about ${esc(tgt ? tgt.n : 'their next outdoor room')}, with the first layout attached.</div></div>
      <div class="step"><div class="w">Week 2<span>LinkedIn</span></div><div>Connect with the ${esc(a.roles[0] || 'principal')}; share the layout and what it could do for a ${a.clim === 'mild' ? 'cool' : 'cold'} night.</div></div>
      <div class="step"><div class="w">Week 3<span>Invite</span></div><div>Lunch & learn for the studio: designing heat into outdoor rooms, from pre-wire to controls.</div></div>
      <div class="step"><div class="w">Week 5<span>Call</span></div><div>Walk the CAD, spec section and controls schedule with the ${esc(a.roles[2] || 'specifier')}; offer a sample for the materials library.</div></div></div></section>
     <section><h3>First email <span class="l">draft</span></h3><pre class="dmail">${esc(mail)}</pre></section>
    </div>
    <details class="srcd" style="margin-top:26px"><summary>Sources (${a.sources.length})</summary><div class="src">${a.sources.map((u) => `<div>${lnk(u, u.replace(/^https?:\/\/(www\.)?/, '').slice(0, 90))}</div>`).join('')}</div></details>
    ${foot(a)}`;
  }

  function deep(a) {
    const pp = a.pipe[0], old = a.past[0], tgt = pp || old, z = sizeOf(a);
    const people = [...a.roles.map((r, i) => ({ n: r, role: 'Name from the team page or LinkedIn', inf: ['Decides', 'Specifies', 'Writes the spec'][i], care: ['How the outdoor room looks and trades after dark', 'Clean integration: mounting, clearances, power on the drawings', 'Complete product data, controls schedule, warranty'][i], give: [tgt ? 'The concept of ' + tgt.n : 'A concept of their next terrace', 'CAD blocks, mounting details, the sized layout', 'Spec section, cut sheets, Affinity controls schedule'][i] })),
      { n: 'Electrical / services engineer', role: 'Services engineer of record (name to find)', inf: 'Influences', care: 'Load, circuits, where the controls go', give: 'Electrical data per heater and zone; the controls wiring guide' },
      { n: "Client's project manager", role: 'Owner side' + (tgt ? ', ' + tgt.n : '') + ' (name to find)', inf: 'Approves budget', care: 'Trading nights gained against cost', give: 'A seat-night payback from the ROI tool' }];
    const track = (q) => { const i = STG.indexOf(q.stage); return `<div class="dtrack">${STG.map((t, k) => `<span class="${k === i ? 'now' : k < 3 ? 'win' : ''}">${esc(t)}</span>`).join('')}</div>`; };
    return `${head(a, 'Account deep dive')}
    <p class="why"><b>The account:</b> ${esc(a.focus || '')} ${esc(a.why)}</p><p class="sub">Fit ${a.fit} / 100 · ${a.size ? esc(a.size) + (a.type === 'Developer' ? '' : ' people') : 'size not published'}</p>
    <div class="g2">
     <section><h3>Where to enter <span class="l">Bromic window: concept to approval</span></h3>${a.pipe.length ? a.pipe.map((q) => `<div class="dent"><b>${esc(q.n)}</b> <span class="t">· ${q.open ? 'opens ' + esc(q.open) + ' · ' : ''}${lnk(q.src)}</span>${track(q)}<div>${STG.indexOf(q.stage) < 3 ? 'Inside the window: get the layout and the power on the drawings now.' : 'Past the window: offer a sized alternate through the builder or the fit-out contractor.'}</div></div>`).join('') : '<p class="sub">No public pipeline found. Open on their past work and ask what is on the boards.</p>'}</section>
     <section><h3>Heater schedule <span class="l">first pass</span></h3><p style="margin:0 0 8px">${seatCtl(a)}</p>${table(['Project', 'Heaters', 'Controls', 'Sizing'], (a.pipe.length ? a.pipe : a.past.slice(0, 1)).map((q) => `<tr><td><b>${esc(q.n)}</b><div class="t">${z.seats} seats (assumed), partly covered</div></td><td>${z.n} × Tungsten Smart-Heat Electric 4000W</td><td>Affinity Smart-Heat Dimmer, ${z.zones} zones, Bromic Smart-Heat app</td><td>${z.m2} m² ÷ (${z.covm2} × 1.0 × ${CLIM[a.clim][1]})</td></tr>`))}
      <p class="sub sm">Circuits and controls locations to confirm with the services engineer, to AS/NZS 3000, installed by a licensed electrician. Wi-Fi and app features need compatible Affinity controls, sold separately. AU 230 V coverage to confirm.</p></section>
    </div>
    <section style="margin-top:26px"><h3>Decision map <span class="l">${people.length} roles</span></h3>${table(['Role', 'In the decision', 'Cares about', 'Bring them'], people.map((p) => `<tr><td><b>${esc(p.n)}</b><div class="t">${esc(p.role)}</div></td><td>${esc(p.inf)}</td><td>${esc(p.care)}</td><td>${esc(p.give)}</td></tr>`))}</section>
    <div class="g2">
     <section><h3>Meeting prep</h3><b>Ask</b><ol class="dol"><li>${pp ? `Is heat in the ${esc(pp.n)} electrical drawings yet, and who owns that sheet?` : 'What is on the boards with outdoor seating, and at what stage?'}</li><li>How many months a year should the outdoor area trade after sunset?</li><li>Pergola, solid roof or open: what's fixed and what can still change?</li><li>${old ? `Who chose the heating on ${esc(old.n)}, and what would you change?` : 'Who usually chooses the outdoor heating, you or the fit-out contractor?'}</li><li>Do your clients ask for app or building-system control?</li></ol>
      <b style="display:block;margin-top:12px">Likely objections</b><div class="dqa"><div><b>"Heaters clutter the ceiling."</b> Tungsten is slim, comes in black, white and graphite with a choice of fascia, and can recess with the low-clearance kit.</div><div><b>"We'll add heat later."</b> Later means surface conduit and controls fitted wherever they'll go. On the drawings now it's a planned circuit and an Affinity controller in the right place.</div><div><b>"The client watches cost."</b> Size to the seats, not the slab; show trading nights gained with the ROI tool.</div></div></section>
     <section><h3>Lunch & learn <span class="l">45 min, tailored</span></h3><ol class="dol"><li>Heat in outdoor rooms: radiant vs convective, and why seats set the count (10 min)</li><li>Mounting under pergolas, beams and ceilings, with recess and clearances (10 min)</li><li>Controls: zones, dimming, scheduling and the app (10 min)</li><li>Workshop: we size ${esc(tgt ? tgt.n : 'one of your projects')} together, live (10 min)</li><li>Questions, samples and the spec kit (5 min)</li></ol>
      <p class="sub sm">Bring: a Tungsten sample, the Affinity controller, a printed first layout.</p>
      <h3 style="margin-top:22px">Past projects <span class="l">retrofit openings</span></h3>${pastT(a)}</section>
    </div>
    <details class="srcd" style="margin-top:26px"><summary>Sources (${a.sources.length})</summary><div class="src">${a.sources.map((u) => `<div>${lnk(u, u.replace(/^https?:\/\/(www\.)?/, '').slice(0, 90))}</div>`).join('')}</div></details>
    ${foot(a)}`;
  }

  const body = (key) => { const m = /^(acc|deep)-(\d+)$/.exec(key || ''), a = m && byId(m[2]); if (!a) return '<p class="empty">No such account. <a href="#/desk">All researched accounts →</a></p>'; return m[1] === 'deep' ? deep(a) : onePager(a); };
  function page(key) {
    // The firm links need Australia's pipeline: load it if this browser is set to another market, then draw the links.
    if (window.BDLOAD) window.BDLOAD('au').then((n) => { const d = document.getElementById('dskb'); if (n && d && d.dataset.k === key) d.innerHTML = body(key); });
    return `<div id="dskb" data-k="${esc(key)}">${body(key)}</div>`;
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('#dskb [data-dseat]'); if (!b) return; const d = b.closest('#dskb'), m = /-(\d+)$/.exec(d.dataset.k), a = m && byId(m[1]); if (!a) return;
    SEATS[a.id] = Math.max(10, Math.min(600, (SEATS[a.id] || 60) + +b.dataset.dseat)); const y = scrollY; d.innerHTML = body(d.dataset.k); scrollTo(0, y);
    const nb = d.querySelector(`[data-dseat="${b.dataset.dseat}"]`); if (nb) nb.focus();
  });
  window.DESKV = { page, ACC, firmOf, cityOf };
})();
