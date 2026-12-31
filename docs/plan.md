# Build plan — "Panel ryzyka portfela"

This plan builds the base app **from an almost empty repository** (only data, skills
and docs exist). It is written so the GitHub Copilot app can execute it phase by
phase — in **plan mode** (review and adjust first) or in **Autopilot**. Every phase
ends with a verification step; do not start the next phase until it passes.

## 0. Goal

A fictional Polish investor holds a portfolio of US stocks valued in **PLN**. Risk
comes from two sources: **stock prices** (in USD) and the **USD/PLN** exchange rate.
The app shows how the portfolio did, how risky it is and what could hurt it.

| Page | Route | What it shows |
|---|---|---|
| Pulpit | `/` | portfolio value in PLN vs benchmark, KPIs, P&L split stocks vs USD/PLN, drawdown, editable weights |
| Spółka | `/company/[ticker]` | candlestick chart with volume and moving averages |
| Ryzyko | `/risk` | correlation heat-map, risk contributions, VaR/ES (3 methods, 95/99 %), return histogram |
| Stres-testy | `/stress` | historical and hypothetical scenarios |

Everything runs **offline** from `data/` — no runtime API calls.

## 1. Constraints

- **Stack:** Next.js 16 (App Router, TypeScript, Turbopack), Tailwind CSS v4, shadcn/ui,
  **TradingView Lightweight Charts v5** (`lightweight-charts@^5`), shadcn charts
  (Recharts), `zod`, Vitest, Playwright. No database, no state library, no other chart library.
- **Charts:**
  - **Every time series → Lightweight Charts v5** (use the `lightweight-charts` skill):
    candlesticks + volume, moving averages, portfolio vs benchmark, drawdown. Use the v5
    API (`chart.addSeries(CandlestickSeries, …)`, panes / price scales). **Keep the
    TradingView attribution logo enabled** (default `layout.attributionLogo: true`).
  - **Statistical charts → shadcn `chart` (Recharts)** (use the `shadcn` skill): return
    histogram with VaR lines, risk contributions, stress-test bars.
  - The correlation heat-map is a plain **Tailwind CSS grid** (no chart library).
- **Architecture:** all maths in **pure TypeScript functions in `src/lib/`** with unit
  tests on known values. Pages stay thin: load data on the server, call `src/lib`, pass
  small serialisable props to client chart components.
- `data/` is **read-only**. Read it server-side only (`fs` + `process.cwd()`), parse once,
  cache in module scope.
- **No build-time or runtime network access:** no `next/font/google`, no remote images,
  no external APIs.
- UI labels in **Polish**, code in English. Format PLN with
  `Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN" })` and percentages
  with `pl-PL`. Full precision in calculations; round only for display.
- Next.js 16 differs from older versions: read `node_modules/next/dist/docs/` or use the
  **Context7** MCP server before using an API you are unsure about (async
  `params`/`searchParams`, etc.).

## 2. Data (`data/`, read-only)

| File | Format |
|---|---|
| `prices.csv` | `date,open,high,low,close,volume,Name` — daily OHLCV in USD for 29 S&P 500 stocks, 1259 trading days each, **2013-02-08 → 2018-02-07**, sorted by `Name`, `date`. Split-adjusted, **not** dividend-adjusted (price return). |
| `companies.json` | `[{ ticker, name, sector }]` — 29 companies in 8 sectors (`Technology`, `Financials`, `Health Care`, `Energy`, `Consumer Staples`, `Consumer Discretionary`, `Industrials`, `Telecommunications`). |
| `usdpln_nbp.json` | `{ source, currency, table, from, to, rates: [{ date, mid, no }] }` — NBP table A USD mid rate (PLN per 1 USD), 2013-02-01 → 2018-02-07. |
| `portfolio.json` | default portfolio `{ name, baseCurrency: "PLN", initialValuePln: 1000000, startDate: "2013-02-08", rebalancing: "none", weights: { TICKER: weight } }` — 13 holdings, weights sum to 1. |

## 3. Methodology (implement exactly — the tests depend on it)

`D` = the 1259 trading dates of `prices.csv` (identical for all tickers), `t0` = first date, `T` = last date.

1. **FX alignment.** `fx(d)` = NBP mid on `d`, or the **most recent earlier** NBP rate
   (forward fill — 35 US trading days are Polish holidays). `fx(t0) = 3.1056`, `fx(T) = 3.3677`.
2. **Portfolio (buy-and-hold, no rebalancing).** On `t0` invest `V0 · w_i` PLN in each
   holding: `shares_i = V0 · w_i / (close_i(t0) · fx(t0))`.
   `V_usd(d) = Σ shares_i · close_i(d)`; `V(d) = V_usd(d) · fx(d)`.
3. **Benchmark.** The same method with **equal weights across all 29 stocks** and the same `V0`.
4. **Returns.** Simple daily returns `r_t = V(t)/V(t−1) − 1` (1258 returns).
5. **KPIs** (risk-free rate 0):
   - total return `V(T)/V0 − 1`; annualised return `(V(T)/V0)^(252/N) − 1` with `N = 1258`;
   - annualised volatility `stdev(r) · √252` (sample stdev, `n − 1`);
   - max drawdown `min_t (V(t) / max_{s≤t} V(s) − 1)`, plus the drawdown series for the chart;
   - Sharpe `mean(r) · 252 / volatility`.
6. **P&L split** (sums exactly to `V(T) − V0`): stocks `V_usd(T) · fx(t0) − V0`;
   USD/PLN `V_usd(T) · (fx(T) − fx(t0))`. Provide both as time series as well.
7. **Asset returns for risk.** Daily PLN returns of each holding
   `R_i,t = close_i(t)·fx(t) / (close_i(t−1)·fx(t−1)) − 1` over the full history.
   **Current (drifted) weights** `w_i(T) = shares_i·close_i(T)·fx(T) / V(T)`.
   Risk portfolio returns `rp_t = Σ w_i(T) · R_i,t`. Current value `V(T)`.
8. **Correlation** (Pearson) of the `R_i` of all holdings **plus a `USD/PLN` row/column**
   (`fx(t)/fx(t−1) − 1`).
9. **Risk contribution** with the sample covariance `Σ` of `R`:
   `RC_i = w_i (Σw)_i / (wᵀΣw)`, so `Σ RC_i = 1`.
10. **VaR / ES**: 1-day, reported as a positive loss fraction and in PLN on `V(T)`, for `α ∈ {0.95, 0.99}`:
    - **Historical:** sort `rp` ascending, `k = ceil((1−α)·n)`; `VaR = −rp_(k)` (k-th smallest,
      1-based); `ES = −mean(k smallest)`.
    - **Parametric (normal):** `μ`, `σ` of `rp`; `z_0.95 = 1.6448536`, `z_0.99 = 2.3263479`;
      `VaR = −(μ − zσ)`, `ES = −(μ − σ·φ(z)/(1−α))`.
    - **Monte Carlo:** multivariate normal of the asset returns (sample mean vector +
      covariance, Cholesky), **10 000** scenarios, PRNG **mulberry32 seeded with 42**,
      Box–Muller normals, portfolio return with `w(T)`, then the historical formula on the
      simulated returns. Same seed ⇒ identical result.
11. **Histogram.** 50 equal-width bins of `rp`, with vertical lines at `−VaR95` and `−VaR99` (historical).
12. **Stress tests** on the current positions `v_i = w_i(T)·V(T)`:
    - Historical (from the close of the first date to the close of the last date):
      `Sierpień 2015` 2015-08-17 → 2015-08-25; `Styczeń–luty 2016` 2015-12-31 → 2016-02-11;
      `Luty 2018` 2018-01-26 → 2018-02-07. Impact `Σ v_i · (close_i(b)·fx(b) / (close_i(a)·fx(a)) − 1)`,
      also split into a stock part and an FX part.
    - Hypothetical: `Akcje −20%` (all USD prices × 0.8), `USD/PLN +10%`, `USD/PLN −10%`,
      `Technologia −30%` (sector `Technology` only). Impact in PLN and as % of `V(T)`.
13. **Moving averages** (company page): SMA 20, 50 and 200 of `close` (no value until enough data).

### Reference values for the default `portfolio.json` — unit tests must reproduce them

| Metric | Expected |
|---|---|
| `V(T)` | 3 601 506.57 PLN |
| total / annualised return | 260.15 % / 29.26 % |
| annualised volatility | 17.06 % |
| Sharpe | 1.591 |
| max drawdown | −17.26 % (trough 2016-02-11) |
| benchmark `V(T)` | 2 973 374.08 PLN (+197.34 %) |
| P&L stocks / USD/PLN | 2 321 209.97 / 280 296.60 PLN |
| current weight NVDA / AMZN | 27.85 % / 16.28 % |
| risk contribution NVDA / AMZN | 43.25 % / 17.19 % |
| correlation AAPL–MSFT / portfolio–USD/PLN | 0.4510 / 0.4533 |
| historical VaR95 / ES95 | 1.8380 % / 2.5948 % (VaR95 = 66 193.96 PLN) |
| historical VaR99 / ES99 | 3.1255 % / 3.9074 % |
| parametric VaR95 / VaR99 | 1.8512 % / 2.6795 % |
| parametric ES95 / ES99 | 2.3591 % / 3.0913 % |
| Monte Carlo VaR95 | within ±10 % of the parametric VaR95; identical on every run |
| stress Sierpień 2015 / Styczeń–luty 2016 / Luty 2018 | −532 852.57 / −597 310.88 / −128 320.09 PLN |
| Akcje −20 % / USD/PLN +10 % / Technologia −30 % | −720 301.31 / +360 150.66 / −568 340.58 PLN |

## 4. Weights in the UI

Weights live in the URL, so every page is server-rendered and linkable:
`?w=AAPL:12,MSFT:10,…` (percent). Missing or invalid → defaults from `portfolio.json`;
validate with `zod`; normalise to 100 %; ignore unknown tickers with a visible notice.
A client component **"Wagi portfela"** on Pulpit lets the user edit any of the 29 stocks,
shows the sum and has **Normalizuj**, **Przywróć domyślne** and **Przelicz** (updates the URL).
Navigation links keep the current `w` parameter, so Ryzyko and Stres-testy use the same weights.

## 5. Target structure (suggested)

```
src/lib/data/        load-prices.ts, load-fx.ts, load-companies.ts, load-portfolio.ts   (server-only)
src/lib/math/        stats.ts (mean, stdev, quantile, cov, corr, cholesky), random.ts (mulberry32, normal)
src/lib/portfolio/   fx-align.ts, portfolio.ts, kpis.ts, decomposition.ts, weights.ts
src/lib/risk/        returns.ts, correlation.ts, contribution.ts, var.ts, histogram.ts
src/lib/stress/      scenarios.ts
src/lib/indicators/  sma.ts
src/components/charts/  client chart components (Lightweight Charts / shadcn chart)
src/app/             page.tsx, company/[ticker]/page.tsx, risk/page.tsx, stress/page.tsx
tests/unit/*.test.ts   tests/e2e/*.spec.ts
```

## 6. Phases

| # | Phase | Verify |
|---|---|---|
| 1 | **Scaffold.** `create-next-app` refuses a non-empty folder, so scaffold into a temp folder and move it in: `npx create-next-app@16 scaffold-tmp --ts --app --tailwind --eslint --src-dir --import-alias "@/*" --use-npm --turbopack --yes --disable-git --skip-install`, move everything except its `README.md` into the repo root, merge its `AGENTS.md` block into ours (keep ours on top), delete `scaffold-tmp`, set `"name"` in `package.json` to `copilot-workshop-capstone`. Remove `next/font/google` (system font stack). In `next.config.ts` remove `cacheComponents`/`partialPrefetching` if present. `npm install`, then `npm install lightweight-charts@^5 zod` and `npm install -D vitest @playwright/test`. Add `vitest.config.ts` (`@` alias, node env, `tests/unit`), `playwright.config.ts` (`tests/e2e`, `webServer: npm run dev`), scripts `test`, `test:e2e`, `setup:browsers` (`playwright install chromium`), `typecheck` (`next typegen && tsc --noEmit`), `verify` (`lint && typecheck && test && build`). Add Playwright output folders to `.gitignore`; exclude `.github/**` from ESLint. Run `npx shadcn@latest init` (defaults; remove any `next/font/google` it adds) and `npx shadcn@latest add card button input badge table tabs chart alert select`. | `npm run verify` green; `npm run dev` serves a page |
| 2 | **Data loaders + FX alignment** with tests (29 tickers × 1259 rows, first/last date, forward-filled `fx`, `fx(t0)`, `fx(T)`). | `npm test` |
| 3 | **Math core:** stats, SMA, mulberry32 (+ determinism test), Cholesky (test on a known 3×3 matrix); small hand-computed fixtures. | `npm test` |
| 4 | **Portfolio:** buy-and-hold, benchmark, KPIs, P&L split, weights URL parser — tests against §3 reference values. | `npm test` |
| 5 | **Risk & stress:** correlation, contributions, VaR/ES (3 methods), histogram, scenarios — tests against §3 reference values. | `npm test` |
| 6 | **Layout & Pulpit:** top nav (Pulpit, Ryzyko, Stres-testy, a "Spółka" select), footer "Dane historyczne 2013–2018, cele edukacyjne — nie stanowi rekomendacji". KPI cards; LW chart portfolio vs benchmark (two lines + legend); LW drawdown area chart; P&L split card (stocks vs USD/PLN, sign colours); holdings table (ticker links to company page, weight at start and now, value PLN); "Wagi portfela" editor. | `npm run build`; check in the browser with the Playwright MCP server |
| 7 | **Spółka** `/company/[ticker]`: LW candlesticks + volume histogram (own pane or price scale) + SMA 20/50/200 lines with legend; company name, sector, last close, 5-year return; unknown ticker → `notFound()`. | build + browser |
| 8 | **Ryzyko:** correlation grid (Tailwind, diverging colour scale, values shown, `USD/PLN` included), risk-contribution bar chart, VaR/ES table (3 methods × 95/99 %, % and PLN), histogram with VaR lines. | build + browser |
| 9 | **Stres-testy:** table + bar chart of all 7 scenarios (PLN, % of value, stock/FX split for historical ones) with a one-line description of each. | build + browser |
| 10 | **E2E** (Playwright, one spec per page): Pulpit shows KPIs and a chart `canvas`; editing a weight + "Przelicz" changes the URL and the portfolio value; `/company/AAPL` renders a chart and `/company/XXXX` returns 404; Ryzyko shows the VaR table and the `USD/PLN` correlation row; Stres-testy lists all 7 scenarios. | `npm run test:e2e` (`npm run setup:browsers` once) |
| 11 | **Review:** run the `web-design-guidelines` skill on `src/app` and `src/components` and fix the findings; add a short "Status" section to `README.md`. | `npm run verify` + `npm run test:e2e` |

Chart components are client components (`"use client"`): create the chart in
`useEffect`, dispose it on unmount (`chart.remove()`), follow the container width, and
receive data as props with LW times as `"YYYY-MM-DD"` strings. Never import the
`fs`-based loaders in client components.

## 7. Acceptance criteria

- [ ] `npm run verify` (lint, typecheck, unit tests, build) and `npm run test:e2e` pass.
- [ ] Every value in the §3 reference table is asserted in a unit test.
- [ ] All four pages render without console errors. All time-series charts use Lightweight
      Charts v5 with the TradingView attribution logo visible; the histogram, contributions
      and stress charts use shadcn charts (Recharts); the correlation map is a Tailwind grid.
- [ ] Changing weights updates every page consistently through the URL.
- [ ] The app works with the network disconnected (after `npm install`).
- [ ] `data/` is unchanged; no secrets; dependencies limited to §1 plus what shadcn/ui adds.
- [ ] `README.md` has a short "Status" section.
