import type { Portfolio, Prices, Rate } from "./data";

export type Valuation = {
  date: string;
  fx: number;
  value: number;
  benchmark: number;
  stockValues: number[];
};

export function valuePortfolio(portfolio: Portfolio, prices: Prices, rates: readonly Rate[]): Valuation[] {
  const positions = Object.entries(portfolio.weights);
  const closes = positions.map(([symbol]) => {
    const bars = prices.get(symbol);
    if (!bars) throw new Error(`Missing prices for ${symbol}`);
    return new Map(bars.filter(({ date }) => date >= portfolio.startDate).map(({ date, close }) => [date, close]));
  });
  const dates = [...closes[0].keys()].filter((date) => closes.every((stock) => stock.has(date)));
  if (dates[0] !== portfolio.startDate || dates.length < 2) {
    throw new Error("Missing shared start date or insufficient common trading sessions");
  }
  let rateIndex = -1;
  let initialPrices: number[] = [];
  return dates.map((date, index) => {
    while (rates[rateIndex + 1]?.date <= date) rateIndex++;
    const rate = rates[rateIndex];
    if (!rate) throw new Error(`No NBP rate on or before ${date}`);
    const stockValues = closes.map((stock) => {
      const close = stock.get(date);
      if (close === undefined) throw new Error(`Missing common closing price on ${date}`);
      return close * rate.mid;
    });
    if (index === 0) initialPrices = stockValues;
    const growth = stockValues.map((value, i) => value / initialPrices[i]);
    return {
      date,
      fx: rate.mid,
      stockValues,
      value: portfolio.initialValuePln * growth.reduce((sum, ratio, i) => sum + ratio * positions[i][1], 0),
      benchmark: portfolio.initialValuePln * growth.reduce((sum, ratio) => sum + ratio, 0) / positions.length,
    };
  });
}

export function returns(values: readonly number[]) {
  return values.slice(1).map((value, i) => value / values[i] - 1);
}

export function drawdowns(values: readonly number[]) {
  let peak = 0;
  return values.map((value) => {
    peak = Math.max(peak, value);
    return value / peak - 1;
  });
}

export function mean(values: readonly number[]) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function annualVolatility(daily: readonly number[]) {
  if (daily.length < 2) return null;
  const average = mean(daily);
  const variance = daily.reduce((sum, value) => sum + (value - average) ** 2, 0) / (daily.length - 1);
  return Math.sqrt(variance * 252);
}

export function summarize(history: readonly Valuation[]) {
  const first = history[0];
  const last = history[history.length - 1];
  const values = history.map(({ value }) => value);
  const drawdown = drawdowns(values);
  return {
    first, last,
    totalReturn: last.value / first.value - 1,
    benchmarkReturn: last.benchmark / first.benchmark - 1,
    volatility: annualVolatility(returns(values)),
    maxDrawdown: drawdown.reduce((min, value) => Math.min(min, value), 0),
    drawdown,
  };
}
