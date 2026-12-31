import type { Candle } from "@/lib/data/parse";
import { sma } from "./sma";

export const smaPeriods = [20, 50, 200];

export function companyHistory(candles: readonly Candle[]) {
  const closes = candles.map(candle => candle.close);
  const last = candles[candles.length - 1];
  return {
    last,
    totalReturn: last.close / candles[0].close - 1,
    averages: smaPeriods.map(period => sma(closes, period).flatMap((value, i) =>
      value === null ? [] : [{ time: candles[i].time, value }],
    )),
  };
}
