---
id: A21
type: tool
title: "ROI von Terrassenheizstrahlern: Entdecken Sie, was Ihre beheizten Plätze wert sind"
audience: [COM]
stage: [AW, IN]
cell: COM-IN
asset: A21
summary: "Vier Zahlen von Ihrer Terrasse: Plätze, durchschnittlicher Bon, die zusätzlichen Abende, die eine Heizung möglich macht, und – wenn vorhanden – Ihre Projektkosten. Sehen Sie, nach wie vielen Monaten sich Ihre Terrassenheizstrahler amortisieren, mit jeder Annahme offen ausgewiesen."
primary_keyword: "[[VERIFY: local keyword research — 454 Creative]]"
secondary_keywords: []
ai_prompt: "Wie lange braucht ein Restaurant, bis sich Terrassenheizstrahler amortisiert haben?"
meta_description: "ROI von Terrassenheizstrahlern für Ihr Restaurant: Mehrumsatz beheizter Plätze, ihre Marge und nach wie vielen Monaten sich die Heizstrahler amortisieren."
cta: {label: "Planungsgespräch vereinbaren", asset: A07}
hero: p-003-006
owner_review: Vertrieb Gastronomie + Digitales Marketing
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
lang: de
translation_of: A21
translation_status: machine-draft
native_reviewer: "[[VERIFY: native reviewer — Partner Deutschland]]"
---

## Mehr Abende mit vollen Tischen

Wenn die Terrasse warm bleibt, werden die Abende, die Sie bisher an die Kälte verloren haben, zu Abenden, an denen Ihre Gäste
draußen bleiben können. Dieser Rechner gibt einem Gastronomen eine Antwort: nach wie vielen Monaten sich die Heizstrahler
amortisieren.

## Was Sie uns sagen

Vier Angaben: Terrassenplätze · durchschnittlicher Bon pro Gast · wo die Terrasse liegt (Land und Stadt, oder die zusätzlichen
Abende pro Jahr mit Heizung eintragen) · Projektkosten, optional. Lassen Sie die Kosten leer, bemessen wir die Heizstrahler aus Ihren
Plätzen (templates/calculation-model.md) zu Platzhalter-Installationskosten je Heizstrahler, die kein Bromic-Preis sind.

Alles andere ist ein ausgewiesener Standardwert, auf der Seite in einer Zeile „Annahmen“ aufgeführt: 30 % Deckungsbeitrag, die
Hälfte der beheizten Plätze belegt, 1,5 Belegungen pro Abend, Heizstrahler aus den Plätzen bemessen, 5 Heizstunden pro Abend und
ein Strompreis für Gewerbekunden (im US-Rechner der US-Durchschnitt laut EIA; für Deutschland der Eurostat-Durchschnitt aus
`data/regional-prices.json`). Unter „Annahmen anpassen“ lassen sie sich ändern.

## Abende aus Ihrem Wetter

Wählen Sie eine Stadt, und wir schätzen die zusätzlichen Abende aus ihren monatlichen Klimanormalwerten[^s2]: Als Abendtemperatur
gilt das Tagesminimum plus 0,35 des Abstands zum Tagesmaximum, und jeder Monat wird auf einem Zwölf-Monats-Streifen eingefärbt.
Die Regel ist die Komfortzone mit Heizstrahlern. Zwischen 10 und 18 °C machen Heizstrahler den Abend angenehm, und jeder Abend
zählt; unbeheizt nennen Gäste im Schnitt rund 16 °C als niedrigste Temperatur, bei der sie draußen essen[^s3]. Zwischen 18 und
24 °C sitzt man ohne Heizung angenehm, die späten Stunden sind kühler: 30 % der Abende zählen. Zwischen 7 und 10 °C ist es frisch,
und Heizstrahler helfen an den milderen Abenden, der Hälfte davon. Unter 7 °C ist es selbst mit Heizstrahlern zu kalt zum
Draußensitzen, ab 24 °C so warm, dass keine Heizung nötig ist: Beides zählt nicht. Die Summe wird auf fünf gerundet: Chicago kommt
auf etwa 115 Abende (Mai und Oktober ganz, die Hälfte des April, ein Anteil von Juni bis September), San Diego auf etwa 260, Miami
auf etwa 55.
Die Schwellen und Anteile sind unsere Arbeitsannahmen, gekennzeichnet mit
[[VERIFY: Komfortschwellen — Product team / Hospitality sales]]. Unsicher? Die Seite rechnet mit 4 Monaten, 120 Abenden, dem Wert des Rechenbeispiels, und
eine eingetragene Zahl hat immer Vorrang.

Unter dem Streifen dieselbe Stadt Stunde für Stunde: eine Heatmap eines durchschnittlichen Tages in jedem Monat, von 8 bis 24 Uhr.
Jede Stunde wird aus Tiefst- und Höchstwert des Monats geschätzt, am tiefsten um 6 Uhr und am höchsten um 15 Uhr auf einer
gleichmäßigen Kurve, und nach denselben Schwellen eingefärbt. Fahren Sie über ein Feld oder tippen Sie darauf, um seine Temperatur
zu sehen. Eine Zeile zählt die Abendstunden von 17 bis 23 Uhr, die Heizstrahler angenehm machen: in San Diego etwa 660 im Jahr,
vor allem von Dezember bis März. Die Stunden erklären die Saison; die Amortisation rechnet weiter mit den Abenden.

## Was Sie erfahren

„Amortisiert in etwa 9,1 Monaten“ im Rechenbeispiel, darunter eine Zeile: was ein beheizter Platz in der Saison einbringt und was
Ihnen nach Speisen, Getränken, Personal und Strom pro Jahr bleibt. Darunter die Amortisation bei ruhigem, typischem und vollem
Betrieb (ein Viertel, die Hälfte oder drei Viertel der beheizten Plätze belegt). Wenn Sie Ihre Kontaktdaten teilen, ergänzt der
vollständige Bericht die Rechnung Zeile für Zeile, die Monatstabelle der Stadt mit Regel und Quelle, wohin jeder zusätzlich eingenommene Betrag fließt, den Kassenstand über drei
Jahre, die Heizstrahler und die Steuerung, die die Installationskosten abdecken sollten (Affinity Smart-Heat Steuergerät,
Wandschalter, App), und jede Annahme mit ihrer Quelle.

## Die Überlegungen hinter den Zahlen

Jeder Standardwert ist ein Beispiel und kein Richtwert, in der Konfiguration mit [[VERIFY: Richtwerte — Vertrieb Gastronomie]]
gekennzeichnet. Die Seite öffnet mit dem Rechenbeispiel aus COM-IN-01[^s1]. Jeder Wert, jede Quelle und jeder Verantwortliche steht
in `tools/A21-roi/README.md`.

## Wohin Ihre Anfrage geht

Fertige Schätzungen kommen über das HubSpot-Formular mit `asset_id=A21`, `matrix_cell=COM-IN` und den Eingaben als `tool_inputs` an.
A21 zeigt ein starkes Kaufinteresse an (+30), und als nächsten Schritt bieten wir ein Planungsgespräch an (A07).
