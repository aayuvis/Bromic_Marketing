// Market overviews (owner, 9 Dec 2026): node tools/build-overviews.mjs <dir of <scope>.json> → overviews.js (window.OV).
// Every figure must carry the source it was read from; a size row with a number and no src is dropped, and the drop is printed.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(HERE, '..', 'overviews.js'), dir = process.argv[2];
const OV = {}; let dropped = 0;
const ok = (x) => x && (x.src || /\[\[VERIFY/.test(x.v || '')) ? true : (dropped++, console.log('  no source, dropped:', JSON.stringify(x).slice(0, 120)), false);
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
  let d; try { d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { console.log('bad json', f); continue; }
  const id = f.replace(/\.json$/, '');
  d.size = (d.size || []).filter(ok); d.where = (d.where || []).filter((w) => w.area);
  for (const k of ['building', 'outdoor', 'other']) d.trends && (d.trends[k] = (d.trends[k] || []).filter((x) => x.h && x.src));
  d.risks = (d.risks || []).filter((x) => x.h && x.src);
  OV[id] = d;
}
fs.writeFileSync(OUT, '// Market overviews, researched from public sources (see each line\'s link). Built by tools/build-overviews.mjs. Not reviewed.\nwindow.OV = ' + JSON.stringify(OV) + ';\n');
console.log('overviews.js:', Object.keys(OV).length, 'scopes', Object.keys(OV).join(' '), dropped ? `· ${dropped} unsourced rows dropped` : '');
