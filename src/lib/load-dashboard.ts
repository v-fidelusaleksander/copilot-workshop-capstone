import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { parseMarketData } from "./market-data";
import { valuePortfolio } from "./portfolio";

export async function loadDashboard() {
  const read = (file: string) => readFile(join(process.cwd(), "data", file), "utf8");
  const [portfolio, companies, prices, rates] = await Promise.all([
    read("portfolio.json"), read("companies.json"), read("prices.csv"), read("usdpln_nbp.json"),
  ]);
  return valuePortfolio(parseMarketData(portfolio, companies, prices, rates));
}
