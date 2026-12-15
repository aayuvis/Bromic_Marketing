#!/usr/bin/env node
// BD Hub · heater layouts on file (owner, 15 Dec 2026, phase 5).
//   node apps/sales-hub/tools/build-layouts.mjs [--from <dir of <id>.json + <id>.jpg>]
// --from imports a batch: every layout that passes the checks below is copied to apps/sales-hub/research/layouts/<id>.json and its
// drawing re-encoded (at most 1000 px, JPEG) to apps/sales-hub/layouts/<id>.jpg. Then (always) every research/layouts/*.json is checked
// again and written, lean, to apps/sales-hub/layouts.js (window.LAYOUTS, loaded by layout.js on a lead report) and
// apps/sales-hub/layouts-ids.js (window.LAYOUT_IDS, for the Layout chip and the "Has heater layout" filter). Re-runnable: drop more in, run again.
// A layout is skipped (and listed) when its id is not a pipeline project, a zone's count is not its number of heaters, a point lies outside
// 0–1, a model is not one the Hub can size from data/product-facts.json (or its coverage differs), a zone has no Affinity controller and the
// Bromic Smart-Heat app (an Eclipse zone: the Affinity Eclipse controller), the controls mention a switch, or the drawing is missing.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HUB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RES = path.join(HUB, 'research', 'layouts'), IMG = path.join(HUB, 'layouts');
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };

// Coverage in ft² from data/product-facts.json: Series II (owner, 28 Nov 2026) 65/100/130/160 for 2/3/4/6 kW, Coastal 4 and 6 kW only;
// Platinum Electric 65/108/143 for 2300/3400/4500 W (bromic.com spec table); Eclipse 121; Tungsten Freestanding Gas 215.
const MODELS = {};
for (const [w, c] of [[2000, 65], [3000, 100], [4000, 130], [6000, 160]]) { MODELS[`Tungsten Smart-Heat Electric Series II ${w}W`] = [c, 'tungsten']; MODELS[`Tungsten Smart-Heat Electric ${w}W`] = [c, 'tungsten']; }
for (const [w, c] of [[4000, 130], [6000, 160]]) MODELS[`Tungsten Smart-Heat Electric Series II Coastal ${w}W`] = [c, 'tungsten'];
for (const [w, c] of [[2300, 65], [3400, 108], [4500, 143]]) MODELS[`Platinum Smart-Heat Electric ${w}W`] = [c, 'platinum'];
MODELS['Eclipse Smart-Heat Electric'] = [121, 'eclipse'];
MODELS['Tungsten Smart-Heat Freestanding Gas'] = [215, 'gasff'];

// the pipeline's own ids (pipe/index.js)
const box = {}; new Function('window', fs.readFileSync(path.join(HUB, 'pipe', 'index.js'), 'utf8'))(box);
const IDS = new Set(box.PIPE_INDEX.p.map((r) => r[0]));

const in01 = (v) => typeof v === 'number' && isFinite(v) && v >= 0 && v <= 1;
function check(j) {
  if (!j || typeof j.id !== 'string') return 'no id';
  if (!IDS.has(j.id)) return 'not a pipeline project';
  if (!Array.isArray(j.zones) || !j.zones.length) return 'no zones';
  for (const [i, z] of j.zones.entries()) {
    const n = `zone ${i + 1}`;
    if (!Array.isArray(z.polygon) || z.polygon.length < 3 || !z.polygon.every((p) => Array.isArray(p) && in01(p[0]) && in01(p[1]))) return `${n}: outline outside 0–1`;
    if (!Array.isArray(z.heaters) || z.count !== z.heaters.length) return `${n}: count ${z.count} ≠ ${Array.isArray(z.heaters) ? z.heaters.length : 0} heaters`;
    if (!z.heaters.every((h) => h && in01(h.x) && in01(h.y))) return `${n}: a heater outside 0–1`;
    const M = MODELS[z.model]; if (!M) return `${n}: "${z.model}" is not a model the Hub can size`;
    if (z.coverage_ft2 !== M[0]) return `${n}: coverage ${z.coverage_ft2} ft² is not Bromic's ${M[0]} for ${z.model}`;
    const c = String(z.controls || '');
    if (/switch/i.test(c)) return `${n}: controls mention a switch`;
    if (!/Affinity/.test(c) || !/Smart-Heat app/.test(c)) return `${n}: no Affinity controller and Smart-Heat app`;
    if (M[1] === 'eclipse' && !/Eclipse/.test(c)) return `${n}: an Eclipse zone without the Affinity Eclipse controller`;
  }
  if (/\b(wall|manual|light) switch/i.test(String(j.notes || ''))) return 'notes recommend a switch';
  if (j.scale_known === true && !(j.image_width_ft > 0)) return 'scale known without a width';
  return '';
}
// JPEG size from the SOF marker (no dependency)
function jpgSize(f) {
  const b = fs.readFileSync(f); let i = 2;
  while (i < b.length) { if (b[i] !== 0xFF) { i++; continue; } const m = b[i + 1], L = b.readUInt16BE(i + 2);
    if (m >= 0xC0 && m <= 0xCF && ![0xC4, 0xC8, 0xCC].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + L; }
  return null;
}
let hasConvert = true; try { execFileSync('convert', ['-version'], { stdio: 'ignore' }); } catch { hasConvert = false; }
function putImage(src, dst) {
  if (fs.existsSync(dst) && fs.statSync(dst).mtimeMs >= fs.statSync(src).mtimeMs) return;
  if (hasConvert) {
    const tmp = dst + '.tmp.jpg';
    execFileSync('convert', [src + '[0]', '-auto-orient', '-resize', '1000x1000>', '-strip', '-interlace', 'JPEG', '-sampling-factor', '4:2:0', '-quality', '66', tmp]);
    if (fs.statSync(tmp).size < fs.statSync(src).size) { fs.renameSync(tmp, dst); return; } fs.rmSync(tmp);
  }
  fs.copyFileSync(src, dst);
}

fs.mkdirSync(RES, { recursive: true }); fs.mkdirSync(IMG, { recursive: true });
const skipped = [];
const from = arg('--from');
if (from) {
  let n = 0;
  for (const f of fs.readdirSync(from).filter((x) => x.endsWith('.json')).sort()) {
    let j; try { j = JSON.parse(fs.readFileSync(path.join(from, f), 'utf8')); } catch (e) { skipped.push([f, 'not valid JSON']); continue; }
    const why = check(j); if (why) { skipped.push([j.id || f, why]); continue; }
    const src = path.join(from, path.basename(String(j.image || j.id + '.jpg')));
    if (!fs.existsSync(src) || !jpgSize(src)) { skipped.push([j.id, 'no JPEG drawing']); continue; }
    putImage(src, path.join(IMG, j.id + '.jpg'));
    fs.writeFileSync(path.join(RES, j.id + '.json'), JSON.stringify(j, null, 1) + '\n'); n++;
  }
  console.log(`imported ${n} from ${from}`);
}

const r3 = (v) => Math.round(v * 1000) / 1000;
const L = {}, seen = new Set();
for (const f of fs.readdirSync(RES).filter((x) => x.endsWith('.json')).sort()) {
  let j; try { j = JSON.parse(fs.readFileSync(path.join(RES, f), 'utf8')); } catch { if (!from) skipped.push([f, 'not valid JSON']); continue; }
  const why = check(j); if (why) { if (!from) skipped.push([j.id || f, why]); continue; }
  const im = path.join(IMG, j.id + '.jpg'), wh = fs.existsSync(im) && jpgSize(im);
  if (!wh) { skipped.push([j.id, 'no drawing in layouts/']); continue; }
  const scale = j.scale_known === true;
  const zones = j.zones.map((z) => ({
    label: String(z.label || '').slice(0, 120), poly: z.polygon.map(([x, y]) => [r3(x), r3(y)]),
    area: typeof z.area_ft2 === 'number' ? Math.round(z.area_ft2) : null, basis: z.area_basis || '', cover: z.cover || '',
    model: z.model, kind: MODELS[z.model][1], cov: z.coverage_ft2, count: z.count, calc: z.calc || '', mount: z.mount || '',
    h: z.heaters.map((h) => (+h.angle_deg ? [r3(h.x), r3(h.y), Math.round(+h.angle_deg)] : [r3(h.x), r3(h.y)])), ctl: z.controls,
    ...(z.seats ? { seats: z.seats } : {}),
  }));
  L[j.id] = { img: `layouts/${j.id}.jpg`, w: wh[0], h: wh[1], kind: j.image_kind || '', scale,
    ...(scale ? { wft: j.image_width_ft, hft: j.image_height_ft || null } : {}), climate: j.climate || '', zones,
    total: zones.reduce((a, z) => a + z.count, 0), conf: j.confidence || '', notes: String(j.notes || ''),
    src: { url: j.image_source_url || '', page: j.image_page_url || '', credit: j.image_credit || '' } };
  seen.add(j.id);
}
// drawings no layout uses any more are not shipped
let orphans = 0, bytes = 0;
for (const f of fs.readdirSync(IMG)) { const id = f.replace(/\.jpg$/, ''); if (!seen.has(id)) { fs.rmSync(path.join(IMG, f)); orphans++; } else bytes += fs.statSync(path.join(IMG, f)).size; }
const ids = Object.keys(L).sort();
const head = '// Generated by apps/sales-hub/tools/build-layouts.mjs from research/layouts/*.json. Do not edit. Not reviewed.\n';
fs.writeFileSync(path.join(HUB, 'layouts.js'), head + 'window.LAYOUTS = ' + JSON.stringify(L) + ';\n');
fs.writeFileSync(path.join(HUB, 'layouts-ids.js'), head + 'window.LAYOUT_IDS = ' + JSON.stringify(ids) + ';\n');
const kb = (f) => Math.round(fs.statSync(path.join(HUB, f)).size / 1024);
console.log(`layouts: ${ids.length} written · ${ids.reduce((a, i) => a + L[i].total, 0)} heaters · ${ids.filter((i) => L[i].scale).length} to scale`);
console.log(`layouts.js ${kb('layouts.js')} KB · layouts-ids.js ${kb('layouts-ids.js')} KB · drawings ${(bytes / 1048576).toFixed(1)} MB${orphans ? ` · ${orphans} unused drawings removed` : ''}`);
if (skipped.length) { console.log(`skipped ${skipped.length}:`); for (const [id, why] of skipped) console.log(`  ${id}: ${why}`); }
