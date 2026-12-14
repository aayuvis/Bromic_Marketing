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
    ['arch', 'Architects & designers', '#EF4123'], ['land', 'Landscape', '#3E9B5A'], ['int', 'Interiors', '#9A5BB5'],
    ['gc', 'Builders', '#2F7FC1'], ['dev', 'Developers & owners', '#8A7A62'], ['op', 'Operators', '#E09A12'], ['oth', 'Certifiers & consultants', '#6F767D'],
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
    if (s === 'all') return { lvl: 'all' };
    if (SH.markets.some((m) => m.id === s)) return { lvl: 'country', m: s };
    const [m, t] = s.split('--'); if (t && SH.markets.some((x) => x.id === m)) return { lvl: 'region', m, t };
    const c = SH.cities.find((x) => x.id === s); if (c) return { lvl: 'city', m: c.m, t: c.t, c };
    return null;
  };
  const inScope = (sc) => (p) => sc.lvl === 'all' ? true : sc.lvl === 'city' ? p.city === sc.c.id : sc.lvl === 'region' ? p.m === sc.m && p.t === sc.t : p.m === sc.m;
  const scopeName = (sc) => { if (sc.lvl === 'all') return 'All markets'; const mk = SH.markets.find((m) => m.id === sc.m); return sc.lvl === 'city' ? sc.c.city : sc.lvl === 'region' ? mk.terr.find((x) => x[0] === sc.t)[1] : mk.n; };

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
    const ix = new Map(N.map((n, i) => [n.k, i])), RO = ROLES.map((r) => r[0]), k = 46;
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
  const rad = (n) => 7 + Math.sqrt(n.p) * 4.4;
  const curve = (a, b) => { const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, o = 0.14; return `M${a.x.toFixed(1)},${a.y.toFixed(1)} Q${(mx - dy * o).toFixed(1)},${(my + dx * o).toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)}`; };
  // Push apart circles that overlap after the layout, so every firm can be seen and tapped.
  function spread(N, W, H) {
    for (let it = 0; it < 80; it++) for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) {
      const a = N[i], b = N[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, need = rad(a) + rad(b) + 6;
      if (d < need) { const p = (need - d) / 2, ux = dx / d, uy = dy / d; a.x -= ux * p; a.y -= uy * p; b.x += ux * p; b.y += uy * p; }
    }
    for (const n of N) { n.x = Math.max(24, Math.min(W - 24, n.x)); n.y = Math.max(24, Math.min(H - 24, n.y)); }
  }
  function netSvg(net, W, H, id) {
    const { N, E } = net; layout(N, E, W, H); spread(N, W, H);
    const ix = new Map(N.map((n) => [n.k, n]));
    const short = (s) => s.length > 24 ? s.slice(0, 22) + '…' : s;
    const lab = new Set(), boxes = [];
    for (const n of [...N].sort((a, b) => b.w + b.p * 2 - (a.w + a.p * 2))) {
      if (lab.size >= 60) break; const tw = short(n.n).length * 7.4 + 10, ty = n.y + rad(n) + 17, bx = [n.x - tw / 2, ty - 13, n.x + tw / 2, ty + 4];
      if (boxes.some((b) => !(bx[2] < b[0] || bx[0] > b[2] || bx[3] < b[1] || bx[1] > b[3]))) continue;
      if (N.some((o) => o !== n && Math.hypot(o.x - n.x, (o.y - ty)) < rad(o) + 6)) continue;
      boxes.push(bx); lab.add(n.k);
    }
    return `<svg class="net" id="${id}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Network of firms that work together">
      <defs><filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter></defs>
      <g class="es">${E.sort((a, b) => a.w - b.w).map((e) => { const a = ix.get(e.a), b = ix.get(e.b), d = curve(a, b), c = RC[(a.p >= b.p ? a : b).r]; return `<g class="ed w${Math.min(e.w, 3)}" data-a="${esc(e.a)}" data-b="${esc(e.b)}" tabindex="0" role="button" aria-label="${esc(a.n)} and ${esc(b.n)}: ${strength(e.w)[1].toLowerCase()}"><path class="hit" d="${d}"/><path class="ln" d="${d}" stroke="${c}" stroke-width="${(1.4 + Math.min(e.w, 6) * 1.7).toFixed(1)}"/></g>`; }).join('')}</g>
      <g class="ns">${N.map((n) => `<g class="nd" tabindex="0" role="button" data-k="${esc(n.k)}" aria-label="${esc(n.n)}, ${RN[n.r]}, ${n.p} projects, ${n.deg} partners" transform="translate(${n.x.toFixed(1)},${n.y.toFixed(1)})"><circle class="halo" r="${(rad(n) + 7).toFixed(1)}" fill="${RC[n.r]}" filter="url(#glow)"/><circle class="dot" r="${rad(n).toFixed(1)}" fill="${RC[n.r]}"/>${n.cities.size > 1 ? `<circle class="ring" r="${(rad(n) + 3.5).toFixed(1)}" stroke="${RC[n.r]}"/>` : ''}${lab.has(n.k) ? `<text y="${(rad(n) + 17).toFixed(1)}">${esc(short(n.n))}</text>` : ''}</g>`).join('')}</g></svg>`;
  }

  // ---- other visuals ----
  // Squarified treemap of the pipeline by segment.
  function treemap(rows, W, H) {
    const tot = rows.reduce((s, r) => s + r[1], 0); if (!tot) return '';
    const items = rows.map(([k, v, h]) => ({ k, v, h, a: (v / tot) * W * H })), out = [];
    let x = 0, y = 0, w = W, h = H, row = [];
    const worst = (r, s) => { const sum = r.reduce((t, i) => t + i.a, 0), mx = Math.max(...r.map((i) => i.a)), mn = Math.min(...r.map((i) => i.a)); return Math.max((s * s * mx) / (sum * sum), (sum * sum) / (s * s * mn)); };
    const lay = (r) => { const sum = r.reduce((t, i) => t + i.a, 0); if (w >= h) { const cw = sum / h; let yy = y; for (const i of r) { const ch = i.a / cw; out.push({ ...i, x, y: yy, w: cw, h: ch }); yy += ch; } x += cw; w -= cw; } else { const rh = sum / w; let xx = x; for (const i of r) { const cw = i.a / rh; out.push({ ...i, x: xx, y, w: cw, h: rh }); xx += cw; } y += rh; h -= rh; } };
    for (const it of items) { const s = Math.min(w, h); if (!row.length || worst([...row, it], s) <= worst(row, s)) row.push(it); else { lay(row); row = [it]; } }
    if (row.length) lay(row);
    const shade = (i) => ['#231F20', '#EF4123', '#4A4546', '#C7321A', '#71777D', '#F4A07E', '#A9AEB3', '#8C2A18', '#C9C9C6'][i % 9];
    return `<svg class="tmap" viewBox="0 0 ${W} ${H}" role="img" aria-label="Pipeline by segment">${out.map((r, i) => { const big = r.w > 90 && r.h > 46; const lc = ['#C9C9C6', '#F4A07E', '#A9AEB3'].includes(shade(i)) ? '#231F20' : '#fff'; return `<g><rect x="${r.x.toFixed(1)}" y="${r.y.toFixed(1)}" width="${Math.max(0, r.w - 2).toFixed(1)}" height="${Math.max(0, r.h - 2).toFixed(1)}" fill="${shade(i)}"><title>${esc(r.k)}: ${r.v.toLocaleString()} projects</title></rect>${big ? `<text x="${(r.x + 10).toFixed(1)}" y="${(r.y + 22).toFixed(1)}" fill="${lc}" class="tk">${esc(r.k)}</text><text x="${(r.x + 10).toFixed(1)}" y="${(r.y + 46).toFixed(1)}" fill="${lc}" class="tv">${r.v.toLocaleString()}</text>` : r.w > 40 && r.h > 22 ? `<text x="${(r.x + 6).toFixed(1)}" y="${(r.y + 16).toFixed(1)}" fill="${lc}" class="tk sm">${r.v}</text>` : ''}</g>`; }).join('')}</svg>`;
  }
  // The market's own map with a bubble per city: size = projects tracked, colour = share with heat fit 8+.
  function oppMap(sc, mk) {
    const mp = SH.maps[sc.m]; if (!mp || sc.lvl === 'city') return '';
    const cs = SH.cities.filter((c) => c.m === sc.m && c.x != null && (sc.lvl === 'country' || c.t === sc.t));
    const st = cs.map((c) => { const ps = ALLP().filter((p) => p.city === c.id); return { c, n: ps.length, hf: ps.filter((p) => (p.hf || 0) >= 8).length, a: ps.filter((p) => p.s === 'A').length }; }).filter((x) => x.n);
    if (!st.length) return '';
    const mx = Math.max(...st.map((x) => x.n)), R = (n) => 6 + Math.sqrt(n / mx) * Math.min(mp.w, mp.h) * 0.075;
    let vb = `0 0 ${mp.w} ${mp.h}`;
    if (sc.lvl === 'region') { const xs = cs.map((c) => c.x), ys = cs.map((c) => c.y), pad = Math.max(mp.w, mp.h) * 0.12; const x0 = Math.max(0, Math.min(...xs) - pad), y0 = Math.max(0, Math.min(...ys) - pad), x1 = Math.min(mp.w, Math.max(...xs) + pad), y1 = Math.min(mp.h, Math.max(...ys) + pad); vb = `${x0} ${y0} ${x1 - x0} ${y1 - y0}`; }
    const col = (x) => { const s = x.hf / x.n; return s > 0.15 ? '#EF4123' : s > 0.05 ? '#F4A07E' : '#71777D'; };
    return `<svg class="omap" viewBox="${vb}" role="img" aria-label="Where the projects are">${(mp.bg || []).map((d) => `<path class="bg" d="${d}"/>`).join('')}${mp.shapes.map((s) => `<path class="st${sc.lvl === 'region' && s.t !== sc.t ? ' off' : ''}" d="${s.d}"/>`).join('')}
      ${st.sort((a, b) => b.n - a.n).map((x) => `<a href="#/o/${x.c.id}"><g class="bub" transform="translate(${x.c.x},${x.c.y})"><circle r="${R(x.n).toFixed(1)}" fill="${col(x)}"><title>${esc(x.c.city)}: ${x.n} projects, ${x.hf} heat fit 8+, ${x.a} priority A</title></circle><text y="${(-R(x.n) - 5).toFixed(1)}">${esc(x.c.city.replace(/ and the .*| \(.*/, ''))} ${x.n}</text></g></a>`).join('')}</svg>
      <div class="omleg"><span><i style="background:#EF4123"></i>Over 15% heat fit 8+</span><span><i style="background:#F4A07E"></i>5–15%</span><span><i style="background:#71777D"></i>Under 5%</span><span>Bubble size: projects tracked</span></div>`;
  }
  // Role-to-role heatmap: how often each kind of firm is on a project with each other kind.
  function roleMatrix(net) {
    const RO = ROLES.map((r) => r[0]), M2 = {}; let mx = 1;
    for (const e of net.allE) { const a = net.all.get(e.a).r, b = net.all.get(e.b).r, k = [a, b].sort().join('|'); M2[k] = (M2[k] || 0) + e.w; mx = Math.max(mx, M2[k]); }
    const used = RO.filter((r) => Object.keys(M2).some((k) => k.split('|').includes(r)));
    if (used.length < 2) return '';
    const v = (a, b) => M2[[a, b].sort().join('|')] || 0;
    return `<div class="fmxw"><table class="rmx"><thead><tr><th></th>${used.map((r) => `<th><span><i style="background:${RC[r]}"></i>${esc(RN[r].split(' ')[0])}</span></th>`).join('')}</tr></thead><tbody>${used.map((a) => `<tr><th><i style="background:${RC[a]}"></i>${esc(RN[a])}</th>${used.map((b) => { const x = v(a, b), t = x / mx; return `<td style="background:rgba(239,65,35,${(0.06 + t * 0.94).toFixed(2)});color:${t > 0.5 ? '#fff' : 'var(--ink)'}" title="${esc(RN[a])} with ${esc(RN[b])}: ${x} shared project links">${x || ''}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  // Firm-to-firm heatmap for the most connected firms.
  function firmMatrix(net) {
    const top = [...net.all.values()].filter((n) => n.deg > 0).sort((a, b) => b.w - a.w || b.p - a.p).slice(0, 12); if (top.length < 3) return '';
    const W = new Map(net.allE.map((e) => [e.a + '|' + e.b, e.w])), w = (a, b) => W.get([a, b].sort().join('|')) || 0;
    const mx = Math.max(1, ...top.flatMap((a) => top.map((b) => (a === b ? 0 : w(a.k, b.k)))));
    const short = (s) => s.length > 18 ? s.slice(0, 16) + '…' : s;
    return `<div class="fmxw"><table class="fmx"><thead><tr><th></th>${top.map((n) => `<th><span title="${esc(n.n)}">${esc(short(n.n))}</span></th>`).join('')}</tr></thead><tbody>${top.map((a) => `<tr><th><i style="background:${RC[a.r]}"></i>${esc(short(a.n))}</th>${top.map((b) => { if (a === b) return '<td class="self"></td>'; const x = w(a.k, b.k), t = x / mx; return `<td ${x ? `class="has" data-a="${esc(a.k)}" data-b="${esc(b.k)}"` : ''} style="background:${x ? `rgba(35,31,32,${(0.12 + t * 0.88).toFixed(2)})` : 'transparent'};color:${t > 0.4 ? '#fff' : 'var(--ink)'}" title="${esc(a.n)} with ${esc(b.n)}: ${x} shared projects">${x || ''}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
  }

  // ---- page ----
  const src = (u) => u ? ` <a class="ovs" href="${esc(u)}" target="_blank" rel="noopener" title="${esc(u)}">${esc(host(u))}</a>` : '';
  const verify = (v) => /\[\[VERIFY/.test(v) ? `<span class="ovv">To confirm</span>` : esc(v);
  // The views of one market, region or city (owner, 14 Dec 2026): Market overview · Network · Commercial · Residential · Pipeline, and
  // one button to its leads (Home's calls, filtered to this place). o.cs carries a commercial sub-segment into the pipeline and network.
  const sid = (sc) => sc.lvl === 'region' ? sc.m + '--' + sc.t : sc.lvl === 'city' ? sc.c.id : sc.m;
  const pscope = (sc) => sc.lvl === 'all' ? 'all' : sc.lvl === 'city' ? sc.c.id : sc.lvl === 'region' ? sc.m + ':' + sc.t : sc.m;
  const leadsHref = (sc, seg) => `#/calls/${pscope(sc)}${seg ? '?s=' + seg : ''}`;
  function tabs(sc, cur, o = {}) {
    if (sc.lvl === 'all') return `<nav class="ovtabs" aria-label="Views"><a href="#/markets">Markets</a><a href="#/n/all" ${cur === 'net' ? 'aria-current="page"' : ''}>Network</a><a href="#/pipe/all/projects">Pipeline</a><a class="ovlead" href="#/calls/all">Leads →</a></nav>`;
    const base = sc.lvl === 'city' ? `#/c/${sc.c.id}` : `#/m/${sc.m}`;
    const segs = sc.lvl === 'region' ? `#/m/${sc.m}/commercial/${sc.t}` : base + '/commercial';
    const ski = sc.lvl === 'city' && sc.c.ski, sg = cur === 'res' ? 'res' : cur === 'com' ? 'com' : '';
    const cq = o.cs ? '?cs=' + encodeURIComponent(o.cs) : '';
    const nq = new URLSearchParams(); if (sg) nq.set('s', sg); if (sg !== 'res' && o.cs) nq.set('cs', o.cs); if (cur !== 'net') nq.set('from', location.hash || '#/');
    return `<nav class="ovtabs" aria-label="Views"><a href="#/o/${sid(sc)}" ${cur === 'o' ? 'aria-current="page"' : ''}>Market overview</a><a href="#/n/${sid(sc)}${nq.toString() ? '?' + nq : ''}" ${cur === 'net' ? 'aria-current="page"' : ''}>Network</a><a href="${ski ? base + '/ski' : segs}" ${cur === 'com' ? 'aria-current="page"' : ''}>${ski ? 'Ski resort' : 'Commercial'}</a>${ski ? '' : `<a href="${sc.lvl === 'region' ? `#/m/${sc.m}/residential/${sc.t}` : base + '/residential'}" ${cur === 'res' ? 'aria-current="page"' : ''}>Residential</a>`}<a href="#/pipe/${pscope(sc)}/projects${cq}">Pipeline</a><a class="ovlead" href="${leadsHref(sc, sg)}" title="The people to contact in ${esc(scopeName(sc))}">Leads →</a></nav>`;
  }
  let CUR = null; // the network on screen, for the click panels
  function page(scopeId) {
    const ns = 'all', sc = parse(scopeId); if (!sc || sc.lvl === 'all') return '<p class="empty">No such market.</p>';
    const mk = SH.markets.find((m) => m.id === sc.m), name = scopeName(sc), O = (window.OV || {})[scopeId];
    const projs = ALLP().filter(inScope(sc));
    const nprojs = ns === 'all' ? projs : projs.filter((p) => (p.c === 'L') === (ns === 'res'));
    const net = network(nprojs, sc.lvl === 'city' ? 60 : sc.lvl === 'region' ? 75 : 90);
    const lux = projs.filter((p) => p.c === 'L').length, hot = projs.filter((p) => p.s === 'A').length, hf8 = projs.filter((p) => (p.hf || 0) >= 8).length;
    const firmsN = net.all.size, strongE = net.allE.filter((e) => e.w >= 2).length;
    const cats = Object.entries(projs.reduce((o, p) => (o[p.c] = (o[p.c] || 0) + 1, o), {})).sort((a, b) => b[1] - a[1]).map(([k, v]) => [CAT[k] || k, v]);
    const up = sc.lvl === 'city' ? (mk.terr.length > 1 ? [`#/o/${sc.m}--${sc.t}`, mk.terr.find((x) => x[0] === sc.t)[1]] : [`#/o/${sc.m}`, mk.n]) : sc.lvl === 'region' ? [`#/o/${sc.m}`, mk.n] : null;
    const kids = sc.lvl === 'country' && mk.terr.length > 1 ? mk.terr.map(([t, n]) => [`#/o/${sc.m}--${t}`, n]) : [];
    const sz = O && O.size || [], map = oppMap(sc, mk);
    return `<div class="crumbs"><a class="btn" href="#/">Back home</a>${up ? `<a class="btn" href="${up[0]}">← ${esc(up[1])} overview</a>` : ''}${kids.map(([h, n]) => `<a class="btn" href="${h}">${esc(n)} overview →</a>`).join('')}</div>
    <div class="head"><div><div class="lbl">${esc(mk.n)}${sc.lvl !== 'country' ? ' · ' + esc(sc.lvl === 'city' ? (mk.terr.length > 1 ? mk.terr.find((x) => x[0] === sc.t)[1] : 'City') : 'Region') : ''} · Market overview</div><h1 style="font-size:clamp(36px,4.8vw,60px)">${esc(name)}</h1>${O && O.headline ? `<div class="sub ovh">${esc(O.headline)}</div>` : ''}</div></div>
    ${tabs(sc, 'o')}
    <div class="ovnums"><div><b>${projs.length.toLocaleString()}</b><span>projects tracked</span></div><div><b>${hot.toLocaleString()}</b><span>priority A</span></div><div><b>${hf8.toLocaleString()}</b><span>heat fit 8 or more</span></div><div><b>${lux.toLocaleString()}</b><span>luxury homes</span></div><div><b>${firmsN.toLocaleString()}</b><span>firms named</span></div><div><b>${strongE.toLocaleString()}</b><span>repeat partnerships</span></div></div>
    ${sz.length ? `<section class="ovsec"><h3>Market size <span class="l">researched · every figure sourced</span></h3><div class="ovsize">${sz.map((x) => `<div><div class="k">${esc(x.k)}</div><div class="v">${verify(x.v)}</div><div class="s">${src(x.src)}</div></div>`).join('')}</div></section>` : ''}
    <section class="ovsec"><h3>Where the work is <span class="l">our pipeline</span></h3><div class="ovcols${map ? '' : ' one'}">${map ? `<div class="omapw">${map}</div>` : ''}<div><div class="lbl" style="color:var(--steel);margin:0 0 8px">Projects by segment</div>${treemap(cats, 620, map ? 420 : 300)}</div></div></section>
    ${O && O.where && O.where.length ? `<section class="ovsec"><h3>Where the opportunity is <span class="l">by place and segment</span></h3><div class="ovwhere">${O.where.map((w, i) => `<div><div class="n">${String(i + 1).padStart(2, '0')}</div><div><b>${esc(w.area)}</b>${w.seg ? `<span class="ovseg ${esc(w.seg)}">${w.seg === 'res' ? 'Residential' : w.seg === 'com' ? 'Commercial' : 'Both'}</span>` : ''}<p>${esc(w.why)}${src(w.src)}</p></div></div>`).join('')}</div></section>` : ''}
    ${O && O.trends ? `<section class="ovsec"><h3>Trends <span class="l">building · outdoor spaces · other</span></h3><div class="ovtr">${[['building', 'Building'], ['outdoor', 'Outdoor spaces'], ['other', 'Regulation, tourism and money']].map(([k, n]) => (O.trends[k] || []).length ? `<div><div class="lbl">${n}</div>${O.trends[k].map((x) => `<div class="ovt"><b>${esc(x.h)}</b><p>${esc(x.t)}${src(x.src)}</p></div>`).join('')}</div>` : '').join('')}</div>
     ${O.season ? `<p class="ovseason"><b>When heat sells:</b> ${esc(O.season)}</p>` : ''}</section>` : ''}
    ${firmsN ? `<a class="ovnetl" href="#/n/${esc(scopeId)}?from=${encodeURIComponent(location.hash || '#/')}"><span class="lbl">Who works with whom</span><b>${firmsN.toLocaleString()} firms · ${strongE.toLocaleString()} repeat partnerships</b><span>Open the Network →</span></a>` : ''}
    ${O && O.risks && O.risks.length ? `<section class="ovsec"><h3>Watch <span class="l">risks</span></h3><div class="ovtr one">${O.risks.map((x) => `<div class="ovt"><b>${esc(x.h)}</b><p>${esc(x.t)}${src(x.src)}</p></div>`).join('')}</div></section>` : ''}
    <p class="sub ovfoot">${O ? `Researched ${esc(O.asof || '')} from public sources; every figure links to where it was read. AI-assisted research, not yet reviewed.` : 'Market research for this place is in progress.'} </p>`;
  }


  // ---- the Network tab (owner, 14 Dec 2026: "an overall tab for who works with whom called network… this is where the network chart
  // and associated network info must live"): the force network of every firm, then the design-to-delivery connector chart, the firms
  // that connect most and the people named on more than one project (pipe.js vLinks). ?s=all|com|res, ?cs=<sub-segment>, ?from=<the
  // page the rep came from>, so Back returns there.
  function net(scopeId, qs) {
    const u = new URLSearchParams(qs || ''), sc = parse(scopeId); if (!sc) return '<p class="empty">No such market.</p>';
    const ns = ['com', 'res'].includes(u.get('s')) ? u.get('s') : 'all', X = window.PV && PV.x, cs = ns === 'res' ? '' : (u.get('cs') || ''), from = u.get('from') || '';
    const segOf = (p) => (X ? X.segOf(p) : p.c === 'L' || p.c === 'M' ? 'res' : 'com');
    const base = ALLP().filter(inScope(sc)), projs = base.filter((p) => (ns === 'all' || (ns === 'res' ? segOf(p) === 'res' : segOf(p) !== 'res')) && (!cs || !X || X.csOk(p, cs)));
    const name = scopeName(sc), mk = sc.lvl === 'all' ? null : SH.markets.find((m) => m.id === sc.m);
    const net = network(projs, sc.lvl === 'city' ? 60 : sc.lvl === 'region' ? 75 : 90); CUR = net;
    const pairs = net.allE.slice().sort((a, b) => b.w - a.w).slice(0, 12);
    const hubs = [...net.all.values()].filter((n) => n.deg > 0).sort((a, b) => b.deg - a.deg || b.p - a.p).slice(0, 10);
    const maxW = Math.max(1, ...pairs.map((e) => e.w)), maxD = Math.max(1, ...hubs.map((n) => n.deg));
    const roleCount = ROLES.map(([r, n, c]) => [n, net.N.filter((x) => x.r === r).length, c]).filter((x) => x[1]);
    const q = (ch) => { const v = new URLSearchParams(qs || ''); for (const [k, x] of Object.entries(ch)) { if (x) v.set(k, x); else v.delete(k); } const t = v.toString(); return `#/n/${scopeId}${t ? '?' + t : ''}`; };
    const subs = ns === 'res' || !X ? [] : X.CSUB.map(([k, n]) => [k, n, base.filter((p) => segOf(p) !== 'res' && X.csOk(p, k)).length]).filter(([k, , c]) => c >= X.CSMIN || k === cs);
    const back = from ? `<a class="btn" href="${esc(from)}">← Back</a>` : '';
    return `<div class="crumbs">${back}</div>
    <div class="head"><div><div class="lbl">${mk ? esc(mk.n) + (sc.lvl !== 'country' ? ' · ' + esc(sc.lvl === 'city' ? 'City' : 'Region') : '') + ' · ' : ''}Network</div><h1 style="font-size:clamp(36px,4.8vw,60px)">${esc(name)}</h1><div class="sub">Who works with whom${ns === 'res' ? ' on residential work' : ns === 'com' ? ' on commercial work' : ''}${cs && X ? ': ' + esc(X.csName(cs).toLowerCase()) : ''}.</div></div></div>
    ${tabs(sc, 'net', { cs })}
    <nav class="ovns" aria-label="Network segment">${[['all', 'All work'], ['com', 'Commercial'], ['res', 'Residential']].map(([k, n]) => `<a href="${esc(q({ s: k === 'all' ? '' : k, cs: '' }))}" ${k === ns ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav>
    ${subs.length ? `<nav class="subseg cssub" aria-label="Commercial sub-segment"><a href="${esc(q({ s: 'com', cs: '' }))}" ${!cs ? 'aria-current="page"' : ''}>Overall</a>${subs.map(([k, n, c]) => `<a href="${esc(q({ s: 'com', cs: k }))}" ${cs === k ? 'aria-current="page"' : ''}>${esc(n)} <small>${c.toLocaleString()}</small></a>`).join('')}</nav>` : ''}
    <section class="ovsec" id="ovnetsec"><h3>Network chart <span class="l">${net.N.length} key firms</span></h3>
     ${net.N.length < 2 ? `<p class="empty">Not enough named firms on these ${esc(name)} projects yet to draw a network.</p>` : `<div class="ovnet"><div class="ovnetc" id="ovnetc"><div class="ovtip">Tap a firm to see its partners · tap a line to see the projects behind it · drag to move · scroll or pinch to zoom</div>${(() => { const ph = typeof window !== 'undefined' && window.innerWidth < 700; return netSvg(net, ph ? 760 : 1500, ph ? 900 : sc.lvl === 'city' ? 860 : 940, 'ovn'); })()}<div class="ovzoom"><button type="button" data-z="1.25" aria-label="Zoom in">+</button><button type="button" data-z="0.8" aria-label="Zoom out">−</button><button type="button" data-z="0" aria-label="Reset view">⟲</button><button type="button" data-fs="1" aria-label="Full screen">⤢</button></div><aside class="ovside ovdrawer" id="ovside" hidden></aside><div class="ovhov" id="ovhov" hidden></div><div class="ovleg">${roleCount.map(([n, v, c]) => `<span><i style="background:${c}"></i>${esc(n)} ${v}</span>`).join('')}<span class="ovlw"><i class="w1"></i>Once</span><span class="ovlw"><i class="w2"></i>Twice</span><span class="ovlw"><i class="w3"></i>3+ times</span><span><i class="rg"></i>Ring: works in several cities</span></div></div>
     <div class="lbl" style="color:var(--steel);margin:20px 0 8px">Most connected · tap to light up their network</div><div class="ovhubs">${hubs.map((n) => `<button class="ovhub" data-k="${esc(n.k)}"><i style="background:${RC[n.r]}"></i><span><b>${esc(n.n)}</b><small>${RN[n.r]} · ${n.p} projects${n.cities.size > 1 ? ' · ' + n.cities.size + ' cities' : ''}</small></span><span class="bar"><i style="width:${Math.round((n.deg / maxD) * 100)}%"></i></span><em>${n.deg}</em></button>`).join('')}</div></div>`}
     <div class="ovcols mt"><div><div class="lbl" style="color:var(--steel);margin:0 0 8px">Which trades work together</div>${roleMatrix(net)}<p class="sub sm">Shared project links between each kind of firm. Darker means more often.</p></div><div><div class="lbl" style="color:var(--steel);margin:0 0 8px">The most connected firms, side by side</div>${firmMatrix(net)}<p class="sub sm">Number of projects each pair shares. Tap a square to see them.</p></div></div>
     ${pairs.length ? `<div class="lbl" style="color:var(--steel);margin:26px 0 8px">Strongest working relationships</div><div class="ovpairs">${pairs.map((e) => { const a = net.all.get(e.a), b = net.all.get(e.b), [s] = strength(e.w); return `<button class="ovpair" type="button" data-a="${esc(e.a)}" data-b="${esc(e.b)}"><span class="f"><i style="background:${RC[a.r]}"></i>${esc(a.n)}</span><span class="link s${Math.min(e.w, 3)}"><span class="bar"><i style="width:${Math.round((e.w / maxW) * 100)}%"></i></span><small>${s} · ${e.w} project${e.w > 1 ? 's' : ''}</small></span><span class="f r">${esc(b.n)}<i style="background:${RC[b.r]}"></i></span></button>`; }).join('')}</div>` : ''}
    </section>
    ${window.PV && PV.vLinks ? `<section class="ovsec"><h3>Design to delivery <span class="l">connector chart</span></h3>${PV.vLinks(projs, sc.lvl === 'all' ? 'all' : sc.lvl === 'city' ? sc.c.id : sc.lvl === 'region' ? sc.m + ':' + sc.t : sc.m, { name })}</section>` : ''}
    <p class="sub ovfoot">Drawn from the firms named on our tracked projects, so it shows who works together on the work we can see, not every relationship in the market.</p>`;
  }
  const projRow = (id) => { const p = ALLP().find((x) => x.id === id); if (!p) return ''; return `<a class="ovproj" href="#/p/${encodeURIComponent(p.id)}"><b>${esc(p.n)}</b><small>${esc(CAT[p.c] || '')}${p.ph ? ' · ' + esc(p.ph) : ''}${p.open ? ' · opens ' + esc(String(p.open).slice(0, 40)) : ''}${p.hf ? ' · heat fit ' + p.hf + '/10' : ''}</small></a>`; };
  function bind(root) {
    root = root.querySelector('#ovnetsec'); if (!root || !CUR) return;
    const svg = root.querySelector('#ovn'), side = root.querySelector('#ovside'); if (!svg) return;
    const net = CUR, edges = [...svg.querySelectorAll('.ed')], nodes = [...svg.querySelectorAll('.nd')];
    const pos = new Map(nodes.map((n) => { const m = /translate\(([-\d.]+),([-\d.]+)\)/.exec(n.getAttribute('transform')); return [n.dataset.k, { x: +m[1], y: +m[2], el: n }]; }));
    const allEdges = (k) => net.allE.filter((e) => e.a === k || e.b === k);
    const clear = () => { svg.classList.remove('foc'); edges.forEach((l) => l.classList.remove('on', 'sel')); nodes.forEach((n) => n.classList.remove('on', 'me')); };
    // The drawer opens with its heading in view: never under the sticky bar (owner, 9 Dec 2026).
    const reveal = () => {
      side.scrollTop = 0;
      if (window.innerWidth < 900) { side.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      const hh = (document.querySelector('.top') || {}).offsetHeight || 64, t = side.getBoundingClientRect().top;
      if (t < hh + 8) window.scrollBy({ top: t - hh - 14, behavior: 'smooth' });
    };
    const showFirm = (k) => {
      clear(); if (!k) { side.hidden = true; side.innerHTML = ''; return; } side.hidden = false;
      svg.classList.add('foc'); const nb = new Set([k]);
      edges.forEach((l) => { const on = l.dataset.a === k || l.dataset.b === k; l.classList.toggle('on', on); if (on) { nb.add(l.dataset.a); nb.add(l.dataset.b); } });
      nodes.forEach((n) => { n.classList.toggle('on', nb.has(n.dataset.k)); n.classList.toggle('me', n.dataset.k === k); });
      const f = net.all.get(k); if (!f) return;
      const ps = allEdges(k).map((e) => ({ o: net.all.get(e.a === k ? e.b : e.a), e })).sort((a, b) => b.e.w - a.e.w);
      const cats = Object.entries(f.cats).sort((a, b) => b[1] - a[1]).map(([c, v]) => `${CAT[c] || c} ${v}`).join(' · ');
      side.innerHTML = `<button class="ovback" type="button" aria-label="Close">×</button><div class="lbl" style="color:${RC[f.r]};margin-top:12px">${RN[f.r]}</div><h4>${esc(f.n)}</h4><p class="sub" style="margin:4px 0 10px">${f.p} projects · ${ps.length} partners${f.cities.size > 1 ? ' · ' + f.cities.size + ' cities' : ''}<br>${esc(cats)}</p>${f.fk ? `<a class="btn" href="#/f/${encodeURIComponent(f.fk)}">Open firm page →</a>` : ''}<div class="lbl" style="color:var(--steel);margin:16px 0 6px">Works with · tap to see the projects</div>${ps.slice(0, 16).map((x) => `<button class="ovhub p" data-a="${esc(x.e.a)}" data-b="${esc(x.e.b)}"><i style="background:${RC[x.o.r]}"></i><span><b>${esc(x.o.n)}</b><small>${RN[x.o.r]} · ${strength(x.e.w)[1].toLowerCase()}</small></span><em>${x.e.w}</em></button>`).join('')}`;
      reveal();
    };
    const showEdge = (a, b) => {
      const [x, y] = [a, b].sort(), e = net.allE.find((q) => q.a === x && q.b === y); if (!e) return;
      clear(); svg.classList.add('foc'); side.hidden = false;
      edges.forEach((l) => { const on = l.dataset.a === x && l.dataset.b === y; l.classList.toggle('on', on); l.classList.toggle('sel', on); });
      nodes.forEach((n) => n.classList.toggle('on', n.dataset.k === x || n.dataset.k === y));
      const A = net.all.get(x), B = net.all.get(y), [s, sl] = strength(e.w);
      const ids = ALLP().filter((p) => { const ks = new Set(); for (const [f, v] of Object.entries(p.team || {})) if (v && FROLE[f]) split(v).forEach((n) => ks.add(norm(n))); return ks.has(x) && ks.has(y); }).map((p) => p.id);
      side.innerHTML = `<button class="ovback" type="button" aria-label="Close">×</button><div class="lbl" style="margin-top:12px">${s} relationship</div><h4><span style="color:${RC[A.r]}">●</span> ${esc(A.n)}<br><span style="color:${RC[B.r]}">●</span> ${esc(B.n)}</h4><p class="sub" style="margin:6px 0 10px">${esc(RN[A.r])} with ${esc(RN[B.r].toLowerCase())}. ${esc(sl)}${ids.length > e.w ? ` (${ids.length} across all markets)` : ''}.</p><div class="lbl" style="color:var(--steel);margin:12px 0 6px">The projects they share</div>${ids.slice(0, 20).map(projRow).join('') || '<p class="sub">Not listed.</p>'}<div class="ovpp">${A.fk ? `<a class="btn" href="#/f/${encodeURIComponent(A.fk)}">${esc(A.n)} →</a>` : ''}${B.fk ? `<a class="btn" href="#/f/${encodeURIComponent(B.fk)}">${esc(B.n)} →</a>` : ''}</div>`;
      reveal();
    };
    // Pan, zoom and drag.
    const VB0 = svg.getAttribute('viewBox').split(' ').map(Number); let vb = VB0.slice();
    const setVB = () => svg.setAttribute('viewBox', vb.map((v) => v.toFixed(1)).join(' '));
    const toSvg = (ev) => { const r = svg.getBoundingClientRect(); return { x: vb[0] + ((ev.clientX - r.left) / r.width) * vb[2], y: vb[1] + ((ev.clientY - r.top) / r.height) * vb[3] }; };
    const zoom = (f, cx, cy) => { if (!f) { vb = VB0.slice(); setVB(); return; } cx ??= vb[0] + vb[2] / 2; cy ??= vb[1] + vb[3] / 2; const nw = Math.max(VB0[2] / 6, Math.min(VB0[2] * 1.5, vb[2] / f)), nh = nw * (VB0[3] / VB0[2]); vb = [cx - ((cx - vb[0]) * nw) / vb[2], cy - ((cy - vb[1]) * nh) / vb[3], nw, nh]; setVB(); };
    svg.addEventListener('wheel', (ev) => { if (!ev.ctrlKey && !ev.metaKey && Math.abs(ev.deltaY) < 4) return; ev.preventDefault(); const p = toSvg(ev); zoom(ev.deltaY < 0 ? 1.15 : 0.87, p.x, p.y); }, { passive: false });
    root.querySelector('.ovzoom').addEventListener('click', (ev) => { const b = ev.target.closest('[data-z]'); if (b) zoom(+b.dataset.z); if (ev.target.closest('[data-fs]')) { const c = root.querySelector('#ovnetc'); if (document.fullscreenElement) document.exitFullscreen(); else if (c.requestFullscreen) c.requestFullscreen(); } });
    const hov = root.querySelector('#ovhov'), box = root.querySelector('#ovnetc');
    svg.addEventListener('pointerover', (ev) => { const n = ev.target.closest('.nd'), l = ev.target.closest('.ed'); if (!n && !l) { hov.hidden = true; return; }
      if (n) { const f = net.all.get(n.dataset.k); hov.innerHTML = `<b>${esc(f.n)}</b><span style="color:${RC[f.r]}">${RN[f.r]}</span><small>${f.p} projects · ${f.deg} partners${f.cities.size > 1 ? ' · ' + f.cities.size + ' cities' : ''}</small>`; }
      else { const [x, y] = [l.dataset.a, l.dataset.b], e = net.allE.find((q) => q.a === x && q.b === y); hov.innerHTML = `<b>${esc(net.all.get(x).n)} + ${esc(net.all.get(y).n)}</b><small>${strength(e.w)[1]} · tap for the projects</small>`; }
      hov.hidden = false; });
    svg.addEventListener('pointermove', (ev) => { if (hov.hidden) return; const r = box.getBoundingClientRect(); hov.style.left = Math.min(ev.clientX - r.left + 14, r.width - 260) + 'px'; hov.style.top = (ev.clientY - r.top + 14) + 'px'; });
    svg.addEventListener('pointerleave', () => { hov.hidden = true; });
    const redraw = (k) => { const p = pos.get(k); p.el.setAttribute('transform', `translate(${p.x.toFixed(1)},${p.y.toFixed(1)})`); edges.forEach((l) => { if (l.dataset.a === k || l.dataset.b === k) { const d = curve(pos.get(l.dataset.a), pos.get(l.dataset.b)); l.querySelectorAll('path').forEach((q) => q.setAttribute('d', d)); } }); };
    let drag = null;
    svg.addEventListener('pointerdown', (ev) => { const n = ev.target.closest('.nd'), l = ev.target.closest('.ed'); const p = toSvg(ev); drag = { n: n && n.dataset.k, l, x0: ev.clientX, y0: ev.clientY, p, vb: vb.slice(), moved: false }; svg.setPointerCapture(ev.pointerId); });
    svg.addEventListener('pointermove', (ev) => { if (!drag) return; if (Math.hypot(ev.clientX - drag.x0, ev.clientY - drag.y0) > 4) drag.moved = true; if (!drag.moved) return; if (drag.n) { const q = toSvg(ev), P0 = pos.get(drag.n); P0.x = q.x; P0.y = q.y; redraw(drag.n); } else { const r = svg.getBoundingClientRect(); vb[0] = drag.vb[0] - ((ev.clientX - drag.x0) / r.width) * vb[2]; vb[1] = drag.vb[1] - ((ev.clientY - drag.y0) / r.height) * vb[3]; setVB(); svg.classList.add('panning'); } });
    svg.addEventListener('pointerup', () => { const d = drag; drag = null; svg.classList.remove('panning'); if (!d || d.moved) return; if (d.n) showFirm(d.n); else if (d.l) showEdge(d.l.dataset.a, d.l.dataset.b); else showFirm(null); });
    svg.addEventListener('keydown', (ev) => { if (ev.key !== 'Enter' && ev.key !== ' ') { if (ev.key === 'Escape') showFirm(null); return; } const n = ev.target.closest('.nd'), l = ev.target.closest('.ed'); ev.preventDefault(); if (n) showFirm(n.dataset.k); else if (l) showEdge(l.dataset.a, l.dataset.b); });
    root.addEventListener('click', (ev) => {
      if (ev.target.closest('.ovback')) { showFirm(null); return; }
      const h = ev.target.closest('.ovhub:not(.p)'); if (h) { showFirm(h.dataset.k); return; }
      const e = ev.target.closest('.ovhub.p, .ovpair, td.has'); if (e) { showEdge(e.dataset.a, e.dataset.b); if (!e.closest('#ovside')) root.querySelector('.ovnet').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
  }
  window.OVV = { page, net, bind, tabs, parse, leadsHref, pscope };
})();
