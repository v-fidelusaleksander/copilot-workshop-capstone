import type { Metadata } from "next";
import { CorrelationGrid } from "@/components/correlation-grid";
import { ContributionChart, ReturnHistogram } from "@/components/charts/risk-charts";
import { DataPeriod, PageHeading, Panel, WeightNotice } from "@/components/dashboard";
import { PageShell } from "@/components/page-shell";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getPortfolioRequest } from "@/lib/data/portfolio-request";
import { analyzeRisk } from "@/lib/risk/analysis";
import { formatPercent, formatPln, formatRatio } from "@/lib/presentation";

export const metadata: Metadata = { title: "Ryzyko" };
const methods = { historical: "Historyczna", parametric: "Parametryczna", simulation: "Monte Carlo" };

export default async function RiskPage({ searchParams }: PageProps<"/risk">) {
  const { w } = await searchParams;
  const { data, selection, portfolio } = getPortfolioRequest(w);
  const risk = analyzeRisk(data.prices, data.fx, portfolio);
  const [var95, var99] = risk.losses;
  return (
    <PageShell path="/risk" weights={w}>
      <PageHeading title="Ryzyko portfela" description="Miary jednodniowego ryzyka, współzależności zwrotów i wkład poszczególnych pozycji."><DataPeriod dates={data.dates} /></PageHeading>
      <WeightNotice {...selection} />
      <Panel title="Wartość zagrożona (VaR) i oczekiwana strata (ES)"
        description={`Wyniki 1-dniowe dla końcowych wag i wartości ${formatPln(portfolio.last.value)}. VaR to próg straty, a ES to średnia strata w ogonie rozkładu.`}>
        <Table scrollLabel="Przewijana tabela VaR i ES">
          <TableCaption className="sr-only">VaR i ES dla trzech metod obliczeń</TableCaption>
          <TableHeader><TableRow>
            <TableHead scope="col">Metoda</TableHead>
            <TableHead scope="col" className="text-right">Poziom ufności</TableHead>
            <TableHead scope="col" className="text-right">VaR (%)</TableHead>
            <TableHead scope="col" className="text-right">VaR (PLN)</TableHead>
            <TableHead scope="col" className="text-right">ES (%)</TableHead>
            <TableHead scope="col" className="text-right">ES (PLN)</TableHead>
          </TableRow></TableHeader>
          <TableBody>{risk.losses.map(row => (
            <TableRow key={`${row.method}-${row.confidence}`}>
              <TableCell>{methods[row.method]}</TableCell>
              <TableCell className="text-right">{formatPercent(row.confidence / 100, 0)}</TableCell>
              <TableCell className="text-right">{formatPercent(row.var, 4)}</TableCell>
              <TableCell className="text-right">{formatPln(row.varPln)}</TableCell>
              <TableCell className="text-right">{formatPercent(row.es, 4)}</TableCell>
              <TableCell className="text-right">{formatPln(row.esPln)}</TableCell>
            </TableRow>
          ))}</TableBody>
        </Table>
      </Panel>
      <div className="split-layout risk-layout">
        <Panel title="Rozkład dziennych zwrotów" description="50 równych przedziałów; kreski oznaczają historyczne progi VaR.">
          <ReturnHistogram bins={risk.bins} var95={var95.var} var99={var99.var} />
        </Panel>
        <Panel title="Wkład do ryzyka" description="Udział pozycji w wariancji portfela przy wagach końcowych.">
          <ContributionChart data={[...risk.contributions].sort((a, b) => b.value - a.value)} />
        </Panel>
      </div>
      <Panel title="Macierz korelacji" description={`Dzienne zwroty akcji w PLN i zmiana USD/PLN. Korelacja portfela z USD/PLN: ${formatRatio(risk.portfolioFxCorrelation)}.`}>
        <CorrelationGrid labels={risk.labels} values={risk.correlations} />
      </Panel>
    </PageShell>
  );
}
