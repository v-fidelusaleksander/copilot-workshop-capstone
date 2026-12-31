import type { Candle } from "@/lib/data/parse";
import { correlation, covariance, dot, mean } from "@/lib/math/stats";
import { simpleReturns, type calculatePortfolio } from "@/lib/portfolio/valuation";
import { calculateLosses, simulateReturns } from "./var";

export function histogram(values: readonly number[], count = 50) {
  if (!values.length || !Number.isInteger(count) || count < 1) throw new RangeError("Nieprawidłowe dane histogramu.");
  const min = Math.min(...values);
  const max = Math.max(...values);
  const width = (max - min) / count || 1 / count;
  const bins = Array.from({ length: count }, (_, i) => ({
    start: min + i * width, end: min + (i + 1) * width, center: min + (i + 0.5) * width, count: 0,
  }));
  for (const value of values) bins[Math.min(count - 1, Math.floor((value - min) / width))].count++;
  return bins;
}

export function analyzeRisk(
  prices: ReadonlyMap<string, readonly Candle[]>,
  fx: readonly { mid: number }[],
  portfolio: ReturnType<typeof calculatePortfolio>,
) {
  const tickers = portfolio.holdings.map(h => h.ticker);
  const weights = portfolio.holdings.map(h => h.currentWeight);
  const assetReturns = tickers.map(ticker => {
    const history = prices.get(ticker);
    if (!history) throw new Error(`Brak notowań: ${ticker}.`);
    return simpleReturns(history.map(({ close }, i) => close * fx[i].mid));
  });
  const returns = assetReturns[0].map((_, i) => dot(weights, assetReturns.map(asset => asset[i])));
  const fxReturns = simpleReturns(fx.map(({ mid }) => mid));
  const labels = [...tickers, "USD/PLN"];
  const correlationInputs = [...assetReturns, fxReturns];
  const correlations = correlationInputs.map(a => correlationInputs.map(b => correlation(a, b)));
  const covariances = assetReturns.map(a => assetReturns.map(b => covariance(a, b)));
  const marginal = covariances.map(row => dot(row, weights));
  const variance = dot(weights, marginal);
  const contributions = tickers.map((ticker, i) => ({ ticker, value: weights[i] * marginal[i] / variance }));
  const simulated = simulateReturns(assetReturns.map(mean), covariances, weights);
  const losses = calculateLosses(returns, simulated, portfolio.last.value);
  return { labels, correlations, contributions, losses, bins: histogram(returns), portfolioFxCorrelation: correlation(returns, fxReturns) };
}
