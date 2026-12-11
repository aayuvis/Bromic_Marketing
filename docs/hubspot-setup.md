# HubSpot set-up for the BD Hub

The BD Hub keeps the research (projects, people, why now, sources). HubSpot keeps the relationship: activity, owners,
stages, deals and the outreach itself. The Hub sends a person to HubSpot with the project and a proposed sequence, and
shows an "In HubSpot" badge (owner, last activity) beside anyone already there. This page lists what IT and the HubSpot
admin set up once.

## 1. The connection

- **A private app** in HubSpot (Settings → Integrations → Private apps), with these scopes:
  - `crm.objects.contacts.read`, `crm.objects.contacts.write`
  - `crm.objects.companies.read`, `crm.objects.companies.write`
  - `crm.objects.owners.read` (the owner's name on the badge)
  - `automation.sequences.read`, `automation.sequences.enrollments.write` (enrolment)
- **The token lives in the connector proxy** (`proxy/`, see `proxy/README.md`), as the proxy's own secret. It never
  passes through the Hub's code, the repo, the shared state file, a URL or a log. In the Hub, Settings (the gear) holds
  the proxy URL and "The proxy holds this key".
- Until HubSpot is connected and Settings are unlocked, every HubSpot control shows one line, "Connect HubSpot in
  Settings", and offers a HubSpot import file (CSV) instead.

## 2. Contact properties to create

Settings → Properties → Contact properties, group "Bromic BD Hub". Internal names must match exactly.

| Internal name | Label | Type |
|---|---|---|
| `bromic_project` | Bromic project | Single-line text |
| `bromic_project_url` | Bromic project report | Single-line text (a link to the lead report) |
| `bromic_why_now` | Why now | Multi-line text |
| `bromic_opening` | Project opening | Single-line text |
| `bromic_city` | Project city | Single-line text |
| `bromic_sequence_step_1_subject` … `_4_subject` | Step 1–4 subject | Single-line text |
| `bromic_sequence_step_1_body` … `_4_body` | Step 1–4 body | Multi-line text |

If these are missing, the Hub still creates the contact and company and says the project fields were left out.

## 3. Sequences, one per role

Build one sequence per role. Each step's email uses the contact tokens above, so the rep's edited text from the Hub is
what goes out (for example a template whose subject is `{{ contact.bromic_sequence_step_1_subject }}` and whose body is
`{{ contact.bromic_sequence_step_1_body }}`). The Hub proposes three or four steps per role (email, call task, LinkedIn
task, follow-up email); mirror that shape.

| Role in the Hub | Suggested sequence |
|---|---|
| Architect | Architect – spec |
| Interior designer | Interior designer – spec |
| Landscape architect | Landscape architect – spec |
| Developer / owner | Developer – budget and spec |
| Operator / hotel | Operator – brand standard |
| Builder / contractor | Builder – programme |
| Electrical / MEP | Electrical – circuits and controls |

Every heater named in a step comes with its Affinity Smart-Heat controller and the Bromic Smart-Heat app; never a wall
switch.

Then, in the Hub: any lead report → Proposed sequence → **HubSpot sequences**. Enter each sequence's id (from its URL in
HubSpot) by role, and the sender (a HubSpot user's connected inbox) for each territory or "everywhere else". The mapping
is saved in the shared BD state (kind `hs-map`) and shared on Sync. No key is stored there.

## 4. What a send does

1. Matches the person by email, else by name and company (`/crm/v3/objects/contacts/search`).
2. Creates or updates the contact (`batch/upsert` by email; a person without a published email is created but **not
   enrolled**, and the screen says so: we never guess an email).
3. Finds or creates the company (by domain, else name) and associates the contact with it.
4. Writes the `bromic_*` properties.
5. Enrols the contact in the role's sequence:
   `POST /automation/sequences/2026-09/serviceaccounts/enrollments` with `{ sequenceId, contactId, senderEmail }`
   (the path can be changed under "Enrolment endpoint" in the mapping sheet if HubSpot moves it).
6. Records "sent" in the shared BD state (kind `hs-sent`).

## 5. What needs a HubSpot contract or IT

- Enrolment needs a **Sales Hub (or Service Hub) Professional or Enterprise seat** for each sender, with a connected
  inbox. HubSpot limits enrolments to about 1,000 a day per inbox.
- The private app is account-wide; enrolling as a sender needs that user's access as HubSpot's sequences API requires
  [[VERIFY: whether a private-app token may enrol on behalf of each rep, or each rep needs their own – IT]].
- The proxy deployment and its allow-list (`api.hubapi.com`).
