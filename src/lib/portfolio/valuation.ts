import type { Candle } from "@/lib/data/parse";
import { mean, stdev } from "@/lib/math/stats";
import type { Weights } from "./weights";

export type Point = { time: string; value: number };
type Market = {
  dates: readonly string[];
  prices: ReadonlyMap<string, readonly Candle[]>;
  fx: readonly { mid: number }[];
};

export function equalWeights(tickers: readonly string[]): Weights {
  return Object.fromEntries(tickers.map(ticker => [ticker, 1 / tickers.length]));
}

export function simpleReturns(values: readonly number[]) {
  return values.slice(1).map((value, i) => value / values[i] - 1);
}

export function drawdown(series: readonly Point[]): Point[] {
  let peak = -Infinity;
  return series.map(({ time, value }) => {
    peak = Math.max(peak, value);
    return { time, value: value / peak - 1 };
  });
}

export function decomposePnl(usd: number, entryFx: number, fx: number, initial: number) {
  return { stocks: usd * entryFx - initial, currency: usd * (fx - entryFx) };
}

export function calculatePortfolio(market: Market, weights: Weights, initial: number) {
  const { dates, prices, fx } = market;
  const firstFx = fx[0].mid;
  const positions = Object.entries(weights).filter(([, weight]) => weight > 0).map(([ticker, weight]) => {
    const history = prices.get(ticker);
    if (!history) throw new Error(`Brak notowań: ${ticker}.`);
    return { ticker, weight, history, shares: initial * weight / (history[0].close * firstFx) };
  });
  const series = dates.map((time, i) => {
    const usd = positions.reduce((sum, position) => sum + position.shares * position.history[i].close, 0);
    const rate = fx[i].mid;
    return { time, value: usd * rate, usd, ...decomposePnl(usd, firstFx, rate, initial) };
  });
  const last = series[series.length - 1];
  const holdings = positions.map(({ ticker, weight, history, shares }) => {
    const value = shares * history[history.length - 1].close * fx[fx.length - 1].mid;
    return { ticker, initialWeight: weight, shares, value, currentWeight: value / last.value };
  });
  return { series, last, holdings, initial };
}

export function calculateKpis(portfolio: ReturnType<typeof calculatePortfolio>) {
  const { series, last, initial } = portfolio;
  const returns = simpleReturns(series.map(point => point.value));
  const drawdowns = drawdown(series);
  const trough = drawdowns.reduce((worst, point) => point.value < worst.value ? point : worst);
  const annualVolatility = stdev(returns) * Math.sqrt(252);
  const multiple = last.value / initial;
  return {
    totalReturn: multiple - 1, annualReturn: multiple ** (252 / returns.length) - 1,
    annualVolatility, sharpe: mean(returns) * 252 / annualVolatility, returns, drawdowns, trough,
  };
}
