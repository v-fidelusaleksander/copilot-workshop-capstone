# Copilot workshop capstone — "Portfel walutowy"

A hands-on capstone exercise for a GitHub Copilot workshop. Someone in the investment
department keeps a **foreign-currency portfolio in Excel**: `portfel_v3.xlsx`,
`portfel_v7_FINAL.xlsx`, `portfel_v7_FINAL_poprawki_Ania.xlsx` and a CSV export.
Columns get renamed, decimals are sometimes commas and sometimes dots, dates come in
four formats, rows are duplicated, currency codes are made up. A classic **EUC
(end-user computing) risk**.

Your job: with the **GitHub Copilot app**, replace the spreadsheet with a small web
app that imports and validates the files, values the portfolio in **PLN** using
**NBP** exchange rates, and compares file versions — then make it *yours* with your
own features.

> All data in this repository is fictional.

## Quick start

Requirements: **Node.js 20.9+** (22 LTS recommended), Git, the GitHub Copilot app.

```bash
git clone https://github.com/v-fidelusaleksander/copilot-workshop-capstone.git
cd copilot-workshop-capstone
npm install
npm run dev          # http://localhost:3000 — the starter page
```

Then open the folder in the GitHub Copilot app, start a new session and paste the
starter prompt below. Nothing else needs to be configured — skills and MCP servers
are part of the repository.

## Starter prompt

Run it in **Autopilot** as is, or in **plan mode** first to review and change the
plan (see [`docs/starter-prompt.md`](docs/starter-prompt.md) for tips).

```text
Build the base version of the "Portfel walutowy" app in this repository by executing docs/plan.md.

Before writing code:
- Read AGENTS.md, docs/plan.md and the files in .github/instructions/.
- This is Next.js 16: check node_modules/next/dist/docs/ or use the Context7 MCP server before relying on any Next.js, exceljs, zod, Vitest or Playwright API you are not sure about.

How to work:
- Execute the phases in docs/plan.md §7 in order. After each phase run its verification command and fix every failure before moving on. Do not skip, weaken or delete tests to make them pass.
- Keep all parsing, validation, rates, valuation and comparison logic as pure TypeScript in src/lib/ with unit tests; keep pages and API routes thin.
- Never modify files in data/. Unit tests must not call the network.
- For exchange rates use the NBP API with the offline fixture fallback described in the plan. If the NBP API is unreachable from this machine, continue with RATES_SOURCE=fixture.
- Use the installed skills where they fit: shadcn (UI components), react-best-practices and composition-patterns (React/Next.js code), web-design-guidelines (final UI review). Use the Playwright MCP server to open the running app and check each page visually.
- If Playwright browsers are missing, run npm run setup:browsers.

Definition of done:
- npm run verify and npm run test:e2e both pass.
- Every acceptance criterion in docs/plan.md §8 is met; README.md has a short "Status" section.
- Finish with a short summary: what you built, how to run it, any deviations from the plan and why, and 3 ideas from docs/ideas.md that would fit best as a next step.
```

After the base version works, pick something from [`docs/ideas.md`](docs/ideas.md)
— rate-history charts, limit alerts, report export, what-if scenarios, UI polish
with Impeccable, a new data source — or invent your own.

## What is installed

### Agent skills (`.github/skills/`)

Public skills only, committed to the repo so they work without extra setup.
Copilot loads them automatically when a task matches (or invoke them by name, e.g.
`/impeccable polish`).

| Skill folder | Source | What it is for |
|---|---|---|
| `shadcn` | [shadcn-ui/ui](https://github.com/shadcn-ui/ui/tree/main/skills/shadcn) (MIT) | adding and composing shadcn/ui components |
| `impeccable` | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) (Apache-2.0) | design critique, audit, polish, typography, colour, motion |
| `web-design-guidelines` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | UI/UX/accessibility review against Vercel's Web Interface Guidelines |
| `react-best-practices` (skill name `vercel-react-best-practices`) | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | React/Next.js performance and correctness rules |
| `composition-patterns` (skill name `vercel-composition-patterns`) | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | React component composition patterns |
| `caveman` | [JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman) (Apache-2.0) | terse answers — say *"caveman mode"*, stop with *"normal mode"* |

Pinned upstream commits and licences: [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

### MCP servers (`.mcp.json`)

| Server | Type | What it is for |
|---|---|---|
| `context7` | remote HTTP, `https://mcp.context7.com/mcp` | up-to-date library docs (Next.js 16, exceljs, Vitest, Playwright…) |
| `playwright` | local, `npx @playwright/mcp@0.0.88` | lets Copilot open the running app in a browser, click and take screenshots |

**Trust the folder.** Repository MCP servers from `.mcp.json` are only started for
*trusted* folders — when the Copilot app shows the repository-trust prompt, accept it
(in the Copilot CLI: answer "Yes" to the folder-trust question). Skills load either way.
The Playwright server downloads `@playwright/mcp` via `npx` on first use.

**Context7 limits:** it works **without an API key**, but anonymous usage has low,
unpublished rate limits **per IP address** — a whole training room behind one
corporate NAT shares them (you will see HTTP 429 / "Rate limited or quota exceeded").
If that happens, create a free key at <https://context7.com/dashboard> (1,000 calls/month)
and add it in your **user-level** MCP config (never commit it), e.g.
`"headers": { "Authorization": "Bearer <key>" }` for the `context7` server. Copilot
can also fall back to the Next.js docs bundled in `node_modules/next/dist/docs/`.

### Project setup

- **Next.js 16** (App Router, TypeScript, Turbopack), **Tailwind CSS v4**, system fonts only.
- **exceljs** (read `.xlsx`) and **zod** (validation) preinstalled.
- **Vitest** for unit tests, **Playwright** for E2E (`playwright.config.ts` starts the
  dev server with offline rates).
- Agent context: [`AGENTS.md`](AGENTS.md), [`.github/copilot-instructions.md`](.github/copilot-instructions.md),
  path-specific [`.github/instructions/`](.github/instructions/) for data import, API/rates and tests.
- Build plan: [`docs/plan.md`](docs/plan.md). Ideas: [`docs/ideas.md`](docs/ideas.md).

## Data

| File | Notes |
|---|---|
| `data/portfel_v3.xlsx` | March 2026, headers in row 1 |
| `data/portfel_v7_FINAL.xlsx` | September 2026, title row, renamed columns, notes sheet, many format problems |
| `data/portfel_v7_FINAL_poprawki_Ania.xlsx` | Ania's corrections — some fixed, some new problems |
| `data/portfel_export_2026-11.csv` | back-office export: `;`, decimal commas, BOM |
| `data/fixtures/nbp-table-a-last30.json` | real NBP table A, 30 business days up to 2026-12-31, for offline use |

Regenerate the spreadsheets with `npm run data:generate` (deterministic content; only zip timestamps differ).

## Exchange rates and corporate networks

Rates come from the public NBP API (`https://api.nbp.pl`, no key). Control the source
with `RATES_SOURCE` (copy `.env.example` to `.env.local`):

- `auto` (default) — live NBP, falls back to the offline fixture on error/timeout and says so in the UI;
- `nbp` — live only; `fixture` — offline only (use this if a proxy blocks `api.nbp.pl`).

Unit and E2E tests always run offline.

## Commands

| Command | |
|---|---|
| `npm run dev` | dev server |
| `npm test` / `npm run test:watch` | unit tests |
| `npm run test:e2e` | E2E tests (run `npm run setup:browsers` once to download Chromium) |
| `npm run lint` / `npm run typecheck` | static checks |
| `npm run build` | production build |
| `npm run verify` | lint + typecheck + unit tests + build |

## Branches

- `main` — the **starter** (this). Start here.
- `solution` — a reference base version produced by running the starter prompt. Peek only if stuck.

## Podsumowanie (PL)

Ćwiczenie końcowe warsztatu GitHub Copilot: zastąp „arkusz-potworka” z portfelem
walutowym aplikacją webową. Sklonuj repo, `npm install`, otwórz folder w aplikacji
GitHub Copilot i wklej prompt z sekcji *Starter prompt* (Autopilot albo najpierw tryb
planowania). Skille (shadcn, Impeccable, web-design-guidelines, react-best-practices,
composition-patterns, caveman) i serwery MCP (Context7, Playwright) są już w repo.
Kursy walut z API NBP; jeśli proxy blokuje dostęp, ustaw `RATES_SOURCE=fixture`.
Gdy wersja bazowa działa — dodaj własne funkcje (pomysły w `docs/ideas.md`).
Wszystkie dane są fikcyjne.

## License

[MIT](LICENSE) for the workshop code and data. Vendored skills keep their own licences —
see [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
