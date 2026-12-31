import type { Candle, Company } from "@/lib/data/parse";
import type { calculatePortfolio } from "@/lib/portfolio/valuation";

type Historical = { kind: "historical"; name: string; from: string; to: string; description: string };
type Hypothetical = { kind: "hypothetical"; name: string; stocks: number; fx: number; sector?: string; description: string };

const scenarios: readonly (Historical | Hypothetical)[] = [
  { kind: "historical", name: "Sierpień 2015", from: "2015-08-17", to: "2015-08-25", description: "Wyprzedaż na światowych giełdach po dewaluacji juana." },
  { kind: "historical", name: "Styczeń–luty 2016", from: "2015-12-31", to: "2016-02-11", description: "Spadki akcji w okresie obaw o spowolnienie i niskie ceny ropy." },
  { kind: "historical", name: "Luty 2018", from: "2018-01-26", to: "2018-02-07", description: "Korekta amerykańskich akcji i skok zmienności." },
  { kind: "hypothetical", name: "Akcje −20%", stocks: -0.2, fx: 0, description: "Ceny wszystkich akcji w USD spadają o 20%." },
  { kind: "hypothetical", name: "USD/PLN +10%", stocks: 0, fx: 0.1, description: "Dolar umacnia się względem złotego o 10%." },
  { kind: "hypothetical", name: "USD/PLN −10%", stocks: 0, fx: -0.1, description: "Dolar osłabia się względem złotego o 10%." },
  { kind: "hypothetical", name: "Technologia −30%", stocks: -0.3, fx: 0, sector: "Technology", description: "Akcje z sektora technologicznego tracą 30% w USD." },
];

export function runStressTests(
  market: {
    dates: readonly string[];
    prices: ReadonlyMap<string, readonly Candle[]>;
    fx: readonly { mid: number }[];
    companies: readonly Company[];
  },
  portfolio: ReturnType<typeof calculatePortfolio>,
) {
  const sectors = new Map(market.companies.map(company => [company.ticker, company.sector]));
  return scenarios.map(scenario => {
    let stocks = 0;
    let currency = 0;
    if (scenario.kind === "historical") {
      const start = market.dates.indexOf(scenario.from);
      const end = market.dates.indexOf(scenario.to);
      if (start < 0 || end < 0) throw new Error(`Brak sesji w scenariuszu: ${scenario.name}.`);
      const exchangeMove = market.fx[end].mid / market.fx[start].mid - 1;
      for (const { ticker, value } of portfolio.holdings) {
        const history = market.prices.get(ticker);
        if (!history) throw new Error(`Brak notowań: ${ticker}.`);
        const stockMultiple = history[end].close / history[start].close;
        stocks += value * (stockMultiple - 1);
        currency += value * stockMultiple * exchangeMove;
      }
    } else {
      for (const { ticker, value } of portfolio.holdings) {
        const move = !scenario.sector || sectors.get(ticker) === scenario.sector ? scenario.stocks : 0;
        stocks += value * move;
        currency += value * (1 + move) * scenario.fx;
      }
    }
    const impact = stocks + currency;
    return { ...scenario, stocks, currency, impact, fraction: impact / portfolio.last.value };
  });
}
