import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BarChart3, CircleDollarSign, TrendingUp, Wallet } from "lucide-react";
import { CompanySelect } from "@/components/company-select";
import { MarketChart } from "@/components/market-chart";
import { Metric, PageHeading, Panel } from "@/components/structure";
import { change } from "@/lib/analytics";
import { loadMarket } from "@/lib/data";
import { formatInteger, formatPrice, formatSignedPercent } from "@/lib/format";
import { convertCandles } from "@/lib/market";

export const metadata: Metadata = { title: "Spółka" };

export default async function StockPage({ searchParams }: {
  searchParams: Promise<{ symbol?: string | string[] }>;
}) {
  const [{ symbol }, { companies, prices, rates, portfolio }] = await Promise.all([searchParams, loadMarket()]);
  const ticker = symbol ?? Object.keys(portfolio.weights)[0];
  const company = companies.find((item) => item.ticker === ticker);
  const usd = typeof ticker === "string" ? prices.get(ticker) : undefined;
  if (!company || !usd) notFound();

  const bars = convertCandles(usd, rates);
  const last = bars[bars.length - 1];
  const movement = change(bars[bars.length - 2].close, last.close);

  return (
    <>
      <PageHeading section="02 / NOTOWANIA" title="Spółka"
        description="Dzienne notowania akcji z przeliczeniem na PLN oraz wolumen transakcji."
        from={bars[0].time} to={last.time} />
      <div className="metrics">
        <Metric label="Kurs zamknięcia" value={`${formatPrice(last.close)} zł`} note="Ostatnia sesja" icon={Wallet} />
        <Metric label="Kurs w USD" value={`${formatPrice(usd[usd.length - 1].close)} USD`} note="Przed przeliczeniem" icon={CircleDollarSign} />
        <Metric label="Zmiana dzienna w PLN" value={formatSignedPercent(movement)} note="Względem poprzedniej sesji"
          icon={TrendingUp} tone={movement >= 0 ? "positive" : "negative"} />
        <Metric label="Wolumen" value={formatInteger(last.volume)} note="Liczba akcji w obrocie" icon={BarChart3} />
      </div>
      <Panel title={`${company.ticker} · ${company.name}`} description="Cena otwarcia, maksimum, minimum i zamknięcia (PLN) oraz wolumen (akcje)."
        extra={<CompanySelect value={company.ticker} companies={companies.filter(({ ticker }) => prices.has(ticker))} />}>
        <MarketChart key={company.ticker} kind="stock" data={bars} />
      </Panel>
      <p className="method">Każdą świecę przeliczamy według jednego kursu średniego NBP: z dnia sesji lub ostatniego wcześniejszego dnia publikacji. Waluta nie wpływa na wolumen.</p>
    </>
  );
}
