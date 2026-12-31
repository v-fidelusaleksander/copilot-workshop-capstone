import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { PageShell } from "@/components/page-shell";
import { MetricStrip, PageHeading, Panel, WeightNotice } from "@/components/dashboard";
import { VolumePriceChart } from "@/components/charts/time-visuals";
import { loadData } from "@/lib/data/load";
import { companyHistory, smaPeriods } from "@/lib/indicators/company";
import { parseWeights } from "@/lib/portfolio/weights";
import { formatDate, formatPercent, formatUsd, signClass } from "@/lib/presentation";

const sectors: Record<string, string> = {
  Technology: "Technologia", Financials: "Finanse", "Health Care": "Ochrona zdrowia",
  Energy: "Energetyka", "Consumer Staples": "Dobra podstawowe", "Consumer Discretionary": "Dobra uznaniowe",
  Industrials: "Przemysł", Telecommunications: "Telekomunikacja",
};

export async function generateMetadata({ params }: PageProps<"/company/[ticker]">): Promise<Metadata> {
  const { ticker } = await params;
  const company = loadData().companies.find(candidate => candidate.ticker === ticker);
  return { title: company ? `${company.ticker} — ${company.name}` : "Nie znaleziono spółki" };
}

export default async function CompanyPage({ params, searchParams }: PageProps<"/company/[ticker]">) {
  const [{ ticker }, { w }] = await Promise.all([params, searchParams]);
  const { companies, prices, portfolio } = loadData();
  const company = companies.find(candidate => candidate.ticker === ticker);
  const candles = prices.get(ticker);
  if (!company || !candles) notFound();
  const { last, totalReturn, averages } = companyHistory(candles);

  return (
    <PageShell ticker={ticker} weights={w}>
      <PageHeading title={`${ticker} — ${company.name}`} description="Historyczne notowania spółki na rynku amerykańskim.">
        <Badge variant="outline" className="period-badge">{sectors[company.sector] ?? company.sector}</Badge>
      </PageHeading>
      <WeightNotice {...parseWeights(w, [...prices.keys()], portfolio.weights)} />
      <MetricStrip metrics={[
        { label: "Ostatnie zamknięcie", value: formatUsd(last.close), detail: formatDate(last.time) },
        { label: "Zwrot za 5 lat", value: formatPercent(totalReturn), detail: "W USD, bez dywidend", tone: signClass(totalReturn) },
      ]} />
      <Panel title="Cena i wolumen" description="Świece pokazują ceny w USD, a słupki liczbę akcji w obrocie. Przesuń lub oddal wykres, aby zobaczyć pełną historię.">
        <ul className="chart-legend">
          {smaPeriods.map(period => <li key={period}><span className={`legend-line average-${period}`} />SMA {period}</li>)}
          <li>Wolumen w dolnym panelu</li>
        </ul>
        <VolumePriceChart candles={candles} averages={averages} ticker={ticker} />
      </Panel>
    </PageShell>
  );
}
