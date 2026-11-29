---
id: A03
type: tool
title: "How Many Patio Heaters Do I Need? Plan Your Space With Our Sizing Calculator"
slug: outdoor-heater-sizing-calculator
audience: [RES]
stage: [CO]
cell: RES-CO
asset: A03
summary: "Plan your covered outdoor space to scale: the heaters it needs and the controls that run them."
primary_keyword: how many patio heaters do i need
secondary_keywords: [patio heater calculator, outdoor heater sizing]
ai_prompt: "How many outdoor heaters do I need for my patio?"
meta_description: "How many patio heaters do I need? Enter your space, climate and ceiling height to see the Bromic heaters that fit, drawn to scale, with the controls that run them."
cta: {label: "Book a design consult", asset: A07}
hero: l-010-067
owner_review: Digital marketing + 454 Creative
status: draft
gated: true
related: [RES-PP-01, COM-IN-KB1, RES-CO-01]
updated: 2026-11-29
sources:
  - id: s1
    publisher: Bromic Heating
    title: "Lookbook 2026"
    year: 2026
    url: sources/Bromic_Lookbook_2026.pdf
    supports: "Nominal coverage per model (Platinum Electric 65–143 ft², Eclipse about 121 ft², Tungsten Freestanding Gas about 215 ft²) and the Affinity controls"
    verified: true
  - id: s2
    publisher: Bromic Heating
    title: "The Official Outdoor Heating Planning Guide, US v1.2"
    year: 2021
    url: sources/Bromic_Planning_Guide_US_v1.2_2021.pdf
    supports: "Minimum mount heights 72 in (wall) and 96 in (ceiling); colder climates need more heaters"
    verified: true
  - id: s3
    publisher: Bromic Heating
    title: "Platinum Smart-Heat Gas installation, instruction and service manual (US and Canada), Appendix A; Tungsten Smart-Heat Gas installation manual (US-Canada), ventilation"
    year: 2021
    url: https://pim.bromic.com/wp-content/uploads/2021/07/Bromic-Platinum-Smart-Heat-Gas-Instruction-Manual-US-V2.43.pdf
    supports: "Gas heaters are not approved for indoor use; outdoor areas only, as the manual defines them: an overhead cover with no more than two walls, or, with a roof and more than two walls, at least 25% of the total wall area fully open plus 30% of the rest; screens and blinds count against the opening when down"
    verified: false
  - id: s4
    publisher: Bromic Heating
    title: "Tungsten Smart-Heat Electric Series II: launch deck (July 2026), product framework and owner decisions (27–29 Nov 2026)"
    year: 2026
    url: data/product-marketing/tungsten-electric-series-ii.json
    supports: "Series II Classic, Select and Coastal: 65/100/130/160 ft² at 2/3/4/6 kW (Coastal 4 and 6 kW); recommended mounting heights 8–9 ft (2 and 3 kW), 8–10 ft (4 kW), 8–12 ft (6 kW); Platinum 8–9 ft (2300, 3400 W) and 8–10 ft (4500 W), Eclipse 8 ft or more (owner, 27–29 Nov 2026)"
    verified: true
---

## See Your Evenings Take Shape

Picture the table where everyone lingers after dinner, then tell us about the space around it. You choose its shape – rectangle,
L, U or courtyard, long and narrow, or round – set its size and how cold your evenings get, then tap the heater picture that speaks
to you (or choose "Help me choose") and, if you like, its output. Each heater card keeps its own live count as you go. The planner
takes your space as covered, with a roof or pergola over it.

In return you see your space drawn to scale, with each heater's reach shown as a soft glow, the heater count, the model that fits
best and what it takes to run it: the Affinity Smart-Heat controllers, counted for you (Dimmer for electric, On/Off for gas, the
Eclipse controller for Eclipse), the Bromic Smart-Heat app, the poles that bring a heater down from a high ceiling and, for a
recessed heater, its Bromic recess kit, one a heater, with the ceiling cavity it needs. Wi-Fi and app
features need compatible Affinity controls, sold separately.

## What You Tell Us

Shape · its sides or diameter (ft) · how cold your evenings are: mild, cool, cold · heater family (picture cards) and its output ·
for gas, the walls around the space: two or fewer, more walls and well open, more walls and mostly closed · with "Help me choose",
fuel and style · mount: recessed, ceiling or wall · ceiling height (ft) · where it changes the controllers, whether three-phase
power is available (yes, no, not sure).

## What You Discover

On screen you see the count, the lead model and its controls. When you share your details, the full report adds every model that
fits, the controls for each, the electrical load and the assumptions behind the plan.

## The Thinking Behind The Numbers

Coverage comes from the Lookbook 2026 and the Tungsten Series II figures[^s1][^s4]. The cover, climate and height factors are Bromic's
2021 guidance turned into numbers[^s2], and they wait for the Product team's sign-off. Each model has a recommended mounting height:
Tungsten Series II 2 and 3 kW 8–9 ft, 4 kW 8–10 ft, 6 kW 8–12 ft; Platinum 2300 and 3400 W 8–9 ft, 4500 W 8–10 ft; Eclipse at 8 ft or
more. Under a higher ceiling, a Bromic pole brings the heater down into its range: Platinum 8 in (in the box), 2 ft or 4 ft; Eclipse
8, 24 or 48 in. Where no pole Bromic offers reaches the range, that model is not offered at that height, and the plan says why.
[[VERIFY: suspension pole lengths for Tungsten Select and Coastal – Product team]] Each Affinity channel carries up to 6 kW, and the
planner picks the fewest controllers in 1-, 2- and 5-channel sizes; the 5-channel needs three-phase power. The openness rule is a gas
rule. Gas heaters go only in outdoor areas as their manual defines them: under a roof with no more than two walls, or, with more
walls, at least 25% of the total wall area fully open, plus 30% of the rest[^s3]. A space more closed than that leaves gas out of the
plan. Electric radiant heat has no openness rule, so a sunroom, garage or workshop is sized like any other space, within the
heater's manual and the electrical code. [[VERIFY: indoor listing for each electric model – Product team]] The walls never change
the count. Every value, its source and owner sits in `tools/A03-sizing/README.md`.

## Where Your Enquiry Goes

Completed plans arrive through the HubSpot form (`forms/hubspot-form-spec.md`) with `asset_id=A03`, `matrix_cell=RES-CO`, the UTM
fields and the calculator inputs as `tool_inputs`. A calculator completion scores +15, and the next step we offer is a design
consult (A07).
