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

