# Copilot workshop capstone: Panel ryzyka portfela

Build, from an empty repo and with the GitHub Copilot app, a risk dashboard for a portfolio of
US stocks valued in PLN. Then extend it with your own ideas.

## Requirements

Node.js 22 LTS (22.14 or newer), Git, the GitHub Copilot app.

## Start

1. `git clone https://github.com/v-fidelusaleksander/copilot-workshop-capstone.git`
2. Open the folder in the GitHub Copilot app and **trust it** when asked (this starts the MCP servers).
3. Exercise steps and the starter prompt: https://v-fidelusaleksander.github.io/tfi-workshop/bonus/portfolio-risk/
4. Run `npm ci` and `npm run dev`, then open `http://localhost:3000`.
5. Run `npm run verify` for lint, unit tests, production build and type checking. For browser tests, run `npx playwright install chromium` once and then `npm run test:e2e`.
6. To extend the app, pick something from [`docs/ideas.md`](docs/ideas.md) or invent your own.

The app reads the bundled files server-side. No API keys or internet access are needed to run it after installing dependencies. Portfolio and benchmark both buy and hold the same stocks, with different initial weights. FX rates use the last published NBP rate on or before each session.

Included: data in `data/` (historical, offline), skills in `.github/skills/` (lightweight-charts,
shadcn, impeccable, web-design-guidelines, react-best-practices, composition-patterns, caveman,
ponytail),
MCP servers in `.mcp.json` (Context7, Playwright). Context7 works without a key but has low
per-IP limits; with a free key from context7.com add it to your user-level MCP config.
Two optional modes: say *"caveman"* for terse answers (style only) or *"ponytail"* for a
"lazy senior dev" who makes the smallest sufficient change and replies briefly (scope of the
work); stop either with *"normal mode"* (or *"stop caveman"* / *"stop ponytail"*).
The `solution` branch has a reference result. Peek only if stuck.

Data: S&P 500 prices 2013–2018 and NBP USD/PLN rates, for education only. Not investment advice.
Licences and sources: [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md). Code: [MIT](LICENSE).
