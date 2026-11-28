---
title: "Knowledge articles and quick answers: evaluation against the new content"
date: 2026-11-28
scope: content/articles (23), content/kb (20)
evaluated_against: data/product-marketing/tungsten-electric-series-ii.json; reports/white-papers/pergola-2027 and pergola-2027-umph; decks/training/*.js (A1–D2); data/retail/retail.json; owner decision of 28 Nov 2026 on the 30% rule
status: review-ready (read-only evaluation; no content changed)
---

# Knowledge Articles: Evaluation, 28 Nov 2026

## 1. Summary

**Verdicts (43 items):** Modify 16 · Upgrade 17 · Keep 10.
Articles: Modify 12, Upgrade 8, Keep 3. Quick answers: Modify 4, Upgrade 9, Keep 7.

**Before editing any item:** `data/product-facts.json` must catch up. Hard rule 3 says product facts come only from that file, and it is behind the framework. It has no Tungsten Classic entry. It gives no wattages, IPX5, heights or tilt for Select and Coastal. It still says Classic carries a 3-year warranty (`warranty_source`, lines 28 and 57), where the owner set Classic at 2 years on 27 Nov (`warranty_note`). Add the Series II facts from the framework first (`tiers`, `upgrades`, `accessories`, `warranty_note`, `tilt_verify`), plus the heights from pergola-2027 source `owner`. Then edit the articles.

**The 5 most urgent fixes**

1. **Tungsten coverage is quoted two ways.** Eleven items give Select and Coastal "64–144 ft²" (Lookbook; product-facts). The training decks (B1, B2, B4, D1) and the pergola paper give Classic and Select "65, 100, 130 and 160 ft²" for 2, 3, 4 and 6 kW. The pergola paper itself notes "the Series II manual lists up to 64–144 ft², to confirm". The Product team has to pick one figure. Then ARC-AW-01, ARC-CO-01, ARC-IN-01, ARC-PP-01, COM-AW-01, RES-AW-01, RES-CO-01, RES-PP-01, ARC-IN-KB1, RES-AW-02 and RES-CO-KB4 all change together.
2. **The "30% open" rule is presented as a blanket rule.** It appears in 12 items, and RES-AW-02 line 93 gets it most wrong: "Fully enclosed sunroom | Not an outdoor heater | A space needs at least 30% of its perimeter open to count as outdoor". The owner ruled today that this is a gas ventilation rule, and that electric radiant heat can warm enclosed spaces. Another agent is rewriting the rule text. Its scope reaches ARC-AW-01:121, ARC-CO-01:91/100/130, BLD-AW-01:116, BLD-PP-01:73, COM-AW-01:80, RES-AW-01:75, RES-CO-01:90, RES-PP-01:104, RES-CO-KB1:58 and RES-PP-KB1:14/46/59 (meta description included).
3. **Two warranty claims are stale.** RES-AW-02:111 says "on the Tungsten collection a seven-year warranty on the elements". The correct statement: Select and Coastal carry 3 years on the heater and 7 on the elements; Classic carries 2 years (`warranty_note`). ARC-IN-01:99 still has `[[VERIFY: warranty term per product]]`, which can now be answered for Series II.
4. **The Good, Better, Best package is built on the wrong products.** BLD-CO-01 lines 72–74 put Platinum in all three tiers. The approved ladder is Good = Tungsten Classic, Better = Tungsten Select, Best = Platinum Electric, with Eclipse as the centrepiece (B2 notes line 328; B1 line 225; pergola paper "The Same Warmth At Every Price Point"). D1 line 273 uses "Platinum or Tungsten Select" for Good. Settle that conflict before the rewrite.
5. **"Flush" is used for the Tungsten recess.** Nine articles say "Recess kits flush-mount Platinum and Tungsten Electric" (ARC-BY-01:87, BLD-BY-01:74, BLD-CO-01:94, BLD-IN-01:136, RES-CO-01:89, RES-PP-01:97, ARC-IN-KB1:40, among others). Two image alts read "Tungsten Coastal recessed flush" (BLD-IN-01:134, RES-PP-01:100). Use "recessed with the dual fan-ventilated low-clearance recess kit in a 7.5 in cavity" for Tungsten. "Flush" stays for Platinum. The same word appears in the pergola paper (ACC, "Solid bays… recess flush"), in D1:189 and in framework pillar p2. Those are outside this review, but they should be fixed in the same pass.

**Gaps:** 10 new items are proposed (section 3). The four High-priority ones:
- heating a pergola, by structure and beam
- recessing a heater in a low ceiling
- heating enclosed spaces with electric radiant heat
- Tungsten Series II against Series I

**Merges:** one, ARC-CO-KB1 into ARC-CO-KB3 (section 4).

## 2. Per-Item Table

Sources are abbreviated as follows:
- **FW:** `data/product-marketing/tungsten-electric-series-ii.json`
- **PWP:** `reports/white-papers/pergola-2027/content.py`
- **B1–D2:** the decks in `decks/training/`
- **PF:** `data/product-facts.json`

### Articles (23)

| id | title | verdict | what is wrong or missing | source to use |
|---|---|---|---|---|
| ARC-AW-01 | Outdoor living design trends 2027 | Upgrade | Line 121: "Bromic's planning rule treats a space as outdoor when at least 30%…" (rule 2 above). Line 128: Select/Coastal "approx. 64–144 ft²" (fix 1). The stats come from the AIA 2025/2026 data; add the AIA Q3 2026 survey (outdoor living rooms up from 40% to 51% net; heated exterior space up from 12% to 16%) and Houzz 2026 (shade structures 35%, +15 pts; 74% of outdoor kitchens covered). Line 95 cites a different "40%" metric (blended indoor/outdoor), so label the two clearly. Add the design-style defaults to the soffit section. Link the Trends 2027 reports. | PWP sources `aia`, `hz26`; B2 lines 178–185; `data/trends-2027.json` |
| ARC-BY-01 | Patio heater submittal checklist | Modify | Line 87: "Recess kits flush-mount Platinum and Tungsten Electric heaters" (fix 5). The checklist rows have no Series II facts. Add: recess cavity 7.5 in for Tungsten, 7.1 in for Platinum, recess box supplied; recessed Series II at least 94 in from floor to face; IPX5; warranty terms (fix 3); finishes (black, white, graphite). | FW `upgrades`, `accessories`, `warranty_note`; D1:189 |
| ARC-CO-01 | Radiant heat: short, medium, long wave | Modify | Lines 91, 100 and 130 present the 30% rule as a blanket rule (rule 2). Line 119 product table: coverage (fix 1); Classic is missing; Coastal is listed without its 4 and 6 kW limit. | FW `tiers`; owner decision 28 Nov |
| ARC-IN-01 | How to specify outdoor heaters (CSI) | Modify | Lines 116–117: "[[VERIFY: wattages]]" is now answerable: Select 2, 3, 4 and 6 kW at 208, 240 and 277 V (2 kW is 240 V only); Coastal 4 and 6 kW at 208 and 240 V. Line 99 warranty VERIFY (fix 3). Add Classic (Jan 2027), IPX5, the tilt to 45° and the pitched-ceiling adaptor (3/12–12/12) to Part 2. Lines 77 and 123 use "flush". | FW `tiers`, `accessories`, `tilt_verify` |
| ARC-PP-01 | Electric outdoor heater code guide | Upgrade | Line 158 coverage (fix 1). Washington C403.11.1 needs a timer or occupancy control. Add that the app gives remote off and timers, but never quote a default timer length (B3 lines 46 and 174; the FW `claim_checks` timer claim is unconfirmed). | B3; FW `claim_checks` |
| BLD-AW-01 | Builder outdoor living upgrades | Upgrade | Line 116 carries the 30% rule (rule 2). Line 134: "Recess kits for flush soffits" (fix 5). Line 136 tiers follow BLD-CO-01 (fix 4). Add D1's three moments (at design, after framing, after finish) and the Classic/Select "same heat at two price points" line. | D1 lines 76 and 272; B1:225 |
| BLD-BY-01 | How to install electric patio heaters | Modify | Line 73: "Set the angle on wall mounts… as the manual allows". Every Series II model tilts to 45°, with bracket stops at 15°, 30° and 45° (owner, 28 Nov). Warn that the Series II manual still says 30° for 4 and 6 kW (`tilt_verify`). Line 74 uses "flush". Add: single post with the cable inside, no visible junction box; wall bracket with 14 in or 18 in reach; pitched-ceiling adaptor; the installer clearances and cut-outs from deck C. | FW `accessories`, `tilt_verify`; `decks/training/c-certified-installer.js` |
| BLD-CO-01 | Good, better, best packages | Modify | Lines 72–74: every tier is Platinum (fix 4). Rebuild the tiers as Classic (Good: 2-year warranty, black, entry price), Select (Better: single post, three colours, IPX5, 3/7-year warranty) and Platinum (Best), with Eclipse over the table. Controls stay in every tier. Line 129 says Good/Better/Best map to "one zone, multiple dimmable zones, recessed smart control": keep that mapping, but tie it to products. Lines 50 and 94 use "flush". | B2:328; B1:225, 376; D1:272–273; PWP ladder |
| BLD-IN-01 | Pre-wire checklist | Modify | Line 134 alt: "Heater recessed flush into a white ceiling (Tungsten Coastal)". Line 136 uses "flush". Line 96 gives Platinum voltages only; add Select (208/240/277 V, 2 kW at 240 V only) and Coastal (208/240 V). Add to the checklist: 7.5 in and 7.1 in cavities; 94 in minimum to the face of a recessed Series II; one Affinity channel up to 6 kW at 208–277 V; cable run inside the single post or beam. | D1:189; PWP "Circuits, Controls And Gas"; FW `tiers` |
| BLD-PP-01 | Five installation mistakes | Upgrade | Line 73 carries the 30% rule (rule 2). Add the mistakes the pergola papers name: mounting to a rotating louvre, fabric in the heat path, no pre-wire at build. Add the heights by model (2–3 kW 8–9 ft; 4 kW 8–10 ft; 6 kW 8–12 ft). | PWP "On the pergola", "Planning 1 of 2" |
| COM-AW-01 | Restaurant patio heating | Modify | Line 80 carries the 30% rule (rule 2). Line 98: "Tungsten Smart-Heat Electric, Coastal or Select | 64–144 ft²" (fix 1). Add TouchBistro/Harris (81% of full-service restaurants offer patios; patios bring up to 49% of peak-season sales; vendor-commissioned, say so). | PWP source `tb` |
| COM-AW-02 | Rooftop bar and hotel terrace | Upgrade | Line 123 says Tungsten 6 kW runs on 277 V. True for Select, not Coastal (208/240 V). Add a Coastal row for waterfront roofs and IPX5 for exposed decks. The BMS answer at line 162 can name Ethernet and 0–10 V on the 5-channel controller. | FW `tiers`; PWP smart-home box; D2 |
| COM-BY-01 | Zones, schedules and maintenance | Upgrade | Add D2's shift and season care routine and its BMS detail. Add PWP's coastal care: wipe off salt spray, clean fortnightly by the coast, a yearly technician check. Line 74 timers: do not add a default length. | D2; PWP "Care by the coast" |
| COM-CO-01 | Propane vs natural gas vs electric, five-year cost | Keep | The facts match. Optional: one sentence citing the fuel split (gas and propane 54% of the market; electric the fastest-growing, 9.2% a year against 5.3%). | B1:129–131 |
| COM-IN-01 | Patio heater ROI | Upgrade | Line 123 controls line names Platinum and Eclipse but leaves out Tungsten. Align the method with D2's three lines (added revenue, contribution margin less running cost, payback months) and the A21 tool. Check the worked numbers match, as the calculation model requires. | D2:56–73; `templates/calculation-model.md` |
| COM-PP-01 | Permit and fire-code checklist | Keep | The controls line (132) is correct. The gas-only nature of the 30% rule is worth one line when the other agent's text lands. | — |
| RES-AW-01 | A year-round patio | Modify | Line 75 carries the 30% rule (rule 2). Line 102 says "recessed flush" and gives "64–144 ft²". Add the Classic/Select price-point message and colour matching (black, white, graphite). | FW `tiers`; PWP research cards |
| RES-AW-02 | Is a patio heater worth it? | Modify | Line 93 sunroom row (fix 2). Line 111 warranty (fix 3). Line 106 gives "65–160 ft²", which conflicts with the 64–144 used elsewhere (fix 1). | `warranty_note`; owner decision 28 Nov |
| RES-BY-01 | Smart-Heat app setup | Upgrade | Correct, but thin next to B3. Add: dimming in 1% steps; app over 2.4 GHz Wi-Fi with Bluetooth; remote off from anywhere; 1-, 2- and 5-channel controllers; heat and light set separately on Eclipse. Keep the 60-minute example. Never state a default timer length (B3:46). This is also where the "timers" keyword should live (see N7). | B3 lines 46, 134, 172 |
| RES-CO-01 | Electric vs gas | Modify | Line 89 uses "flush". Line 90: "The space still has to meet the outdoor definition, with at least 30%…" is reversed for electric by the owner's decision (rule 2). Line 76 coverage (fix 1). | Owner decision 28 Nov; FW |
| RES-IN-01 | Cost to run | Keep | No Tungsten electric figures to change. | — |
| RES-IN-02 | Buy and install cost | Modify | Line 92: "Tungsten Smart-Heat® Electric | 208–240 V | 2000–6000 W | $798–$1,246" is the Series I site price. The FW tiers give Classic $643–$921, Select $923–$1,170 and Coastal $1,195–$1,321, but these carry `price_verify`. Split the row by tier and keep the VERIFY on price. Line 135: dual elements on 4 and 6 kW is correct. | FW `tiers`, `price_verify`; Sales operations |
| RES-PP-01 | Patio heater placement | Modify | Line 56: "Recessed… [[VERIFY: recessed mounting heights]]". D1:189 answers it: at least 94 in from floor to the face of a recessed Series II. Line 57: "Eclipse pendant [[VERIFY: mounting height]]". Head at 8–9 ft (B2:291; PWP). Add the recommended range by model. Lines 97 and 100 use "flush"; line 104 carries the 30% rule. | D1:189; PWP `HT_`; source `owner` |

### Quick answers (20)

| id | title | verdict | what is wrong or missing | source to use |
|---|---|---|---|---|
| ARC-BY-KB1 | Clearance to combustibles | Upgrade | Line 44 VERIFY table: answer it partly from PWP (12 in to the ceiling and side walls, 20 in between heaters, combustibles 3 ft from the face). Mark these Series I manual and FAQ figures, with Series II to confirm. Add 94 in to the face for a recessed Series II. | PWP "Planning 1 of 2" (sources `tman1`, `faq`); D1:189 |
| ARC-CO-KB1 | Mounting height and intensity | Upgrade → merge | Line 60: "[[VERIFY: recommended maximum mounting height… per model]]" is now answerable: Tungsten 2–3 kW 8–9 ft, 4 kW 8–10 ft, 6 kW 8–12 ft; Platinum 2300/3400 W 8–9 ft, 4500 W 8–10 ft; Eclipse head 8–9 ft. See section 4 for the merge. | PWP `HT_`, source `owner`; A2:366 |
| ARC-CO-KB2 | Earn an AIA learning unit | Keep | Matches the A1 deck (AIA4041002, 1 LU HSW). Optional: name the A2 design studio workshop as the follow-on. | A1; A2 |
| ARC-CO-KB3 | Comfort zones by use | Modify | Line 59: "Standing… About 12 ft". Only Tungsten 6 kW is recommended up to 12 ft; Platinum tops out at 10 ft (4500 W). Replace the generic heights with the per-model table and close the VERIFY at line 61. | PWP `HT_`; A2:366 |
| ARC-IN-KB1 | Recessed patio heaters in a soffit | Modify | Title, summary, meta and line 40 all use "flush" for Tungsten (fix 5). Lines 45–46 coverage (fix 1). Line 59 VERIFY on cavity depth is now answerable: 7.5 in for Tungsten Select/Coastal, 7.1 in for Platinum, recess box supplied, dual fan-ventilated, recessed Series II at least 94 in to the face. Add the approved claim "the only 6 kW recessed outdoor heater with a dual fan-ventilated, low-clearance recess kit" (FW `claim_checks`, owner 28 Nov; `needs_approval: Specification and compliance`). Keep "flush" for Platinum only. | FW `claim_checks`, `upgrades`; D1:189 |
| BLD-BY-KB1 | Outdoor heaters and GFCI | Keep | — | — |
| BLD-IN-KB1 | Breaker for a 4500 W heater | Keep | — | — |
| BLD-IN-KB2 | Heaters per circuit | Upgrade | Add the controller side: Affinity 1-, 2- and 5-channel controllers, each channel up to 6 kW at 208–277 V, so one 6 kW Tungsten per channel. Add the calculated 240 V currents for Tungsten (8.3, 12.5, 16.7 and 25.0 A). | PWP "Circuits, Controls And Gas" |
| BLD-IN-KB3 | Outdoor kitchen and pool cabana | Upgrade | Line 81 uses "flush". Pool-side means chlorine: point to Coastal (316 stainless plus coating, IPX5) and Platinum Marine. Line 63 mentions an IP rating; Series II is IPX5. | PWP "Built For Salt Air" |
| COM-AW-KB1 | Entryways, valet, rooftops, stadiums | Keep | Case-study led; no stale product facts. | — |
| COM-CO-KB1 | Electric vs propane, restaurants | Keep | — | — |
| COM-IN-KB1 | Heaters for a 40-seat patio | Upgrade | Add a Tungsten 6 kW row (800 ÷ (160 × 0.85) = 5.9, so 6), once the coverage figure is settled (fix 1). It should match B5 and A21. | B5; calculation model |
| COM-PP-KB1 | Propane heaters in NYC | Keep | — | — |
| RES-CO-KB1 | Infrared heaters in wind | Upgrade | Line 58: "Keep at least 30% of the perimeter open so the space stays outdoor" (rule 2). | Owner decision 28 Nov |
| RES-CO-KB2 | Safety around kids and pets | Upgrade | Add remote off and timers from the app (no default length), and IPX5 on Series II. | B3; FW `upgrades` |
| RES-CO-KB3 | 120 V vs 240 V | Upgrade | Line 68: "Tungsten 2,000–6,000 W". Add that the Select 2 kW is 240 V only and that 208/277 V options exist on Select. | FW `tiers` |
| RES-CO-KB4 | What size patio heater | Modify | Lines 63–65 give Tungsten 65/130/160 ft², which contradicts the 64–144 used elsewhere (fix 1). Add a line that Classic and Select heat the same, so size first and choose the look second. | B4:87; FW |
| RES-PP-KB1 | Under a covered patio | Modify | Meta description (line 14) and lines 46 and 59 make the 30% rule the condition (rule 2). Line 55: "low-clearance recessing on Tungsten Select and Coastal" is correct; add the 7.5 in cavity. | Owner decision 28 Nov; FW |
| RES-PP-KB2 | On a wood deck | Keep | — | — |
| RES-PP-KB3 | Balcony or condo terrace | Upgrade | Line 77 Tungsten 2000 W. Add the slim single post (about 14% narrower, a third lighter) and Coastal for seaside towers. | FW `upgrades`; PWP |

## 3. New Articles Proposed (priority order)

Each proposal was checked for duplication with existing items and with `content/blog/`.

| # | id | title | audience · stage | question it answers | sources | priority |
|---|---|---|---|---|---|---|
| N1 | BLD-IN-02 | Heating A Pergola: Where Heaters Mount On Every Structure And Beam | BLD, ARC · IN | How do I fit a heater to a louvered, timber, fabric or European-frame pergola, and how many? | PWP "Every Pergola Type", "Every Beam", "Planning 1–2"; pergola-2027-umph; FW `accessories` | High |
| N2 | ARC-IN-KB2 | Can A Heater Recess Into A Low Ceiling? The 7.5 In Cavity | ARC, BLD · IN | What is the shallowest ceiling an outdoor heater can recess into? | FW `claim_checks` (approved claim), `upgrades`; D1:189; BLOG-05 for install steps | High |
| N3 | RES-CO-KB5 | Heating A Sunroom, Garage Or Workshop With Electric Radiant Heat | RES · CO | Can I use an infrared heater in an enclosed space? | Owner decision 28 Nov; BLOG-22 sources (CO, NEC). Needs `[[VERIFY: Series II and Platinum listing for enclosed or indoor use — Product team]]`, because no repo source states it. FW portfolio: "Garage and workshop: Tungsten Classic". | High |
| N4 | RES-CO-02 | Tungsten Series II vs Series I: What Changed | RES, BLD · CO | Should I choose Series II or Series I? | FW `m2`, `dimensions`, `upgrades`, `launch`; B4 | High (until Series I sells through in Jan 2027) |
| N5 | RES-CO-KB6 | Which Heater Suits My Design Style? | RES, ARC · CO | Modern, transitional, timber or coastal: which series? | B2:178–185 | Medium |
| N6 | RES-CO-KB7 | Heater Colours And Finishes: Matching The Pergola Or Window Frame | RES · CO | Do outdoor heaters come in white or grey? | FW `tiers` (black, white, graphite; three fronts); PWP "Graphite Joins Black And White" | Medium |
| N7 | RES-BY-KB1 | Can I Put My Patio Heater On A Timer, Or Switch It Off From My Phone? | RES · BY | Timers, schedules and remote off | B3. No default length until the Product team confirms it (FW `claim_checks`). | Medium (or fold into the RES-BY-01 upgrade) |
| N8 | RES-PP-KB4 | Best Heater For A Coastal Home Or Pool | RES · PP | Will salt air ruin a patio heater? | PWP "Built For Salt Air". BLOG-20 already targets "coastal outdoor heater", so take a quick-answer angle and link to BLOG-20 rather than compete. | Medium |
| N9 | ARC-PP-KB1 | Mounting A Heater On A Pitched Ceiling Or Angled Beam | ARC, BLD · PP | Can a patio heater go on a sloped ceiling? | FW `accessories` (3/12–12/12, six holes; 15°, 30°, 45°); `tilt_verify` | Low |
| N10 | (sales kit, not KB) | The Outdoor Heating Market For Retailers | Trade | How big is the category, and where is it growing? | B1:107–149 (USD 1.4–1.5 billion; about 2.5 billion by 2032, which is "our framing"; the fuel and buyer splits); `data/retail/retail.json` "Why Stock Bromic" | Low as KB |

Notes on N1 and N10:
- **N1:** BLOG-34 holds the "pergola heater" keyword for homeowners. N1 takes the trade intent (structure, beam, pre-wire) and links to BLOG-34, so the two do not compete.
- **N10:** the schema has no trade or retail audience code (RES/ARC/BLD/COM), and the market figures are free summaries of paid reports. Place it in `content/sales/` unless the owner adds a retail audience.

## 4. Merges and Retirements

- **Merge ARC-CO-KB1 into ARC-CO-KB3.** Both answer "how high should the heater be". KB1 covers the inverse-square law and the minimums; KB3 covers heights by use and the dead zone. Once both take the per-model height table, they would repeat it. Keep KB3 as the single answer. Fold in KB1's intensity paragraph, then 301 KB1 and repoint `related` links (ARC-CO-01, ARC-IN-01).
- **No retirements.** No item is obsolete. RES-AW-02 and RES-PP-KB1 need the fixes listed above, not removal.
- **Keep these pairs, but watch them:**
  - RES-PP-01 and RES-PP-KB1 (placement vs covered patio). They are already cross-linked.
  - RES-CO-KB4 and COM-IN-KB1 (sizing for homes vs a 40-seat venue). Both must use the same coverage figure after fix 1.
  - ARC-IN-KB1, proposed N2, BLOG-03 and BLOG-05 (recessing). Give ARC-IN-KB1 the drawing checklist, N2 the cavity-depth question, BLOG-05 the install steps and BLOG-03 the homeowner view.
- **Outside this review's scope, but the same fixes apply:** the pergola paper, D1:189 and FW pillar p2 call the Tungsten recess "flush". BLOG-22 and BLOG-34 carry Series I coverage (65–160 ft²) and the 30% rule.
