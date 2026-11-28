---
id: A03
type: tool
title: "Wie viele Heizstrahler braucht meine Terrasse? Planen Sie Ihre Fläche mit unserem Bedarfsrechner"
audience: [RES]
stage: [CO]
cell: RES-CO
asset: A03
summary: "Skizzieren Sie Ihren Außenbereich, sagen Sie uns, wie stark er überdacht ist und wie kühl Ihre Abende werden, und sehen Sie ihn maßstäblich gezeichnet – mit der Wärme jedes Heizstrahlers, dem passenden Modell und der Steuerung, die es bedient. Den vollständigen Bericht erhalten Sie, sobald Sie Ihre Kontaktdaten teilen."
primary_keyword: "[[VERIFY: local keyword research — 454 Creative]]"
secondary_keywords: []
ai_prompt: "Wie viele Heizstrahler brauche ich für meine Terrasse?"
meta_description: "Wie viele Heizstrahler braucht Ihre Terrasse? Geben Sie Fläche, Überdachung und Klima ein und sehen Sie die passenden Bromic-Heizstrahler maßstäblich, mit Steuerung."
cta: {label: "Planungsgespräch buchen", asset: A07}
hero: l-010-067
owner_review: Digitales Marketing + 454 Creative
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
lang: de
translation_of: A03
translation_status: machine-draft
native_reviewer: "[[VERIFY: native reviewer — Partner Deutschland]]"
---

## So nehmen Ihre Abende Gestalt an

Denken Sie an den Tisch, an dem nach dem Essen alle noch sitzen bleiben, und erzählen Sie uns dann von der Fläche drumherum. Sie
wählen ihre Form – Rechteck, L, U oder Innenhof, lang und schmal oder rund –, legen ihre Größe fest, wie stark sie überdacht ist und
wie kühl Ihre Abende werden, und tippen dann auf das Heizstrahler-Bild, das Sie anspricht (oder wählen „Hilfe bei der Auswahl“).
Jede Heizstrahler-Karte zeigt dabei laufend ihre eigene Anzahl.

Im Gegenzug sehen Sie Ihre Fläche maßstäblich gezeichnet, die Reichweite jedes Heizstrahlers als sanften Lichtschein, dazu die
Anzahl der Heizstrahler, das am besten passende Modell und die Steuerung, die es bedient: ein Affinity Smart-Heat On/Off, ein Dimmer
oder das Eclipse-Steuergerät, ein Wandschalter und die Bromic Smart-Heat App. WLAN- und App-Funktionen setzen kompatible
Affinity-Steuerungen voraus, die separat erhältlich sind.

## Was Sie uns sagen

Form · Seitenlängen oder Durchmesser (m) · Heizstrahler-Familie (Bildkarten) · Überdachung: offen, teilweise überdacht, überdacht · für Gas unter einem Dach die Wände drumherum: höchstens zwei, mehr Wände und gut geöffnet, mehr Wände und größtenteils geschlossen · Klima: mild, kühl, kalt · Energie: Strom, Gas,
beides · Bauform: Einbau, freistehend, beides · Montagehöhe (m) · Zonen.

## Was Sie erfahren

Auf dem Bildschirm sehen Sie die Anzahl, das empfohlene Modell und sein Steuerungspaket. Wenn Sie Ihre Kontaktdaten teilen, ergänzt
der vollständige Bericht jedes passende Modell, die Steuerung für jedes, die elektrische Last und die Annahmen hinter dem Plan.

## Die Überlegungen hinter den Zahlen

Die Heizflächen stammen aus dem Lookbook 2026[^s1]. Die Faktoren für Überdachung, Klima und Höhe sind die Bromic-Empfehlungen von
2021, in Zahlen übersetzt[^s2], und warten auf die Freigabe durch das Produktteam. Die Offenheitsregel ist eine Gasregel.
Gasheizstrahler gehören nur in Außenbereiche, wie ihre Anleitung sie definiert: unter einem Dach mit höchstens zwei Wänden oder, bei
mehr Wänden, mit mindestens 25 % der gesamten Wandfläche vollständig offen und zusätzlich 30 % des Rests[^s3]. Ist eine überdachte
Fläche geschlossener, bleibt Gas aus dem Plan. Für elektrische Strahlungswärme gilt keine Offenheitsregel, deshalb wird ein
Wintergarten, eine Garage oder eine Werkstatt wie jede andere Fläche ausgelegt, mit den Vorgaben der Anleitung und nach VDE 0100.
[[VERIFY: Zulassung jedes Elektromodells für Innenräume – Produktteam]] Die Wände ändern die Anzahl nie. Tungsten Coastal und Tungsten Select
zeigen eine Spanne, nie eine einzelne Anzahl. Jeder Wert, seine Quelle und sein Verantwortlicher stehen in
`tools/A03-sizing/README.md`.

## Wohin Ihre Anfrage geht

Fertige Pläne kommen über das HubSpot-Formular (`forms/hubspot-form-spec.md`) mit `asset_id=A03`, `matrix_cell=RES-CO`, den
UTM-Feldern und den Eingaben des Rechners als `tool_inputs` an. Ein abgeschlossener Rechnerdurchlauf zählt +15 Punkte, und als
nächsten Schritt bieten wir ein Planungsgespräch an (A07).

Dieser Plan ist eine erste Schätzung, und ein Planungsgespräch macht daraus eine Planung. Stimmen Sie jede Installation mit Ihrem
örtlichen Bauamt und einem Elektrofachbetrieb oder Gasinstallateur ab; maßgeblich sind DIN VDE 0100 sowie DVGW-TRGI (Erdgas) und
TRF (Flüssiggas).
