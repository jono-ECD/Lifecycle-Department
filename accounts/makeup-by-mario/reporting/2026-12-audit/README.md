# Klaviyo account audit — December 2026 (first run of the skill)

Produced with `skills/marketing-strategy/klaviyo-account-audit` on 2026-12-08,
read-only, from the `Klaviyo` connector (account verified against
`accounts/registry.yml`). Nothing was changed in the account. Nothing has been
shared with the prospect.

| Deliverable | Where | State |
|---|---|---|
| Dashboard artifact "DRAFT – Makeup By Mario: the customer journey" | https://claude.ai/artifact/3VNvMwtbvRdFwQtQN4sSY3 (private to the author) | draft; `[STRATEGIST]` placeholders on pricing, debrief date |
| Narrative doc "INTERNAL – Makeup By Mario: audit narrative" | https://claude.ai/artifact/YJnMt1fKTNiHJMibGqVNHY (private) | sales call notes, chapter story, questions, caveats, ledger |
| Numbers ledger | [`ledger.md`](ledger.md) | every figure with tool and window |
| Dashboard page and script | [`dashboard/`](dashboard/) | the `index.html`, `app.js` and `fonts.css` written to the artifact store; `style.css` and `base.js` are the skill's assets |
| Datasets | [`data/`](data/) | the files uploaded to the artifact (facts, monthly, daily, tracking, flows, welcome, audiences, top_campaigns, creatives, and the twelve-month extension: flows_12m, campaigns_monthly, top_campaigns_12m) |
| Campaign creatives | [`creatives/`](creatives/) | five 800×1000 Klaviyo template thumbnails, captured 2026-12-08 (see `data/creatives.json` for send time, template id and template updated time) |

## QA pass (2026-12-08)

A fresh agent reviewed the artifact after the twelve-month extension. Its
blocker: the 30-day campaign report had been grouped by included audience and
summed, overcounting recipients and revenue (a 2.7M send in a 965K-profile
account). Re-pulled per campaign and channel: 40 campaigns, 11.55M recipients,
$774K, open 44.1%, click 0.53%. Also fixed: nested non-purchaser tiers no longer
summed as one volume; daily chart share axis; live-plus-draft rows no longer
greyed; seven prose claims the data contradicted; two framing lines; window
labels on the opportunity cards. Left as nits: tab panels lack role=tabpanel;
welcome chart axis thins at 400 px.

## Window and method

Standard window Nov 8 – Dec 7, 2026 (30 complete days, account timezone
US/Eastern). Prior window Oct 9 – Nov 7; pre-sale baseline Oct 9 – Nov 20; sale
window Nov 21 – Dec 1. Flows: 90 days to Dec 7. Monthly: Dec 2025 – Nov 2026. Twelve-month
extension: flow and campaign reports Dec 8, 2025 – Dec 7, 2026, shown on the
page as a 90-day / twelve-month switch on the automations table and the top
campaigns, a monthly cadence chart, and a year-against-window card.
Headline share = Placed Order sum by `$attributed_channel` (email + SMS rows) ÷
Placed Order sum, both by event time. Campaign and flow report revenue is by
send date and is not comparable to the headline.

## Headline

Attributed share 20.7% in the window ($1.16M of $5.59M), 14.4% before the sale,
22.4% over twelve months. Gap to 30% in a normal month ≈ $289K; in the sale
window alone $520K.

## Top findings

1. Non-purchaser engaged tiers (180–365 days) took 9.6M emails for $264K
   ($0.03 per email); loyalty and RFM audiences return $0.23–0.40.
2. Welcome series is 63% of flow revenue; post-purchase ($0.10 per recipient),
   win-back ($1,299 from 176,991 messages) and replenishment are quiet; cross-sell,
   Recharge and loyalty reminder flows sit in draft.
3. Ground migration unfinished: welcome, cart, checkout and browse live twice
   since Nov 17–25; three checkout sources (Ground 1.8× Shopify); one checkout
   message bounces 7.8%.
4. SMS under-built: $51K in the window, net +2,510 subscribers in a year.
5. List at 99.5% of plan cap; sunset flow in draft.
6. Creatives are image-only stacks on cloned, unnamed templates with
   myshopify.com links; campaign click 0.68% vs 1.2% benchmark.

## Open items

- `[VERIFY]` headline share against the Klaviyo dashboard attributed %.
- `[VERIFY]` Deliverability Hub score (not in the API).
- `[STRATEGIST]` tier names, prices, inclusions; debrief date.
- No Shopify connector for this account, so chapters 02 and 03 use Klaviyo
  data only (no customer-type, session or traffic datasets).
- Account owner unassigned in the registry; assign before any delivery work.
