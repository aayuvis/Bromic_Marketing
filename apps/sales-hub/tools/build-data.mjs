// Builds apps/sales-hub/data.js: markets, territories, maps (Natural Earth, public domain; us-atlas, world-atlas)
// and the researched priority cities. Run from a folder that has d3-geo, topojson-client, us-atlas and world-atlas
// installed, with NE=<path to ne_50m_admin_1_states_provinces.geojson> and CITIES=<merged cities JSON>:
//   NE=… CITIES=… node apps/sales-hub/tools/build-data.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(path.join(process.cwd(), 'x.js'));
const d3 = require('d3-geo');
const topo = require('topojson-client');
const OUT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', 'data.js');

export const MARKETS = [
  { id: 'us', n: 'United States', units: 'imperial', terr: [['west', 'West'], ['central', 'Central'], ['northeast', 'Northeast'], ['southeast', 'Southeast']] },
  { id: 'ca', n: 'Canada', units: 'metric', terr: [['west', 'West'], ['east', 'East']] },
  { id: 'au', n: 'Australia', units: 'metric', terr: [['east', 'East'], ['southwest', 'South & West']] },
  { id: 'nz', n: 'New Zealand', units: 'metric', terr: [['nz', 'New Zealand']] },
  { id: 'jp', n: 'Japan', units: 'metric', terr: [['jp', 'Japan']] },
  { id: 'uk', n: 'United Kingdom', units: 'metric', terr: [['uk', 'United Kingdom']] },
  { id: 'bnl', n: 'Benelux', units: 'metric', terr: [['bnl', 'Benelux']] },
  { id: 'de', n: 'DACH', units: 'metric', terr: [['de', 'DACH']] },
  { id: 'it', n: 'Italy', units: 'metric', terr: [['it', 'Italy']] },
  { id: 'ne', n: 'Northern Europe', units: 'metric', terr: [['ne', 'Northern Europe']] },
  { id: 'fr', n: 'France & Monaco', units: 'metric', terr: [['fr', 'France & Monaco']] },
  { id: 'cee', n: 'Central & Eastern Europe', units: 'metric', terr: [['cee', 'Central & Eastern Europe']] },
];
const US_T = {
  west: 'AK HI WA OR CA NV ID UT AZ MT WY CO NM',
  central: 'ND SD NE KS OK TX MN IA MO AR LA WI IL MI IN OH',
  northeast: 'ME NH VT MA RI CT NY NJ PA DE MD DC',
  southeast: 'VA WV KY TN NC SC GA FL AL MS',
};
const CA_T = { west: 'BC AB SK MB YT NT NU', east: 'ON QC NB NS PE NL' };
const AU_T = { east: 'NS QL CT JB', southwest: 'VI SA TS WA NT' };
const FIPS = { '01': 'AL', '02': 'AK', '04': 'AZ', '05': 'AR', '06': 'CA', '08': 'CO', '09': 'CT', '10': 'DE', '11': 'DC', '12': 'FL', '13': 'GA', '15': 'HI', '16': 'ID', '17': 'IL', '18': 'IN', '19': 'IA', '20': 'KS', '21': 'KY', '22': 'LA', '23': 'ME', '24': 'MD', '25': 'MA', '26': 'MI', '27': 'MN', '28': 'MS', '29': 'MO', '30': 'MT', '31': 'NE', '32': 'NV', '33': 'NH', '34': 'NJ', '35': 'NM', '36': 'NY', '37': 'NC', '38': 'ND', '39': 'OH', '40': 'OK', '41': 'OR', '42': 'PA', '44': 'RI', '45': 'SC', '46': 'SD', '47': 'TN', '48': 'TX', '49': 'UT', '50': 'VT', '51': 'VA', '53': 'WA', '54': 'WV', '55': 'WI', '56': 'WY' };
const tOf = (map, code) => Object.keys(map).find((k) => map[k].split(' ').includes(code));
const W = 960, H = 600;
const maps = {};

// United States: us-atlas, pre-projected Albers (975 × 610); pins with the same projection
{
  const us = JSON.parse(fs.readFileSync(require.resolve('us-atlas/states-albers-10m.json')));
  const st = topo.feature(us, us.objects.states).features;
  const p = d3.geoPath().digits(1);
  const proj = d3.geoAlbersUsa().scale(1300).translate([487.5, 305]);
  maps.us = { w: 975, h: 610, shapes: st.map((f) => { const c = FIPS[f.id]; return { id: c, n: f.properties.name, t: tOf(US_T, c), d: p(f) }; }), pin: (lon, lat) => proj([lon, lat]) };
}
// Canada and Australia: Natural Earth 50m admin-1
const NE = JSON.parse(fs.readFileSync(process.env.NE));
const admin = (name) => NE.features.filter((f) => f.properties.admin === name);
const world = JSON.parse(fs.readFileSync(require.resolve('world-atlas/countries-50m.json')));
const countries = topo.feature(world, world.objects.countries).features;
const bg = (proj) => {
  // neighbouring land, lightly, for context: only what falls in the frame, clipped to it
  const keep = proj.clipExtent(); proj.clipExtent(null);
  const pb = d3.geoPath(proj), inside = countries.filter((f) => { const b = pb.bounds(f); return isFinite(b[0][0]) && b[1][0] > 0 && b[0][0] < W && b[1][1] > 0 && b[0][1] < H; });
  proj.clipExtent([[0, 0], [W, H]]);
  const p = d3.geoPath(proj).digits(0);
  const r = inside.map((f) => (p.area(f) > 30 && p.area(f) < W * H * 0.8 ? p(f) : null)).filter(Boolean);
  proj.clipExtent(keep);
  return r;
};
const fromAdmin = (id, name, T, proj) => {
  const fs_ = admin(name);
  proj.fitExtent([[20, 20], [W - 20, H - 20]], { type: 'FeatureCollection', features: fs_ });
  const p = d3.geoPath(proj).digits(0);
  maps[id] = { w: W, h: H, bg: bg(proj), shapes: fs_.map((f) => ({ id: f.properties.postal, n: f.properties.name, t: tOf(T, f.properties.postal), d: p(f) })), pin: (lon, lat) => proj([lon, lat]) };
};
fromAdmin('ca', 'Canada', CA_T, d3.geoConicConformal().parallels([49, 77]).rotate([96, 0]));
fromAdmin('au', 'Australia', AU_T, d3.geoConicEqualArea().parallels([-18, -36]).rotate([-134, 0]));
// One-territory markets: the country outlines (world-atlas, ISO numeric ids)
const ONE = { nz: ['554'], jp: ['392'], uk: ['826'], bnl: ['528', '056', '442'], de: ['276', '040', '756', '438'], it: ['380'], ne: ['752', '208', '578', '246'], fr: ['250', '492'], cee: ['616', '203', '703', '348', '642', '100', '688', '191', '705', '070', '499', '807', '008', '300'] };
const CLIP = { nz: [[165, -48], [179, -34]], bnl: [[2.4, 49.4], [7.3, 53.6]], ne: [[4, 54], [32, 71.5]], fr: [[-5.2, 42.2], [8.4, 51.2]], cee: [[12.5, 34.6], [30.5, 55]], de: [[5.5, 45.6], [17.3, 55.2]] }; // mainland views (no Svalbard, no Chathams)
for (const [id, ids] of Object.entries(ONE)) {
  const fs_ = countries.filter((f) => ids.includes(f.id));
  const proj = d3.geoMercator();
  const fit = CLIP[id] ? { type: 'MultiPoint', coordinates: CLIP[id] } : { type: 'FeatureCollection', features: fs_ };
  proj.fitExtent([[30, 30], [W - 30, H - 30]], fit);
  if (CLIP[id]) proj.clipExtent([[0, 0], [W, H]]);
  const p = d3.geoPath(proj).digits(0);
  maps[id] = { w: W, h: H, bg: bg(proj), shapes: fs_.map((f) => ({ id: f.id, n: f.properties.name, t: id, d: p(f) })), pin: (lon, lat) => proj([lon, lat]) };
}

// Cities
const cities = JSON.parse(fs.readFileSync(process.env.CITIES));
const TERR = { 'United States': { West: 'west', Central: 'central', Northeast: 'northeast', Southeast: 'southeast' }, Canada: { West: 'west', East: 'east' }, Australia: { East: 'east', 'South & West': 'southwest' } };
const MKT = { 'United States': 'us', USA: 'us', Canada: 'ca', Australia: 'au', 'New Zealand': 'nz', Japan: 'jp', 'United Kingdom': 'uk', UK: 'uk', Netherlands: 'bnl', Belgium: 'bnl', Luxembourg: 'bnl', Germany: 'de', Austria: 'de', Switzerland: 'de', Liechtenstein: 'de', Italy: 'it', Sweden: 'ne', Denmark: 'ne', Norway: 'ne', Finland: 'ne', France: 'fr', Monaco: 'fr', Poland: 'cee', Czechia: 'cee', 'Czech Republic': 'cee', Slovakia: 'cee', Hungary: 'cee', Romania: 'cee', Bulgaria: 'cee', Serbia: 'cee', Croatia: 'cee', Slovenia: 'cee', 'Bosnia and Herzegovina': 'cee', Montenegro: 'cee', 'North Macedonia': 'cee', Albania: 'cee', Greece: 'cee' };
const out = cities.map((c) => {
  const m = MKT[c.country]; if (!m) throw new Error('no market for ' + c.country);
  const t = TERR[c.country] ? TERR[c.country][c.territory] : MARKETS.find((x) => x.id === m).terr[0][0];
  if (!t) throw new Error('no territory for ' + c.city + ' ' + c.territory);
  const xy = maps[m].pin(c.lon, c.lat);
  return { ...c, m, t, x: xy ? Math.round(xy[0]) : null, y: xy ? Math.round(xy[1]) : null };
});
for (const k of Object.keys(maps)) delete maps[k].pin;
fs.writeFileSync(OUT, '// Sales Hub data: markets, territories (proposed), maps (Natural Earth / us-atlas / world-atlas, public domain)\n// and priority cities researched Dec 2026 from public sources. Generated by tools/build-data.mjs.\n'
  + 'window.SH = ' + JSON.stringify({ markets: MARKETS, maps, cities: out }) + ';\n');
console.log('wrote', OUT, (fs.statSync(OUT).size / 1024).toFixed(0) + ' KB', out.length, 'cities');
