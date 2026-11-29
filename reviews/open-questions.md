# Open questions — all logs merged, 29 Oct 2026

Merged from `reviews/open-questions/` (a01-editor, arc-writer, bld-writer, com-writer, guides-writer, kits-writer, res-writer),
HANDOVER §11 and the `[[VERIFY]]` flags in `forms/`. Grouped by owner and de-duplicated: where several writers asked the same
thing, it appears once with every item id that depends on it. The per-writer logs stay as the detailed record.

## Top 10

The ten answers that unblock the most content (basis: docs/HANDOVER-next-session.md §3).

| # | question | suggested owner | item id |
|---|---|---|---|
| 1 | Coverage, wattage, voltage and BTU per current SKU, including coverage per Platinum wattage (2300/3400/4500 W) and the Tungsten built-in gas BTU conflict (39,800 vs 38,000). | Product team | A02 (all), A11-spec, A12, A16, ARC-IN-01, COM-CO-01, RES-IN-01, A03 config |
| 2 | 2026 utility rates by region (electricity, natural gas, propane), and the delivered price of commercial propane exchange cylinders. | Finance | COM-CO-01, COM-CO-KB1, COM-IN-01, RES-IN-01, A02 (all), A20 config |
| 3 | ROI benchmarks: average check, turns, extra nights by climate, capture rate, margin basis, typical installed cost. | Hospitality sales | COM-IN-01, A02-commercial, A21 config |
| 4 | Atomik Research survey: fieldwork dates, base n, question wording; is the topline 94% or 92%? | Marketing | A01-corrections, A01-stats, RES-AW-01, A15 |
| 5 | NEC Article 422 vs 424 for hard-wired outdoor radiant heaters; GFCI in the installation manual; breaker sizes and heaters per circuit; Affinity load per channel. | Product team + licensed electrician | BLD-IN-01, BLD-IN-KB1, BLD-IN-KB2, BLD-BY-KB1, BLD-PP-01, ARC-BY-01, A02-pro, A16 |
| 6 | Builder price tiers, margins and lead times (A15, A18). | Trade sales / Sales operations | A15, BLD-AW-01, BLD-CO-01, BLD-PP-01 |
| 7 | Tungsten Coastal and Select launch dates (and their wattages). Launch dates answered (owner, 22 Nov 2026): Select and Coastal launched October 2026, Classic follows January 2027; wattages still open. | Product team | A02 (all), A11-spec, ARC-IN-01 |
| 8 | The original `journey-matrix.json` and `assets.json` (both were reconstructed). | Leadership | data/ |
| 9 | Case-study candidates with written permission to publish numbers. | Regional leads | A10, A19, A23, case-study template |
| 10 | Validated keyword volumes and the 40-term priority list. | Digital marketing | A24 (all articles) |

## By owner

### Product team (product)

| item id | question | suggested owner |
|---|---|---|
| A02 (all), A16, A11-spec, COM-CO-01, COM-CO-KB1, COM-IN-KB1 | Coverage per individual Platinum wattage (which size gives ~65 ft² and which ~143 ft²) and coverage by mounting height; confirm Tungsten Electric coverage changed from 65–108 to 64–144 ft² (Lookbook). | Product team |
| A02-pro, A16, A11-spec, ARC-IN-01, RES-IN-01 | Wattage and supply for Eclipse Smart-Heat Electric and Freestanding, and Tungsten Coastal and Select (coming soon). (22 Nov 2026: Select and Coastal launched in October 2026, owner; the wattages are still open.) | Product team |
| A02 (all), A16, RES-IN-01 | Platinum Gas and Tungsten Gas (built-in): coverage, mounting, Btu/h input, inlet size, supply pressure; Tungsten built-in BTU (39,800 vs 38,000) is unpublished; confirm 38,000 BTU is the Tungsten Freestanding Gas input rating used for running-cost maths. | Product team |
| A02-pro | Cobalt Electric and Platinum Electric Marine facts (on the site, not in the Lookbook). | Product team |
| ARC-IN-01, ARC-BY-01, BLD-IN-01, BLD-PP-01, BLD-IN-KB1, A02-pro, A02-commercial, A16, A11-spec, A12 | Supply voltage per model; which wattages are offered at 208, 240 and 277 V (and any 120 V model); amps at each voltage; output and coverage derating at 208 V. | Product team |
| ARC-CO-01, ARC-CO-KB1, BLD-IN-01, BLD-BY-01, BLD-PP-01, COM-PP-01, RES-PP-01, A11-spec | Recommended mounting-height range per model and wattage, maximum height, coverage at each height, and current minimums (2021 guide: 72 in wall, 96 in ceiling); Eclipse mounting height and pole selection. | Product team |
| ARC-BY-KB1, BLD-IN-01, BLD-BY-01, A02-pro, A16, A11-spec, RES-PP-01, RES-CO-01, RES-PP-KB1 | Clearance-to-combustibles tables per model (top, sides, front, below, ceiling, walls, beams), including Tungsten Freestanding Gas overhead clearance. | Product team |
| A02-homeowner, A02-pro, RES-PP-01 | Recommended centre-to-centre spacing between heaters per model and mounting height. | Product team |
| ARC-IN-01, ARC-IN-KB1, ARC-BY-01, BLD-IN-01, BLD-CO-01, BLD-BY-01, A16, A11-spec, A12 | Recess kits: part numbers, rough opening / cut-out, cavity depth, in-cavity clearance, ceiling finish thickness, low-clearance recessing on Coastal/Select. | Product team |
| BLD-IN-01, A16 | Junction-box type and offset per mount type; whether the box is integral to the recess kit; heater and pole weights for blocking. | Product team |
| A11-spec | Suspension pole lengths available. | Product team |
| ARC-CO-01, A02-pro | Wavelength classification (short / medium / long, element type) per current model; are the 2021 element temperatures (572 / 1,652 / 3,992 °F) still valid to publish? Approve or cut the "indicative fit" row in ARC-CO-01. | Product team |
| ARC-IN-01, A02-pro, A11-spec | Listing standard and certification mark per electric model (UL 499 or UL 2021; CSA C22.2; Intertek/UL/CSA) and listing file numbers. | Product team |
| A11-spec | IP rating (IEC 60529) per series. | Product team |
| ARC-IN-01, A11-spec, A15, BLD-BY-01 | Warranty terms and periods per series (residential vs commercial, marine/coastal conditions) and the registration process. | Product team |
| ARC-CO-01, RES-AW-01, RES-CO-01, COM-AW-01, COM-CO-01, COM-CO-KB1, COM-IN-KB1, A02-homeowner, A02-pro, A11-spec, A15 | Affinity controller compatibility: which controllers pair with Tungsten Freestanding Gas, Eclipse Freestanding, gas heaters generally, each Platinum wattage and Tungsten Coastal/Select; does the On/Off controller support the app; which controllers are Wi-Fi enabled. | Product team |
| A11-spec, RES-BY-01, RES-IN-01 | Dimmer compatibility per series and wattage; Dimmer output levels; is power draw proportional to the Eclipse 33/66/100% steps and Dimmer settings? | Product team |
| BLD-IN-01, BLD-BY-01, BLD-PP-01, BLD-IN-KB1, BLD-IN-KB2, A02-pro, A16, A02-commercial, RES-BY-01 | Affinity controller electrical: rating, maximum load and heaters per controller or channel, wiring topology (inline line voltage vs low voltage or wireless), back-box size, terminal layout, indoor/outdoor rating, wall-switch leg. | Product team |
| RES-BY-01, A11-spec, A02-commercial | App and Wi-Fi: network requirements (band, signal), zones per account, Alexa skill and Google action names and supported commands, remote access, manual override without network, retrofit path, multi-site management, BMS (BACnet). | Product team |
| A11-spec, A12 | Do Affinity schedules and timers satisfy the energy code's "timer switch" for exterior heating, and is there an approved occupancy-sensor interface? | Product team |
| COM-CO-01, A16 | Tungsten Freestanding Gas on natural gas: connection method (fixed hose, quick-connect outlet), and the NG/propane conversion policy. | Product team |
| A11-spec | Eclipse Freestanding plug, cord and receptacle requirements; its control method. | Product team |
| RES-CO-KB2 | Cool-down time and housing surface temperatures per model; any manual guidance on pets. | Product team |
| COM-BY-01, BLD-BY-01 | Recommended cleaning method and maintenance intervals per model and finish. | Product team |
| A02-pro | Accessory part numbers and compatibility with current and coming-soon models. (22 Nov 2026: Select and Coastal are current, owner; Classic follows January 2027.) | Product team |
| A11-spec | Which standard details (D1–D4), CAD blocks, Revit families, spec sheets, installation manuals and listing certificates exist; formats, LOD and hosting (bromic.com, BIMobject, ARCAT, other). | Product team |
| A02 (all), A11-spec, ARC-IN-01 | Tungsten Coastal and Select launch status; labelled "coming soon" throughout until confirmed. Answered (owner, 22 Nov 2026): Series II has launched; Select and Coastal launched in October 2026 and are available; Classic follows in January 2027; Series I sells through until Classic launches. Every "coming soon" label is removed. | Product team |
| A01-corrections #28 | Should the p.9 insight carry the full Affinity controls line (integrations and "sold separately")? Confirm the integration list wording. | Product team |

### Marketing (editorial and research)

| item id | question | suggested owner |
|---|---|---|
| A01-corrections #9, #11, #13; A01-stats; RES-AW-01; A15 | Atomik Research survey (Bromic-commissioned): fieldwork dates, base n (public releases say 2,002 US homeowners, 2025, ±3 pts at 95%) and exact wording for 67%, 94% and 23%. | Marketing |
| A01-corrections #11 | 4 Feb 2026 release says "nearly 94%", April 2026 feature says "nearly 92%". Which is the topline? Use it everywhere. | Marketing |
| A01-corrections #2, #15; ARC-AW-01 | Keep 61.8% (2024 starts) or update to NAHB's 60.5% (2025 starts)? Recommend update, and date whichever is used. | Marketing |
| A01-corrections #4, #23; ARC-AW-01 | AIA HDTS: confirm category labels, respondent base and quarter for 55% / 40% in the AIA PDF; is the Q3 2026 "+10%" points or relative? Both 2025 net shares fell from 2024 (60%, 51%), so "increased demand" framing needs correcting. | Marketing |
| A01-corrections #34; ARC-AW-01 | The 39% infrared patio heater stat could not be found; cut it, or replace with AIA "heated exterior spaces" after checking the PDF? | Marketing |
| A01-corrections #5, #21 | $522B replaced with the Oct 2026 LIRA (~$525B through Q3 2027); re-check at print (next LIRA due 21 Jan 2027). | Marketing |
| A01-corrections #33 | Appliance decades on p.12 are unsourced. Supply a source or cut (recommended). | Marketing |
| A01-corrections #38 | Add a "Sources and method" back page (needs Atomik fieldwork dates and margin of error). | Marketing + 454 Creative |
| A01-stats, BLD (all), RES-PP-01, RES-CO-KB2, BLD-IN-01 | eyeonhousing.org, hdts.aia.org, gaar.com, nar.realtor and nfpa.org could not be opened from the sandbox; figures, NFPA heating-safety wording (3 ft kid-free zone) and the NFPA 70 free-access link were verified from search snippets. Click through before publishing. | Marketing |
| BLD-AW-01 | Confirm the 95% new-patio cost recovery in the NAR/NALP 2023 Remodeling Impact Report: Outdoor Features. | Marketing |
| ARC-CO-01, ARC-CO-KB1 | Inverse-square source (Florida State Horticultural Society proceedings): confirm year, or swap for a physics reference. | Marketing |
| COM-AW-01, A02-commercial | NRA "69% like the option to dine outside" (2023) is from a sponsored secondary source; the patio-share figures are from 2020–21. Confirm, date, replace or cut. | Marketing / Hospitality sales |
| COM-PP-01, COM-BY-01 | CTA labels for A22 and A23 are not among the three standard CTAs, and both assets are P2 and unbuilt. Approve labels or remap. | Marketing |
| RES-CO-KB1, RES-CO-KB2, RES-PP-KB1 | KB items have no backlog asset id; map KB answers to A06/A09, or create a new asset? | Marketing |
| RES-*, A02 (all), A16 | `related:` ids were written before the A24 articles existed; confirm now that they are written. | Marketing |
| BLD-BY-01 (A17) | A17 install guide series has no named owner in `assets.json`; BLD-BY-01's CTA points to it. | Digital marketing / Marketing |
| A15 | Co-marketing: which assets and usage rights builders get. | Marketing |

### Digital marketing (marketing ops) and Finance

| item id | question | suggested owner |
|---|---|---|
| COM-CO-01, COM-CO-KB1, COM-IN-01, RES-IN-01, A02 (all) | 2026 utility rates by region. In use: commercial electricity 14.07¢/kWh (EIA MER) or 12.75¢/kWh (EIA EPA 2024); residential 18.2–18.3¢/kWh; natural gas $10.07–10.45/Mcf commercial, $14.50–26.45/Mcf residential; propane $2.46–2.67/gal (EIA 2026–27 outlook reportedly $2.52). The articles disagree with each other; pick one basis and regional rates for the A20 config. | Finance |
| COM-CO-01, COM-CO-KB1, A02-commercial | Delivered price per gallon for commercial propane exchange cylinders; usable gallons per cylinder and cylinder size for Tungsten Freestanding Gas. | Digital marketing / Hospitality sales |
| RES-IN-01, A02-homeowner | 2026 US MSRP per heater, Affinity control, recess kit, pole and deflector. | Digital marketing / Product team |
| HANDOVER §11.7; forms/hubspot-form-spec §1 | Gating rule per asset: full form vs email only. | Digital marketing |
| HANDOVER §11.9; A24 | Validated keyword volumes and the 40-term priority list. | Digital marketing |
| forms/lead-scoring §3 | MQL and SAL score thresholds, the SAL acceptance SLA and the SQL definition. | Digital marketing |
| forms/lead-scoring §2, §4 | Tier and points for A12, A18 and A22; points for 3–6 and 6–12 month timing; behavioural scoring of ungated pages; score decay; internal domain list; first review date. | Digital marketing |
| forms/hubspot-form-spec §5 | US territory map by ZIP or state with an owner per territory; ZIP-to-IECC-climate-zone source; owners for Canada, AU, UK and EU; dealer-referral rules for homeowners at SQL; whether the US form asks country. | Digital marketing |
| forms/hubspot-form-spec §6 | Bromic postal address for email footers; privacy policy URL per market. | Digital marketing |
| A02-outline | `type: report` file sits in content/guides/; schema puts reports in content/reports/. Move it? | Digital marketing / Hub owner |

### Hospitality sales (commercial)

| item id | question | suggested owner |
|---|---|---|
| COM-IN-01, A02-commercial, A21 | ROI benchmarks: average check, turns, extra nights by climate, capture rate, contribution margin, typical installed cost; the 1,000 h/yr illustration (worked example: 40 seats, 1.5 turns, $45, 120 nights (4 months, the A21 default), 50%, 30%, $35,000). | Hospitality sales |
| COM-CO-01 | Purchase prices (heaters and Affinity controls), electrical install, gas-line extension, propane storage cage or cabinet costs for the 5-year table. | Hospitality sales |
| A12 | Current FDNY and DOT/DOB outdoor dining heater rules (the 2020 winter guidance was for the emergency programme). | Hospitality sales |
| forms/hubspot-form-spec §5 | Commercial owner per territory. | Hospitality sales |

### Specification and compliance (specification, codes and competitors), with counsel

| item id | question | suggested owner |
|---|---|---|
| ARC-IN-01, A11-spec | Confirm MasterFormat 23 83 33 (electric) and 23 83 26 (gas) numbers and titles against the current CSI edition. | Specification and compliance |
| ARC-IN-01, A11-spec | BIM/CAD object availability and format (A13). | Specification and compliance |
| A11-spec | Bromic's preferred default (Option A proprietary or Option B basis of design) and the performance criteria for Option B substitutions. | Specification and compliance + Product team |
| ARC-PP-01, A12 | NYC LL154: DOB position on piped exterior gas appliances on new buildings, and on portable heaters under §24-177.1(c); does a roof terrace count as "within" the building? | Specification and compliance / NYC code counsel |
| ARC-PP-01, A12 | New York State All-Electric Buildings Act: cert petition filed by 28 Oct 2026? Enforcement date, and treatment of outdoor appliances. | Specification and compliance / counsel |
| ARC-PP-01 | LL97: how exterior-appliance gas on the building meter is counted; confirm the electricity coefficient applies. | Code counsel |
| ARC-PP-01, COM-PP-01, COM-PP-KB1 | FDNY and other fire-code rules on portable propane heaters on commercial patios; NYC: has anything reinstated propane heaters after EEO 200; where natural gas heaters are allowed under DOB Bulletin 2024-005 and DOT Dining Out NYC rules. | Specification and compliance |
| COM-PP-01, COM-BY-01, A02-commercial | IFC 2021 §605.5 and IFC 2024 §603.4 / 603.4.2 text, verified only through local adoptions; confirm against ICC and add NFPA 1 equivalents; Palo Alto amendment year. | Specification and compliance |
| COM-PP-01 | NFPA 58 current-edition separation distances for cylinder storage outside buildings. | Specification and compliance |
| A12 | IECC exterior-heating provision (radiant only, occupancy sensor or timer): section number in the 2021 and 2024 model codes and each target state's adoption. | Specification and compliance |
| A12 | California 2025 Title 24 Part 6 or CALGreen: any provision on outdoor heating equipment. | Specification and compliance |
| A12 | Denver 2025 Energy Code: do outdoor infrared heaters count as "electric resistance space heat"? CPD interpretation and exceptions. | Specification and compliance / Denver CPD |
| A12 | Colorado electric-ready model code: are outdoor heater circuits included? | Specification and compliance |
| A12 | Massachusetts 225 CMR 24.00: each participating town's by-law on outdoor gas appliances and piping. | Specification and compliance |
| ARC-PP-01, A12 | Both need legal and code review before publishing; current to 29 Oct 2026 only. | Specification and compliance |
| HANDOVER §11.5 | Approved Infratech comparison claims. | Specification and compliance |
| forms/lead-scoring §4; forms/hubspot-form-spec §5 | Competitor email-domain list for suppression; A&D owner per territory. | Specification and compliance |
| A07; forms/hubspot-form-spec §4, §7 | Design Your Space turnaround promise (48–72 h), what the request must collect for a layout and BOM, and the response time on the thank-you. | Specification and compliance + Digital marketing |

### Trade sales and Sales operations (builder and dealer)

| item id | question | suggested owner |
|---|---|---|
| A15, BLD-AW-01, BLD-CO-01, HANDOVER §11.4 | Builder price tiers and qualifying volumes; Good-Better-Best option price to buyer and builder cost per tier; margin guidance. | Trade sales / Sales operations |
| A15, BLD-PP-01 | Lead times by product (heaters, recess kits, Affinity controls), series and region. | Trade sales / Sales operations |
| A15 | Model home support (display units, demo programme): offered, and on what terms? | Trade sales |
| A15 | Sales training for design-centre staff: format and availability. | Trade sales |
| A15 | Programme eligibility criteria. | Trade sales |
| A15; forms/hubspot-form-spec §5 | Named programme and builder contact per region. | Trade sales |
| A15 | Typical rough-in (pre-wire) cost range from partner electricians. | Trade sales |
| forms/hubspot-form-spec §5 | Owner for dealer enquiries. | Sales operations |

### Licensed electrician (via Trade sales or Product team)

| item id | question | suggested owner |
|---|---|---|
| BLD-IN-KB2, A02-pro, A16 | Are hard-wired outdoor radiant heaters treated under NEC Article 424 (fixed space heating, 125% rule) or 422? Confirm the 424.4(A) 30 A limit for circuits feeding two or more outlets, breaker size and maximum heaters per circuit per the installation manual. | Licensed electrician / Product team |
| BLD-IN-01, BLD-BY-KB1 | Does the Bromic installation manual require GFCI (US) or RCD protection? | Product team |
| ARC-BY-01 | NEC disconnect and ground-fault requirements for hardwired outdoor heaters under the adopted editions (2020/2023). | Electrical engineer via Trade sales |

### Counsel

| item id | question | suggested owner |
|---|---|---|
| forms/hubspot-form-spec §6 | Consent wording and lawful basis per market (CAN-SPAM, CASL, GDPR/UK GDPR, Spam Act); CASL implied-consent window and record keeping; HubSpot data processing agreement and residency; AU wording. | Counsel via Digital marketing |

### 454 Creative

| item id | question | suggested owner |
|---|---|---|
| A02 (all) | Image picks and `[[DIAGRAM]]` markers for layout. | 454 Creative |
| RES-PP-01 | Diagram: plan view of a 24' × 10' terrace with two or three wall heaters and overlapping coverage. | 454 Creative |

### Leadership (sponsor)

| item id | question | suggested owner |
|---|---|---|
| data/journey-matrix.json, data/assets.json | Supply the originals; both were reconstructed. | Leadership |
| data/assets.json | Name owners for A04, A08, A09, A13, A14 and A17 (currently unassigned). | Leadership |

### Regional leads

| item id | question | suggested owner |
|---|---|---|
| A10, A19, A23, HANDOVER §11.8 | Case-study candidates with written permission to publish numbers and quotes. | Regional leads |

## Calculation model (30 Oct 2026)

| Question | Owner | Used by |
|---|---|---|
| Cover factors (open 0.85, partly covered 1.0, covered 1.1) and climate factors (mild 1.0, cool 0.85, cold 0.7) that adjust heater coverage. Every tool and worked example now uses them (templates/calculation-model.md). | Product team | A03, A20, A21, COM-CO-01, COM-IN-01, COM-IN-KB1, A02 guides, RES-CO-01, RES-PP-01 |
| 20 ft² a seat (NAFEM chart, fine-dining end, via the Restaurant Furniture guide): open the NAFEM chart itself and confirm. | Digital marketing | Same |
| Freestanding heaters: no more than four seats a heater (owner rule, 30 Oct 2026). Confirm Bromic's own guidance for the Tungsten Freestanding Gas and Eclipse Freestanding. | Product team | Same |

## Installations found on the web (12 Nov 2026)

| Question | Owner | Used by |
|---|---|---|
| Confirm each case-study draft with the customer (models, quantities, controls) and get consent to name them; superyacht owners may require anonymity. | US field sales (US), Marine team (marine), Bromic AU, UK and EU leads | content/case-studies/web/CSW-01 to CSW-16 |
| Licence to reuse the 21 photos taken from Bromic's 2022 marine presentation (yards, owners or photographers). | Marine team | CSW-13 to CSW-16, images m-* |
| Photographer licence for the Juneau showhome photo published on bromic.com. | Marketing | CSW-03 |
| Original project files and photos behind Bromic's own ArchiExpo listings (The Queen's Club, Chiswick, Azotea del Círculo). | Bromic UK, AU, EU | CSW-08, CSW-11, CSW-12 |


## Web-found installations, second pass (12 Nov 2026) — owner: Marketing (Leadership to assign)

| Contact | Why | Unlocks |
|---|---|---|
| Gunn & Pegelow (Midwest reps) | Specified Lambeau Field Alumni Suite, Howard Park, Greenwood and other Midwest projects | Photos, controls, consent for CSW-18–20 and related partials |
| Bella Outdoor Living / Predator Ridge, Turtle Bay (BC) | Okanagan installs found via dealer pages | Completes CSW-22 and CSP-16 |
| Louvretec (NZ) | Pergola installs with Bromic heaters | NZ case studies |
| Bromic UK | London venues named in trade coverage | Completes the London partials |
| ArchiExpo listing | Returned 403; only snippets read | Confirms the snippet-only partials |


## Content accuracy audit (19 Nov 2026)

| item id | question | owner |
|---|---|---|
| BLOG-11 (en, de, nl) | Cobalt Electric is still offered as a current collection; the Tungsten Series II launch deck lists Cobalt as discontinued from October 2026, while data/product-facts.json still marks it current. Keep, mark as sell-through, or remove (and update product-facts.json). | Product team |
| Hard rule 7, data/product-facts.json, every Coastal/Select mention | The Series II framework and CLAUDE.md record Select and Coastal as launched in October 2026; product-facts.json, the content and app/test/i18n.mjs still require "coming soon". Confirm launch so the rule and the copy can change together. Answered (owner, 22 Nov 2026): Series II has launched; Select and Coastal launched in October 2026 and are available; Classic follows in January 2027; Series I sells through until Classic launches. Every "coming soon" label is removed. Hard rule 7, the tests and the copy changed together. | Product team |
| COM-CO-01, COM-IN-01, A21, A02 (all) | One set of rates: the articles and A21 use 14.07¢/kWh, $1.01/therm, $2.46/gal; A20 and the A02 guides use 13.54¢, $0.87, $2.674; the A02 homeowner guide prices homes at the commercial electricity rate while RES-IN-01 uses the 18.3¢ residential rate. (19 Nov 2026: the homeowner guide now uses RES-IN-01's residential rates, 18.3¢/kWh and $2.55/therm, with $2.674/gal propane. The A02 commercial and professional guides, en/de/nl, now use the COM-CO-01 set, 14.07¢/kWh, $1.01/therm and $2.46/gal, with their worked example aligned to COM-CO-01 (40 seats, 800 ft², 1,000 h) and COM-IN-01; only the A20 config still uses 13.54¢, $0.87 and $2.674.) | Finance |
| ARC-CO-01, RES-CO-01, RES-AW-01, RES-AW-02, COM-AW-01, COM-AW-02, COM-BY-01, RES-CO-KB1, BLOG-12/13/14/15/16/17/25/36, A01c, A02 (pro, homeowner); en, de, nl | Owner, 19 Nov 2026: Platinum, Eclipse and Tungsten Smart-Heat Electric are medium wave, and medium wave is the best performer on heat coverage, temperature rise, distance the heat travels and no intrusive glow. Supply the Bromic test data for each of the four claims, and a source for short wave's intense glow and glare. Until then every claim carries a VERIFY note (`wavelength-by-product`, `medium-wave-performance` in data/product-facts.json). Note: Infratech also describes its elements as medium wave (data/product-marketing/platinum-electric.json), so no "only medium wave" claim is made. | Product team |
- CSP-06 Marmion display home: confirm the Dorrington Homes photos show this display home, and the heater finish (testimonial says white) — Bromic AU (19 Nov 2026)


## AIA/CES course deck "The Evolution of Outdoor Heating" (AIA4041002), read 19 Nov 2026

The deck is Bromic's own material but not a verified source. Where it conflicts with data/product-facts.json, product-facts wins
and nothing from the deck's side was published. Hub items that now cite the deck: ARC-CO-KB2, ARC-CO-KB3, COM-AW-KB1, BLOG-30.

| item id | question / conflict | owner |
|---|---|---|
| Deck slides 101–102 | Eclipse Portable spec reads 3300 W, 144 ft², 12.9/13.5/14.1 A at 220/230/240 V; product-facts (bromic.com) has 2900 W, 121 ft², 11.4/11.8/12.1 A. Update the deck or the product page. | Product team |
| Deck slide 80 | Platinum Electric lists only 3400 W and 2300 W (no 4500 W), and the widths look swapped (3400 W 33 in, 2300 W 50.2 in). Product-facts has 2300/3400/4500 W. Confirm models and dimensions against the 2026 cut sheet. | Product team |
| Deck slides 87, 96 | Platinum Gas and Tungsten Gas are named with the retired series numbers. Rename by output in the deck (hard rule 3). | Specification and compliance |
| Deck slide 25 | Wavelength efficiency 40 / 60 / 80% (long / medium / short); the Planning Guide 2021 (product-facts `wavelength`) has about 40 / 60 / 90% radiant. Not published; supply one tested set. | Product team |
| Deck slide 37 notes | "A minimum mounting height of 96 in is required" for every heater; product-facts has 72 in on a wall and 96 in on a ceiling for electric. The Hub keeps 72 / 96. | Product team |
| Deck slide 38 notes | Generic clearances to combustibles (gas 18–36 in, electric 6–12 in) are not Bromic model data; the Hub keeps "per installation manual". Supply a clearance table by model if these are to be used. | Product team |
| Deck slides 49–50 | Mounting heights by use (about 8 ft seated, 10 ft high-top, 12 ft standing) now in ARC-CO-KB3 and COM-AW-KB1 with a VERIFY note; confirm against each model's manual and coverage data. | Product team |
| Deck slide 8 notes | "Studies show outdoor heating can increase ROI by approximately $150,000 annually": no study named, none found. Not used anywhere; remove from the deck or name the study. | Marketing |
| Deck slide 14 notes | Future Workplace survey: the finding is natural light and views of the outdoors (1,614 North American employees, 2018), not access to outdoor space. BLOG-49 now cites it that way (FacilitiesNet). Correct the deck's wording. | Marketing |
| Deck slides 16, 77 notes | "Only heater on the market approved by Lloyd's Register" and "only manufacturer with natural gas, propane and electric" are unverified "only" claims; not used. | Specification and compliance |
| Deck slides 80, 87, 91, 96 | Platinum and Tungsten heaters list a "Wireless Remote" control option; product-facts lists Affinity On/Off or Dimmer, the Eclipse controller with remote and the Bromic Smart-Heat app. Confirm which heaters take a remote. | Product team |
| Deck slide 25 notes | "Medium wave produces 3x as much heat as long wave": no data; not used. Part of the medium wave test data request. | Product team |
| ARC-CO-KB2 | Course delivery (in person, virtual), group size, lead time, how LUs are reported to AIA, and whether IDCEC credit is offered. A14 owner is still unassigned in data/assets.json. | Specification and compliance |
| COM-AW-KB1 | A Bromic drive-thru or queue-lane project to show (the deck names a restaurant chain; not used without a case study and consent). An education or campus project likewise. | Marketing |
| Deck images | The deck's photos are 200–650 px; none were ingested. Higher-resolution originals of the venues not yet in the library (Freiburg stadium, Victoria Lane NZ, The Boundary QLD, Pangbourne UK, Freimersheim DE) would be useful. | Marketing |
| Deck slide 25 notes vs owner claim | The deck says long wave "travels the farthest into spaces" and short wave the shortest; the owner's claim (product-facts `medium-wave-performance`) is that medium wave carries heat furthest. The A02 guides keep the owner's claim with its VERIFY note; the test data should settle it, and the deck should then match. | Product team |
| A02-commercial, A02-pro (en, de, nl) | Deck guidance now used with the deck cited as an internal Bromic source (verified: false): heat transfer modes, direct vs indirect heat, short wave glare on food, fuel profiles and yearly gas service, cold and wind shrinking coverage, mounting heights by use, inverse square law, wall-mount dead zone, heat mapping and MEP coordination, zoning and electrification. Confirm the deck may be cited in a gated PDF, or replace each citation with a public Bromic source. | Specification and compliance |
| Tungsten Series II warranty (data/product-facts.json, Series II framework, retail.json, BLOG-20 en/de/nl, retail kit, ecommerce listings) | Owner, 22 Nov 2026: Tungsten Smart-Heat Electric Series II (Select, Coastal, Classic) carries a 3-year heater warranty and a 7-year element warranty. Resolved everywhere it was a VERIFY. Not for customer copy: the bromic.com warranty page is to be updated by Bromic (owner confirmed). Series I, gas, Platinum, Eclipse and controls terms unchanged. | Product team |
| BLOG-50 (en, de, nl) | Kastle's weekly occupancy (56.5%, peak Tuesday 10 Nov 2026 at 66.9%) changes every week: refresh the figure and the week before publishing. | Digital marketing |
| BLOG-50 (en, de, nl) | Minimum mounting heights for Tungsten Series II (Select and Coastal); the post gives the current range's 72 in wall / 96 in ceiling and Eclipse's 96 in, from bromic.com product pages read through a summarising fetch. | Product team |
| BLOG-50 | The old post's 301 to BLOG-49 is cancelled (owner, 22 Nov 2026): the URL keeps its own rewritten post. Tell 454 Creative before the redirect plan is applied. | Digital marketing |


## Retail comparison: Bromic Platinum And Tungsten vs Heatstrip, Australia (23 Nov 2026)

Data in `data/retail/vs-heatstrip.json` (from the owner's "Measured warmth" campaign page and handover, 20 Oct 2026); sheet built by
`reports/retail/vs-heatstrip/build.js`, marked DRAFT, `needs_approval: Specification and compliance`.

| item id | question | owner |
|---|---|---|
| vs-heatstrip (gate) | Infrascan Rev 2: percentage basis, the Classic 2400W temperature column, mounting height; Classic 3200W rise at 5 min (3.85 °C); Platinum 2300W and Classic 2400W peak rise. No test figure is used outside Bromic until Rev 2 and Australian counsel clear it. | Specification and compliance |
| vs-heatstrip (gate) | Low-clearance recess kits: Australian electrical approval on file, and the 180 mm Australian cavity figure (US pages say 10 in). Customer copy says "worry-free" (owner), never "safely". | Product team |
| vs-heatstrip | Platinum Electric IP rating in Australia (IPX4 in the campaign data). | Product team |
| vs-heatstrip | Tungsten Series II in Australia: models, 230 V supply, listings, recess cavity in mm (US manual 190.5 mm), 45° tilt on 4 and 6 kW (manual 30°), Coastal body material and coating name. | Product team |
| vs-heatstrip | Heatstrip Enhance flush mount kit type; Heatstrip Classic commercial warranty (1 or 2 years); MAX DC 6000W supply, chassis, enclosure and controls. | Specification and compliance |
| CSP-01 Boneyard Saloon | Two design renderings of the upper deck supplied by the owner (23 Nov 2026): who made them (likely StruXure Utah), permission to publish and the credit line; whether the deck was built as rendered. | US field sales |

## Outdoor definition split by fuel (owner, 28 Nov 2026)

The blanket "outdoor = at least 30% of the perimeter permanently open" (Planning Guide v1.2, 2021) is retired. Gas now carries the
gas manuals' rule (`principles.outdoor-definition-gas`); electric carries no openness rule (`principles.electric-enclosed-spaces`).

| item id | question | owner |
|---|---|---|
| product-facts electric-enclosed-spaces; ARC-AW-01, BLD-AW-01, RES-AW-01, RES-AW-02, BLD-PP-01, RES-CO-01, ARC-CO-01, COM-AW-01, BLD-IN-KB3, RES-PP-KB1, BLOG-16, BLOG-23, BLOG-30, BLOG-34, A02 (all), A11-spec, retail "Selling on the floor" | Indoor listing for each electric model (Platinum, Tungsten Series I and II, Eclipse): is indoor installation (sunroom, garage, workshop) covered by the listing and the manual? | Product team |
| product-facts electric-enclosed-spaces; ARC-CO-01, A02-pro | Suitability of each model in livestock and agricultural buildings: dust, moisture, the electrical code for agricultural buildings. | Product team |
| BLOG-11 | The ventilation rule in each gas heater's current manual (Platinum Gas Appendix A; Tungsten Gas; Tungsten Freestanding Gas), and whether the two manuals' wordings agree. | Product team |
| A03 sizing tool (config `outdoor_rule`), CS-capture tool | Redesigned 28 Nov 2026: under a roof, gas asks how many walls (two or fewer · more walls, 25% of the total wall area fully open plus 30% of the rest · mostly closed); electric shows a note instead. Open: confirm the rule for every gas model, US and Canada, and how the "further 30% of the rest" is measured. | Product team |
| A03 sizing tool (config `recess_kits`) | Recess kits in the bill of materials (29 Nov 2026), one per recessed heater. Open: part numbers by heater size for the Tungsten Low-Clearance Recess Kit, the Coastal marine-grade kit and the Platinum Electric Low-Clearance Recess Kit; whether 7.1 in applies to the 4500 W Platinum; Classic's recess kit name, part numbers and cavity (the planner shows the Series I Tungsten recess kit and its 20 in guidance). | Product team |
