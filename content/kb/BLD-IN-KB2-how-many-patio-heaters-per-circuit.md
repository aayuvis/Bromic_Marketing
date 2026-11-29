---
id: BLD-IN-KB2
type: kb
title: "How many patio heaters can go on one circuit?"
slug: how-many-patio-heaters-per-circuit
audience: [BLD]
stage: [IN]
cell: BLD-IN
asset: A16
summary: "How many Platinum and Tungsten electric heaters fit on a 15, 20, 30 or 40 A 240 V circuit under the 125% continuous-load rule, how the Affinity controller channels line up, and why one heater per circuit usually serves a project best."
primary_keyword: patio heaters per circuit
secondary_keywords: [patio heater wiring, outdoor heater rough in]
ai_prompt: "How many heaters per circuit?"
meta_description: "How many patio heaters per circuit at 240 V: a 20 A circuit carries one 2300 W or 3400 W heater; a 30 A circuit, one 4500 W or two 2300 W."
cta: {label: "Download the pre-wire guide", asset: A16}
hero: l-010-070
owner_review: Trade sales
technical_reviewer: Product team
last_reviewed: 2026-11-28
status: draft
gated: false
related: [BLD-IN-01, BLD-IN-KB1, BLD-PP-01]
updated: 2026-11-28
sources:
  - id: s1
    publisher: Bromic Heating
    title: "Lookbook 2026"
    year: 2026
    url: sources/Bromic_Lookbook_2026.pdf
    supports: "Platinum Smart-Heat Electric 2300, 3400, 4500 W; Affinity Smart-Heat Controls"
    verified: true
  - id: s2
    publisher: EC&M
    title: "Understanding requirements for appliances (NEC Article 422)"
    year: 2020
    url: https://www.ecmweb.com/code-basics/understanding-requirements-appliances
    supports: "Continuous load = 3 hours or more; branch circuit at not less than 125% of the continuous load"
    verified: true
  - id: s3
    publisher: Mike Holt forums (practitioner discussion of NEC 424.4)
    title: "Branch circuit for heaters"
    year: 2023
    url: https://forums.mikeholt.com/threads/branch-circuit-for-heaters.2590116
    supports: "Discussion that NEC 424.4(A) limits branch circuits supplying two or more fixed heating outlets to 30 A"
    verified: false
  - id: s4
    publisher: Bromic Heating
    title: "Affinity Smart-Heat controller product pages (read 29 Oct 2026)"
    year: 2026
    url: https://www.bromic.com/product/affinity-smart-heat-dimmer-controllers/
    supports: "On/Off and Dimmer controllers in 1, 2 and 5 channels, up to 6 kW per channel at 208–277 V"
    verified: false
  - id: s5
    publisher: Bromic Heating
    title: "Tungsten Smart-Heat Electric Series II framework (launch deck, July 2026)"
    year: 2026
    url: data/product-marketing/tungsten-electric-series-ii.json
    supports: "Tungsten Select 2, 3, 4 and 6 kW at 208, 240 and 277 V (2 kW 240 V only); Coastal 4 and 6 kW at 208 and 240 V"
    verified: true
---

On a 240 V circuit, a heater load can use up to 80% of the breaker rating, because a continuous load is sized at 125%[^s2]. A 20 A circuit therefore carries one 2300 W or one 3400 W Platinum heater, and a 30 A circuit carries one 4500 W heater or two 2300 W heaters; a 6 kW Tungsten needs a circuit of its own, at 35 A or more. For most builds, giving each heater its own circuit is the cleaner choice, and the one that keeps every zone easy to control.

*Planning guidance only. Confirm with a licensed electrician, the installation manual and the local building authority.*

## What fits on each circuit at 240 V

Usable load = breaker × 0.8 × 240 V.

| Breaker | Usable continuous load | Fits (Platinum wattages[^s1]) |
|---|---|---|
| 15 A | 12 A, 2,880 W | One 2300 W |
| 20 A | 16 A, 3,840 W | One 2300 W or one 3400 W |
| 30 A | 24 A, 5,760 W | One 4500 W; two 2300 W (4,600 W); or one 2300 W + one 3400 W (5,700 W) |

At 208 V the usable wattage falls by about 13%: a 30 A circuit gives about 4,990 W, so two 2300 W heaters (4,600 W) still fit, but 2300 W + 3400 W does not.

| Tungsten Electric[^s5] | Current at 240 V (calculated) | × 1.25 | Smallest standard breaker |
|---|---|---|---|
| 2 kW | 8.3 A | 10.4 A | 15 A |
| 3 kW | 12.5 A | 15.6 A | 20 A |
| 4 kW | 16.7 A | 20.8 A | 25 A |
| 6 kW | 25.0 A | 31.3 A | 35 A, on its own circuit |

Current is watts ÷ volts; the manual's breaker size has the final word. Two 2 kW Tungsten (4,000 W) or a 2 kW with a 3 kW (5,000 W) fit a 30 A circuit at 240 V.

## Is there a cap on shared heater circuits?

There may be. Practitioners read NEC 424.4(A) as limiting a branch circuit that feeds two or more fixed heating outlets to 30 A [[VERIFY: confirm 424.4(A) text in the adopted NEC edition and whether outdoor radiant heaters fall under Article 424 or 422 — licensed electrician / Product team]][^s3], so check before planning a 40 A shared circuit.

## Why one heater per circuit usually serves you best

- Each heater, or each zone, gets its own Affinity Smart-Heat On/Off or Dimmer controller and the Bromic Smart-Heat app, so every part of the space can be warmed on its own.
- A trip affects one heater, and the rest of the patio stays warm while the fault is found.
- Each Affinity On/Off or Dimmer channel carries up to 6 kW at 208–277 V, in 1-, 2- and 5-channel controllers[^s4], so a 6 kW Tungsten takes one channel and separate circuits keep each channel simple to respect.
- A buyer stepping from one tier to the next can add a heater without re-wiring a shared run.

App, schedule and voice control need compatible Affinity Smart-Heat Controls, sold separately[^s1].

## Before you rough in

- Add every heater's watts on the circuit; divide by volts; × 1.25.
- Stay within 80% of the breaker and within each nameplate maximum.
- One channel per heater up to 6 kW; count the channels before choosing a 1-, 2- or 5-channel controller[^s4].
- Default to one heater per circuit.

[^s1]: Bromic, Lookbook 2026.
[^s2]: EC&M, NEC appliance requirements (Article 422; Article 100 continuous load).
[^s3]: Mike Holt forums, discussion of NEC 424.4.
[^s4]: Bromic, Affinity Smart-Heat controller pages.
[^s5]: Bromic, Tungsten Smart-Heat Electric Series II framework.
