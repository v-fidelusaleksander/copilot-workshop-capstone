import { z } from "zod";

const ticker = z.string().regex(/^[A-Z]+$/);
const positive = z.number().positive();
const date = z.iso.date();

export const portfolioSchema = z.object({
  name: z.string().min(1),
  baseCurrency: z.literal("PLN"),
  initialValuePln: positive,
  startDate: date,
  rebalancing: z.literal("none"),
  weights: z.record(ticker, positive).refine(
    (weights) => Math.abs(Object.values(weights).reduce((sum, weight) => sum + weight, 0) - 1) < 1e-8,
    "Portfolio weights must sum to 1",
  ),
});

export const companiesSchema = z.array(z.object({
  ticker,
  name: z.string().min(1),
  sector: z.string().min(1),
})).min(1);

export const ratesSchema = z.object({
  rates: z.array(z.object({ date, mid: positive })).min(1),
});

const candleSchema = z.object({
  time: date,
  open: positive,
  high: positive,
  low: positive,
  close: positive,
  volume: z.number().int().nonnegative(),
}).refine(({ open, high, low, close }) => low <= Math.min(open, close) && high >= Math.max(open, close));

export type Candle = z.infer<typeof candleSchema>;
export type Portfolio = z.infer<typeof portfolioSchema>;
export type Prices = Map<string, Candle[]>;

export function parsePrices(csv: string): Prices {
  const [header, ...lines] = csv.trim().split(/\r?\n/);
  if (header !== "date,open,high,low,close,volume,Name" || !lines.length) {
    throw new Error("Invalid prices CSV header or empty price history");
  }
  const prices: Prices = new Map();
  for (const line of lines) {
    const [time, open, high, low, close, volume, symbol, ...extra] = line.split(",");
    if (extra.length || !volume) throw new Error(`Invalid price row for ${symbol} on ${time}`);
    const name = ticker.parse(symbol);
    const candle = candleSchema.parse({
      time, open: Number(open), high: Number(high), low: Number(low), close: Number(close), volume: Number(volume),
    });
    const series = prices.get(name);
    if (series) series.push(candle);
    else prices.set(name, [candle]);
  }
  for (const [name, series] of prices) {
    series.sort((a, b) => a.time.localeCompare(b.time));
    if (series.some((bar, i) => i > 0 && series[i - 1].time === bar.time)) {
      throw new Error(`Duplicate price date for ${name}`);
    }
  }
  return prices;
}

export function alignRates(times: string[], rates: z.infer<typeof ratesSchema>["rates"]) {
  const sorted = rates.toSorted((a, b) => a.date.localeCompare(b.date));
  if (sorted.some((rate, i) => i > 0 && sorted[i - 1].date === rate.date)) {
    throw new Error("Duplicate FX date");
  }
  let i = -1;
  return times.map((time) => {
    while (i + 1 < sorted.length && sorted[i + 1].date <= time) i++;
    if (i < 0) throw new Error(`No USD/PLN rate on or before ${time}`);
    return sorted[i].mid;
  });
}

export function convertCandles(candles: Candle[], rates: z.infer<typeof ratesSchema>["rates"]) {
  const fx = alignRates(candles.map(({ time }) => time), rates);
  return candles.map((bar, i) => ({
    ...bar,
    open: bar.open * fx[i],
    high: bar.high * fx[i],
    low: bar.low * fx[i],
    close: bar.close * fx[i],
  }));
}

export function valuePortfolio(portfolio: Portfolio, prices: Prices, rates: z.infer<typeof ratesSchema>["rates"]) {
  const symbols = Object.keys(portfolio.weights);
  const closes = symbols.map((symbol) => {
    const bars = prices.get(symbol);
    if (!bars?.length) throw new Error(`Missing prices for ${symbol}`);
    return new Map(bars.map(({ time, close }) => [time, close]));
  });
  const times = [...closes[0].keys()].sort().filter(
    (time) => time >= portfolio.startDate && closes.every((series) => series.has(time)),
  );
  if (times.length < 3) throw new Error("Not enough shared trading sessions to calculate portfolio risk");
  const fx = alignRates(times, rates);
  const initial = closes.map((series) => series.get(times[0])! * fx[0]);
  return times.map((time, i) => {
    const usd = closes.map((series) => series.get(time)!);
    const pln = usd.map((close) => close * fx[i]);
    const relatives = pln.map((close, j) => close / initial[j]);
    const positions = relatives.map((ratio, j) => ratio * portfolio.weights[symbols[j]] * portfolio.initialValuePln);
    return {
      time, fx: fx[i], usd, pln, positions,
      value: positions.reduce((sum, value) => sum + value, 0),
      benchmark: relatives.reduce((sum, ratio) => sum + ratio, 0) / symbols.length * portfolio.initialValuePln,
    };
  });
}

export type Valuation = ReturnType<typeof valuePortfolio>[number];
