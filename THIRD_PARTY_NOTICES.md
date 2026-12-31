# Third-party notices

## Data (`data/`)

| File | Source | Licence |
|---|---|---|
| `prices.csv` | Subset (29 tickers, all 1259 rows each, columns unchanged) of `all_stocks_5yr.csv` — "S&P 500 stock data" by Cam Nugent, Kaggle dataset [camnugent/sandp500](https://www.kaggle.com/datasets/camnugent/sandp500), retrieved from the mirror [plotly/datasets@`53cd4f5c9e682f59a9b86b6229aa304e570e09dc`](https://github.com/plotly/datasets/blob/53cd4f5c9e682f59a9b86b6229aa304e570e09dc/all_stocks_5yr.csv). Tickers: AAPL, AMZN, BA, BAC, CAT, CSCO, CVX, DIS, FB, GE, GOOGL, GS, IBM, INTC, JNJ, JPM, KO, LLY, MCD, MSFT, NKE, NVDA, PEP, PFE, PG, UNH, VZ, WMT, XOM. MRK was not selected because of an erroneous close on 2017-09-14 in the source. | Kaggle dataset: CC0 1.0 (public domain). plotly/datasets repository: MIT. |
| `usdpln_nbp.json` | USD mid rates, table A, 2013-02-01 → 2018-02-07, downloaded from the [NBP Web API](https://api.nbp.pl) (`/api/exchangerates/rates/a/usd/{from}/{to}/`), Narodowy Bank Polski. | Public data published by NBP; source attribution kept. |
| `companies.json`, `portfolio.json` | Written for this workshop (company names and simplified sectors; a fictional portfolio). Company names and tickers are trademarks of their owners. | MIT (this repository). |

The data is historical and used for education only. It is not investment advice.

## Agent skills (`.github/skills/`)

Copied unmodified from upstream at the commits below; each keeps its own licence.

| Skill folder | Upstream | Commit | Licence |
|---|---|---|---|
| `lightweight-charts` | https://github.com/tradingview/lightweight-charts/tree/master/.github/skills/lightweight-charts | `f095ffc364579ae2b218aa84649c341411bc7bac` | Apache-2.0 — `LICENSE`, `NOTICE` in the folder |
| `shadcn` | https://github.com/shadcn-ui/ui/tree/main/skills/shadcn | `00d00f6a6c64c5854dcfa5be1351d9f00c57383c` | MIT — `LICENSE.md` in the folder |
| `impeccable` | https://github.com/pbakaus/impeccable/tree/main/.github/skills/impeccable | `98b3a9d307d5e2477bac5fba66b557c8728bf3ad` | Apache-2.0 — `LICENSE`, `NOTICE.md` in the folder |
| `caveman` | https://github.com/JuliusBrussee/caveman/tree/main/skills/caveman | `95227c7c981aa64e97c2398cb3d704e2612fe4b7` | Apache-2.0 — `LICENSE`, `NOTICE`, `LICENSE-MIT` in the folder |
| `ponytail` | https://github.com/DietrichGebert/ponytail/tree/main/skills/ponytail | `c01848810e995f356b91dfcf5d1d24fa8c5dda67` | MIT — `LICENSE` in the folder |
| `react-best-practices` | https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices | `18e8440f8e9eebe072fe1617bf19af957e942a97` | no licence file upstream |
| `web-design-guidelines` | https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines | `18e8440f8e9eebe072fe1617bf19af957e942a97` | no licence file upstream |
| `composition-patterns` | https://github.com/vercel-labs/agent-skills/tree/main/skills/composition-patterns | `18e8440f8e9eebe072fe1617bf19af957e942a97` | no licence file upstream |

TradingView Lightweight Charts™ is a trademark of TradingView, Inc. Apps built from this
repository keep the library's attribution logo enabled.
