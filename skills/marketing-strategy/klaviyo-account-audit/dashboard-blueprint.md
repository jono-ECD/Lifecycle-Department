# Dashboard blueprint

How the audit dashboard is built, so every audit reads as one family and a
teammate can rebuild one without the reference artifacts. The page is an
artifact of the **Data (dashboard)** type: datasets and files live in its store,
written with the artifact DB tools. Read the type's own instructions
(`describe_type`) before the first build in a session; this file adds the
audit-specific conventions on top of them.

## 1. Create the artifact

`create_from_type` with the Data type, title `DRAFT – <Brand>: the customer
journey`. It starts private. Then write, in this order:

| Store path | Content |
|---|---|
| `dash/meta` | `{title}` |
| `datasets/<id>` | One document per dataset below, every one `fixed: true` with `updated: {at, by}` |
| `files/fonts.css`, `files/style.css`, `files/base.js` | `style.css` and `base.js` verbatim from `assets/`; `fonts.css` built from the uploaded font assets (section 1 below) |
| `files/index.html` | The page, opening with `<meta name="dash-one-writer">` and the two stylesheet links, wrapped in `<div class="au" id="au">` |
| `files/app.js` | This audit's charts; loaded after `base.js` |

Data files (CSV or JSON) are uploaded with `upload_asset` and referenced by their
`/_blob/<id>` url in `source`. Creatives and the logo are uploaded the same way.
The ECD cover logo is copied from the MAC Collection reference audit with
`copy_asset` (asset id `d92abc26debfeb6136d74ba8f84218e8`); if that copy is
refused, ask the strategist for the logo file and upload it.

A store document holds at most 256 KB, but one `db_write` call is capped at 64 KB
of arguments, so the 110 KB `fonts.css` cannot be written as it is. Upload the
three woff2 files from `assets/fonts/` with `upload_asset` and write a `fonts.css`
whose `@font-face` rules point at their `/_blob/<id>` urls (about 1 KB). The
page's own `index.html` and `app.js` must each stay under 64 KB as well.

## 2. Chapters

Fixed ids, fixed order, one `<section class="au-sec" id="…">` each, with the
nav buttons' `data-go` matching. Numbered eyebrows (`01 · The picture`).

| # | id | Nav label | Opens with |
|---|---|---|---|
| 01 | `picture` | The picture | Four KPI tiles: revenue, the share that matters for this brand (in-store, or online), attributed revenue, attributed share. Then monthly revenue by channel and the attributed-share line. |
| 02 | `database` | Your database | Profiles against buyers, reachability, recency; customer types where Shopify allows them. |
| 03 | `arriving` | Arriving | Sign-up sources, list growth by month, the form's rate, time to first order where known. |
| 04 | `journey` | The journey | Stage steps (sign-up, welcome, browse and cart, after purchase, between purchases, drifting away), one panel each, then "every automation at a glance" table. |
| 05 | `campaigns` | Campaigns | Results by audience, theme or channel; top sends with creatives. |
| 06 | `upside` | The upside | Four to six opportunity cards (`<details class="au-card au-opp">`), filterable. |
| 07 | `proposal` | From findings to a plan | Recap, phases, tiers with `[STRATEGIST]` placeholders, the recommendation. |

A brand may need a chapter renamed in its own words (MAC Collection used "On
the site" for 03). The id does not change.

## 3. Datasets

Ids are fixed so the page scripts transfer. Columns are the minimum; add what the
story needs. Every numeric column is a number in the file; display strings get a
`_d` twin (the reference audits ship `recipients` and `recipients_d`).

| id | Title | Format | Columns |
|---|---|---|---|
| `facts` | Headline figures | json rows | `key`, `value`, `display`, `label`, `source` (tool, range). Every single figure on the page is a row here, drawn with `data-draw="fact" data-key="…"`. |
| `monthly` | Monthly revenue and email activity | csv | `month` (YYYY-MM), `total`, `online`, `pos`, `kl_total`, `kl_email`, `kl_sms`, `share`, `subs`, `unsubscribes`, `forms` |
| `flows` | Automations, last 90 days | json rows | `flow`, `status`, `channel`, `trigger`, `recipients`, `open_rate`, `click_rate`, `buyers`, `revenue`, plus `_d` twins |
| `welcome` | Welcome series by email | csv | `email`, `recipients`, `open_rate`, `click_rate`, `revenue` |
| `audiences` | Campaign results by audience | csv | `audience`, `sends`, `recipients`, `open_rate`, `click_rate`, `revenue` |
| `top_campaigns` | Top campaigns in the window | csv | `rank`, `campaign`, `sent`, `audience`, `recipients`, `open_rate`, `click_rate`, `revenue`, `creative` (id into `creatives`, or empty) |
| `flows_12m` | Automations, twelve months | json rows | same columns as `flows`; status from `get_flows` on the pull date. Shown through a `.au-seg` switch (`data-set="flowWin"`, values `90` / `12m`) on the automations table; the `<tbody>` lists both ids in `data-source` |
| `campaigns_monthly` | Campaign cadence by month | csv | `month`, `email`, `sms` (counts), `recipients`, `revenue`, `email_recipients`, `open_rate`, `click_rate`, `unsub_rate`, `bounce_rate`, `spam_rate` (email, recipient-weighted). Drawn by `cadenceChart`: stacked send counts with the click line against the 1.2% benchmark; say which months are partial |
| `top_campaigns_12m` | Top campaigns, twelve months | csv | `rank`, `campaign`, `sent` (YYYY-MM-DD), `channel`, `recipients`, `open_rate`, `click_rate`, `buyers`, `revenue`, `rpr`; no `creative` column. Switch `campWin` (`30` / `12m`) on the top list |
| `creatives` | Campaign creatives captured from Klaviyo | json rows | `id`, `campaign`, `sent_at`, `channel`, `subject`, `template_id`, `template_updated`, `route` (`thumbnail` or `render`), `captured_at`, `url` (`/_blob/…`), `revenue` |
| `lists` | List and segment sizes | csv | `name`, `kind`, `count`, `used_by_sends` |
| `customers` (Shopify) | Customers by order count and recency | csv | `bucket`, `kind` (`orders` or `recency`), `customers` |
| `sessions_daily` (Shopify) | Daily sessions and funnel | csv | `day`, `sessions`, `cart`, `checkout`, `orders` |
| `traffic` (Shopify) | Sessions by tagged source | csv | `source`, `sessions`, `cart`, `checkouts` |
| `personas` (Shopify) | Customer types | json rows | `persona`, `customers`, `revenue`, `aov`, `orders`, `defined_by` |
| `weeks` (optional) | First 16 weeks after sign-up | csv | `week`, `received`, `opened`, `clicked`, `bought` |

Dataset `description` says the window and the pull ("Klaviyo campaign report,
Sep 2 to Nov 30, 2026, grouped by audience"); `updated.by` names the pull date.

## 4. Marks

- A figure: `<b data-draw="fact" data-key="total_sales" data-source="facts" data-field="display" data-where="key=total_sales">—</b>`. Add `data-count` on KPI tiles for the count-up.
- A chart: the plot container carries `data-draw="<id>" data-source="<dataset>"` (several ids separated by spaces) and an `aria-label` that says what it shows. Add `data-anim` to play its entrance once seen.
- A table: `data-source` once on the `<tbody>`.
- A number worked out on the page (a share, a total of daily rows) is a `dash.calc` with named parameters, and is marked by its calc id.
- Every chart that plots values has the tooltip from `AU.frame`; `AU.hover` for lines, per-mark listeners for bars.

## 5. Page components (from `style.css`)

| Need | Markup |
|---|---|
| Cover | `<header class="au-hero" id="cover">` with `img.au-logo`, `span.au-tag` ("Klaviyo account audit"), `h1` (`<Brand>: the customer <em>journey</em>`), a one-paragraph promise, `div.au-meta` (Prepared by ECD Digital Strategy · Month Year · Data through …) |
| Chapter nav | `<nav class="au-nav" id="nav">` with one `<button data-go="id">` per chapter |
| KPI tile | `div.au-card.au-kpi.rv` → `b[data-draw=fact]`, `span` (what it is), `small` (window · source) |
| Chart card | `div.au-card.au-chart.rv` → `div.au-head` (`h3`, optional `div.au-seg` toggle with `data-set`/`data-target`), `p`, `div.au-plot[data-draw]`, `div.au-leg` |
| Horizontal bars | `AU.hbar(el, [{label, value, text, sub, color}], play, {ref})` renders `.au-hb` rows; `ref` draws the benchmark line |
| Stage steps | `div.au-steps` of `button.au-step[data-stage]`, each with a matching `div.au-panel[data-panel]`; `button.au-next[data-next]` advances |
| Creative grid | `div.au-shots` of `img.au-shot` with `figcaption`-style `p.au-cap` (campaign · date · revenue); 2 per row |
| Automations table | `div.au-scroll > table.au-table` with `tbody[data-draw=flowsBody]`; `.au-pill.draft` for anything not live |
| Opportunity | `details.au-card.au-opp.rv.t-<tag>` → `summary` (`.n` number, `h3`, `p`, `.sig` chips) and `.body` (`h4` Evidence / The fix / Impact) |
| Proposal | `div.au-road` of `div.au-card.au-phase` (`.hi` for the recommended one); `div.au-tiers` of `div.au-card.au-tier` with `p.au-price` |
| Method note | `details.au-method` at the end of a chapter: how the figures were pulled |
| Footer | `footer.au-foot` with the logo and "Prepared for <Brand> · ECD Digital Strategy" |

Tokens: `--b #4B3AFF` (blue, primary), `--in #0F0FA3` (indigo, second series),
`--lav2 #D9D6FF` (third), `--fu #EF2B93` (fuchsia, the "upside" accent and
benchmark line), `#9A9AB0` (grey, fifth). Display face `ECD Display`, label face
`ECD Label`, body Arial. The chart helpers read these from `AU.C`.

## 6. The script

`app.js` declares calcs and loaders at top level, then one `dash.draw` per chart
id. Each draw reads its rows with `AU.rows(id)`, calls `AU.blank` when they are
missing, builds the frame with `AU.frame(el, height, margins)`, and attaches a
tooltip. Set `AU.onStage` to the chart ids inside stage panels so they redraw
when a panel opens. Everything two scripts share goes on `window.AU`.

The reference `app.js` files (MAC Collection, Party Expert) are the worked
examples for line, bar, grouped-bar, funnel and cohort charts. Lift the shapes,
not the numbers.

## 7. Checking

Before hand-off, spawn a fresh agent (general-purpose, no edits) to QA the
artifact with this brief: the slug and how to read `files/*` and `datasets/*`
(`db_list`, `db_get as_file`), the repo copies under the account folder, the
harness directory, and the checks in order: (1) every `data-key` exists in
facts, every `data-source` has a dataset, every `data-draw` a function, every
column a draw reads exists in each dataset of a toggle; (2) every figure in prose
and tiles agrees with its `value`, the ledger and the data, including ordering
and superlative claims; (3) window labels cannot be misread across the 30-day,
90-day and twelve-month views; (4) harness run, 400 px screenshot, both states of
every toggle, images load; (5) opportunity framing, placeholders only on pricing
and the debrief date, no other client, no credentials or personal data, no model
names; (6) alt text, aria on toggles and charts. It returns a ranked list with
evidence; fix blockers and should-fixes, record what was left in the README.

`check` and `runs` are written only while someone has the dashboard open. When
nobody does, nothing judges the page, so check it yourself before hand-over:

1. Cross-check the files against the data: every `data-key` in `index.html`
   exists in `facts.json`, every `data-source` names a dataset, every
   `data-draw` has a `dash.draw`, and every column a draw reads exists in its
   file. `node --check` both scripts.
2. Run the draws locally: `assets/harness/` holds a stub `dash` runtime and a
   Playwright runner that serve the page with `d3` from npm, open it at 1200 px
   and 400 px, click through every stage, and report console errors, blank marks
   and whether each creative loaded. Look at the screenshots.

After each write read `data/users/me/check` and `runs`. A mark that disagrees
with its cell, a dataset whose columns the script does not read, or a creative
whose `url` fails to load are the three common faults. Fix in the file, write
again, read again, until `check` passes.
