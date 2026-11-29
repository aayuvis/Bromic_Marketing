---
id: A21
type: tool
title: "Patio Heater ROI: Discover What Your Heated Seats Are Worth"
slug: patio-heater-roi-calculator
audience: [COM]
stage: [AW, IN]
cell: COM-IN
asset: A21
summary: "Four numbers from your patio: seats, average spend, the extra nights heat adds and, if you have it, your project cost. See how many months your patio heaters take to pay back, with every assumption shown."
primary_keyword: patio heater roi
secondary_keywords: [restaurant patio heater payback, outdoor dining revenue calculator]
ai_prompt: "How long does it take a restaurant to pay back patio heaters?"
meta_description: "Patio heater ROI for your restaurant: estimate the revenue heated seats add, the margin they earn and how many months your patio heaters take to pay back."
cta: {label: "Book a design consult", asset: A07}
hero: p-003-006
owner_review: Hospitality sales + Digital marketing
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

## More Nights Of Full Tables

When the patio stays warm, the evenings you once lost to the cold become nights your guests can stay outside. This calculator gives
an operator one answer: how many months the heaters take to pay back.

## What You Tell Us

Four things: patio seats · average spend a guest · where the patio is (a country and a city, or type the extra nights a year with
heat) · project cost, optional. Leave the cost blank and we size the heaters from your seats (templates/calculation-model.md) at a
placeholder installed cost a heater, which is not a Bromic price.

Everything else is a stated default, listed on the page in one Assumptions line: 30% contribution margin, half the heated seats
filled, 1.5 turns a night, heaters sized from the seats, 5 heated hours a night and the US commercial electricity price (EIA), the
worked example's inputs[^s1].
"Adjust assumptions" opens them for anyone who wants to change them.

## Nights From Your Weather

Choose a city and we estimate the extra nights from its monthly climate normals[^s2]: the evening is taken as the low plus 0.35 of
the gap to the high, and each month is shaded on a twelve-month strip. The rule is the comfort zone with heaters. From 50 to 65°F heaters
make the evening comfortable, and every night counts; diners put the lowest temperature they will eat outside unheated at 60.5°F
on average[^s3]. From 65 to 75°F it is comfortable without heat, with cooler late hours: 30% of nights count. From 45 to 50°F it is
chilly and heaters help on the milder nights, half of them. Below 45°F it is too cold to sit outside, even with heaters, and from
75°F it is warm and needs no heat: neither counts. The sum is rounded to five: Chicago comes to about 115 evenings (May and October
in full, half of April, a share of June to September), San Diego about 260, Miami about 55. The thresholds and shares are our working assumptions, flagged
[[VERIFY: comfort thresholds — Product team / Hospitality sales]]. Not sure where? The page assumes 4 months, 120 nights, the worked example's figure,
and a number you type always wins.

Under the strip, the same city hour by hour: a heatmap of an average day in each month, 8 am to midnight. Each hour is estimated
from the month's low and high, lowest at 6 am and highest at 3 pm on a smooth curve, and shaded by the same thresholds. Hover or
tap a cell for its temperature. One line counts the evening hours, 5 to 11 pm, that heaters make comfortable: about 660 a year in
San Diego, mostly December to March. The hours explain the season; the payback still uses the nights.

## What You Discover

"Pays back in about 9.1 months" on the worked example, with one line under it: what a heated seat brings in over the season and
what you keep a year after food, drink, labour and electricity. Below it, payback when the patio is quiet, typical or busy (a
quarter, half or three quarters of the heated seats filled). When you share your details, the full report adds the working line by
line, the city's month-by-month table with the rule and its source, where each added dollar goes, cash over three years, the heaters and the controls the installed cost should cover (Affinity
Smart-Heat controller, wall switch, app) and every assumption with its source.

## The Thinking Behind The Numbers

Every default is an illustration rather than a benchmark, flagged [[VERIFY: benchmarks — Hospitality sales]] in the config. The
page opens on the worked example in COM-IN-01[^s1]. Every value, source and owner sits in `tools/A21-roi/README.md`.

## Where Your Enquiry Goes

Completed estimates arrive through the HubSpot form with `asset_id=A21`, `matrix_cell=COM-IN` and the inputs as `tool_inputs`. A21
marks strong intent (+30), and the next step we offer is a design consult (A07).
