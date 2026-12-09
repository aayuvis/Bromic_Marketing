// BD Hub · Market overview (owner, 9 Dec 2026): market size, where the opportunity is, trends (building, outdoor spaces,
// other), and a network of the key players at country, region and city level: who works with whom, and how often.
// Words and figures come from window.OV (overviews.js, researched, every line sourced). The network and the pipeline
// numbers are computed here from window.PIPE, so they are always current with the research.
(function () {
  const P = window.PIPE, SH = window.SH, ALLP = () => (window.PV && window.PV.ALL) || P.projects;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return 'source'; } };
  const CAT = { H: 'Hospitality', R: 'Restaurants', M: 'Multifamily', S: 'Senior living', W: 'Workplace', C: 'Clubs', V: 'Venues & food halls', P: 'Mixed-use', L: 'Luxury homes' };
  // Roles, in the order a spec is won: who designs it, who builds it, who owns and runs it.
  const ROLES = [
    ['arch', 'Architects & designers', '#EF4123'], ['land', 'Landscape', '#5E8C61'], ['int', 'Interiors', '#B07AA1'],
    ['gc', 'Builders', '#2F6690'], ['dev', 'Developers & owners', '#4A4546'], ['op', 'Operators', '#D99A2B'], ['oth', 'Certifiers & consultants', '#9AA0A6'],
  ];
  const RC = Object.fromEntries(ROLES.map((r) => [r[0], r[2]])), RN = Object.fromEntries(ROLES.map((r) => [r[0], r[1]]));
  const role = (kinds) => {
    const k = (kinds || []).join(' ').toLowerCase();
    if (/interior/.test(k)) return 'int';
    if (/landscape|garden/.test(k)) return 'land';
    if (/archit|design|urban/.test(k)) return 'arch';
    if (/contract|builder|\bgc\b|construction|homebuilder/.test(k)) return 'gc';
    if (/operator|hotel group|restaurant|hospitality|venue|f&b|brewery|winery|lift operator/.test(k)) return 'op';
    if (/develop|owner|investor|landlord|reit|btr|landowner|hotel owner|hotel property/.test(k)) return 'dev';
    return 'oth';
  };
  const JUNK = /named in|register|to confirm|unknown|not (yet )?named|\btbc\b|\btba\b|not stated|confidential|undisclosed|private (owner|applicant)|^n\/?a$/i;

  // ---- scope ----
  const parse = (s) => {
    if (SH.markets.some((m) => m.id === s)) return { lvl: 'country', m: s };
    const [m, t] = s.split('--'); if (t && SH.markets.some((x) => x.id === m)) return { lvl: 'region', m, t };
    const c = SH.cities.find((x) => x.id === s); if (c) return { lvl: 'city', m: c.m, t: c.t, c };
    return null;
  };
  const inScope = (sc) => (p) => sc.lvl === 'city' ? p.city === sc.c.id : sc.lvl === 'region' ? p.m === sc.m && p.t === sc.t : p.m === sc.m;
  const scopeName = (sc) => { const mk = SH.markets.find((m) => m.id === sc.m); return sc.lvl === 'city' ? sc.c.city : sc.lvl === 'region' ? mk.terr.find((x) => x[0] === sc.t)[1] : mk.n; };

  // ---- the network: firms that appear together on a project ----
  // Read from each project's team, so a firm's role is the role it played there. Joint entries ("Dexus with Atlassian",
  // "Cox Architecture; Fender Katsalidis") are split into their firms.
  const FROLE = { arch: 'arch', local: 'arch', interiors: 'int', landscape: 'land', gc: 'gc', developer: 'dev', operator: 'op', other: 'oth' };
  let BYNAME; const byName = () => BYNAME || (BYNAME = new Map(P.firms.filter((f) => f.n).map((f) => [norm(f.n), f.k])));
  function norm(s) { return s.toLowerCase().replace(/\b(pty|ltd|limited|inc|llc|plc|gmbh)\b\.?/g, '').replace(/[^a-z0-9&+ ]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function split0(v) {
    return String(v).replace(/\([^)]*\)/g, ' ').split(/\s+with\s+|;\s*|\s+\/\s+|,\s+(?=[A-Z0-9])|\s+\+\s+(?=[A-Z])/)
      .map((x) => x.replace(/^[A-Za-z ]{2,20}:\s*/, '').replace(/^(?:[a-z][a-z-]*\s+)+(?=[A-Z0-9])/, '').replace(/\s+(?:JV|joint venture|reported|in-house design)$/i, '').replace(/,?\s+(?:Pty\.?\s+)?(?:Ltd|Limited)\.?$/i, '').trim())
      .filter((x) => x.length > 1 && x.length < 60 && /[A-Z0-9]/.test(x[0]) && !JUNK.test(x) && !/\b(chef|partner|publican|owner-occupier|homeowner)\b/i.test(x));
  }
  let KNOWN;
  const known = () => { if (KNOWN) return KNOWN; KNOWN = new Set(); for (const p of ALLP()) for (const [f, v] of Object.entries(p.team || {})) if (v && FROLE[f]) for (const n of split0(v)) if (!/ and /.test(n)) KNOWN.add(norm(n)); return KNOWN; };
  function split(v) { const K = known(); return split0(v).flatMap((n) => { const ps = n.split(/\s+and\s+/); return ps.length > 1 && ps.every((x) => K.has(norm(x))) ? ps : [n]; }); }
  function network(projs, cap) {
    const nodes = new Map(), edges = new Map(), BN = byName();
    for (const p of projs) {
      const here = new Map();
      for (const [f, v] of Object.entries(p.team || {})) { if (!v || !FROLE[f]) continue; for (const n of split(v)) { const k = norm(n); if (k && !here.has(k)) here.set(k, { n, r: FROLE[f] }); } }
      const ks = [...here.keys()];
      for (const k of ks) { const x = here.get(k); let n = nodes.get(k); if (!n) nodes.set(k, n = { k, n: x.n, fk: BN.get(k), rs: {}, p: 0, cities: new Set(), cats: {}, deg: 0, w: 0 }); n.rs[x.r] = (n.rs[x.r] || 0) + 1; n.p++; n.cities.add(p.city); n.cats[p.c] = (n.cats[p.c] || 0) + 1; }
      for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) {
        const [a, b] = [ks[i], ks[j]].sort(), key = a + '|' + b; let e = edges.get(key);
        if (!e) edges.set(key, e = { a, b, w: 0, ps: [] }); e.w++; if (e.ps.length < 6) e.ps.push(p.id);
      }
    }
    for (const n of nodes.values()) n.r = Object.entries(n.rs).sort((a, b) => b[1] - a[1])[0][0];
    for (const e of edges.values()) { const A = nodes.get(e.a), B = nodes.get(e.b); A.deg++; B.deg++; A.w += e.w; B.w += e.w; }
    // Keep the players that matter: repeat work first, then projects, then reach.
    const score = (n) => n.w + n.p * 1.5 + (n.cities.size - 1) * 2;
    const ranked = [...nodes.values()].filter((n) => n.deg > 0).sort((x, y) => score(y) - score(x) || y.deg - x.deg);
    const keep = new Set(ranked.slice(0, cap).map((n) => n.k));
    const E = [...edges.values()].filter((e) => keep.has(e.a) && keep.has(e.b));
    const used = new Set(E.flatMap((e) => [e.a, e.b]));
    return { N: ranked.filter((n) => used.has(n.k)), E, all: nodes, allE: [...edges.values()] };
  }
  // Force layout (Fruchterman–Reingold), seeded so the same data draws the same picture.
  // Each connected group of firms is laid out on its own (Fruchterman–Reingold, seeded so the same data draws the same
  // picture), then the groups are packed in rows, biggest first, and the whole is fitted to the frame.
  function fr(N, E, seed) {
    let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const ix = new Map(N.map((n, i) => [n.k, i])), RO = ROLES.map((r) => r[0]), k = 34;
    const R = Math.sqrt(N.length) * k * 0.8;
    N.forEach((n) => { const a = (RO.indexOf(n.r) / RO.length) * 2 * Math.PI + rnd() * 0.9; const rr = (0.3 + rnd() * 0.7) * R; n.x = Math.cos(a) * rr; n.y = Math.sin(a) * rr; });
    if (N.length === 1) { N[0].x = 0; N[0].y = 0; return; }
    for (let it = 0; it < 400; it++) {
      const t = (1 - it / 400) * k * 1.5 + 0.3;
      for (const n of N) { n.dx = 0; n.dy = 0; }
      for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) {
        const a = N[i], b = N[j]; let dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy) || 0.01;
        const f = (k * k * 1.2) / d; dx /= d; dy /= d; a.dx += dx * f; a.dy += dy * f; b.dx -= dx * f; b.dy -= dy * f;
      }
      for (const e of E) {
        const a = N[ix.get(e.a)], b = N[ix.get(e.b)]; let dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy) || 0.01;
        const f = ((d * d) / k) * (0.8 + Math.min(e.w, 5) * 0.25); dx /= d; dy /= d; a.dx -= dx * f; a.dy -= dy * f; b.dx += dx * f; b.dy += dy * f;
      }
      for (const n of N) { n.dx -= n.x * 0.04; n.dy -= n.y * 0.04; const d = Math.hypot(n.dx, n.dy) || 1; n.x += (n.dx / d) * Math.min(d, t); n.y += (n.dy / d) * Math.min(d, t); }
    }
  }
  function layout(N, E, W, H) {
    const adj = new Map(N.map((n) => [n.k, []])); E.forEach((e) => { adj.get(e.a).push(e.b); adj.get(e.b).push(e.a); });
    const seen = new Set(), comps = [];
    for (const n of N) { if (seen.has(n.k)) continue; const c = [], st = [n.k]; seen.add(n.k); while (st.length) { const k = st.pop(); c.push(k); for (const o of adj.get(k)) if (!seen.has(o)) { seen.add(o); st.push(o); } } comps.push(c); }
    const byK = new Map(N.map((n) => [n.k, n])); comps.sort((a, b) => b.length - a.length);
    const boxes = comps.map((c, i) => { const ns = c.map((k) => byK.get(k)), es = E.filter((e) => c.includes(e.a)); fr(ns, es, 7 + i);
      const xs = ns.map((n) => n.x), ys = ns.map((n) => n.y), x0 = Math.min(...xs), y0 = Math.min(...ys);
      ns.forEach((n) => { n.x -= x0; n.y -= y0; }); return { ns, w: Math.max(...xs) - x0 + 70, h: Math.max(...ys) - y0 + 56 }; });
    // Shelf-pack to a target width that keeps the frame's shape.
    const area = boxes.reduce((s, b) => s + b.w * b.h, 0), TW = Math.max(boxes[0].w, Math.sqrt(area * (W / H)) * 1.08);
    let x = 0, y = 0, rowH = 0; const rows = [[]];
    for (const b of boxes) { if (x + b.w > TW && x > 0) { y += rowH; x = 0; rowH = 0; rows.push([]); } b.x = x; b.y = y; x += b.w; rowH = Math.max(rowH, b.h); rows[rows.length - 1].push(b); }
    for (const r of rows) { const rw = r.reduce((s, b) => s + b.w, 0), off = (TW - rw) / 2; r.forEach((b) => { b.x += off; }); }
    for (const b of boxes) b.ns.forEach((n) => { n.x += b.x + 35; n.y += b.y + 28; });
    const m = 30, xs = N.map((n) => n.x), ys = N.map((n) => n.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const sc = Math.min((W - 2 * m) / Math.max(x1 - x0, 1), (H - 2 * m) / Math.max(y1 - y0, 1), 2.2);
    const ox = (W - (x1 - x0) * sc) / 2, oy = (H - (y1 - y0) * sc) / 2;
    for (const n of N) { n.x = ox + (n.x - x0) * sc; n.y = oy + (n.y - y0) * sc; }
  }
  const strength = (w) => w >= 3 ? ['Strong', 'Worked together on 3 or more projects'] : w === 2 ? ['Repeat', 'Worked together twice'] : ['Single', 'Worked together once'];
  const rad = (n) => 4 + Math.sqrt(n.p) * 3.1;

  function netSvg(net, W, H, id) {
    const { N, E } = net; layout(N, E, W, H);
    const ix = new Map(N.map((n) => [n.k, n]));
    const short = (s) => s.length > 24 ? s.slice(0, 22) + '…' : s;
    // Label the most important firms first; skip a label that would sit on one already placed.
    const lab = new Set(), boxes = [];
    for (const n of [...N].sort((a, b) => b.w + b.p * 2 - (a.w + a.p * 2))) {
      if (lab.size >= 34) break; const tw = short(n.n).length * 6.1 + 6, ty = n.y - rad(n) - 5, bx = [n.x - tw / 2, ty - 11, n.x + tw / 2, ty + 2];
      if (boxes.some((b) => !(bx[2] < b[0] || bx[0] > b[2] || bx[3] < b[1] || bx[1] > b[3]))) continue;
      if (N.some((o) => o !== n && o.x > bx[0] - 3 && o.x < bx[2] + 3 && o.y > bx[1] - 3 && o.y < bx[3] + 3)) continue;
      boxes.push(bx); lab.add(n.k);
    }
    return `<svg class="net" id="${id}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Network of firms that work together">
      <g class="es">${E.sort((a, b) => a.w - b.w).map((e) => { const a = ix.get(e.a), b = ix.get(e.b); return `<line data-a="${esc(e.a)}" data-b="${esc(e.b)}" class="w${Math.min(e.w, 3)}" x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke-width="${(0.8 + Math.min(e.w, 6) * 1.1).toFixed(1)}"><title>${esc(a.n)} + ${esc(b.n)}: ${strength(e.w)[1].toLowerCase()}</title></line>`; }).join('')}</g>
      <g class="ns">${N.map((n) => `<g class="nd" tabindex="0" role="button" data-k="${esc(n.k)}" aria-label="${esc(n.n)}, ${RN[n.r]}, ${n.p} projects, ${n.deg} partners" transform="translate(${n.x.toFixed(1)},${n.y.toFixed(1)})"><circle r="${rad(n).toFixed(1)}" fill="${RC[n.r]}"/>${lab.has(n.k) ? `<text y="${(-rad(n) - 5).toFixed(1)}">${esc(short(n.n))}</text>` : ''}</g>`).join('')}</g></svg>`;
  }

  // ---- page ----
  const src = (u) => u ? ` <a class="ovs" href="${esc(u)}" target="_blank" rel="noopener" title="${esc(u)}">${esc(host(u))}</a>` : '';
  const verify = (v) => /\[\[VERIFY/.test(v) ? `<span class="ovv">To confirm</span>` : esc(v);
  function tabs(sc, cur) {
    const base = sc.lvl === 'city' ? `#/c/${sc.c.id}` : `#/m/${sc.m}`;
    const segs = sc.lvl === 'region' ? `#/m/${sc.m}/commercial/${sc.t}` : base + '/commercial';
    const ski = sc.lvl === 'city' && sc.c.ski;
    return `<nav class="ovtabs" aria-label="Views"><a href="#/o/${sc.lvl === 'region' ? sc.m + '--' + sc.t : sc.lvl === 'city' ? sc.c.id : sc.m}" ${cur === 'o' ? 'aria-current="page"' : ''}>Market overview</a><a href="${ski ? base + '/ski' : segs}" ${cur === 'com' ? 'aria-current="page"' : ''}>${ski ? 'Ski resort' : 'Commercial'}</a>${ski ? '' : `<a href="${sc.lvl === 'region' ? `#/m/${sc.m}/residential/${sc.t}` : base + '/residential'}" ${cur === 'res' ? 'aria-current="page"' : ''}>Residential</a>`}<a href="#/pipe/${sc.lvl === 'city' ? sc.c.id : sc.lvl === 'region' ? sc.m + ':' + sc.t : sc.m}/projects">Pipeline</a></nav>`;
  }
  function bars(rows, tot) {
    return `<div class="ovbars">${rows.map(([k, v, c]) => `<div class="ovb"><span class="k">${esc(k)}</span><span class="bar"><i style="width:${Math.max(2, Math.round((v / tot) * 100))}%;${c ? 'background:' + c : ''}"></i></span><span class="v">${v.toLocaleString()}</span></div>`).join('')}</div>`;
  }
  function page(scopeId, ns) {
    ns = ns === 'com' || ns === 'res' ? ns : 'all';
    const sc = parse(scopeId); if (!sc) return '<p class="empty">No such market.</p>';
    const mk = SH.markets.find((m) => m.id === sc.m), name = scopeName(sc), O = (window.OV || {})[scopeId];
    const projs = ALLP().filter(inScope(sc));
    const nprojs = ns === 'all' ? projs : projs.filter((p) => (p.c === 'L') === (ns === 'res'));
    const net = network(nprojs, sc.lvl === 'city' ? 60 : sc.lvl === 'region' ? 75 : 90);
    const lux = projs.filter((p) => p.c === 'L').length, hot = projs.filter((p) => p.s === 'A').length, hf8 = projs.filter((p) => (p.hf || 0) >= 8).length;
    const firmsN = net.all.size, strongE = net.allE.filter((e) => e.w >= 2).length;
    const cats = Object.entries(projs.reduce((o, p) => (o[p.c] = (o[p.c] || 0) + 1, o), {})).sort((a, b) => b[1] - a[1]).map(([k, v]) => [CAT[k] || k, v]);
    // Children: regions of a country, cities of a region or a one-territory country.
    const kids = sc.lvl === 'country' && mk.terr.length > 1 ? mk.terr.map(([t, n]) => ({ id: sc.m + '--' + t, n, ps: ALLP().filter((p) => p.m === sc.m && p.t === t).length, r: 1 }))
      : sc.lvl !== 'city' ? SH.cities.filter((c) => c.m === sc.m && (sc.lvl === 'country' || c.t === sc.t)).map((c) => ({ id: c.id, n: c.city, ps: ALLP().filter((p) => p.city === c.id).length, ski: c.ski })) : [];
    const up = sc.lvl === 'city' ? (mk.terr.length > 1 ? [`#/o/${sc.m}--${sc.t}`, mk.terr.find((x) => x[0] === sc.t)[1]] : [`#/o/${sc.m}`, mk.n]) : sc.lvl === 'region' ? [`#/o/${sc.m}`, mk.n] : null;
    const pairs = net.allE.filter((e) => e.w >= 1).sort((a, b) => b.w - a.w).slice(0, 12);
    const hubs = [...net.all.values()].filter((n) => n.deg > 0).sort((a, b) => b.deg - a.deg || b.p - a.p).slice(0, 10);
    const maxW = Math.max(1, ...pairs.map((e) => e.w)), maxD = Math.max(1, ...hubs.map((n) => n.deg));
    const roleCount = ROLES.map(([r, n, c]) => [n, net.N.filter((x) => x.r === r).length, c]).filter((x) => x[1]);
    const sz = O && O.size || [];
    return `<div class="crumbs"><a class="btn" href="#/">Back home</a>${up ? `<a class="btn" href="${up[0]}">← ${esc(up[1])} overview</a>` : ''}</div>
    <div class="head"><div><div class="lbl">${esc(mk.n)}${sc.lvl !== 'country' ? ' · ' + esc(sc.lvl === 'city' ? (mk.terr.length > 1 ? mk.terr.find((x) => x[0] === sc.t)[1] : 'City') : 'Region') : ''} · Market overview</div><h1 style="font-size:clamp(34px,4.4vw,52px)">${esc(name)}</h1>${O && O.headline ? `<div class="sub ovh">${esc(O.headline)}</div>` : ''}</div></div>
    ${tabs(sc, 'o')}
    <section class="ovsec"><h3>Market size <span class="l">${sz.length ? 'researched · sourced' : 'from our pipeline'}</span></h3>
     ${sz.length ? `<div class="ovsize">${sz.map((x) => `<div><div class="k">${esc(x.k)}</div><div class="v">${verify(x.v)}</div><div class="s">${src(x.src)}</div></div>`).join('')}</div>` : `<p class="sub">Researched market figures are on their way for ${esc(name)}. Below: what our own pipeline shows today.</p>`}
     <div class="ovnums"><div><b>${projs.length.toLocaleString()}</b><span>projects tracked</span></div><div><b>${hot.toLocaleString()}</b><span>priority A</span></div><div><b>${hf8.toLocaleString()}</b><span>heat fit 8+</span></div><div><b>${lux.toLocaleString()}</b><span>luxury homes</span></div><div><b>${firmsN.toLocaleString()}</b><span>firms named</span></div><div><b>${strongE.toLocaleString()}</b><span>repeat partnerships</span></div></div>
     ${cats.length ? `<div class="ovcols"><div><div class="lbl" style="color:var(--steel);margin:6px 0 8px">Pipeline by segment</div>${bars(cats, Math.max(...cats.map((c) => c[1])))}</div>${kids.length ? `<div><div class="lbl" style="color:var(--steel);margin:6px 0 8px">${kids[0].r ? 'Regions' : 'Cities'} · projects</div><div class="ovbars">${kids.sort((a, b) => b.ps - a.ps).map((k) => `<a class="ovb" href="#/o/${k.id}"><span class="k">${esc(k.n)}${k.ski ? ' <small>ski</small>' : ''}</span><span class="bar"><i style="width:${Math.max(2, Math.round((k.ps / Math.max(1, ...kids.map((x) => x.ps))) * 100))}%"></i></span><span class="v">${k.ps.toLocaleString()}</span></a>`).join('')}</div></div>` : ''}</div>` : ''}
    </section>
    ${O && O.where && O.where.length ? `<section class="ovsec"><h3>Where the opportunity is <span class="l">by place and segment</span></h3><div class="ovwhere">${O.where.map((w, i) => `<div><div class="n">${String(i + 1).padStart(2, '0')}</div><div><b>${esc(w.area)}</b>${w.seg ? `<span class="ovseg ${esc(w.seg)}">${w.seg === 'res' ? 'Residential' : w.seg === 'com' ? 'Commercial' : 'Both'}</span>` : ''}<p>${esc(w.why)}${src(w.src)}</p></div></div>`).join('')}</div></section>` : ''}
    ${O && O.trends ? `<section class="ovsec"><h3>Trends <span class="l">building · outdoor spaces · other</span></h3><div class="ovtr">${[['building', 'Building'], ['outdoor', 'Outdoor spaces'], ['other', 'Regulation, tourism and money']].map(([k, n]) => (O.trends[k] || []).length ? `<div><div class="lbl">${n}</div>${O.trends[k].map((x) => `<div class="ovt"><b>${esc(x.h)}</b><p>${esc(x.t)}${src(x.src)}</p></div>`).join('')}</div>` : '').join('')}</div>
     ${O.season ? `<p class="ovseason"><b>When heat sells:</b> ${esc(O.season)}</p>` : ''}</section>` : ''}
    <section class="ovsec"><h3>Who works with whom <span class="l">the network · ${net.N.length} key firms</span></h3>
     <nav class="ovns" aria-label="Network segment">${[['all', 'All work'], ['com', 'Commercial'], ['res', 'Luxury homes']].map(([k, n]) => `<a href="#/o/${scopeId}${k === 'all' ? '' : '/' + k}" ${k === ns ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav><p class="sub" style="margin:0 0 10px">Each dot is a firm on our ${esc(name)} projects, sized by how many projects it is on and coloured by role. A line joins two firms that are on the same project; the thicker and darker the line, the more often they work together. Tap a firm to see its partners.</p>
     ${net.N.length < 2 ? `<p class="empty">Not enough named firms on ${esc(name)} projects yet to draw a network.</p>` : `<div class="ovnet"><div class="ovnetc">${netSvg(net, 980, sc.lvl === 'city' ? 560 : 640, 'ovn')}<div class="ovleg">${roleCount.map(([n, v, c]) => `<span><i style="background:${c}"></i>${esc(n)} ${v}</span>`).join('')}<span class="ovlw"><i class="w1"></i>Once</span><span class="ovlw"><i class="w2"></i>Twice</span><span class="ovlw"><i class="w3"></i>3+ times</span></div></div><aside class="ovside" id="ovside"><div class="lbl" style="color:var(--steel)">Most connected</div>${hubs.map((n) => `<button class="ovhub" data-k="${esc(n.k)}"><i style="background:${RC[n.r]}"></i><span><b>${esc(n.n)}</b><small>${RN[n.r]} · ${n.p} projects${n.cities.size > 1 ? ' · ' + n.cities.size + ' cities' : ''}</small></span><span class="bar"><i style="width:${Math.round((n.deg / maxD) * 100)}%"></i></span><em>${n.deg}</em></button>`).join('')}</aside></div>`}
     ${pairs.length ? `<div class="lbl" style="color:var(--steel);margin:22px 0 8px">Strongest working relationships</div><div class="ovpairs">${pairs.map((e) => { const a = net.all.get(e.a), b = net.all.get(e.b), [s] = strength(e.w); return `<div class="ovpair"><a ${a.fk ? `href="#/f/${encodeURIComponent(a.fk)}"` : ''}><i style="background:${RC[a.r]}"></i>${esc(a.n)}</a><span class="link s${Math.min(e.w, 3)}"><span class="bar"><i style="width:${Math.round((e.w / maxW) * 100)}%"></i></span><small>${s} · ${e.w} project${e.w > 1 ? 's' : ''}</small></span><a ${b.fk ? `href="#/f/${encodeURIComponent(b.fk)}"` : ''}><i style="background:${RC[b.r]}"></i>${esc(b.n)}</a></div>`; }).join('')}</div>` : ''}
    </section>
    ${O && O.risks && O.risks.length ? `<section class="ovsec"><h3>Watch <span class="l">risks</span></h3><div class="ovtr one">${O.risks.map((x) => `<div class="ovt"><b>${esc(x.h)}</b><p>${esc(x.t)}${src(x.src)}</p></div>`).join('')}</div></section>` : ''}
    <p class="sub ovfoot">${O ? `Researched ${esc(O.asof || '')} from public sources; every figure links to where it was read. AI-assisted research, not yet reviewed.` : 'Market research for this place is in progress.'} The network is drawn from the firms named on our tracked projects, so it shows who works together on the work we can see, not every relationship in the market.</p>`;
  }
  function bind(root) {
    root = root.querySelector('.ovnet'); if (!root) return; const svg = root.querySelector('#ovn');
    const edges = [...svg.querySelectorAll('line')], nodes = [...svg.querySelectorAll('.nd')], side = root.querySelector('#ovside'), sideHTML = side.innerHTML;
    const hp = location.hash.split('/'), sc = parse(hp[2] || ''), ns = hp[3], net = network(ALLP().filter(inScope(sc)).filter((p) => ns === 'res' ? p.c === 'L' : ns === 'com' ? p.c !== 'L' : true), 1e9);
    const show = (k) => {
      svg.classList.toggle('foc', !!k);
      const nb = new Set([k]); edges.forEach((l) => { const on = l.dataset.a === k || l.dataset.b === k; l.classList.toggle('on', on); if (on) { nb.add(l.dataset.a); nb.add(l.dataset.b); } });
      nodes.forEach((n) => { n.classList.toggle('on', nb.has(n.dataset.k)); n.classList.toggle('me', n.dataset.k === k); });
      if (!k) { side.innerHTML = sideHTML; return; }
      const f = net.all.get(k); if (!f) return;
      const ps = net.allE.filter((e) => e.a === k || e.b === k).map((e) => ({ o: net.all.get(e.a === k ? e.b : e.a), w: e.w, ps: e.ps })).sort((a, b) => b.w - a.w);
      const cats = Object.entries(f.cats).sort((a, b) => b[1] - a[1]).map(([c, v]) => `${CAT[c] || c} ${v}`).join(' · ');
      side.innerHTML = `<button class="btn ovback" type="button">← Most connected</button><div class="lbl" style="color:${RC[f.r]};margin-top:12px">${RN[f.r]}</div><h4>${esc(f.n)}</h4><p class="sub" style="margin:4px 0 10px">${f.p} projects · ${ps.length} partners${f.cities.size > 1 ? ' · ' + f.cities.size + ' cities' : ''}<br>${esc(cats)}</p>${f.fk ? `<a class="btn" href="#/f/${encodeURIComponent(f.fk)}">Open firm page →</a>` : ''}<div class="lbl" style="color:var(--steel);margin:16px 0 6px">Works with</div>${ps.slice(0, 14).map((x) => `<button class="ovhub p" data-k="${esc(x.o.k)}"><i style="background:${RC[x.o.r]}"></i><span><b>${esc(x.o.n)}</b><small>${RN[x.o.r]} · ${strength(x.w)[1].toLowerCase()}</small></span><em>${x.w}</em></button>`).join('')}`;
    };
    root.addEventListener('click', (e) => {
      if (e.target.closest('.ovback')) { show(null); return; }
      const n = e.target.closest('.nd, .ovhub'); if (n && root.contains(n)) { e.preventDefault(); show(n.dataset.k); }
    });
    svg.addEventListener('keydown', (e) => { const n = e.target.closest('.nd'); if (n && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); show(n.dataset.k); } if (e.key === 'Escape') show(null); });
    nodes.forEach((n) => { n.addEventListener('mouseenter', () => { if (!svg.classList.contains('pin')) { svg.classList.add('hov'); const k = n.dataset.k; edges.forEach((l) => l.classList.toggle('hl', l.dataset.a === k || l.dataset.b === k)); } }); n.addEventListener('mouseleave', () => { svg.classList.remove('hov'); edges.forEach((l) => l.classList.remove('hl')); }); });
  }
  window.OVV = { page, bind, tabs, parse };
})();
