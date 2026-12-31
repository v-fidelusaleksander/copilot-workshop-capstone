import { describe, expect, it } from "vitest";
import { parsePrices, type Portfolio } from "./data";
import { annualVolatility, drawdowns, returns, valuePortfolio } from "./portfolio";
import { correlations, historicalStress, historicalVaR, hypotheticalStress, pearson } from "./risk";

const csv = `date,open,high,low,close,volume,Name
2020-01-03,20,20,20,20,15,AAA
2020-01-02,10,10,10,10,10,AAA
2020-01-06,5,5,5,5,20,AAA
2020-01-02,5,5,5,5,10,BBB
2020-01-03,5,5,5,5,10,BBB
2020-01-06,5,5,5,5,10,BBB
2020-01-07,5,5,5,5,10,BBB`;
const portfolio: Portfolio = {
  name: "Test", baseCurrency: "PLN", initialValuePln: 1000, startDate: "2020-01-02",
  rebalancing: "none", weights: { AAA: 0.75, BBB: 0.25 },
};
const prices = parsePrices(csv);
const rates = [{ date: "2019-12-31", mid: 4 }, { date: "2020-01-06", mid: 5 }];

describe("PLN portfolio valuation", () => {
  it("uses common, sorted sessions and the latest available rate without looking ahead", () => {
    const history = valuePortfolio(portfolio, prices, rates);
    expect(history.map(({ date, fx }) => [date, fx])).toEqual([
      ["2020-01-02", 4], ["2020-01-03", 4], ["2020-01-06", 5],
    ]);
    expect(history.map(({ value, benchmark }) => [value, benchmark])).toEqual([
      [1000, 1000], [1750, 1500], [781.25, 937.5],
    ]);
    expect(correlations(history)[0][1]).toBeCloseTo(-1);
  });

  it("rejects duplicate or invalid rows and missing history rather than inventing prices or FX", () => {
    expect(() => parsePrices(`${csv}\n2020-01-02,7,7,7,7,10,AAA`)).toThrow(/Duplicate date/);
    expect(() => parsePrices(csv.replace("20,20,20,20", "20,,20,20"))).toThrow(/Invalid prices.csv row 2/);
    expect(() => valuePortfolio(portfolio, prices, rates.slice(1))).toThrow(/No NBP rate/);
    expect(() => valuePortfolio({ ...portfolio, startDate: "2020-01-01" }, prices, rates)).toThrow(/start date/);
  });
});

describe("portfolio risk", () => {
  it("compares drawdown to the running peak and annualizes sample volatility", () => {
    expect(drawdowns([100, 120, 90, 110, 150])).toEqual([0, 0, -0.25, 110 / 120 - 1, 0]);
    expect(returns([100, 125, 100])).toEqual([0.25, 100 / 125 - 1]);
    expect(annualVolatility([0.1, -0.1])).toBeCloseTo(Math.sqrt(0.02 * 252));
    expect(annualVolatility([0.1])).toBeNull();
  });

  it("measures linear correlation and reports undefined correlation for constant series", () => {
    expect(pearson([1, 2, 3], [9, 6, 3])).toBeCloseTo(-1);
    expect(pearson([1, 2, 3], [2, 4, 6])).toBeCloseTo(1);
    expect(pearson([1, 2, 3], [2, 2, 2])).toBeNull();
  });

  it("takes nearest-rank loss quantiles without sorting inputs or reporting a gain as VaR", () => {
    const daily = [-0.12, ...Array<number>(17).fill(0.02), -0.05, 0];
    expect(historicalVaR(daily, 0.95, 10_000)).toEqual({ fraction: 0.05, amount: 500 });
    expect(historicalVaR(daily, 0.99, 10_000)).toEqual({ fraction: 0.12, amount: 1200 });
    expect(daily[0]).toBe(-0.12);
    expect(historicalVaR([0.01, 0.02], 0.95, 1000)).toEqual({ fraction: 0, amount: 0 });
  });

  it("uses closing sessions within a window and compounds price and currency shocks", () => {
    const history = valuePortfolio(portfolio, prices, rates);
    const episode = historicalStress(history, "2020-01-04", "2020-01-06");
    const weekendStart = historicalStress(history, "2020-01-03", "2020-01-07");
    expect(episode).toBeNull();
    expect(weekendStart).toMatchObject({ first: { date: "2020-01-03" }, last: { date: "2020-01-06" }, amount: -968.75 });
    expect(hypotheticalStress(1000, -0.2, 0.1).fraction).toBeCloseTo(-0.12);
    expect(hypotheticalStress(1000, -0.2, 0.1).amount).toBeCloseTo(-120);
  });
});
