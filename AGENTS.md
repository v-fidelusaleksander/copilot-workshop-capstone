# AGENTS.md — Portfel walutowy (Copilot workshop capstone)

## Purpose

Replace a risky end-user-computing spreadsheet — a fictional foreign-currency
portfolio kept in several messy Excel versions plus a CSV export — with a small
Next.js app that **imports and validates** the files, **values** the portfolio in
PLN using **NBP** exchange rates (with an offline fixture fallback) and **compares**
file versions. The `main` branch is a starter; `docs/plan.md` is the build plan,
`docs/ideas.md` lists extensions. All data is fictional.

## Structure

- `src/app/` — Next.js App Router pages and `api/` route handlers (thin).
- `src/lib/` — pure TypeScript domain logic: `import/`, `rates/`, `valuation/`, `compare/`, `portfolio/types.ts`.
- `src/components/` — UI components (`ui/` = shadcn/ui).
- `data/` — source files (read-only!) and `fixtures/nbp-table-a-last30.json` (offline NBP rates).
- `tests/unit/` — Vitest; `tests/e2e/` — Playwright.
- `scripts/generate-data.mjs` — regenerates the fictional data files.
- `docs/` — `plan.md`, `starter-prompt.md`, `ideas.md`.
- `.github/skills/` — public agent skills; `.mcp.json` — MCP servers (Context7, Playwright).

## Commands

| Command | What it does |
|---|---|
| `npm install` | install dependencies |
| `npm run dev` | dev server on http://localhost:3000 |
| `npm test` | unit tests (Vitest, offline) |
| `npm run test:e2e` | E2E tests (Playwright; starts the dev server with `RATES_SOURCE=fixture`) |
| `npm run setup:browsers` | one-time Playwright Chromium download |
| `npm run lint` / `npm run typecheck` | ESLint / `next typegen` + `tsc` |
| `npm run build` | production build |
| `npm run verify` | lint + typecheck + unit tests + build — run before you say "done" |

Environment (see `.env.example`): `RATES_SOURCE=auto|nbp|fixture` (default `auto`), `NBP_TIMEOUT_MS` (default 3000).

## Working rules

- Follow `docs/plan.md` for the base version; propose plan changes instead of silently deviating.
- Keep logic in `src/lib/` as pure, unit-tested functions; pages/routes only wire things together.
- Never edit files in `data/`. Never commit secrets, real customer or personal data.
- Unit tests never call the network; mock `fetch` or use the fixture.
- No build-time downloads (no `next/font/google`, no remote images) — workshop machines may sit behind a proxy.
- UI text in Polish, code/comments in English. Money formatted with `Intl.NumberFormat("pl-PL")`; dates ISO internally.
- Prefer existing dependencies (`exceljs`, `zod`, shadcn/ui). Ask before adding new ones.
- Use Context7 (MCP) or `node_modules/next/dist/docs/` for current library docs.
- Small, verified steps: write/adjust a test, implement, run the tests.

## How to verify

1. `npm run verify` passes.
2. `npm run test:e2e` passes (`npm run setup:browsers` first if Chromium is missing).
3. Open the app (`npm run dev`) with the Playwright MCP server and check each page; with
   `RATES_SOURCE=fixture` the rates badge must say the rates are offline.
4. For the base version, tick the acceptance criteria in `docs/plan.md` §8.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
