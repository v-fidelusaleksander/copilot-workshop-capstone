import { Metrics, PageHeader, Panel } from "@/components/dashboard";
import { TimeChart } from "@/components/time-chart";
import { direction, formatPercent, formatPln, formatRate, formatSignedPercent } from "@/lib/format";
import { loadPortfolio } from "@/lib/market";
import { summarize } from "@/lib/portfolio";

export default async function DashboardPage() {
  const { portfolio, history } = await loadPortfolio();
  const { first, last, totalReturn, benchmarkReturn, volatility, maxDrawdown, drawdown } = summarize(history);

  return (
    <>
      <PageHeader title="Pulpit" description={`${portfolio.name} · akcje amerykańskie wyceniane w PLN.`} period={[first.date, last.date]} />
      <div className="stack">
        <Metrics items={[
          { label: "Wartość portfela", value: formatPln(last.value), note: `USD/PLN: ${formatRate(last.fx)}` },
          { label: "Stopa zwrotu", value: formatSignedPercent(totalReturn), note: `Benchmark: ${formatSignedPercent(benchmarkReturn)}`, tone: direction(totalReturn) },
          { label: "Zmienność roczna", value: volatility === null ? "—" : formatPercent(volatility), note: "Na podstawie zwrotów dziennych" },
          { label: "Maksymalne obsunięcie", value: formatPercent(maxDrawdown), note: "Od wcześniejszego szczytu", tone: direction(maxDrawdown) },
        ]} />
        <Panel title="Wartość portfela w czasie"
          description="Benchmark zaczyna od tej samej kwoty, rozłożonej po równo na te same spółki. Oba koszyki bez rebalansowania."
          legend={<div className="legend"><span><i className="key" />Portfel</span><span><i className="key benchmark" />Benchmark</span></div>}>
          <TimeChart kind="value" label="Wykres wartości portfela i benchmarku w PLN"
            data={history.map(({ date, value }) => ({ time: date, value }))}
            benchmark={history.map(({ date, benchmark }) => ({ time: date, value: benchmark }))} />
        </Panel>
        <Panel title="Obsunięcie od szczytu" description="O ile wycena w danym dniu spadła poniżej najwyższej wcześniejszej wartości portfela.">
          <TimeChart kind="drawdown" label="Wykres obsunięcia portfela"
            data={history.map(({ date }, i) => ({ time: date, value: drawdown[i] }))} />
        </Panel>
      </div>
    </>
  );
}
