# Copilot workshop capstone — Panel ryzyka portfela

Build, from an empty repo and with the GitHub Copilot app, a risk dashboard for a portfolio of
US stocks valued in PLN — then extend it with your own ideas.

## Requirements

Node.js 20.9+ (22 LTS recommended), Git, the GitHub Copilot app.

## Start

1. `git clone https://github.com/v-fidelusaleksander/copilot-workshop-capstone.git`
2. Open the folder in the GitHub Copilot app and **trust it** when asked (this starts the MCP servers).
3. Paste the prompt from [`docs/starter-prompt.md`](docs/starter-prompt.md) — run it in Autopilot, or in plan mode to review the plan ([`docs/plan.md`](docs/plan.md)) first.
4. When the base app works, pick something from [`docs/ideas.md`](docs/ideas.md) or invent your own.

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
