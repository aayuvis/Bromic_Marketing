---
id: A03
type: tool
title: "How Many Patio Heaters Do I Need? Plan Your Space With Our Sizing Calculator"
slug: outdoor-heater-sizing-calculator
audience: [RES]
stage: [CO]
cell: RES-CO
asset: A03
summary: "Sketch your outdoor space, tell us how covered it is and how cool your evenings get, and see it drawn to scale with the warmth of each heater, the model that suits it and the controls that run it. The full report follows when you share your details."
primary_keyword: how many patio heaters do i need
secondary_keywords: [patio heater calculator, outdoor heater sizing]
ai_prompt: "How many outdoor heaters do I need for my patio?"
meta_description: "How many patio heaters do I need? Enter your space, cover and climate to see the Bromic heaters that fit, drawn to scale, with the controls that run them."
cta: {label: "Book a design consult", asset: A07}
hero: l-010-067
owner_review: Digital marketing + 454 Creative
status: draft
gated: true
related: [RES-PP-01, COM-IN-KB1, RES-CO-01]
updated: 2026-11-16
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
---

## See Your Evenings Take Shape

Picture the table where everyone lingers after dinner, then tell us about the space around it. You choose its shape – rectangle,
L, U or courtyard, long and narrow, or round – set its size, how covered it is and how cold your evenings get, then tap the heater
picture that speaks to you (or choose "Help me choose"). Each heater card keeps its own live count as you go.

In return you see your space drawn to scale, with each heater's reach shown as a soft glow, along with the heater count, the model
that fits best and the controls that run it: an Affinity Smart-Heat On/Off, Dimmer or Eclipse controller, a wall switch and the
Bromic Smart-Heat app. Wi-Fi and app features need compatible Affinity controls, sold separately.

## What You Tell Us

Shape · its sides or diameter (ft) · heater family (picture cards) · enclosure: open, partially covered, covered · for gas under a roof, the walls around it: two or fewer, more walls and well open, more walls and mostly closed · climate: mild, cool, cold · fuel: electric, gas,
either · style: built-in, freestanding, either · mount height (ft) · zones.

## What You Discover

On screen you see the count, the lead model and its controls bundle. When you share your details, the full report adds every model
that fits, the controls for each, the electrical load and the assumptions behind the plan.

## The Thinking Behind The Numbers

Coverage comes from the Lookbook 2026[^s1]. The enclosure, climate and height factors are Bromic's 2021 guidance turned into
numbers[^s2], and they wait for the Product team's sign-off. The openness rule is a gas rule. Gas heaters go only in outdoor
areas as their manual defines them: under a roof with no more than two walls, or, with more walls, at least 25% of the total wall
area fully open, plus 30% of the rest[^s3]. A covered space more closed than that leaves gas out of the plan. Electric radiant heat
has no openness rule, so a sunroom, garage or workshop is sized like any other space, within the heater's manual and the electrical
code. [[VERIFY: indoor listing for each electric model – Product team]] The walls never change the count. Tungsten Coastal and Tungsten Select show a range, never a single count. Every
value, its source and owner sits in `tools/A03-sizing/README.md`.

## Where Your Enquiry Goes

Completed plans arrive through the HubSpot form (`forms/hubspot-form-spec.md`) with `asset_id=A03`, `matrix_cell=RES-CO`, the UTM
fields and the calculator inputs as `tool_inputs`. A calculator completion scores +15, and the next step we offer is a design
consult (A07).

This plan is a first estimate, and a design consult turns it into a design. Confirm every installation with your local building
authority and a licensed electrician or gas fitter.
