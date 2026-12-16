// BD Hub · on-demand heater layout on the lead report (owner, 15 Dec 2026, UI phase 4). Loaded after mine.js; pipe.js calls
// HLAY.block(p) for the lead report's rail.
//   The rep drops in, picks or pastes an image (a plan, site plan or render) or pastes an image address the browser can load. Claude (through
//   BZC.ask in apps/shared/connectors.js) reads it with the project's zones and the Hub's one calculation model and answers in strict JSON.
//   The page draws the zones and a heater symbol at each position over the image, coverage circles only when the scale is known, and a
//   legend with model × count per zone and the controls. Every heater comes with an Affinity Smart-Heat controller and the Bromic Smart-Heat app.
//   The image stays in this browser (an object URL): it is never saved, synced or uploaded anywhere except to that one Claude request.
//   Heater layouts on file (phase 5): layouts-ids.js names the projects that have one; layouts.js (window.LAYOUTS, from
//   tools/build-layouts.mjs) is loaded only on those lead reports and drawn in the rail; a tap opens it larger in the same sheet.
(function () {
if (!window.PV || !PV.x) return;
const X = PV.x, { PJ, CITY, esc } = X;
const ico = (n, s = 16) => (window.BI ? BI.svg(n, s) : '');
// Coverage in ft² from data/product-facts.json (owner, 28 Nov 2026), as listed in templates/calculation-model.md. Nothing else is used.
const MODELS = {
  'Tungsten Smart-Heat Electric 2000W': { cov: 65, w: 2000, kind: 'tungsten', ctl: 'affinity' },
  'Tungsten Smart-Heat Electric 3000W': { cov: 100, w: 3000, kind: 'tungsten', ctl: 'affinity' },
  'Tungsten Smart-Heat Electric 4000W': { cov: 130, w: 4000, kind: 'tungsten', ctl: 'affinity' },
  'Tungsten Smart-Heat Electric 6000W': { cov: 160, w: 6000, kind: 'tungsten', ctl: 'affinity' },
  'Platinum Smart-Heat Electric 4500W': { cov: 143, w: 4500, kind: 'platinum', ctl: 'affinity' },
  'Eclipse Smart-Heat Electric': { cov: 121, w: null, kind: 'eclipse', ctl: 'eclipse' },
  'Tungsten Smart-Heat Freestanding Gas': { cov: 215, w: null, kind: 'gasff', ctl: 'affinity', free: true },
};
const COVF = { open: 0.85, partly: 1, covered: 1.1 }, CLIMF = { mild: 1, cool: 0.85, cold: 0.7 };
const NOTE = 'Indicative layout, not a design. Confirm with the drawings and a licensed electrician.';
const CTL = (k) => k === 'eclipse' ? 'an Affinity Eclipse controller or Eclipse Dimmer' : 'an Affinity Smart-Heat On/Off or Dimmer controller';

// ---------- heater layouts on file (phase 5) ----------
// layouts-ids.js (loaded before this file) names the projects with a layout; layouts.js (window.LAYOUTS, written by
// tools/build-layouts.mjs) is loaded only on a lead report that has one. Owner, 15 Dec 2026: every finished layout is shown, labelled
// "Not reviewed", with its drawing (a third party's image), the drawing's credit and a link to its source.
const IDS = new Set(window.LAYOUT_IDS || []);
const has = (id) => IDS.has(id);
let LS = 0; // 0 not asked · 1 loading · 2 done
function loadLayouts() { if (LS) return; LS = 1; const s = document.createElement('script'); s.src = 'layouts.js';
  s.onload = s.onerror = () => { LS = 2; document.querySelectorAll('[data-hlpre]').forEach((el) => { el.outerHTML = pre(el.dataset.hlpre); }); }; document.body.appendChild(s); }
const LAY = (id) => window.LAYOUTS && window.LAYOUTS[id];
const CONFN = { high: 'High confidence', medium: 'Medium confidence', low: 'Low confidence' };
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return 'source'; } };
// The overlay, in the drawing's own pixels: zone outlines, a heater symbol at each position turned by its angle, coverage ellipses only
// when the scale is known (radius √(coverage ÷ π) ft, across by the image's width in feet and down by its height in feet).
function overlay(L, big) {
  const W = L.w, Hh = L.h, s = 34 * W / 1000, fs = (big ? 18 : 30) * W / 1000;
  let out = '';
  L.zones.forEach((z, i) => {
    const pts = z.poly.map(([x, y]) => `${(x * W).toFixed(1)},${(y * Hh).toFixed(1)}`).join(' ');
    const cx = z.poly.reduce((a, q) => a + q[0], 0) / z.poly.length * W, cy = Math.min(...z.poly.map((q) => q[1])) * Hh;
    out += `<polygon class="hz" points="${pts}"/><text class="hzl" x="${cx.toFixed(1)}" y="${(cy > fs * 1.4 ? cy - fs * 0.35 : cy + fs * 1.15).toFixed(1)}" font-size="${fs.toFixed(1)}" text-anchor="middle">${big ? `${i + 1} · ${esc(z.label)}` : i + 1}</text>`;
    const rft = Math.sqrt(z.cov / Math.PI), rx = L.scale && L.wft ? rft * W / L.wft : 0, ry = L.scale && L.hft ? rft * Hh / L.hft : rx;
    z.h.forEach(([hx, hy, an]) => { const x = hx * W, y = hy * Hh;
      if (rx) out += `<ellipse class="hcv" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}"/>`;
      out += `<g class="hh" transform="translate(${(x - s / 2).toFixed(1)},${(y - s / 2).toFixed(1)}) rotate(${an || 0} ${(s / 2).toFixed(1)} ${(s / 2).toFixed(1)})"><rect width="${s.toFixed(1)}" height="${s.toFixed(1)}" rx="${(s / 4).toFixed(1)}"/><svg width="${s.toFixed(1)}" height="${s.toFixed(1)}" viewBox="-3 -3 30 30" fill="none" stroke="#131112" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${(window.BI && BI.P && BI.P[z.kind]) || ''}</svg></g>`; });
  });
  return `<svg viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none" aria-label="Indicative heater layout over the drawing">${out}</svg>`;
}
const figure = (L, id, big) => `<div class="hlimg" style="aspect-ratio:${L.w}/${L.h}${big ? `;max-width:max(280px,calc((100vh - 300px) * ${(L.w / L.h).toFixed(3)}))` : ''}"><img src="${esc(L.img)}" width="${L.w}" height="${L.h}" loading="lazy" decoding="async" alt="${esc((L.kind ? L.kind[0].toUpperCase() + L.kind.slice(1) : 'Drawing') + ' of ' + ((PJ(id) || {}).n || 'the project'))}, with the indicative heater layout over it">${overlay(L, big)}</div>`;
const badges = (L) => `<div class="hlbad"><span class="rvb rvb-no">Not reviewed</span>${L.conf ? `<span class="bdg hlcf">${esc(CONFN[L.conf] || L.conf)}</span>` : ''}${L.kind ? `<span class="bdg">${esc(L.kind)}</span>` : ''}</div>`;
const legend = (L, big) => `<ol class="hlleg${big ? '' : ' sm'}">${L.zones.map((z, i) => `<li><b>${i + 1} · ${esc(z.label)}</b>
   <span class="hlm1">${window.BI ? BI.svg(z.kind, 16) : ''} ${esc(z.model)} × ${z.count}</span>
   ${big ? `<span class="t">${[z.area ? z.area.toLocaleString() + ' ft² (' + (z.basis || 'estimate') + ')' : '', z.cover, z.mount, z.seats ? z.seats + ' seats' : ''].filter(Boolean).map(esc).join(' · ')}</span>` : ''}
   ${z.calc ? `<span class="t hlcalc">${esc(z.calc)}</span>` : ''}</li>`).join('')}</ol>`;
const controls = (L) => { const cs = [...new Set(L.zones.map((z) => z.ctl))];
  return `<p class="hctl hlctl">${ico('affinity', 16)}<span>Controls: ${cs.map(esc).join('; ')}. Wi-Fi and app features need compatible Affinity controls, sold separately.</span></p>`; };
const credit = (L) => { const u = L.src.page || L.src.url;
  return `<p class="t hlcred">Drawing: ${esc(L.src.credit || 'the source below')}.${u ? ` Source: <a href="${esc(u)}" target="_blank" rel="noopener">${esc(host(u))}</a>.` : ''}</p>`; };
const notes = (L) => L.notes ? `<details class="hlnotes"><summary>Notes</summary><p class="t">${esc(L.notes)}</p></details>` : '';
function pre(id) {
  if (LS < 2) return `<div data-hlpre="${esc(id)}"><div class="hlimg hlwait" aria-hidden="true"></div></div>`;
  const L = LAY(id); if (!L) return '';
  return `<div class="hlpre">${badges(L)}
   <div class="hlthumb" role="button" tabindex="0" data-hlview="${esc(id)}" aria-label="Open the heater layout larger">${figure(L, id, false)}<span class="hlzoom">${ico('search', 14)} Open larger</span></div>
   <p class="hlsum"><b>${L.total}</b> heater${L.total === 1 ? '' : 's'} in ${L.zones.length} zone${L.zones.length === 1 ? '' : 's'}${L.scale ? ' · drawn to scale' : ' · no scale on the drawing'}</p>
   ${legend(L, false)}${controls(L)}<p class="hlnote">${ico('file', 16)}<span>${NOTE}</span></p>${credit(L)}${notes(L)}</div>`;
}

// ---------- the rail block ----------
window.HLAY = { has, block: (p) => {
  if (has(p.id)) { loadLayouts();
    return `<section class="rc rlay noprint" data-hlay="${esc(p.id)}"><h3>Heater layout</h3>${pre(p.id)}
     <button type="button" class="btn" data-hlopen="${esc(p.id)}">${ico('tungsten', 16)} Sketch your own</button></section>`; }
  return `<section class="rc rlay noprint" data-hlay="${esc(p.id)}"><h3>Heater layout</h3>
   <p class="t">Drop in a plan, site plan or render and get an indicative layout over it.</p>
   <button type="button" class="btn" data-hlopen="${esc(p.id)}">${ico('tungsten', 16)} Sketch heater layout</button></section>`; } };
// The Layout chip on cards and the lead report, and the "Has heater layout" filter under More (?hl=1).
const H = PV.hooks;
if (H && IDS.size) {
  const t0 = H.tag; H.tag = (p, c) => (t0 ? t0(p, c) : '') + (has(p.id) ? `<span class="bdg hlchip" title="A heater layout is on file">${ico('plan', 12)} Layout</span>` : '');
  H.filters.push({ key: 'hl', label: 'Heater layout', more: true, chips: [['1', 'Has heater layout']], test: (p) => has(p.id) });
}

// ---------- the sheet ----------
let CUR = null; // { pid, url, own, b64, mt, remote }
function view(pid) {
  close(); const p = PJ(pid), L = LAY(pid); if (!p || !L) return; CUR = { pid, url: L.img, own: false, credit: `Drawing: ${L.src.credit || 'see source'}.${(L.src.page || L.src.url) ? ' Source: ' + (L.src.page || L.src.url) : ''}` };
  document.body.insertAdjacentHTML('beforeend', `<div class="qvb hlmb" data-hlclose></div><section class="hlm" role="dialog" aria-modal="true" aria-labelledby="hlh" tabindex="-1">
   <button type="button" class="qvx" data-hlclose aria-label="Close">${ico('x', 18)}</button>
   <div class="lbl">Heater layout on file · ${esc(p.n)}</div><h2 id="hlh">Heater Layout</h2>${badges(L)}
   <div class="hlgrid hlv"><div class="hlout" data-hlout data-w="${L.w}" data-h="${L.h}"><figure class="hlfig">${figure(L, pid, true)}<figcaption class="hlnote">${ico('file', 16)}<span>${NOTE}</span></figcaption></figure>${credit(L)}</div>
    <div class="hlin"><p class="hlsum"><b>${L.total}</b> heater${L.total === 1 ? '' : 's'} in ${L.zones.length} zone${L.zones.length === 1 ? '' : 's'} · ${esc(L.climate || 'cool')} climate${L.scale ? ` · drawn to scale (${Math.round(L.wft)} ft across)` : ' · no scale on the drawing, so no coverage circles'}</p>
     ${legend(L, true)}${controls(L)}${notes(L)}
     <div class="hlgo"><button type="button" class="btn" data-hlpng>${ico('image', 16)} Download PNG</button><button type="button" class="btn" data-hlopen="${esc(pid)}">${ico('tungsten', 16)} Sketch your own</button></div></div></div></section>`);
  const m = document.querySelector('.hlm'); requestAnimationFrame(() => m.classList.add('on')); m.focus();
}
const close = () => { document.querySelectorAll('.hlm,.hlmb').forEach((e) => e.remove()); if (CUR && CUR.own) URL.revokeObjectURL(CUR.url); CUR = null; };
function open(pid) {
  close(); const p = PJ(pid); if (!p) return; CUR = { pid };
  const ready = !!(window.BZC && BZC.ready && BZC.ready('claude'));
  document.body.insertAdjacentHTML('beforeend', `<div class="qvb hlmb" data-hlclose></div><section class="hlm" role="dialog" aria-modal="true" aria-labelledby="hlh" tabindex="-1">
   <button type="button" class="qvx" data-hlclose aria-label="Close">${ico('x', 18)}</button>
   <div class="lbl">Heater layout · ${esc(p.n)}</div><h2 id="hlh">Sketch A Heater Layout</h2>
   <div class="hlgrid"><div class="hlin">
    <label class="hldrop" tabindex="0" data-hldrop>${ico('image', 28)}<span><b>Drop a plan or render here</b><small>or choose a file, or paste an image</small></span><input type="file" accept="image/png,image/jpeg,image/webp,image/gif" data-hlfile hidden></label>
    <label class="mpl" for="hlurl">Or an image address</label><div class="hlurl"><input id="hlurl" class="inp" type="url" placeholder="https://…/plan.png"><button type="button" class="btn" data-hlurl>Load</button></div>
    <div class="hlz"><div class="mpl">Zones sent with the image</div><ul>${(p.zones || []).map((z) => `<li>${window.BI ? BI.space(z, 18) : ''}<span>${esc(z.label)} · ${+z.area > 0 ? Math.round(+z.area * 10.7639).toLocaleString() + ' ft²' : 'area not published'} · ${esc(z.cover || 'partly')}</span></li>`).join('') || '<li>No zones published: Claude reads them from the image.</li>'}</ul></div>
    ${ready ? '' : (window.BZC && BZC.connectLine ? BZC.connectLine('claude') : '<p class="bzc-line">Connect Claude in Settings</p>')}
    <div class="hlgo"><button type="button" class="btn pri" data-hlrun ${ready ? '' : 'disabled'}>${ico('sparkle', 16)} Sketch the layout</button><span class="t" data-hlst></span></div>
    <p class="t">The image stays in this browser. It is sent only with this one request to Claude, never saved, synced or uploaded anywhere else.</p>
   </div><div class="hlout" data-hlout><div class="hlph">${ico('em_empty', 56)}<span>The image and the layout appear here.</span></div></div></div></section>`);
  const m = document.querySelector('.hlm'); requestAnimationFrame(() => m.classList.add('on')); m.focus();
}
const status = (t) => { const el = document.querySelector('[data-hlst]'); if (el) el.textContent = t; };
const preview = () => { const o = document.querySelector('[data-hlout]'); if (o && CUR && CUR.url) o.innerHTML = `<div class="hlimg"><img src="${esc(CUR.url)}" alt="The image you added"></div>`; };
// A file: shown from an object URL; sent as base64, scaled to at most 1600 px so the request stays small.
function useFile(f) {
  if (!f || !/^image\/(png|jpe?g|webp|gif)$/.test(f.type)) { status('Use a PNG, JPEG, WebP or GIF image.'); return; }
  if (CUR.own) URL.revokeObjectURL(CUR.url);
  CUR.url = URL.createObjectURL(f); CUR.own = true; CUR.remote = ''; preview(); status('Preparing the image…');
  const im = new Image(); im.onload = () => { const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    CUR.b64 = c.toDataURL('image/jpeg', 0.88).split(',')[1]; CUR.mt = 'image/jpeg'; status('Ready.'); };
  im.onerror = () => status('That file could not be read as a picture.'); im.src = CUR.url;
}
function useUrl(u) {
  if (!/^https?:\/\//i.test(u)) { status('Paste an address that starts with https://'); return; }
  const im = new Image(); im.onload = () => { if (CUR.own) URL.revokeObjectURL(CUR.url); CUR.url = u; CUR.own = false; CUR.remote = u; CUR.b64 = ''; preview(); status('Ready.'); };
  im.onerror = () => status('The browser could not load that image. Download it and drop the file in instead.'); im.src = u;
}

// ---------- the request ----------
const SYSTEM = `You lay out Bromic outdoor heaters on a plan, site plan or render for a sales rep's first conversation. Indicative only, never a design.
Rules:
- Only these models, with coverage in square feet from Bromic's product data: ${Object.entries(MODELS).map(([k, v]) => `${k} (${v.cov} ft²${v.free ? ', freestanding' : ''})`).join('; ')}.
- Overhead and built-in heaters: heaters = area ÷ (coverage × cover factor × climate factor), rounded up. Cover: open 0.85, partly covered 1.0, covered 1.1. Climate: mild 1.0, cool 0.85, cold 0.7.
- Freestanding heaters: never more than 4 seats a heater; seats = area ÷ 20 ft² when no seat count is known; take the larger count.
- Covered and partly covered spaces take mounted Tungsten or Platinum; open spaces without a roof or wall take Platinum on a pole or wall, or Tungsten Smart-Heat Freestanding Gas.
- Never invent an area. If the image shows no scale and the zone's area is not given, set area_ft2 to null and place a sensible number for the space you can see.
- Coordinates are fractions of the image: x and y from 0 to 1, origin top left. A polygon has at least three points.
- Do not mention switches. Controls are handled by the page.
Answer with JSON only, no prose and no code fence, in exactly this shape:
{"zones":[{"label":string,"polygon":[[x,y],...],"area_ft2":number|null,"cover":"open"|"partly"|"covered","heaters":[{"x":number,"y":number,"model":string,"watts":number|null,"mount":"wall"|"ceiling"|"recessed"|"pole"|"freestanding","angle":number|null}]}],"scale_known":boolean,"image_width_ft":number|null,"notes":string}
Set scale_known true only when a dimension or scale bar on the image lets you measure it, and then give image_width_ft, the real width the whole image spans.`;
function userText(p) {
  const cl = (CITY(p.city).clim || 'cool');
  return `Project: ${p.n}, ${CITY(p.city).city}. Climate: ${cl}.
Zones from the research (area in ft² where published):
${(p.zones || []).map((z) => `- ${z.label}: ${+z.area > 0 ? Math.round(+z.area * 10.7639) + ' ft²' : 'area not published'}, ${z.cover || 'partly'}`).join('\n') || '- none published: read the outdoor spaces from the image'}
Lay out the heaters for these spaces on the image.`;
}
function parse(text) {
  const t = String(text || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, ''), a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a < 0 || b < a) throw new Error('Claude did not answer with a layout.');
  let j; try { j = JSON.parse(t.slice(a, b + 1)); } catch (e) { throw new Error('The layout could not be read (not valid JSON).'); }
  return validate(j);
}
const in01 = (v) => typeof v === 'number' && isFinite(v) && v >= 0 && v <= 1;
function validate(j) {
  if (!j || !Array.isArray(j.zones) || !j.zones.length) throw new Error('The layout has no zones.');
  j.zones.forEach((z, i) => {
    const n = `Zone ${i + 1}`;
    if (!Array.isArray(z.polygon) || z.polygon.length < 3 || !z.polygon.every((pt) => Array.isArray(pt) && pt.length === 2 && in01(pt[0]) && in01(pt[1]))) throw new Error(`${n}: its outline is outside the image or has fewer than three points.`);
    if (z.area_ft2 != null && !(typeof z.area_ft2 === 'number' && z.area_ft2 > 0 && z.area_ft2 < 1e6)) throw new Error(`${n}: the area is not a number.`);
    if (!Array.isArray(z.heaters)) throw new Error(`${n}: no heater list.`);
    z.heaters.forEach((h, k) => { if (!in01(h.x) || !in01(h.y)) throw new Error(`${n}, heater ${k + 1}: its position is outside the image.`);
      if (!MODELS[h.model]) throw new Error(`${n}, heater ${k + 1}: "${String(h.model).slice(0, 60)}" is not a Bromic model the Hub can size.`); });
    if (!['open', 'partly', 'covered'].includes(z.cover)) z.cover = 'partly';
    z.label = String(z.label || n).slice(0, 80);
  });
  j.scale_known = j.scale_known === true && typeof j.image_width_ft === 'number' && j.image_width_ft > 0 && j.image_width_ft < 1e5;
  j.notes = String(j.notes || '').slice(0, 600);
  return j;
}
async function run() {
  const p = PJ(CUR && CUR.pid); if (!p) return;
  if (!CUR.b64 && !CUR.remote) { status('Add an image first.'); return; }
  if (!(window.BZC && BZC.ready('claude'))) { status('Connect Claude in Settings first.'); return; }
  const img = CUR.b64 ? { type: 'image', source: { type: 'base64', media_type: CUR.mt, data: CUR.b64 } } : { type: 'image', source: { type: 'url', url: CUR.remote } };
  const btn = document.querySelector('[data-hlrun]'); if (btn) btn.disabled = true; status('Reading the image…');
  try {
    const r = await BZC.ask({ system: SYSTEM, user: [img, { type: 'text', text: userText(p) }], effort: 'medium', onText: () => status('Laying out the heaters…') });
    if (r.truncated) throw new Error('The answer was cut off. Raise the max output tokens in Settings and try again.');
    const L = parse(r.text); draw(p, L); status('');
  } catch (e) { status(e.message || String(e)); }
  if (btn) btn.disabled = false;
}

// ---------- drawing ----------
function draw(p, L) {
  const o = document.querySelector('[data-hlout]'); if (!o || !CUR) return;
  const im = new Image(); im.onload = () => {
    const W = im.naturalWidth, Hh = im.naturalHeight, cl = CLIMF[CITY(p.city).clim || 'cool'] || 0.85;
    const pxft = L.scale_known ? W / L.image_width_ft : 0;
    let svg = '';
    L.zones.forEach((z, i) => {
      const pts = z.polygon.map(([x, y]) => `${(x * W).toFixed(1)},${(y * Hh).toFixed(1)}`).join(' '), cx = z.polygon.reduce((a, q) => a + q[0], 0) / z.polygon.length * W, cy = Math.min(...z.polygon.map((q) => q[1])) * Hh;
      svg += `<polygon class="hz" points="${pts}"/><text class="hzl" x="${cx.toFixed(1)}" y="${(cy + 22 * W / 1000).toFixed(1)}" font-size="${(18 * W / 1000).toFixed(1)}" text-anchor="middle">${i + 1} · ${esc(z.label)}</text>`;
      z.heaters.forEach((h) => { const M = MODELS[h.model], x = h.x * W, y = h.y * Hh, s = 34 * W / 1000;
        if (pxft) { const rft = Math.sqrt(M.cov / Math.PI); svg += `<circle class="hcv" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(rft * pxft).toFixed(1)}"/>`; }
        svg += `<g class="hh" transform="translate(${(x - s / 2).toFixed(1)},${(y - s / 2).toFixed(1)}) rotate(${+h.angle || 0} ${s / 2} ${s / 2})"><rect width="${s.toFixed(1)}" height="${s.toFixed(1)}" rx="${(s / 4).toFixed(1)}"/><svg width="${s.toFixed(1)}" height="${s.toFixed(1)}" viewBox="-3 -3 30 30" fill="none" stroke="#131112" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${(window.BI && BI.P[M.kind]) || ''}</svg></g>`; });
    });
    const legend = L.zones.map((z, i) => {
      const cnt = {}; z.heaters.forEach((h) => { cnt[h.model] = (cnt[h.model] || 0) + 1; });
      const ms = Object.keys(cnt), kinds = new Set(ms.map((m) => MODELS[m].ctl));
      const calc = z.area_ft2 && ms.length === 1 && !MODELS[ms[0]].free ? Math.ceil(z.area_ft2 / (MODELS[ms[0]].cov * COVF[z.cover] * cl)) : null;
      return `<li><b>${i + 1} · ${esc(z.label)}</b><span class="t">${z.area_ft2 ? Math.round(z.area_ft2).toLocaleString() + ' ft² · ' : ''}${esc(z.cover)}</span>
       <ul>${ms.map((m) => `<li>${window.BI ? BI.svg(MODELS[m].kind, 16) : ''} ${esc(m)} × ${cnt[m]}</li>`).join('') || '<li>No heaters placed</li>'}</ul>
       ${calc != null ? `<span class="t">The calculation model gives ${calc} for this area (area ÷ coverage × cover × climate).</span>` : ''}
       ${ms.length ? `<span class="hctl">${ico('affinity', 14)} With ${[...kinds].map(CTL).join(' and ')}, with the Bromic Smart-Heat app ${ico('smartapp', 14)}</span>` : ''}</li>`; }).join('');
    o.innerHTML = `<figure class="hlfig"><div class="hlimg"><img src="${esc(CUR.url)}" alt="The image you added, with the layout over it"><svg viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none" aria-label="Indicative heater layout">${svg}</svg></div>
     <figcaption class="hlnote">${ico('file', 14)} ${NOTE}</figcaption></figure>
     <ol class="hlleg">${legend}</ol>
     <p class="t">Wi-Fi and app features need compatible Affinity controls, sold separately. ${L.scale_known ? 'Coverage circles drawn to the scale read from the image.' : 'No scale on the image, so no coverage circles.'}</p>
     ${L.notes ? `<p class="t">${esc(L.notes)}</p>` : ''}
     <div class="hlgo"><button type="button" class="btn" data-hlpng>${ico('image', 16)} Download PNG</button></div>`;
    o.dataset.w = W; o.dataset.h = Hh;
  };
  im.onerror = () => status('The image could not be drawn.'); im.src = CUR.url;
}
// Download PNG: the image with the overlay and the note, drawn on a canvas in the browser.
async function png() {
  const o = document.querySelector('[data-hlout]'), img = o && o.querySelector('.hlimg img'), sv = o && o.querySelector('.hlimg svg'); if (!img || !sv) return;
  const W = +o.dataset.w, Hh = +o.dataset.h, c = document.createElement('canvas'), band = Math.round(W / 22), cb = CUR.credit ? Math.round(band * 0.8) : 0; c.width = W; c.height = Hh + band + cb;
  const g = c.getContext('2d');
  const base = new Image(); if (!CUR.own) base.crossOrigin = 'anonymous';
  await new Promise((ok, no) => { base.onload = ok; base.onerror = no; base.src = CUR.url; }).catch(() => null);
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, Hh + band + cb); g.drawImage(base, 0, 0, W, Hh);
  const css = `.hz{fill:rgba(79,113,135,.14);stroke:#4F7187;stroke-width:${W / 400};stroke-dasharray:${W / 120} ${W / 200}}.hzl{fill:#131112;font-family:Helvetica,Arial,sans-serif;font-weight:600;paint-order:stroke;stroke:#fff;stroke-width:${W / 300}}.hcv{fill:rgba(239,65,35,.10);stroke:rgba(239,65,35,.6);stroke-width:${W / 600}}.hh rect{fill:#F7A541;stroke:#fff;stroke-width:${W / 500}}`;
  const xml = new XMLSerializer().serializeToString(sv).replace('>', `><style>${css}</style>`).replace('<svg ', `<svg width="${W}" height="${Hh}" `);
  const ov = new Image(); await new Promise((ok) => { ov.onload = ok; ov.onerror = ok; ov.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml); });
  g.drawImage(ov, 0, 0, W, Hh);
  g.fillStyle = '#131112'; g.font = `${Math.round(band * 0.42)}px Helvetica, Arial, sans-serif`; g.textBaseline = 'middle'; g.fillText(NOTE, band * 0.4, Hh + band / 2);
  if (cb) { g.fillStyle = '#4A4546'; g.font = `${Math.round(band * 0.32)}px Helvetica, Arial, sans-serif`; g.fillText(CUR.credit.slice(0, 220), band * 0.4, Hh + band + cb / 2 - band * 0.1, W - band * 0.8); }
  try { const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = 'heater-layout-' + CUR.pid + '.png'; document.body.append(a); a.click(); a.remove(); }
  catch (e) { status('The site that hosts this image does not allow a download. Drop the file in instead.'); }
}

document.addEventListener('click', (e) => {
  const vw = e.target.closest('[data-hlview]'); if (vw) { view(vw.dataset.hlview); return; }
  const op = e.target.closest('[data-hlopen]'); if (op) { open(op.dataset.hlopen); return; }
  if (e.target.closest('[data-hlclose]')) { close(); return; }
  if (e.target.closest('[data-hlurl]')) { useUrl(document.getElementById('hlurl').value.trim()); return; }
  if (e.target.closest('[data-hlrun]')) { run(); return; }
  if (e.target.closest('[data-hlpng]')) { png(); }
});
document.addEventListener('change', (e) => { if (e.target.matches('[data-hlfile]') && e.target.files[0]) useFile(e.target.files[0]); });
document.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-hlview]')) { e.preventDefault(); view(e.target.dataset.hlview); return; }
  if (!document.querySelector('.hlm')) return; if (e.key === 'Escape') close();
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-hldrop]')) { e.preventDefault(); e.target.querySelector('input').click(); } });
document.addEventListener('dragover', (e) => { const d = e.target.closest && e.target.closest('[data-hldrop]'); if (d) { e.preventDefault(); d.classList.add('over'); } });
document.addEventListener('dragleave', (e) => { const d = e.target.closest && e.target.closest('[data-hldrop]'); if (d) d.classList.remove('over'); });
document.addEventListener('drop', (e) => { const d = e.target.closest && e.target.closest('[data-hldrop]'); if (!d) return; e.preventDefault(); d.classList.remove('over'); const f = e.dataTransfer.files[0]; if (f) useFile(f); });
document.addEventListener('paste', (e) => { if (!document.querySelector('.hlm') || !CUR) return; const it = [...(e.clipboardData || {}).items || []].find((i) => i.type.startsWith('image/'));
  if (it) { e.preventDefault(); useFile(it.getAsFile()); } });
window.HLAY._test = { validate, parse, MODELS, overlay };
})();
