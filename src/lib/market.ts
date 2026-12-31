import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cache } from "react";
import { parseData } from "./data";
import { valuePortfolio } from "./portfolio";

export const loadMarket = cache(async () => {
  const [portfolio, prices, fx, companies] = await Promise.all(
    ["portfolio.json", "prices.csv", "usdpln_nbp.json", "companies.json"].map(
      (file) => readFile(join(process.cwd(), "data", file), "utf8"),
    ),
  );
  return parseData(portfolio, prices, fx, companies);
});

export const loadPortfolio = cache(async () => {
  const { portfolio, prices, rates } = await loadMarket();
  return { portfolio, history: valuePortfolio(portfolio, prices, rates) };
});
