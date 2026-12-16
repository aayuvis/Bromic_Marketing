# CLAUDE.md — Bromic Marketing (Content & MQL Asset Base)

Read this, then [HANDOVER.md](HANDOVER.md) (the brief, binding), then [templates/content-schema.md](templates/content-schema.md).

## What this is

The content and lead-capture asset base for **Bromic Heating** (US first; adaptable to CA, AU, UK, EU), plus
**Bromic Content Hub** (`app/`): a web app that holds every piece of content by **lifecycle stage** (AW · CO · IN · PP · BY),
**audience** (RES · ARC · BLD · COM) and **type** (article · knowledge base · gated guide · report · spec kit · tool ·
case study · sales kit · stats page), with its sources, images, reviewer and status.

Thesis: only 23% of homeowners prioritise outdoor heating at planning (Bromic Trends 2026, Atomik Research). Every asset
moves heating earlier — into the drawing, the pre-wire, the first budget.

## Hard rules (from HANDOVER §5–§7, non-negotiable)

1. **Never invent** a spec, price, statistic, customer, quote, code requirement or keyword volume. Unknown → `[[VERIFY: what — owner]]`,
   logged in `reviews/open-questions.md`.
2. **Every statistic carries a source** (publisher, study, year) in the item's `sources:` and a `[^sN]` marker where it is used.
   Unverifiable stats are cut, not softened.
3. **Product facts come only from `data/product-facts.json`.** Lookbook 2026 beats Planning Guide 2021 on conflicts. Never use
   legacy "500 series" naming. Tungsten gas BTU is unpublished until verified.
4. **Every heater recommendation includes its controls**: an Affinity Smart-Heat controller (On/Off or Dimmer for Tungsten and
   Platinum; the Affinity Eclipse controller or Eclipse Dimmer for Eclipse) and the Bromic Smart-Heat app. **Never recommend a manual
   or wall switch** (owner, 29 Nov 2026): not in a recommendation, package, quote line, checklist or controls kit. Where the electrical
   code asks for a local disconnect, say "the local disconnecting means your electrician provides where the electrical code requires it".
   Wi-Fi/app features need compatible Affinity controls, sold separately — say so. Controls are never "optional".
5. **One CTA per asset**, mapped to the next-stage asset.
6. **Competitors** (Infratech, Heatscope, Heatstrip): factual, sourced, `needs_approval: Specification and compliance`. No disparagement.
7. **Tungsten Smart-Heat Electric Series II has launched** (owner, 22 Nov 2026): Select and Coastal are available (launched October 2026) and are never called "coming soon"; Classic follows in January 2027.
8. **Code/permit content** carries the local-authority + licensed electrician/gas fitter disclaimer and links a primary source.
9. Keyword volume tiers are directional, never in copy. Do not reproduce third-party text — paraphrase and cite.
10. Nothing is published from here. Output is review-ready drafts; publishing (WordPress, 454 Creative) follows owner sign-off.

## Electrical contractor guide (A25, 12 Nov 2026)

`content/sales/A25-electrical-contractor-guide.md`: a Bromic version of a dealer's contractor brochure (Patio Heat and Shade,
supplied by the owner). Structure followed, every line rewritten; facts only from product data and sourced pages. Ends with the
Bromic Partner Program's six benefits (from bromic.com/lp-builders and the owner's screenshot) and the footnote "A reseller
certificate is required to join the Bromic installer program" (owner). The brochure's Bromic photos are in the library as `d-` ids
(11; Infratech, awning, umbrella and thermostat images were left out). US only (NEC): no nl/de translation until a regional version
is asked for.

## Product marketing (owner, 18 Nov 2026)

The Hub's **Product marketing** tab (`#/pm`, `pmPage()` in app.js) holds one framework per launch in `data/product-marketing/<id>.json`,
first **Tungsten Smart-Heat® Electric Series II** (launch deck, July 2026: Select and Coastal launched Oct 2026, Classic Jan 2027;
Series I sells through; Cobalt discontinued). The owner's ten benefit fields are the core (heat performance, installation
flexibility, ease of installation, recess ability, safety and peace of mind, design aesthetics, design flexibility, ease of
controls, warranty, heating multiple outdoor areas); two more, coastal durability and specification and support, are core too (owner, 18 Nov 2026: not proposed; electrical flexibility and
choice and value removed by the owner, 18 Nov 2026: voltage is parity and price is not a benefit field; tier prices stay in the tier cards). Six buyers: homeowners, builders, installers, commercial and corporate users,
architects, designers. **Matrix 1** weights each benefit per buyer (3/2/1) with the claim that resonates; **matrix 2** compares
Series II with Series I (bromic.com, cut sheet, manual, warranty); **matrix 3** compares with Infratech (factual, sourced, each row an
edge: bromic · parity · infratech · unknown; `needs_approval: Specification and compliance`). Claims add no facts; open facts are
`[[VERIFY]]`. Above the matrices: eight **lead messages** (`pillars`, from the owner's core topics: up to 6 kW dual element with
dimming; mounts anywhere incl. pitched ceilings, extended wall, angles to 45°; safe vented low-clearance recess, two fans, 7.5 in
clearance, no box to build; single post; no visible junction box; 3 colours and 3 fascias; Coastal dual corrosion protection;
one family for every outdoor room) and the **portfolio by space**. Infratech's flush frame is quoted exactly: "After 4 hours of
continuous use, a 15 minute cool down period is recommended". Recess wording is **"dual fan-ventilated"**; the plain "only 6 kW low-clearance recess" claim tested false (Infratech, Lynx, Eurofase
recess 6 kW in 2×8 framing), so the page uses the qualified line and shows the **claim check**. Installer, builder and architect claims
quote numbers (7.5 in cavity, 3/12–12/12, 15°/30°/45°, 208/240/277 V, 6 kW a channel); slimness is 14% narrower, 10% shallower, 23%
smaller section (launch deck). Tab **4 · Assets to create**: the launch kit (asset, channel, claims, brief, owner) and Instagram ad
briefs for homeowners and for builders and installers (`ad_briefs`: format, hook, headline, primary text, CTA, visual, claims, must-carry
lines, KPI). `app/test/pm.mjs` holds every buyer × benefit filled. Series II renders are `t2-` images.
**Launch playbook deck** (owner, 18 Nov 2026): `decks/Tungsten-Series-II-Launch-Playbook.pptx`, 40 slides in the Hub's Bromic look
(Bodoni MT headlines as the Office-safe Didot, Arial body, white, ink, flame accent), built by `decks/build-tungsten-series-ii.js`
(pptxgenjs) from the framework JSON: benefit fields and claims (audience page, 12 fields, one page per field with weights, Series I and
Infratech), marketing (messages, portfolio, assets, Instagram ads), product training (six modules and a knowledge check) and launch emails
(architects, builders and installers, dealers, designers). Rebuild it whenever the framework changes; the Hub links it from Product marketing. v2 (owner, 18 Nov 2026): benefit fields in
priority order (recess, heat, aesthetics, controls, install flexibility, safety, design flexibility, multiple areas, warranty, ease of
install, specification and support, durability by the coast); a Lucide icon per field and audience; images cropped to their frames with sharp, never stretched;
Tungsten images on the cover, contents and dividers; every model including 6 kW tilts to 45° (the manual says 30° for 4–6 kW:
`tilt_verify`); **3-year warranty** on Series II (`warranty_note`); a CAD-style recess airflow animation in the assets; crisp emails
with bold leads; the last slide sets clear asks for Mike Clifford (product and channel management) and Megan Spies (brand marketing): the
one place names appear, at the owner's explicit request (18 Nov 2026). v3: two four-frame Instagram storyboards (homeowners, specifiers; frames made with
an image model from Series II references, labelled not for publication; `decks/img/sb-*.jpg`, boards in `decks/storyboard-*.jpg`);
message 03 reads "Worry-Free, Dual Fan-Ventilated 6 kW Recessing" (owner: "worry-free" for customer-facing "safe"). v4: chapter 5, one-pagers (against
Infratech, builders and installers, architects and specifiers, homeowners, dealers, designers, commercial); two four-benefit Instagram
carousels (`carousels` in the framework: power, recess, design, controls; cards rendered on Bromic photography by
`python3 decks/build-carousels.py` → `decks/carousels/`); the last slide is high-level and says the playbook is a suggestion. The Hub's
Product marketing tab 4 shows the carousels and storyboards (`storyboards`).

**Range frameworks (owner, 19 Nov 2026):** `platinum-electric.json`, `platinum-gas.json`, `tungsten-gas.json` (mounted, Freestanding/Portable) and
`eclipse.json` use schema v2: `m3.competitors` (2–4 closest, researched, each with `why_closest`) and rows with `vs.<competitorId>`;
optional `m2` against our own range (`m2_label`); `competitive_summary` (wins, parity, watch, battlecard). Tungsten Series II adds
`training`, `one_pagers`, `emails`, `next_steps`, `dimensions`, `accessories` (tab 5). Brief: test every "only" in `claim_checks`.

## Retail Hub (owner, 20 Nov 2026)

`#/retail` (tab "Sales & Retail"): 12 one-pagers a retailer needs, in `data/retail/retail.json` (`retailPage()` in app.js):
why stock Bromic, range selector, Tungsten Series II, Platinum Electric, Eclipse, gas, controls, sizing, selling on the floor,
install and warranty, merchandising, ordering. Facts only from product data; unknowns are `[[VERIFY]]`, shown on the page as
"To confirm". No prices (owner's dealer guidance). Each prints to one Letter page ("Print or save as PDF"); sources show on
screen, not in print. Competitor lines live only on the selling page (`needs_approval: Specification and compliance`).

## Trends 2027 (owner, 21 Nov 2026)

Four visual trend reports replace the 2026 reports (`A01-v2`, `A01c` and their translations were deleted on 10 Dec 2026; their ids, kept in `supersedes`, redirect to `#/trends`): North America,
Australia, United Kingdom and global hospitality, each in landscape and US Letter portrait. Storylines in
`reports/trends-2027/*-storyline.md`; each report's words and images in `reports/trends-2027/<id>/content.py`, its hand-drawn
charts (rough.js) in `<id>/charts.js`; the shared engine in `reports/trends-2027/engine/` (sketch renderings, layout, print QA).
`python3 reports/trends-2027/engine/publish.py <id> --shots DIR` builds both formats, runs the print check (`engine/qa.js`: no text
off a page, no overlapping chart labels or blocks, no missing image) and prints both PDFs. Charts show the year on every
before/after point and never repeat the source printed under the headline number. The Hub lists them on `#/trends`
(`data/trends-2027.json`) and on Downloads. The eight PDFs are committed: after changing a report, run `publish.py` and commit its PDFs (the CI browser renders them 5× larger).

## Image Approvals (owner, 20 Nov 2026)

`#/approvals` (tab "Image Approvals", count of waiting images): every generated image for owner sign-off, from
`data/image-review.json` (`approvalsPage()` in app.js); files in `images/review/full/` (JPEG, full size) and `thumb/` (webp).
Approve or reject per image, then **Save**: with the editor's GitHub token it commits the statuses to `data/image-review.json`
(the publish workflow rebuilds the Hub); without one it opens an `[Image approval]` issue to apply. Each build zips the approved
files that are also ticked **Mark for download** (owner, 25 Nov 2026: "not all approved images must go in the download folder"; `download: true`, own tab) to `review/approved-N.zip`, parts of at most 80 MB ("Download marked", one button per part; GitHub Pages refuses files over 95 MB). New generated images go here first, `status: pending`, with what
the background is (real photo or generated) and the finish. Approved images still enter `images/library` as `generated` before use.
Rules for making them: [cad/CAD-TO-REAL-REQUIREMENTS.md](cad/CAD-TO-REAL-REQUIREMENTS.md); QC agent `.claude/agents/tungsten-render-qc.md`.
Each card has a comment box; a rejection needs a reason (saved as `note`, with `decided` date).
**Decisions lock (owner, 21 Nov 2026: "it should lock in where it is unless moved"):** every approve, reject or move-back (items, case studies, images) is kept in the browser (`bromic-hub-decisions-v1`) the moment it is clicked and shown in every list until the published data carries it. Items have Approve, Reject and Move back to review; `[Reject]` and `[Status]` issues are applied like `[Approve]`.
**Learning loop (start every session here, with the feedback issues):** read `data/image-review.json` (and any `[Image approval]`
issues). For every rejection or comment not yet learned, add one concrete, testable rule to §12 "Owner decisions" of the
requirements doc and the matching check to the QC agent, then set `learned: true` on that item and commit. Approved images
show what good looks like: note the pattern. Never regenerate a rejected scene the same way.
**Rejected files are archived** (owner, 22 Nov and 10 Dec 2026): a rejected image's record (note, decided date, `learned: true`,
`file_deleted: true`) moves from `data/image-review.json` to `data/image-review-archive.json` and its `full/` and `thumb/` files are
deleted, so nothing rejected is published. The archive is the learning record; never drop a record from it.

## Reviewed vs not reviewed (owner, 29 Nov 2026)

"Any existing piece of content must be marked reviewed, whereas any new AI-generated content must be marked as not reviewed."
`app/scripts/build.mjs` (one block, `flag()`) gives every record the Hub renders `reviewed` (true/false) and `review_basis`.
**Reviewed:** Bromic's own published material only: bromic.com pages and blog posts (`site`), Bromic case-study pages and gallery
projects (`data/case-studies.json` kinds `case-study`, `project`), and library images whose source is Bromic (bromic.com, the Lookbook,
Trends 2026, the Planning Guide, the marine presentation, the Series II launch deck, owner-supplied Bromic photography).
**Not reviewed:** everything made here with AI: every `content/**` item and translation, white papers, trend reports, planning guides,
designed editions, the retail one-pagers and kit, training decks, product marketing frameworks and playbooks, campaigns, tools, the
recess-kit films and Reels, the icon set, generated (`g-`) and third-party web-find (`v-`) images, every Image Approvals image (owner
approval of an image is separate and still shown) and web-find case studies. Unclear defaults to not reviewed. The Hub shows one badge
(`rvBadge()`, `.rvb`: "Not Reviewed" in flame outline, "Reviewed" in steel with a check line) on every card and detail page, a
"Review" filter where a page has filters, and "N pieces not yet reviewed" on Home. It sits beside the workflow statuses (draft,
approved, 454 Creative, live), never instead of them. **Override:** `reviewed: true` (and optional `review_basis`) in an item's front
matter or on a data record, or a key in `data/review-overrides.json` (`item:<id>`, `image:<id>`, `case:<id>`, `tool:<dir>`, …).
Flip only what has passed the owner's review process (to be defined).

## Calculations: one simple model

Every tool and every article that does arithmetic follows [templates/calculation-model.md](templates/calculation-model.md) (owner,
30 Oct 2026: people doing these sums think simply; few variables, accurate basics). 20 ft² a seat; overhead heaters = area ÷
(coverage × cover factor × climate factor); freestanding heaters never more than 4 seats each; running cost from kW or BTU and the
price. A worked example in an article must match what the tool shows for the same inputs (the tools' tests check the articles'
numbers). Tools ask only what moves the answer; everything else is a stated default in the full report.

## Voice and look (owner, 15 Nov 2026: "learn from Bromic's way of writing"; nothing in the Hub may read or look like Claude)

[templates/bromic-voice.md](templates/bromic-voice.md) is binding. Bromic's own lines set the tone ("Extend The Moment", "Durability
meets power.", "You create beautiful spaces. We know how to heat them."): short display lines with every word capitalised, "you" and
"we" in the body, en dashes not long dashes, no exclamation marks, no "not X, but Y" flourishes, no explaining what a page will do.
Type is the Lookbook 2026's: **Didot** headlines (GFS Didot bundled in `app/src/fonts/`), **Helvetica Neue Light** body, white
pages, ink and steel, flame `#EF4123` on small labels and rules only. Never Georgia, never an ivory page. The Hub, the tools and the PDFs
share this system (`app/src/styles.css`, `tools/_shared/brand.css`, `app/scripts/pdf.mjs`). No screen, PDF, button or code comment
shown to a user says "Claude": feedback and edits go "to the content team".
**No people's names in the Hub or what it generates** (owner, 15 Nov 2026; the Sales Hub is the exception, see below): owners, reviewers and `[[VERIFY: … — team]]` notes
name a team from `data/team-roles.json` (`python3 scripts/roles.py` replaces names). Public spokespeople quoted in Bromic's own
published posts keep their attribution; homeowners are never named.

## Images

`images/library/` holds processed webp + `manifest.json` (source, page, product, setting, rights). Preference order: Bromic website →
Bromic asset library → Bromic publications (seeded from the three PDFs) → generated (Gemini) only when nothing fits.
**Owner rule (29 Oct 2026): no image generation until bromic.com imagery and the existing library have been studied.** A first
run drew heaters installed wrongly (box heaters angled off a wall). Generated images must show Bromic products only as they
really are and as they are really installed, or show no heater at all; every one is looked at and owner-approved before it
enters the library, labelled `generated`. Of the six first-run images, five were owner-approved and added (`g-` ids); the restaurant scene was rejected. **Drop raw Bromic images into `images/inbox/`** and run
`python3 scripts/ingest_images.py` to add them to the library.

## bromic.com (read 29 Oct 2026)

`www.bromic.com` pages sit behind a Cloudflare challenge: plain HTTP gets 403. They were read with a fetch tool, summarised in our
words, into `data/site-inventory.json` (`python3 scripts/merge_site_inventory.py <dir>`): 73 blog posts, 32 product pages, 38 case
studies (US + AU), 48 pages and landing pages, 205 gallery photos. **Never try to get around the challenge** (no spoofed user
agents, headless browsers or caches). Image files under `wp-content/uploads` download directly. **www.bromic.com.au blocks even
the fetch tool**: Australian items are read through their US copies where they exist, otherwise marked "search listing only". bromic.ca,
bromic.co.uk, bromic.nl, bromic.be and bromic.de load, but carry translated copies of the US/AU case studies; the only local one is
Neumanns Restaurant, Hamburg (bromic.de). bromic.at, bromic.ch and bromicheating.co.uk redirect to bromic.com. Case studies:
`python3 scripts/build_case_studies.py` → `data/case-studies.json` (tags in `case-study-taxonomy.json`, deck collections, whitespace targets).
Figures in the inventory are leads to check on the live page, never sources. Product-page specs and list prices live in
`data/product-facts.json` under `site` per product, `verified: false` until the Product team signs off.

Images: `python3 scripts/bromic_site_images.py fetch | sheets | ingest` → `images/_raw/bromic-com/` (gitignored) → contact sheets
→ the library as `w-` ids with `source_url` and `page_url`. Every image is looked at before ingest; rights stay `[[VERIFY]]`.

## Blog (content/blog/)

Every live bromic.com/blog post has a call in `content/reports/blog-audit.md` (keep and fix, rewrite, merge, replace with a Hub
article, retire). A post that survives is rewritten as `type: blog` in `content/blog/`, **on its existing URL** (`live_url`; the SEO
strategy recovers existing pages instead of adding new ones), absorbing the posts that merge into it (`merges:` → 301s). Each
follows `templates/blog-brief.md`: a 40–80 word answer first, H2s, a table where it fits, controls with every heater, sources,
one CTA, `technical_reviewer` and `last_reviewed`. The Hub's Blog tab shows all 73 live posts and what replaces each.

## Installations found on the web (two passes, 12 Nov 2026)

`data/web-installs.json`: 55 named Bromic installations found on the open web (venues, installers, reps, architects, pergola
dealers, listings, trade press), each with its sources, a confidence and an evidence level; Bromic's own case-study pages are
excluded. Every find becomes a case study:
- **Full drafts** `content/case-studies/web/CSW-*.md` (23): a high-confidence find with a named product and a page actually read.
- **Partial case studies** `CSP-*.md` (21): what the sources support, plus a "What is missing" list for the call that completes it.
Both carry `source_kind: web-find`, `origin: web-search`, `evidence` (page-read · snippet-only · bromic-listing · bromic-publication)
and `completeness` (full-draft · partial), `status: draft`: sourced facts only, controls `[[VERIFY]]` where not stated, no invented
numbers or quotes, a "To publish" list ending in the template's consent checklist. The Cases tab filters every record by **Origin**,
**Evidence** and **Completeness** (taxonomy groups in `case-study-taxonomy.json`; Bromic's own pages are `published`, gallery
projects `photos-only`); each card shows its provenance chips. **Privacy:** a private home is named by town and source type only,
never a house number, street or homeowner's name. Legacy "500 Series" naming in a source is dropped (hard rule 3).
**Images (owner, 19 Nov 2026, changes the earlier rule):** a web case study shows a photo of the project itself. Bromic-published photos first; otherwise the project's own photo from the venue, installer or press page, ingested as a `v-` image (`status: third-party`, `owner`, `source_url`, `page_url`) and captioned "Photo: <owner>, via <site>. Permission to publish to be confirmed." Private homes: outdoor area only, never a face, house number or street. Where none exists the comparable Bromic image stays, captioned honestly. A draft uses a
Bromic-published photo of that project where one exists (21 `m-` images from Bromic's 2022 marine presentation; the Juneau
showhome from bromic.com), otherwise a comparable Bromic image with `hero_caption` saying so. `scripts/build_case_studies.py`
adds the finds to the Cases tab as `kind: web-find` (filter "Found on the web"; counted in the whitespace grid).

## Navigation (owner, 10 Dec 2026 clean-up: "look at the structure of info and improve it")

Eight tabs (`app/src/index.html`): **Home · Knowledge · Downloads · Case Studies · Sales & Retail · Website · Brand ▾ · Review ▾ (count)**
(Website = `#/website`, the bromic.com task list, owner 10 Dec 2026: "a link up top"; also reachable from Team),
beside the Content Hub / BD Hub switch. Each piece of content lives in one section (`homeOf()` in app.js sets its breadcrumb and lit tab).
- **Home** (`home()`/`bento()`): hero; *Needs you* (the next action and the review pipeline ring); five section cards (Knowledge,
  Downloads, Case Studies, Sales & Retail, Review); Signature Pieces; the Outdoor Room. Nothing else.
- **Knowledge** (`#/knowledge`, `knowledgePage()`): Articles And Answers (six topic tiles `KH_TOPICS`, audience and review filters, a
  featured article, Articles and Quick Answers grids; a repeated hero gets the next unused Bromic photo) · **Blog** (`#/knowledge/blog`,
  the blog rewrites) · **Design Tools** (`#/knowledge/tools`; `#/tool/<id>` opens one). `#/tools` redirects here.
- **Downloads** (`#/whitepapers`, `whitepapersPage()`): every finished PDF: white papers 2027, Trends 2027 (`#/trends`), Planning
  guides 2027 (`#/guides`), guides, kits and statistics. `#/downloads`, `#/white-papers`, `#/papers`, `#/pdfs` redirect here.
- **Case Studies** (`#/cases`): library, whitespace, capture.
- **Sales & Retail** (`#/retail`, `retailPage()`): the print-ready retail kit, the trade kits (sales and spec kits: builder program,
  contractor guide, spec kit; `tradeKits()`), a link to Training in the BD Hub, then the twelve one-pagers.
- **Brand ▾** (`megaMenus()`): Product marketing (`#/pm/<id>`) · Campaigns · Image Library · Icon Library · the recess-kit films.
- **Review ▾**: Content To Review (`#/todo`: the two clusters, the flow, read and approve, send to 454 Creative, facts to answer by team,
  case studies to finish, feedback and open questions; `#/review` redirects here) · Image Approvals · **Team**.
- **Team** (`#/team`, `teamPage()`): internal working pages, never in the main tabs: Buyer journey map (`#/journey`), Asset backlog
  (`#/assets`), Sources (`#/sources`), bromic.com with three sub-tabs (Inventory `#/site`, Benchmark `#/website`, Blog plan `#/blog`),
  All content (`#/library`, the filtered list of everything; the old shelves landing page is retired) and the working documents
  (`INTERNAL` in app.js: R-BLOG-AUDIT, R-SEO-AEO, CS-TEMPLATE). Every team page carries the same sub-nav (`teamNav()`).
- **Website findings are assigned** (owner, 10 Dec 2026): every finding on `#/website` (fix, re-check, phase 2) has an *Assign to*
  select (454 Creative, Mike Clifford, Brian, Ignore: names at the owner's explicit request) and a notes box beneath; the bar filters by
  person and saves the changes to `data/website-assignments.json` (`assign`, `notes`) with the editor's GitHub token, or opens a
  `[Website assign]` issue. Exports carry the assignee and the note; ignored findings are dimmed and never exported. Every finding
  (Phase 1 errors and the re-check's new issues) carries a `topic` (p01–p10) in `data/website-benchmark.json` and is shown under that
  top-10 priority (owner, 10 Dec 2026: "group under top 10"); the severity and area filters sit above the ten topics. **Re-checks keep the issues** (owner, 10 Dec 2026): each re-check's new issues join `errors` with their ids (`first_seen`), so assignments and notes stay; the previous re-check moves to `recheck_history`; every status carries `prev`, shown beside it ("8 Dec: Still open"). New issues already covered by a tracked finding are not added again. **Not tracked** (owner, 16 Dec 2026: "forget about the manual wall switch topic… and also about where to buy"): those findings left the list for `dropped` in `data/website-benchmark.json` (id, finding, date, reason); p03 and p07 were reworded without them, and re-checks neither judge nor report either topic. **The task list is the top block** (owner, 10 Dec 2026): "What Is Wrong Or Contradicts Itself" (`#wb-tasks`) lists every detailed task (findings, re-check finds, the 151 staging-host pages, `more_tasks`: deep-dive fixes `d*` and enhancements `x*`) with a hand-set **priority** (High · Medium · Low · Ignore; starts at the audit severity), assignee and notes, **due date** (overdue in flame), status now and before, and topic; sorted by priority then due date, filtered by priority, topic, status (incl. overdue), type and area. Priority and due save with the assignments (`priority`, `due` in `data/website-assignments.json`) and go into the CSV and email exports; Ignore by priority is never exported. The ten topics link into the list instead of repeating it.
Every row and item page carries ONE next step in plain words (`nextStep()`). **Approve** on an item page (only when no facts are open)
writes `status: approved` through the editor (GitHub token) or opens an `[Approve]` issue. Internal research and logs that are not
Hub pages live outside `content/` (`docs/research/`, `docs/case-study-candidates.md`, `reviews/a01-trends-2026-corrections.md`).
Jargon stays out of the chrome (no MQL/SAL in labels). **PDFs** (`scripts/pdf.mjs`): 0.5 in margins, full-bleed photo cover with the
white logo, two-column body, dark table heads, CTA band with the site, sources in two small columns; nothing internal is printed.
English PDFs are not built for items whose download is a designed guide or designed edition (the Hub links that PDF); translations are.

## Feedback loop (start every session here)

The Hub has a Feedback button on every page, a comment button on every section heading, "Comment on this" for selected text, and
a feedback link on every case study and image. Each opens a GitHub issue in this repo titled `[Feedback] …` whose body starts with
a machine-readable block (`element`, `section`, `type`, `page`, `commit`, then the quoted text and the request).
**At the start of every session:** run `node scripts/feedback.mjs` (or list issues with the GitHub tools) and work through every
open feedback issue: make the change in the source file the element names (an item id → `content/**/<id>-*.md`; `tool:` →
`tools/<id>/`; `case:` → `scripts/build_case_studies.py` tags or `data/case-studies.json`; `image:` → `images/library/manifest.json`),
keeping every hard rule above. Run the tests, commit with `Fixes #N` in the message (one commit may fix several), push, deploy,
then comment on each issue with what changed and the commit, and close it. Feedback that conflicts with a hard rule or needs an
owner's decision is not implemented: comment why, label the question with its owner, and leave it open.

## Reviewer editor (live edits on the Hub)

Every item page has "Edit this page" (`app/src/editor.js`, loaded on demand). A reviewer rewrites any block (as Markdown), the
title or summary, or switches the main or an inline image for one from the library. The build renders each block separately and
records its offsets (`it.blocks`), so a save rewrites only what changed. Two ways to save:
- **Save to GitHub**: commits straight to the content file on `claude/dreamy-euler-xxi5g7` with the reviewer's own fine-grained
  token (Contents: read and write, this repo only; kept in their browser). `.github/workflows/publish-hub.yml` then runs the tests and
  republishes the Hub. A rule-breaking edit fails the tests and is not published: fix it in the next session.
- **Send to the content team**: opens an `[Edit] …` issue with a JSON patch (`file`, `edits[{block, old, new}]`, `hero`, `title`, `summary`).
  `node scripts/feedback.mjs` lists these with the feedback; apply each, run the tests, commit with `Fixes #N`, deploy, close.
Commits titled "Hub edit: …" come from reviewers: pull before working (`git pull origin claude/dreamy-euler-xxi5g7`).

## Regions and languages

The Hub is US English, imperial, everywhere (owner, 29 Nov 2026: no country tabs; "translation capability to select a piece of
content and translate into a language or into metric units"). Each item page carries its own control beside Edit: **Language**
(English and each translation it has) and, for English, **Units** (Imperial · Metric, converted on the page). The choice lives in
the item's URL only (`#/item/<id>?lang=de`, `#/item/<id>?units=metric`), so a version can be shared; nothing is remembered.
Dutch and German are full translations in `content/i18n/<lang>/<same path>`, regionalised (metric, local codes, no dollar→euro
conversion), `translation_status: machine-draft` until a native reviewer signs off (the page says so); beside a translation the
regional panel shows its codes, mains, installer and Bromic site (`data/regions.json`). `node app/test/i18n.mjs` holds each to its
master (citations, images, links, VERIFY notes, metric only). **When an English item changes, its translations are stale: update
them in the same commit.** The tools default to US (`tools/_shared/region.js`); `?units=metric` (the Hub's Units control on
`#/tool/<id>`) converts lengths, and `?region=`/`?lang=` still select A21's regional prices (`data/regional-prices.json`).

## Publish the Hub

`cd app && ./deploy.sh` builds, renders the PDFs, and force-replaces the `gh-pages` branch →
<https://aayuvis.github.io/Bromic_Marketing/#/home>. **The repo and the site are public** (the owner made the repo public, 29 Oct 2026);
the page carries `noindex`. Commit first: the deploy is stamped with the commit it was built from. Tools are inlined by
`node tools/build-config.mjs` (part of `npm run build` and `npm test`); a tool's README table comes from `node tools/readme-table.mjs <id>`.

**PDFs:** every gated document (report, gated guide, spec kit, sales kit) gets a branded PDF at deploy (`node scripts/pdf.mjs` →
`app/dist/pdf/<id>.pdf`; cover, body, CTA, sources, page numbers; drafts say so on every page). The Hub shows "Download PDF" on
those items. PDFs are built from git at each deploy, never committed. Any PDF over 8 MB is shrunk to screen quality with Ghostscript at deploy (the CI browser renders them 10–20× larger; GitHub Pages refuses a site over 1 GB).

A private Claude preview build also exists (`npm run artifact`, <https://claude.ai/artifact/DL4yWhz2KcMoxMHoLhLd8i>); it is not kept in
step since the site went public.

## Verify

```bash
cd app && npm install
npm test         # schema, sources, controls rule, CTA rule, image refs, calculators
npm run build    # app/dist — the Content Hub, self-contained
```

## Commit trailer

Never put a model identifier in commits or files.

## Spec Rep Desk (owner, 7 Dec 2026)

Lives inside the BD Hub, natively (owner, 14 Dec 2026: no iframe): `apps/sales-hub/desk.js` (`window.DESKV`) reads `apps/spec-desk/au-accounts.js` and renders `#/desk/acc-<id>` (one-pager: facts, why, three roles to call, sizing with a seats control, live pipeline, past projects, outreach plan, first email, sources) and `#/desk/deep-<id>` (deep dive: where to enter by stage, heater schedule, decision map, meeting prep, lunch & learn, past projects, sources), id = 1000 + the account's place in the file. Each links to its firm page (the pipeline's firm key, loading Australia's part if needed) and its city report. `#/desk` lists the accounts in Firms (`#/pipe/au/firms?ak=desk`). Status and touches are HubSpot's, so the desk's own status, the illustration and the lunch-and-learn tracker are left out. A region switch (Australia · 100 researched | US · sample (fictional)) sits on Firms `?ak=desk` and on every desk page. `apps/spec-desk/` stays as it is; the Content Hub's `#/specdesk` redirects to `#/desk`.
A spec rep's desk: an account one-pager (snapshot, roles to call, past projects, pipeline, sizing with controls, outreach plan,
email) and a deep dive per account. **Australia: 100 real accounts** in `apps/spec-desk/au-accounts.js` (researched Dec 2026,
every project linked to its source, roles only, no names; seats are the rep's to enter; metric sizing; AU coverage `[[VERIFY]]`).
**US: fictional sample data** (owner, 14 Dec 2026: "restore the US sample accounts"): one copy in `apps/spec-desk/us-sample.js` (`window.US_SAMPLE`, 25 seeded accounts), loaded by the standalone page and by the BD Hub. In the BD Hub it has its own small page `#/desk/us` and `#/desk/us/acc-<id>` · `#/desk/us/deep-<id>` (people by role, imperial sizing, Affinity controls and the Smart-Heat app on every heater, past and pipeline projects, outreach, email, sample sources), labelled "US · sample (fictional)" with "Fictional sample data showing what the brief would hold" on the list and every page. It never enters pipeline counts, search, firm pages, the Network, the ribbon or HubSpot: no Send to HubSpot, no firm or city links. Mock-up images in `apps/spec-desk/mock/` (AI concepts, not for publication). Not reviewed.

## BD Hub (was "Sales Hub"; renamed by the owner, 9 Dec 2026: "BD Hub" on every screen; code path stays apps/sales-hub)

**A lighter BD Hub, with HubSpot as the CRM (owner, 11 Dec 2026). This supersedes the CRM parts of phases 1 and 2 below.** HubSpot keeps
activity, owners, stages, deals and outreach. The Hub keeps research, and sends people to HubSpot.
- **Removed** (old routes redirect): the activity log and outcomes, tracker stages and its CSV, win/loss, forecast, rep activity, owner
  assignment screens, the Leader view, the HubSpot CSV exports and the Contacts table (`#/pipe/<s>/contacts` → `#/people`,
  `…/tracker` → hot list, `#/f/<k>/prep` → the firm page, which prints for a meeting; `#/mgr?…` → `#/mgr`). BDS now holds only saved views,
  the geography (`geo`, per device) and the HubSpot kinds `hs` (lookup cache, 24 h), `hs-sent` (sent markers) and `hs-map`
  (sequence id by role, sender by territory, enrolment path).
- **Pill bar** under the top bar on every page: Market → Territory/City (`PV.geoBar`, `PV.setGeo`). It filters Home, lists, search and the
  map panel. On a phone it is one row that scrolls inside itself. **Marine is a market** in it, after CEE, opening `#/y` (14 Dec 2026).
  **The segment rides in the URL** (14 Dec 2026; the header's Commercial/Residential switch is gone): `?seg=com|res` on any page sets it
  (`route()` → `PV.setSeg`, last choice kept in the browser), every pipeline URL carries it (`toQ`), and the pill bar starts with
  Commercial · Residential on Home, the pipeline, People, Research coverage and Search. Reports and the Network read their own `?seg=`
  (with Overall) and leave the stored one alone. So market and segment move together: ribbon → report → network → pipeline → Leads → Home.
  **Nav:** Calls · Projects · Firms · People, a search icon (one search for projects, firms and people, also "/"; `#/s` still works; the
  lists and Home have no search box of their own), and More (Training, Research coverage, AU accounts). `#/markets` is retired: it sets
  the geography to All and opens Home. `#bz-gear` holds the connectors' Settings gear.
- **One Back** (14 Dec 2026): `backBar()` in index.html keeps the trail of pages this tab rendered (sessionStorage, filters included) and
  puts a single "← Back" first in every page's crumbs; pages' own "← …" and "Back home" buttons give way to it (the first one, or `?from=`,
  is the fallback for a page opened fresh). **Sources** sit collapsed behind their count ("Sources (6)", `srcBox`); empty sections are left
  out (the lead report keeps its one "No public plans found" line).
- **Home**: a **market ribbon** for the chosen market and segment (live projects, priority A, windows open now, people named, cities
  researched or the city's heat season; "All": the world counts) ending in a link to that place's report with the segment
  (`#/o/<id>?seg=`); then "Your next 10 people to contact" (score × spec-window factor; people in HubSpot with a recent touch sink),
  "New and changed this week" (left out when empty) and, with "All" chosen, **Markets**: the world map and the market list moved from the
  retired Markets page (`worldBlock('home')`: a market sets the geography, Com/Res chips open its report, a city pin opens its top calls).
  **The project card is four lines** (name and city · window and why · who · badges).
- **One report per place** (14 Dec 2026; `#/o/<id>?seg=com|res&cs=`, `report()` in index.html + `OVV.page`; id = a market, `<m>--<t>`,
  a city or `all`): the market overview and the old Commercial/Residential pages in one page. **Segment pills** Overall · Commercial ·
  Residential (with counts), and under Commercial the sub-segments. Tabs **Report · Network · Pipeline**, then **Leads →**
  (`#/calls/<scope>?seg=` sets the geography and segment and opens Home's calls). A market or territory shows its numbers, market size,
  the territory map with its priority cities (pins open top calls; a territory opens its report), projects by type, where the opportunity
  is (filtered by segment), trends and risks, Export PDF, and for Australia the researched accounts. A city adds its assessment: facts and
  why, the scene per segment, rules, who to call, sizing (both segments on Overall; one with its plan otherwise) and its pipeline.
  `#/o/all` is the world. Old routes redirect with the segment set: `#/m/<m>/<seg>[/<t>]` (ski → `?seg=com&cs=ski`), `#/c/<city>/<seg>`,
  `#/o/<id>/com|res`. `#/x/<m>` (country PDF) stays.
- **Network** (`#/n/<id>?seg=&cs=&v=firms|pairs&from=`, `OVV.net`): one chart with a view toggle kept in the URL. **Firms**: the force network,
  the most connected, the trade and firm matrices, the strongest relationships. **Partnerships**: the design-to-delivery connector chart,
  the firms that connect most and the people on 2+ projects (`PV.vLinks`). The same segment pills as the report. `#/pipe/<s>/links`
  redirects here; Firms, People, the firm page and the report link to it ("Who works with whom"). Marine keeps its own connector chart.
- **Pipeline tabs**: Hot list · Projects · Firms · Retrofit · Method & gaps. The **Hot list** has a List | Timeline toggle (`?v=timeline`:
  opening dates and spec windows, the old Windows tab). **Firms** is one list (the old Firms and Accounts tabs): every firm with work here,
  the researched key accounts and the 100 AU accounts, ranked by what can still be specified; key accounts are flagged with their fit and
  why on the card; kind filters (`?ak=`: key, researched, developer, operator…), sort, people, projects, location, sources.
  `…/accounts`, `…/keys` (→ `?ak=key`) and `…/windows` (→ hot `?v=timeline`) redirect.
- **Commercial sub-segments** (`CSUB` in pipe.js, `?cs=`): Overall · Hotels & hospitality (H) · Restaurants & bars (R) · Mixed-use (P) ·
  Venues & food halls (V) · Workplace (W) · Senior living (S) · Clubs (C) · Ski resorts; a pill shows where a scope has 5+ projects. They
  filter every pipeline tab (`coreOk`), the report, the Network and the report's city counts.
- **Lead report, four blocks:** Who and why now · Project facts (spaces; **Floor plan / drawings** links from the drawings read and
  `p.plans`, each with its label and source, never a drawn plan; else "No public plans found"; one sizing line with "Sizing & proposal" →
  `#/p/<id>/proposal`; team; timeline) · Proposed sequence (3–4 steps chosen by role, editable, Send to HubSpot / Send the team) · Sources
  (collapsed).
- **People** (`#/people`): one list per territory, role and A-only filters. Tick people, then Send to HubSpot with one
  sequence. **Research coverage** (`#/mgr`): for each territory and city it shows projects, the % with a named person, the % in HubSpot, and stale research.
- **Per-market data:** `tools/build-pipeline.mjs` also writes `pipe/<market>.js` (`window.PIPE_PART[m]`) and `pipe/index.js` (every
  project's id, name, city and market, for search across markets). The page loads only the chosen market ("All" loads every part;
  `window.BDLOAD`, `PV.addPart`); `pipeline.js` is still written. C's `overlay.js` applies after each part (`PIPE_OVERLAY_APPLY`).
- **HubSpot** (`bd2.js`, through `BZC.fetch('hubspot', …)` and the connector proxy; set-up in `docs/hubspot-setup.md`): the badge (HubSpot
  mark, owner, last activity) beside people in view, matched by email, else name + company. Send upserts the contact, finds or creates the
  company and associates it, writes the `bromic_*` properties, and enrols in the role's sequence. **We never guess an email, and a firm's shared
  inbox (info@, admin@…) is not a person's**: such a person is created but not enrolled, and the screen says so. Not connected → "Connect
  HubSpot in Settings" and a HubSpot import file (CSV). Not reviewed.

**Look** (owner, 14 Dec 2026: "massively improve the UI… the visual identity is missing"; all 28 proposals approved). `brand.css` (loaded
last) and `brand.js` + `icons.js` (in `<head>`). Didot only for big headlines and hero numbers, Helvetica Neue Light body at 16 px / 1.55,
spaced caps labels; one scale 12 · 14 · 16 · 20 · 28 · 44 · 64; an 8 px grid with 32–48 px outer margins; tiles instead of boxes in boxes.
**Day** (white, ink, steel) and **Evening** (warm charcoal #131112, flame-amber glows behind the hero numbers): a toggle in the top bar,
kept per browser (`bromic-bd-mode`); with none chosen Home opens in Evening, the rest in Day. A thin flame-to-amber **heat rule** replaces
grey dividers, sparingly. **Icons**: one line set drawn after Lucide (ISC), inlined in `icons.js` (`BI.svg`, `BI.cat`, `BI.role`,
`BI.phase`), no emoji. Every page opens on **one hero number** (`.hnum`, or the first figure of `.kstrip`/`.ovnums`/`.facts`). **Home and
the report are bento grids** (`.bento`, `.tile s3…s9`). **The card** (`PV.card`): category colour strip and icon (`--cat-*`), name in
Didot, the spec window as a bar that runs hotter as it closes (`PV.heat`, `PV.wbar`), initials with a role icon, one action. **Buttons**
44 px; one flame primary a screen (`BRAND.after` demotes the rest); flame fills use #C7321A so white text passes AA. Heat matrices on the Network use five fixed colour steps per mode, each with a text colour that passes AA. **States**: a skeleton
while a market part loads, a heat line under the top bar, empty states that offer the next filter. **Phone**: a bottom tab bar (Calls ·
Projects · Firms · People), Sync and Settings under More, a thumb-reach Call (or Send) button on the lead report, whose Facts and
Sequence open on a tap. **Contrast**: `node apps/sales-hub/tools/contrast.mjs <url of index.html> [routes]` checks every text run on each
route in Day and Evening, desktop and phone, against WCAG AA and exits 1 on a failure.
**No photographs** (owner, 15 Dec 2026: they "take space and are not authentic"): phase 2's `photos.js` and `tools/build-photos.mjs` were
deleted; iconography (below) takes their place. **Lead report**: a wide reading column (who and why, facts,
sequence) and a sticky rail (category tile, window with the flame gauge and meter, sizing with Send to HubSpot, the outdoor spaces as a schematic labelled
"Schematic, not a floor plan" beside the plan links, timeline); sources in a footer drawer. **Lists**: a slim segmented Commercial |
Residential control; the More filters slide over from the right (Esc or a tap outside closes them); People and Firms are tables with
sticky headers (Firms keeps a Cards view, `?fv=cards`) and a quick-view side panel (`BRAND.qvSet`, `[data-qv]`). **Data pictures**: a
12-month heat strip of open spec windows on the Hot list (a month opens the Timeline filtered to it, `?v=timeline&mon=<0–11>`); the
market maps and the network on a dark canvas in both modes, pins and flame lines glowing, the most connected firm marked "Start here";
coverage rings per territory on Research coverage (research fresh, named person, in HubSpot). Motion stays 150–200 ms, meters fill,
new cards glow once, and nothing moves under reduced motion.
**Personal to each rep** (phase 3, `apps/sales-hub/mine.js`, loaded after `bd2.js`): Home opens on **My patch** (a greeting by the time
of day with the rep's first name only once they typed it in the profile, never guessed; the patch is the pill bar's geography, shown as a badge
with its market's emblem beside a category tile, and one live count from the pipeline). **This week's heat**: with HubSpot connected, HubSpot's own count of BD Hub contacts
(`bromic_project` set) with sales activity in 7 days; always the Hub's `hs-sent` markers (team, yours, all time); without HubSpot the
connect line, never a made-up number. **Flame badges** (six) are counted only from this rep's sends and pins. **Pinned** (`Pin` on every
card, lead report and firm page; BDS kind `pin`, id `<rep name>|p:<id>` or `|f:<key>`, so a synced pin stays on its rep's Home): a
flame dot when the stage, opening, priority or a later build changed a project, or a firm's project count moved since it was pinned.
**Territory scoreboard** (`#/board`, under More): territories or cities side by side (live, open now, closing, % with a person, sent this
week), never individuals. **Profile** (tap the avatar): the name (`BDS.setMe`), an optional photo (shrunk to 160 px in the browser) and an
accent colour kept in `localStorage` `bromic-bd-profile` only: never uploaded, synced or sent; initials otherwise. **The pill bar follows
the page** (`pageGeo()` in bd2.js): a report, network, lead report, desk page or a firm with work in one market shows that market (and
city or territory) pressed, a firm in several shows none; the chosen geography only changes on a tap.
**Iconography** (phase 4, owner, 15 Dec 2026: "Implement all changes"; `icons.js` in its one line style after Lucide, ISC; helpers in
`brand.js`): Bromic's products (`BI.product`: Tungsten, Platinum, Eclipse, freestanding gas, the Affinity controller, the Smart-Heat app) and
outdoor spaces (`BI.space`: terrace, rooftop, pool deck, courtyard, pergola, dining, bar, yacht deck, lawn, balcony); **category tiles**
(`BRAND.catTile`, a large tinted tile with the category icon) on report headers, the superyacht overview, the lead report's rail and My patch;
a **phase stepper** Design → Approved → Under construction → Fit-out → Opened (`BRAND.stepper`) on cards and the lead report; a **flame
gauge** beside every spec-window meter that fills and heats as the window closes (`BRAND.gauge`); initials with a role icon and a
**confidence ring** (solid Confirmed, outline Firm lead, dashed Likely; `BRAND.conf`); a **line emblem per market** (`BI.mkt`, never a flag
or a map) as a place badge on reports and lead reports and as the My patch badge; the lead report's **spaces as pictograms** (icon, label,
area, cover); line illustrations in empty states; an icon on every hero number; six distinct emblems for the flame badges; role icons inside
network nodes. **One colour code**: category tints, flame for urgency only (closing windows, the gauge), steel for everything else; text always
beside an icon; icons are symbols, not depictions.
**Heater layout** (phase 4, `apps/sales-hub/layout.js`, `HLAY.block(p)` on the lead report's rail): "Sketch heater layout" opens a sheet where
the rep drops, picks or pastes an image (plan, site plan or render) or loads an image address. `BZC.ask` (its `user` may now be content
blocks) sends the image with the project's zones and the calculation model (coverage only from `data/product-facts.json`: Tungsten 2/3/4/6 kW
65/100/130/160 ft², Platinum 4500W 143, Eclipse 121, freestanding gas 215 and ≤ 4 seats each) and asks for strict JSON (zones with polygons in
0–1 image coordinates, area or null, cover, heaters with x, y, model, watts, mount, angle; `scale_known`, `image_width_ft`, notes). The page
refuses out-of-range coordinates and models the Hub cannot size, then draws the zones and a heater symbol at each position over the image,
coverage circles only when the scale is known, a legend of model × count per zone (with the calculation model's count where the area is known)
and the controls (an Affinity Smart-Heat On/Off or Dimmer controller, the Eclipse controller for Eclipse, and the Bromic Smart-Heat app; never a
switch), labelled "Indicative layout, not a design. Confirm with the drawings and a licensed electrician." Download PNG draws it in the browser.
The image stays in the browser (an object URL), sent only with that one Claude request; never saved, synced or uploaded. Not connected →
`BZC.connectLine('claude')`. Not reviewed.
**Heater layouts on file** (phase 5, owner, 15 Dec 2026): precomputed layouts for pipeline projects, each a drawing (render, plan, site or
landscape plan, aerial, photo) found on the open web with zones, heaters and the calculation model's sums. Owner decisions: **every** finished
layout is shown, each labelled "Not reviewed" with its confidence; **the drawing is shown** (a third party's image, published on the public hub)
with its credit and a link to its source page. Sources: `apps/sales-hub/research/layouts/<id>.json` (id = the pipeline's `p.id`; the pipeline's
own name, city and market win) and `apps/sales-hub/layouts/<id>.jpg`. `node apps/sales-hub/tools/build-layouts.mjs [--from <dir>]` imports a
batch (`--from`: checks each, copies the JSON, re-encodes the drawing to at most 1000 px), then writes `layouts.js` (`window.LAYOUTS`, lean,
loaded only on a lead report that has one) and `layouts-ids.js` (`window.LAYOUT_IDS`); re-run it whenever layouts are added. It skips, and
lists, a layout whose id is not a pipeline project, whose zone count is not its number of heaters, with a point outside 0–1, a model or
coverage not in `data/product-facts.json` (Coastal is 4 and 6 kW only), a zone without an Affinity controller and the Smart-Heat app (Eclipse:
the Eclipse controller) or controls that mention a switch; drawings no layout uses are deleted. The rail shows the drawing (lazy) with the
overlay (zone outlines, heaters turned by their angle, coverage ellipses only when the scale is known: radius √(coverage ÷ π) ft through
`wft`/`hft`), model × count and the sum per zone, the controls, the "Indicative layout" label, "Drawing: <credit>. Source: <link>" and the notes
(collapsed); a tap opens it larger in the layout sheet (Download PNG carries the credit); "Sketch your own" stays. Cards and the lead report
carry a "Layout" chip, and More has "Has heater layout" (`?hl=1`). The build leaves `research/layouts/` and the unused `pipeline.js` out of the
published site, and `deploy.sh` refuses a site over 1,000 MB (GitHub Pages' limit is 1 GB).

**Upgrade, phase 1 (owner, 11 Dec 2026: "do all"; "enough information on every page, but simple"):** every screen leads with the
next call; detail sits one tap away (collapsed, a side panel or the full report); one row of filters, the rest under **More**; plain words.
- **Shared store** `apps/sales-hub/store.js` (`window.BDS`: get/put/patch/del/list/map/stamp/on/sync/loadPublished/exportJSON/openIssue/
  importJSON): local first, records by kind + id, later `updated` wins; **Sync** (top bar) merges into `apps/sales-hub/state/bd-state.json`
  through the GitHub Contents API with the Content Hub's token (`bromic-hub-gh`), retrying on a sha conflict; no token → Export JSON or an
  issue. The Hub loads the published file on start. Kinds: `tracker` (migrated from the old browser key), `view`. Phase 2 adds its own kinds.
- **Home** is three blocks: My calls today (`PV.hooks.homeCalls` fills it in phase 2; today the calls that can change a spec) · My market
  at a glance (counts, thin state, saved views) · Search. The markets grid is `#/markets`.
- **One project card** (`PV.card`): name, phase, spec-window meter, one line of why, the person to call with a call button, full report.
  Used on the hot list, projects, retrofit, firm pages, connectors, city pages, the map panel and Home.
- **Filters live in the URL** (`#/pipe/<scope>/<tab>?s=A&ph=Design&np=1…`), kept across tabs; sticky market, city, build stage and priority;
  **Save view** keeps the URL by name in the store. Sort (score, opening, people named, last updated) under More; every table sorts by its
  column and becomes cards under 600px (`PV.enhance`). A flame dot marks projects new since the last visit (`bromic-bd-lastvisit`).
- **Lead report** in five collapsible sections, Call → Why → Zones & sizing → Team → Sources (open state kept; print opens all).
- **Evidence**: Confirmed (solid), Firm lead (outline), Likely (dashed). Sources whose address carries a year and month more than 12 months
  old are dimmed; nothing else is dated.
- **Map**: a city pin opens its top three calls in a side panel; "Shade by spec window" colours pins by urgency. **Thin states**: "N of M
  projects have a contact – start here" opens the gap list (`?np=1`). **Search**: "/" anywhere, grouped, arrow keys and Enter.
- Hooks for phase 2 (`PV.hooks`): `homeCalls`, `home[]`, `spr[]` (per-section HTML), `firm[]`, `cardAction`, `filters[]` (URL chips), `updated`.

**Upgrade, phase 2 (11 Dec 2026)** lives in `apps/sales-hub/bd2.js` + `bd2.css` (loaded after `pipe.js`; internals through `PV.x`; hooks
also `more[]`, `person`, `tag`, `<section>Top`, filter groups with `more: true` sit under More). Store kinds: `activity`, `outcome`, `rep`,
`assign` (`<mkt|terr|city|acct|proj>:<key>`; the old browser owners file migrates once), `forecast-settings`.
- **Home**: five calls a day (rank = score × spec-window factor × no touch in 14 days; mine first when 5+ are owned), each with an email draft;
  "I am" picks the rep (`BDS.me`); alerts list what changed since the last build. **Log** on every card and report: one tap, then an outcome
  (no answer · spoke · spec'd · lost, lost asks to whom: Infratech, Heatscope, Heatstrip, Other); outcomes set the tracker stage.
- **Lead report**: Our activity leads the Call section; "Bring to the call" links the Content Hub's case studies, kits and retail pages by the
  project's category (`content-links.js`, written by the Hub build); **proposal** `#/p/<id>/proposal` (heater + Affinity controller + app
  per zone, list prices only from `tools/prices.json`, else "Price on request"; prints). Firm pages: relationship box, account owner, and
  **meeting prep** `#/f/<key>/prep` (prints).
- **Manager view** `#/mgr?t=activity|winloss|forecast|owners|research`: touches per rep per week and A projects untouched in 30 days; win/loss
  and lost-to; forecast = priced plan × stage probability (editable; Design 10, Approved 25, Under construction 40, Fit-out 60, Spec'd 75,
  Opened 0), an estimate; reps and owners by market, territory, city and key account (the rep list starts empty); research freshness by city.
- **Mine** filter (`?mine=me`) and **Changed** (`?chg=1`) on every list; **HubSpot** contacts, companies and deals CSVs under More on any view.
- **History**: `build-pipeline.mjs` keeps `tools/history.json` (per project: date, phase, opening, score) and marks `p.ch` when one moves;
  seeded 11 Dec 2026, so nothing shows as changed until the next build.

## Sales Hub (owner, 7 Dec 2026)

`apps/sales-hub/index.html`, opened from the "Sales Hub" pill in the Hub's tab row (`#/sales` redirects there); it replaces the
whole page and switches back with "Content Hub". Home: 10 markets × Commercial/Residential with a status per cell; each opens a
market map with its territories (US 4, Canada 2, Australia 2, the rest 1: proposed, `tools/build-data.mjs`) and priority cities,
each with a sourced assessment (`data.js`, from `tools/merge.py`). **Spec pipeline** (`#/pipe/<scope>/<tab>`, `pipe.js`,
data `pipeline.js` from `tools/build-pipeline.mjs <city files>` with `CONTACTS=<dir>`): real projects per priority city
(hot list, projects, retrofit, firm roll-up across cities, windows, contacts, my pipeline, method), and a **Spec lead report**
for every project (`#/p/<id>`): verdict, zone schematic, sizing per zone with the calculation model and Affinity controls,
team and contacts, timeline, order of operations with lines, first email, sources, print. The tracker (stage, next step, notes,
areas) lives in the browser only (`localStorage`), exported as CSV. **Sales training** moved here from the Content Hub
(owner, 7 Dec 2026): `#/training` (`train.js`, data written by the Hub build as `dist/apps/sales-hub/training.js`; decks served
from `dist/training`); the Hub's `#/training` redirects.
**Home's Markets & Segments follows "My market"** (owner, 8 Dec 2026): All shows the world (`world.js`, Natural Earth 1:110m, built by `tools/build-world.mjs`; markets coloured by status, city pins) beside a compact market list; one market shows its territory map, Commercial and Residential cards and its priority cities (Australia adds the Spec Desk). Clicking a market on the map or list sets My market.
**Built for reps and leaders (owner, 7 Dec 2026: "better visually and for sales people… and from sales leaders' pov"):** Home is a
cockpit: global search (projects, people, firms, cities; also `#/s`), "My market" (kept in the browser), clickable counts, six
"Calls that can change a spec" cards (when it opens, a spec-window meter, why, who to call with one-tap Call and an Email draft) and
my follow-ups; the markets grid follows. Every project card carries its call-first person; each lead report opens with that person
and an at-a-glance strip (opening, spec window, zones, people, stage) and a sticky call bar (bottom on phones). Firms have pages
(`#/f/<key>`). **Leader view** (`#/lead`): windows opening by quarter (capacity), coverage by market and city (share of active
projects with a confirmed person), top key accounts to give an owner, and priority-A projects still without a person.
**Deep research, plans and key accounts (owner, 7 Dec 2026: "each US and Australia city must be researched very deeply"; "key commercial architects and commercial end users… projects with plans in the public domain… must be linked"):** `build-pipeline.mjs` merges several research dirs by city (first pass, deep passes; a project already seen by name is skipped), carries each project's `plans` (planning application, permit record, drawings, open-data API record: only links a researcher opened) and, with `ACCOUNTS=<dir of <market>-<kind>.json>`, merges researched key accounts (architects and owners/operators: why, fit 1–5, people, their active projects; a project that matches the pipeline links the firm to it, the rest stay on the account). Shown as the "Plans public" chip, the lead report's "Plans in the public domain", the Key accounts tab (`#/pipe/<scope>/keys`) and each account's "Other active projects" on its firm page.
Four passes are merged in order (`pipe`, `deep`, `deep2` = third pass on every US and AU city, `deep3` = one dedicated researcher
per key city: LA + Orange County, NYC, Toronto, Vancouver, London, Melbourne, Chicago, Miami, SF Bay). A fifth dir, `t2`, holds the tier-2 cities of the other eight markets, built from scratch (8 Dec 2026: Calgary, Montreal, Berlin, Hamburg, Düsseldorf, Rome, Florence, Lake Como, Osaka, Oslo, Wellington, Christchurch, Queenstown, Manchester, Antwerp; 487 projects). Contacts passes add to each other (people joined by name, a firm's blank fields filled), so a later `*-contacts.json` never wipes an earlier one. Main sources that scale:
city permit open data (Socrata/ArcGIS), Texas TDLR TABS, the London Planning Datahub, City of Melbourne's Development Activity
Monitor, NSW planning panels, YIMBY feeds. **Firm pages are grouped by market** (the market the rep came from first; a person is
placed by the project they were found on), and a call button never dials a firm line from another country (`localLine`).
**Corrections** live in `apps/sales-hub/tools/corrections.json` (owner, 7 Dec 2026: "do the corrections"), applied at every build:
per project id `team` (replaces a role), `set` (phase, opening, score), `fact` (shown first, with its source), `verify`, `drop`
(a sourced duplicate); per firm key `web` ('' clears a wrong site). Every change carries a source; an unsourced doubt is a `verify`
line only. Researchers can hand in `<group>-fixes.json` (read with `FIXES=<dir>`); fold them into corrections.json so they persist.
**Names (owner, 7 Dec 2026: "there is no such rule of no names for the sales hub"):** the Sales Hub names the architects and other
contacts on each project, with published work contact details (title, firm main line, published work email, public LinkedIn),
each with the source where the name and title were seen and a status (confirmed · firm lead · likely). Never personal or home
details, never a guessed email. **No top executives** (owner, 10 Dec 2026: "remove contacts like CEOs, they won't call us back"): `EXEC` in
`build-pipeline.mjs` drops CEOs, chief officers, presidents (not vice presidents), chairs, board members, managing directors and
Geschäftsführer, executive directors and EVPs at every build; project, design, development and construction leads, studio founders and
principals, and owners named on a permit stay. The Content Hub's no-names rule still holds everywhere else. Not reviewed.

## Superyachts (owner, 10 Dec 2026: "do super yacht globally and segment the market by size and geography. Find key decision makers")

`#/y` in the BD Hub (`apps/sales-hub/yacht.js`, data `yacht-data.js` = `window.YACHT`, built by `node apps/sales-hub/tools/build-yacht.mjs`
from `apps/sales-hub/research/yacht/*.json`). **Marine is a market** (owner, 10 Dec 2026: "Marine must be next to CEE"): Home's market list and the My market chips show it after Central & Eastern Europe, opening `#/y`. Tabs: overview, **market** (`#/y/market`: order book by size, country, type and builder, deliveries, fleet, refits, charter, trends), **contacts** (`#/y/contacts`: one table of every person by role in the decision, filters, CSV), **connector chart** (`#/y/map`: designers and owner's reps joined to the yards named on the same yacht), accounts; overview (fleet, order book, deliveries, refits,
cruising grounds, owner nationality, refit hubs, trends; the decision chain), nine segments (size × geography, heaters a yacht
labelled as estimates), decision makers (104 accounts by kind and region: new-build yards, refit yards, designers, owner reps and
managers, contractors; each with people), targets and Bromic references, shows and rules (REG Yacht Code: gas limited, catalytic
banned), sources. The product is **Platinum Smart-Heat Electric Marine** only (Lloyd's Register), always with an Affinity On/Off or
Dimmer and the Smart-Heat app; Tungsten is not for marine craft. Marine warranty conflicts between sources: `[[VERIFY]]`. People
follow the BD Hub names rule (published professional details, a source each, no top executives: the build reuses `EXEC`). Bromic's
own marine staff are never listed as leads. Not reviewed.

## Connectors (owner, 10 Dec 2026: "connector tab in aus considering new contacts")

`#/pipe/<scope>/links` (`vLinks` in `pipe.js`, every scope; built for Australia's enriched contacts): a connector chart (`cxChart`, shared with
the superyacht page via `window.PV`) of design firms (architect, interiors, landscape) and the developers, operators and builders named on the
same project, line weight = shared projects, hover to light a firm's partners; then the firms that connect most (partners, projects, people,
who to call first) and the people named on more than one project. Placeholder applicants are left out. A line is not a claim about a contract.
The Content Hub's old Spec Desk tab was removed (10 Dec 2026); `#/specdesk` still redirects to the BD Hub's desk.

## Connectors, Settings and the prompter (owner, 11 Dec 2026)

Owner: "connectors to zoom info, construct connect, bci and glennigans to start with along with hubspot"; "a settings button with pin
protection to enter connector api, including Claude enterprise"; "a Claude prompter in the content hub". **Owner exception on the word
"Claude" (11 Dec 2026):** the connector and the prompter may be called "Claude" on screen, because the owner named them. Everywhere
else the voice rule still holds: no screen, PDF or comment says "Claude".
- **`apps/shared/connectors.js`** (`window.BZC`) is loaded by both hubs. It mounts a gear ("Settings") into `#bz-gear`, or beside the BD Hub's
  Sync. The Settings sheet: the user sets a PIN of 4–8 digits, then enters each connector's key (show/hide, Test, a status dot), the connector
  proxy URL, and for Claude the API key (a Console key or the Enterprise organisation's), an optional gateway URL, the model (listed from the
  Models API at run time; the default is the newest Opus the key can use, kept only in the browser and **never written in a file**), a monthly
  token budget for this browser and the max output tokens a request. There are also Lock, Change PIN and Forget all keys. Keys are encrypted
  in localStorage (PBKDF2 from the PIN, AES-GCM) and unlocked in memory for the tab. The sheet says the PIN is a deterrent, not security.
  API: `list · ready · openSettings · mountButton · fetch · claude · model · on('change')`, plus `connectLine(id)` (the one-line "Connect X in
  Settings" state every feature shows), `status`, `estimate`, `ask` and `budget`. `ask` counts tokens before sending and refuses a request
  over the budget. It streams, caches the big system prompt, sets the effort explicitly, uses adaptive thinking when the model supports it,
  and checks `stop_reason` (a refusal rejects; max_tokens returns truncated).
- **The Anthropic SDK** loads from jsDelivr at an exact version (`@anthropic-ai/sdk@1.20.0/+esm`), only when Claude is first used. It is
  not vendored: the SDK bundle carries model identifiers in its deprecation tables, and no file here may hold one. IT can self-host it by
  setting `window.BZC_SDK_URL`. Note that this SDK version sends the key as `Authorization: Bearer`.
- **`proxy/worker.js` + `proxy/README.md`** (for IT): a Cloudflare Worker. HubSpot, ZoomInfo, ConstructConnect, BCI Central and Glenigan
  refuse browser calls, so the hubs call `<worker>/<connector>/<path>`. The Worker allows only listed upstream hosts and only the hubs'
  origins (CORS). It uses its own secrets (`KEY_<ID>`, the recommended set-up) when they are set, and it does no logging. `/health` tells
  Settings which keys the Worker holds. HubSpot's endpoints are public. The four lead databases need a contract and the vendor's docs, so
  their base URL, sign-in style and test path are settings marked `[[VERIFY: vendor API docs — IT]]`. Their CSV/XLSX exports import today.
- **The prompter** (`#/prompter`, under Review ▾; `app/src/prompter.js`, loaded on demand). The build writes its context to
  `dist/prompter/context.json`: CLAUDE.md's Hard rules, Calculations, Voice and Reviewed sections, the voice, schema and calculation
  templates, and the product facts. It also writes `dist/apps/sales-hub/lead-index.json` (id, name, city, phase, opening and the people named
  on each lead, plus the cities). Three tabs:
  **Create content** produces an article, a KB answer, a blog post, or a one-pager, email or social post (all three are `type: sales-kit`
  with a `format`), or a case-study draft. The draft has full front matter (`status: draft`, `reviewed: false`, `origin: prompter`, id
  `PR-<yymmdd>-<4>`) and is checked in the page against the build's own rules. Then: Save As Draft (commits `content/<folder>/<id>-<slug>.md`
  with the editor's token), Send To The Content Team (an issue), or Download.
  **Lead feedback** turns a leader's words into items (`wrong-phase · wrong-person · duplicate · not-relevant · new-contact · note`). A claim
  without a source URL is kept as a note. Saved to `apps/sales-hub/state/lead-feedback.json`, merged, with a retry on a sha conflict.
  **Import leads** reads a CSV or XLSX export (the XLSX reader uses the browser's own inflate), or a ready connector's API. It maps columns by
  rule first; the column map is editable and remembered per source. It drops top executives (the same `EXEC` as `build-pipeline.mjs`: keep
  the two in step) and personal email domains, and dedupes by name and city against the lead index. Claude only fills a city or a short
  summary, and each filled field is flagged. Saved to `apps/sales-hub/state/imports.json` with `src_kind: import:<source>`.
- **`apps/sales-hub/overlay.js`** merges both files into `window.PIPE` before pipe.js runs (`PIPE_OVERLAY`), and again after each market
  part loads (`PIPE_OVERLAY_APPLY`). Imported leads carry "Imported · <source>". Feedback shows in the lead report. A duplicate or
  not-relevant lead leaves every list and is listed at `#/fbh` ("Hidden by feedback").
  **TODO:** fold both files into `tools/build-pipeline.mjs`: imports as projects, feedback as `corrections.json` entries (`set.ph`, `team`,
  `drop` for a sourced duplicate, `verify` for a note). Once folded, the overlay skips them by id or by name and city.
