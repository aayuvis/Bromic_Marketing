---
id: RES-CO-KB4
type: kb
title: "What Size Patio Heater Do I Need? Watts, Square Feet And Your Seating"
slug: what-size-patio-heater-do-i-need
audience: [RES]
stage: [CO]
cell: RES-CO
asset: null
summary: "Size a patio heater from the seating you want warm, not from a watts-per-square-foot rule: the one sum, what Bromic's coverage figures work out to per square foot, and a worked example for a 12 × 16 ft seating area."
primary_keyword: what size patio heater do i need
secondary_keywords: [patio heater wattage per square foot, patio heater size calculator, how many watts to heat a patio]
ai_prompt: "What size patio heater do I need for my patio?"
meta_description: "What size patio heater do you need? Measure the seating, divide by the heater's coverage and adjust for cover and climate. A worked 12 × 16 ft example."
cta: {label: "Size your space", asset: A03}
hero: w-connecticut-privateresidence-tungstenelectri-2
owner_review: Digital marketing
technical_reviewer: Product team
last_reviewed: 2026-11-28
status: draft
gated: false
related: [RES-CO-01, RES-PP-01, COM-IN-KB1, RES-CO-KB3]
updated: 2026-11-28
sources:
  - id: s1
    publisher: Bromic Heating
    title: "Tungsten Smart-Heat Electric product page (read 29 Oct 2026)"
    year: 2026
    url: https://www.bromic.com/product/tungsten-smart-heat-electric/
    supports: "2000/3000/4000/6000 W cover about 65/100/130/160 ft²; Affinity On/Off or Dimmer, manual wall switch"
    verified: false
  - id: s2
    publisher: Bromic Heating
    title: "Platinum Smart-Heat Electric product page (read 29 Oct 2026)"
    year: 2026
    url: https://www.bromic.com/product/platinum-smart-heat-electric/
    supports: "2300/3400/4500 W cover about 65/108/143 ft²; controls sold separately"
    verified: false
  - id: s3
    publisher: Bromic Heating
    title: "Calculation model for sizing (A03 sizing tool, config.json)"
    year: 2026
    url: tools/A03-sizing/config.json
    supports: "Heaters = area ÷ (coverage × cover factor × climate factor); open 0.85, partly covered 1.0, covered 1.1; mild 1.0, cool 0.85, cold 0.7; 20 ft² a seat"
    verified: false
  - id: s4
    publisher: Bromic Heating
    title: "Outdoor Lookbook 2026"
    year: 2026
    url: sources/Bromic_Lookbook_2026.pdf
    supports: "Affinity Smart-Heat Controls; Wi-Fi and app features need compatible controls, sold separately; complimentary design service"
    verified: true
  - id: s5
    publisher: Bromic Heating
    title: "Tungsten Smart-Heat Electric Series II framework (launch deck, July 2026; owner decision on coverage, 28 Nov 2026)"
    year: 2026
    url: data/product-marketing/tungsten-electric-series-ii.json
    supports: "Tungsten Classic and Select 2/3/4/6 kW cover 65/100/130/160 ft², the same for both; Classic black; Select black, white and graphite (graphite on 4 and 6 kW)"
    verified: true
---

Size a patio heater from the seating you want warm. Measure the seating area, then divide it by the heater's published coverage, adjusted for how covered and how cold your patio is, and round up.[^s3] A 12 × 16 ft seating area under a pergola on cool evenings needs two Tungsten Smart-Heat® Electric 4000 W heaters, or three Platinum Smart-Heat® Electric 3400 W.

## Why A Watts-Per-Square-Foot Rule Misleads

Radiant heat warms the people in its path, not the air, so the useful number is the area a heater covers at its mounting height. Bromic's own coverage figures work out to roughly 30–38 W for each square foot of seating, but the published coverage is the figure to use, because height, aim and cover change it.[^s2][^s5]

| Heater | Output | Coverage (approx.) | Works out to |
|---|---|---|---|
| Tungsten Electric | 2000 W | 65 ft²[^s5] | 31 W/ft² |
| Tungsten Electric | 3000 W | 100 ft²[^s5] | 30 W/ft² |
| Tungsten Electric | 4000 W | 130 ft²[^s5] | 31 W/ft² |
| Tungsten Electric | 6000 W | 160 ft²[^s5] | 38 W/ft² |
| Platinum Electric | 3400 W | 108 ft²[^s2] | 31 W/ft² |
| Platinum Electric | 4500 W | 143 ft²[^s2] | 31 W/ft² |

Tungsten Smart-Heat® Electric Classic and Select give the same heat coverage at each output, so size first and choose the look second: Classic in black, Select in black, white or graphite (graphite on 4 and 6 kW).[^s5]

## The One Sum

heaters = seating area ÷ (coverage × cover factor × climate factor), rounded up[^s3]

| Cover | Factor | Evenings you heat | Factor |
|---|---|---|---|
| Open | 0.85 | Mild (above about 50°F) | 1.0 |
| Partly covered (pergola, part roof) | 1.0 | Cool (about 40–50°F) | 0.85 |
| Covered (solid roof) | 1.1 | Cold (often below about 40°F) | 0.7 |

No seat count? Allow 20 ft² a seat, so six dining chairs need about 120 ft².[^s3]

## Worked Example: 12 × 16 ft, Partly Covered, Cool

- Seating area: 12 × 16 = 192 ft². Factors: 1.0 × 0.85 = 0.85.
- Tungsten Electric 4000 W: 192 ÷ (130 × 0.85) = 1.7, so **2 heaters**.
- Platinum Electric 3400 W: 192 ÷ (108 × 0.85) = 2.1, so **3 heaters**.

Each layout is paired with Affinity Smart-Heat® Controls: an On/Off or Dimmer controller sized to the total load, or a manual wall switch.[^s1][^s4] App schedules and voice need compatible Affinity controls, sold separately.[^s4] For where each heater goes, see [patio heater placement](item:RES-PP-01).

Try your own numbers with the sizing calculator.
