# Makeup By Mario

<!-- BEGIN:generated:account-header -->
| | |
|---|---|
| **Slug** | `makeup-by-mario` |
| **Klaviyo account** | `SvBFwt` (verified) |
| **Data access** | Klaviyo MCP |
| **Agent may** | `read_only` (owner: _unassigned_) |
| **Registry entry** | [`accounts/registry.yml`](../registry.yml) |
<!-- END:generated:account-header -->

Identity and data access above are generated from
[`accounts/registry.yml`](../registry.yml). Do not restate IDs elsewhere in this
folder.

| | |
|---|---|
| **Account owner** | _unassigned — assign before delivery work_ |
| **Relationship** | Prospect / audit. Connected 2026-12 through the plain `Klaviyo` connector for the account audit. |

## Account context
_Summary. Detail lives in [`context/`](context/)._

## Active workstreams

| Workstream | Skill / workflow | Status | Owner |
|---|---|---|---|
| Klaviyo account audit (first run of the skill) | `marketing-strategy.klaviyo-account-audit` | in progress, see `reporting/2026-12-audit/` | _unassigned_ |

## Working notes

- The connector for this account is named plainly `Klaviyo` in the session, not
  `Klaviyo - Makeup By Mario`. Confirm with `get_account_details` (org name,
  domain `makeupbymario.com`) before every read; the plain name is easy to confuse
  with another account's connector.
- Campaign templates are reused across sends (a template created in 2024 carried
  a December 2026 holiday send). When screenshotting a campaign, record the
  template's `updated` timestamp next to the send date.

## Folder conventions

| Folder | Holds | Naming |
|---|---|---|
| `context/` | Account facts — who the work is for | fixed filenames |
| `platform/` | Platform IDs and conventions — no secrets | `klaviyo.md` |
| `skills/` | Which shared skills apply; local skills only if the *procedure* differs | `CATALOG.md` |
| `strategy/` | Retention thesis, journey maps, research | `topic.md` |
| `campaigns/` | Campaign deliverables | `YYYY-MM-DD-campaign-name/` |
| `flows/` | Flow specs and QA | `flow-name/` |
| `reporting/` | Performance reviews | `YYYY-MM/` |
