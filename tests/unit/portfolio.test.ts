import { describe, expect, it } from "vitest";
import { loadData } from "@/lib/data/load";
import { calculateKpis, calculatePortfolio, equalWeights } from "@/lib/portfolio/valuation";
import { encodeWeights, normalizeWeights, parseWeights, weightPercentInput, withWeights } from "@/lib/portfolio/weights";

describe("reference portfolio", () => {
  const market = loadData();
  const initial = market.portfolio.initialValuePln;
  const portfolio = calculatePortfolio(market, market.portfolio.weights, initial);

  it("reproduces portfolio and benchmark KPIs", () => {
    const metrics = calculateKpis(portfolio);
    expect(portfolio.last.value).toBeCloseTo(3_601_506.57, 2);
    expect(metrics.returns).toHaveLength(1258);
    expect(metrics.totalReturn * 100).toBeCloseTo(260.15, 2);
    expect(metrics.annualReturn * 100).toBeCloseTo(29.26, 2);
    expect(metrics.annualVolatility * 100).toBeCloseTo(17.06, 2);
    expect(metrics.sharpe).toBeCloseTo(1.591, 3);
    expect(metrics.trough.value * 100).toBeCloseTo(-17.26, 2);
    expect(metrics.trough.time).toBe("2016-02-11");
    const benchmark = calculatePortfolio(market, equalWeights([...market.prices.keys()]), initial);
    expect(benchmark.last.value).toBeCloseTo(2_973_374.08, 2);
    expect((benchmark.last.value / initial - 1) * 100).toBeCloseTo(197.34, 2);
  });

  it("reconciles stock and FX P&L each day and reproduces drifted weights", () => {
    expect(portfolio.last.stocks).toBeCloseTo(2_321_209.97, 2);
    expect(portfolio.last.currency).toBeCloseTo(280_296.60, 2);
    for (const point of portfolio.series) expect(point.stocks + point.currency).toBeCloseTo(point.value - initial, 7);
    expect(portfolio.holdings.find(h => h.ticker === "NVDA")!.currentWeight * 100).toBeCloseTo(27.85, 2);
    expect(portfolio.holdings.find(h => h.ticker === "AMZN")!.currentWeight * 100).toBeCloseTo(16.28, 2);
  });
});

it("normalizes valid URL weights, preserves precision and reports unknown names", () => {
  const defaults = { AAPL: 1 };
  const tickers = ["AAPL", "MSFT"];
  expect(parseWeights("AAPL:30,MSFT:10,XYZ:60", tickers, defaults))
    .toEqual({ weights: { AAPL: 0.75, MSFT: 0.25 }, invalid: false, unknown: ["XYZ"] });
  const tiny = { AAPL: 100, MSFT: 1e-8 };
  const href = withWeights("/risk", encodeWeights(tiny));
  const raw = new URL(href, "http://localhost").searchParams.get("w")!;
  expect(parseWeights(raw, tickers, defaults).weights).toEqual(normalizeWeights(tiny));
  for (const raw of ["AAPL:-1", "AAPL:0", "AAPL:", "AAPL:1,AAPL:2", ["AAPL:1"], "XYZ:25"]) {
    expect(parseWeights(raw, tickers, defaults)).toMatchObject({ weights: defaults, invalid: true });
  }
  expect(parseWeights(undefined, tickers, defaults).invalid).toBe(false);
  expect(() => normalizeWeights({ AAPL: 0 })).toThrow(RangeError);
  expect(weightPercentInput(0.07)).toBe("7");
  expect(weightPercentInput(1e-22)).toBe("1e-20");
});
