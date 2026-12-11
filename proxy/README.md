# Connector proxy (for the IT team)

The Content Hub and BD Hub run in the browser. HubSpot, ZoomInfo, ConstructConnect, BCI Central and Glenigan do not accept calls
from a web page (CORS), so the hubs send those calls to this small Cloudflare Worker (`worker.js`). The Worker passes each call on to
an allow-listed host. Claude (the Anthropic API) does not need it: the hubs call it directly.

```
browser (hub) ──HTTPS──▶  <worker>/<connector>/<path>  ──HTTPS──▶  allow-listed upstream host only
```

## What it does, and does not do

- **Connectors:** `hubspot`, `zoominfo`, `constructconnect`, `bci` and `glenigan`. Any other path returns 404.
- **Upstream hosts are allow-listed** per connector. Built in: `api.hubapi.com` for HubSpot and `api.zoominfo.com` for ZoomInfo.
  ConstructConnect, BCI Central and Glenigan have no host until IT sets one from the vendor's API docs
  `[[VERIFY: vendor API docs — IT]]`. A browser may name a base URL (`X-Connector-Base`), but only on a host in that list and only over https.
- **CORS** is open only to the origins in `ALLOWED_ORIGINS`. A call with no `Origin` header is refused unless `ALLOW_NO_ORIGIN=true` (for IT's own tests).
- **Keys:** when `KEY_<CONNECTOR>` is set, the Worker uses its own secret and ignores any key from the browser. This is the
  **recommended set-up**, because then no key ever sits in a browser. Without a secret, the Worker passes on the key the hub sends in
  `X-Connector-Key`; that key is kept encrypted in the user's browser behind a PIN, and the PIN is a deterrent, not security.
- **No logging:** the Worker writes no logs, and it never logs a body or a key. Cookies are not passed either way.
- **Optional sign-in:** put the Worker behind Cloudflare Access and set `REQUIRE_ACCESS=true`. The Worker then refuses any request
  without `Cf-Access-Authenticated-User-Email`.
- `GET /health` lists which connectors hold a secret here (true or false, never the value) and which hosts each one may reach. The
  hubs' Settings sheet reads it so that "The proxy holds this key" ticks itself.

## Deploy

```bash
npm create cloudflare@latest bromic-connectors -- --type hello-world   # or reuse an existing Worker project
cp proxy/worker.js bromic-connectors/src/index.js
cd bromic-connectors
npx wrangler secret put KEY_HUBSPOT          # a HubSpot private app token (recommended: keys live here, not in browsers)
npx wrangler deploy
```

Add these as variables (`wrangler.toml` `[vars]` or the dashboard):

| Variable | Example | Meaning |
|---|---|---|
| `ALLOWED_ORIGINS` | `https://aayuvis.github.io` | Comma-separated origins of the hubs (add the private host IT is setting up) |
| `KEY_HUBSPOT`, `KEY_ZOOMINFO`, `KEY_CONSTRUCTCONNECT`, `KEY_BCI`, `KEY_GLENIGAN` | secret | Optional per connector; when set, the browser's key is ignored |
| `HOSTS_<CONNECTOR>` | `api.example.com` | Replaces the allowed hosts for that connector (comma-separated) |
| `BASE_<CONNECTOR>` | `https://api.example.com/v1` | Default upstream base when the browser names none |
| `AUTH_<CONNECTOR>` | `bearer` or `header:X-Api-Key` | How the key is sent upstream; overrides the hub's choice |
| `REQUIRE_ACCESS` | `true` | Require a Cloudflare Access user |
| `ALLOW_NO_ORIGIN` | `true` | Allow curl tests without an Origin header (turn it off afterwards) |

Then, in either hub: **Settings** (the gear) → set the PIN → **Connector proxy URL** = the Worker's URL → **Test**.

## HubSpot

Create a private app (HubSpot → Settings → Integrations → Private apps). Give it these scopes: `crm.objects.contacts.read`/`write`,
`crm.objects.companies.read`/`write`, `crm.objects.deals.read`/`write`, and the sequences scope for enrolling contacts in a
sequence `[[VERIFY: HubSpot private app scope for sequences — IT]]`. The hubs' Test button calls `GET /crm/v3/objects/contacts?limit=1`.

## ZoomInfo, ConstructConnect, BCI Central, Glenigan

Each of these APIs needs a contract and the vendor's own docs. Until IT has them, set nothing here. The Content Hub's
**Prompter → Import leads** reads each vendor's CSV or XLSX export today. When a contract is in place, set `HOSTS_`, `BASE_`, `AUTH_`
and `KEY_` for that vendor. In Settings, add the test path from the vendor's docs.

## Test locally

```bash
curl -s -H 'Origin: https://aayuvis.github.io' https://<worker>/health
curl -s -H 'Origin: https://aayuvis.github.io' 'https://<worker>/hubspot/crm/v3/objects/contacts?limit=1'
```
