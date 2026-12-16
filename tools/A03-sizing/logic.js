// A03 "How many heaters?" — pure sizing logic. No DOM, no I/O: every number comes from `cfg` (config.json).
// Tested by test.mjs; inlined into index.html by tools/build-config.mjs.

const val = (a) => (a && typeof a === 'object' && 'value' in a ? a.value : a);

// The planner asks no cover question (owner, 29 Nov 2026: "assume covered and move on"): every space is sized as covered.
export const ENCLOSURE = 'covered';
export const CLIMATES = ['mild', 'cool', 'cold'];
export const FUELS = ['electric', 'gas', 'any'];
export const STYLES = ['built-in', 'freestanding', 'any'];
export const SHAPES = ['rect', 'l', 'u', 'narrow', 'round'];
// The walls around a roofed space (owner, 28 Nov 2026: the openness rule is a gas rule). Gas goes only in outdoor areas as its
// manual defines them: a roof with no more than two walls, or more walls with at least 25% of the total wall area fully open plus
// 30% of the rest (cfg.outdoor_rule). Electric radiant has no openness rule. The walls never change the count.
export const WALLS = ['two', 'open', 'closed'];
// Under the roof, two walls or fewer, or more walls that are open enough, is outdoors for gas.
export const gasOutdoor = (input) => input.walls !== 'closed';
export const THREE_PHASE = ['yes', 'no', 'unsure'];

// The space as rectangles (or a circle) in feet, top-left origin. Used for the area, the plan drawing and heater placement.
//   rect / narrow: length × width · l: main run + one arm down from its left end · u: back run + two arms down from both ends
//   round: diameter
export function shapeGeometry(i) {
  const L = i.length_ft, W = i.width_ft, aL = i.arm_l_ft, aW = i.arm_w_ft;
  if (i.shape === 'round') { const d = i.diameter_ft; return { rects: [], circle: { cx: d / 2, cy: d / 2, r: d / 2 }, bbox: { w: d, h: d }, area: round1(Math.PI * d * d / 4) }; }
  const rects = [{ x: 0, y: 0, w: L, h: W }];
  if (i.shape === 'l') rects.push({ x: 0, y: W, w: aW, h: aL });
  if (i.shape === 'u') rects.push({ x: 0, y: W, w: aW, h: aL }, { x: L - aW, y: W, w: aW, h: aL });
  const area = round1(rects.reduce((n, r) => n + r.w * r.h, 0));
  // For placing heaters, an L or U reads better as full-height columns at the arms plus the run between them,
  // so every arm gets its own heat.
  let parts = rects;
  if (i.shape === 'l') parts = [{ x: 0, y: 0, w: aW, h: W + aL }, { x: aW, y: 0, w: L - aW, h: W }];
  if (i.shape === 'u') parts = [{ x: 0, y: 0, w: aW, h: W + aL }, { x: aW, y: 0, w: L - 2 * aW, h: W }, { x: L - aW, y: 0, w: aW, h: W + aL }];
  parts = parts.filter((r) => r.w > 0 && r.h > 0);
  return { shape: i.shape, rects, parts, circle: null, bbox: { w: L, h: W + (i.shape === 'l' || i.shape === 'u' ? aL : 0) }, area };
}
const round1 = (n) => Math.round(n * 10) / 10;

// Heaters sit in even, symmetric layouts (owner, 16 Nov 2026: "why would we install heaters that are not symmetric").
//   recessed / ceiling: an exact grid of rows × columns, every row full, cells no longer than 2.5:1; when the count from the
//   area cannot sit that way, it is rounded up (at most +3) and the result says so.
//   wall (rectangles): matched pairs on the two long walls, facing in. A U's two arms always carry the same number.
//   A circle: an even ring (and a centre heater from seven up).
export const MOUNTS = ['recessed', 'ceiling', 'wall'];
const ASPECT_OK = Math.log(2.5);
function bestGrid(w, h, k) {
  let best = null;
  for (let r = 1; r <= k; r++) {
    if (k % r) continue;
    const c = k / r, dev = Math.abs(Math.log((w / c) / (h / r)));
    if (!best || dev < best.dev - 1e-9) best = { r, c, dev };
  }
  return best;
}
function gridCount(w, h, n) {
  if (n <= 2) return n;   // one or two heaters always sit on the centre line
  for (let k = n; k <= n + 3; k++) if (bestGrid(w, h, k).dev <= ASPECT_OK) return k;
  let b = n, bd = Infinity;
  for (let k = n; k <= n + 3; k++) { const d = bestGrid(w, h, k).dev; if (d < bd - 1e-9) { bd = d; b = k; } }
  return b;
}
function gridPts(q, k) {
  const g = bestGrid(q.w, q.h, k), pts = [];
  for (let i = 0; i < g.r; i++) for (let j = 0; j < g.c; j++) pts.push({ x: round1(q.x + q.w * (j + 0.5) / g.c), y: round1(q.y + q.h * (i + 0.5) / g.r) });
  return pts;
}
function partCounts(parts, n, shape) {
  if (parts.length === 1) return [gridCount(parts[0].w, parts[0].h, n)];
  const big = parts.reduce((bi, q, i) => (q.w * q.h > parts[bi].w * parts[bi].h ? i : bi), 0);
  let counts;
  if (n < parts.length) {
    counts = parts.map(() => 0);
    if (shape === 'u') { if (n === 1) counts[1] = 1; else { counts[0] = 1; counts[2] = 1; } } else counts[big] = n;
  } else {
    const total = parts.reduce((a, q) => a + q.w * q.h, 0);
    counts = parts.map((q) => Math.max(1, Math.round((q.w * q.h) / total * n)));
    if (shape === 'u') counts[0] = counts[2] = Math.max(counts[0], counts[2]);
    while (counts.reduce((a, b) => a + b, 0) < n) { if (shape === 'u' && big !== 1) { counts[0]++; counts[2]++; } else counts[big]++; }
  }
  counts = counts.map((c, i) => (c ? gridCount(parts[i].w, parts[i].h, c) : 0));
  if (shape === 'u') counts[0] = counts[2] = Math.max(counts[0], counts[2]);
  return counts;
}
function wallPts(q, n) {
  const k = n === 1 ? 1 : n + (n % 2), inset = Math.min(0.75, q.h / 6);
  if (k === 1) return [{ x: round1(q.x + q.w / 2), y: round1(q.y + inset) }];
  const m = k / 2, pts = [];
  for (const y of [q.y + inset, q.y + q.h - inset]) for (let j = 0; j < m; j++) pts.push({ x: round1(q.x + q.w * (j + 0.5) / m), y: round1(y), wall: true });
  return pts;
}
// Where n heaters (from the area) go; returns at least n points, in a symmetric layout.
export function placeHeaters(geom, n, mount = 'recessed') {
  if (!n || n < 1) return [];
  if (geom.circle) {
    const { cx, cy, r } = geom.circle;
    if (n === 1) return [{ x: cx, y: cy }];
    const centre = n >= 7 ? 1 : 0; const ring = n - centre; const rr = r * (ring <= 4 ? 0.5 : 0.62);
    const pts = Array.from({ length: ring }, (_, k) => ({ x: round1(cx + rr * Math.cos(-Math.PI / 2 + (2 * Math.PI * k) / ring)), y: round1(cy + rr * Math.sin(-Math.PI / 2 + (2 * Math.PI * k) / ring)) }));
    return centre ? [{ x: cx, y: cy }, ...pts] : pts;
  }
  const parts = geom.parts || geom.rects;
  if (mount === 'wall' && parts.length === 1) return wallPts(parts[0], n);
  const counts = partCounts(parts, n, geom.shape);
  return parts.flatMap((q, i) => (counts[i] ? gridPts(q, counts[i]) : []));
}
export const layoutCount = (geom, n, mount) => placeHeaters(geom, n, mount).length;

export function defaults(cfg) {
  return {
    shape: 'rect', length_ft: 20, width_ft: 12, arm_l_ft: 10, arm_w_ft: 8, diameter_ft: 16, family: 'any', variant: 'auto',
    walls: 'two', climate: 'cool', mount: 'recessed', mount_height_ft: val(cfg.mounting.default_height_ft), fuel: 'any', style: 'any',
    three_phase: 'unsure',
  };
}

// Clean and range-check raw form values. Returns {input, errors}.
export function normalise(raw, cfg) {
  const errors = {};
  const num = (k) => Number(String(raw[k] ?? '').replace(',', '.'));
  const min = val(cfg.limits.min_side_ft), max = val(cfg.limits.max_side_ft);
  const fam = (cfg.families || []).find((f) => f.id === raw.family);
  const input = {
    shape: SHAPES.includes(raw.shape) ? raw.shape : 'rect',
    family: fam ? fam.id : 'any',
    variant: 'auto',
    length_ft: num('length_ft'),
    width_ft: num('width_ft'),
    arm_l_ft: num('arm_l_ft'), arm_w_ft: num('arm_w_ft'), diameter_ft: num('diameter_ft'),
    enclosure: ENCLOSURE,
    // an older saved input carried open_30 (the 2021 perimeter question); "no" reads as mostly closed
    walls: WALLS.includes(raw.walls) ? raw.walls : raw.open_30 === false || raw.open_30 === 'no' ? 'closed' : 'two',
    climate: CLIMATES.includes(raw.climate) ? raw.climate : 'cool',
    mount: MOUNTS.includes(raw.mount) ? raw.mount : 'recessed',
    mount_height_ft: num('mount_height_ft'),
    fuel: FUELS.includes(raw.fuel) ? raw.fuel : 'any',
    style: STYLES.includes(raw.style) ? raw.style : 'any',
    three_phase: THREE_PHASE.includes(raw.three_phase) ? raw.three_phase : 'unsure',
  };
  // a chosen heater family sets the fuel and style; a chosen output (variant) must be one of that family's models
  if (fam && fam.id !== 'any') {
    input.fuel = fam.fuel; input.style = fam.style;
    if ((cfg.products || []).some((p) => p.id === raw.variant && p.family === fam.id)) input.variant = raw.variant;
  }
  const need = input.shape === 'round' ? ['diameter_ft'] : input.shape === 'l' || input.shape === 'u' ? ['length_ft', 'width_ft', 'arm_l_ft', 'arm_w_ft'] : ['length_ft', 'width_ft'];
  for (const k of need) {
    if (!Number.isFinite(input[k]) || input[k] < min || input[k] > max) errors[k] = `Enter a number from ${min} to ${max} ft.`;
  }
  if (!errors.arm_w_ft && (input.shape === 'l' || input.shape === 'u') && input.arm_w_ft > (input.shape === 'u' ? input.length_ft / 2 : input.length_ft)) errors.arm_w_ft = input.shape === 'u' ? 'Each arm must be narrower than half the length.' : 'The arm must be narrower than the length.';
  const hMax = val(cfg.mounting.max_height_input_ft) || 30;
  if (input.style !== 'freestanding' && (!Number.isFinite(input.mount_height_ft) || input.mount_height_ft < 5 || input.mount_height_ft > hMax)) {
    errors.mount_height_ft = `Enter a height from 5 to ${hMax} ft.`;
  }
  return { input, errors };
}

export function heightFactor(heightFt, cfg) {
  const bands = val(cfg.mounting.height_bands);
  for (const b of bands) if (heightFt <= b.up_to_ft) return b.factor;
  return bands[bands.length - 1].factor;
}

// The coverage one heater gives in this space, after every derate.
export function effectiveCoverage(nominal, factors) {
  return nominal * factors.enclosure * factors.climate * factors.height * factors.layout;
}

export function heaterCount(areaFt2, effective) {
  if (!(effective > 0)) return null;
  return Math.max(1, Math.ceil(areaFt2 / effective - 1e-9));
}

// The fewest controllers that give `channels` channels, from the sizes made (e.g. [1, 2, 5]); ties go to the fewest spare
// channels. Without three-phase power the three-phase-only sizes (the 5-channel) are left out.
//   7 channels: three-phase → 5 + 2; single-phase → 2 + 2 + 2 + 1.   20 channels: 4 × 5, or 10 × 2.
export function controllerMix(channels, sizes, threePhase = true, threePhaseOnly = []) {
  if (!(channels > 0)) return [];
  const use = sizes.filter((s) => threePhase || !threePhaseOnly.includes(s)).sort((a, b) => b - a);
  if (!use.length) return null;
  let best = null;
  const walk = (i, left, picked, n) => {
    if (best && n > best.n) return;
    if (i === use.length) {
      if (left > 0) return;
      const spare = -left;
      if (!best || n < best.n || (n === best.n && spare < best.spare)) best = { n, spare, picked: picked.slice() };
      return;
    }
    const s = use[i], most = Math.ceil(Math.max(0, left) / s);
    for (let k = most; k >= 0; k--) { picked[i] = k; walk(i + 1, left - k * s, picked, n + k); }
    picked[i] = 0;
  };
  walk(0, channels, use.map(() => 0), 0);
  return best ? use.map((s, i) => ({ channels: s, qty: best.picked[i] })).filter((x) => x.qty > 0) : null;
}

// Heaters a controller channel takes: up to max_kw_per_channel of heaters (bromic.com: two 2300 W Platinum on one 6 kW channel),
// one Eclipse a channel, up to 10 gas heaters a channel. A heater with no confirmed wattage takes a channel of its own.
export function heatersPerChannel(spec, watts) {
  const kw = spec.max_kw_per_channel ? val(spec.max_kw_per_channel) : null;
  if (kw && watts) return Math.max(1, Math.floor(kw * 1000 / watts + 1e-9));
  return val(spec.max_heaters_per_controller) || 1;
}

// Controls for `count` heaters of one family: controllers counted (not channels), and the app. Controls are always part of the
// recommendation. No manual switches are recommended (owner, 29 Nov 2026).
export function controlsBundle(controlsKey, count, cfg, watts = null, threePhase = 'unsure') {
  const spec = cfg.controls[controlsKey];
  const base = { app_note: cfg.controls.app_note, integration_note: cfg.controls.integration_note };
  if (!spec.channel_sizes) {
    const items = spec.items.map((it) => ({ name: it.name, qty: it.per === 'heater' ? count : 1, per: it.per }));
    return { ...base, channels: null, options: [], items, asks_three_phase: false, capacity_verified: true };
  }
  const per = heatersPerChannel(spec, watts);
  const channels = Math.ceil(count / per);
  const sizes = val(spec.channel_sizes), only = val(spec.three_phase_only) || [];
  const option = (tp) => {
    const mix = controllerMix(channels, sizes, tp, only);
    const lines = mix.map((m) => ({
      name: `${spec.controller}, ${m.channels}-channel${only.includes(m.channels) ? ' (three-phase)' : ''}`,
      qty: m.qty, per: 'controller', channels: m.channels,
    }));
    return { three_phase: tp, controllers: lines, total: mix.reduce((a, m) => a + m.qty, 0), spare: mix.reduce((a, m) => a + m.qty * m.channels, 0) - channels };
  };
  const yes = option(true), no = option(false);
  const same = JSON.stringify(yes.controllers) === JSON.stringify(no.controllers);
  const options = same ? [{ ...no, three_phase: null }] : threePhase === 'yes' ? [yes] : threePhase === 'no' ? [no] : [yes, no];
  const app = spec.items.map((it) => ({ name: it.name, qty: 1, per: it.per }));
  return {
    ...base, channels, per_channel: per, options, controller_note: spec.controller_note,
    items: [...options[0].controllers, ...app], alt: options[1] ? options[1].controllers : null,
    asks_three_phase: !same,
    capacity_verified: !!(spec.max_kw_per_channel ? watts : val(spec.max_heaters_per_controller)),
  };
}

// How this heater would be mounted for the chosen mount: recessed by default; a heater that cannot recess goes on the ceiling.
export function mountFor(p, input) {
  if (p.style === 'freestanding') return 'freestanding';
  const m = p.mounts || ['ceiling', 'wall'];
  if (m.includes('pole')) return 'pole';
  return m.includes(input.mount) ? input.mount : 'ceiling';
}

export function heightRange(p, cfg) {
  const h = p.heights && cfg.heights && cfg.heights[p.heights];
  return h ? { min: val(h.min_ft), max: val(h.max_ft) } : null;
}
const ftIn = (inches) => (inches % 12 ? `${inches} in` : `${inches / 12} ft`);

// Where the heater itself sits for a ceiling (or wall) height, and the pole that brings it into its recommended range.
// Pole lengths only from cfg.poles (Bromic sources); a model no Bromic pole can bring into range is not offered at that height.
export function mountPlan(p, input, cfg) {
  if (p.style === 'freestanding') return { mount: 'freestanding', heater_ft: null, pole: null };
  let mount = mountFor(p, input);
  const H = input.mount_height_ft, range = heightRange(p, cfg);
  if (!range) return { mount, heater_ft: H, pole: null };
  const pc = (cfg.poles || {})[p.poles] || null;
  const lengths = pc ? (val(pc.lengths_in) || []).slice().sort((a, b) => a - b) : [];
  const out = { mount, heater_ft: H, pole: null, range };
  if (mount === 'wall') {
    if (H > range.max) { out.heater_ft = range.max; out.note = `On the wall at ${range.max} ft, the top of its recommended ${range.min}–${range.max} ft.`; }
    return out;
  }
  if (mount === 'recessed') {
    if (H <= range.max) return out;
    mount = out.mount = 'ceiling';
    out.note = `Above ${range.max} ft it is not recessed: it hangs on a pole to sit within its recommended ${range.min}–${range.max} ft.`;
  }
  if (!(pc && pc.always) && H <= range.max) return out;
  const cand = lengths.map((len) => ({ len, h: Math.round((H - len / 12) * 100) / 100 }));
  const inRange = cand.filter((c) => c.h >= range.min - 1e-9 && c.h <= range.max + 1e-9);
  const top = lengths.length ? range.max + lengths[lengths.length - 1] / 12 : range.max;
  let pick = null;
  if (inRange.length) pick = inRange.find((c) => c.len === pc.included_in) || inRange[0];
  else if (cand.length && H <= top + 1e-9) {
    const ok = cand.filter((c) => c.h >= range.min - 1e-9);
    pick = ok.length ? ok[ok.length - 1] : cand[0];   // the longest pole that keeps it at or above the minimum
    out.note = pick.h > range.max ? `On the longest pole that keeps it above ${range.min} ft, it sits at ${pick.h} ft, a little above its recommended ${range.min}–${range.max} ft.`
      : `At ${pick.h} ft it sits below its recommended ${range.min}–${range.max} ft.`;
  } else {
    const nm = p.name.replace(/^Tungsten Smart-Heat Electric /, 'Tungsten ').replace(/^Platinum Smart-Heat Electric /, 'Platinum ').replace(/ \(pole mount\)$/, '').replace(/(\d)000W$/, '$1 kW');
    out.excluded = lengths.length
      ? `Above ${+top.toFixed(2)} ft, ${nm} needs a pole longer than Bromic offers – choose a lower ceiling or a freestanding option.`
      : `Above ${range.max} ft, ${nm} needs a suspension pole Bromic has not yet confirmed for it – choose a lower ceiling, another model or a freestanding option.`;
    out.pole_verify = pc && pc.lengths_in && pc.lengths_in.verify;
    return out;
  }
  out.heater_ft = pick.h;
  out.pole = { len_in: pick.len, name: `${pc.name}, ${ftIn(pick.len)}${pc.twin_in === pick.len ? ' twin' : ''}`, included: pc.included_in === pick.len, twin: pc.twin_in === pick.len, verify: pc.lengths_in.verify || null };
  return out;
}

// The recess kit a recessed heater needs, one per heater (owner, 29 Nov 2026: "No recess kits in BOM when mounting is recessed").
// From cfg.recess_kits by family; a heater that is not recessed (wall, ceiling, pole, gas, Eclipse) gets none.
export function recessKit(p, mount, count, cfg) {
  if (mount !== 'recessed' || !(count > 0)) return null;
  const k = (cfg.recess_kits || {})[p.family];
  if (!k) return null;
  const inches = val(k.cavity_in), w = val(p.watts);
  return {
    name: k.name, qty: count, per: 'recess', image: k.image || null,
    size: k.per_size && w ? `for the ${w} W heater` : null,
    cavity_in: inches, cavity_mm: k.cavity_mm,
    cavity: `Needs a ${inches} in (${k.cavity_mm} mm) ceiling cavity`,
    note: k.note || null, alt: k.alt || null,
    verify: [k.cavity_in && k.cavity_in.verify, k.verify].filter(Boolean),
  };
}

function matches(p, input) {
  if (input.family && input.family !== 'any') return p.family === input.family && (input.variant === 'auto' || p.id === input.variant);
  return (input.fuel === 'any' || p.fuel === input.fuel) && (input.style === 'any' || p.style === input.style);
}

export function size(rawInput, cfg) {
  const { input, errors } = normalise(rawInput, cfg);
  if (Object.keys(errors).length) return { ok: false, errors, input };

  const geom = shapeGeometry(input);
  const area = geom.area;
  const warnings = [], notes = [];
  const rule = cfg.outdoor_rule;
  const outdoor = gasOutdoor(input);   // outdoors as the gas manual defines it; electric needs no such test
  const gasOnly = input.fuel === 'gas';
  const words = ['no', 'one', 'two', 'three', 'four'], walls = val(rule.gas_max_walls_under_roof);
  const gasRule = `under a roof with more than ${words[walls] || walls} walls, gas needs at least ${val(rule.gas_min_open_wall_pct)}% of the total wall area fully open, plus ${val(rule.gas_rest_open_pct)}% of the rest`;
  if (!outdoor && gasOnly) {
    return {
      ok: true, input, area, geom, outdoor: false, blocked: true, options: [], recommended: null, warnings: [], notes: [], placement: [],
      message: `Gas heaters are for outdoor areas only: ${gasRule}. This space is more closed than that, so choose electric radiant heat or talk to the Bromic design team.`,
    };
  }
  if (!outdoor && input.fuel === 'any') warnings.push(`Gas heaters are left out: ${gasRule}. Electric radiant heat has no openness rule.`);
  if (input.fuel === 'electric' || !outdoor) notes.push(rule.electric_note);

  const builtIn = input.style !== 'freestanding';
  const factors = {
    enclosure: val(cfg.enclosure[ENCLOSURE].factor),
    climate: val(cfg.climate[input.climate].factor),
    height: 1,
    layout: val(cfg.layout.overlap_factor),
  };
  const minCeilFt = val(cfg.mounting.min_ceiling_mount_in) / 12;
  const minWallFt = val(cfg.mounting.min_wall_mount_in) / 12;
  if (builtIn && input.mount_height_ft < minCeilFt) {
    warnings.push(input.mount_height_ft < minWallFt
      ? `A mount height of ${input.mount_height_ft} ft is below Bromic's 2021 guidance for both wall mounts (${minWallFt} ft) and ceiling mounts (${minCeilFt} ft). A freestanding heater may suit better.`
      : `At ${input.mount_height_ft} ft, a ceiling mount is below Bromic's 2021 guidance of ${minCeilFt} ft; a wall mount (from ${minWallFt} ft) may work. Minimums vary with output.`);
  }
  if (area > val(cfg.limits.large_space_ft2)) {
    warnings.push(`At ${area} ft², this is a large space. Use the result as a starting point and let the design team lay it out.`);
  }

  const options = [];
  for (const p of cfg.products.filter((x) => matches(x, input) && (outdoor || x.fuel !== 'gas'))) {
    const cov = val(p.coverage_ft2);
    const plan = mountPlan(p, input, cfg);
    const hf = p.style === 'built-in' && plan.heater_ft != null ? heightFactor(plan.heater_ft, cfg) : 1;
    const f = { ...factors, height: hf };
    const opt = { id: p.id, family: p.family, name: p.name, fuel: p.fuel, style: p.style, status: p.status, launch: p.launch || null, size_label: p.size_label || null, watts: val(p.watts) ?? null };
    opt.mount = plan.mount; opt.heater_ft = plan.heater_ft; opt.pole = plan.pole; opt.range = plan.range || null;
    if (plan.note) opt.mount_note = plan.note;
    opt.mount_matches = opt.mount === input.mount;   // the chosen mount (recessed by default) leads the ranking
    if (plan.excluded) {
      opt.count = null; opt.excluded = plan.excluded; opt.pole_verify = plan.pole_verify || null; opt.height_factor = hf;
    } else if (p.status === 'unverified' || cov == null) {
      opt.count = null;
      opt.note = 'Coverage not yet confirmed. The Bromic design team sizes this model.';
    } else {
      opt.coverage_nominal = cov;
      opt.coverage_effective = Math.round(effectiveCoverage(cov, f) * 10) / 10;
      opt.height_factor = hf;
      opt.count = heaterCount(area, effectiveCoverage(cov, f));
      // A freestanding heater warms four seats at most (guests block its heat); seats = area ÷ ft² a seat.
      if (p.style === 'freestanding' && cfg.seating) {
        const bySeats = Math.ceil(area / val(cfg.seating.ft2_per_seat) / val(cfg.seating.freestanding_max_seats) - 1e-9);
        if (bySeats > opt.count) { opt.count = bySeats; opt.sized_by = 'seats'; }
      }
      const lc = layoutCount(geom, opt.count, opt.mount);
      if (lc > opt.count) { opt.count_area = opt.count; opt.count = lc; }
      const w = val(p.watts);
      opt.load_kw = w ? Math.round(opt.count * w / 100) / 10 : null;
      opt.btu_each = val(p.btu) ?? null;
    }
    const n = opt.count ?? 1;
    opt.controls = controlsBundle(p.controls, n, cfg, val(p.watts) ?? null, input.three_phase);
    if (opt.count && !opt.excluded) opt.recess_item = recessKit(p, opt.mount, opt.count, cfg);
    if (opt.pole && opt.count) opt.pole_item = { name: opt.pole.name + (opt.pole.included ? ' (in the box)' : ''), qty: opt.count, verify: opt.pole.verify };
    if (!range(p, cfg) && p.style === 'built-in' && input.mount_height_ft > val(cfg.mounting.max_recommended_ft)) {
      opt.mount_note = `At ${input.mount_height_ft} ft, ask about a suspension pole to bring heaters down to an effective height.`;
    }
    options.push(opt);
  }

  const rank = { current: 0, 'coming-soon': 1, unverified: 2 };
  options.sort((a, b) => (!!a.excluded - !!b.excluded) || rank[a.status] - rank[b.status]
    || (b.mount_matches - a.mount_matches)
    || (a.count ?? 1e9) - (b.count ?? 1e9)
    || (a.coverage_effective ?? 0) - (b.coverage_effective ?? 0));
  // Same count: the smaller heater first, so the lead option is the closest fit. A model chosen by name that has not launched yet
  // (Classic, January 2027) is still sized and shown with its launch date.
  const usable = (o) => o.count != null && !o.excluded;
  const recommended = options.find((o) => o.status === 'current' && usable(o))
    || (input.family !== 'any' ? options.find((o) => o.status === 'coming-soon' && usable(o)) : null) || null;
  if (recommended && recommended.mount_note && !recommended.pole) warnings.push(recommended.mount_note);
  const excluded = options.filter((o) => o.excluded);
  const message = recommended ? null
    : excluded.length && excluded.length === options.length ? excluded.reduce((a, o) => ((o.range || {}).max > (a.range || {}).max ? o : a)).excluded
    : 'No current model with confirmed coverage matches this preference yet. The Bromic design team will size it for you.';

  return {
    ok: true, input, area, geom, outdoor, blocked: false, notes, factors: { ...factors, height: recommended ? recommended.height_factor ?? 1 : 1 }, options, recommended, warnings,
    excluded: excluded.map((o) => o.excluded),
    placement: recommended ? placeHeaters(geom, recommended.count, recommended.mount) : [],
    radius_ft: recommended && recommended.coverage_effective ? Math.round(Math.sqrt(recommended.coverage_effective / Math.PI) * 10) / 10 : null,
    message,
  };
}
const range = (p, cfg) => heightRange(p, cfg);
