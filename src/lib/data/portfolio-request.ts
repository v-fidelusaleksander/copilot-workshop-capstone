import { loadData } from "./load";
import { calculatePortfolio } from "@/lib/portfolio/valuation";
import { parseWeights } from "@/lib/portfolio/weights";

export function getPortfolioRequest(raw: string | string[] | undefined) {
  const data = loadData();
  const selection = parseWeights(raw, data.companies.map(company => company.ticker), data.portfolio.weights);
  return { data, selection, portfolio: calculatePortfolio(data, selection.weights, data.portfolio.initialValuePln) };
}
