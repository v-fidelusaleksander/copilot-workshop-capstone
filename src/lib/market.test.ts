import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { alignRates, convertCandles, parsePrices, portfolioSchema, ratesSchema, valuePortfolio } from "./market";
import { stressScenarios } from "./analytics";

const csv = `date,open,high,low,close,volume,Name
2020-01-06,26,28,25,26,100,AAA
2020-01-02,10,12,9,10,50,AAA
2020-01-03,12,14,11,12,80,AAA
2020-01-07,33,34,32,33,110,AAA
2020-01-02,20,22,18,20,90,BBB
2020-01-03,20,21,19,20,99,BBB
2020-01-07,18,19,17,18,120,BBB`;

const rates = [{ date: "2020-01-06", mid: 3 }, { date: "2020-01-02", mid: 4 }];
const portfolio = portfolioSchema.parse({
  name: "Test", baseCurrency: "PLN", initialValuePln: 1000, startDate: "2020-01-02",
  rebalancing: "none", weights: { AAA: 0.75, BBB: 0.25 },
});

describe("market data and PLN valuation", () => {
  it("uses the last known FX rate without looking ahead and keeps volume unchanged", () => {
    expect(alignRates(["2020-01-02", "2020-01-03", "2020-01-07"], rates)).toEqual([4, 4, 3]);
    expect(() => alignRates(["2020-01-01"], rates)).toThrow(/No USD\/PLN rate/);
    const bars = convertCandles(parsePrices(csv).get("AAA")!, rates);
    expect(bars[0]).toEqual({ time: "2020-01-02", open: 40, high: 48, low: 36, close: 40, volume: 50 });
  });

  it("starts both buy-and-hold series at the same value and values only shared sessions", () => {
    const history = valuePortfolio(portfolio, parsePrices(csv), rates);
    expect(history.map(({ time }) => time)).toEqual(["2020-01-02", "2020-01-03", "2020-01-07"]);
    expect(history[0]).toMatchObject({ value: 1000, benchmark: 1000, positions: [750, 250] });
    expect(history[1].value).toBeCloseTo(1150);
    expect(history[1].benchmark).toBeCloseTo(1100);
    expect(history[2].value).toBeCloseTo(2025);
    expect(history[2].benchmark).toBeCloseTo(1575);
  });

  it("rejects duplicated bars instead of silently choosing a price", () => {
    expect(() => parsePrices(`${csv}\n2020-01-02,11,12,9,10,50,AAA`)).toThrow(/Duplicate price date/);
  });

  it("values the supplied portfolio and resolves all historical stress windows", () => {
    const read = (file: string) => readFileSync(new URL(`../../data/${file}`, import.meta.url), "utf8");
    const input = portfolioSchema.parse(JSON.parse(read("portfolio.json")));
    const fx = ratesSchema.parse(JSON.parse(read("usdpln_nbp.json")));
    const history = valuePortfolio(input, parsePrices(read("prices.csv")), fx.rates);
    expect(history).toHaveLength(1259);
    expect(history[0].value).toBeCloseTo(input.initialValuePln);
    expect(history[history.length - 1].time).toBe("2018-02-07");
    expect(stressScenarios(history).historical.every(({ result }) => result !== null)).toBe(true);
  });
});
