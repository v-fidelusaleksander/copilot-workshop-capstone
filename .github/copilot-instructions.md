# Copilot instructions — Portfel walutowy

**Purpose:** a workshop app that replaces a messy Excel currency portfolio (an EUC risk) with a
Next.js 16 + TypeScript app: import & validate `data/*.xlsx|csv`, value the portfolio in PLN with
NBP rates (offline fixture fallback), compare file versions. All data is fictional. Full context in
`AGENTS.md`; base-version build plan in `docs/plan.md`; extension ideas in `docs/ideas.md`.

**Structure:** `src/app` (pages + thin `api/` routes) · `src/lib` (pure domain logic: `import`,
`rates`, `valuation`, `compare`) · `src/components/ui` (shadcn/ui) · `data/` (read-only sources,
`fixtures/` NBP rates) · `tests/unit` (Vitest) · `tests/e2e` (Playwright).

**Commands:** `npm run dev` · `npm test` · `npm run test:e2e` (first: `npm run setup:browsers`) ·
`npm run lint` · `npm run typecheck` · `npm run build` · `npm run verify` (all of the above except E2E).

**Rules:**
- This is Next.js 16 — check `node_modules/next/dist/docs/` or Context7 before using an API you are unsure about.
- Logic goes into `src/lib` with unit tests; never edit `data/`; unit tests never use the network.
- Rates: `RATES_SOURCE=auto|nbp|fixture`; `auto` falls back to `data/fixtures/nbp-table-a-last30.json`.
- No build-time downloads (no `next/font/google`). UI text Polish, code English.
- Do not add dependencies beyond `exceljs`, `zod` and shadcn/ui without asking.
- Use the skills in `.github/skills/` when relevant (shadcn, impeccable, web-design-guidelines,
  react-best-practices, composition-patterns, caveman).

**Verify before finishing:** `npm run verify` and `npm run test:e2e` pass, and the changed pages
look right in the browser (Playwright MCP).
