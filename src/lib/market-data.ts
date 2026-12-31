import { z } from "zod";

const date = z.iso.date();
const positive = z.number().finite().positive();
const ticker = z.string().regex(/^[A-Z][A-Z0-9.-]*$/);

const portfolioSchema = z.object({
  name: z.string().min(1),
  baseCurrency: z.literal("PLN"),
  initialValuePln: positive,
  startDate: date,
  rebalancing: z.literal("none"),
  weights: z.record(ticker, positive).refine(
    (weights) => Math.abs(Object.values(weights).reduce((sum, weight) => sum + weight, 0) - 1) < 1e-10,
    "Initial portfolio weights must sum to 1",
  ),
});

const companySchema = z.object({ ticker, name: z.string().min(1), sector: z.string().min(1) });
const fxSchema = z.object({
  currency: z.literal("USD"),
  rates: z.array(z.object({ date, mid: positive })).min(1),
});

export type MarketData = ReturnType<typeof parseMarketData>;

export function parseMarketData(portfolioJson: string, companyJson: string, pricesCsv: string, fxJson: string) {
  const portfolio = portfolioSchema.parse(JSON.parse(portfolioJson));
  const companies = new Map(
    z.array(companySchema).parse(JSON.parse(companyJson)).map((company) => [company.ticker, company]),
  );
  const holdings = Object.entries(portfolio.weights).map(([symbol, weight]) => {
    const company = companies.get(symbol);
    if (!company) throw new Error(`Missing company metadata for ${symbol}`);
    return { ...company, weight };
  });

  const held = new Set(holdings.map(({ ticker }) => ticker));
  const [header, ...rows] = pricesCsv.trim().split(/\r?\n/);
  if (header !== "date,open,high,low,close,volume,Name") throw new Error("Unexpected price CSV header");
  const sessions = new Map<string, Map<string, number>>();
  for (const row of rows) {
    const columns = row.split(",");
    if (columns.length !== 7) throw new Error("Unexpected price CSV row");
    const [day, , , , close, , symbol] = columns;
    if (!held.has(symbol)) continue;
    const sessionDate = date.parse(day);
    const prices = sessions.get(sessionDate) ?? new Map<string, number>();
    if (prices.has(symbol)) throw new Error(`Duplicate close for ${symbol} on ${sessionDate}`);
    prices.set(symbol, positive.parse(Number(close)));
    sessions.set(sessionDate, prices);
  }
  const rates = fxSchema.parse(JSON.parse(fxJson)).rates.sort((a, b) => a.date.localeCompare(b.date));
  if (rates.some((rate, index) => rate.date === rates[index - 1]?.date)) {
    throw new Error("Duplicate USD/PLN rate date");
  }
  return { portfolio, holdings, sessions, rates };
}
