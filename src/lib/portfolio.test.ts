import { describe, expect, it } from "vitest";
import { parseMarketData } from "./market-data";
import { measureRisk, selectHistory, valuePortfolio } from "./portfolio";

const dates = ["2020-01-02", "2020-01-03", "2020-01-06"];
const portfolio = {
  name: "Test", baseCurrency: "PLN", initialValuePln: 1000, startDate: dates[0],
  rebalancing: "none", weights: { AAA: 0.6, BBB: 0.4 },
};
const companies = [
  { ticker: "AAA", name: "First", sector: "Technology" },
  { ticker: "BBB", name: "Second", sector: "Energy" },
];
const csv = [
  "date,open,high,low,close,volume,Name",
  ...dates.flatMap((date, index) => [
    `${date},0,0,0,${[10, 20, 10][index]},1,AAA`,
    `${date},0,0,0,20,1,BBB`,
  ]),
].join("\n");
const rates = { currency: "USD", rates: [
  { date: dates[2], mid: 5 }, { date: dates[0], mid: 4 },
] };
const parse = (input = portfolio, prices = csv) => parseMarketData(
  JSON.stringify(input), JSON.stringify(companies), prices, JSON.stringify(rates),
);

describe("buy-and-hold valuation", () => {
  it("uses the last known FX rate and reconciles the stock and currency effects", () => {
    const result = valuePortfolio(parse());
    expect(result.history.map((point) => point.pln)).toEqual([1000, 1600, 1250]);
    expect(result.history[1]).toMatchObject({ fx: 4, carriedFx: true });
    expect(result.positions[0]).toMatchObject({ ticker: "AAA", value: 750, weight: 0.6, returnPln: 0.25 });
    expect(result.stockEffect).toBe(0);
    expect(result.fxEffect).toBe(250);
    expect(result.risk.maxDrawdown).toBeCloseTo(-0.21875);
  });

  it("rejects incomplete held positions instead of partially valuing the portfolio", () => {
    expect(() => valuePortfolio(parse(portfolio, csv.replace(/\n2020-01-03.*BBB/, "")))).toThrow("Missing close for BBB");
    expect(() => parse({ ...portfolio, weights: { AAA: 0.6, BBB: 0.3 } })).toThrow("weights must sum");
  });

  it("allocates the combined stock and exchange-rate move to the currency effect", () => {
    const changed = csv.replace("2020-01-06,0,0,0,10,1,AAA", "2020-01-06,0,0,0,15,1,AAA");
    const result = valuePortfolio(parse(portfolio, changed));
    expect(result.profitPln).toBe(625);
    expect(result.stockEffect).toBe(300);
    expect(result.fxEffect).toBe(325);
  });

  it("computes sample volatility and the nearest-rank historical loss threshold", () => {
    const history = valuePortfolio(parse()).history;
    const risk = measureRisk(history);
    expect(risk.valueAtRisk).toBeCloseTo(0.21875);
    expect(risk.volatility).toBeCloseTo((0.6 + 0.21875) * Math.sqrt(252 / 2));
  });
});

it("clamps calendar ranges when the previous month has fewer days", () => {
  const history = ["2020-02-28", "2020-02-29", "2020-03-31"].map((date) => ({ date }));
  expect(selectHistory(history, 1)).toEqual(history.slice(1));
  expect(selectHistory(history, null)).toEqual(history);
});
