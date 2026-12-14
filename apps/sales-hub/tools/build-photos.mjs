// Writes apps/sales-hub/photos.js (window.BPH): Bromic-sourced photographs from images/library/manifest.json, grouped by the
// BD Hub's project categories, for page headers, cards and the lead report's example image. Bromic's own sources only (bromic.com,
// the Lookbook, the Planning Guide, Trends, the marine presentation, owner-supplied Bromic photography): never generated (g-) or
// third-party web finds (v-). Every photo shown is captioned or titled "Example Bromic installation".
// Run: node apps/sales-hub/tools/build-photos.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../..');
const L = JSON.parse(fs.readFileSync(path.join(root, 'images/library/manifest.json'), 'utf8'));
const OK_PREFIX = /^(w|l|p|t|d|t2|m)-/, OK_STATUS = new Set(['approved-source', 'site-source', 'owner-supplied']);
const NOT_A_SCENE = /detail|close|cut-out|render|drawing|diagram|screenshot|app |app$|collage|mock-up|plan$|studio|controller|clearance|bracket|cleaning|install|line drawing|product/i;
const ok = (x) => OK_PREFIX.test(x.id) && OK_STATUS.has(x.status) && !NOT_A_SCENE.test(x.setting || '') && x.w >= 900 && (x.orientation || '') === 'landscape'
  && fs.existsSync(path.join(root, x.file)) && x.thumb && fs.existsSync(path.join(root, x.thumb));
const RULES = [
  ['marine', /yacht|cruise|ship|marine|marina/i],
  ['ski', /mountain|alpine|ski|chalet|lodge/i],
  ['W', /workplace|office|amenity|campus/i],
  ['C', /golf|club/i],
  ['V', /venue|event|shopping|food hall|winery|vineyard/i],
  ['H', /hotel|resort|loggia/i],
  ['R', /restaurant|bar|pub|cafe|bistro|brew|dining terrace|wine/i],
  ['P', /rooftop|apartment|courtyard|street|plaza|laneway|atrium/i],
  ['res', /home|house|residential|backyard|porch|veranda|verandah|patio|pool|garden|deck|alfresco|kitchen|terrace|pergola|pavilion|lounge/i],
];
const out = {}; const alt = {};
for (const x of L) {
  if (!ok(x)) continue;
  const s = `${x.setting} ${x.alt || ''}`;
  const r = RULES.find(([, re]) => re.test(x.setting || '')) || RULES.find(([, re]) => re.test(s));
  if (!r) continue;
  if (!/heater|tungsten|platinum|eclipse/i.test(x.alt || '')) continue; // captioned as an installation, so a heater must be in the picture
  (out[r[0]] ||= []).push(x.id);
  alt[x.id] = [x.file.replace(/^images\/library\//, ''), x.thumb.replace(/^images\/library\//, ''), (x.alt || '').slice(0, 140)];
}
for (const k of Object.keys(out)) out[k].sort();
// Fallbacks: a category without enough Bromic photography borrows the nearest one.
const FB = { S: 'H', ret: 'R', L: 'res', M: 'res', V: 'R', W: 'P', C: 'R', ski: 'H', P: 'R', marine: 'res' };
const body = `// Written by tools/build-photos.mjs from images/library/manifest.json. Bromic-sourced photographs only. Do not edit by hand.
window.BPH = ${JSON.stringify({ base: '../../images/library/', cat: out, fb: FB, img: alt })};
`;
fs.writeFileSync(path.join(root, 'apps/sales-hub/photos.js'), body);
console.log(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.length])), Object.keys(alt).length, 'photos');
