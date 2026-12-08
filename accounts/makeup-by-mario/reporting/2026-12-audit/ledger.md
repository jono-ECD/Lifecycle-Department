# Numbers ledger — Makeup By Mario Klaviyo audit (first run, 2026-12-08)

Account checked: Makeup By Mario, makeupbymario.com, Klaviyo `SvBFwt`, timezone US/Eastern, currency USD (get_account_details, 2026-12-08).
Standard window: **Nov 8 – Dec 7, 2026** (30 complete days ending yesterday). Prior window: Oct 9 – Nov 7. Flows: 90 days ending Dec 7. All event-time pulls use `timezone: America/New_York`.

| Figure | Value | Source | Window | Notes |
|---|---|---|---|---|
| Total store revenue (Placed Order `UZ47ck`, sum_value) | $5,588,560 | query_metric_aggregates, no grouping, daily | Nov 8–Dec 7 | 78,623 orders, AOV $71.08 |
| Email-attributed revenue | $1,104,964 | same, by $attributed_channel | Nov 8–Dec 7 | 9,998 orders, email AOV $110.52 |
| SMS-attributed revenue | $51,292 | same | Nov 8–Dec 7 | 609 orders |
| **Attributed share** | **20.7%** | attributed ÷ total | Nov 8–Dec 7 | [VERIFY: matches Klaviyo dashboard attributed %] |
| Prior 30d total / attributed / share | $1,774,080 / $264,985 / 14.9% | same method | Oct 9–Nov 7 | off-peak baseline |
| Baseline (pre-BFCM) share | 14.4% | same method | Oct 9–Nov 20 | 43 days, $2.65M store revenue |
| BFCM burst share | 24.0% | same method | Nov 21–Dec 1 | $4.10M store revenue in 11 days, $984K attributed |
| Peak day | Nov 27: $668,581 store, 18.1% attributed | daily series | — | |
| Uplift at 30% / 35% (current window) | +$520K / +$800K per 30 days | formula | Nov 8–Dec 7 | peak-inflated; use baseline too |
| Uplift at 30% / 35% (baseline window, per 30 days) | +$289K / +$382K | formula scaled 43→30 days | Oct 9–Nov 20 | |
| Trailing 12 months store revenue | $22,380,877 | monthly series | Dec 2025–Nov 2026 | 291,138 orders, AOV $76.87 |
| Trailing 12 months attributed | $5,021,743 (22.4%) | monthly by channel | Dec 2025–Nov 2026 | email $4.69M, SMS $328K |
| Best attributed month | Feb 2026, 35.1% | monthly | — | Jun 2026 27.9%; Aug–Sep 2026 16.6% |
| Active profiles | 965,059 of 970,000 plan cap (99.5%) | get_billing_usage `active_profiles` | at 2026-12-08 | |
| New email subscribers Nov 2026 | 47,769 | Subscribed to Email Marketing `SYEG9W` unique | Nov 2026 | 15,457 unsubscribes same month |
| New SMS subscribers by month | 2,003 … 2,662 (Nov) | `VnRMUF` unique | Dec 2025–Nov 2026 | Aug 2026 low of 581 |
| Flow revenue (90d, all flows, Klaviyo report) | $667,757 on 966,461 recipients | get_flow_report | Sep 9–Dec 7 | 146 message rows, 44 flow/channel groups; send-time based, not comparable to headline |
| Welcome Series (2025 ReVamp) email | $422,663, 178,996 recipients, RPR $2.36, open 51.2%, click 6.1%, unsub 0.84% | flow report | 90d | 63% of all flow revenue |
| Abandoned Checkout New (2025 ReVamp) email | $35,763, 32,507 recipients, bounce 3.39% (msg RuGexm 7.82% on 12,197) | flow report | 90d | bounce outlier |
| Post-Purchase email | $14,464 on 143,509 recipients, open 24.6%, RPR $0.10 | flow report | 90d | |
| Customer Winback (Ground) email | $1,299 on 176,991 recipients, RPR $0.01, click 0.15% | flow report | 90d | largest-volume lowest-yield flow |
| Campaigns sent | 40 (29 email, 11 SMS) | get_campaign_report | Nov 8–Dec 7 | 346 audience rows |
| Campaign revenue (report) | $2,673,394 (email $2.64M, SMS $32K) on 29.4M recipients | get_campaign_report | Nov 8–Dec 7 | send-time based |
| Email campaign weighted rates | open 46.1%, click 0.68%, unsub 0.15%, bounce 0.39%, spam 0.006% | recipient-weighted | Nov 8–Dec 7 | click below 1.2% benchmark |
| SMS campaign weighted rates | click 1.82%, unsub 0.31% | recipient-weighted | Nov 8–Dec 7 | 11 sends, 459K recipients |
| Largest email send | 2,712,403 (BFCM Day 9 AM); median 754,522; smallest 38,237 | campaign report | Nov 8–Dec 7 | |
| Top campaign | BFCM Day 1 AM, $418,240, 2.62M recipients, RPR $0.16 | campaign report | Nov 22 | |
| Loyalty Early Access Day 1 AM | $305,212 on 910,204, RPR $0.34, click 1.07% | campaign report | Nov 21 | best RPR of the big sends |
| Audience reuse | 90d Engaged Purchaser/Non-Purchaser in 25 of 40 campaigns; 180d/270d/30d tiers in 23 | campaign audiences | Nov 8–Dec 7 | |
| Exclusions | Re-Sellers in 40/40, Quebec 36, Fake Emails 32, MBM staff 29, Placed Order 7d 26 | campaign audiences | Nov 8–Dec 7 | consistent |
| Non-purchaser tiers | 180d NP 4.21M recipients → RPR $0.03; 270d NP 3.31M → $0.02; 365d NP 2.11M → $0.03 | per-audience email rows | Nov 8–Dec 7 | ~12M recipient-sends for $290K |
| Purchaser / loyalty tiers | RFM Champions RPR $0.40; Loyalty (Subscribed) $0.23; 180d P $0.24; 90d P $0.21 | per-audience email rows | Nov 8–Dec 7 | |
| Checkout tracking sources (8 weeks Oct 5–Nov 29) | Shopify Started Checkout 101,439; Ground Checkout Started 181,871 (1.79×); Triple Whale 128,286 (1.26×) | query_metric_aggregates weekly | Oct 5–Nov 29 | three parallel sources; API Started Checkout `XySdJZ` = 0 |
| Forms (last 30 days) | W8jDZh (Exclusive Kits mobile) 4.4% of 88,645 views; Yx69LH (BFCM mobile) 9.5%; WKVBz5 (Holiday mobile) 9.0% | query_form_values + get_forms | last 30d | Kits/BFCM forms now `draft`; Holiday forms live since Dec 5 |
| Integrations seen in metrics | Shopify (13 metrics), API/"Ground" (56), Octane AI (11), Recharge (6), Triple Whale (5), Typeform, Meta Ads | get_metrics | — | |
| Flow inventory | see flows list in README; many "- Ground" and "[OLD]" variants beside live originals | get_flows, 2 pages | — | |
| Deliverability Hub score | not available via API | — | — | [VERIFY] |
| New email subscribers by month | 27,611 (Dec25) 15,881 15,434 45,326 (Mar) 17,267 16,198 18,444 10,809 9,626 (Aug) 13,244 20,884 49,068 (Nov) | `SYEG9W` unique | Dec 2025–Nov 2026 | 12-month total 259,792 |
| Email unsubscribes by month | 14,678 7,850 5,810 11,812 7,640 7,225 8,282 10,147 8,050 6,567 7,870 15,833 | `SEYqME` unique | Dec 2025–Nov 2026 | 12-month total 111,764; net +148,028 |
| SMS unsubscribes by month | 3,002 956 1,211 2,136 635 1,808 1,698 2,036 1,204 577 828 3,119 | `TArUqc` unique | Dec 2025–Nov 2026 | 12-month total 19,210 vs 21,720 new; net +2,510 |
| Flow inventory (non-archived) | 82 flows: 33 live, 3 manual, 46 draft | get_flows, 2 pages | at 2026-12-08 | Ground-tagged rebuilds of cart/checkout/browse/welcome went live Nov 17–25, 2026 beside the live originals; `[OLD]` Ground copies set to draft Nov 17 |
| Core flows status | Welcome email LIVE (+ Ground copy LIVE); Welcome SMS LIVE (+ Ground LIVE); Abandoned Checkout New/Returning LIVE (+ Ground copies LIVE); Abandoned Cart Shopify LIVE, Metric LIVE (+ Ground copies LIVE/DRAFT); Browse LIVE (+ Ground LIVE); Post-Purchase LIVE; Review Request LIVE; Winback Customer LIVE ×2, Subscriber LIVE; Replenishment ×5 LIVE; Loyalty Welcome LIVE, Tier Earned LIVE; Back in Stock DRAFT; Sunset DRAFT; Site Abandonment DRAFT ×2; Recharge subscriber flows DRAFT ×3; Loyalty referral/points reminders DRAFT ×6; Next-best-product cross-sell DRAFT | get_flows | — | |
| Creatives captured | BFCM Day 1 AM (SQmWPD), Loyalty Early Access Day 1 AM (XwWDg8), BFCM Day 6 AM (STn23X), Holiday Kits Ethereal Duo variation A (YugMGR; A/B on clicks, B = UEXfHm), BFCM Day 5 AM "A note from Mario" (S3ScCS) | get_campaign_message → get_email_template | — | compare template `updated` vs send_time |
