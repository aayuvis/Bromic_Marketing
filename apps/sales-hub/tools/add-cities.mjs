// Adds researched cities to data.js without a full rebuild (owner, 8 Dec 2026: NZ deep dive, new regional cities).
// node tools/add-cities.mjs <cities.json>  — a JSON array of city records in data.js's shape (m, t, lat, lon...). A city already
// present is replaced. Its map position (x, y) is fitted from the same market's existing cities (least-squares affine on lon/lat).
// Run again after tools/build-data.mjs, which rebuilds data.js from its own city list.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), FILE = path.join(HERE, '..', 'data.js');
const src = fs.readFileSync(FILE, 'utf8'), i = src.indexOf('window.SH = ');
globalThis.window = {}; await import(FILE + '?' + Date.now()); const SH = globalThis.window.SH;
const add = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const solve = (A, b) => { // 3x3 normal equations
  const M = A.map((r, k) => [...r, b[k]]);
  for (let c = 0; c < 3; c++) { let p = c; for (let r = c + 1; r < 3; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < 3; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k < 4; k++) M[r][k] -= f * M[c][k]; } }
  return M.map((r, k) => r[3] / r[k]);
};
const fit = (pts, key) => { const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], b = [0, 0, 0];
  for (const p of pts) { const v = [p.lon, p.lat, 1]; for (let r = 0; r < 3; r++) { b[r] += v[r] * p[key]; for (let c = 0; c < 3; c++) A[r][c] += v[r] * v[c]; } }
  return solve(A, b); };
for (const c of add) {
  const base = SH.cities.filter((x) => x.m === c.m && x.x != null && !add.some((a) => a.id === x.id));
  if (base.length >= 3) { const fx = fit(base, 'x'), fy = fit(base, 'y'); c.x = Math.round(fx[0] * c.lon + fx[1] * c.lat + fx[2]); c.y = Math.round(fy[0] * c.lon + fy[1] * c.lat + fy[2]); }
  const k = SH.cities.findIndex((x) => x.id === c.id); if (k >= 0) SH.cities[k] = c; else SH.cities.push(c);
}
fs.writeFileSync(FILE, src.slice(0, i) + 'window.SH = ' + JSON.stringify(SH) + ';\n');
console.log('data.js:', SH.cities.length, 'cities; added/updated', add.map((c) => `${c.id}@${c.x},${c.y}`).join(' '));
