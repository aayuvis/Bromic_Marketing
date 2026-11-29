// node tools/A21-roi/test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { roi, defaults, paybackMonths, seasonNights, autoHeaters, climateNights, monthClass, eveningF, hourF, heatmap, MAP_HOURS, DINING_HOURS } from './logic.js';

const cfg = JSON.parse(readFileSync(new URL('./config.json', import.meta.url), 'utf8'));
const climate = JSON.parse(readFileSync(new URL('./climate.json', import.meta.url), 'utf8'));
const city = (id) => climate.cities.find((c) => c.id === id);
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} vs ${b} (±${tol})`);

test('1. COM-IN-01 worked example: $162,000 revenue, $48,600 margin, $2,659 running, about 9.1 months', () => {
  const r = roi(defaults(cfg), cfg); // the config defaults ARE the article's inputs (templates/calculation-model.md)
  assert.equal(r.ok, true);
  near(r.revenue, 162000, 1e-6, 'added revenue'); // 40 × 1.5 × $45 × 120 × 0.5
  near(r.margin, 48600, 1e-6, 'added margin'); // × 30%
  near(r.kwh, 18900, 1e-9, 'kWh'); // 7 × 4.5 kW × 5 h × 120
  near(r.running, 2659, 0.5, 'running cost'); // × $0.1407 = $2,659.23
  near(r.net, 45941, 0.5, 'net annual gain');
  near(r.payback_months, 9.1, 0.05, 'payback'); // $35,000 ÷ $3,828.4
  near(r.payback_on_margin_only, 8.6, 0.05, 'margin before running cost');
  near(r.payback_on_revenue, 2.6, 0.05, 'on revenue');
  near(r.per_seat, 4050, 1e-6, 'a heated seat a season'); // $162,000 ÷ 40 seats, the page's second line
  assert.match(r.controls, /Affinity/);
});
test('2. COM-IN-01 sensitivity table: 25% → about 19.4 months, 75% → about 6.0', () => {
  const r = roi(defaults(cfg), cfg);
  const [lo, mid, hi] = r.sensitivity;
  near(lo.revenue, 81000, 1e-6, '25% revenue');
  near(lo.net, 21641, 0.5, '25% net');
  near(lo.payback_months, 19.4, 0.05, '25% payback');
  near(mid.payback_months, r.payback_months, 1e-9, '50% matches the main result');
  near(hi.revenue, 243000, 1e-6, '75% revenue');
  near(hi.net, 70241, 0.5, '75% net');
  near(hi.payback_months, 6.0, 0.05, '75% payback');
  near(r.capture_for_12_months, 38.7, 0.1, 'capture for a one-year payback');
});
test('3. No heaters to run, a different margin: running cost falls out, payback follows the margin', () => {
  const r = roi({ ...defaults(cfg), heaters: 0, margin_pct: 60, installed_cost: 97200 }, cfg);
  assert.equal(r.running, 0);
  near(r.margin, 97200, 1e-6, 'margin');
  near(r.payback_months, 12, 1e-9, 'exactly a year');
  near(r.capture_for_12_months, 50, 1e-9, 'capture needed for a one-year payback');
});

test('4. A gain that never pays back returns null, not a negative or infinite month count', () => {
  const r = roi({ ...defaults(cfg), heated_seats: 1, capture_pct: 1, margin_pct: 1, heaters: 10, hours_per_night: 10 }, cfg);
  assert.ok(r.net < 0);
  assert.equal(r.payback_months, null);
  assert.equal(r.capture_for_12_months, null);
  assert.equal(paybackMonths(1000, 0), null);
});

test('5. Guard rails: bad numbers are rejected per field', () => {
  const r = roi({ ...defaults(cfg), heated_seats: 0, capture_pct: 120, average_check: 'x', installed_cost: '' }, cfg);
  assert.equal(r.ok, false);
  for (const k of ['heated_seats', 'capture_pct', 'average_check', 'installed_cost']) assert.ok(r.errors[k], k);
  assert.equal(roi({ ...defaults(cfg), average_check: '$45', installed_cost: '30,000' }, cfg).ok, true, 'accepts $ and thousands separators');
});

test('6. Season, auto heaters and cost per heater: March and November, 7 days → 61 nights; 40 seats → 7 heaters; 7 × $5,000', () => {
  const marNov = [0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0].map(Boolean);
  assert.equal(seasonNights(marNov, 7), 61);
  assert.equal(seasonNights(marNov, 3.5), 31);
  assert.equal(autoHeaters(40, cfg), 7);   // 800 ft² ÷ (143 × 0.85) = 6.6
  const r = roi({ ...defaults(cfg), months: '001000000010', days_per_week: 7, heaters: '', installed_cost: '', installed_per_heater: 5000 }, cfg);
  assert.equal(r.ok, true);
  assert.equal(r.input.extra_nights, 61);
  assert.equal(r.input.heaters, 7);
  assert.equal(r.input.heaters_auto, true);
  assert.equal(r.input.installed_cost, 35000);
  // the cash curve starts at minus the installation and crosses zero at the payback month
  assert.equal(r.cash[0], -35000);
  const m = Math.ceil(r.payback_months);
  assert.ok(r.cash[m - 1] < 0 && r.cash[m] >= 0);
  near(r.cost_of_sales, r.revenue - r.margin, 0.01, 'cost of sales');
  const none = roi({ ...defaults(cfg), months: '000000000000', days_per_week: 7 }, cfg);
  assert.equal(none.ok, false);
});

test('7. The page\'s four inputs: blank project cost is sized from the seats and still gives 9.1 months', () => {
  const d = defaults(cfg);
  const r = roi({ heated_seats: 40, average_check: 45, extra_nights: 120, installed_cost: '', heaters: '', installed_per_heater: cfg.investment.installed_per_heater.value }, cfg);
  assert.equal(r.ok, true);
  assert.equal(r.input.heaters, 7);
  assert.equal(r.input.installed_cost, 35000);
  near(r.payback_months, 9.1, 0.05, 'payback');
  assert.equal(r.input.margin_pct, d.margin_pct);
  assert.equal(r.input.capture_pct, d.capture_pct);
  assert.equal(r.input.turns_per_night, d.turns_per_night);
  const own = roi({ heated_seats: 40, average_check: 45, extra_nights: 120, installed_cost: '42000', heaters: '', installed_per_heater: 5000 }, cfg);
  assert.equal(own.input.installed_cost, 42000, 'a typed quote wins over the placeholder');
  const [q, t, b] = r.sensitivity.map((s) => s.payback_months);
  assert.ok(q > t && t > b, 'quiet pays back slower than typical, busy faster');
});

test('8. Climate table: every city has 12 lows and highs, a station, a source, a period and a link', () => {
  const countries = new Set(climate.countries.map((c) => c.id));
  assert.ok(climate.cities.length >= 40, 'at least 40 cities');
  for (const c of climate.cities) {
    assert.ok(countries.has(c.country), `${c.id}: country ${c.country}`);
    assert.equal(c.min_f.length, 12, c.id); assert.equal(c.max_f.length, 12, c.id);
    c.min_f.forEach((lo, i) => assert.ok(Number.isFinite(lo) && lo < c.max_f[i] && lo > -30 && c.max_f[i] < 115, `${c.id} month ${i + 1}`));
    for (const k of ['name', 'station', 'source', 'period', 'url']) assert.ok(c[k], `${c.id}: ${k}`);
    assert.match(c.url, /^https?:\/\//, `${c.id}: url`);
  }
  for (const id of new Set(climate.countries.map((c) => c.id))) assert.ok(climate.cities.some((c) => c.country === id), `${id} has a city`);
  // Chicago Midway, NOAA 1991–2020: January 32.8 / 19.5 °F, July 85.2 / 68.1 °F
  assert.deepEqual([city('chicago').max_f[0], city('chicago').min_f[0], city('chicago').max_f[6], city('chicago').min_f[6]], [32.8, 19.5, 85.2, 68.1]);
});

test('9. The rule: the comfort zone with heaters, evening = low + 0.35 × (high − low), classed and counted, rounded to 5', () => {
  assert.equal(eveningF(50, 70, 0.35), 57);
  assert.deepEqual([80, 70, 66, 55, 48, 40, 30].map((e) => monthClass(e, cfg).cls), ['warm', 'comfortable', 'comfortable', 'heat', 'partial', 'cold', 'cold']);
  assert.deepEqual([80, 70, 66, 55, 48, 40, 30].map((e) => monthClass(e, cfg).share), [0, 30, 30, 100, 50, 0, 0]);
  // the edges: 75 warm, 65 comfortable, 50 the heater comfort zone, 45 chilly, under 45 too cold
  assert.deepEqual([75, 65, 50, 45, 44.9].map((e) => monthClass(e, cfg).cls), ['warm', 'comfortable', 'heat', 'partial', 'cold']);
  // a 40 °F evening counts nothing: too cold to sit outside, even with heaters
  const forty = { min_f: Array(12).fill(40), max_f: Array(12).fill(40) };
  assert.equal(monthClass(40, cfg).share, 0, 'a 40 °F evening: too cold, even with heaters');
  assert.equal(climateNights(forty, cfg).nights, 0, 'a year of 40 °F evenings counts no nights');
  const n = (id) => climateNights(city(id), cfg).nights;
  for (const c of climate.cities) { const r = climateNights(c, cfg); assert.equal(r.nights % 5, 0); assert.ok(r.nights >= 0 && r.nights <= 365, c.id); }
  assert.ok(n('miami') <= 70, `Miami low: ${n('miami')}`);
  assert.ok(n('dubai') <= 70, `Dubai low, winter evenings are pleasant: ${n('dubai')}`);
  assert.ok(n('san-diego') >= 240, `San Diego high, maybe even more: ${n('san-diego')}`);
  assert.ok(n('sydney') >= 240, `Sydney high: ${n('sydney')}`);
  assert.ok(n('chicago') >= 90 && n('chicago') <= 150, `Chicago moderate: ${n('chicago')}`);
  assert.ok(n('chicago') < n('san-diego') && n('miami') < n('chicago'), 'Miami < Chicago < San Diego');
  // Chicago: heaters make May and October comfortable; April is chilly; June to September comfortable without heat;
  // November to March too cold, even with heaters
  const ch = climateNights(city('chicago'), cfg).months;
  assert.deepEqual([4, 9].map((m) => ch[m].cls), ['heat', 'heat']);
  assert.equal(ch[3].cls, 'partial');
  assert.deepEqual([5, 6, 7, 8].map((m) => ch[m].cls), ['comfortable', 'comfortable', 'comfortable', 'comfortable']);
  assert.deepEqual([10, 11, 0, 1, 2].map((m) => ch[m].cls), ['cold', 'cold', 'cold', 'cold', 'cold']);
  assert.equal(n('chicago'), 115);
});

test('10. A city fills the nights; a typed number overrides it; not sure is 4 months, 120 nights and 9.1 months', () => {
  const base = { heated_seats: 40, average_check: 45, installed_cost: '', heaters: '', installed_per_heater: 5000 };
  const chi = climateNights(city('chicago'), cfg).nights;
  const r = roi({ ...base, extra_nights: chi }, cfg);
  assert.equal(r.input.extra_nights, 115);
  assert.ok(r.payback_months > 9.1, 'fewer nights than the default pay back later');
  assert.equal(roi({ ...base, extra_nights: 90 }, cfg).input.extra_nights, 90, 'typed override');
  assert.equal(defaults(cfg).extra_nights, 120, 'not sure: 4 months, the worked example');
  near(roi({ ...base, extra_nights: defaults(cfg).extra_nights }, cfg).payback_months, 9.1, 0.05, 'default payback');
});

test('11. The heatmap: a diurnal sine curve, and the evening hours heat adds in San Diego', () => {
  // the curve: the low at 6 am, the high at 3 pm, halfway at 10:30 am, back to the low at the next 6 am
  near(hourF(50, 70, 6), 50, 1e-9, '6 am is the low'); near(hourF(50, 70, 15), 70, 1e-9, '3 pm is the high');
  near(hourF(50, 70, 10.5), 60, 1e-9, 'halfway up'); near(hourF(50, 70, 22.5), 60, 1e-9, 'halfway down at 10:30 pm');
  near(hourF(50, 70, 2), hourF(50, 70, 26), 1e-9, 'past midnight continues the fall');
  assert.equal(MAP_HOURS.length, 16); assert.deepEqual(DINING_HOURS, [17, 18, 19, 20, 21, 22]);
  const sd = heatmap(city('san-diego'), cfg);
  // January: low 50.3, high 66.4 → 5 pm 65.7 °F (comfortable), 6 to 10 pm 64.9 down to 59.2 °F (heaters): five dining hours with heat
  assert.deepEqual(sd.months.map((m) => m.heat_hours), [5, 5, 4, 2, 0, 0, 0, 0, 0, 0, 1, 5]);
  assert.equal(sd.raw, 664); assert.equal(sd.hours, 660);
  assert.deepEqual(sd.peak, [0, 1, 2, 11], 'mostly December to March');
  assert.ok(sd.months.every((m) => m.hours.length === 16 && m.hours.every((x) => ['warm', 'comfortable', 'heat', 'partial', 'cold'].includes(x.cls))));
});
