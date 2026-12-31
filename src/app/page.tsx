import Link from "next/link";
import { DataPeriod, MetricStrip, PageHeading, Panel, WeightNotice } from "@/components/dashboard";
import { PageShell } from "@/components/page-shell";
import { LinePlot } from "@/components/charts/time-visuals";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { WeightsEditor } from "@/components/weights-editor";
import { getPortfolioRequest } from "@/lib/data/portfolio-request";
import { calculateKpis, calculatePortfolio, equalWeights } from "@/lib/portfolio/valuation";
import { withWeights } from "@/lib/portfolio/weights";
import { formatDate, formatPercent, formatPln, formatRatio, formatSignedPln, signClass } from "@/lib/presentation";

export default async function Home({ searchParams }: PageProps<"/">) {
  const { w } = await searchParams;
  const { data, selection, portfolio } = getPortfolioRequest(w);
  const { last, holdings, initial, series } = portfolio;
  const benchmark = calculatePortfolio(data, equalWeights([...data.prices.keys()]), initial);
  const kpis = calculateKpis(portfolio);
  const benchmarkReturn = benchmark.last.value / initial - 1;
  return (
    <PageShell path="/" weights={w}>
      <PageHeading title="Pulpit portfela" description="Wynik amerykańskich akcji z perspektywy inwestora rozliczającego się w PLN."><DataPeriod dates={data.dates} /></PageHeading>
      <WeightNotice {...selection} />
      <MetricStrip metrics={[
        { label: "Wartość portfela", value: formatPln(last.value), detail: "Na koniec okresu", id: "portfolio-value" },
        { label: "Stopa zwrotu", value: formatPercent(kpis.totalReturn), detail: "Od początku okresu", tone: signClass(kpis.totalReturn) },
        { label: "Zwrot roczny", value: formatPercent(kpis.annualReturn), detail: "W ujęciu rocznym" },
        { label: "Zmienność", value: formatPercent(kpis.annualVolatility), detail: "W ujęciu rocznym" },
        { label: "Maks. obsunięcie", value: formatPercent(kpis.trough.value), detail: formatDate(kpis.trough.time), tone: signClass(kpis.trough.value) },
        { label: "Wskaźnik Sharpe’a", value: formatRatio(kpis.sharpe), detail: "Stopa wolna od ryzyka: 0%" },
      ]} />
      <div className="split-layout">
        <Panel title="Wartość portfela i benchmarku" description="Obie serie startują od tej samej kwoty. Benchmark obejmuje 29 spółek o równych wagach początkowych.">
          <ul className="chart-legend">
            <li><span className="legend-line portfolio-line" />Portfel · {formatPln(last.value)}</li>
            <li><span className="legend-line benchmark-line" />Benchmark · {formatPln(benchmark.last.value)} ({formatPercent(benchmarkReturn)})</li>
          </ul>
          <LinePlot label="Wartość portfela oraz benchmarku w PLN w latach 2013–2018"
            primary={series.map(({ time, value }) => ({ time, value }))}
            secondary={benchmark.series.map(({ time, value }) => ({ time, value }))} variant="comparison" />
        </Panel>
        <Panel title="Źródła wyniku" description="Wkład akcji i kursu dolara w wynik końcowy.">
          <dl className="pnl-list">
            <div><dt>Zmiana cen akcji</dt><dd className={signClass(last.stocks)}>{formatSignedPln(last.stocks)}</dd></div>
            <div><dt>Zmiana kursu USD/PLN</dt><dd className={signClass(last.currency)}>{formatSignedPln(last.currency)}</dd></div>
            <div><dt>Łączny zysk / strata</dt><dd className={signClass(last.value - initial)}>{formatSignedPln(last.value - initial)}</dd></div>
          </dl>
          <p className="subtle-copy">Część akcyjna jest wyliczona przy stałym kursie z pierwszej sesji. Różnica do wyniku w PLN to wpływ waluty.</p>
        </Panel>
      </div>
      <Panel title="Obsunięcie od szczytu" description="Spadek wartości portfela względem najwyższej wartości od początku okresu.">
        <LinePlot label={`Obsunięcie portfela, najniższy punkt ${formatPercent(kpis.trough.value)}: ${formatDate(kpis.trough.time)}`}
          primary={kpis.drawdowns} variant="drawdown" />
      </Panel>
      <WeightsEditor key={JSON.stringify(w)} tickers={[...data.prices.keys()].sort()} weights={selection.weights} defaults={data.portfolio.weights} />
      <Panel title="Skład portfela" description="Wagi zmieniają się wraz z cenami akcji. Portfel nie jest rebalansowany.">
        <Table scrollLabel="Przewijana tabela składu portfela">
          <TableCaption className="sr-only">Pozycje portfela, wagi i wartość końcowa</TableCaption>
          <TableHeader><TableRow>
            <TableHead scope="col">Spółka</TableHead>
            <TableHead scope="col" className="text-right">Waga na starcie</TableHead>
            <TableHead scope="col" className="text-right">Waga na koniec</TableHead>
            <TableHead scope="col" className="text-right">Wartość w PLN</TableHead>
          </TableRow></TableHeader>
          <TableBody>{[...holdings].sort((a, b) => b.value - a.value).map(holding => (
            <TableRow key={holding.ticker}>
              <TableHead scope="row"><Link className="table-link" translate="no" href={withWeights(`/company/${holding.ticker}`, w)}>{holding.ticker}</Link></TableHead>
              <TableCell className="text-right">{formatPercent(holding.initialWeight)}</TableCell>
              <TableCell className="text-right">{formatPercent(holding.currentWeight)}</TableCell>
              <TableCell className="text-right">{formatPln(holding.value)}</TableCell>
            </TableRow>
          ))}</TableBody>
        </Table>
      </Panel>
    </PageShell>
  );
}
