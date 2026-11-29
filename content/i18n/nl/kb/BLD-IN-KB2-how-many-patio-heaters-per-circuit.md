---
id: BLD-IN-KB2
type: kb
title: "Hoeveel terrasverwarmers kunnen op één groep?"
audience: [BLD]
stage: [IN]
cell: BLD-IN
asset: A16
summary: "Hoeveel elektrische Platinum- en Tungsten-verwarmers bij 230 V op een groep passen, hoe de installateur de groep volgens NEN 1010 dimensioneert, hoe de kanalen van de Affinity-regelaars daarbij aansluiten en waarom één verwarmer per groep meestal het best werkt."
primary_keyword: "[[VERIFY: local keyword research — 454 Creative]]"
secondary_keywords: []
ai_prompt: "Hoeveel verwarmers per groep?"
meta_description: "Terrasverwarmers per groep bij 230 V: 2300 W trekt 10 A, 3400 W 14,8 A, 4500 W 19,6 A. Eén verwarmer per groep is het eenvoudigst."
cta: {label: "Download de gids voor voorbekabeling", asset: A16}
hero: l-010-070
owner_review: verkoop vakhandel
status: draft
gated: false
related: [BLD-IN-01, BLD-IN-KB1, BLD-PP-01]
updated: 2026-11-28
lang: nl
translation_of: BLD-IN-KB2
translation_status: machine-draft
native_reviewer: "[[VERIFY: native reviewer — Bromic Benelux distributor]]"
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
technical_reviewer: Product team
last_reviewed: 2026-11-28
---

Bij 230 V trekt een Platinum-verwarmer van 2300 W ongeveer 10,0 A, een van 3400 W ongeveer 14,8 A en een van 4500 W ongeveer 19,6 A (stroom = vermogen ÷ 230 V)[^s1]. Terrasverwarmers branden vaak uren achter elkaar, dus de installateur rekent ze als continubelasting en dimensioneert de groep volgens NEN 1010. Ter vergelijking: in de VS wordt een continubelasting op 125% gedimensioneerd[^s2]. Voor de meeste projecten is een eigen groep per verwarmer de overzichtelijkste keuze, en die houdt elke zone makkelijk te bedienen.

*Alleen een richtlijn voor de planning. Stem af met een erkend elektrotechnisch installateur en volg de installatiehandleiding. [[VERIFY: hoe NEN 1010 continubelasting en de keuze van installatieautomaat en kabel voor buitenverwarmers regelt, en de huidige editie — Bromic Benelux distributor]]*

## Wat er bij 230 V op een groep past

Stroom = vermogen ÷ 230 V.

| Verwarmer (Platinum-vermogens[^s1]) | Stroom bij 230 V | Twee op één groep |
|---|---|---|
| 2300 W | 10,0 A | 4600 W, 20,0 A |
| 3400 W | 14,8 A | 6800 W, 29,6 A |
| 4500 W | 19,6 A | 9000 W, 39,1 A |

| Tungsten Electric[^s5] | Stroom bij 230 V (berekend) |
|---|---|
| 2 kW | ca. 8,7 A |
| 3 kW | ca. 13,0 A |
| 4 kW | ca. 17,4 A |
| 6 kW | ca. 26,1 A, altijd op een eigen groep |

Welke installatieautomaat en kabeldoorsnede daarbij horen, bepaalt de installateur volgens NEN 1010, met de lengte van de leiding, de manier van aanleggen en de spanningsval erbij. Neem geen Amerikaanse automaatwaarden (15, 20 of 30 A bij 240 V) over. [[VERIFY: stroom per model bij 230 V volgens de Europese specificaties — productteam]]

## Is er een grens aan gedeelde groepen voor verwarmers?

Die kan er zijn. In de VS lezen vakmensen artikel 424.4(A) van de NEC zo dat een eindgroep die twee of meer vaste verwarmingstoestellen voedt, beperkt is tot 30 A [[VERIFY: tekst van 424.4(A) in de toegepaste NEC-editie controleren en of buitenstralingsverwarmers onder artikel 424 of 422 vallen — erkend installateur / productteam]][^s3]. In Nederland bepaalt NEN 1010 wat mag, dus controleer een zware gedeelde groep eerst met de installateur.

## Waarom één verwarmer per groep u meestal het best dient

- Elke verwarmer, of elke zone, krijgt een eigen Affinity Smart-Heat On/Off- of Dimmer-regelaar en de Bromic Smart-Heat app, zodat u elk deel van het terras apart kunt verwarmen.
- Een uitval treft één verwarmer, en de rest van het terras blijft warm terwijl de storing wordt gezocht.
- Elk kanaal van een Affinity On/Off- of Dimmer-regelaar draagt tot 6 kW, in uitvoeringen met 1, 2 en 5 kanalen[^s4]; een Tungsten van 6 kW neemt dus één kanaal, en aparte groepen houden elk kanaal overzichtelijk. [[VERIFY: belastbaarheid van de Affinity-regelaar bij 230 V — productteam]]
- Een koper die een stap hoger gaat, kan een verwarmer toevoegen zonder een gedeelde leiding opnieuw te bekabelen.

App-, schema- en spraakbediening vragen om compatibele Affinity Smart-Heat Controls, die apart worden verkocht[^s1].

## Voordat u gaat voorbekabelen

- Tel het vermogen van elke verwarmer op de groep op en deel door 230 V.
- Laat de installateur de groep dimensioneren volgens NEN 1010, binnen het maximum op elk typeplaatje.
- Eén kanaal per verwarmer tot 6 kW; tel de kanalen voordat u een regelaar met 1, 2 of 5 kanalen kiest[^s4].
- Ga uit van één verwarmer per groep.

[^s1]: Bromic, Lookbook 2026.
[^s2]: EC&M, eisen voor apparaten in de NEC (artikel 422; artikel 100, continubelasting).
[^s3]: Mike Holt-forum, discussie over NEC 424.4.
[^s4]: Bromic, productpagina's van de Affinity Smart-Heat-regelaars.
[^s5]: Bromic, productdocumentatie Tungsten Smart-Heat Electric Series II.
