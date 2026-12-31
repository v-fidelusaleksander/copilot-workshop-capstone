# AGENTS.md — Panel ryzyka portfela

Workshop exercise: build a risk dashboard for a fictional portfolio of US stocks valued
in PLN (risk from stock prices and USD/PLN). Build plan: `docs/plan.md`.

## Stack

Next.js 16 (App Router, TypeScript), Tailwind CSS v4, shadcn/ui, TradingView Lightweight
Charts v5 (all time series), shadcn charts / Recharts (statistical charts only), zod,
Vitest (unit), Playwright (E2E). Skills in `.github/skills/`, MCP servers (Context7,
Playwright) in `.mcp.json`.

## Rules

- All logic and maths live in `src/lib/` as pure, unit-tested TypeScript functions; pages and components stay thin.
- `data/` is read-only input. Never edit it; read it server-side only.
- Everything works offline: no runtime API calls, no `next/font/google`, no remote assets.
- UI text in Polish, code in English. Round numbers only for display.
- Next.js 16 is newer than most training data: check `node_modules/next/dist/docs/` or Context7 first.
- Done means `npm run verify` and `npm run test:e2e` pass and the changed pages were checked in the browser.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
