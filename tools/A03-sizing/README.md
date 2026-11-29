# A03 — Sizing calculator ("How many heaters does your space need?")

**Asset:** A03 · **Cell:** RES-CO / ARC-CO · **Status:** draft 0.1 · **Reviewers:** Digital marketing (logic, form), 454 Creative (embed), Product team (every product value)

## What it does
The visitor picks the broad shape of the space (rectangle, L, U or courtyard, long and narrow, round), sets its size with a number
or a slider, picks the cover (open / partially covered / covered) and the climate (mild / cool / cold), then taps a heater picture
(Platinum, Tungsten, Eclipse, Eclipse Freestanding, Cobalt, Platinum Gas, Tungsten Gas, Tungsten Portable, or "Help me choose").
Every heater card shows its own live count. The stage beside the inputs (first on a phone) has two views, **Plan · 3D**, and two
lights, **Day · Evening**. The plan is an architect's top-down drawing to scale: deck boards or stone pavers, furniture from the seat
count (20 ft² a seat, tables of four, or two where it is narrow), each heater drawn to its real footprint (Tungsten Series II
1144 / 1436 mm, Platinum Electric 840 / 1275 / 1351 mm, Platinum Gas 22.1 / 29.8 in, Tungsten Gas 19.3 / 25.4 in; widths not published
are drawn in proportion) with its reach as a warm glow clipped to the shape, dimension lines, a scale bar and a north mark. Under the
stage: the count, the model and its controls; below the inputs, the specification (output, coverage here, mounting, load) and the
controls kit (controller, wall switch, app) with quantities.

**3D** (`view3d.js`, loaded only when 3D is first opened): the same space from the same result: floor, cover (open sky, a louvred
pergola, or a roof), walls where the gas question puts them (or the two walls a wall mount needs), furniture to scale, and the heaters
at their mount height in the closest real shape (Tungsten bar, Platinum glass panel, Eclipse disc on a pole or arch, gas heads,
Tungsten Portable). With nothing overhead, a built-in heater stands on a single slim post. Each heater has a warm pool on the floor
sized to its coverage; in the evening, a warm light and a glow on its face. Orbit, zoom and pan by mouse or touch; arrow keys turn,
+/− zoom, 0 or the reset button frames the space again. Walls between the camera and the room turn to glass; a roof seen from above
turns to a veil. It renders only on change or interaction and has no auto-rotation. three.js r160 is vendored in `vendor/` (MIT,
`vendor/LICENSE-three.txt`; `OrbitControls.js` and `RoomEnvironment.js` import `./three.module.min.js` instead of `three`) and is
never inlined. Without WebGL, or opened from file:// (browsers refuse module imports there), the 3D view says so and the plan stays.
Heater positions are illustrative (`placeHeaters` spreads them by area; an L or U is split into arm columns so every arm gets heat).
The full report (every model that fits, the controls for each, electrical load, the assumptions) sits behind the lead form.

## How it counts
`count = ceil(area ÷ (nominal coverage × enclosure × climate × mount height × layout))`. Built-in heaters take the mount-height
factor; freestanding heaters do not. The openness rule is a gas rule (owner, 28 Nov 2026; `data/product-facts.json`
principles `outdoor-definition-gas` and `electric-enclosed-spaces`): under a roof, a visitor looking at gas is asked how many walls
are around the space (two or fewer · more walls, at least 25% of the total wall area fully open plus 30% of the rest · more walls,
mostly closed). Mostly closed stops a gas-only result (choose electric or talk to the design team) and drops gas from an "either"
result, with a warning. Electric has no openness gate: under a roof it shows one note (enclosed spaces such as sunrooms, garages and
workshops are fine within the manual and the electrical code; the indoor listing for each model is being confirmed). The walls never
change the count. Tungsten Coastal and Select show a range, never a single count. Models without confirmed
coverage show "the Bromic design team sizes this model". Every result carries its controls bundle: Affinity Smart-Heat On/Off,
Dimmer or Eclipse controller, wall switch and app. Wi-Fi and app features need compatible Affinity controls, sold separately.

## Files
| File | Role |
|---|---|
| `images.json` | Product and controls photos from `images/library`, 360px webp data URIs, made by `make-images.py` from the image ids in `config.json` (`families`, `controls_images`) |
| `config.json` | Every number the tool uses. **Edit this**, then `node tools/build-config.mjs` |
| `logic.js` | Pure functions (`defaults`, `normalise`, `size`, `controlsBundle`, …). No DOM, no imports |
| `index.html` | The page. Brand CSS, config, logic and the lead gate are inlined between `@inline` markers by `tools/build-config.mjs`, so it runs from file:// or an iframe with no network |
| `config.js` | Generated from `config.json` (do not edit) |
| `test.mjs` | Unit tests; `node app/test/tools.mjs` runs them |
| `view3d.js` | The 3D view, an ES module loaded on demand (not inlined), with three.js r160 from `vendor/` |
| `vendor/` | three.js r160 (`three.module.min.js`, `OrbitControls.js`, `RoomEnvironment.js`), MIT licence; copied with the tool by `app/scripts/build.mjs` |

Embed: `index.html?embed=1` drops the outer margins for an iframe. UTM parameters on the URL are carried into the lead payload.
On submit the page shows the full report and logs the payload to the console. **The HubSpot form embed replaces that** (see
`forms/hubspot-form-spec.md`).

## Every assumption
Generated by `node tools/readme-table.mjs A03-sizing`. Nothing here is verified yet: product values wait for Product team's
sign-off of `data/product-facts.json`. Values read from bromic.com product pages on 29 Oct 2026 name the page; the site still
uses retired series numbers for the gas heaters, so the tool names them by size instead.

| Setting | Value | Unit | Source | Owner | Status |
|---|---|---|---|---|---|
| `cta.href` | "https://www.bromic.com/design-your-space/" | url | Lookbook 2026 p.43 (design service) | 454 Creative | [[VERIFY: final A07 Design Your Space 2.0 landing URL — 454 Creative]] |
| `limits.min_side_ft` | 4 | ft | Tool guard rail, not a product fact | Digital marketing | [[VERIFY: smallest space the tool should size — Digital marketing]] |
| `limits.max_side_ft` | 200 | ft | Tool guard rail, not a product fact | Digital marketing | [[VERIFY: largest side the tool should accept — Digital marketing]] |
| `limits.large_space_ft2` | 1500 | ft² | Tool guard rail: above this the result tells the visitor to use the design service | Specification and compliance | [[VERIFY: area above which we route to the design team — Specification and compliance]] |
| `outdoor_rule.gas_max_walls_under_roof` | 2 | walls under a roof with no opening requirement | Platinum Gas installation manual, Appendix A (definition of outdoors); Tungsten Smart-Heat Gas 300/500 installation manual v1.5 USA-Canada, p.18; data/product-facts.json principles.outdoor-definition-gas (owner, 28 Nov 2026: the openness rule is a gas rule) | Product team | [[VERIFY: definition of outdoors for every Bromic gas model, US and Canada — Product team]] |
| `outdoor_rule.gas_min_open_wall_pct` | 25 | % of the total wall area fully open (roof and more than two walls) | Platinum Gas installation manual, Appendix A (definition of outdoors); Tungsten Smart-Heat Gas 300/500 installation manual v1.5 USA-Canada, p.18; data/product-facts.json principles.outdoor-definition-gas (owner, 28 Nov 2026: the openness rule is a gas rule) | Product team | [[VERIFY: 25% of the total wall area fully open, for every gas model — Product team]] |
| `outdoor_rule.gas_rest_open_pct` | 30 | % of the rest of the wall area also open | Platinum Gas installation manual, Appendix A (definition of outdoors); Tungsten Smart-Heat Gas 300/500 installation manual v1.5 USA-Canada, p.18; data/product-facts.json principles.outdoor-definition-gas (owner, 28 Nov 2026: the openness rule is a gas rule) | Product team | [[VERIFY: how the further 30% of the rest is measured — Product team]] |
| `enclosure.open.factor` | 0.85 | × nominal coverage | Assumption: no overhead cover, so no 'heat cloud' and more wind exposure (Planning Guide v1.2 Step 01, qualitative only) | Product team | [[VERIFY: coverage derate for fully open spaces — Product team]] |
| `enclosure.partial.factor` | 1 | × nominal coverage | Assumption: Lookbook coverage treated as the partially covered reference case | Product team | [[VERIFY: which setting the Lookbook coverage figures assume — Product team]] |
| `enclosure.covered.factor` | 1.1 | × nominal coverage | Assumption: a cover traps a 'heat cloud' that adds a convective boost (Planning Guide v1.2 Step 01, qualitative only) | Product team | [[VERIFY: coverage uplift for covered spaces — Product team]] |
| `climate.mild.factor` | 1 | × coverage | Assumption. Planning Guide v1.2 Step 05 says colder states may need more heaters for the same space (its example: 2 heaters in California, 3 in Massachusetts for 20 × 10 ft) | Product team | [[VERIFY: climate derate factors and the temperature bands that define them — Product team]] |
| `climate.cool.factor` | 0.85 | × coverage | Assumption (see mild) | Product team | [[VERIFY: climate derate factors — Product team]] |
| `climate.cold.factor` | 0.7 | × coverage | Assumption (see mild). Note: the Planning Guide's example (2 gas heaters for 200 ft² in California) implies a layout or overlap allowance this tool does not model | Product team | [[VERIFY: climate derate factors — Product team]] |
| `mounting.min_wall_mount_in` | 72 | in above floor | Planning Guide v1.2 (2021) Step 06; data/product-facts.json principles.codes-electric | Product team | [[VERIFY: 2026 minimum wall-mount height per model — Product team]] |
| `mounting.min_ceiling_mount_in` | 96 | in above floor | Planning Guide v1.2 (2021) Step 06 (varies with output) | Product team | [[VERIFY: 2026 minimum ceiling-mount height per model — Product team]] |
| `mounting.default_height_ft` | 9 | ft | Form default only | Digital marketing | [[VERIFY: default mount height shown in the form — Digital marketing]] |
| `mounting.height_bands` | [{"up_to_ft":10,"factor":1},{"up_to_ft":12,"factor":0.9},{"up_to_ft":99,"factor":0.8}] | × coverage by mount height (built-in heaters only) | Assumption. Lookbook 2026 notes coverage varies with mounting height but publishes no curve | Product team | [[VERIFY: coverage by mount height per model — Product team]] |
| `mounting.max_recommended_ft` | 14 | ft | Assumption: above this the result suggests a suspension pole (Planning Guide v1.2 Step 07 lists suspension poles to bring units down in high ceilings) | Product team | [[VERIFY: height above which to suggest a suspension pole — Product team]] |
| `layout.overlap_factor` | 1 | × effective coverage (1.0 = no allowance for overlap or awkward shapes) | Assumption. The Planning Guide v1.2 Step 05 example recommends 2 gas heaters for a 20 × 10 ft patio in California although one heater's nominal coverage exceeds 200 ft², which suggests an overlap or layout allowance | Product team | [[VERIFY: overlap / layout allowance to apply to nominal coverage — Product team]] |
| `products[0] (platinum-electric-2300).coverage_ft2` | 65 | ft² | Lookbook 2026 p.21: range 65–143 ft² across 2300/3400/4500W; lowest wattage mapped to the low end | Product team | [[VERIFY: coverage of the 2300W model — Product team]] |
| `products[0] (platinum-electric-2300).watts` | 2300 | W | Lookbook 2026 p.21 | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `products[1] (platinum-electric-3400).coverage_ft2` | 108 | ft² | bromic.com product page https://www.bromic.com/product/platinum-smart-heat-electric/ (read 29 Oct 2026) spec table: 3400W, 108 ft²; replaces the 104 ft² interpolation | Product team | [[VERIFY: coverage of the 3400W model — Product team]] |
| `products[1] (platinum-electric-3400).watts` | 3400 | W | Lookbook 2026 p.21 | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `products[2] (platinum-electric-4500).coverage_ft2` | 143 | ft² | Lookbook 2026 p.21: highest wattage mapped to the high end of 65–143 ft² | Product team | [[VERIFY: coverage of the 4500W model — Product team]] |
| `products[2] (platinum-electric-4500).watts` | 4500 | W | Lookbook 2026 p.21 | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `products[3] (eclipse-electric).coverage_ft2` | 121 | ft² | Lookbook 2026 p.27 | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `products[3] (eclipse-electric).watts` | null | W | Not published in Lookbook 2026 | Product team | [[VERIFY: Eclipse Electric wattage — Product team]] |
| `products[4] (eclipse-freestanding).coverage_ft2` | 121 | ft² | Lookbook 2026 p.33 | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `products[4] (eclipse-freestanding).watts` | null | W | Not published in Lookbook 2026 | Product team | [[VERIFY: Eclipse Freestanding wattage and plug type — Product team]] |
| `products[5] (tungsten-freestanding-gas).coverage_ft2` | 215 | ft² | Lookbook 2026 p.39 | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `products[5] (tungsten-freestanding-gas).btu` | 38000 | BTU/hr | Lookbook 2026 p.39 (freestanding only) | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `products[6] (tungsten-electric-coastal).coverage_ft2` | [64,144] | ft² (range by model and size) | Lookbook 2026 pp.7, 15 | Product team | [[VERIFY: launch date and per-model coverage — Product team]] |
| `products[7] (tungsten-electric-select).coverage_ft2` | [64,144] | ft² (range by model and size) | Lookbook 2026 pp.11, 15 | Product team | [[VERIFY: launch date and per-model coverage — Product team]] |
| `products[8] (platinum-gas-s).coverage_ft2` | 160 | ft² | bromic.com product page https://www.bromic.com/product/platinum-smart-heat-gas/ (read 29 Oct 2026) spec table: 160 ft² | Product team | [[VERIFY: Platinum Gas coverage per model — Product team]] |
| `products[9] (platinum-gas-l).coverage_ft2` | 215 | ft² | bromic.com product page https://www.bromic.com/product/platinum-smart-heat-gas/ (read 29 Oct 2026) spec table: 215 ft² | Product team | [[VERIFY: Platinum Gas coverage per model — Product team]] |
| `products[10] (tungsten-gas-builtin-s).coverage_ft2` | 160 | ft² | bromic.com product page https://www.bromic.com/product/tungsten-smart-heat-gas/ (read 29 Oct 2026) spec table: 160 ft². Output is not shown: Tungsten gas BTU stays unpublished until verified | Product team | [[VERIFY: Tungsten Gas built-in coverage and BTU — Product team]] |
| `products[11] (tungsten-gas-builtin-l).coverage_ft2` | 215 | ft² | bromic.com product page https://www.bromic.com/product/tungsten-smart-heat-gas/ (read 29 Oct 2026) spec table: 215 ft². Output is not shown: Tungsten gas BTU stays unpublished until verified | Product team | [[VERIFY: Tungsten Gas built-in coverage and BTU — Product team]] |
| `products[12] (tungsten-electric-2000).coverage_ft2` | 65 | ft² | bromic.com product page https://www.bromic.com/product/tungsten-smart-heat-electric/ (read 29 Oct 2026) spec table: 2000 W, 65 ft² | Product team | [[VERIFY: coverage of the Tungsten Smart-Heat Electric 2000W — Product team]] |
| `products[12] (tungsten-electric-2000).watts` | 2000 | W | bromic.com product page https://www.bromic.com/product/tungsten-smart-heat-electric/ (read 29 Oct 2026) | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `products[13] (tungsten-electric-3000).coverage_ft2` | 100 | ft² | bromic.com product page https://www.bromic.com/product/tungsten-smart-heat-electric/ (read 29 Oct 2026) spec table: 3000 W, 100 ft² | Product team | [[VERIFY: coverage of the Tungsten Smart-Heat Electric 3000W — Product team]] |
| `products[13] (tungsten-electric-3000).watts` | 3000 | W | bromic.com product page https://www.bromic.com/product/tungsten-smart-heat-electric/ (read 29 Oct 2026) | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `products[14] (tungsten-electric-4000).coverage_ft2` | 130 | ft² | bromic.com product page https://www.bromic.com/product/tungsten-smart-heat-electric/ (read 29 Oct 2026) spec table: 4000 W, 130 ft² | Product team | [[VERIFY: coverage of the Tungsten Smart-Heat Electric 4000W — Product team]] |
| `products[14] (tungsten-electric-4000).watts` | 4000 | W | bromic.com product page https://www.bromic.com/product/tungsten-smart-heat-electric/ (read 29 Oct 2026) | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `products[15] (tungsten-electric-6000).coverage_ft2` | 160 | ft² | bromic.com product page https://www.bromic.com/product/tungsten-smart-heat-electric/ (read 29 Oct 2026) spec table: 6000 W, 160 ft² | Product team | [[VERIFY: coverage of the Tungsten Smart-Heat Electric 6000W — Product team]] |
| `products[15] (tungsten-electric-6000).watts` | 6000 | W | bromic.com product page https://www.bromic.com/product/tungsten-smart-heat-electric/ (read 29 Oct 2026) | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `products[16] (cobalt-4000).coverage_ft2` | 130 | ft² | bromic.com product page https://www.bromic.com/product/cobalt-smart-heat-electric/ (read 29 Oct 2026) spec table: 4000 W, 130 ft² | Product team | [[VERIFY: coverage of the Cobalt Smart-Heat Electric 4000W — Product team]] |
| `products[16] (cobalt-4000).watts` | 4000 | W | bromic.com product page https://www.bromic.com/product/cobalt-smart-heat-electric/ (read 29 Oct 2026) | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `products[17] (cobalt-6000).coverage_ft2` | 160 | ft² | bromic.com product page https://www.bromic.com/product/cobalt-smart-heat-electric/ (read 29 Oct 2026) spec table: 6000 W, 160 ft² | Product team | [[VERIFY: coverage of the Cobalt Smart-Heat Electric 6000W — Product team]] |
| `products[17] (cobalt-6000).watts` | 6000 | W | bromic.com product page https://www.bromic.com/product/cobalt-smart-heat-electric/ (read 29 Oct 2026) | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `controls.affinity.max_heaters_per_controller` | null | heaters (or kW) per controller | Worked out per model from max_kw_per_channel and the heater wattage (one channel per zone) | Product team | [[VERIFY: maximum heaters or load per Affinity channel — Product team]] |
| `controls.affinity.max_kw_per_channel` | 6 | kW per controller channel at 208–277 V | bromic.com product page https://www.bromic.com/product/affinity-smart-heat-dimmer-controllers/ (read 29 Oct 2026); same on the On/Off page | Product team | [[VERIFY: Affinity capacity per channel at 208 V and 240 V — Product team]] |
| `controls.eclipse.max_heaters_per_controller` | 1 | Eclipse heaters per controller channel | bromic.com product page https://www.bromic.com/product/affinity-smart-heat-eclipse-controllers/ (read 29 Oct 2026): one Eclipse heater per channel | Product team | [[VERIFY: heaters per Eclipse controller; whether Eclipse Freestanding uses the same controller — Product team]] |
| `controls.gas-freestanding.max_heaters_per_controller` | null | heaters per controller | Not published | Product team | [[VERIFY: control options for Tungsten Freestanding Gas — Product team]] |
| `controls.gas-builtin.max_heaters_per_controller` | 10 | gas heaters per On/Off channel | bromic.com product page https://www.bromic.com/product/affinity-smart-heat-on-off-controllers/ (read 29 Oct 2026): up to 10 gas heaters (or 6,000 W) per channel; Platinum Gas FAQ: on/off only | Product team | [[VERIFY: On/Off control of Platinum Gas and Tungsten Gas built-in (the On/Off spec table lists only electric) — Product team]] |
| `seating.ft2_per_seat` | 20 | ft² of heated patio a seat, aisles and breathing room included | NAFEM space-planning chart as published in the Restaurant Furniture seating capacity guide (https://www.restaurant-furniture.com/resources/guides/restaurant-seating-capacity-guide): full-service dining 12–15 ft² a seat, fine dining 18–20. The top of the range is used so tables are not crammed (owner, 30 Oct 2026) | Digital marketing | [[VERIFY: open the NAFEM chart itself and confirm the 18–20 ft² fine-dining figure — Digital marketing]] |
| `seating.freestanding_max_seats` | 4 | seats a freestanding heater can warm | Owner rule (Leadership, 30 Oct 2026): guests block the radiant heat of a freestanding heater (templates/calculation-model.md) | Leadership | verified |
