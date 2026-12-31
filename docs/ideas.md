# Extension ideas

The base version (see `docs/plan.md`) is deliberately plain. Pick one idea, combine
several, or invent your own — then ask Copilot to plan it first, implement it with
tests, and verify it in the browser. Ideas are grouped by the kind of work they
involve, so everyone can find something close to their daily job.

## Analysis & reporting (data analysts)

1. **Rate history chart** — line chart of the last 30 NBP mid rates per currency
   (`/api/exchangerates/rates/a/{code}/last/30/`; offline: `data/fixtures/nbp-table-a-last30.json`
   already contains 30 days). Add a small sparkline next to each currency.
2. **Portfolio value over time** — revalue today's positions with each of the last
   30 tables and plot the PLN value; highlight the best/worst day.
3. **Report export** — "Pobierz raport" as `.xlsx` (exceljs) or `.csv` with
   valuation + validation issues; a printable HTML/PDF summary for management.
4. **What-if scenarios** — sliders such as "EUR −5 %", "USD +10 %"; show the impact
   per position and in total; save named scenarios in the URL.
5. **Concentration & risk** — share per currency/account, a simple VaR from the 30-day
   history, a warning when one currency exceeds X % of the portfolio.
6. **SQL view** — generate `CREATE TABLE` + `INSERT` statements (MS SQL dialect)
   for the cleaned data, or a T-SQL query equivalent of the valuation.

## Controls & operations (IT ops / risk)

7. **Limit alerts** — configurable thresholds, a badge in the navigation, an
   "alerts" page, optional e-mail/Teams webhook stub (no real secrets!).
8. **Data quality score** — a 0–100 score per file and a trend across versions;
   "fix suggestions" next to each issue.
9. **Audit trail** — who changed what between versions, as a timeline
   (`v3 → v7 → v7-ania → CSV`).
10. **Health & observability** — `/api/health` with NBP reachability, fixture age,
    and a banner when the app runs on offline rates for more than N days.
11. **Hardening** — `harden` with the Impeccable skill: empty states, errors, huge
    numbers, very long notes, 1 000 positions (generate test data).

## Automation (investment-department automation)

12. **New data source** — drop any new `.xlsx`/`.csv` into `data/` and have it picked
    up automatically; or support a new column (e.g. `ISIN`, `Kontrahent`).
13. **File upload** — upload a new version in the browser, validate it and compare it
    with the previous one before "accepting" it.
14. **Scheduled snapshot** — a script (`npm run snapshot`) that saves today's
    valuation to `snapshots/YYYY-MM-DD.json`; a GitHub Actions workflow that runs it daily.
15. **Other rate tables** — NBP table C (buy/sell) for a realistic exchange cost,
    or the ECB as a second source with a comparison.

## UX & design

16. **UI polish with Impeccable** — run `/impeccable critique` then `/impeccable polish`
    on the dashboard; try `colorize`, `typeset`, `delight`.
17. **Accessibility review** — run the `web-design-guidelines` skill and fix the findings;
    keyboard-only walkthrough with the Playwright MCP.
18. **Dark mode & theming** — shadcn/ui theme tokens, a toggle, a design system page.
19. **Mobile view** — a card layout for positions on narrow screens.
20. **English/Polish switch** — i18n for labels and number/date formats.

## Engineering practice

21. **More tests** — property-based tests for `parseDecimal`/`parseDate`, visual
    regression screenshots, contract tests for the API routes.
22. **CI** — GitHub Actions running `npm run verify` and E2E on every PR.
23. **Refactor with a reviewer** — ask Copilot to review `src/lib/import` with the
    `react-best-practices`/`composition-patterns` skills, then implement the top 3 findings.
