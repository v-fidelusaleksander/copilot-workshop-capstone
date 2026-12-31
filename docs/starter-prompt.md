# Starter prompt

Paste the prompt below into a new GitHub Copilot app session opened on this
repository. You can run it in **Autopilot** as is, or first switch to **plan
mode**, review/refine the plan Copilot proposes (e.g. change the UI, drop a page,
add a feature from `docs/ideas.md`), and then let it build.

---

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

---

## Tips

- **Plan first?** In plan mode, add: *"Show me the plan and wait for my approval
  before writing code."* Then edit the plan (e.g. *"skip the compare page, add a
  rate-history chart instead"*).
- **Corporate proxy / no internet to api.nbp.pl:** append *"Use RATES_SOURCE=fixture
  everywhere."* The app and all tests work fully offline.
- **Shorter answers:** say *"caveman mode"* to switch Copilot to the terse
  `caveman` style; *"normal mode"* to switch back.
- **After the base version** pick something from `docs/ideas.md` — or invent your own.
