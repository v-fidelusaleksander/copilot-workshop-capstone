import { z } from "zod";

const date = z.iso.date();
const ticker = z.string().regex(/^[A-Z][A-Z.]*$/);
const positive = z.number().positive();
const candle = z.tuple([date, positive, positive, positive, positive, z.number().int().nonnegative(), ticker]);
export const companiesSchema = z.array(z.object({ ticker, name: z.string().min(1), sector: z.string().min(1) }));
export const fxSchema = z.object({
  rates: z.array(z.object({ date, mid: positive, no: z.string() })).nonempty(),
});
export const portfolioSchema = z.object({
  name: z.string().min(1), baseCurrency: z.literal("PLN"), initialValuePln: positive,
  startDate: date, rebalancing: z.literal("none"), weights: z.record(ticker, positive),
});

export type Company = z.infer<typeof companiesSchema>[number];
export type FxRate = z.infer<typeof fxSchema>["rates"][number];
export type Candle = { time: string; open: number; high: number; low: number; close: number; volume: number };

export function parsePrices(csv: string) {
  const [header, ...lines] = csv.trim().split(/\r?\n/);
  if (header !== "date,open,high,low,close,volume,Name") throw new Error("Nieprawidłowy nagłówek prices.csv.");
  const prices = new Map<string, Candle[]>();
  for (const [index, line] of lines.entries()) {
    const [day, ...columns] = line.split(",");
    const symbol = columns.pop();
    const parsed = candle.safeParse([day, ...columns.map(value => value === "" ? NaN : Number(value)), symbol]);
    if (!parsed.success) throw new Error(`Nieprawidłowy wiersz prices.csv: ${index + 2}.`, { cause: parsed.error });
    const [time, open, high, low, close, volume, name] = parsed.data;
    const history = prices.get(name) ?? [];
    if (history.length && history[history.length - 1].time >= time) throw new Error(`Nieuporządkowane notowania: ${name}, ${time}.`);
    history.push({ time, open, high, low, close, volume });
    prices.set(name, history);
  }
  return prices;
}
