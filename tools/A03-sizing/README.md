# A03 — Sizing calculator ("How many heaters does your space need?")

**Asset:** A03 · **Cell:** RES-CO / ARC-CO · **Status:** draft 0.1 · **Reviewers:** Digital marketing (logic, form), 454 Creative (embed), Product team (every product value)

## What it does
The visitor picks the broad shape of the space (rectangle, L, U or courtyard, long and narrow, round), sets its size with a number
or a slider and how cold the evenings are (mild / cool / cold), then taps a heater picture (Platinum Electric, Tungsten Select,
Tungsten Coastal, Tungsten Classic, Eclipse, Eclipse Freestanding, Platinum Gas, Tungsten Gas, Tungsten Portable, or "Help me
choose"). A chosen model with more than one output shows an **Output** dropdown with only the outputs it is made in (Coastal 4 and
6 kW; Classic and Select 2, 3, 4 and 6 kW; Platinum 2300, 3400 and 4500 W); "Best fit" is the default, and a lower output gives more
heaters. Then the mount (recessed, ceiling, wall) and the **ceiling height** (the height on the wall for a wall mount). Every heater
card shows its own live count. The page opens on its title only. The stage beside the inputs (first on a phone) has two views,
**Plan · 3D**, and two lights, **Day · Evening**. The plan is an architect's top-down drawing to scale: deck boards or stone
pavers, furniture from the seat count (20 ft² a seat), each heater drawn to its real footprint (Tungsten Series II 1144 / 1436 mm
by 183 mm, Platinum Electric 840 / 1275 / 1351 mm by 182 mm, Eclipse 27.6 in across, Platinum Gas 22.1 / 29.8 in, Tungsten Gas 19.3 /
25.4 in) with its reach as a warm glow, dimension lines, a scale bar and a north mark. Under the stage: the count, the model and its
controls; below the inputs, the specification (output, coverage here, mounting, heater height, load, finish, warranty) and the
bill of materials (controllers, the app, poles, recess kits) with quantities.

**What it no longer asks, and why** (owner review, 29 Nov 2026): the cover question is gone, because the planner always assumes a
covered space ("assume covered and move on"); zones are gone, because zones are set in the app and the hardware follows from the
heaters (one channel carries up to 6 kW); the intro paragraph is gone. The walls question shows only when gas is the chosen fuel.
"Is three-phase power available?" (yes / no / not sure) shows only when the answer changes the controllers (three channels or more).

**3D** (`view3d.js`, loaded only when 3D is first opened): the same space under its roof, walls only where the gas question or a
wall mount puts them, furniture to scale, and the heaters exactly where the specification puts them: recessed in the ceiling, on
Tungsten Series II's single post (Select, Coastal) or its brackets (Classic), on Platinum's pole, on Eclipse's twin or straight
pole, each pole at the length the bill of materials names. Heaters hang level, black, Tungsten with its end covers (stainless on
Classic) and its Diamond Pattern or wireframe front. Orbit, zoom and pan by mouse or touch; arrow keys turn, +/− zoom, 0 resets.
three.js r160 is vendored in `vendor/` (MIT, `vendor/LICENSE-three.txt`) and is never inlined. Without WebGL, or opened from
file://, the 3D view says so and the plan stays. Heater positions are illustrative (`placeHeaters`). The full report (every model
that fits, the controls for each, electrical load, the assumptions) sits behind the lead form.

## How it counts
`count = ceil(area ÷ (nominal coverage × covered 1.1 × climate × heater height × layout))`. The covered factor always applies.
The height factor uses the heater's own height after any pole; freestanding heaters take none. Freestanding heaters also warm four
seats at most (calculation model).

**Heights and poles** (`heights`, `poles`): owner-approved ranges for the heater itself: Tungsten Series II 2 and 3 kW 8–9 ft,
4 kW 8–10 ft, 6 kW 8–12 ft; Platinum 2300 and 3400 W 8–9 ft, 4500 W 8–10 ft; Eclipse head 8 ft or more (the planner caps it at 12 ft,
`[[VERIFY]]`). Above the range a pole brings the heater down: Platinum 8 in (in the box), 2 ft, 4 ft; Eclipse 8 in, 24 in (twin, in
the box), 48 in; Classic the 3 ft Tungsten pole (`[[VERIFY]]`: Series I accessory, same mounting as Series I). Select and Coastal have
no suspension pole confirmed (the Series II framework lists none), so above their range they are not offered. A recessed heater above
its range hangs on a pole instead; a wall heater sits at the top of its range. Where no pole reaches the range the model is not
offered and the result says why in one line. Caps on the ceiling height: Tungsten Select and Coastal 9 / 9 / 10 / 12 ft (2 / 3 / 4 /
6 kW); Classic 12 / 12 / 13 / 15 ft; Platinum 2300 and 3400 W 13 ft, 4500 W 14 ft; Eclipse 16 ft. Gas heaters have no range here and
keep the note to ask about a mounting pole above 14 ft.

**Recess kits** (`recess_kits`; owner, 29 Nov 2026: "No recess kits in BOM when mounting is recessed"): every recessed heater
adds one recess kit to the bill of materials, with its picture, its name exactly as the product data gives it and the cavity it
needs, in the specification's kit list, the line under the plan, the report's list and every row of the comparison table.
Tungsten Select: Low-Clearance Recess Kit, 7.5 in (190.5 mm), dual fan-ventilated, recess box supplied (Series II framework
`accessories`, product facts). Tungsten Coastal: Marine-grade low-clearance recess kit (powder-coated 316 stainless), 7.5 in
(190.5 mm). Tungsten Classic: the Tungsten recess kit, as Classic keeps Series I mounting (product facts); its cavity is the Series I
guidance of at least 20 in (508 mm) with an installer-built box (`[[VERIFY]]`: kit name, part numbers and cavity for Classic).
Platinum Electric: Platinum Electric Low-Clearance Recess Kit, 7.1 in (180 mm), sized to the heater. The planner asks no cavity depth,
so Platinum defaults to the low-clearance kit and names the standard kit (10 in above the heater, 13.8 in for 4500 W) as the
alternative. No part numbers are published in the product data (`[[VERIFY]]`). Eclipse and gas never recess: their `mounts` list no
`recessed`, and a recessed heater above its range hangs on a pole and takes no kit.

**Controls** (owner, 29 Nov 2026: count controllers, not channels; never recommend manual switches): each Affinity channel carries
up to 6 kW at 208–277 V, so heaters share a channel up to 6 kW (bromic.com: two 2300 W Platinum on one channel; deck B3: two 3 kW
Tungsten) and a 4 or 6 kW heater has its own. Eclipse takes one heater a channel on the Eclipse controller (1 or 5 channels); gas up
to 10 a channel on the On/Off. The planner picks the fewest controllers from the sizes made (1, 2, 5), mixing sizes for the remainder
and then the fewest spare channels; the 5-channel needs three-phase power, so without it the 2- and 1-channel are used. 20 × 6 kW =
20 channels: 4 × 5-channel, or 10 × 2-channel. 7 channels: 5 + 2, or 2 + 2 + 2 + 1. "Not sure" shows both. Dimmer for electric, On/Off
for gas, the Eclipse controller for Eclipse, the Eclipse Dimmer Controller and remote in the box with Eclipse Freestanding; the app once.
Each channel runs on its own dedicated circuit. Wi-Fi and app features need compatible Affinity controls, sold separately.

The openness rule is a gas rule (owner, 28 Nov 2026): a gas plan asks how many walls are around the space; mostly closed stops a
gas-only result and drops gas from an "either" result. Electric has no openness gate. The walls never change the count. Classic
(January 2027) is sized when chosen by name and shows its launch date; "Help me choose" recommends only available models.

## Files
| File | Role |
|---|---|
| `images.json` | Product and controls photos from `images/library` on clean white, webp data URIs up to 520 px wide, made by `make-images.py` from the image ids in `config.json` (`families`, `controls_images`) |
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
| `enclosure.covered.factor` | 1.1 | × nominal coverage | Assumption: a cover traps a 'heat cloud' that adds a convective boost (Planning Guide v1.2 Step 01, qualitative only) | Product team | [[VERIFY: coverage uplift for covered spaces — Product team]] |
| `climate.mild.factor` | 1 | × coverage | Assumption. Planning Guide v1.2 Step 05 says colder states may need more heaters for the same space (its example: 2 heaters in California, 3 in Massachusetts for 20 × 10 ft) | Product team | [[VERIFY: climate derate factors and the temperature bands that define them — Product team]] |
| `climate.cool.factor` | 0.85 | × coverage | Assumption (see mild) | Product team | [[VERIFY: climate derate factors — Product team]] |
| `climate.cold.factor` | 0.7 | × coverage | Assumption (see mild). Note: the Planning Guide's example (2 gas heaters for 200 ft² in California) implies a layout or overlap allowance this tool does not model | Product team | [[VERIFY: climate derate factors — Product team]] |
| `mounting.min_wall_mount_in` | 72 | in above floor | Planning Guide v1.2 (2021) Step 06; data/product-facts.json principles.codes-electric | Product team | [[VERIFY: 2026 minimum wall-mount height per model — Product team]] |
| `mounting.min_ceiling_mount_in` | 96 | in above floor | Planning Guide v1.2 (2021) Step 06 (varies with output) | Product team | [[VERIFY: 2026 minimum ceiling-mount height per model — Product team]] |
| `mounting.default_height_ft` | 9 | ft | Form default only | Digital marketing | [[VERIFY: default mount height shown in the form — Digital marketing]] |
| `mounting.height_bands` | [{"up_to_ft":10,"factor":1},{"up_to_ft":12,"factor":0.9},{"up_to_ft":99,"factor":0.8}] | × coverage by mount height (built-in heaters only) | Assumption. Lookbook 2026 notes coverage varies with mounting height but publishes no curve | Product team | [[VERIFY: coverage by mount height per model — Product team]] |
| `mounting.max_recommended_ft` | 14 | ft | Assumption, for heaters without an owner-approved height range (gas): above this the result suggests a suspension pole (Planning Guide v1.2 Step 07 lists suspension poles to bring units down in high ceilings) | Product team | [[VERIFY: height above which to suggest a suspension pole — Product team]] |
| `mounting.max_height_input_ft` | 30 | ft | Tool guard rail, not a product fact: the highest ceiling the form accepts | Digital marketing | [[VERIFY: highest ceiling the form should accept — Digital marketing]] |
| `layout.overlap_factor` | 1 | × effective coverage (1.0 = no allowance for overlap or awkward shapes) | Assumption. The Planning Guide v1.2 Step 05 example recommends 2 gas heaters for a 20 × 10 ft patio in California although one heater's nominal coverage exceeds 200 ft², which suggests an overlap or layout allowance | Product team | [[VERIFY: overlap / layout allowance to apply to nominal coverage — Product team]] |
| `products[0] (tungsten-classic-2000).coverage_ft2` | 65 | ft² | data/product-facts.json tungsten-classic / tungsten-select / tungsten-coastal coverage_ft2 (owner, 28 Nov 2026: 65 / 100 / 130 / 160 ft² for 2 / 3 / 4 / 6 kW; Classic and Select give the same heat coverage) | Product team | [[VERIFY: coverage of the Tungsten Classic 2000W — Product team]] |
| `products[0] (tungsten-classic-2000).watts` | 2000 | W | data/product-facts.json tungsten-classic wattages_w | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `products[1] (tungsten-classic-3000).coverage_ft2` | 100 | ft² | data/product-facts.json tungsten-classic / tungsten-select / tungsten-coastal coverage_ft2 (owner, 28 Nov 2026: 65 / 100 / 130 / 160 ft² for 2 / 3 / 4 / 6 kW; Classic and Select give the same heat coverage) | Product team | [[VERIFY: coverage of the Tungsten Classic 3000W — Product team]] |
| `products[1] (tungsten-classic-3000).watts` | 3000 | W | data/product-facts.json tungsten-classic wattages_w | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `products[2] (tungsten-classic-4000).coverage_ft2` | 130 | ft² | data/product-facts.json tungsten-classic / tungsten-select / tungsten-coastal coverage_ft2 (owner, 28 Nov 2026: 65 / 100 / 130 / 160 ft² for 2 / 3 / 4 / 6 kW; Classic and Select give the same heat coverage) | Product team | [[VERIFY: coverage of the Tungsten Classic 4000W — Product team]] |
| `products[2] (tungsten-classic-4000).watts` | 4000 | W | data/product-facts.json tungsten-classic wattages_w | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `products[3] (tungsten-classic-6000).coverage_ft2` | 160 | ft² | data/product-facts.json tungsten-classic / tungsten-select / tungsten-coastal coverage_ft2 (owner, 28 Nov 2026: 65 / 100 / 130 / 160 ft² for 2 / 3 / 4 / 6 kW; Classic and Select give the same heat coverage) | Product team | [[VERIFY: coverage of the Tungsten Classic 6000W — Product team]] |
| `products[3] (tungsten-classic-6000).watts` | 6000 | W | data/product-facts.json tungsten-classic wattages_w | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `products[4] (tungsten-select-2000).coverage_ft2` | 65 | ft² | data/product-facts.json tungsten-classic / tungsten-select / tungsten-coastal coverage_ft2 (owner, 28 Nov 2026: 65 / 100 / 130 / 160 ft² for 2 / 3 / 4 / 6 kW; Classic and Select give the same heat coverage) | Product team | [[VERIFY: coverage of the Tungsten Select 2000W — Product team]] |
| `products[4] (tungsten-select-2000).watts` | 2000 | W | data/product-facts.json tungsten-select wattages_w | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `products[5] (tungsten-select-3000).coverage_ft2` | 100 | ft² | data/product-facts.json tungsten-classic / tungsten-select / tungsten-coastal coverage_ft2 (owner, 28 Nov 2026: 65 / 100 / 130 / 160 ft² for 2 / 3 / 4 / 6 kW; Classic and Select give the same heat coverage) | Product team | [[VERIFY: coverage of the Tungsten Select 3000W — Product team]] |
| `products[5] (tungsten-select-3000).watts` | 3000 | W | data/product-facts.json tungsten-select wattages_w | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `products[6] (tungsten-select-4000).coverage_ft2` | 130 | ft² | data/product-facts.json tungsten-classic / tungsten-select / tungsten-coastal coverage_ft2 (owner, 28 Nov 2026: 65 / 100 / 130 / 160 ft² for 2 / 3 / 4 / 6 kW; Classic and Select give the same heat coverage) | Product team | [[VERIFY: coverage of the Tungsten Select 4000W — Product team]] |
| `products[6] (tungsten-select-4000).watts` | 4000 | W | data/product-facts.json tungsten-select wattages_w | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `products[7] (tungsten-select-6000).coverage_ft2` | 160 | ft² | data/product-facts.json tungsten-classic / tungsten-select / tungsten-coastal coverage_ft2 (owner, 28 Nov 2026: 65 / 100 / 130 / 160 ft² for 2 / 3 / 4 / 6 kW; Classic and Select give the same heat coverage) | Product team | [[VERIFY: coverage of the Tungsten Select 6000W — Product team]] |
| `products[7] (tungsten-select-6000).watts` | 6000 | W | data/product-facts.json tungsten-select wattages_w | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `products[8] (tungsten-coastal-4000).coverage_ft2` | 130 | ft² | data/product-facts.json tungsten-classic / tungsten-select / tungsten-coastal coverage_ft2 (owner, 28 Nov 2026: 65 / 100 / 130 / 160 ft² for 2 / 3 / 4 / 6 kW; Classic and Select give the same heat coverage) | Product team | [[VERIFY: coverage of the Tungsten Coastal 4000W — Product team]] |
| `products[8] (tungsten-coastal-4000).watts` | 4000 | W | data/product-facts.json tungsten-coastal wattages_w | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `products[9] (tungsten-coastal-6000).coverage_ft2` | 160 | ft² | data/product-facts.json tungsten-classic / tungsten-select / tungsten-coastal coverage_ft2 (owner, 28 Nov 2026: 65 / 100 / 130 / 160 ft² for 2 / 3 / 4 / 6 kW; Classic and Select give the same heat coverage) | Product team | [[VERIFY: coverage of the Tungsten Coastal 6000W — Product team]] |
| `products[9] (tungsten-coastal-6000).watts` | 6000 | W | data/product-facts.json tungsten-coastal wattages_w | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `products[10] (platinum-electric-2300).coverage_ft2` | 65 | ft² | Lookbook 2026 p.21: range 65–143 ft² across 2300/3400/4500W; lowest wattage mapped to the low end | Product team | [[VERIFY: coverage of the 2300W model — Product team]] |
| `products[10] (platinum-electric-2300).watts` | 2300 | W | Lookbook 2026 p.21 | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `products[11] (platinum-electric-3400).coverage_ft2` | 108 | ft² | bromic.com product page https://www.bromic.com/product/platinum-smart-heat-electric/ (read 29 Oct 2026) spec table: 3400W, 108 ft²; replaces the 104 ft² interpolation | Product team | [[VERIFY: coverage of the 3400W model — Product team]] |
| `products[11] (platinum-electric-3400).watts` | 3400 | W | Lookbook 2026 p.21 | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `products[12] (platinum-electric-4500).coverage_ft2` | 143 | ft² | Lookbook 2026 p.21: highest wattage mapped to the high end of 65–143 ft² | Product team | [[VERIFY: coverage of the 4500W model — Product team]] |
| `products[12] (platinum-electric-4500).watts` | 4500 | W | Lookbook 2026 p.21 | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `products[13] (eclipse-electric).coverage_ft2` | 121 | ft² | Lookbook 2026 p.27 | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `products[13] (eclipse-electric).watts` | null | W | Not published in Lookbook 2026 | Product team | [[VERIFY: Eclipse Electric wattage — Product team]] |
| `products[14] (eclipse-freestanding).coverage_ft2` | 121 | ft² | Lookbook 2026 p.33 | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `products[14] (eclipse-freestanding).watts` | null | W | Not published in Lookbook 2026 | Product team | [[VERIFY: Eclipse Freestanding wattage and plug type — Product team]] |
| `products[15] (tungsten-freestanding-gas).coverage_ft2` | 215 | ft² | Lookbook 2026 p.39 | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `products[15] (tungsten-freestanding-gas).btu` | 38000 | BTU/hr | Lookbook 2026 p.39 (freestanding only) | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `products[16] (platinum-gas-s).coverage_ft2` | 160 | ft² | bromic.com product page https://www.bromic.com/product/platinum-smart-heat-gas/ (read 29 Oct 2026) spec table: 160 ft² | Product team | [[VERIFY: Platinum Gas coverage per model — Product team]] |
| `products[17] (platinum-gas-l).coverage_ft2` | 215 | ft² | bromic.com product page https://www.bromic.com/product/platinum-smart-heat-gas/ (read 29 Oct 2026) spec table: 215 ft² | Product team | [[VERIFY: Platinum Gas coverage per model — Product team]] |
| `products[18] (tungsten-gas-builtin-s).coverage_ft2` | 160 | ft² | bromic.com product page https://www.bromic.com/product/tungsten-smart-heat-gas/ (read 29 Oct 2026) spec table: 160 ft². Output is not shown: Tungsten gas BTU stays unpublished until verified | Product team | [[VERIFY: Tungsten Gas built-in coverage and BTU — Product team]] |
| `products[19] (tungsten-gas-builtin-l).coverage_ft2` | 215 | ft² | bromic.com product page https://www.bromic.com/product/tungsten-smart-heat-gas/ (read 29 Oct 2026) spec table: 215 ft². Output is not shown: Tungsten gas BTU stays unpublished until verified | Product team | [[VERIFY: Tungsten Gas built-in coverage and BTU — Product team]] |
| `controls.affinity.channel_sizes` | [1,2,5] | channels a controller | data/product-facts.json affinity-controls site.facts dimmer.channels and on_off.channels (bromic.com, read 29 Oct 2026) | Product team | [[VERIFY: controller capacities and compatibility — Product team]] |
| `controls.affinity.three_phase_only` | [5] | channel sizes that need three-phase power | Owner (heat planner review, 29 Nov 2026): the 5-channel needs three-phase power; bromic.com Dimmer and On/Off 5-channel spec: 6 kW a channel on each three-phase supply (3-120/208 V, 3N-277/480 V and others) | Product team | [[VERIFY: single-phase supply options for the 5-channel controllers — Product team]] |
| `controls.affinity.max_heaters_per_controller` | null | heaters (or kW) per controller | Worked out per model from max_kw_per_channel and the heater wattage (one channel per zone) | Product team | [[VERIFY: maximum heaters or load per Affinity channel — Product team]] |
| `controls.affinity.max_kw_per_channel` | 6 | kW per controller channel at 208–277 V | bromic.com product page https://www.bromic.com/product/affinity-smart-heat-dimmer-controllers/ (read 29 Oct 2026); same on the On/Off page | Product team | [[VERIFY: Affinity capacity per channel at 208 V and 240 V — Product team]] |
| `controls.eclipse.channel_sizes` | [1,5] | channels a controller | data/product-facts.json affinity-controls site.facts eclipse.channels (bromic.com, read 29 Oct 2026) | Product team | [[VERIFY: controller capacities and compatibility — Product team]] |
| `controls.eclipse.three_phase_only` | [5] | channel sizes that need three-phase power | Owner (heat planner review, 29 Nov 2026): the 5-channel needs three-phase power; bromic.com Eclipse 5-channel spec: 6 kW a channel on three-phase supplies only | Product team | [[VERIFY: single-phase supply options for the 5-channel Eclipse controller — Product team]] |
| `controls.eclipse.max_heaters_per_controller` | 1 | Eclipse heaters per controller channel | bromic.com product page https://www.bromic.com/product/affinity-smart-heat-eclipse-controllers/ (read 29 Oct 2026): one Eclipse heater per channel | Product team | [[VERIFY: heaters per Eclipse controller; whether Eclipse Freestanding uses the same controller — Product team]] |
| `controls.gas-freestanding.max_heaters_per_controller` | null | heaters per controller | Not published | Product team | [[VERIFY: control options for Tungsten Freestanding Gas — Product team]] |
| `controls.gas-builtin.channel_sizes` | [1,2,5] | channels a controller | data/product-facts.json affinity-controls site.facts on_off.channels (bromic.com, read 29 Oct 2026) | Product team | [[VERIFY: controller capacities and compatibility — Product team]] |
| `controls.gas-builtin.three_phase_only` | [5] | channel sizes that need three-phase power | Owner (heat planner review, 29 Nov 2026): the 5-channel needs three-phase power; bromic.com On/Off 5-channel spec: each three-phase setting | Product team | [[VERIFY: single-phase supply options for the 5-channel On/Off controller — Product team]] |
| `controls.gas-builtin.max_heaters_per_controller` | 10 | gas heaters per On/Off channel | bromic.com product page https://www.bromic.com/product/affinity-smart-heat-on-off-controllers/ (read 29 Oct 2026): up to 10 gas heaters (or 6,000 W) per channel; Platinum Gas FAQ: on/off only | Product team | [[VERIFY: On/Off control of Platinum Gas and Tungsten Gas built-in (the On/Off spec table lists only electric) — Product team]] |
| `seating.ft2_per_seat` | 20 | ft² of heated patio a seat, aisles and breathing room included | NAFEM space-planning chart as published in the Restaurant Furniture seating capacity guide (https://www.restaurant-furniture.com/resources/guides/restaurant-seating-capacity-guide): full-service dining 12–15 ft² a seat, fine dining 18–20. The top of the range is used so tables are not crammed (owner, 30 Oct 2026) | Digital marketing | [[VERIFY: open the NAFEM chart itself and confirm the 18–20 ft² fine-dining figure — Digital marketing]] |
| `seating.freestanding_max_seats` | 4 | seats a freestanding heater can warm | Owner rule (Leadership, 30 Oct 2026): guests block the radiant heat of a freestanding heater (templates/calculation-model.md) | Leadership | verified |
| `heights.tungsten-s2-2000.min_ft` | 8 | ft | Owner-approved recommended mounting heights (data/product-facts.json mount_heights, owner 27 Nov 2026; Platinum and Eclipse confirmed by the owner in the heat planner review, 29 Nov 2026) | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `heights.tungsten-s2-2000.max_ft` | 9 | ft | Owner-approved recommended mounting heights (data/product-facts.json mount_heights, owner 27 Nov 2026; Platinum and Eclipse confirmed by the owner in the heat planner review, 29 Nov 2026) | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `heights.tungsten-s2-3000.min_ft` | 8 | ft | Owner-approved recommended mounting heights (data/product-facts.json mount_heights, owner 27 Nov 2026; Platinum and Eclipse confirmed by the owner in the heat planner review, 29 Nov 2026) | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `heights.tungsten-s2-3000.max_ft` | 9 | ft | Owner-approved recommended mounting heights (data/product-facts.json mount_heights, owner 27 Nov 2026; Platinum and Eclipse confirmed by the owner in the heat planner review, 29 Nov 2026) | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `heights.tungsten-s2-4000.min_ft` | 8 | ft | Owner-approved recommended mounting heights (data/product-facts.json mount_heights, owner 27 Nov 2026; Platinum and Eclipse confirmed by the owner in the heat planner review, 29 Nov 2026) | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `heights.tungsten-s2-4000.max_ft` | 10 | ft | Owner-approved recommended mounting heights (data/product-facts.json mount_heights, owner 27 Nov 2026; Platinum and Eclipse confirmed by the owner in the heat planner review, 29 Nov 2026) | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `heights.tungsten-s2-6000.min_ft` | 8 | ft | Owner-approved recommended mounting heights (data/product-facts.json mount_heights, owner 27 Nov 2026; Platinum and Eclipse confirmed by the owner in the heat planner review, 29 Nov 2026) | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `heights.tungsten-s2-6000.max_ft` | 12 | ft | Owner-approved recommended mounting heights (data/product-facts.json mount_heights, owner 27 Nov 2026; Platinum and Eclipse confirmed by the owner in the heat planner review, 29 Nov 2026) | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `heights.platinum-2300.min_ft` | 8 | ft | Owner-approved recommended mounting heights (data/product-facts.json mount_heights, owner 27 Nov 2026; Platinum and Eclipse confirmed by the owner in the heat planner review, 29 Nov 2026) | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `heights.platinum-2300.max_ft` | 9 | ft | Owner-approved recommended mounting heights (data/product-facts.json mount_heights, owner 27 Nov 2026; Platinum and Eclipse confirmed by the owner in the heat planner review, 29 Nov 2026) | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `heights.platinum-3400.min_ft` | 8 | ft | Owner-approved recommended mounting heights (data/product-facts.json mount_heights, owner 27 Nov 2026; Platinum and Eclipse confirmed by the owner in the heat planner review, 29 Nov 2026) | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `heights.platinum-3400.max_ft` | 9 | ft | Owner-approved recommended mounting heights (data/product-facts.json mount_heights, owner 27 Nov 2026; Platinum and Eclipse confirmed by the owner in the heat planner review, 29 Nov 2026) | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `heights.platinum-4500.min_ft` | 8 | ft | Owner-approved recommended mounting heights (data/product-facts.json mount_heights, owner 27 Nov 2026; Platinum and Eclipse confirmed by the owner in the heat planner review, 29 Nov 2026) | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `heights.platinum-4500.max_ft` | 10 | ft | Owner-approved recommended mounting heights (data/product-facts.json mount_heights, owner 27 Nov 2026; Platinum and Eclipse confirmed by the owner in the heat planner review, 29 Nov 2026) | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `heights.eclipse.min_ft` | 8 | ft | Owner (heat planner review, 29 Nov 2026): Eclipse head at 8 ft or more; data/product-marketing/eclipse.json (head at least 8 ft above the floor) | Product team | [[VERIFY: sign-off of product-facts.json — Product team]] |
| `heights.eclipse.max_ft` | 12 | ft | Assumption: no upper head height is published for Eclipse; the planner uses the widest owner-approved electric range (Tungsten 6 kW, 8–12 ft). bromic.com: the 48 in pole lowers the head to about 8 ft under high ceilings | Product team | [[VERIFY: highest recommended Eclipse head height — Product team]] |
| `poles.platinum-electric.lengths_in` | [8,24,48] | in (8 in in the box, 2 ft and 4 ft sold separately) | bromic.com Platinum Electric Mounting Poles (read 29 Oct 2026, data/site-inventory.json): 8 in included, 2 ft and 4 ft; heater suspended between 8 and 9 ft; data/product-marketing/platinum-electric.json; owner, 29 Nov 2026 | Product team | [[VERIFY: pole lengths and the heater height each gives — Product team]] |
| `poles.eclipse.lengths_in` | [8,24,48] | in (24 in twin pole in the box; 8 in and 48 in straight poles sold separately) | data/product-facts.json eclipse-electric (single pole 8, 24 or 48 in; 24 in twin pole standard); bromic.com Eclipse poles (the 48 in pole lowers the head to about 8 ft) | Product team | [[VERIFY: pole lengths and the heater height each gives — Product team]] |
| `poles.tungsten-classic.lengths_in` | [36] | in | bromic.com Tungsten Electric Mounting Poles (read 29 Oct 2026, data/site-inventory.json): 3 ft; data/product-facts.json tungsten-classic: same mounting as Series I | Product team | [[VERIFY: that the Series I 3 ft Tungsten pole fits Classic, and its length (a Bromic case study says a 1200 mm pole) — Product team]] |
| `poles.tungsten-select.lengths_in` | [] | in | None listed: data/product-marketing/tungsten-electric-series-ii.json accessories name no suspension pole | Product team | [[VERIFY: suspension pole lengths for Tungsten Select and Coastal — Product team]] |
| `poles.tungsten-coastal.lengths_in` | [] | in | None listed: data/product-marketing/tungsten-electric-series-ii.json accessories name no suspension pole | Product team | [[VERIFY: suspension pole lengths for Tungsten Select and Coastal — Product team]] |
