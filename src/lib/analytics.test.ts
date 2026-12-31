import { describe, expect, it } from "vitest";
import { correlation, drawdowns, historicalVar, portfolioMetrics, stressImpact } from "./analytics";
import type { Valuation } from "./market";

describe("risk analytics", () => {
  it("measures drawdown from the running high and resets at new highs", () => {
    const result = drawdowns([100, 120, 90, 110, 125]);
    expect(result).toEqual([0, 0, -0.25, expect.closeTo(-1 / 12), 0]);
  });

  it("annualizes the sample standard deviation of daily returns", () => {
    const history: Valuation[] = [100, 110, 99].map((value) => ({
      value, time: "", benchmark: value, fx: 1, usd: [value], pln: [value], positions: [value],
    }));
    const result = portfolioMetrics(history);
    expect(result.totalReturn).toBeCloseTo(-0.01);
    expect(result.maxDrawdown).toBeCloseTo(-0.1);
    expect(result.annualVolatility).toBeCloseTo(Math.sqrt(0.02 * 252));
  });

  it("distinguishes positive, negative and undefined correlation", () => {
    expect(correlation([1, 2, 4], [2, 4, 8])).toBeCloseTo(1);
    expect(correlation([1, 2, 4], [8, 4, 2])).toBeLessThan(-0.9);
    expect(correlation([1, 2, 4], [2, 2, 2])).toBeNull();
  });

  it("selects the nearest-rank loss quantile rather than the return upper tail", () => {
    const sample = [-0.08, -0.04, ...Array.from({ length: 18 }, () => 0.02)];
    expect(historicalVar(sample, 0.95)).toBe(0.04);
    expect(historicalVar(sample, 0.99)).toBe(0.08);
    expect(historicalVar([0.01, 0.02], 0.95)).toBe(0);
  });

  it("compounds stock and currency shocks at current position sizes", () => {
    const result = stressImpact([750, 250], [-0.2, 0.1], -0.1);
    expect(result.pnl).toBeCloseTo(-212.5);
    expect(result.fraction).toBeCloseTo(-0.2125);
  });
});
