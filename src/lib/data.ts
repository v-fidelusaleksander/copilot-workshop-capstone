import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { cache } from "react";
import { companiesSchema, parsePrices, portfolioSchema, ratesSchema, valuePortfolio } from "./market";

const read = (file: string) => readFile(path.join(process.cwd(), "data", file), "utf8");

export const loadMarket = cache(async () => {
  const [portfolioJson, companyJson, ratesJson, csv] = await Promise.all([
    read("portfolio.json"), read("companies.json"), read("usdpln_nbp.json"), read("prices.csv"),
  ]);
  const portfolio = portfolioSchema.parse(JSON.parse(portfolioJson));
  const companies = companiesSchema.parse(JSON.parse(companyJson));
  const rates = ratesSchema.parse(JSON.parse(ratesJson)).rates;
  const prices = parsePrices(csv);
  return { portfolio, companies, prices, rates, history: valuePortfolio(portfolio, prices, rates) };
});
