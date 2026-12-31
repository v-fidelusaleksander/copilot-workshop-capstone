import { StockView } from "@/components/stock-view";
import { loadMarket } from "@/lib/market";

export const dynamicParams = false;

export async function generateStaticParams() {
  const { companies } = await loadMarket();
  return companies.map(({ ticker }) => ({ ticker }));
}

export default async function TickerPage({ params }: { params: Promise<{ ticker: string }> }) {
  const { ticker } = await params;
  return <StockView ticker={ticker} />;
}
