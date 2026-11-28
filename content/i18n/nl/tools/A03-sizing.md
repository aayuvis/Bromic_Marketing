---
id: A03
type: tool
title: "Hoeveel terrasverwarmers heb ik nodig? Plan je buitenruimte met onze rekenhulp"
audience: [RES]
stage: [CO]
cell: RES-CO
asset: A03
summary: "Schets je buitenruimte, vertel ons hoe overdekt hij is en hoe koel je avonden worden, en zie hem op schaal getekend – met de warmte van elke verwarmer, het model dat erbij past en de bediening die het aanstuurt. Het volledige rapport volgt zodra je je gegevens deelt."
primary_keyword: "[[VERIFY: local keyword research — 454 Creative]]"
secondary_keywords: []
ai_prompt: "Hoeveel buitenverwarmers heb ik nodig voor mijn terras?"
meta_description: "Hoeveel terrasverwarmers heb je nodig? Vul je ruimte, overkapping en klimaat in en zie de passende Bromic-verwarmers op schaal, met de bediening erbij."
cta: {label: "Plan een ontwerpgesprek", asset: A07}
hero: l-010-067
owner_review: digitale marketing + 454 Creative
status: draft
gated: true
related: [RES-PP-01, COM-IN-KB1, RES-CO-01]
updated: 2026-11-16
lang: nl
translation_of: A03
translation_status: machine-draft
native_reviewer: "[[VERIFY: native reviewer — Bromic Benelux distributor]]"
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

## Zie je avonden vorm krijgen

Denk aan de tafel waar iedereen na het eten blijft hangen, en vertel ons dan over de ruimte eromheen. Je kiest de vorm – rechthoek,
L, U of binnenplaats, lang en smal, of rond –, stelt de afmetingen in, geeft aan hoe overdekt hij is en hoe koud je avonden worden,
en tikt dan de afbeelding aan van de verwarmer die je aanspreekt (of kies "Help me kiezen"). Elke verwarmerkaart houdt onderweg
direct zijn eigen aantal bij.

Daarvoor zie je je ruimte op schaal getekend, met het bereik van elke verwarmer als een zachte gloed, samen met het aantal
verwarmers, het model dat het best past en de bediening die het aanstuurt: een Affinity Smart-Heat On/Off, Dimmer of
Eclipse-regelaar, een wandschakelaar en de Bromic Smart-Heat app. Wifi- en app-functies werken alleen met compatibele
Affinity-bediening, die apart wordt verkocht.

## Wat je ons vertelt

Vorm · zijden of diameter (m) · type verwarmer (afbeeldingskaarten) · overkapping: open, deels overdekt, overdekt · voor gas onder een dak de wanden eromheen: twee of minder, meer wanden en goed open,
meer wanden en grotendeels dicht · klimaat: mild, koel, koud · energiebron: elektrisch, gas, beide · stijl: inbouw, vrijstaand, beide · montagehoogte (m) · zones.

## Wat je ontdekt

Op het scherm zie je het aantal, het hoofdmodel en de bijbehorende bediening. Als je je gegevens deelt, voegt het volledige rapport
elk passend model toe, de bediening bij elk model, de elektrische belasting en de aannames achter het plan.

## Het denkwerk achter de getallen

Het verwarmd oppervlak per model komt uit de Lookbook 2026[^s1]. De factoren voor overkapping, klimaat en hoogte zijn de richtlijnen
van Bromic uit 2021, omgezet in getallen[^s2], en wachten op de goedkeuring van het productteam. De openheidsregel is een gasregel.
Gasverwarmers horen alleen in buitenruimtes zoals hun handleiding die definieert: onder een dak met niet meer dan twee wanden of,
met meer wanden, ten minste 25% van het totale wandoppervlak volledig open, plus 30% van de rest[^s3]. Is een overdekte ruimte
meer gesloten, dan blijft gas buiten het plan. Voor elektrische stralingswarmte geldt geen openheidsregel, dus een serre, garage
of werkplaats wordt berekend als elke andere ruimte, binnen de handleiding van de verwarmer en NEN 1010.
[[VERIFY: goedkeuring van elk elektrisch model voor binnengebruik – productteam]] De wanden veranderen het aantal nooit. Tungsten Coastal en Tungsten Select
tonen een bandbreedte, nooit één aantal. Elke waarde, de bron en de eigenaar staan in `tools/A03-sizing/README.md`.

## Waar je aanvraag naartoe gaat

Afgeronde plannen komen binnen via het HubSpot-formulier (`forms/hubspot-form-spec.md`) met `asset_id=A03`, `matrix_cell=RES-CO`,
de UTM-velden en de invoer van de rekenhulp als `tool_inputs`. Een ingevulde rekenhulp levert +15 punten op, en de volgende stap die
we aanbieden is een ontwerpgesprek (A07).

Dit plan is een eerste schatting, en een ontwerpgesprek maakt er een ontwerp van. Laat elke installatie controleren door je gemeente
en een gekwalificeerde elektrotechnisch installateur of gasinstallateur, volgens NEN 1010 (elektra) en NEN 1078 (gas).
[[VERIFY: current Dutch codes for outdoor heater installations — Bromic Benelux distributor]]
