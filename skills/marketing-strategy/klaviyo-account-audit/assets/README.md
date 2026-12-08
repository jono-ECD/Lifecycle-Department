# Dashboard assets

Files the audit dashboard loads, written to the artifact's store as
`files/style.css`, `files/fonts.css` and `files/base.js` (see
`../dashboard-blueprint.md`). They carry the ECD audit visual system and the
shared page plumbing, so each audit's own `index.html` and `app.js` hold only
that brand's content and charts.

| File | What it is | Size note |
|---|---|---|
| `style.css` | The `.au` design system: tokens, cover, chapter nav, cards, KPI tiles, charts, tables, opportunity cards, proposal tiers, print rules | 20 KB |
| `fonts.css` | `ECD Display` and `ECD Label` as embedded woff2 `@font-face` rules | 110 KB; over the 64 KB per-write cap, so upload `fonts/*.woff2` as assets and write a short `fonts.css` that points at them |
| `fonts/` | The three woff2 files decoded from `fonts.css` | upload with `upload_asset` |
| `harness/` | `stub.js` (a stand-in `dash` runtime that reads the data files), `run.js` (Playwright: both widths, every stage, errors, blank marks, screenshots), `imgcheck.js` (creative images loaded) and `make-harness.py` (builds `harness.html` from a page) | local checking only; never written to the artifact |
| `base.js` | `window.AU` helpers, the `fact` draw, and the nav / reveal / segment / stage / filter plumbing | loads before the page's `app.js` |

Derived from the MAC Collection audit (December 2026) with the `.mac` prefix
generalised to `.au`. Change them here, then re-copy into any audit that should
pick the change up; artifacts do not follow this folder.
