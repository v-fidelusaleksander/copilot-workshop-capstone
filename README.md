# Copilot workshop capstone — Panel ryzyka portfela

Build, from an empty repo and with the GitHub Copilot app, a risk dashboard for a portfolio of
US stocks valued in PLN — then extend it with your own ideas.

## Requirements

Node.js 20.9+ (22 LTS recommended), Git, the GitHub Copilot app.

## Run locally

```sh
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). After installing dependencies, the
dashboard runs without internet access: it reads only the supplied files in `data/` and
serves all chart assets locally. The dates and values are historical, not live.

The dashboard shows PLN valuation, historical volatility, drawdown and daily VaR, plus
position weights and the separate contribution of stock prices and the USD/PLN rate.
The Polish-language methodology is available at the bottom of the dashboard.

To check the project, run `npm run verify`, then `npx playwright install chromium` (first
time only) and `npm run test:e2e`. For extensions, see [`docs/ideas.md`](docs/ideas.md).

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
