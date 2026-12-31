import { describe, expect, it } from "vitest";
import { loadData } from "@/lib/data/load";
import { parsePrices } from "@/lib/data/parse";
import { alignFx } from "@/lib/portfolio/fx-align";

describe("market data", () => {
  it("loads 29 complete histories on one calendar", () => {
    const { prices, companies, dates, fx } = loadData();
    expect(companies).toHaveLength(29);
    expect(prices.size).toBe(29);
    expect(dates).toHaveLength(1259);
    expect(dates[0]).toBe("2013-02-08");
    expect(dates.at(-1)).toBe("2018-02-07");
    for (const history of prices.values()) expect(history.map(row => row.time)).toEqual(dates);
    expect(fx[0].mid).toBe(3.1056);
    expect(fx.at(-1)?.mid).toBe(3.3677);
    const missing = fx.filter(rate => rate.sourceDate !== rate.date);
    expect(missing).toHaveLength(35);
    expect(missing.every(rate => rate.sourceDate < rate.date)).toBe(true);
  });

  it("uses the most recent past quote, never a future quote", () => {
    const rates = [{ date: "2017-01-03", mid: 4, no: "2" }, { date: "2017-01-01", mid: 3, no: "1" }];
    expect(alignFx(["2017-01-02", "2017-01-03"], rates).map(rate => rate.mid)).toEqual([3, 4]);
    expect(() => alignFx(["2016-12-31"], rates)).toThrow(/USD\/PLN/);
  });

  it("rejects malformed or duplicate OHLCV rows", () => {
    const header = "date,open,high,low,close,volume,Name\n";
    const row = "2017-01-01,2,3,1,2,20,ABC";
    expect(() => parsePrices(`${header}${row}\n${row}`)).toThrow(/ABC/);
    expect(() => parsePrices(`${header}2017-01-01,2,3,1,2,,ABC`)).toThrow(/2/);
  });
});
