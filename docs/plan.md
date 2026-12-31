# Build plan — base version of "Portfel walutowy"

This plan turns the starter into a working base app. It is written so that the
GitHub Copilot app (plan mode or Autopilot) can execute it **phase by phase**,
verifying each phase before moving on. You may edit this plan before running it.

## 0. Goal and scope

The investment team keeps a foreign-currency portfolio in an Excel file that has
been copied, renamed and "fixed" many times (an EUC — end-user computing — risk).
The base app must:

1. **Import** every portfolio file in `data/` (3 × `.xlsx`, 1 × `.csv`), normalise
   it to one data model and produce a **validation report** (what was wrong, where).
2. **Value** the portfolio in **PLN** using NBP table A mid rates
   (live API, with an offline fixture fallback for blocked networks).
3. **Compare** two versions of the file (added / removed / changed positions).
4. Be covered by **unit tests (Vitest)** and **E2E tests (Playwright)**.

Out of scope for the base version (see `docs/ideas.md`): charts, auth, a database,
file upload, editing data, deployment.

## 1. Constraints

- Stack is fixed: Next.js 16 App Router + TypeScript, Tailwind CSS v4, `exceljs`
  for `.xlsx`, `zod` for API/query validation, Vitest, Playwright. Do not add a
  database, ORM, state library or charting library in the base version.
- This is **not the Next.js from your training data**: read
  `node_modules/next/dist/docs/` or use the **Context7** MCP server before using
  an API you are unsure about (async `searchParams`/`params`, route handlers, etc.).
- All parsing / validation / valuation / comparison logic lives in **pure,
  framework-free TypeScript under `src/lib/`** so it can be unit-tested without
  Next.js. Pages and route handlers stay thin.
- Data files are read **server-side only** from `data/` (`process.cwd()`); never
  modify them. Everything in them is fictional.
- No build-time network downloads (no `next/font/google`, no remote images).
- UI language: **Polish** labels; code, identifiers and comments in English.
- Money: keep full precision in calculations; round only for display
  (`Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN" })`).

## 2. Target structure

```
src/
  lib/
    portfolio/types.ts        # Position, Issue, ImportResult, Rates, ValuedPosition ...
    import/
      headers.ts              # header aliases + header-row detection
      values.ts               # parseDecimal, parseDate, normalizeCurrency
      read-xlsx.ts            # exceljs -> raw rows (string|number|Date|null)
      read-csv.ts             # ';' CSV with quotes + BOM -> raw rows
      import-file.ts          # raw rows -> ImportResult (positions + issues + stats)
      sources.ts              # registry of the 4 data files (id, label, path)
    rates/
      nbp.ts                  # live NBP client with timeout
      fixture.ts              # reads data/fixtures/nbp-table-a-last30.json
      get-rates.ts            # RATES_SOURCE=auto|nbp|fixture + fallback
    valuation/value.ts        # valuePortfolio(positions, rates)
    compare/compare.ts        # compareVersions(a, b)
  app/
    page.tsx                  # dashboard (valuation)
    import/page.tsx           # validation report
    compare/page.tsx          # version comparison
    api/sources/route.ts      # GET list of sources
    api/import/route.ts       # GET ?source=
    api/rates/route.ts        # GET ?mode=
    api/valuation/route.ts    # GET ?source=&mode=
    api/compare/route.ts      # GET ?from=&to=
  components/                 # shared UI (shadcn/ui components land in components/ui)
tests/
  unit/*.test.ts
  e2e/*.spec.ts
```

## 3. Data contract

### 3.1 Sources (`src/lib/import/sources.ts`)

| id         | file                                       | label (UI)                   |
|------------|--------------------------------------------|------------------------------|
| `v3`       | `data/portfel_v3.xlsx`                      | v3 (marzec 2026)             |
| `v7`       | `data/portfel_v7_FINAL.xlsx`                | v7 FINAL (wrzesień 2026)     |
| `v7-ania`  | `data/portfel_v7_FINAL_poprawki_Ania.xlsx`  | v7 FINAL + poprawki Ani      |
| `csv-2026-11` | `data/portfel_export_2026-11.csv`        | Eksport CSV (listopad 2026)  |

Default source in the UI: `v7-ania`.

### 3.2 Canonical position

```ts
type Position = {
  id: string;                 // "P-001"
  currency: string;           // ISO code, upper-case; "PLN" allowed
  amount: number;             // units of currency; may be negative (warning)
  purchaseDate: string | null;// ISO "YYYY-MM-DD"
  purchaseRate: number | null;// PLN per 1 unit
  account: string | null;
  note: string | null;
  limitPln: number | null;    // optional column
  source: { file: string; sheet: string | null; row: number }; // 1-based row in the file
};
type Issue = {
  severity: "error" | "warning";
  code: IssueCode;
  message: string;            // Polish, human-readable
  sourceId: string; row: number | null; field: keyof Position | null;
  positionId: string | null; rawValue: string | null;
};
```

Rows with at least one **error** are excluded from `positions` (but listed in the
report). Rows with only **warnings** are kept.

### 3.3 Header detection (`headers.ts`)

Header names differ between versions. Map (case-insensitive, trimmed) aliases:

| field          | aliases                                              |
|----------------|------------------------------------------------------|
| `id`           | `Nr`, `ID`, `ID pozycji`, `id`                       |
| `currency`     | `Waluta`, `Kod waluty`, `waluta`                     |
| `amount`       | `Kwota`, `Ilość`, `kwota`                            |
| `purchaseDate` | `Data zakupu`, `Data transakcji`, `data`             |
| `purchaseRate` | `Kurs zakupu`, `Kurs PLN`, `Kurs zakupu (PLN)`, `kurs_zakupu` |
| `account`      | `Konto`, `Portfel`, `portfel`                        |
| `note`         | `Uwagi`, `Komentarz`, `komentarz`                    |
| `limitPln`     | `Limit PLN`                                          |

- The header row is the **first row within the first 10 rows** where ≥ 3 cells map
  to known fields (v7 files have a title row and a blank row first).
- For `.xlsx`, use the **first worksheet that has such a header row** (skip
  sheets like `Notatki`).
- Unknown columns are ignored. Missing required columns (`id`, `currency`,
  `amount`) → a file-level error.
- Skip completely empty rows.

### 3.4 Value normalisation (`values.ts`)

- **Numbers** (`parseDecimal`): JS number → as is. String → strip spaces and
  non-breaking spaces; if it contains both `.` and `,`, the **last** one is the
  decimal separator and the other is a thousands separator; a single `,` is the
  decimal separator. `"1 250,50"` → 1250.5, `"12.000,00"` → 12000,
  `"4,2655"` → 4.2655, `"3.8612"` → 3.8612. A number stored as text →
  warning `NUMBER_AS_TEXT`. Unparseable → error `INVALID_NUMBER`.
- **Dates** (`parseDate`), output ISO `YYYY-MM-DD` (use UTC, never local time):
  - JS `Date` (Excel date cell) → as is.
  - Number between 20000 and 80000 → Excel 1900 serial
    (`46067` → `2026-02-14`), warning `DATE_SERIAL`.
  - `YYYY-MM-DD` → as is. `DD.MM.YYYY` → OK.
  - `MM/DD/YYYY` → parse as US format, warning `DATE_US_FORMAT`.
  - Empty → warning `MISSING_DATE`. Anything else → error `INVALID_DATE`.
- **Currency** (`normalizeCurrency`): trim + upper-case silently (`"usd "` → `USD`).
  Aliases `EURO`→`EUR`, `ZŁ`/`ZL`→`PLN` → warning `CURRENCY_ALIAS`. Empty →
  error `MISSING_CURRENCY`. Not `PLN` and not in the NBP table A codes from the
  fixture → error `UNKNOWN_CURRENCY`.
- **id**: trimmed; empty → error `MISSING_ID`.
- **amount**: empty → error `MISSING_AMOUNT`; negative → warning `NEGATIVE_AMOUNT`.
- **purchaseRate**: empty → warning `MISSING_PURCHASE_RATE` (position is valued but
  has no P&L).
- **Duplicates**: a row whose normalised fields are identical to an earlier row →
  dropped, warning `DUPLICATE_ROW`. Same `id` with different content → error
  `DUPLICATE_ID` on the later row.

### 3.5 Known data problems (must all be detected)

| source        | rows | expected findings (at least)                                                                 | valid positions |
|---------------|------|----------------------------------------------------------------------------------------------|-----------------|
| `v3`          | 14   | `DUPLICATE_ROW` P-008; `MISSING_AMOUNT` P-013; `NUMBER_AS_TEXT` P-006                         | 12              |
| `v7`          | 19   | title row before header; `DUPLICATE_ROW` P-007; `UNKNOWN_CURRENCY` P-014 (`XYZ`); `MISSING_CURRENCY` P-017; `CURRENCY_ALIAS` P-006 (`EURO`); `DATE_SERIAL` P-005; `DATE_US_FORMAT` P-007; `NUMBER_AS_TEXT` P-002, P-018 (`12.000,00` → 12000) | 16 |
| `v7-ania`     | 20   | sheet named `Portfel (2)`; `MISSING_ID` (GBP row); `MISSING_CURRENCY` P-017; `CURRENCY_ALIAS` P-019 (`ZŁ`→PLN) | 18 |
| `csv-2026-11` | 21   | BOM + `;` + quoted field with `;`; `MISSING_CURRENCY` P-022; `MISSING_PURCHASE_RATE` P-022; `NEGATIVE_AMOUNT` P-021 | 20 |

## 4. Exchange rates (`src/lib/rates/`)

- Live: `GET https://api.nbp.pl/api/exchangerates/tables/a/?format=json`
  (no API key; returns the latest table A; `mid` is PLN per **1** unit, also for
  JPY/HUF). Single request per page render; `AbortSignal.timeout(NBP_TIMEOUT_MS)`
  (default 3000 ms). Cache with Next.js fetch revalidation of 1 hour.
- Fixture: `data/fixtures/nbp-table-a-last30.json` — the verbatim NBP response of
  `/tables/a/last/30/`; use the **last** element as "latest".
- `getRates(mode)` where `mode = RATES_SOURCE` env (`auto` default | `nbp` | `fixture`),
  overridable per request with `?mode=`:
  - `auto`: try live, on any error/timeout fall back to fixture and set
    `warning: "NBP API niedostępne — użyto kursów offline z <date>"`.
  - `nbp`: live only, throw on error. `fixture`: never touch the network.
- Result: `{ source: "nbp" | "fixture", table: string, effectiveDate: string,
  rates: Record<string, number> /* includes PLN: 1 */, warning?: string }`.
- Never import from `fixture.ts`/`nbp.ts` in client components.

## 5. Valuation and comparison

- `valuePortfolio(positions, rates)` → per position: `rate`, `valuePln = amount × rate`,
  `costPln = amount × purchaseRate` (null if no purchase rate),
  `pnlPln = valuePln − costPln`, `pnlPct`, `limitBreached = limitPln != null && valuePln > limitPln`.
  Totals: overall value/cost/P&L, and grouped by `currency` and by `account`.
  A currency missing from `rates` → position excluded with error `NO_RATE`.
- `compareVersions(a, b)` on the **imported positions** matched by `id`:
  `added`, `removed`, `changed` (list of `{ field, before, after }` for `currency`,
  `amount`, `purchaseDate`, `purchaseRate`, `account`, `note`, `limitPln`),
  `unchangedCount`, and `skipped`: IDs that have an import **error** on either
  side (plus rows without ID) — they are reported as "pominięte — błędy importu",
  never as added/removed.
  Compare **normalised** values: `"4,2504"` vs `4.2504` is *not* a change.
  Expected `v7` → `v7-ania`: removed `P-011`; added `P-019`, `P-020`;
  changed `P-003` (amount 12000 → 15000, note), `P-016` (limitPln 200000 → 170000 only);
  skipped `P-014` (invalid in `v7`), `P-017` (invalid in both) and the row without ID.

## 6. UI

Use **shadcn/ui** (skill: `shadcn`) for `card`, `table`, `badge`, `select`/`tabs`,
`alert`: run `npx shadcn@latest init` (defaults, neutral) then `add` the
components. `shadcn init` may add `next/font/google` to `layout.tsx` — remove it
(system fonts only, see §1) and check it did not add unrelated packages. If the
shadcn CLI cannot reach the network, build the same with plain Tailwind and note it
in the summary.

- Layout: top nav with **Wycena** (`/`), **Raport importu** (`/import`),
  **Porównanie wersji** (`/compare`); footer: "Dane fikcyjne — warsztat GitHub Copilot".
- Source selection through URL search params (`?source=v7-ania`), so pages are
  server-rendered and linkable; a small client component may change the param.
- `/` Wycena: source selector; **rates badge** ("NBP na żywo, tabela … z YYYY-MM-DD"
  or "Kursy offline (fixture) z YYYY-MM-DD") plus the fallback warning if any;
  KPI cards (wartość PLN, koszt, wynik, liczba pozycji, przekroczone limity);
  table of positions (ID, waluta, ilość, kurs NBP, wartość PLN, wynik, limit
  status) with breached limits highlighted; summary by currency; link to the
  import report showing the number of errors/warnings.
- `/import`: source selector; counts (rows read, valid positions, errors,
  warnings); issue table (severity badge, code, row, position ID, field, raw
  value, message) sorted errors first.
- `/compare`: two selectors (`from`, `to`; default `v7` → `v7-ania`); sections
  Dodane / Usunięte / Zmienione (field-level before → after) / Pominięte.
- Accessible: semantic table markup, labels on selects, numbers right-aligned
  with `tabular-nums`, `lang="pl"`.

API route handlers return JSON of the same lib results, validate query params with
`zod` and answer `400` with `{ error }` for invalid input.

## 7. Phases (execute in order; verify after each)

| # | Phase | Done when |
|---|-------|-----------|
| 1 | Types + `values.ts` + `headers.ts` with unit tests (every rule in §3.3–3.4) | `npm test` green |
| 2 | `read-xlsx.ts`, `read-csv.ts`, `import-file.ts`, `sources.ts` + tests asserting §3.5 table | `npm test` green |
| 3 | Rates (`nbp.ts`, `fixture.ts`, `get-rates.ts`) + tests (fixture mode; auto mode falls back when `fetch` is mocked to reject; JPY rate per 1 unit) — **unit tests must not hit the network** | `npm test` green |
| 4 | Valuation + comparison + tests (hand-computed values from the fixture; §5 expected diff) | `npm test` green |
| 5 | API routes | `npm run build`; `curl` each route on `npm run dev` |
| 6 | UI pages (shadcn/ui) | `npm run build`; pages render in the browser (Playwright MCP) |
| 7 | E2E tests (`RATES_SOURCE=fixture` is set by `playwright.config.ts`) | `npm run test:e2e` green |
| 8 | Final review: `web-design-guidelines` skill on `src/app` + fix findings; update README "Status" section | `npm run verify` and `npm run test:e2e` green |

If Playwright browsers are missing, run `npm run setup:browsers` once.

## 8. Acceptance criteria (base version)

- [ ] `npm run verify` (lint, typecheck, unit tests, build) passes.
- [ ] `npm run test:e2e` passes and covers: dashboard shows a PLN total and the
      offline-rates badge; `/import?source=v7` lists `UNKNOWN_CURRENCY` for `P-014`;
      `/compare` (v7 → v7-ania) shows `P-011` removed and `P-019` added;
      at least one breached limit is highlighted for `v7-ania` (P-016).
- [ ] Every finding in §3.5 is covered by a unit test; valid-position counts match.
- [ ] With `RATES_SOURCE=auto` and no network the app still works and shows the
      fallback warning; with network it shows live NBP rates.
- [ ] No file in `data/` was modified; no secrets; no new runtime dependencies
      beyond shadcn/ui's own (`class-variance-authority`, `clsx`/`tailwind-merge` or `cn`,
      `lucide-react`, `tw-animate-css`, `shadcn`, Radix/Base UI packages).
- [ ] `README.md` has a short "Status" section describing what was built.
