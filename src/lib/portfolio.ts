import type { MarketData } from "./market-data";

export type HistoryPoint = {
  date: string;
  pln: number;
  usd: number;
  fx: number;
  carriedFx: boolean;
  drawdown: number;
};

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0);
}

const sectorLabels = new Map([
  ["Technology", "Technologia"],
  ["Financials", "Finanse"],
  ["Health Care", "Ochrona zdrowia"],
  ["Energy", "Energetyka"],
  ["Consumer Staples", "Dobra podstawowe"],
  ["Consumer Discretionary", "Dobra uznaniowe"],
  ["Industrials", "Przemysł"],
  ["Telecommunications", "Telekomunikacja"],
]);

export function measureRisk(history: HistoryPoint[]) {
  const returns = history.slice(1).map((point, index) => point.pln / history[index].pln - 1);
  if (!returns.length) throw new Error("At least two valuations are needed to measure risk");
  const mean = sum(returns) / returns.length;
  const sortedLosses = returns.map((value) => -value).sort((a, b) => a - b);
  return {
    volatility: returns.length < 2 ? null :
      Math.sqrt(252 * sum(returns.map((value) => (value - mean) ** 2)) / (returns.length - 1)),
    valueAtRisk: Math.max(0, sortedLosses[Math.ceil(0.95 * sortedLosses.length) - 1]),
    maxDrawdown: Math.min(...history.map((point) => point.drawdown)),
  };
}

export function valuePortfolio({ portfolio, holdings, sessions, rates }: MarketData) {
  const dates = [...sessions.keys()].filter((date) => date >= portfolio.startDate).sort();
  if (dates[0] !== portfolio.startDate) throw new Error("Missing prices for portfolio inception");
  const startFx = rates.findLast((rate) => rate.date <= portfolio.startDate);
  const endFx = rates[rates.length - 1];
  if (!startFx || dates[dates.length - 1] > endFx.date) {
    throw new Error("USD/PLN rates do not cover the valuation period");
  }

  const close = (date: string, ticker: string) => {
    const price = sessions.get(date)?.get(ticker);
    if (price === undefined) throw new Error(`Missing close for ${ticker} on ${date}`);
    return price;
  };

  const positions = holdings.map((holding) => {
    const shares = portfolio.initialValuePln * holding.weight / startFx.mid / close(portfolio.startDate, holding.ticker);
    return { ...holding, shares };
  });
  let peak = 0;
  let fxIndex = 0;
  const history: HistoryPoint[] = dates.map((date) => {
    while (fxIndex + 1 < rates.length && rates[fxIndex + 1].date <= date) fxIndex++;
    const rate = rates[fxIndex];
    const usd = sum(positions.map(({ ticker, shares }) => shares * close(date, ticker)));
    const pln = usd * rate.mid;
    peak = Math.max(peak, pln);
    return { date, usd, pln, fx: rate.mid, carriedFx: rate.date !== date, drawdown: pln / peak - 1 };
  });

  const first = history[0];
  const latest = history[history.length - 1];
  const currentPositions = positions.map(({ ticker, name, sector, shares, weight }) => {
    const price = close(latest.date, ticker);
    const value = shares * price * latest.fx;
    return {
      ticker, name, sector, price, value, initialWeight: weight, weight: value / latest.pln,
      returnPln: price * latest.fx / (close(first.date, ticker) * first.fx) - 1,
    };
  }).sort((a, b) => b.value - a.value);

  const sectorWeights = new Map<string, number>();
  for (const { sector, weight } of currentPositions) {
    sectorWeights.set(sector, (sectorWeights.get(sector) ?? 0) + weight);
  }
  const sectors = [...sectorWeights].map(([sector, weight]) => ({
    name: sectorLabels.get(sector) ?? sector, weight,
  })).sort((a, b) => b.weight - a.weight);
  const risk = measureRisk(history);

  return {
    name: portfolio.name, history, latest, first, positions: currentPositions, sectors,
    initialValue: portfolio.initialValuePln,
    returnPln: latest.pln / first.pln - 1,
    profitPln: latest.pln - portfolio.initialValuePln,
    stockEffect: (latest.usd - first.usd) * first.fx,
    fxEffect: latest.usd * (latest.fx - first.fx),
    carriedSessions: history.filter((point) => point.carriedFx).length,
    risk: { ...risk, valueAtRiskPln: risk.valueAtRisk * latest.pln },
  };
}

export function selectHistory<T extends { date: string }>(history: T[], months: number | null) {
  if (months === null || history.length === 0) return history;
  const end = new Date(`${history[history.length - 1].date}T00:00:00Z`);
  const day = end.getUTCDate();
  end.setUTCDate(1);
  end.setUTCMonth(end.getUTCMonth() - months);
  const lastDay = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() + 1, 0)).getUTCDate();
  end.setUTCDate(Math.min(day, lastDay));
  const cutoff = end.toISOString().slice(0, 10);
  return history.filter((point) => point.date >= cutoff);
}
