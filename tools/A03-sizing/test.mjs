// node tools/A03-sizing/test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { size, heaterCount, effectiveCoverage, controlsBundle, controllerMix, heightFactor, shapeGeometry, placeHeaters, mountPlan, defaults } from './logic.js';

const cfg = JSON.parse(readFileSync(new URL('./config.json', import.meta.url), 'utf8'));
const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
// the page's own code and markup, without the shared files inlined into it (strings, region, lead gate)
const own = html.replace(/\/\* @inline:begin \.\.\/(?:_shared|\.\.\/data)[\s\S]*?@inline:end \S+ \*\//g, '');
const base = { length_ft: 20, width_ft: 12, walls: 'two', climate: 'mild', mount_height_ft: 9, fuel: 'any', style: 'any' };
const byId = (r) => Object.fromEntries(r.options.map((o) => [o.id, o]));
const PROD = Object.fromEntries(cfg.products.map((p) => [p.id, p]));

test('1. 20 × 12 ft, covered, mild: counts per model with the covered factor, closest fit leads', () => {
  const r = size(base, cfg);
  assert.equal(r.ok, true);
  assert.equal(r.area, 240);
  const o = byId(r);
  // covered 1.1 × mild 1.0: 240 ÷ (143 × 1.1) = 1.53 → 2; ÷ (65 × 1.1) = 3.36 → 4; ÷ (100 × 1.1) → 3
  assert.equal(o['platinum-electric-4500'].count, 2);
  assert.equal(o['platinum-electric-2300'].count, 4);
  assert.equal(o['tungsten-select-3000'].count, 3);
  assert.equal(o['tungsten-select-6000'].count, 2);
  assert.equal(o['eclipse-electric'].count, 2);
  assert.equal(o['tungsten-freestanding-gas'].count, 3, 'by area 2, but 240 ft² ÷ 20 = 12 seats ÷ 4 = 3 (calculation model)');
  assert.equal(o['eclipse-freestanding'].count, 3);
  // recessed is the default; ties at 2: the closest fit (smallest effective coverage) leads, and it is a current model
  assert.equal(r.recommended.id, 'tungsten-select-4000');
  assert.equal(r.recommended.status, 'current');
  assert.equal(o['tungsten-select-4000'].load_kw, 8);
});

test('2. No cover question: the page asks none, and every space is sized as covered', () => {
  assert.doesNotMatch(own, /enclosure-tiles|name="enclosure"|Cover and climate|Partially covered/);
  assert.deepEqual(Object.keys(cfg.enclosure).filter((k) => !k.startsWith('_')), ['covered']);
  assert.equal(cfg.enclosure.covered.factor.value, 1.1);
  // whatever an old saved input says, the covered factor applies
  for (const enclosure of ['open', 'partial', 'covered', undefined]) {
    const r = size({ ...base, enclosure }, cfg);
    assert.equal(r.input.enclosure, 'covered');
    assert.equal(r.factors.enclosure, 1.1);
  }
  const p45 = byId(size({ ...base, climate: 'cool' }, cfg))['platinum-electric-4500'];
  assert.equal(p45.coverage_effective, Math.round(143 * 1.1 * 0.85 * 10) / 10);   // 133.7
  assert.ok(!('zones' in defaults(cfg)), 'zones are set in the app, not asked');
  assert.doesNotMatch(own, /id="zones"|Sketch your outdoor space|class="lede"/);
});

test('3. Products: Classic, Select and Coastal per output, Cobalt and Series I gone', () => {
  const ids = cfg.products.map((p) => p.id);
  assert.ok(!ids.some((i) => /cobalt/.test(i)) && !cfg.families.some((f) => /cobalt/.test(f.id)), 'Cobalt is discontinued');
  assert.ok(!JSON.stringify(cfg.products).match(/Cobalt/));
  assert.ok(!ids.some((i) => /^tungsten-electric/.test(i)), 'no Series I or range-only Tungsten products');
  const tier = (t) => cfg.products.filter((p) => p.family === `tungsten-${t}`);
  assert.deepEqual(tier('classic').map((p) => p.watts.value), [2000, 3000, 4000, 6000]);
  assert.deepEqual(tier('select').map((p) => p.watts.value), [2000, 3000, 4000, 6000]);
  assert.deepEqual(tier('coastal').map((p) => p.watts.value), [4000, 6000]);
  for (const t of ['classic', 'select', 'coastal']) for (const p of tier(t)) assert.equal(p.coverage_ft2.value, { 2000: 65, 3000: 100, 4000: 130, 6000: 160 }[p.watts.value]);
  for (const p of tier('classic')) { assert.equal(p.status, 'coming-soon'); assert.equal(p.launch, 'January 2027'); assert.deepEqual(p.finishes, ['Black']); assert.equal(p.warranty, '2 years'); }
  for (const p of [...tier('select'), ...tier('coastal')]) assert.equal(p.status, 'current', 'Select and Coastal have launched');
  // Classic is never the "Help me choose" pick before it launches, but chosen by name it is sized and dated
  assert.notEqual(size(base, cfg).recommended.family, 'tungsten-classic');
  const c = size({ ...base, family: 'tungsten-classic' }, cfg);
  assert.equal(c.recommended.family, 'tungsten-classic');
  assert.equal(c.recommended.launch, 'January 2027');
  // the families and their pictures: clean cut-outs (Series II renders on white)
  assert.equal(cfg.families.find((f) => f.id === 'tungsten-classic').image, 't2-classic');
  assert.equal(cfg.families.find((f) => f.id === 'tungsten-select').image, 't2-select-black');
});

test('4. The output dropdown: only the outputs a model is made in, and a lower output means more heaters', () => {
  const big = { ...base, length_ft: 50, width_ft: 40, family: 'tungsten-select' };
  const auto = size(big, cfg);
  assert.equal(auto.input.variant, 'auto');
  assert.equal(auto.recommended.id, 'tungsten-select-6000', 'the default stays the best fit');
  const counts = [2000, 3000, 4000, 6000].map((w) => size({ ...big, variant: `tungsten-select-${w}` }, cfg).recommended.count);
  for (let i = 1; i < counts.length; i++) assert.ok(counts[i] <= counts[i - 1], `counts fall as output rises: ${counts}`);
  assert.ok(counts[0] > counts[3]);
  assert.equal(size({ ...big, variant: 'tungsten-select-3000' }, cfg).options.length, 1);
  // a variant from another model is ignored; Coastal is made only in 4 and 6 kW
  assert.equal(size({ ...big, variant: 'platinum-electric-2300' }, cfg).input.variant, 'auto');
  assert.equal(size({ ...big, family: 'tungsten-coastal', variant: 'tungsten-select-2000' }, cfg).input.variant, 'auto');
  assert.match(html, /id="variant"/);
});

test('5. Controllers, not channels: the fewest controllers, mixing sizes, 5-channel only with three-phase', () => {
  const S = [1, 2, 5], only = [5];
  const fmt = (m) => m.map((x) => `${x.qty}x${x.channels}`).join('+');
  assert.equal(fmt(controllerMix(20, S, true, only)), '4x5');
  assert.equal(fmt(controllerMix(20, S, false, only)), '10x2');
  assert.equal(fmt(controllerMix(7, S, true, only)), '1x5+1x2');
  assert.equal(fmt(controllerMix(7, S, false, only)), '3x2+1x1');
  for (let n = 1; n <= 25; n++) for (const tp of [true, false]) {
    const m = controllerMix(n, S, tp, only);
    const ch = m.reduce((a, x) => a + x.qty * x.channels, 0), k = m.reduce((a, x) => a + x.qty, 0);
    assert.ok(ch >= n, `${n}: enough channels`);
    if (!tp) assert.ok(m.every((x) => x.channels !== 5), `${n}: no 5-channel without three-phase`);
    // fewest controllers: no mix with fewer boxes covers n
    const fewest = tp ? Math.ceil(n / 5) : Math.ceil(n / 2);
    assert.equal(k, fewest, `${n} ${tp}: ${fmt(m)}`);
    assert.ok(ch - n < (tp ? 5 : 2), `${n} ${tp}: no needless spare channels (${fmt(m)})`);
  }
  // one 6 kW heater a channel: 20 × 6 kW is 20 channels, so 4 × 5-channel or 10 × 2-channel; the app once
  const c = controlsBundle('affinity', 20, cfg, 6000, 'unsure');
  assert.equal(c.channels, 20);
  assert.equal(c.options.length, 2, 'not sure shows both');
  assert.deepEqual(c.options[0].controllers.map((x) => [x.qty, x.channels]), [[4, 5]]);
  assert.deepEqual(c.options[1].controllers.map((x) => [x.qty, x.channels]), [[10, 2]]);
  assert.match(c.options[0].controllers[0].name, /Dimmer.*5-channel \(three-phase\)/);
  assert.equal(c.items.filter((i) => /app/.test(i.name)).length, 1);
  assert.equal(c.items.find((i) => /app/.test(i.name)).qty, 1);
  assert.deepEqual(controlsBundle('affinity', 20, cfg, 6000, 'yes').options.map((o) => o.total), [4]);
  assert.deepEqual(controlsBundle('affinity', 20, cfg, 6000, 'no').options.map((o) => o.total), [10]);
  // the question matters only from three channels: one or two channels give the same box either way
  assert.equal(controlsBundle('affinity', 2, cfg, 6000).asks_three_phase, false);
  assert.equal(controlsBundle('affinity', 3, cfg, 6000).asks_three_phase, true);
  // lower outputs share a channel up to 6 kW (bromic.com: two 2300 W Platinum on one channel; deck B3: two 3 kW Tungsten)
  assert.equal(controlsBundle('affinity', 4, cfg, 3000).channels, 2);
  assert.equal(controlsBundle('affinity', 4, cfg, 2300).channels, 2);
  assert.equal(controlsBundle('affinity', 4, cfg, 4500).channels, 4);
  assert.equal(controlsBundle('affinity', 6, cfg, 2000).channels, 2);
  // Eclipse: one a channel on 1- or 5-channel Eclipse controllers
  const e = controlsBundle('eclipse', 7, cfg, null, 'no');
  assert.deepEqual(e.options[0].controllers.map((x) => [x.qty, x.channels]), [[7, 1]]);
  assert.match(e.options[0].controllers[0].name, /Eclipse controller/);
  assert.deepEqual(controlsBundle('eclipse', 7, cfg, null, 'yes').options[0].controllers.map((x) => [x.qty, x.channels]), [[2, 5]]);
  // gas: On/Off, up to 10 a channel, no dimming
  const g = controlsBundle('gas-builtin', 12, cfg, null, 'no');
  assert.equal(g.channels, 2);
  assert.match(g.items[0].name, /On\/Off/);
  // the page asks the three-phase question with yes / no / not sure
  assert.deepEqual(Object.keys(cfg.controls.three_phase.choices), ['yes', 'no', 'unsure']);
  assert.equal(defaults(cfg).three_phase, 'unsure');
});

test('6. No manual wall switch anywhere in the planner; every result carries its controls and the app note', () => {
  const { _readme, ...controls } = cfg.controls;
  assert.doesNotMatch(JSON.stringify(controls), /wall switch/i);
  assert.doesNotMatch(own.replace(/"_readme":\s*"[^"]*"/g, ''), /[Ww]all switch/);
  const r = size({ ...base, climate: 'cold' }, cfg);
  for (const o of r.options) {
    assert.ok(o.controls.items.length >= 1, `${o.id} has controls`);
    assert.match(o.controls.app_note, /sold separately/);
    assert.ok(o.controls.items.every((i) => !/switch/i.test(i.name)), `${o.id}: no switch`);
  }
  assert.ok(r.options.filter((o) => o.fuel === 'electric' && o.style === 'built-in' && !/eclipse/.test(o.id)).every((o) => /Dimmer/.test(o.controls.items[0].name)), 'Dimmer by default for electric');
  assert.match(byId(r)['eclipse-freestanding'].controls.items[0].name, /Eclipse Dimmer Controller and remote/);
});

test('7. Heights and poles: a pole brings the heater into its recommended range; above what Bromic poles reach, the model is not offered', () => {
  const H = (fam, h, extra = {}) => size({ ...base, length_ft: 30, width_ft: 20, family: fam, mount: 'ceiling', mount_height_ft: h, ...extra }, cfg);
  // Platinum 4500 W (8–10 ft): 14 ft ceiling → the 4 ft pole puts it at 10 ft; 14.5 ft is beyond the 4 ft pole
  let r = H('platinum-electric', 14, { variant: 'platinum-electric-4500' });
  assert.equal(r.recommended.pole.len_in, 48);
  assert.equal(r.recommended.heater_ft, 10);
  assert.equal(r.recommended.pole_item.qty, r.recommended.count);
  r = H('platinum-electric', 14.5, { variant: 'platinum-electric-4500' });
  assert.equal(r.recommended, null);
  assert.match(r.message, /Above 14 ft, Platinum 4500W needs a pole longer than Bromic offers/);
  // Platinum 2300 W (8–9 ft) caps at 13 ft; the 8 in pole in the box is used when it lands in range
  assert.equal(H('platinum-electric', 13.5, { variant: 'platinum-electric-2300' }).recommended, null);
  r = H('platinum-electric', 9, { variant: 'platinum-electric-2300' });
  assert.equal(r.recommended.pole.len_in, 8); assert.equal(r.recommended.pole.included, true);
  // Eclipse (head 8 ft or more): 8, 24, 48 in poles; the 24 in twin from the box when it fits
  r = H('eclipse-electric', 10);
  assert.equal(r.recommended.pole.len_in, 24); assert.equal(r.recommended.pole.twin, true); assert.equal(r.recommended.heater_ft, 8);
  r = H('eclipse-electric', 15);
  assert.equal(r.recommended.pole.len_in, 48); assert.equal(r.recommended.heater_ft, 11);
  assert.match(H('eclipse-electric', 16.5).message, /Above 16 ft, .*Eclipse.* needs a pole longer than Bromic offers/);
  // Tungsten Select and Coastal: no suspension pole is confirmed, so above the range they are not offered, and the reason says so
  r = H('tungsten-select', 13);
  assert.equal(r.recommended, null);
  assert.match(r.message, /^Above 12 ft, Tungsten Select 6 kW needs a suspension pole Bromic has not yet confirmed/);
  assert.equal(H('tungsten-select', 12).recommended.id, 'tungsten-select-6000');
  assert.equal(H('tungsten-select', 12).recommended.pole, null);
  assert.equal(H('tungsten-coastal', 10, { variant: 'tungsten-coastal-4000' }).recommended.heater_ft, 10);
  assert.ok(byId(H('tungsten-select', 11))['tungsten-select-2000'].excluded, '2 kW (8–9 ft) is not offered at 11 ft');
  // Classic: the 3 ft Tungsten pole (same mounting as Series I), marked to verify
  r = H('tungsten-classic', 14);
  assert.equal(r.recommended.pole.len_in, 36); assert.equal(r.recommended.heater_ft, 11);
  assert.match(r.recommended.pole.verify, /VERIFY/);
  // every pole length comes from config, never invented, and an unconfirmed one is an empty list with a VERIFY note
  for (const [k, p] of Object.entries(cfg.poles)) if (!k.startsWith('_')) {
    assert.ok(Array.isArray(p.lengths_in.value), k);
    if (!p.lengths_in.value.length) assert.match(p.lengths_in.verify, /VERIFY/);
  }
  // a recessed heater above its range is hung on a pole instead (or not offered)
  const rec = mountPlan(PROD['platinum-electric-4500'], { ...defaults(cfg), mount: 'recessed', mount_height_ft: 12 }, cfg);
  assert.equal(rec.mount, 'ceiling'); assert.equal(rec.heater_ft, 10);
  // the height factor uses the heater's own height after the pole
  assert.equal(H('platinum-electric', 14, { variant: 'platinum-electric-4500' }).recommended.height_factor, heightFactor(10, cfg));
  // a wall mount sits within its range on the wall
  assert.equal(mountPlan(PROD['tungsten-select-4000'], { ...defaults(cfg), mount: 'wall', mount_height_ft: 14 }, cfg).heater_ft, 10);
});

test('8. The openness rule is a gas rule: a closed-in space stops gas, never electric, and the count does not move', () => {
  const closed = { ...base, walls: 'closed' };
  const gas = size({ ...closed, fuel: 'gas' }, cfg);
  assert.equal(gas.blocked, true);
  assert.equal(gas.recommended, null);
  assert.match(gas.message, /outdoor areas only/);
  assert.match(gas.message, /25% of the total wall area/);
  const gasFam = cfg.families.find((f) => f.fuel === 'gas');
  assert.equal(size({ ...closed, family: gasFam.id }, cfg).blocked, true);
  const el = size({ ...closed, fuel: 'electric' }, cfg);
  const elOpen = size({ ...base, fuel: 'electric' }, cfg);
  assert.equal(el.blocked, false);
  assert.equal(el.recommended.count, elOpen.recommended.count, 'walls never change the count');
  assert.ok(el.notes.some((n) => /no openness rule/.test(n)));
  const any = size(closed, cfg);
  assert.ok(any.options.every((o) => o.fuel === 'electric'));
  assert.ok(any.warnings.some((w) => /Gas heaters are left out/.test(w)));
  assert.equal(size({ ...base, walls: 'open', fuel: 'gas' }, cfg).blocked, false);
  assert.equal(size({ ...base, walls: undefined, open_30: 'no', fuel: 'gas' }, cfg).blocked, true);
  const facts = JSON.parse(readFileSync(new URL('../../data/product-facts.json', import.meta.url), 'utf8'));
  const ids = new Set(JSON.stringify(facts).match(/"id":\s*"[^"]+"/g).map((m) => m.split('"')[3]));
  for (const p of cfg.outdoor_rule.principles) assert.ok(ids.has(p.split('principles.')[1]), p);
});

test('9. Gas + built-in: sized from bromic.com coverage, no Tungsten gas BTU shown, On/Off control', () => {
  const r = size({ ...base, fuel: 'gas', style: 'built-in' }, cfg);
  assert.ok(r.recommended && r.recommended.fuel === 'gas');
  assert.ok(r.options.filter((o) => o.id.startsWith('tungsten-gas-builtin')).every((o) => o.btu_each == null), 'Tungsten gas BTU stays unpublished');
  assert.ok(r.options.every((o) => o.controls.items.some((i) => /On\/Off/.test(i.name))));
  assert.equal(r.recommended.mount, 'ceiling', 'gas does not recess');
});

test('10. Guard rails and helpers', () => {
  assert.equal(size({ ...base, length_ft: 'abc' }, cfg).ok, false);
  assert.equal(size({ ...base, width_ft: 0 }, cfg).ok, false);
  assert.equal(size({ ...base, mount_height_ft: 31 }, cfg).ok, false);
  assert.ok(size({ ...base, mount_height_ft: 7 }, cfg).warnings.some((w) => /ceiling mount/.test(w)));
  const fs = size({ ...base, style: 'freestanding', mount_height_ft: '' }, cfg);
  assert.equal(fs.ok, true);
  assert.ok(fs.options.every((o) => o.style === 'freestanding'));
  assert.equal(heaterCount(100, 100), 1);
  assert.equal(heaterCount(100.01, 100), 2);
  assert.equal(heaterCount(10, 0), null);
  assert.equal(effectiveCoverage(100, { enclosure: 1, climate: 0.5, height: 1, layout: 1 }), 50);
  assert.equal(heightFactor(13, cfg), 0.8);
});

test('11. Shapes: areas, and placement puts every heater inside the space (every arm of an L or U gets heat)', () => {
  const g = (o) => shapeGeometry({ length_ft: 22, width_ft: 10, arm_l_ft: 12, arm_w_ft: 10, diameter_ft: 18, ...o });
  assert.equal(g({ shape: 'rect' }).area, 220);
  assert.equal(g({ shape: 'l' }).area, 340);
  assert.equal(g({ shape: 'u', length_ft: 28, arm_w_ft: 9 }).area, 496);
  assert.equal(g({ shape: 'round' }).area, 254.5);
  for (const shape of ['rect', 'l', 'u', 'narrow', 'round']) {
    const geom = g({ shape, length_ft: 28, arm_w_ft: 9 });
    for (let n = 1; n <= 9; n++) {
      const pts = placeHeaters(geom, n);
      assert.ok(pts.length >= n && pts.length <= n + 3, `${shape} ${n}: ${pts.length}`);
      if (n <= 2) assert.equal(pts.length, n);
      if (shape !== 'l') {
        const W = geom.circle ? geom.circle.r * 2 : geom.bbox.w;
        for (const p of pts) assert.ok(pts.some((q) => Math.abs(q.x - (W - p.x)) < 0.15 && Math.abs(q.y - p.y) < 0.15), `${shape} ${n}: no mirror`);
      }
      for (const p of pts) {
        const inside = geom.circle ? Math.hypot(p.x - geom.circle.cx, p.y - geom.circle.cy) <= geom.circle.r
          : geom.rects.some((q) => p.x >= q.x && p.x <= q.x + q.w && p.y >= q.y && p.y <= q.y + q.h);
        assert.ok(inside, `${shape} ${n} heater at ${p.x},${p.y} is outside`);
      }
    }
  }
  const big = placeHeaters(shapeGeometry({ shape: 'rect', length_ft: 40, width_ft: 20 }), 7);
  assert.equal(big.length, 8);
  const wall = placeHeaters(shapeGeometry({ shape: 'rect', length_ft: 20, width_ft: 12 }), 3, 'wall');
  assert.equal(wall.length, 4);
});

test('12. A chosen family sizes only that family, and the result carries the plan', () => {
  const r = size({ ...base, shape: 'l', arm_l_ft: 10, arm_w_ft: 8, family: 'eclipse-electric' }, cfg);
  assert.equal(r.area, 320);
  assert.ok(r.options.every((o) => o.family === 'eclipse-electric'));
  assert.equal(r.placement.length, r.recommended.count);
  assert.ok(r.radius_ft > 0);
  assert.equal(size({ ...base, shape: 'u', arm_w_ft: 11 }, cfg).ok, false);
});

test('13. Recessed heaters carry one recess kit each, named as the product data names it, with the cavity it needs', () => {
  // Tungsten Select, recessed (the default) at 9 ft: one Low-Clearance Recess Kit a heater, 7.5 in (190.5 mm)
  const sel = size({ ...base, family: 'tungsten-select', variant: 'tungsten-select-4000', mount: 'recessed' }, cfg).recommended;
  assert.equal(sel.mount, 'recessed');
  assert.ok(sel.count >= 1);
  assert.equal(sel.recess_item.name, 'Low-Clearance Recess Kit');
  assert.equal(sel.recess_item.qty, sel.count);
  assert.equal(sel.recess_item.cavity_in, 7.5);
  assert.equal(sel.recess_item.cavity, 'Needs a 7.5 in (190.5 mm) ceiling cavity');
  assert.equal(sel.recess_item.image, 't2-low-clearance-recess');
  // the names match data/product-facts.json and the Series II framework exactly
  const facts = JSON.parse(readFileSync(new URL('../../data/product-facts.json', import.meta.url), 'utf8')).products;
  const fw = JSON.parse(readFileSync(new URL('../../data/product-marketing/tungsten-electric-series-ii.json', import.meta.url), 'utf8'));
  const pe = JSON.parse(readFileSync(new URL('../../data/product-marketing/platinum-electric.json', import.meta.url), 'utf8'));
  const fact = (id) => facts.find((p) => p.id === id).facts;
  assert.equal(cfg.recess_kits['tungsten-select'].name, fw.accessories.find((a) => a.id === 'lc-recess-kit').name);
  assert.equal(cfg.recess_kits['tungsten-select'].cavity_in.value, fact('tungsten-select').recess_kit.cavity_min_in);
  assert.equal(cfg.recess_kits['tungsten-coastal'].name, fact('tungsten-coastal').recess_kit.name);
  assert.equal(cfg.recess_kits['tungsten-coastal'].cavity_in.value, fact('tungsten-coastal').recess_kit.cavity_min_in);
  assert.equal(cfg.recess_kits['platinum-electric'].name, pe.tiers.find((t) => t.id === 'lcrk').name);
  assert.match(fact('tungsten-classic').mounting, /existing Tungsten recess kit/);
  // Coastal: the marine-grade kit
  const co = size({ ...base, family: 'tungsten-coastal', mount: 'recessed' }, cfg).recommended;
  assert.equal(co.recess_item.name, 'Marine-grade low-clearance recess kit (powder-coated 316 stainless)');
  assert.equal(co.recess_item.qty, co.count);
  // Platinum Electric: the low-clearance kit by default (the planner asks no cavity), sized to the heater, 7.1 in (180 mm)
  const pl = size({ ...base, family: 'platinum-electric', mount: 'recessed' }, cfg).recommended;
  assert.equal(pl.recess_item.name, 'Platinum Electric Low-Clearance Recess Kit');
  assert.equal(pl.recess_item.qty, pl.count);
  assert.equal(pl.recess_item.cavity, 'Needs a 7.1 in (180 mm) ceiling cavity');
  assert.equal(pl.recess_item.size, `for the ${pl.watts} W heater`);
  // Classic: the existing Tungsten recess kit, flagged for the Product team
  const cl = size({ ...base, family: 'tungsten-classic', mount: 'recessed' }, cfg).recommended;
  assert.equal(cl.recess_item.name, 'Tungsten recess kit');
  assert.ok(cl.recess_item.verify.some((v) => /Classic/.test(v)));
  // every recessed option in a full run carries its kit
  for (const o of size({ ...base, mount: 'recessed' }, cfg).options) {
    if (o.mount === 'recessed' && o.count) assert.equal(o.recess_item && o.recess_item.qty, o.count, o.id);
    else assert.ok(!o.recess_item, `${o.id} is not recessed, so no kit`);
  }
  // not recessed → no kit: wall or ceiling mount, or a recessed heater above its range that hangs on a pole
  assert.ok(!size({ ...base, family: 'tungsten-select', mount: 'wall' }, cfg).recommended.recess_item);
  assert.ok(!size({ ...base, family: 'platinum-electric', mount: 'ceiling' }, cfg).recommended.recess_item);
  const high = size({ ...base, family: 'platinum-electric', variant: 'platinum-electric-4500', mount: 'recessed', mount_height_ft: 12 }, cfg).recommended;
  if (high) assert.ok(high.mount !== 'recessed' && !high.recess_item);
  // every family that can recess has a kit; the page shows it in the kit, the teaser, the table and the report list
  for (const p of cfg.products) if ((p.mounts || []).includes('recessed')) assert.ok(cfg.recess_kits[p.family], p.family);
  assert.match(own, /recessHtml\(rec\)/);
  assert.match(own, /rec\.recess_item \? ` · \$\{esc\(recessLine/);
  assert.match(own, /o\.recess_item \? `<br>/);
});

test('14. Eclipse and gas never recess and never carry a recess kit', () => {
  for (const p of cfg.products.filter((x) => x.fuel === 'gas' || /^eclipse/.test(x.family))) {
    assert.ok(!(p.mounts || []).includes('recessed'), `${p.id} offers no recess`);
    assert.ok(!cfg.recess_kits[p.family], `${p.family} has no recess kit`);
  }
  for (const family of ['eclipse-electric', 'eclipse-freestanding', 'platinum-gas', 'tungsten-gas-builtin', 'tungsten-freestanding-gas']) {
    const r = size({ ...base, family, mount: 'recessed' }, cfg);
    for (const o of r.options) { assert.notEqual(o.mount, 'recessed', o.id); assert.ok(!o.recess_item, o.id); }
  }
  for (const o of size({ ...base, fuel: 'gas', mount: 'recessed' }, cfg).options) assert.ok(!o.recess_item, o.id);
});
