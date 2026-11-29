# A21 — Patio heating payback (ROI calculator)

Draft 0.2.0. Cell COM-IN (also serves COM-AW), gated (lead form from `../_shared/lead.js`), CTA → A22 permit and fire-code
checklist (COM-PP). Turns heated patio seats into a payback in months.

## The page: four questions, one answer

The owner (29 Nov 2026): "way way simpler … keep it simple yet make it beautiful". The page asks only what moves the answer
(templates/calculation-model.md):

1. **Patio seats** (number and slider).
2. **Average spend a guest** (number and slider).
3. **Where is the patio?** A country, then a city: the extra nights a year with heat fill in from the city's weather (below). The first
   choice, **Not sure – use 4 months (120 nights)**, the owner's default (29 Nov 2026) and the worked example's 120 nights, so the page opens on 9.1 months. A number typed
   under "Or enter the extra nights a year with heat" always wins.
4. **Project cost**, optional. Blank = heaters sized from the seats × the installed cost a heater, a placeholder, not a Bromic price
   (the field says so). A typed quote replaces it.

Everything else is a stated default, listed in one **Assumptions** line under the inputs (margin, seats filled, turns, heaters and
how they are sized, hours a night, electricity price) and changeable under **Adjust assumptions**, collapsed by default.

The answer card shows **"Pays back in about N months"** in large Didot, one line under it (what a heated seat brings in a season, and
what you keep a year after food, drink, labour and electricity), and one visual: payback when the patio is **quiet, typical or busy**
(25 / 50 / 75% of heated seats filled, `sensitivity.capture_pcts`), the current case in flame. Then the placeholder line, the heaters
with their controls, and a link to the report. On a phone a bar along the foot keeps the answer in view.

The **report** (after the lead form) holds the detail the page left out: the working line by line, where each added dollar goes
(waterfall), cash over three years with the break-even month, the quiet/typical/busy table and the capture needed for a 12-month
payback, why margin after running cost, the controls for a complete working system, and every assumption with its source and status.

US English and imperial by default (`tools/_shared/region.js`). Electricity is the config default, the US commercial average (EIA);
`?region=`/`?lang=` still select a region's published price from `data/regional-prices.json`, and `?units=metric` converts areas.

## Extra nights from the weather (owner, 29 Nov 2026)

"Self-estimate extra nights a year with heat by picking the country and city … show what you have assumed, looking at the weather chart."

**Data** — `climate.json`: 54 cities in 18 countries (22 US metros across the climate zones; Vancouver, Toronto, Calgary, Montreal;
Sydney, Melbourne, Brisbane, Perth, Adelaide, Canberra; Auckland, Wellington, Christchurch; London, Manchester, Edinburgh; Amsterdam,
Brussels, Berlin, Munich, Hamburg, Paris, Zurich, Vienna, Milan, Rome, Madrid; Dubai, Tokyo, Mexico City, Santiago, Delhi). Each holds the
12 monthly average daily lows and highs in °F (°C is derived on the page), its station, publisher, normals period and a link.
US values are read straight from **NOAA NCEI U.S. Climate Normals 1991–2020** (the NCEI normals service, one station per metro). The others
are the Wikipedia climate tables' figures, which cite the national service (Environment and Climate Change Canada, Bureau of Meteorology,
NIWA, Met Office, KNMI, RMI, DWD, Météo-France, MeteoSwiss, GeoSphere Austria, ISPRA, AEMET, Dubai Met Office, JMA, SMN, DMC, IMD); stored
as `source_unit: °C` and converted at one decimal. Zurich was checked against the WMO 1991–2020 file in NCEI's archive and matches. Periods
other than 1991–2020: Brisbane 1999–2024, Perth 1993–2023, Canberra 1991–2010, Dubai 1977–2015. Vienna and Delhi carry a
`[[VERIFY]]` note: the table online that Wikipedia links is an older period.

**Rule** (`logic.js` `climateNights`, every number in `config.json` → `climate`, each `[[VERIFY: comfort thresholds — Product team /
Hospitality sales]]`):

The comfort zone with heaters (the owner's direction, 29 Nov 2026: heaters make 50–65 °F evenings comfortable; at freezing, heat cannot):

```
Evening       ≈ low + 0.35 × (high − low)            (dinner hours sit between the high and the overnight low, nearer the low)
≥ 75 °F (24 °C)    Warm, no heat needed                                  none
65–75 °F (18–24)   Comfortable without heat, cooler late hours           30% of nights
50–65 °F (10–18)   Comfortable with heaters (the heater comfort zone)    every night
45–50 °F (7–10)    Chilly: heaters help on milder nights                 50% of nights
< 45 °F (7 °C)     Too cold to sit outside, even with heaters            none
Extra nights  = Σ days in the month × its share, rounded to the nearest 5
```

The 65 °F line is still informed by the National Restaurant Association's 2021 State of the Restaurant Industry report: unheated, diners
put the lowest temperature they will eat outside at 60.5 °F on average (Restaurant Dive, 2 Feb 2021). The 50 and 45 °F lines and the
shares follow the owner's direction above. All are Bromic's working assumptions.

**Changed from the brief's first rule:** a comfortable month counted 15% of its nights however warm, which gave Miami about 55 and
Dubai about 80 nights from summer months at 80–94 °F. A comfortable month now counts nothing once its evening reaches 75 °F: Miami 25,
Dubai 45. The 15% stays for 65–75 °F months (cooler nights, late hours).

**Comfort zone with heaters (owner, 29 Nov 2026):** the earlier rule counted every 45–65 °F night and 40% of 35–45 °F nights, so
heat was credited on near-freezing evenings. The heater comfort zone is now 50–65 °F; 45–50 °F counts half; below 45 °F none. A
65–75 °F month counts 30% (was 15%), which lifts the mild coastal cities (San Diego 235 → 260: "maybe even more").

**Results** (nights): Miami 55 · Dubai 60 · Minneapolis 105 · Delhi 110 · Chicago 115 (May and October; half of April; 30% of June to
September) · Toronto 120 · Washington DC 125 · Denver 125 · New York 135 · Dallas 140 · Atlanta 155 · Phoenix 170 · Berlin 185 · Seattle
200 · Brisbane 200 · Amsterdam 200 · London 215 · Los Angeles 260 · San Diego 260 · Sydney 260 · Melbourne 280 · Wellington 320 · Auckland
325 · San Francisco 365. A city where every month's evening sits between 50 and 65 °F counts every night of the year; the line then says "all year". With no city chosen the default is
"Not sure – use 4 months (120 nights)" (the owner, 29 Nov 2026; Toronto's weather gives the same 120).

**On the page**: under the two selects, a twelve-month strip (the weather chart) shaded by class — white for warm, pale flame for comfortable
without heat, flame for comfortable with heaters, light flame for chilly, grey for too cold — with each month's evening temperature on hover or tap; a key; one line
("Chicago: heaters add about 115 comfortable evenings a year – mostly May and October. Based on NOAA NCEI U.S. Climate Normals, 1991–2020;
evening ≈ low + 0.35 × (high − low).") and "Show the table and source" for the month-by-month table, the rule and the link.
Under the line, **hour by hour, an average day**: a month × hour heatmap (8 am to midnight, months across), each hour estimated
from the month's average low and high with a standard diurnal curve (`logic.js` `hourF`: the low at 6 am, a half cosine up to the
high at 3 pm, a half cosine back down to the next 6 am) and shaded by the same thresholds (`monthClass`): pale steel warm, off-white
comfortable without heat, flame comfortable with heaters, light flame chilly, grey too cold. Hover, tap or the arrow keys read a cell
("January, 7 pm: about 64 °F · Comfortable with heaters"); a flame bar marks the dining hours, 5 to 11 pm; one line counts them
(`heatmap`: dining-hour cells in the heater comfort zone × the days in the month, rounded to 10): "Heaters add about 660 comfortable
evening hours a year, mostly December to March" for San Diego. It is explanatory only: the nights and the payback are unchanged.
The AIA CE deck's Southern California slide uses the same rule and the same San Diego normals. On a phone the grid shrinks to fit.
`?units=metric` shows °C. The report adds the same table, the rule, the thresholds and the source; the lead form carries the city id.

## Files

| File | Role |
|---|---|
| `config.json` | Every default, each with unit, source, owner and verify status, and the climate rule (`climate`). **Edit this, not the page.** |
| `climate.json` | Monthly normals for 54 cities, each with station, source, period and link. Inlined into the page as `climate`. |
| `logic.js` | Pure functions (`FIELDS`, `defaults`, `normalise`, `seasonNights`, `autoHeaters`, `addedRevenue`, `runningCost`, `kwhPerYear`, `paybackMonths`, `evaluate`, `roi`, `eveningF`, `monthClass`, `climateNights`, `hourF`, `heatmap`). No DOM, no imports. |
| `index.html` | The page; `node tools/build-config.mjs` inlines brand.css, config.json, logic.js, the region helpers and lead.js between the `@inline` markers. |
| `config.js` | Generated from config.json. Do not edit. |
| `test.mjs` | `node tools/A21-roi/test.mjs` (11 cases: the worked example, the climate table, the rule on Miami, Dubai, Chicago, San Diego and Sydney, the override and the 120-night (4-month) default, the diurnal curve and San Diego's 664 evening hours; also run by `node app/test/tools.mjs`). |

## The maths (COM-IN-01)

```
Added revenue   = heated seats × turns × average check × extra nights × capture %
Added margin    = added revenue × contribution margin %
Running cost    = heaters × kW × hours a night × extra nights × $/kWh
Net annual gain = added margin − running cost
Payback months  = installed cost ÷ (net annual gain ÷ 12)      (none if net gain ≤ 0)
```

## Margin basis — what makes 9.1 months

The article's worked example is the config default and test case 1: 40 × 1.5 × $45 × 120 × 50% = **$162,000**;
× **30% contribution margin** (gross margin after food, drink and variable labour) = $48,600; less running cost of
7 × 4.5 kW × 5 h × 120 nights = 18,900 kWh × $0.1407 = $2,659; net $45,941 = $3,828 a month; $35,000 ÷ $3,828 =
**9.1 months**. The page opens on exactly this (40 seats, $45, no city chosen: 4 months, 120 nights; project cost blank → 7 × $5,000): test case 7.

| Basis | Payback on $35,000 |
|---|---|
| Revenue ($162,000) | 2.6 months — overstates the return |
| 30% margin before running cost ($48,600) | 8.6 months |
| **30% margin after running cost ($45,941)** | **9.1 months — the basis used, on the page and here** |

Test 2 reproduces the article's sensitivity table (25% → $81,000 / $21,641 / about 19.4 months; 75% → $243,000 / $70,241 /
about 6.0 months). The report also shows the low/mid/high table and the capture rate needed for a 12-month payback (about 39%).

## Defaults, not questions

The brief lists seats, check, turns, nights, capture, margin and installed cost. The page asks four; margin (30%), seats filled (50%),
turns (1.5), heaters (sized from the seats: seats × 20 ft² ÷ (143 ft² × 0.85)), 4.5 kW a heater, 5 hours a night and $0.1407/kWh are
defaults, because the article's 9.1 months depends on them and few operators know them offhand. Set heaters to 0 under Adjust
assumptions to leave running cost out.

## Every default is an assumption

All revenue defaults and the installed cost are the article's illustrative inputs, **not benchmarks**:
`[[VERIFY: benchmarks — Hospitality sales]]`. The installed cost is also tagged "Placeholder" on the page: it is not a Bromic price.
The Assumptions line says so on the page, and the report lists every assumption with its source and status.

## Controls

The running-cost heater is Platinum Smart-Heat Electric 4500W with Affinity Smart-Heat Dimmer or On/Off controller and a wall
switch per zone, and the Bromic Smart-Heat app. Wi-Fi and app features require compatible Affinity Smart-Heat controls, sold
separately. The answer card names the heaters with their controller and wall switch; the report adds the app with the
Wi-Fi and app note.

## Every config value

| Setting | Value | Unit | Source | Owner | Status |
|---|---|---|---|---|---|
| `cta.href` | "#A22-permit-checklist" | url | Next-stage asset per data/journey-matrix.json (COM-IN → COM-PP, A22 permit & fire-code checklist). Placeholder anchor until the A22 page has a URL | 454 Creative | [[VERIFY: live URL of the A22 permit and fire-code checklist — 454 Creative]] |
| `revenue.heated_seats` | 40 | seats inside heated coverage | COM-IN-01 worked example (illustrative input, not a benchmark) | Hospitality sales | [[VERIFY: benchmarks — Hospitality sales]] |
| `revenue.average_check` | 45 | $ revenue per guest | COM-IN-01 worked example (illustrative input, not a benchmark) | Hospitality sales | [[VERIFY: benchmarks — Hospitality sales]] |
| `revenue.turns_per_night` | 1.5 | seatings per seat per evening | COM-IN-01 worked example (illustrative input, not a benchmark) | Hospitality sales | [[VERIFY: benchmarks — Hospitality sales]] |
| `revenue.extra_nights` | 120 | nights a year the patio opens that it would not unheated | The owner's direction, 29 Nov 2026: with no city chosen, assume 4 months (120 extra nights). The COM-IN-01 worked example uses it (illustrative input, not a benchmark) | Hospitality sales | [[VERIFY: benchmarks — Hospitality sales]] |
| `revenue.capture_pct` | 50 | % of heated seats filled on those nights | COM-IN-01 worked example (illustrative input, not a benchmark); the article advises starting low | Hospitality sales | [[VERIFY: benchmarks — Hospitality sales]] |
| `revenue.margin_pct` | 30 | % contribution (gross) margin: revenue left after food, drink and variable labour | COM-IN-01 worked example (illustrative input, not a benchmark). This is the basis that gives the article's 9.1-month payback | Hospitality sales | [[VERIFY: benchmarks — Hospitality sales]] |
| `running.heaters` | 7 | heaters | COM-IN-01 worked example: 40 seats × 20 ft² ÷ (143 × 0.85) = 6.6 → 7 (templates/calculation-model.md) | Hospitality sales | [[VERIFY: benchmarks — Hospitality sales]] |
| `running.kw_per_heater` | 4.5 | kW per heater | Lookbook 2026 p.21 (Platinum Smart-Heat Electric 4500W); data/product-facts.json | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `running.hours_per_night` | 5 | heated hours per extra night | COM-IN-01 worked example (illustrative input) | Hospitality sales | [[VERIFY: benchmarks — Hospitality sales]] |
| `running.price_kwh` | 0.1407 | $/kWh | EIA Monthly Energy Review: US commercial average retail electricity price, Jan–May 2026, 14.07¢/kWh (COM-IN-01 source s2). https://www.eia.gov/totalenergy/data/monthly/ | Digital marketing | [[VERIFY: 2026 commercial $/kWh; A20 uses 13.54¢ (May 2026) — align the two — Finance]] |
| `investment.installed_cost` | 35000 | $ installed: heaters, Affinity controls, wiring, permits | PLACEHOLDER: 7 heaters × the $5,000 all-in placeholder a heater (COM-IN-01 worked example). Not a Bromic price or quote | Hospitality sales | [[VERIFY: benchmarks — Hospitality sales]] |
| `investment.installed_per_heater` | 5000 | $ per heater installed, all in: heater, its share of Affinity controls, wiring, mounting, permits | PLACEHOLDER: the COM-IN-01 worked example's $35,000 for seven heaters, divided by seven. Not a Bromic price or quote | Specification and compliance | [[VERIFY: typical all-in installed cost per Platinum 4500W heater with Affinity controls — Specification and compliance]] |
| `sensitivity.capture_pcts` | [25,50,75] | % capture rates shown in the sensitivity table | COM-IN-01 sensitivity table | Hospitality sales | verified |
| `sizing.ft2_per_seat` | 20 | ft² of heated patio a seat, aisles and breathing room included | NAFEM space-planning chart as published in the Restaurant Furniture seating capacity guide (https://www.restaurant-furniture.com/resources/guides/restaurant-seating-capacity-guide): full-service dining 12–15 ft² a seat, fine dining 18–20. The top of the range is used so tables are not crammed (owner, 30 Oct 2026) | Digital marketing | [[VERIFY: open the NAFEM chart itself and confirm the 18–20 ft² fine-dining figure — Digital marketing]] |
| `sizing.coverage_ft2` | 143 | ft² per heater | Lookbook 2026 p.21 (top of the 65–143 ft² range mapped to the 4500W Platinum); same basis as A20 | Product team | [[VERIFY: coverage of the 4500W model — Product team]] |
| `sizing.derate` | 0.85 | × coverage (partly covered, cool evenings) | templates/calculation-model.md: the A03 factors for the default site, partly covered (1.0) × cool (0.85) | Product team | [[VERIFY: A03 cover and climate factors — Product team]] |
| `climate.evening_weight` | 0.35 | × (high − low), added to the monthly low | Bromic working assumption: dinner hours (about 7–10 pm) fall between the afternoon high and the overnight low, nearer the low. A straight line from the monthly normals; no hourly data is used | Product team | [[VERIFY: comfort thresholds — Product team / Hospitality sales]] |
| `climate.comfortable_f` | 65 | °F evening: from here up to 75 °F, comfortable without heat, cooler late hours (18 °C) | Bromic working assumption, informed by the National Restaurant Association 2021 State of the Restaurant Industry report: unheated, diners said on average the lowest temperature they will tolerate to eat outside is 60.5 °F (as reported by Restaurant Dive, 2 Feb 2021, https://www.restaurantdive.com/news/nearly-60-of-casual-operators-have-added-outdoor-dining-since-march-repor/594325). An evening at 65 °F (18 °C) or warmer is taken as comfortable without heat; below it, heaters make the evening comfortable (the owner's direction, 29 Nov 2026: heaters make 50–65 °F evenings comfortable; at freezing, heat cannot) | Hospitality sales | [[VERIFY: comfort thresholds — Product team / Hospitality sales]] |
| `climate.hot_f` | 75 | °F evening: at or above, warm, no heat needed (24 °C) | Bromic working assumption: added (29 Nov 2026) so a hot month (Miami or Dubai in summer) counts no heated nights, while a merely comfortable month keeps a share | Product team | [[VERIFY: comfort thresholds — Product team / Hospitality sales]] |
| `climate.heat_f` | 50 | °F evening: from here up to 65 °F, comfortable with heaters, the heater comfort zone (10 °C) | Bromic working assumption, the owner's direction, 29 Nov 2026: heaters make 50–65 °F evenings comfortable; at freezing, heat cannot | Product team | [[VERIFY: comfort thresholds — Product team / Hospitality sales]] |
| `climate.cold_f` | 45 | °F evening: from here up to 50 °F, chilly, heaters help on milder nights (7 °C); below, too cold to sit outside, even with heaters | Bromic working assumption, the owner's direction, 29 Nov 2026: heaters make 50–65 °F evenings comfortable; at freezing, heat cannot. Below 45 °F (7 °C) evenings are taken as too cold to sit outside | Product team | [[VERIFY: comfort thresholds — Product team / Hospitality sales]] |
| `climate.share_comfortable_pct` | 30 | % of nights counted in a comfortable month (65–75 °F): cooler late hours | Bromic working assumption: a comfortable month still has cooler nights and late hours when heat keeps guests seated (the owner's direction, 29 Nov 2026: heaters make 50–65 °F evenings comfortable; at freezing, heat cannot) | Product team | [[VERIFY: comfort thresholds — Product team / Hospitality sales]] |
| `climate.share_heat_pct` | 100 | % of nights counted in the heater comfort zone (50–65 °F) | Bromic working assumption, the owner's direction, 29 Nov 2026: heaters make 50–65 °F evenings comfortable; at freezing, heat cannot: these are the nights a patio closes unheated and fills heated | Product team | [[VERIFY: comfort thresholds — Product team / Hospitality sales]] |
| `climate.share_cold_pct` | 50 | % of nights counted in a chilly month (45–50 °F) | Bromic working assumption, the owner's direction, 29 Nov 2026: heaters make 50–65 °F evenings comfortable; at freezing, heat cannot: on the milder of these nights heaters make the patio usable; on the colder ones they do not | Product team | [[VERIFY: comfort thresholds — Product team / Hospitality sales]] |
| `climate.round_to` | 5 | nights | Bromic working assumption: an estimate, rounded so it does not read as precise | Product team | [[VERIFY: comfort thresholds — Product team / Hospitality sales]] |
