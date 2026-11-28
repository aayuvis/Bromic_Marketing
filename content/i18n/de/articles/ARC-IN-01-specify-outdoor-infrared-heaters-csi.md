---
id: ARC-IN-01
type: article
title: "Heizstrahler für den Außenbereich ausschreiben: ein Leitfaden nach CSI MasterFormat für Infrarotwärme"
audience: [ARC]
stage: [IN]
cell: ARC-IN
asset: A24
summary: "Wo elektrische Infrarot-Heizstrahler für den Außenbereich in MasterFormat stehen, was jeder Teil einer dreiteiligen Spezifikation enthalten sollte, die Heizfläche je Produkt und wie Sie die Steuerung so formulieren, dass Ihre Entwurfsabsicht die Vergabe übersteht."
primary_keyword: "[[VERIFY: local keyword research — 454 Creative]]"
secondary_keywords: []
ai_prompt: "Wie schreibe ich Infrarot-Heizstrahler für den Außenbereich aus?"
meta_description: "Heizstrahler für den Außenbereich ausschreiben: MasterFormat-Abschnitt, dreiteilige Spezifikation, Heizfläche je Produkt und Steuerung für die Vergabe."
cta: {label: "Das Spezifikationspaket herunterladen", asset: A11}
hero: l-005-022
images: [l-010-067]
owner_review: Spezifikation und Compliance
status: draft
gated: false
related: [ARC-BY-01, ARC-CO-01, ARC-IN-KB1, BLD-IN-01]
updated: 2026-11-28
sources:
  - id: s1
    publisher: The Blue Book Building & Construction Network (MasterFormat listing)
    title: "23 83 33 Electric Radiant Heaters"
    year: 2026
    url: https://thebluebook.com/iProView/315999
    supports: "23 83 33 Electric Radiant Heaters sits in the 23 83 radiant heating group beside 23 83 13 and 23 83 23"
    verified: true
  - id: s2
    publisher: Dodge Sweets (MasterFormat browse)
    title: "23 83 00 Radiant Heating Units"
    year: 2026
    url: https://sweets.construction.com/MasterFormat/Heating_Ventilating_and_Air_Conditioning_HVAC-23_00_00/Radiant_Heating_Units-23_83_00
    supports: "23 83 00 Radiant Heating Units with sub-sections incl. 23 83 26 Gas-Fired Radiant Heaters and 23 83 33 Electric Radiant Heaters; 23 82 39 is Unit Heaters"
    verified: true
  - id: s3
    publisher: Construction Specifications Institute
    title: "MasterFormat"
    year: 2020
    url: https://www.csiresources.org/standards/masterformat
    supports: "Authoritative MasterFormat numbers and titles"
    verified: false
  - id: s4
    publisher: Bromic Heating
    title: "Lookbook 2026"
    year: 2026
    url: sources/Bromic_Lookbook_2026.pdf
    supports: "Coverage, wattages, finishes, mounting per product; Affinity controls; integrations and compatibility caveat"
    verified: true
  - id: s5
    publisher: Bromic Heating
    title: "Outdoor Heating Planning Guide v1.2, Steps 06–08"
    year: 2021
    url: sources/Bromic_Planning_Guide_US_v1.2_2021.pdf
    supports: "NFPA 70; wall ≥72 in, ceiling ≥96 in; certification marks Intertek/UL/CSA; recess kits and suspension poles; commercial voltages 208/240/277V"
    verified: true
  - id: s6
    publisher: Washington State Building Code Council (WAC 51-11C-40392)
    title: "Washington State Energy Code, Commercial, C403.11.1 Heating outside a building"
    year: 2021
    url: https://lawfilesext.leg.wa.gov/law/WAC/WAC%20%2051%20%20TITLE/WAC%20%2051%20-%2011C%20CHAPTER/WAC%20%2051%20-%2011C-40392.htm
    supports: "Exterior heat must be radiant and controlled by occupancy sensor or timer switch"
    verified: true
  - id: s7
    publisher: EC&M (Electrical Construction & Maintenance)
    title: "Article 424: Fixed electric space heating (code basics)"
    year: 2020
    url: https://www.ecmweb.com/code-basics/article-424-fixed-electric-space-heating
    supports: "NEC 424 covers fixed electric space-heating equipment; branch-circuit conductors sized not smaller than 125% of load (424.4(B) in the 2020 NEC; 424.3(B) in earlier editions)"
    verified: true
  - id: s8
    publisher: Bromic Heating
    title: "Tungsten Smart-Heat Electric Series II: launch deck (July 2026), product framework and owner decisions (27–28 Nov 2026)"
    year: 2026
    url: data/product-marketing/tungsten-electric-series-ii.json
    supports: "Series II tiers: Classic 2/3/4/6 kW, Jan 2027, 2-year warranty; Select 2/3/4/6 kW at 208/240/277 V (2 kW 240 V only), black, white, graphite (4 and 6 kW); Coastal 4/6 kW at 208/240 V; 65/100/130/160 ft² (owner, 28 Nov 2026); IPX5; tilt up to 45° on every model (owner, 28 Nov 2026); pitched-ceiling adaptor 3/12–12/12; low-clearance recess kit 7.5 in cavity; Select and Coastal 3 years heater, 7 years elements (owner, 27 Nov 2026)"
    verified: true
lang: de
translation_of: ARC-IN-01
translation_status: machine-draft
native_reviewer: "[[VERIFY: native reviewer — Partner Deutschland]]"
---
*Hinweis für Deutschland: Diese Checkliste folgt der US-Gliederung CSI MasterFormat, auf der das Spezifikationspaket von Bromic aufbaut, und eignet sich für internationale Projekte und Planer, die danach arbeiten. In Deutschland wird üblicherweise ein Leistungsverzeichnis nach VOB geschrieben; die Inhalte unten (Produkt, Zubehör, Steuerung, Ausführung) lassen sich in LV-Positionen übertragen.* [[VERIFY: ob es einen deutschen Ausschreibungstext (z. B. als LV-Positionen) für Bromic Heizstrahler gibt — Partner Deutschland]]

Elektrische Infrarot-Heizstrahler für den Außenbereich werden in MasterFormat in Abschnitt 23 83 33, Electric Radiant Heaters, unter 23 83 00 Radiant Heating Units spezifiziert[^s1][^s2]. Schreiben Sie ihn als dreiteiligen Abschnitt: Teil 1 legt Bezugsdokumente, einzureichende Unterlagen und Garantie fest, Teil 2 nennt ein Leitprodukt mit Leistung, Spannung, Oberfläche, Montagezubehör und Steuerung, und Teil 3 regelt Installation, Abstände, Abstimmung mit der Elektroplanung und Inbetriebnahme der Steuerung. Wenn Steuerung und Einbaudetail als Leistungsanforderungen formuliert sind, ist die Wahrscheinlichkeit weit größer, dass der Heizstrahler, um den herum Sie entworfen haben, auch eingebaut wird.

![Tungsten Coastal, mit dem Einbausatz für geringe Einbautiefe in eine klare weiße Decke eingelassen](img:l-005-022)

## Den richtigen MasterFormat-Abschnitt finden

Einen MasterFormat-Titel für „Terrassenheizstrahler“ gibt es nicht. Am besten passt, und das empfehlen wir, 23 83 33 Electric Radiant Heaters, weil das Produkt ein fest installierter elektrischer Strahlungsheizer ist[^s1].

| Abschnitt | Titel | Für Heizstrahler im Außenbereich? |
|---|---|---|
| 23 83 33 | Electric Radiant Heaters | Ja: fest installierte elektrische Infrarot-Heizstrahler (empfohlen) |
| 23 83 26 | Gas-Fired Radiant Heaters | Fest eingebaute Gas-Infrarot-Heizstrahler[^s2] |
| 23 82 39 | Unit Heaters | Nein: Geräte mit Gebläse und Konvektion, die im Freien nicht funktionieren |
| Division 26 | Electrical | Stromkreise, Trennschalter, Leitungsführung und Installationsgeräte; nicht der Heizstrahler |
| Division 12 / Außenmöblierung | Freistehende Geräte, wenn das Büro mobile Ausstattung dort ablegt | Nach Vorgabe des Büros |

Abschnittsnummern und Titel stammen aus MasterFormat-Verzeichnissen im Blue Book und bei Dodge Sweets[^s1][^s2]; den Originaltext von CSI konnten wir von hier aus nicht einsehen. [[VERIFY: Nummern und Titel 23 83 33 / 23 83 26 mit der aktuellen Ausgabe von CSI MasterFormat abgleichen — Spezifikation und Compliance]][^s3]

## Teil 1, Allgemeines

- **Übersicht und verwandte Abschnitte.** Verweisen Sie auf Division 26 für Endstromkreise, Trennschalter und Leitungsführung und auf den Abschnitt zur Systemintegration, wenn die Heizstrahler an eine Hausautomation oder Gebäudeleittechnik angebunden werden.
- **Bezugsdokumente.** In den USA regelt NFPA 70 (National Electrical Code) die Elektroinstallation, und das Produkt muss ein anerkanntes Prüfzeichen tragen (Intertek, UL oder CSA)[^s5]. In Deutschland gilt für die Elektroinstallation DIN VDE 0100. [[VERIFY: nach welchen Normen jedes elektrische Bromic-Modell zertifiziert ist, auch für den deutschen Markt — Produktteam]]
- **Einzureichende Unterlagen.** Produktdaten, Schaltpläne, Einbausatz und Montagedetails, Abstandsangaben aus der Installationsanleitung, das Steuerungsschema und ein Plan der Heizflächen.
- **Qualitätssicherung.** Ein für die Produkte des Herstellers qualifizierter Installateur und ein Elektrofachbetrieb für die Anschlüsse.
- **Garantie.** Nennen Sie die Standardgarantie des Herstellers: Tungsten Select und Coastal 3 Jahre auf das Gerät und 7 Jahre auf die Heizelemente; Tungsten Classic 2 Jahre (US-Angaben)[^s8]. [[VERIFY: Garantiedauer für Platinum und Eclipse sowie Garantie in Deutschland — Produktteam]]

## Teil 2, Produkte

Nennen Sie ein Leitprodukt und die Eigenschaften, die ein Ersatzprodukt erfüllen muss. Allgemeiner Text wie „Infrarot-Heizstrahler für außen, 3 kW“ ist genau die Art, die bei der Vergabe gern weggespart wird.

- Hersteller und Modell, Leistung und Versorgungsspannung (Bromic nennt für gewerbliche Anschlüsse in den USA 208 V, 240 V und 277 V; in Deutschland ist das Netz 230 V, 50 Hz)[^s5]. [[VERIFY: Spannung je Modell und Stromaufnahme bei jeder Spannung — Produktteam]]
- Oberfläche und Ausführung, zum Beispiel Platinum Schwarz oder Weiß, Classic oder Marine[^s4], oder Tungsten Select in Schwarz, Weiß oder Graphit (Graphit bei 4 und 6 kW)[^s8].
- Für Tungsten Series II: IPX5; die Montage an einem einzelnen Mast, wo gewünscht; die Neigung (jedes Modell bis 45°, Halterung mit Raststufen bei 15°, 30° und 45°); und an einer geneigten Decke der Adapter für Dachneigungen von 14° bis 45°[^s8].
- Montage – Einbausatz, Decke, Wand oder Abhängestange – als Zubehör mit eigener Position[^s5].
- Steuerung, als Pflichtbestandteil formuliert: Affinity Smart-Heat® On/Off-, Dimmer- oder Eclipse-Steuergerät, ein manueller Wandschalter und die Bromic Smart-Heat App für Zonen, Zeitpläne und Timer. WLAN- und App-Funktionen setzen kompatible Affinity Smart-Heat Controls voraus, die separat erhältlich sind[^s4].
- Systemintegration, wo nötig. Die Heizstrahler sind mit Control4, Crestron und Lutron kompatibel, die Kompatibilität hängt jedoch vom System ab und kann zusätzliche Integrationshardware oder Konfiguration erfordern[^s4]. Benennen Sie in der Spezifikation, wer für die Integration verantwortlich ist.

## Welche Fläche jeder Heizstrahler beheizt

| Produkt | Leistung | Heizfläche (ca.) | Montage | Status |
|---|---|---|---|---|
| Platinum Smart-Heat Electric | 2300 W, 3400 W, 4500 W | 6–13 m² | Eingelassen, Decke, Wand | Aktuell |
| Tungsten Smart-Heat Electric, Select | 2, 3, 4, 6 kW (US-Spannungen 208, 240 oder 277 V; 2 kW nur 240 V) | ca. 6 / 9 / 12 / 15 m² | Eingelassen bei geringer Einbautiefe (doppelt lüftergekühlter Einbausatz, Hohlraum 190 mm), Decke, Wand, Einzelpfosten | Erhältlich (seit Oktober 2026) |
| Tungsten Smart-Heat Electric, Coastal (Edelstahl 316) | 4, 6 kW (US-Spannungen 208 oder 240 V) | ca. 12 / 15 m² | Seewasserbeständig, eingelassen bei geringer Einbautiefe, Decke, Wand, Einzelpfosten | Erhältlich (seit Oktober 2026) |
| Tungsten Smart-Heat Electric, Classic | 2, 3, 4, 6 kW | ca. 6 / 9 / 12 / 15 m² | Decke, Wand, Standard-Einbausatz für Tungsten | Ab Januar 2027 |
| Eclipse Smart-Heat Electric | 33 / 66 / 100 % Leistung | 11 m² | Einzelstange ca. 200, 610 oder 1220 mm, Doppel- oder gebogene Stange | Aktuell |
| Eclipse Smart-Heat Freestanding Electric | 33 / 66 / 100 % Leistung | 11 m² | Freistehend, auf Rollen, beschwerter Fuß | Aktuell |

Quelle: Lookbook 2026[^s4]; Tungsten Series II: Einführungsunterlagen und Entscheidungen des Herstellers, Nov. 2026[^s8]. Die Heizfläche hängt von Modell, Montagehöhe, Umgebung und Installationsbedingungen ab; nutzen Sie die Werte daher für die Planung und bestätigen Sie sie anschließend mit einem Bromic-Plan.

![Überdachte Außenküche, gewärmt von bündig eingelassenen Deckenheizstrahlern](img:l-010-067)

## Teil 3, Ausführung

- **Prüfung.** Vor der Vorverkabelung Deckenkonstruktion oder Untersicht, Hohlraumtiefe für den Einbau und Unterkonstruktion prüfen. [[VERIFY: Ausschnitt- und Hohlraummaße des Einbausatzes je Modell — Produktteam]]
- **Installation.** Nach der Installationsanleitung des Herstellers. Bromics Hinweise setzen Mindestmontagehöhen von wenigstens ca. 1,83 m über dem Boden für die Wandmontage und wenigstens ca. 2,44 m für die Deckenmontage, je nach Leistung abweichend[^s5]. Übernehmen Sie Abstände zu brennbaren Materialien aus der Anleitung selbst, nicht aus einer Schätzung in der Spezifikation.
- **Elektrische Anschlüsse.** Durch das Gewerk Elektro, an Stromkreisen, die für die Last der Heizstrahler bemessen sind. Die US-Regeln des NEC für fest installierte elektrische Raumheizungen bemessen die Leiter von Endstromkreisen mit mindestens 125 % der Last[^s7]; in Deutschland bemisst der Elektroplaner Leitungen und Schutzorgane nach DIN VDE 0100 und bestätigt die geltenden Regeln. [[VERIFY: aktuelle VDE- und DVGW-Regeln für Heizstrahler im Außenbereich — Partner Deutschland]]
- **Steuerung.** Steuergeräte an einem Ort montieren, der so geschützt ist, wie die Anleitung es verlangt, Zonen und Zeitpläne programmieren und dort, wo Energievorschriften gelten, eine automatische Abschaltung vorsehen. Im US-Bundesstaat Washington etwa verlangt die Energievorschrift für Gewerbebauten, dass Wärme im Außenbereich als Strahlung erzeugt und über Präsenzmelder oder Zeitschaltung gesteuert wird[^s6].
- **Qualitätskontrolle vor Ort und Einweisung.** Jede Zone prüfen und dem Bauherrn anschließend App, Wandschalter und Zeitpläne zeigen.

## Ihre Entwurfsabsicht durch die Vergabe tragen

Schreiben Sie die Leistung in die Punkte, die ein Ersatzprodukt am wenigsten erfüllen kann: Einbau bei geringer Einbautiefe, die Oberfläche, die Stufen- oder Dimmsteuerung, Zeitpläne über die App und die Anforderung an die Systemintegration. Verlangen Sie, dass Anträge auf Ersatzprodukte einen Plan der Heizflächen für denselben Grundriss bei derselben Montagehöhe enthalten. Wenn Sie den Einbausatz im Deckenspiegel detaillieren, ist schon die Öffnung selbst auf das spezifizierte Produkt hin gezeichnet.

## Ihre Checkliste für die Spezifikation

- [ ] Abschnitt 23 83 33 (Elektro) oder 23 83 26 (Gas), mit Verweis auf Division 26 (in Deutschland: LV-Positionen für Heizstrahler und Gewerk Elektro)
- [ ] Leitprodukt mit Modell, Leistung, Spannung, Oberfläche, Ausführung
- [ ] Montagezubehör (Einbausatz, Stange) als eigene Position
- [ ] Affinity-Steuerung und Wandschalter spezifiziert; Verantwortung für App und Integration zugewiesen
- [ ] Plan der Heizflächen beigefügt; Montagehöhen im Schnitt dargestellt
- [ ] Abstände mit Verweis auf die Installationsanleitung
- [ ] Steuerung nach Energievorschriften (Zeitschaltung oder Präsenzmelder), wo gefordert

*Normverweise dienen der Orientierung. Klären Sie die Anforderungen mit Ihrem örtlichen Bauamt und einem Elektrofachbetrieb oder Gasinstallateur; in Deutschland gelten DIN VDE 0100 sowie DVGW-TRGI (Erdgas) und TRF (Flüssiggas).*

## FAQ

### In welchen CSI-Abschnitt gehört ein Infrarot-Heizstrahler für den Außenbereich?
Wir empfehlen 23 83 33 Electric Radiant Heaters für fest installierte Elektrogeräte und 23 83 26 für gasbetriebene Strahlungsheizer[^s1][^s2]. Gleichen Sie das mit der MasterFormat-Ausgabe Ihres Büros ab.

### Passt 23 82 39 Unit Heaters?
Nein. Unit Heaters sind Geräte mit Gebläse und Konvektion, und im Freien steigt die warme Luft, die sie erzeugen, auf und wird fortgeweht, während das Produkt, das Sie spezifizieren, ein Strahlungsheizer ist.

### Sollte die Steuerung im Abschnitt des Heizstrahlers spezifiziert werden?
Ja. Spezifizieren Sie Affinity-Steuergerät, Wandschalter und App mit dem Heizstrahler und stimmen Sie die Verdrahtung mit dem Gewerk Elektro ab. Eine Steuerung, die „durch Dritte“ erfolgen soll, ist die häufigste Lücke bei der Übergabe.

### Lassen sich Heizstrahler an Crestron, Control4 oder Lutron anbinden?
Ja, über Affinity Smart-Heat Controls. Die Kompatibilität ist unterschiedlich und kann zusätzliche Integrationshardware oder Konfiguration erfordern[^s4]; weisen Sie die Integration daher einem benannten Gewerk zu.

### Wo bekomme ich eine dreiteilige Spezifikation und Details?
Das Bromic-Spezifikationspaket für Planer enthält die dreiteilige Spezifikation, Tabellen der Heizflächen und eine Detailliste. [[VERIFY: Verfügbarkeit und Format von BIM-/CAD-Objekten (Asset A13) — Spezifikation und Compliance]]

Laden Sie das Spezifikationspaket herunter, mit dem bearbeitbaren dreiteiligen Abschnitt und den Tabellen der Heizflächen.
