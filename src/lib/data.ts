import { z } from "zod";

const ticker = z.string().regex(/^[A-Z][A-Z0-9.-]*$/);
const positive = z.number().positive();
const portfolioSchema = z.object({
  name: z.string().min(1),
  baseCurrency: z.literal("PLN"),
  initialValuePln: positive,
  startDate: z.iso.date(),
  rebalancing: z.literal("none"),
  weights: z.record(ticker, positive).refine(
    (weights) => Math.abs(Object.values(weights).reduce((a, b) => a + b, 0) - 1) < 1e-10,
    "Portfolio weights must sum to 1",
  ),
});
const fxSchema = z.object({
  currency: z.literal("USD"),
  rates: z.array(z.object({ date: z.iso.date(), mid: positive })).min(1),
});
const companiesSchema = z.array(z.object({ ticker, name: z.string().min(1) })).min(1);
const price = z.string().regex(/^\d+(?:\.\d+)?$/).transform(Number).pipe(positive);
const volume = z.string().regex(/^\d+$/).transform(Number).pipe(z.int().nonnegative());
const barSchema = z.tuple([z.iso.date(), price, price, price, price, volume, ticker])
  .refine(([, open, high, low, close]) => low <= Math.min(open, close) && high >= Math.max(open, close));

export type Portfolio = z.infer<typeof portfolioSchema>;
export type Rate = z.infer<typeof fxSchema>["rates"][number];
export type Company = z.infer<typeof companiesSchema>[number];
export type Bar = { date: string; open: number; high: number; low: number; close: number; volume: number };
export type Prices = ReadonlyMap<string, readonly Bar[]>;

function sortUnique<T extends { date: string }>(rows: T[], source: string) {
  rows.sort((a, b) => a.date.localeCompare(b.date));
  if (rows.some((row, i) => row.date === rows[i - 1]?.date)) {
    throw new Error(`Duplicate date in ${source}`);
  }
  return rows;
}

export function parsePrices(csv: string): Prices {
  const [header, ...lines] = csv.trim().split(/\r?\n/);
  if (header !== "date,open,high,low,close,volume,Name" || !lines.length) {
    throw new Error("Invalid prices.csv header or missing prices");
  }
  const prices = new Map<string, Bar[]>();
  for (const [i, line] of lines.entries()) {
    const result = barSchema.safeParse(line.split(","));
    if (!result.success) throw new Error(`Invalid prices.csv row ${i + 2}`, { cause: result.error });
    const [date, open, high, low, close, volume, symbol] = result.data;
    const bars = prices.get(symbol) ?? [];
    bars.push({ date, open, high, low, close, volume });
    prices.set(symbol, bars);
  }
  for (const [symbol, bars] of prices) sortUnique(bars, symbol);
  return prices;
}

export function parseData(portfolio: string, prices: string, fx: string, companies: string) {
  const parsedPrices = parsePrices(prices);
  const parsedPortfolio = portfolioSchema.parse(JSON.parse(portfolio));
  const bySymbol = new Map(companiesSchema.parse(JSON.parse(companies)).map((item) => [item.ticker, item]));
  const availableCompanies = [...parsedPrices.keys()].sort().map((symbol) => {
    const company = bySymbol.get(symbol);
    if (!company) throw new Error(`Company metadata missing for ${symbol}`);
    return company;
  });
  return {
    portfolio: parsedPortfolio,
    prices: parsedPrices,
    rates: sortUnique(fxSchema.parse(JSON.parse(fx)).rates, "NBP"),
    companies: availableCompanies,
  };
}
