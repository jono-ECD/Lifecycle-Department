# Klaviyo Account Audit

- ID: `marketing-strategy.klaviyo-account-audit`
- Owner: _unassigned_
- Status: draft
- Version: 0.1.2
- Last reviewed: 2026-12-08

## Purpose

Turn a brand's live Klaviyo data (and Shopify data where a connector exists) into
a client-facing audit told in the order the customer lives it: how the business
earns, who is in the database, how people arrive, what happens after they join,
how campaigns land, where the upside is, and what ECD proposes. The deliverable
is a brand-personalised **dashboard artifact** (a scroll story of charts and
figures, every number marked to its source) with the brand's own campaign
creatives captured from Klaviyo, plus a **narrative doc** the strategist talks
from. Use it for "audit", "account audit", "prospect audit", or "audit their
Klaviyo".

This is the artifact-first sibling of the plugin skill `klaviyo-audit`, which
produces a Google Slides deck and a Doc brief. Both share the data-pull method,
benchmarks and read-only limits written here. Use the plugin when a slide deck is
explicitly what the strategist needs; use this skill otherwise. The reference
deliverables are the MAC Collection and Party Expert audits (December 2026), see
"Examples and references".

Do not use it to build campaigns or flows, to audit an SMS platform such as
Attentive (`execution.sms-flow-audit`), or to score a call recording.

## Required inputs

| Input | Source | If missing |
|---|---|---|
| Account slug, resolved in `accounts/registry.yml`, with a wired `klaviyo_mcp` connector | Registry | Stop. Add the registry entry and account folder first (`accounts/README.md`, "Adding an account"). No connector means the audit cannot be run; say so. |
| Identity confirmation: `get_account_details` organization name and domain match the brand | Stage 0 of this skill | Stop and tell the strategist which account the connector actually reaches. Never continue on a guess. |
| Data window: the last 30 complete days ending yesterday in the account's timezone, the 30 days before, 90 days for flows, 12 months by month for trend | Fixed by this skill | Use the fixed windows. Change them only if the strategist asks, and write the change in the ledger. |
| Discovery notes: call date, attendees, the brand's model (in-store share, seasonality, B2B), goals, anything the client believes about email | Strategist | Proceed without them; the audit then has no "what the client believes" line and the questions-to-expect section is thinner. Say so. |
| ECD cover logo and the audit visual system | `dashboard-blueprint.md` (copies the logo asset from the reference audit) | Build without the logo and flag it. Never substitute another brand's asset. |
| Pricing, packages and the proposal tiers | Strategist | Leave `[STRATEGIST: confirm]` placeholders. Never invent a price. |
| Shopify connector (optional) | Registry / session | Run the Klaviyo-only version: the "picture" chapter uses Klaviyo-recorded revenue and says so; the database chapter uses profiles, not customers. |

## Instructions

Work through the stages in order. Keep a **numbers ledger** from Stage 1 on:
every figure that will appear anywhere, its value, the tool, the exact date
range and a note. A figure that is not in the ledger does not go in the
deliverable. When a pull fails or returns nothing, log `not available: <reason>`
and move on; an empty result is a finding, never a gap to fill by inference.

### Stage 0 — Confirm the account (gate)

1. Resolve the slug in `accounts/registry.yml`. Check `agent_access` is at least
   `read_only` and `klaviyo_mcp` names a connector in the session.
2. Call `get_account_details` on that connector. Compare organization name and
   website domain with the brand. A mismatch stops the run.
3. Record the account's timezone and currency. Every date and figure uses them.
4. Read `accounts/<slug>/context/` for anything already captured. The audit
   never contradicts captured context silently; it updates it (Stage 6).

### Stage 1 — Pull the data

Fixed methods, so two runs on the same account give the same numbers.

1. **Metrics.** `get_metrics`. Note the Placed Order metric id and the
   integrations present. Two Placed Order or Started Checkout metrics from
   different sources is a tracking or migration signal; check which receives
   events with `query_metric_aggregates` (count by week, 90 days).
2. **Revenue picture.** `query_metric_aggregates` on Placed Order:
   - `sum_value`, no grouping, for each window (30 days, prior 30, 12 months by
     month). This is the revenue Klaviyo records.
   - the same, grouped by `$attributed_channel`. Attributed revenue is the sum of
     rows with a channel (email, SMS, push); unattributed rows are excluded.
   - share = attributed ÷ recorded, by month. Mark the headline share
     `[VERIFY: matches the Klaviyo dashboard]`.
   - With Shopify connected, also pull total sales by channel by month (online
     store, point of sale, other). Then the chapter can say what share of the
     *business* is online, which is what makes in-store brands read differently.
   Numerator and denominator both use event time. Never swap in flow or campaign
   report totals for the headline: they use send dates and paginate.
3. **Database.** `get_billing_usage` (active profiles against plan cap),
   `get_lists` with sizes, `get_segments` with definitions (look for engaged
   tiers, VIP, RFM, predictive, interest segments, and whether any send uses
   them). With Shopify: customers by order count and by recency, buyers against
   email-subscribed buyers. Mark the unreachable share.
4. **Arriving.** `get_forms` then `query_form_values` for live forms (views,
   submits, rate). `query_metric_aggregates` on Subscribed to Email Marketing and
   Unsubscribed, unique profiles by month, for list growth. With Shopify:
   sessions, cart adds, checkouts by day for the last month and by tagged
   source.
5. **The journey.** `get_flows` (name, status, trigger, created, updated; all
   pages; archived excluded). `get_flow_report` for 30 and 90 days with
   `recipients, open_rate, click_rate, unsubscribe_rate, bounce_rate,
   spam_complaint_rate, conversions` and `conversion_value,
   revenue_per_recipient`, grouped by flow id and channel; by flow message id
   for the welcome series and any outlier. If the report has more pages than you
   can fetch, say so and limit per-flow claims to flows you have data for.
   Then the same report for the trailing twelve months (the `timeframe` takes
   up to a year): it shows which drafts earned money while they were live and
   which retired copies the rebuilds replaced. Join its rows to the `get_flows`
   status; a flow that appears in the year but not the 90 days needs its status
   looked up by name (`contains(name,"…")`), never guessed.
6. **Campaigns.** `get_campaign_report` for the 30 and 90 day windows, same
   statistics, grouped by campaign id and channel: that is where counts, send
   sizes, revenue and weighted rates come from. Audience rows (`group_name` or
   `group_by_audience`) overlap, since one profile sits in several included
   audiences and nested tiers contain each other, so they are read per audience
   for reuse and return and **never summed** into a total. A send larger than the
   account's active profiles is the tell. Note count per channel, audience
   reuse, exclusions, largest and typical recipient counts, and the top campaigns
   by attributed revenue. Then the trailing twelve months grouped by
   campaign id and channel (no audience grouping; one call is usually one
   page): cadence by send month, weighted rates for the year, and the top sends
   of the year. The twelve-month view is a labelled extension, never the
   headline: the page shows it as a switch beside the 90-day table and the top
   campaigns, a cadence chart, and a year-against-window card.
7. **Deliverability.** Weighted rates from the campaign and flow reports. The
   Deliverability Hub score is not in the API: ask the strategist or mark
   `[VERIFY]`.

**Uplift formula:** `monthly uplift = (target share × recorded revenue for the
30 days) − current attributed revenue`, at 30% and 35%, annualised ×12. Off-peak
windows get a seasonality note with last year's peak month if available.

### Stage 2 — Capture campaign creatives

The audit shows the brand its own emails. Pick the campaigns the story needs:
the top three to five by attributed revenue in the window, plus any that
illustrate a finding (a weak click rate, a strong theme, a resend). Sent
campaigns only, unless the strategist asks for drafts.

For each campaign:

1. `get_campaigns` gives the campaign message id (`include:
   ["campaign-messages"]`, filter `equals(archived,false)`).
2. `get_campaign_message` with `include: ["campaign-variations"]` gives the
   variation's `definition.details`: channel, subject, preview text and
   `template_id`. SMS variations have a body, not a template; quote the body
   instead of screenshotting.
3. `get_email_template` with `fields_template: ["name", "updated",
   "screenshot_url"]` first. Ask for `html` only when the full render is needed,
   one template per call, and save it to disk straight away: each template's
   `html` comes back inline at about 30 KB, so five templates requested together
   cost more context than the rest of the audit.
4. Capture, one of two routes, and write which in the ledger:
   - **Quick:** download `screenshot_url` with curl at once. It is Klaviyo's own
     thumbnail, 800×1000 px, the top of the email, and the presigned link
     expires within a day. Good for a campaign grid, and enough for the first
     pass of most audits.
   - **Full:** save `html` to a file and run `render-email.js` (in this folder)
     for a full-page PNG. Use it when the point is the whole email (creative
     overhaul, journey emails). The script prints any image that failed to load;
     a capture with broken images is not used.
5. Compare the template's `updated` with the message's `send_time`. Templates
   are reused: a later edit means the capture is the template as it is now, not
   the email as it went out. Caption it that way or leave it out.
6. Upload with `upload_asset` to the audit artifact and record each capture in
   the `creatives` dataset: campaign name, send time, channel, subject, template
   id, template updated, route, capture time, asset url.

Template tags such as `{% unsubscribe_link %}` are unresolved in raw `html`.
That is fine for a screenshot of the design. Only when a block renders wrong
without context use `render_email_template` (rate-limited: 3/s, 60/min). Never
render with a real customer's data.

### Stage 3 — Analyse and rank, in journey order

Read the ledger against the benchmarks below and write one finding per chapter
before any chart. The chapters, in the customer's order:

| Chapter | Question it answers | Typical finding |
|---|---|---|
| The picture | How much does the business earn, where, and what does email get credit for? | Attributed share against the healthy range; why Klaviyo and the store disagree; dollar upside at 30% and 35%. |
| Your database | Who is on record, who can be reached, how recently they bought? | Unreachable buyers, a silent majority, plan cap against people mailed. |
| Arriving | How do people enter the list, and what does the sign-up path convert? | Form rate, list growth trend, most sign-ups via purchase. |
| The journey | What happens after someone joins or buys? | Lifecycle coverage table (welcome, abandonment, post-purchase, repeat, win-back, sunset, VIP); flows live in Draft or Manual; single-message flows. |
| Campaigns | How does each audience respond, and what does each theme earn? | Opens strong, clicks weak; same broad segment every send; the list that is a clue. |
| The upside | The four to six places money is already close. | Each tied to a chapter's evidence, with a fix. |
| From findings to a plan | What ECD would do, in phases, with the strategist's packages. | Placeholders for price. |

Rank the upside by revenue impact, then by speed of fix. Four to six items; six
sharp findings persuade more than thirty minor ones. Frame everything as
opportunity: their team built what exists. "Built and waiting in Draft", never
"broken" or "neglected". A real risk (a 5% bounce rate) is stated with its fix.

### Stage 4 — Build the dashboard artifact

Follow `dashboard-blueprint.md` in this folder: it fixes the chapter ids, the
dataset ids and schemas, the marks, the visual system and the cover. Then:

1. Create the artifact from the Data (dashboard) type, titled
   `DRAFT – <Brand>: the customer journey`. Private; the strategist shares it.
2. Write every dataset as a **fixed file** (`fixed: true`, with `updated.at` and
   `updated.by`) built from the ledger. Readers outside the organisation see no
   live queries, so an audit never uses live sources.
3. Upload the creatives (Stage 2) and the ECD logo.
4. Write the page and the script. Every figure, chart and table carries its
   `data-source` and `data-field` (and `data-where` or `data-row`) so a reader
   can trace it. A number worked out on the page is a `dash.calc`, never a
   constant.
5. Read `data/users/me/check` and `runs` until the page passes. Fix what your
   own run confirms.

Personalisation means the brand's data, its model told in its own terms (a store
business reads differently from a DTC one), its creatives, its name, and the
proposal built on its findings. The visual system stays ECD's so every audit
reads as one family; the brand's look comes through its screenshots.

### Stage 5 — Write the narrative doc

A Claude Doc titled `INTERNAL – <Brand>: audit narrative`. It is the
strategist's script, never shared with the client. Structure:

1. **The short version:** the business in one sentence, the three findings that
   carry the audit (with numbers), the recommendation.
2. **One chapter per dashboard chapter**, each with the story in prose, an
   **Evidence** table (figure, value, where it comes from) and **Questions to
   expect** with answers in spoken language.
3. **Sales call notes** (one page): open on the dollar gap; three findings to
   say out loud (number → root cause → fix, one marked as showable live);
   questions to ask (budget, decision-maker, timeline, two or three discovery
   questions the data raised); two or three objections with data-backed answers;
   the recommendation and the price said out loud (`[STRATEGIST: price]`); a
   dated close booked on the call. Never end on "we'll send the deck".
4. **Numbers ledger** as the appendix.

### Stage 6 — Self-check and hand-off

- [ ] Account name and domain matched the brand; timezone and currency used
      throughout.
- [ ] Every figure in the artifact and the doc is in the ledger with tool and
      exact date range; the page's `runs` lists no mark that disagrees.
- [ ] A fresh agent has QA'd the artifact against the blueprint's section 7 list
      (bindings, numbers against the ledger, window labels, rendering at 1200
      and 400 px, framing, placeholders, leaks) and its findings are fixed or
      recorded in the README.
- [ ] Headline share computed with the fixed method and marked for dashboard
      check.
- [ ] Every creative in the page is in the `creatives` dataset with its route
      and template-updated caveat where one applies.
- [ ] No other client's name, numbers, assets or details appear anywhere.
- [ ] Price and package content is placeholders or the strategist's own input.
- [ ] Framing is opportunity-led; risks come with a fix.
- [ ] Both deliverables are private and titled DRAFT / INTERNAL. Nothing was
      shared, sent, or changed in Klaviyo.
- [ ] Recorded under the account: `accounts/<slug>/reporting/YYYY-MM-audit/`
      holds `README.md` (artifact and doc links, data windows, what was pulled,
      what was not available) and `ledger.md`. Updated
      `accounts/<slug>/context/business.md` with what the audit established,
      dated.

Hand over with: both links, the headline (current share → target and the monthly
upside), the upside items in one line each, the opener and close from the call
notes, every `[VERIFY]` and `[STRATEGIST]` placeholder, assumptions, and the
reminder that the deliverables stay drafts until the strategist approves and
shares them.

## Output

| Deliverable | Format | Destination |
|---|---|---|
| Audit dashboard | Artifact of the Data (dashboard) type, fixed datasets, creatives as assets | The strategist's artifacts, private, `DRAFT –` title |
| Audit narrative | Claude Doc | Private, `INTERNAL –` title |
| Record | `README.md` and `ledger.md` | `accounts/<slug>/reporting/YYYY-MM-audit/` |
| Context update | Dated additions to `context/business.md` | `accounts/<slug>/context/` |

## Quality checks

- Each chapter opens with one finding in a sentence a client would repeat.
- The headline revenue share and its dollar upside appear in the picture
  chapter, the upside chapter and the call notes, and agree.
- The lifecycle coverage table has a status and one fact for every row.
- At least three brand creatives appear, each captioned with its send date and
  attributed revenue, each in the `creatives` dataset.
- Tooltips work on every chart that plots values; the page reads at 400 px.
- A reviewer can trace any figure on the page to its ledger row without asking.
- `python3 scripts/sync.py --check` passes after the account record is added.

## Tools and action boundaries

**Read-only in Klaviyo and Shopify.** Only get, query, report and render tools.
Nothing is created, updated, paused or sent in the client's account, including
drafts, whatever the account's `agent_access` says. `render_email_template`
modifies nothing. Local rendering runs Playwright in the sandbox with
`--no-sandbox` and the session proxy; it reaches only the image hosts the
template names.

Verified capabilities are listed in `integrations/mcp/tool-map.md`. A connector
being present is not evidence a tool works; when a pull fails, record it there
and in the ledger.

Never share, email, post or change permissions on the deliverables. Never embed a
customer's name, email, order or any profile-level record. Never render a
template with real profile context.

## Account customization

What varies by account: which chapters carry weight (an in-store brand leads
with the attribution gap and reachability; a DTC brand with flows and
segmentation), whether Shopify data is available, the packages proposed, and
the brand terms used in copy. What never varies: the fixed data methods, the
benchmarks, the chapter order, the marks, the read-only limit, the DRAFT and
INTERNAL titling, and the ledger.

Account facts learned during the audit go to `accounts/<slug>/context/`, dated.
They never justify a local copy of this skill.

## Dependencies

- Feeds `marketing-strategy.retention-strategy`,
  `marketing-strategy.customer-persona` (the "customer types" reading is a first
  draft for it) and `marketing-strategy.account-growth-analysis`.
- Uses `accounts/registry.yml`, `integrations/mcp/tool-map.md`,
  `integrations/mcp/access-policy.md`.
- Shares its data method and benchmarks with the plugin skill `klaviyo-audit`;
  when the benchmarks change, change both.
- Supporting files in this folder: `dashboard-blueprint.md`, `render-email.js`.

## Benchmarks

Owner: update as ECD standards change, in step with the plugin skill.

| Metric | Healthy | Flag |
|---|---|---|
| Klaviyo-attributed share of recorded revenue | 25–45%; realistic target 30–35% | Below 25% is the headline; near the bottom of the range is still upside |
| Email open rate | 35%+ (inflated by Apple MPP; do not over-praise) | — |
| Campaign click rate | 1.20%+ | Below 0.8% is poor |
| Bounce rate | Below 0.5% | Above 1% at the edge; any message above 5% is a risk |
| Campaign unsubscribe rate | Below 0.3% | 0.3–0.5% at the edge |
| Flow unsubscribe rate | Below 1% | Above 1.5% worth tuning |
| Spam complaint rate | Below 0.01% | Above 0.05% at the edge; 0.1%+ is a Gmail/Yahoo risk |
| Billed profiles against typical send | Most of the list gets mailed | A large gap or nearing the cap means right-sizing |
| Sign-up form rate | Several percent of views with a clear offer and imagery | Under 1% is the first thing to fix |

## Examples and references

Reference deliverables, built by the department in December 2026 and used as the
model for this skill. They are real client work: read them for structure and
tone, never reuse their numbers, names or assets in another account.

- MAC Collection: Klaviyo Account Audit (dashboard) and MAC Collection: Klaviyo
  Audit Narrative (doc): an in-store-led brand, Shopify and Klaviyo combined,
  seven chapters, four customer types, five plays.
- Party Expert: Klaviyo Account Audit (dashboard) and the audit-call narrative
  script: a seasonal brand with a large silent database, first-16-weeks cohort
  view, French and English campaign split, phased proposal.
- First run of this skill: Makeup By Mario, December 2026, recorded under
  `accounts/makeup-by-mario/reporting/2026-12-audit/`.

## Change history

| Version | Date | Change |
|---|---|---|
| 0.1.0 | 2026-12-08 | Created from the MAC Collection and Party Expert audits and the `klaviyo-audit` plugin skill's data method. Added campaign creative capture (Stage 2) and the dashboard blueprint. |
| 0.1.2 | 2026-12-08 | Campaign totals come from the per-campaign grouping; audience rows are never summed (found by the QA pass on the first run). Twelve-month extension of the flow and campaign reports (Stage 1 steps 5 and 6; blueprint datasets `flows_12m`, `campaigns_monthly`, `top_campaigns_12m` and the window switch). Stage 6: a fresh agent QAs the artifact before hand-off. |
| 0.1.1 | 2026-12-08 | First run on Makeup By Mario (`accounts/makeup-by-mario/reporting/2026-12-audit/`). Stage 2: request `screenshot_url` before `html`. Blueprint: fonts served as assets, `funnel_totals` calc moved out of `base.js`, local harness for checking draws before anyone opens the page. |
