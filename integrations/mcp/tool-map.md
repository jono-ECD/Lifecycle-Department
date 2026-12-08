# MCP tool map

Which business actions map to which verified capabilities.

> **Verified** means *someone ran it in the intended environment and it worked*,
> with the date. Everything else is **pending** — do not promise it, do not build a
> workflow that depends on it, and do not infer that a capability exists because a
> connector is present. A Klaviyo MCP connector exposes hundreds of tools; that is
> not evidence any given one is wired, permitted, or working.

## Verified

| Action | Connector | Tool | Kind | Verified |
|---|---|---|---|---|
| Read Klaviyo account metadata | `Klaviyo - Blessed Botanicals` | `get_account_details` | read | 2026-09-20 |
| Read Klaviyo account metadata | `Klaviyo - Lazy Leaf` | `get_account_details` | read | 2026-09-20 |
| List agency clients | `Hiro Analytics` | `list_clients` | read | 2026-09-20 |
| Read brand colour library | `Klaviyo - Blessed Botanicals` | `get_brand_colors` | read | 2026-09-21 |
| Read brand email defaults | `Klaviyo - Blessed Botanicals` | `get_brand_email_defaults` | read | 2026-09-21 |
| List email templates | `Klaviyo - Blessed Botanicals` | `list_email_templates` | read | 2026-09-21 |
| Read one template's DnD definition | `Klaviyo - Blessed Botanicals` | `get_email_template` | read | 2026-09-21 |
| List segments, with definitions | `Klaviyo - Blessed Botanicals` | `get_segments` | read | 2026-10-12 |
| List lists | `Klaviyo - Blessed Botanicals` | `get_lists` | read | 2026-10-12 |
| List campaigns (email channel filter required) | `Klaviyo - Blessed Botanicals` | `get_campaigns` | read | 2026-10-12 |
| Read store metadata | `Shopify` (store `getblessedbotanicals.com`) | `get-shop-info` | read | 2026-10-12 |
| Search and read collections with products | `Shopify` | `search_collections`, `get-collection` | read | 2026-10-12 |
| Campaign performance for one client | `Hiro Analytics` | `get_campaigns` | read | 2026-10-12 |
| Read Klaviyo account metadata | `Klaviyo` (Makeup By Mario) | `get_account_details` | read | 2026-12-08 |
| List campaigns with their messages (`archived` filter, `include: campaign-messages`) | `Klaviyo` (Makeup By Mario) | `get_campaigns` | read | 2026-12-08 |
| Read a campaign message's variation (`include: campaign-variations` gives channel, subject, `template_id`) | `Klaviyo` (Makeup By Mario) | `get_campaign_message` | read | 2026-12-08 |
| Read a template's `html` and `screenshot_url` | `Klaviyo` (Makeup By Mario) | `get_email_template` | read | 2026-12-08 |
| Render template HTML to a full-page PNG | local Playwright (`skills/marketing-strategy/klaviyo-account-audit/render-email.js`) | — | local | 2026-12-08 |
| Placed Order sums by day, month and `$attributed_channel` (`timezone` set to the account's) | `Klaviyo` (Makeup By Mario) | `query_metric_aggregates` | read | 2026-12-08 |
| Flow performance, 90 days, grouped by flow, message and channel | `Klaviyo` (Makeup By Mario) | `get_flow_report` | read | 2026-12-08 |
| Campaign performance with included and excluded audiences (`group_by_audience`) | `Klaviyo` (Makeup By Mario) | `get_campaign_report` | read | 2026-12-08 |
| Full flow inventory (two pages of 50, cursor) | `Klaviyo` (Makeup By Mario) | `get_flows` | read | 2026-12-08 |
| Active profiles against plan cap | `Klaviyo` (Makeup By Mario) | `get_billing_usage` | read | 2026-12-08 |
| Metric list with integrations | `Klaviyo` (Makeup By Mario) | `get_metrics` | read | 2026-12-08 |
| Forms and their 30-day views and submits | `Klaviyo` (Makeup By Mario) | `get_forms`, `query_form_values` | read | 2026-12-08 |

Used to confirm the Klaviyo account IDs in `accounts/registry.yml` for
Blessed Botanicals (`RaFbmF`), Lazy Leaf (`RQeWJs`) and Makeup By Mario
(`SvBFwt`), and to build `accounts/blessed-botanicals/context/design-system.md`.

Notes from exercising the campaign screenshot path (2026-12-08):

- Campaign → creative takes three reads: `get_campaigns` (the message id),
  `get_campaign_message` with `include: ["campaign-variations"]` (the variation's
  `definition.details.template_id`, channel, subject), then `get_email_template`.
- `get_email_template` returns two usable things. `screenshot_url` is Klaviyo's
  own thumbnail: a presigned S3 link, 800×1000 px, the top of the email only,
  expiring within a day — download it at once. `html` is the full compiled
  template; rendering it locally with Playwright (`--no-sandbox`, proxy taken
  from `HTTPS_PROXY`) gives a full-page PNG, and the image hosts
  (`cdn.klaviyomail.com`, `d3k81ch9hvuctc.cloudfront.net`, `cdn.shopify.com`)
  loaded through the session proxy.
- The HTML is the template as it is **now**. Templates are reused across sends,
  so compare the template's `updated` with the message's `send_time` before
  calling a screenshot "the email they sent".
- Template tags (`{% unsubscribe_link %}`, product blocks) are unresolved in raw
  `html`. `render_email_template` resolves them but is rate-limited (3/s, 60/min).

Notes from exercising the template reads:

- `list_email_templates` caps `page_size` at 10 and omits DnD definitions unless
  `additional_fields_template: ["definition"]` is passed.
- `fields_template` accepts `definition.styles` on its own. Pulling just the
  token layer across every template is cheap; pulling `definition.body.sections`
  is not — a single content-heavy template runs to thousands of lines.
- An empty result is a finding. `get_brand_colors` returned `[]` for Blessed
  Botanicals, which is what established that the brand library is unpopulated.
- `get_catalog_items` returned `[]` for Blessed Botanicals on 2026-10-12. The
  Shopify-integrated catalog is not readable through that endpoint, so native
  `product` blocks cannot be verified by an agent. Product features are built as
  image + text + button with Shopify CDN image URLs.
- `get_segments` returns a segment's full `definition` when asked for it. Read
  the definition, not the name — the "Interested in…" segments cap at ≤3 orders
  all-time, which excludes repeat buyers of the category.
- The Shopify MCP connector resolves to a single store from its token. Confirm
  the store domain with `get-shop-info` before trusting any read.

## Pending

Not verified. Listed because workflows reference them, **not** because they work.

| Action | Kind | Blocker |
|---|---|---|
| Read profiles | read | Unexercised |
| Create a DnD email template | **create** | Unexercised; needs `agent_access: draft` |
| Upload an image from a URL | **create** | Unexercised; needs `agent_access: draft` |
| Create a campaign draft | **create** | Unexercised; also needs an authorization decision |
| Assign a template to a campaign message | **update** | Unexercised |
| Schedule or send a campaign | **publish** | Unexercised; requires explicit human authorization — see `access-policy.md` |
| Create or update a flow | **update** | Unexercised |
| Any capability for Exzell Pharma, Something Borrowed Blooms, Bad Boy Mower Parts | — | **No connector exists** |

## Connector coverage

Three of six accounts in the registry have no connector. Any workflow that reads
live data runs for Blessed Botanicals, Lazy Leaf and Makeup By Mario only. Check
`accounts/registry.yml` before promising analysis, reporting, or live QA.

Connectors are also present for accounts **not** in this registry (Celtic Sea Salt,
HigherDOSE, Luxury of Watches, Pipeliners Cloud, Power Planter). They are out of
scope for this repository. Presence of a connector is not authority to use it.

## When a tool fails or is missing

1. Say so plainly. Do not substitute an inferred or remembered number.
2. Record the failure and date here.
3. If an account has no connector, state that the analysis cannot be run — an empty
   result is a finding, not an outage to work around.
