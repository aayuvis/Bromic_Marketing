---
id: RES-BY-01
type: article
title: "Wärme auf Zuruf: Smart-Heat App, Zonen, Zeitpläne und Sprachsteuerung einrichten"
audience: [RES]
stage: [BY]
cell: RES-BY
asset: A24
summary: "Wie Affinity Smart-Heat Controls und die Bromic Smart-Heat App aus Ihren installierten Heizstrahlern Zonen machen, die Sie zeitlich planen, dimmen und per Sprache mit Alexa oder Google Assistant bedienen, und was jede Funktion voraussetzt."
primary_keyword: "[[VERIFY: local keyword research — 454 Creative]]"
secondary_keywords: []
ai_prompt: "Kann ich meinen Terrassenheizstrahler mit Alexa steuern?"
meta_description: "Die Smart-Heat App über kompatible Affinity Smart-Heat Controls mit Alexa oder Google Assistant koppeln, dann Zonen, Zeitpläne und Sprache einrichten."
cta: {label: "Einrichtungsleitfaden für Smart-Heat öffnen", asset: A09}
hero: t-009-025
images: [l-013-106, l-021-180]
owner_review: Marketing
status: draft
gated: false
related: [RES-PP-01, RES-IN-01, COM-BY-01]
updated: 2026-11-28
lang: de
translation_of: RES-BY-01
translation_status: machine-draft
native_reviewer: "[[VERIFY: native reviewer — Partner Deutschland]]"
sources:
  - id: s1
    publisher: Bromic Heating
    title: "Outdoor Lookbook 2026, p.41 — Affinity Smart-Heat Control System"
    year: 2026
    url: sources/Bromic_Lookbook_2026.pdf
    supports: "Controllers (On/Off, Dimmer, Eclipse, wall switch); app zones, schedules, timers; Alexa, Google Assistant, Control4, Crestron, Lutron; compatibility and hardware notes; Wi-Fi/app needs compatible Affinity controls sold separately; Eclipse 33/66/100% output and dimmable rim lighting"
    verified: true
  - id: s2
    publisher: Bromic Heating
    title: "Official Outdoor Heating Planning Guide (US) v1.2, Step 08"
    year: 2021
    url: sources/Bromic_Planning_Guide_US_v1.2_2021.pdf
    supports: "Electric control types include on/off, dimmed, wireless, wall switch and timer; outdoor heat cannot be thermostatically controlled"
    verified: true
  - id: s3
    publisher: Bromic Heating
    title: "How to Use the New Bromic Heating App (blog, updated 23 Jan 2026)"
    year: 2026
    url: https://www.bromic.com/blog/how-to-use-the-new-bromic-heating-app/
    supports: "Bromic app: Affinity controllers only; on/off per heater, 0–100% dimming, a timer per heater, zones, scenes on a 7-day schedule that set on and off times (owner, 28 Nov 2026); Admin/User roles; Bluetooth set-up within 30 ft, then Wi-Fi or Ethernet for remote control; timer durations not stated"
    verified: true
  - id: s4
    publisher: Bromic Heating
    title: "Affinity Smart-Heat Controls training deck B3, Nov 2026"
    year: 2026
    url: decks/training/b3-affinity-controls.js
    supports: "Dimmer sets output in 1% steps; heat and light set separately on Eclipse; app over 2.4 GHz Wi-Fi with Bluetooth; timers and remote off; Affinity On/Off and Dimmer in 1, 2 or 5 channels, 6 kW a channel; never quote a default timer length"
    verified: true
---

Ja. Bromic Heizstrahler arbeiten mit Amazon Alexa und Google Assistant zusammen, und zwar über kompatible Affinity Smart-Heat® Controls, die sie mit der Bromic Smart-Heat App verbinden.[^s1] Ist alles eingerichtet, holen Sie die Wärme mit einem Wort herbei, fassen Heizstrahler zu Zonen zusammen und planen sie passend zu Ihren Abenden. WLAN-, App- und Sprachfunktionen setzen kompatible Affinity-Steuergeräte voraus, die separat erhältlich sind; ohne sie laufen Ihre Heizstrahler über einen manuellen Wandschalter.[^s1]

## Alles, was Sie für App- und Sprachsteuerung brauchen

Ihr System baut sich in Ebenen auf, von der Wand aufwärts.

| Ebene | Was es ist | Was es Ihnen bringt |
|---|---|---|
| Heizstrahler | Platinum, Tungsten Electric (Coastal und Select) oder Eclipse | Die Wärme |
| Steuergerät | Affinity Smart-Heat On/Off-, Dimmer- oder Eclipse-Steuergerät (On/Off und Dimmer mit 1, 2 oder 5 Kanälen, je bis 6 kW[^s4]); oder ein manueller Wandschalter[^s1] | Ein/Aus; der Dimmer ergänzt Leistungsstufen; das Eclipse-Steuergerät steuert Wärme und Licht des Eclipse |
| Bromic Smart-Heat App | Smartphone-App, mit kompatiblen Affinity-Steuergeräten[^s1] | Wärme regeln, einen Timer je Heizstrahler setzen, Szenen nach Wochenplan ausführen, Zonen verwalten, von überall ausschalten; Rollen „Admin“ und „User“ für den Haushalt[^s1][^s3] |
| Sprache und Smart Home | Amazon Alexa, Google Assistant, Control4, Crestron, Lutron[^s1] | Freihändige Bedienung und Steuerung im ganzen Haus; die Kompatibilität ist unterschiedlich und kann zusätzliche Integrationshardware oder Konfiguration erfordern[^s1] |

Ein manueller Wandschalter ist für sich genommen eine vollständige, funktionierende Steuerung, auch wenn er sich nicht mit der App oder mit Sprachassistenten verbindet. [[VERIFY: welche Affinity-Steuergeräte WLAN-fähig sind und welche Heizstrahler jedes Steuergerät unterstützt — Produktteam]]

## Zonen, die zu Ihrem Leben draußen passen

Eine Zone ist eine Gruppe von Heizstrahlern, die Sie gemeinsam steuern, etwa der Esstisch, die Lounge oder die Außenküche. Mit der App steuern Sie mehrere Bereiche unabhängig voneinander.[^s1]

Gestalten Sie Ihre Zonen danach, wie Sie den Bereich nutzen, und lassen Sie die Verkabelung folgen:

- **Eine Zone für jeden Teil des Abends.** Erst das Abendessen am Tisch, später ein Glas am Feuer, und die Wärme folgt Ihnen von einem Ort zum nächsten.
- **Lange Flächen teilen.** Eine lange Terrasse mit Heizstrahlern an einer Seite kann zwei Zonen bilden, sodass der Rest ausgeschaltet bleibt, während ein Paar am einen Ende entspannt.
- **Windexponierten Rändern eine eigene Zone geben.** Dort möchten Sie die Leistung vielleicht erhöhen, wenn der Wind auffrischt.

Zonen hängen von den installierten Leitungen und Steuergeräten ab; legen Sie sie deshalb fest, bevor der Elektrofachbetrieb beginnt. [[VERIFY: Heizstrahler je Steuergerät und Zonen je App-Konto — Produktteam]] Siehe [wo Terrassenheizstrahler hingehören](item:RES-PP-01).

![Ein sanft leuchtender Eclipse-Heizstrahler, sein dimmbarer Lichtring in der Dämmerung eingeschaltet](img:l-013-106)

## Zeitpläne und Timer, die Ihren Abenden folgen

Zeitpläne schalten Heizstrahler zu festen Zeiten ein und aus, und Timer schalten sie nach einer festgelegten Dauer ab.[^s1] Zusammen halten sie die Wärme im Takt Ihres Alltags:

- **Szenen für die Woche nutzen.** Eine Szene legt Ein- und Ausschaltzeiten nach einem Wochenplan fest – die Terrasse vor dem Sonntagsbrunch anwärmen, aus, wenn der Abend endet.[^s3]
- **Von überall ausschalten.** Ist die Wärme noch an, schalten Sie sie vom Smartphone aus ab.[^s4]
- **Planen Sie Ihre üblichen Abende.** Den Essbereich werktags von 18:30 bis 21:30 Uhr wärmen, am Wochenende schon ab dem späten Nachmittag.
- **Ergänzen Sie einen Timer für die Extras.** Ein 60-Minuten-Timer für den letzten Drink schaltet die Wärme ab, sobald alle hineingegangen sind.
- **Passen Sie sich den Jahreszeiten an.** Verschieben Sie Ihre Zeitpläne, wenn sich der Sonnenuntergang im Lauf des Jahres verschiebt.

Bromic versteht Zeitpläne als Weg, die Wärme an Ihren Alltag anzupassen und Energie zu sparen.[^s1] Weniger beheizte Stunden sind der größte einzelne Hebel bei den [Betriebskosten](item:RES-IN-01).

## Die Wärme passend zum Abend dimmen

Heizstrahler, die über ein Dimmer- oder Eclipse-Steuergerät laufen, lassen sich dimmen. Eclipse-Heizstrahler schalten zwischen 33 %, 66 % und 100 % Leistung, und auch ihr Lichtring lässt sich dimmen.[^s1] Am Dimmer lassen sich Platinum und Tungsten Electric mit dem Schieberegler der App von 0 bis 100 % in 1-%-Schritten dimmen, und bei Eclipse stellen Sie Wärme und Licht getrennt ein.[^s3][^s4] Ein On/Off-Steuergerät oder ein Wandschalter liefert volle Wärme oder keine.

Im Freien zählt das Dimmen, weil es keine Raumtemperatur gibt, die ein Thermostat halten könnte.[^s2] Sie stellen die Stufe auf den Abend selbst ein, sanft in einer milden Nacht und voll, wenn der Wind auffrischt.

## Alexa oder Google Assistant verbinden

Das Lookbook bestätigt, dass Alexa und Google Assistant über kompatible Affinity Smart-Heat Controls mit Bromic Heizstrahlern zusammenarbeiten.[^s1] Die grundsätzliche Reihenfolge:

1. Kompatible Affinity-Steuergeräte installieren. Richten Sie sie in der App per Bluetooth ein, im Umkreis von etwa 9 m um das Steuergerät (die Seriennummer steht auf dem Steuerkasten), und verbinden Sie sie dann mit 2,4-GHz-WLAN oder Ethernet für die Fernsteuerung und eine stabilere Verbindung.[^s3][^s4]
2. Heizstrahler und Zonen in der Bromic Smart-Heat App einrichten.
3. Die App in der App des Sprachassistenten mit Alexa oder Google Assistant verknüpfen. [[VERIFY: Name des Skills bzw. der Action und Schritte zur Verknüpfung — Produktteam]]
4. Den Zonen klare Namen geben, etwa „Heizstrahler Essbereich“ oder „Heizstrahler Lounge“, damit Sprachbefehle ganz natürlich gelingen.

[[VERIFY: unterstützte Sprachbefehle (Ein/Aus, Stufen, Zonen) — Produktteam]]

## Wärme in Control4, Crestron oder Lutron einbinden

Affinity-Steuergeräte sind als kompatibel mit Control4, Crestron und Lutron gelistet. Die Kompatibilität hängt vom jeweiligen System ab und kann zusätzliche Integrationshardware oder Konfiguration erfordern; binden Sie Ihren Systemintegrator deshalb früh ein.[^s1]

![Eine überdachte Terrasse an der Küste im goldenen Abendlicht, die Heizstrahler darüber montiert](img:l-021-180)

## Ihre erste Woche mit Smart-Heat

In der ersten Woche wird Ihre Steuerung Teil des Alltags. Gehen Sie diese Liste einmal durch, solange Ihr Installateur noch erreichbar ist.

- **Am ersten Tag** jeden Heizstrahler über sein Steuergerät oder seinen Wandschalter testen und notieren, welcher Schalter welchen Heizstrahler bedient.
- **Die Zonen in der App** nach den Orten benennen, an denen Sie zusammenkommen – Tisch, Lounge, Küche –, statt nach den Stromkreisnummern.
- **Einen Zeitplan für Werktage und einen fürs Wochenende festlegen** und beide nach einigen Abenden draußen verfeinern.
- **Einen Timer ergänzen** für lange Abende, damit die Wärme endet, wenn Sie hineingehen.
- **Ihren Sprachassistenten verknüpfen** und ein paar Befehle direkt auf der Terrasse ausprobieren, wo Sie sie am meisten nutzen werden.
- **Allen im Haushalt zeigen,** wie man die Wärme ohne App von Hand ein- und ausschaltet.
- **Die Installationsanleitung** und die Modellnummern der Steuergeräte bei Ihren Hausunterlagen aufbewahren.

## Was Sie mitnehmen sollten

- Jeder Heizstrahler gehört zu einer Steuerung: einem Affinity On/Off-, Dimmer- oder Eclipse-Steuergerät oder einem manuellen Wandschalter.
- App, Zeitpläne, Zonen und Sprache setzen kompatible Affinity Smart-Heat Controls voraus, die separat erhältlich sind.[^s1]
- Planen Sie Zonen danach, wie Sie den Bereich nutzen, bevor die Leitungen verlegt werden.
- Zeitpläne und Timer sparen unnötige Stunden, und das Dimmen passt die Wärme an den Abend an.
- Alexa und Google Assistant arbeiten über die App, während Control4, Crestron und Lutron zusätzliche Hardware erfordern können.[^s1]

## FAQ

### Kann ich meinen Terrassenheizstrahler mit Alexa steuern?
Ja, mit kompatiblen Affinity Smart-Heat Controls, die mit der Bromic Smart-Heat App verbunden sind.[^s1]

### Funktioniert das mit Google Home?
Das Lookbook nennt Google Assistant als kompatibel, über dieselben Affinity-Steuergeräte.[^s1]

### Kann ich meinen Terrassenheizstrahler mit einem Timer betreiben?
Ja. Die Bromic Smart-Heat App setzt Timer und Zeitpläne, mit kompatiblen Affinity-Steuergeräten.[^s1]

### Kann ich die Heizstrahler steuern, wenn ich nicht zu Hause bin?
Ja. Sobald das Steuergerät per WLAN oder Ethernet verbunden ist, regelt die App die Wärme, verwaltet Zonen und schaltet Heizstrahler von überall aus.[^s1][^s3]

### Funktioniert der Wandschalter noch, wenn das WLAN ausfällt?
[[VERIFY: Verhalten der manuellen Übersteuerung bei Affinity-Steuergeräten ohne Netzwerk — Produktteam]]

### Kann ich vorhandene Heizstrahler um eine App-Steuerung ergänzen?
Die App arbeitet nur mit Affinity-Steuergeräten, nicht mit den älteren Fernbedienungen von Bromic; die App-Steuerung kommt also mit einem kompatiblen Affinity-Steuergerät.[^s3] [[VERIFY: Nachrüstmöglichkeit für vorhandene Bromic Heizstrahler — Produktteam]]

Kopplung, Zonen und Spracheinrichtung Schritt für Schritt finden Sie im Einrichtungsleitfaden für die Smart-Heat-Steuerung.
