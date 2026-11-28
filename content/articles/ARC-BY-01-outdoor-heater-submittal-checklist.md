---
id: ARC-BY-01
type: article
title: "Patio heater submittal checklist: coordinating outdoor heaters with confidence"
slug: outdoor-heater-submittal-checklist
audience: [ARC]
stage: [BY]
cell: ARC-BY
asset: A24
summary: "Everything a complete outdoor heater submittal should hold, and the circuit, framing, clearance and controls coordination that keeps the project moving smoothly from drawings to the first warm evening."
primary_keyword: patio heater submittal
secondary_keywords: [outdoor heater installation coordination, heater circuit requirements]
ai_prompt: "What should be in a submittal package for outdoor heaters?"
meta_description: "A patio heater submittal checklist for architects: product data, circuits, breakers, recess framing, clearances, controls wiring and NEC coordination."
cta: {label: "Book a design consult", asset: A07}
hero: l-010-076
images: [l-007-035]
owner_review: Specification and compliance
status: draft
gated: false
related: [ARC-IN-01, BLD-IN-01, ARC-IN-KB1, ARC-BY-KB1]
updated: 2026-11-28
sources:
  - id: s1
    publisher: Bromic Heating
    title: "Outdoor Heating Planning Guide v1.2, Steps 06–08 and design support"
    year: 2021
    url: sources/Bromic_Planning_Guide_US_v1.2_2021.pdf
    supports: "NFPA 70 / NFPA 54; wall ≥72 in, ceiling ≥96 in, varies with output; certification marks; recess kits, suspension poles, deflectors; commercial supply 208/240/277V; include hardware, utilities and permit fees in pricing"
    verified: true
  - id: s2
    publisher: Bromic Heating
    title: "Lookbook 2026"
    year: 2026
    url: sources/Bromic_Lookbook_2026.pdf
    supports: "Product range, coverage, mounting; Affinity controls, app, integrations and compatibility caveat; complimentary design service"
    verified: true
  - id: s3
    publisher: EC&M (Electrical Construction & Maintenance)
    title: "Article 424: Fixed electric space heating (code basics)"
    year: 2020
    url: https://www.ecmweb.com/code-basics/article-424-fixed-electric-space-heating
    supports: "NEC 424 scope: fixed electric space-heating equipment; conductors sized at not less than 125% of load (424.4(B), 2020 NEC); fossil-fuel heating equipment wiring sits in 422.12"
    verified: true
  - id: s4
    publisher: National Fire Protection Association
    title: "NFPA 70, National Electrical Code"
    year: 2023
    url: https://www.nfpa.org/codes-and-standards/nfpa-70-standard-development/70
    supports: "Primary code text for Articles 422 and 424"
    verified: false
  - id: s5
    publisher: Bromic Heating
    title: "Tungsten Smart-Heat Electric Series II: launch deck (July 2026), product framework and owner decisions (27–28 Nov 2026)"
    year: 2026
    url: data/product-marketing/tungsten-electric-series-ii.json
    supports: "Series II: IPX5; Select black, white or graphite; low-clearance recess kit 7.5 in cavity, dual fan-ventilated, recess box supplied; recessed at least 94 in floor to face; warranty Select and Coastal 3 years heater, 7 years elements, Classic 2 years (owner, 27 Nov 2026)"
    verified: true
  - id: s6
    publisher: Bromic Heating
    title: "Heat The Pergola · Bromic Planning Guide 2027 (draft white paper; Series II and Platinum low-clearance recess kit manuals; owner height guidance, 27 Nov 2026)"
    year: 2026
    url: reports/white-papers/pergola-2027/Bromic-Heat-The-Pergola-Planning-Guide-2027.pdf
    supports: "Platinum low-clearance recess kit: 7.1 in cavity"
    verified: true
---

A complete outdoor heater submittal brings together the product data and installation manual, a coverage layout, the electrical load for each heater with its circuit and breaker schedule, recess or mounting details with framing dimensions, clearance data, a controls schematic showing who wires what, and the certification marks. When you review it, three questions carry most of the weight: whether each heater has a sized, dedicated circuit, whether the structure has its opening and blocking drawn, and whether every control has a wire, a location and an owner.

![White heater set neatly between pergola louvres](img:l-010-076)

## What A Complete Submittal Package Holds

| Submittal item | What to check | Coordinates with |
|---|---|---|
| Product data sheet per model | Wattage, voltage, amperage, finish, variant and IP rating match the spec (Tungsten Series II: IPX5; black, white or graphite)[^s5] | Spec Section 23 83 33 |
| Installation manual (current edition) | Mounting heights, clearances, recess requirements | Contractor, AHJ |
| Coverage layout | Heater positions on RCP and plan; mounting heights in section | Design intent, lighting layout |
| Electrical schedule | Load per heater, circuit, breaker, conductor, disconnect | Electrical engineer, Division 26 |
| Recess kit or mounting accessory | Cut-out, cavity depth (Tungsten Select and Coastal 7.5 in; Platinum 7.1 in)[^s5][^s6], framing, blocking, finish trim | Structure, ceiling sub |
| Controls schematic | Controller type and location, low-voltage or line-voltage runs, network | Electrician, AV / automation integrator |
| Certification | Intertek, UL or CSA mark on each unit[^s1] | AHJ |
| Warranty and O&M | Terms (Tungsten Select and Coastal: 3 years heater, 7 years elements; Classic: 2 years)[^s5], cleaning, app set-up | Owner |

[[VERIFY: per-model electrical data (amps at 208/240/277V), recess kit dimensions and clearance tables to attach to submittals — Product team]]

## Coordinating Heater Circuits

Each fixed electric heater is best treated as a continuous load. The NEC's fixed electric space-heating rules size branch-circuit conductors at not less than 125% of the heater load[^s3]. Ask the electrical engineer to confirm which article governs each unit (Article 424 for fixed space heating, or Article 422 for appliances) under the edition the jurisdiction has adopted, and to show it on the panel schedule[^s3][^s4].

A few points tend to generate RFIs when they are left open:

- **Supply voltage.** Bromic lists 208V, 240V and 277V supply options for commercial sites[^s1]. Confirm the building service and the model voltage together, since a 240V heater on a 208V service delivers less output. [[VERIFY: output and coverage derating at 208V per model — Product team]]
- **Dedicated breakers.** Show one circuit per heater, or a grouping the manual permits, with the breaker size on the schedule.
- **Disconnecting means.** Locate the disconnect where the code and the manual require it, and make it visible on the drawings. [[VERIFY: NEC disconnect requirements for fixed space heaters in the adopted edition — electrical engineer]]
- **Conduit and boxes.** Route conduit into the soffit or beam before the ceiling closes, using wiring methods and boxes rated for damp or wet locations as the exposure requires.
- **Ground-fault protection.** Confirm any GFCI or ground-fault requirement under the adopted NEC edition. [[VERIFY: ground-fault requirements for hardwired outdoor heaters by NEC edition — electrical engineer]]

## Framing For A Seamless Recessed Heater

Recess kits set Platinum flush in the ceiling and recess Tungsten Electric into roof or ceiling cavities[^s1], and the result is only as clean as the framing behind it. The opening, its trimmers and the cavity depth belong on the framing drawings, so the installer finds them waiting rather than working them out on site. Where ceilings are high, suspension poles bring heaters down to the people below; detail the structural attachment above[^s1].

At submittal, check that the cut-out dimensions match the kit, that cavity depth and any required ventilation or clearance inside the recess match the manual, that the ceiling finish returns cleanly to the kit's trim, and that the structure carries the heater weight. Tungsten Select and Coastal recess with the dual fan-ventilated low-clearance recess kit in a 7.5 in cavity, with the recess box supplied, so no site-built box is detailed; Platinum's low-clearance kit needs 7.1 in[^s5][^s6]. Confirm the rough opening for each model in the kit manual before detailing.

![Ceiling-mounted black heater warming a candlelit lounge](img:l-007-035)

## Clearances That Keep Every Installation Right

Bromic's guidance sets minimum mounting heights of 72 in above floor for wall mounts and 96 in for ceiling mounts, varying with output[^s1]. A recessed Tungsten Series II sits at least 94 in from floor to heater face[^s5]. Clearances to combustible materials, to walls and to the ceiling come from each model's installation manual, and should always be taken from that manual rather than from a spec template or another product. Mark the clearance envelope on the RCP and on sections through pergolas, awnings, umbrellas and planting.

## Coordinating The Controls

Every Bromic heater is paired with Affinity Smart-Heat® Controls, and the controls belong in the submittal as part of the heater itself. Each heater on the drawings needs:

- An Affinity Smart-Heat® controller (On/Off, Dimmer, or the Eclipse controller for Eclipse heaters).
- A manual wall switch.
- The Bromic Smart-Heat app for zones, schedules and timers. Wi-Fi and app features require compatible Affinity Smart-Heat Controls, sold separately[^s2].

For Control4, Crestron or Lutron, compatibility varies by system and may need additional integration hardware or configuration[^s2]. Name who supplies the interface, who writes the programming and who provides the network drop at the controller. Show the controller location on the electrical plan, sheltered as the manual requires, along with the circuit-to-zone mapping on the schedule.

## Your Planning Checklist

- [ ] Product data and current installation manual per model
- [ ] Coverage layout with mounting heights in section
- [ ] Load, voltage, conductor and breaker per heater on the panel schedule
- [ ] Disconnect and any ground-fault protection located and confirmed
- [ ] Conduit routes and boxes in the soffit before close-up
- [ ] Recess opening, blocking and cavity depth on framing drawings
- [ ] Clearance envelope on RCP and sections
- [ ] Affinity controller, wall switch, app; integration responsibility assigned
- [ ] Certification marks and warranty

*Code references are for orientation only. Confirm with the local authority having jurisdiction and a licensed electrician; for gas units, a licensed gas fitter under NFPA 54[^s1].*

## FAQ

### What should be in a submittal package for outdoor heaters?
Product data, the installation manual, a coverage layout, the electrical schedule, mounting or recess details, a controls schematic, certification and warranty.

### Do outdoor electric heaters need a dedicated circuit?
It is wise to plan for one. Fixed electric space-heating loads are treated as continuous and sized at 125%[^s3], and the manual and the electrical engineer set the final circuiting.

### Which NEC article applies to outdoor infrared heaters?
Usually Article 424 for fixed electric space heating[^s3]. The electrical engineer confirms this against the adopted edition and the unit's listing.

### Who wires the controls?
The electrician wires the line-voltage connections and controllers, and an integrator handles Control4, Crestron or Lutron programming. Assign both on the drawings so nothing is left to chance.

### Can Bromic review a layout before submittal?
Yes. Our complimentary design service prepares heater selection, placement and coverage drawings from your photos, plans or drawings[^s2].

Book a design consult and we will check the layout and BOM with you before submittal.
