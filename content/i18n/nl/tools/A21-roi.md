---
id: A21
lang: nl
translation_of: A21
translation_status: machine-draft
native_reviewer: "[[VERIFY: native reviewer — Bromic Benelux distributor]]"
type: tool
title: "ROI van terrasverwarmers: ontdek wat uw verwarmde zitplaatsen waard zijn"
audience: [COM]
stage: [AW, IN]
cell: COM-IN
asset: A21
summary: "Vier getallen van uw terras: zitplaatsen, gemiddelde besteding, de extra avonden die verwarming mogelijk maakt en, als u die hebt, uw projectkosten. Zie in hoeveel maanden uw terrasverwarmers zijn terugverdiend, met elke aanname zichtbaar."
primary_keyword: "[[VERIFY: local keyword research — 454 Creative]]"
secondary_keywords: []
ai_prompt: "Hoe lang duurt het voordat een horecazaak terrasverwarmers heeft terugverdiend?"
meta_description: "ROI van terrasverwarmers voor uw horecazaak: schat de extra omzet van verwarmde plaatsen, de marge erop en in hoeveel maanden de verwarmers zijn terugverdiend."
cta: {label: "Boek een ontwerpadvies", asset: A07}
hero: p-003-006
owner_review: verkoop horeca + digitale marketing
status: draft
gated: true
related: [COM-IN-01, COM-AW-01, COM-CO-01]
updated: 2026-11-29
sources:
  - id: s1
    publisher: Bromic Heating
    title: "Restaurant patio heater ROI: payback, worked example (COM-IN-01, draft)"
    year: 2026
    url: content/articles/COM-IN-01-patio-heater-roi-restaurant-payback.md
    supports: "Worked example and its assumptions: 40 seats × 1.5 turns × $45 × 120 nights × 50% capture = $162,000"
    verified: true
  - id: s2
    publisher: NOAA National Centers for Environmental Information (US); Environment and Climate Change Canada; Bureau of Meteorology; NIWA; Met Office; KNMI; Deutscher Wetterdienst; Météo-France; AEMET and the other national services named per city
    title: "Monthly climate normals, average daily low and high, 54 cities (1991–2020 where published), in tools/A21-roi/climate.json"
    year: 2021
    url: "https://www.ncei.noaa.gov/products/land-based-station/us-climate-normals"
    supports: "The monthly lows and highs behind each city's estimate of extra nights with heat; each city's station, period and link are in climate.json"
    verified: true
  - id: s3
    publisher: National Restaurant Association, as reported by Restaurant Dive
    title: "2021 State of the Restaurant Industry report (Restaurant Dive, 2 Feb 2021)"
    year: 2021
    url: "https://www.restaurantdive.com/news/nearly-60-of-casual-operators-have-added-outdoor-dining-since-march-repor/594325"
    supports: "Diners said, on average, the lowest temperature they will tolerate to eat outside is 60.5 °F"
    verified: false
---

## Meer avonden met volle tafels

Als het terras warm blijft, worden de avonden die u vroeger aan de kou verloor avonden waarop uw gasten buiten kunnen blijven. Deze
calculator geeft een horecaondernemer één antwoord: in hoeveel maanden de verwarmers zijn terugverdiend.

## Wat u ons vertelt

Vier dingen: terraszitplaatsen · gemiddelde besteding per gast · waar het terras ligt (land en stad, of typ de extra avonden per
jaar met verwarming) · projectkosten, optioneel. Laat u de kosten leeg, dan bepalen wij de verwarmers op basis van uw
zitplaatsen (templates/calculation-model.md) tegen voorlopige installatiekosten per verwarmer, die geen Bromic-prijs zijn.

Al het andere is een vermelde standaardwaarde, op de pagina in één regel "Aannames": 30% dekkingsbijdrage, de helft van de
verwarmde plaatsen bezet, 1,5 tafelrondes per avond, verwarmers bepaald op basis van de zitplaatsen, 5 verwarmde uren per avond en
een elektriciteitsprijs voor zakelijke afnemers (in de VS het gemiddelde volgens de EIA; voor Nederland een Eurostat-gemiddelde).
[[VERIFY: Nederlandse elektriciteitsprijs in data/regional-prices.json — financiën]] Onder "Aannames aanpassen" kunt u ze wijzigen.

## Avonden uit uw weer

Kies een stad en wij schatten de extra avonden uit haar maandelijkse klimaatnormalen[^s2]: als avondtemperatuur geldt de
dagminimumtemperatuur plus 0,35 van het verschil met de dagmaximumtemperatuur, en elke maand krijgt een kleur op een strook van
twaalf maanden. De regel is de comfortzone met terrasverwarming. Tussen 10 en 18 °C maken heaters de avond comfortabel en telt elke avond;
onverwarmd noemen gasten gemiddeld zo'n 16 °C als laagste temperatuur waarbij ze buiten eten[^s3]. Tussen 18 en 24 °C zit u zonder
verwarming comfortabel, met koelere late uren: 30% van de avonden telt. Tussen 7 en 10 °C is het fris en helpen heaters op de
mildere avonden, de helft ervan. Onder 7 °C is het zelfs met heaters te koud om buiten te zitten, en vanaf 24 °C is het warm genoeg
zonder verwarming: geen van beide telt. Het totaal wordt afgerond op vijf: Chicago komt op zo'n 115 avonden (mei en oktober
helemaal, de helft van april, een deel van juni tot september), San Diego op zo'n 260, Miami op zo'n 55. De
drempels en aandelen zijn onze werkaannames, gemarkeerd als [[VERIFY: comfortdrempels — Product team / Hospitality sales]].
Weet u het niet? De pagina gaat uit van 4 maanden, 120 avonden, het getal van het rekenvoorbeeld, en een getal dat u typt gaat altijd voor.

Onder de strook dezelfde stad uur voor uur: een heatmap van een gemiddelde dag in elke maand, van 8 tot 24 uur. Elk uur wordt
geschat uit het minimum en maximum van de maand, het laagst om 6 uur en het hoogst om 15 uur op een gelijkmatige curve, en gekleurd
volgens dezelfde drempels. Beweeg over een vakje of tik erop voor de temperatuur. Eén regel telt de avonduren van 17 tot 23 uur
die heaters comfortabel maken: in San Diego zo'n 660 per jaar, vooral van december tot maart. De uren verklaren het seizoen; de
terugverdientijd rekent nog steeds met de avonden.

## Wat u ontdekt

"Terugverdiend in ongeveer 9,1 maanden" in het rekenvoorbeeld, met één regel eronder: wat een verwarmde plaats per seizoen
opbrengt en wat u per jaar overhoudt na eten, drinken, personeel en stroom. Daaronder de terugverdientijd bij een rustig, gewoon of
druk terras (een kwart, de helft of driekwart van de verwarmde plaatsen bezet). Als u uw gegevens deelt, voegt het volledige rapport
de berekening regel voor regel toe, de maandtabel van de stad met de regel en de bron, waar elke extra euro naartoe gaat, de kaspositie over drie jaar, de verwarmers en de bediening
die de installatiekosten moeten dekken (Affinity Smart-Heat-regelaar, wandschakelaar, app) en elke aanname met haar bron.

## Het denkwerk achter de getallen

Elke standaardwaarde is een illustratie en geen benchmark, gemarkeerd als [[VERIFY: benchmarks — verkoop horeca]] in de
configuratie. De pagina opent met het rekenvoorbeeld in COM-IN-01[^s1]. Elke waarde, bron en eigenaar staat in
`tools/A21-roi/README.md`.

## Waar uw aanvraag naartoe gaat

Afgeronde schattingen komen binnen via het HubSpot-formulier met `asset_id=A21`, `matrix_cell=COM-IN` en de invoer als
`tool_inputs`. A21 wijst op een sterke koopintentie (+30), en de volgende stap die we aanbieden is een ontwerpadvies (A07).
