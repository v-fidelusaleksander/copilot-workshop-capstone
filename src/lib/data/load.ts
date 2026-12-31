import { readFileSync } from "node:fs";
import { join } from "node:path";
import { companiesSchema, fxSchema, parsePrices, portfolioSchema } from "./parse";
import { alignFx } from "@/lib/portfolio/fx-align";

const read = (file: string) => readFileSync(join(process.cwd(), "data", file), "utf8");

function readDataset() {
  const prices = parsePrices(read("prices.csv"));
  const companies = companiesSchema.parse(JSON.parse(read("companies.json")));
  const portfolio = portfolioSchema.parse(JSON.parse(read("portfolio.json")));
  const { rates } = fxSchema.parse(JSON.parse(read("usdpln_nbp.json")));
  const dates = prices.values().next().value?.map(({ time }) => time) ?? [];
  if (dates[0] !== portfolio.startDate || new Set(companies.map(c => c.ticker)).size !== companies.length ||
    companies.length !== prices.size || companies.some(({ ticker }) => {
      const history = prices.get(ticker);
      return !history || history.length !== dates.length || history.some(({ time }, i) => time !== dates[i]);
    }) || Object.keys(portfolio.weights).some(ticker => !prices.has(ticker))) {
    throw new Error("Niezgodne kalendarze notowań lub tickery w danych wejściowych.");
  }
  return { prices, companies, portfolio, dates, fx: alignFx(dates, rates) };
}

let dataset: ReturnType<typeof readDataset> | undefined;

export function loadData() {
  return dataset ??= readDataset();
}
