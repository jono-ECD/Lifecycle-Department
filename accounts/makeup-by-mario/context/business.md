# Business — Makeup By Mario

_Status: partly captured from the Klaviyo account on 2026-12-08 (audit first run). Sections without a date are not yet captured._

What the business actually is: model, revenue mix, seasonality, scale,
and the commercial context lifecycle work operates inside.

## Model
_e.g. DTC ecommerce, subscription, wholesale mix_

- DTC makeup brand on Shopify (makeupbymario.com); Recharge subscriptions present (6 Recharge metrics in Klaviyo; subscriber flows in draft); Yotpo loyalty (Rewards by Mario) live; Junip reviews; Octane AI quiz; Triple Whale and Meta Ads integrations. Source: Klaviyo `get_metrics`, `get_flows`, 2026-12-08.

## Revenue and seasonality
_Peak periods, dead periods, what a normal month looks like._

- Klaviyo recorded $22.4M of orders Dec 2025 – Nov 2026 (291,138 orders, AOV $76.87). Peaks: November 2026 $5.57M (BFCM; Black Friday Nov 27 alone $669K) and March 2026 $3.77M; a normal month is $0.9–1.5M. Attributed (email + SMS) share 22.4% over the year, 35.1% in February, 16.6% in August–September. Source: `query_metric_aggregates` on Placed Order, account timezone, 2026-12-08. See `reporting/2026-12-audit/ledger.md`.

## Platform stack
_Store platform, ESP, subscription tool, reviews, helpdesk._

- Shopify; Klaviyo (email + SMS; 965,059 active profiles of a 970,000 cap on 2026-12-08); Recharge; Yotpo loyalty; Junip reviews; Octane AI; Triple Whale; a custom API integration tagged "Ground" that re-sends Shopify events (checkout, cart, browse) and whose flow rebuilds went live Nov 17–25, 2026 beside the originals. Source: Klaviyo, 2026-12-08.

## Commercial constraints
_Margin pressure, inventory limits, fulfilment constraints that shape what we can promote._

## Key contacts
| Role | Name | Approves |
|---|---|---|
