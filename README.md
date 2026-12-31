# Copilot workshop capstone — Panel ryzyka portfela

Build, from an empty repo and with the GitHub Copilot app, a risk dashboard for a portfolio of
US stocks valued in PLN — then extend it with your own ideas.

## Requirements

Node.js 22.12+ and npm. The GitHub Copilot app is optional for extending the project.

## Start

1. Run `npm ci`, then `npm run dev`. Open `http://localhost:3000`.
2. Run `npm run verify` for lint, unit tests and the production build.
3. Run `npx playwright install chromium` once, then `npm run test:e2e` to check desktop and mobile in Playwright.

The app runs without external requests after installation. See [`docs/plan.md`](docs/plan.md)
for the valuation and risk conventions, or [`docs/ideas.md`](docs/ideas.md) for workshop extensions.

Included: data in `data/` (historical, offline), skills in `.github/skills/` (lightweight-charts,
shadcn, impeccable, web-design-guidelines, react-best-practices, composition-patterns, caveman,
ponytail),
MCP servers in `.mcp.json` (Context7, Playwright). Context7 works without a key but has low
per-IP limits; with a free key from context7.com add it to your user-level MCP config.
Two optional modes: say *"caveman"* for terse answers (style only) or *"ponytail"* for a
"lazy senior dev" who makes the smallest sufficient change and replies briefly (scope of the
work); stop either with *"normal mode"* (or *"stop caveman"* / *"stop ponytail"*).
The `solution` branch has a reference result — peek only if stuck.

Data: S&P 500 prices 2013–2018 and NBP USD/PLN rates, for education only — not investment advice.
Licences and sources: [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md). Code: [MIT](LICENSE).
