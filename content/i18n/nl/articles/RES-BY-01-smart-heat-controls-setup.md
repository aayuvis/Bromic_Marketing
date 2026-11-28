---
id: RES-BY-01
lang: nl
translation_of: RES-BY-01
translation_status: machine-draft
native_reviewer: "[[VERIFY: native reviewer — Bromic Benelux distributor]]"
type: article
title: "Warmte op jouw woord: de Smart-Heat app, zones, schema's en spraak instellen"
audience: [RES]
stage: [BY]
cell: RES-BY
asset: A24
summary: "Hoe Affinity Smart-Heat Controls en de Bromic Smart-Heat app je geïnstalleerde verwarmers veranderen in zones die je kunt inplannen, dimmen en met je stem bedienen via Alexa of Google Assistant, en wat elke functie nodig heeft."
primary_keyword: "[[VERIFY: local keyword research — 454 Creative]]"
secondary_keywords: []
ai_prompt: "Kan ik mijn terrasverwarmer bedienen met Alexa?"
meta_description: "Koppel de Smart-Heat app aan Alexa of Google Assistant via compatibele Affinity Smart-Heat Controls en stel daarna zones, schema's en spraakbediening in."
cta: {label: "Open de installatiegids voor de Smart-Heat-bediening", asset: A09}
hero: t-009-025
images: [l-013-106, l-021-180]
owner_review: marketing
status: draft
gated: false
related: [RES-PP-01, RES-IN-01, COM-BY-01]
updated: 2026-11-28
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

Ja. Bromic-verwarmers werken met Amazon Alexa en Google Assistant via compatibele Affinity Smart-Heat® Controls, die ze verbinden met de Bromic Smart-Heat app.[^s1] Is alles ingesteld, dan zet je de warmte aan met één woord, groepeer je verwarmers in zones en plan je ze rond je avonden. Wifi-, app- en spraakfuncties vragen om compatibele Affinity-regelaars, die apart worden verkocht; zonder die regelaars werken je verwarmers met een handmatige wandschakelaar.[^s1]

## Alles wat je nodig hebt voor app- en spraakbediening

Je systeem bouwt zich op in lagen, vanaf de wand.

| Laag | Wat het is | Wat het je geeft |
|---|---|---|
| Verwarmer | Platinum, Tungsten Electric (Coastal en Select) of Eclipse | De warmte |
| Regelaar | Affinity Smart-Heat On/Off-, Dimmer- of Eclipse-regelaar (On/Off en Dimmer met 1, 2 of 5 kanalen, elk tot 6 kW[^s4]); of een handmatige wandschakelaar[^s1] | Aan/uit; de Dimmer voegt vermogensstanden toe; de Eclipse-regelaar bedient warmte en licht van de Eclipse |
| Bromic Smart-Heat app | Telefoonapp, met compatibele Affinity-regelaars[^s1] | Warmte bijstellen, een timer per verwarmer instellen, scènes op een weekschema laten lopen, zones beheren, overal vandaan uitschakelen; rollen Admin en User voor het huishouden[^s1][^s3] |
| Spraak en smart home | Amazon Alexa, Google Assistant, Control4, Crestron, Lutron[^s1] | Handsfree bediening en bediening voor het hele huis; de compatibiliteit verschilt en kan extra integratiehardware of configuratie vragen[^s1] |

Een handmatige wandschakelaar is op zichzelf een complete, werkende bediening, al maakt hij geen verbinding met de app of met spraakassistenten. [[VERIFY: welke Affinity-regelaars wifi hebben, en welke verwarmers elke regelaar ondersteunt — productteam]]

## Zones die passen bij hoe je buiten leeft

Een zone is een groep verwarmers die je samen bedient, zoals de eettafel, de lounge of de buitenkeuken. Met de app bedien je meerdere plekken los van elkaar.[^s1]

Vorm je zones naar hoe je de ruimte gebruikt, en laat de bekabeling volgen:

- **Een zone voor elk deel van de avond.** Eerst het diner aan tafel, later een drankje bij het vuur, en de warmte gaat met je mee van de ene plek naar de andere.
- **Verdeel lange ruimtes.** Een lang terras met verwarmers aan één kant kan twee zones worden, zodat de rest uit blijft terwijl een stel aan het ene eind zit te genieten.
- **Geef randen in de wind een eigen zone.** Die wil je misschien hoger zetten als de wind aantrekt.

Zones hangen af van de bekabeling en de regelaars die worden geïnstalleerd, dus bepaal ze voordat de installateur begint. [[VERIFY: aantal verwarmers per regelaar en zones per app-account — productteam]] Zie [waar je terrasverwarmers plaatst](item:RES-PP-01).

![Een zacht gloeiende Eclipse-verwarmer, met de dimbare randverlichting aan in de schemering](img:l-013-106)

## Schema's en timers die je avonden volgen

Schema's zetten verwarmers op vaste tijden aan en uit, en timers zetten ze uit na een ingestelde tijd.[^s1] Samen houden ze de warmte in de pas met je dagelijkse ritme:

- **Gebruik scènes voor de week.** Een scène zet aan- en uittijden op een weekschema – het terras opwarmen voor de zondagsbrunch, uit als de avond eindigt.[^s3]
- **Schakel overal vandaan uit.** Staat de warmte nog aan, zet hem dan uit met je telefoon.[^s4]
- **Plan je vaste avonden in.** Verwarm de eetzone op doordeweekse avonden van 18.30 tot 21.30 uur, en in het weekend al vanaf het eind van de middag.
- **Voeg een timer toe voor de extra's.** Een timer van 60 minuten voor een laatste drankje zet de warmte uit zodra iedereen naar binnen is.
- **Beweeg mee met de seizoenen.** Verschuif je schema's als de zonsondergang in de loop van het jaar verschuift.

Bromic ontwerpt schema's als een manier om de warmte af te stemmen op je ritme en energie te besparen.[^s1] Minder verwarmde uren is de grootste hefboom voor de [gebruikskosten](item:RES-IN-01).

## De warmte dimmen naar de avond

Verwarmers die via een Dimmer- of Eclipse-regelaar werken, kun je dimmen. Eclipse-verwarmers schakelen tussen 33%, 66% en 100% vermogen, en ook hun randverlichting is dimbaar.[^s1] Met een Dimmer dim je Platinum en Tungsten Electric met de schuifregelaar in de app van 0 tot 100%, in stappen van 1%, en bij Eclipse stel je warmte en licht apart in.[^s3][^s4] Een On/Off-regelaar of wandschakelaar geeft volle warmte of geen.

Buiten telt dimmen, omdat er geen kamertemperatuur is die een thermostaat kan vasthouden.[^s2] Je stemt de stand af op de avond zelf: zacht op een milde avond en vol als de wind aantrekt.

## Alexa of Google Assistant koppelen

Het Lookbook bevestigt dat Alexa en Google Assistant met Bromic-verwarmers werken via compatibele Affinity Smart-Heat Controls.[^s1] De volgorde in grote lijnen:

1. Installeer compatibele Affinity-regelaars. Stel ze in de app in via Bluetooth, binnen ongeveer 9 m van de regelaar (het serienummer staat op de regelkast), en verbind ze daarna met 2,4 GHz-wifi of Ethernet voor bediening op afstand en een stabielere verbinding.[^s3][^s4]
2. Stel verwarmers en zones in in de Bromic Smart-Heat app.
3. Koppel de app aan Alexa of Google Assistant vanuit de app van de assistent. [[VERIFY: naam van de skill/action en stappen voor het koppelen — productteam]]
4. Geef zones duidelijke namen, zoals "verwarmers eettafel" of "verwarmers lounge", zodat spraakopdrachten vanzelf gaan.

[[VERIFY: ondersteunde spraakopdrachten (aan/uit, standen, zones) — productteam]]

## Warmte in Control4, Crestron of Lutron

Affinity-regelaars staan vermeld als compatibel met Control4, Crestron en Lutron. De compatibiliteit verschilt per systeem en kan extra integratiehardware of configuratie vragen, dus betrek je systeemintegrator er vroeg bij.[^s1]

![Een overdekt terras aan de kust in het gouden avondlicht, met verwarmers erboven](img:l-021-180)

## Je eerste week met Smart-Heat

In de eerste week wordt je bediening een vanzelfsprekend deel van je dag. Loop deze lijst één keer door, terwijl je installateur nog bereikbaar is.

- **Test op de eerste dag** elke verwarmer via zijn regelaar of wandschakelaar, en noteer welke schakelaar welke verwarmer bedient.
- **Geef de zones in de app** de namen van de plekken waar je samenkomt – tafel, lounge, keuken – in plaats van groepsnummers.
- **Stel één schema voor doordeweeks en één voor het weekend in,** en verfijn ze na een paar avonden buiten.
- **Voeg een timer toe** voor late avonden, zodat de warmte stopt als je naar binnen gaat.
- **Koppel je spraakassistent** en probeer een paar opdrachten op het terras zelf, waar je ze het meest zult gebruiken.
- **Laat iedereen in huis zien** hoe je de warmte met de hand aan- en uitzet, zonder app.
- **Bewaar de installatiehandleiding** en de modelnummers van de regelaars bij je huisdocumenten.

## Wat je meeneemt

- Elke verwarmer hoort bij een bediening: een Affinity On/Off-, Dimmer- of Eclipse-regelaar, of een handmatige wandschakelaar.
- App, schema's, zones en spraak vragen om compatibele Affinity Smart-Heat Controls, die apart worden verkocht.[^s1]
- Plan zones naar hoe je de ruimte gebruikt, voordat de bekabeling erin gaat.
- Schema's en timers schrappen verspilde uren, en dimmen stemt de warmte af op de avond.
- Alexa en Google Assistant werken via de app, terwijl Control4, Crestron en Lutron extra hardware kunnen vragen.[^s1]

## Veelgestelde vragen

### Kan ik mijn terrasverwarmer bedienen met Alexa?
Ja, met compatibele Affinity Smart-Heat Controls die zijn verbonden met de Bromic Smart-Heat app.[^s1]

### Werkt het met Google Home?
Het Lookbook noemt Google Assistant als compatibel, via dezelfde Affinity-regelaars.[^s1]

### Kan ik mijn terrasverwarmer op een timer zetten?
Ja. De Bromic Smart-Heat app stelt timers en schema's in, met compatibele Affinity-regelaars.[^s1]

### Kan ik de verwarmers bedienen als ik niet thuis ben?
Ja. Zodra de regelaar via wifi of Ethernet verbonden is, stelt de app de warmte bij, beheert hij zones en schakelt hij verwarmers overal vandaan uit.[^s1][^s3]

### Werkt een wandschakelaar nog als de wifi uitvalt?
[[VERIFY: gedrag van de handmatige bediening van Affinity-regelaars zonder netwerk — productteam]]

### Kan ik app-bediening toevoegen aan verwarmers die ik al heb?
De app werkt alleen met Affinity-regelaars, niet met de oudere afstandsbedieningen van Bromic; app-bediening komt dus met een compatibele Affinity-regelaar.[^s3] [[VERIFY: mogelijkheid om bestaande Bromic-verwarmers uit te breiden — productteam]]

Stap voor stap koppelen, zones instellen en spraak instellen: het staat allemaal in de installatiegids voor de Smart-Heat-bediening.
