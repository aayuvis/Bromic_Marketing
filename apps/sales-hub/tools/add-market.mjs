// Adds one market (one territory, country outlines from world-atlas 50m) to data.js without a full rebuild (owner, 9 Dec 2026:
// "add France"), and places that market's cities on its map with the same projection.
//   NODE_PATH=<dir with world-atlas, topojson-client, d3-geo> node tools/add-market.mjs fr "France & Monaco" 250,492 -5.2,42.2,8.4,51.2 [cities.json]
// ISO numeric ids or country names (Kosovo has no numeric id). The market must also be listed in build-data.mjs (MARKETS, ONE, CLIP, MKT) so a full rebuild keeps it.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const require = createRequire(path.join(process.env.NODE_PATH || '.', 'x.js'));
const { feature } = require('topojson-client'), d3 = require('d3-geo');
const HERE = path.dirname(fileURLToPath(import.meta.url)), FILE = path.join(HERE, '..', 'data.js');
const src = fs.readFileSync(FILE, 'utf8'), i = src.indexOf('window.SH = ');
globalThis.window = {}; await import(FILE + '?' + Date.now()); const SH = globalThis.window.SH;
const [id, name, isoS, clipS, citiesFile] = process.argv.slice(2), iso = isoS.split(','), cl = clipS.split(',').map(Number);
const world = require('world-atlas/countries-50m.json'), countries = feature(world, world.objects.countries).features;
const fs_ = countries.filter((f) => iso.includes(f.id) || iso.includes(f.properties.name)), W = 960, H = 600;
const proj = d3.geoMercator().fitExtent([[30, 30], [W - 30, H - 30]], { type: 'MultiPoint', coordinates: [[cl[0], cl[1]], [cl[2], cl[3]]] }).clipExtent([[0, 0], [W, H]]);
const p = d3.geoPath(proj).digits(0);
const bg = (() => { // neighbouring land for context, as build-data.mjs draws it
  proj.clipExtent(null); const pb = d3.geoPath(proj), inside = countries.filter((f) => { const b = pb.bounds(f); return isFinite(b[0][0]) && b[1][0] > 0 && b[0][0] < W && b[1][1] > 0 && b[0][1] < H; });
  proj.clipExtent([[0, 0], [W, H]]); const q = d3.geoPath(proj).digits(0);
  return inside.map((f) => (q.area(f) > 30 && q.area(f) < W * H * 0.8 ? q(f) : null)).filter(Boolean); })();
SH.maps[id] = { w: W, h: H, bg, shapes: fs_.map((f) => ({ id: f.id, n: f.properties.name, t: id, d: p(f) })) };
{ const mk = SH.markets.find((m) => m.id === id); if (!mk) SH.markets.push({ id, n: name, units: 'metric', terr: [[id, name]] }); else { mk.n = name; if (mk.terr.length === 1) mk.terr[0][1] = name; } }
if (citiesFile) for (const c of JSON.parse(fs.readFileSync(citiesFile, 'utf8'))) {
  const xy = proj([c.lon, c.lat]); const r = { ...c, m: id, t: id, x: Math.round(xy[0]), y: Math.round(xy[1]) };
  const k = SH.cities.findIndex((x) => x.id === r.id); if (k >= 0) SH.cities[k] = r; else SH.cities.push(r); }
fs.writeFileSync(FILE, src.slice(0, i) + 'window.SH = ' + JSON.stringify(SH) + ';\n');
console.log('data.js:', SH.markets.length, 'markets;', id, fs_.length, 'shapes;', SH.cities.filter((c) => c.m === id).map((c) => `${c.id}@${c.x},${c.y}`).join(' '));
