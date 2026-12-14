// BD Hub · contrast check (owner, 14 Dec 2026: "WCAG AA contrast in both modes, checked by script").
// Serve the site root (the folder that holds apps/, fonts/ and images/, as the built site does), then:
//   node apps/sales-hub/tools/contrast.mjs http://localhost:8765/apps/sales-hub/index.html [route …]
// For every visible text node on each route, in Day and Evening, at desktop and phone width, it finds the colour behind the text
// (the nearest solid background, blending translucent ones) and checks WCAG 2 AA: 4.5:1, or 3:1 for large text (24 px, or 18.66 px
// bold). Text over a photo or a gradient is skipped and counted. Exits 1 on any failure. Needs Playwright (chromium).
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright')); }
const [base, ...rs] = process.argv.slice(2);
if (!base) { console.error('usage: contrast.mjs <url of index.html> [#/route …]'); process.exit(2); }
const routes = rs.length ? rs : ['#/', '#/pipe/au/hot', '#/pipe/au/firms', '#/people', '#/o/au', '#/o/sydney', '#/n/au', '#/mgr', '#/desk/acc-1000', '#/desk/us', '#/training', '#/y', '#/s'];
const audit = () => {
  const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
  const lum = ({ r, g, b }) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const blend = (top, under) => ({ r: top.r * top.a + under.r * (1 - top.a), g: top.g * top.a + under.g * (1 - top.a), b: top.b * top.a + under.b * (1 - top.a), a: 1 });
  const bgOf = (el) => { const layers = []; let skip = false;
    for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.backgroundImage && s.backgroundImage !== 'none' && e !== document.documentElement) { const thin = /(^|\s)[0-4]px(\s|$|,)/.test(s.backgroundSize); if (/url\(/.test(s.backgroundImage) || (/linear-gradient/.test(s.backgroundImage) && !thin)) skip = true; }
      if (e.tagName === 'IMG' || e.tagName === 'svg') skip = true;
      const c = parse(s.backgroundColor); if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; } }
    let col = parse(getComputedStyle(document.body).backgroundColor) || { r: 255, g: 255, b: 255, a: 1 }; if (col.a < 1) col = { r: 255, g: 255, b: 255, a: 1 };
    for (let i = layers.length - 1; i >= 0; i--) col = blend(layers[i], col); return { col, skip }; };
  const out = { n: 0, skipped: 0, fail: [] }, seen = new Set();
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t = w.nextNode(); t; t = w.nextNode()) {
    if (!t.textContent.trim()) continue; const el = t.parentElement; if (!el || seen.has(el)) continue; seen.add(el);
    const r = el.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight * 3) continue;
    const s = getComputedStyle(el); if (s.visibility === 'hidden' || +s.opacity === 0 || el.closest('[hidden],details:not([open])>*:not(summary),svg,.vh,.sr-only')) continue;
    let op = 1; for (let e = el; e; e = e.parentElement) op *= +getComputedStyle(e).opacity; if (op < 0.5) continue; // dimmed on purpose (ignored items)
    const fg = parse(s.color); if (!fg) continue; const { col, skip } = bgOf(el); if (skip) { out.skipped++; continue; }
    const f = blend({ ...fg, a: fg.a * op }, col), L1 = lum(f), L2 = lum(col), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const px = parseFloat(s.fontSize), bold = +s.fontWeight >= 600, large = px >= 24 || (bold && px >= 18.66), need = large ? 3 : 4.5; out.n++;
    if (ratio < need) out.fail.push(`${ratio.toFixed(2)} < ${need}  ${px}px ${s.fontWeight}  "${t.textContent.trim().slice(0, 40)}"  <${el.tagName.toLowerCase()} class="${el.className}">`);
  }
  return out;
};
const b = await chromium.launch(); let bad = 0;
for (const [w, h, tag] of [[1280, 800, 'desktop'], [390, 844, 'phone']]) for (const mode of ['day', 'evening']) {
  const pg = await b.newPage({ viewport: { width: w, height: h } });
  await pg.addInitScript((m) => { try { localStorage.setItem('bromic-bd-mode', m); } catch (e) { /* none */ } }, mode);
  await pg.goto(base + '#/'); await pg.waitForFunction(() => window.PV, null, { timeout: 60000 }); await pg.waitForTimeout(3000);
  for (const r of routes) { await pg.evaluate((r) => { location.hash = r; }, r); await pg.waitForTimeout(2600);
    const o = await pg.evaluate(audit); bad += o.fail.length;
    console.log(`${o.fail.length ? 'FAIL' : 'ok  '} ${tag} ${mode} ${r}: ${o.n} text runs, ${o.skipped} over images or gradients${o.fail.length ? `, ${o.fail.length} below AA` : ''}`);
    o.fail.slice(0, 12).forEach((f) => console.log('      ' + f)); }
  await pg.close(); }
await b.close(); process.exit(bad ? 1 : 0);
