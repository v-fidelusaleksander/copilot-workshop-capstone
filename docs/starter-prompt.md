# Starter prompt

Paste the prompt below into a new GitHub Copilot app session opened on this repository.
Run it in **Autopilot** as is, or switch to **plan mode** first, review the plan Copilot
proposes, change what you like (drop a page, add an idea from `docs/ideas.md`), then let it build.

```text
Build the "Panel ryzyka portfela" app in this repository from scratch by executing docs/plan.md.

Before writing code:
- Read AGENTS.md and docs/plan.md. The repository has no app yet: phase 1 scaffolds Next.js.
- This is Next.js 16: check node_modules/next/dist/docs/ (after phase 1) or use the Context7 MCP server before relying on any Next.js, Lightweight Charts, shadcn/ui, Recharts, zod, Vitest or Playwright API you are not sure about.

How to work:
- Execute the phases in docs/plan.md §6 in order. After each phase run its verification and fix every failure before moving on. Do not skip, weaken or delete tests to make them pass.
- Implement the methodology in docs/plan.md §3 exactly, as pure TypeScript functions in src/lib/ with unit tests that assert every reference value in the §3 table. Keep pages thin.
- Use the lightweight-charts skill (TradingView Lightweight Charts v5) for every time-series chart: candlesticks with volume, moving averages, portfolio vs benchmark, drawdown. Keep the TradingView attribution logo. Use the shadcn skill for UI components and shadcn charts (Recharts) only for the statistical charts: VaR histogram, risk contributions, stress tests.
- Use react-best-practices and composition-patterns for React code, and web-design-guidelines for the final UI review. Use the Playwright MCP server to open the running app and check every page visually.
- Never modify files in data/. The app must work offline: no runtime API calls, no next/font/google.
- If Playwright browsers are missing, run npm run setup:browsers.

Definition of done:
- npm run verify and npm run test:e2e both pass.
- Every acceptance criterion in docs/plan.md §7 is met; README.md has a short "Status" section.
- Finish with a short summary: what you built, how to run it, any deviations from the plan and why, and 3 ideas from docs/ideas.md that would fit best as a next step.
```

Tips: in plan mode add *"Show me the plan and wait for my approval before writing code."*
Say *"caveman mode"* for terse answers, *"normal mode"* to switch back.
