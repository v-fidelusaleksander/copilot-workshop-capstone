import { expect, it } from "vitest";
import { loadData } from "@/lib/data/load";
import { calculatePortfolio } from "@/lib/portfolio/valuation";
import { analyzeRisk, histogram } from "@/lib/risk/analysis";
import { runStressTests } from "@/lib/stress/scenarios";

const market = loadData();
const portfolio = calculatePortfolio(market, market.portfolio.weights, market.portfolio.initialValuePln);
const risk = analyzeRisk(market.prices, market.fx, portfolio);

it("reproduces reference correlations and variance contributions", () => {
  expect(risk.labels.at(-1)).toBe("USD/PLN");
  expect(risk.correlations[risk.labels.indexOf("AAPL")][risk.labels.indexOf("MSFT")]).toBeCloseTo(0.4510, 4);
  expect(risk.portfolioFxCorrelation).toBeCloseTo(0.4533, 4);
  expect(risk.contributions.find(c => c.ticker === "NVDA")!.value * 100).toBeCloseTo(43.25, 2);
  expect(risk.contributions.find(c => c.ticker === "AMZN")!.value * 100).toBeCloseTo(17.19, 2);
  expect(risk.contributions.reduce((sum, contribution) => sum + contribution.value, 0)).toBeCloseTo(1, 12);
});

it("reproduces VaR and ES and runs deterministic Monte Carlo", () => {
  const [h95, h99, p95, p99, mc95] = risk.losses;
  expect(h95.var * 100).toBeCloseTo(1.8380, 4);
  expect(h95.es * 100).toBeCloseTo(2.5948, 4);
  expect(h95.varPln).toBeCloseTo(66_193.96, 2);
  expect(h99.var * 100).toBeCloseTo(3.1255, 4);
  expect(h99.es * 100).toBeCloseTo(3.9074, 4);
  expect(p95.var * 100).toBeCloseTo(1.8512, 4);
  expect(p99.var * 100).toBeCloseTo(2.6795, 4);
  expect(p95.es * 100).toBeCloseTo(2.3591, 4);
  expect(p99.es * 100).toBeCloseTo(3.0913, 4);
  expect(Math.abs(mc95.var / p95.var - 1)).toBeLessThanOrEqual(0.1);
  expect(analyzeRisk(market.prices, market.fx, portfolio).losses).toEqual(risk.losses);
});

it("bins all 1258 observations, including the upper boundary", () => {
  expect(risk.bins).toHaveLength(50);
  expect(risk.bins.reduce((sum, bin) => sum + bin.count, 0)).toBe(1258);
  expect(histogram([-1, 0, 1, 2, 3], 2).map(bin => bin.count)).toEqual([2, 3]);
});

it("reproduces all seven stress tests and reconciles each split", () => {
  const results = runStressTests(market, portfolio);
  const expected = [-532_852.57, -597_310.88, -128_320.09, -720_301.31, 360_150.66, -360_150.66, -568_340.58];
  expect(results).toHaveLength(expected.length);
  results.forEach((result, i) => {
    expect(result.impact).toBeCloseTo(expected[i], 2);
    expect(result.fraction * portfolio.last.value).toBeCloseTo(result.stocks + result.currency, 7);
  });
});
