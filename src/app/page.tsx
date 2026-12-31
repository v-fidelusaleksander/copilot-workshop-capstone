import { Activity, ArrowDownToLine, TrendingUp, Wallet } from "lucide-react";
import Link from "next/link";
import { MarketChart } from "@/components/market-chart";
import { Metric, PageHeading, Panel } from "@/components/structure";
import { portfolioMetrics } from "@/lib/analytics";
import { loadMarket } from "@/lib/data";
import { formatMoney, formatPercent, formatSignedPercent } from "@/lib/format";

export default async function Dashboard() {
  const { portfolio, history } = await loadMarket();
  const metrics = portfolioMetrics(history);
  const last = history[history.length - 1];
  const holdings = Object.keys(portfolio.weights).map((symbol, i) => ({
    symbol, weight: last.positions[i] / last.value,
  })).sort((a, b) => b.weight - a.weight);

  return (
    <>
      <PageHeading section="01 / WYNIKI" title="Pulpit portfela"
        description={`${portfolio.name} · ${holdings.length} spółek amerykańskich wycenianych w złotych.`}
        from={history[0].time} to={last.time} />
      <div className="metrics">
        <Metric label="Wartość portfela" value={formatMoney(metrics.value)} note="Na koniec okresu" icon={Wallet} />
        <Metric label="Stopa zwrotu" value={formatSignedPercent(metrics.totalReturn)} note="Od początku okresu"
          icon={TrendingUp} tone={metrics.totalReturn >= 0 ? "positive" : "negative"} />
        <Metric label="Zmienność roczna" value={formatPercent(metrics.annualVolatility)}
          note="Na podstawie dziennych zwrotów" icon={Activity} />
        <Metric label="Maks. obsunięcie" value={formatPercent(metrics.maxDrawdown)}
          note="Od szczytu do dołka" icon={ArrowDownToLine} tone="negative" />
      </div>
      <Panel title="Wartość portfela w czasie" description="Portfel i benchmark równoważony na starcie, w PLN."
        extra={<div className="legend"><span><i />Portfel</span><span><i className="benchmark" />Benchmark</span></div>}>
        <MarketChart kind="portfolio" data={history.map(({ time, value, benchmark }) => ({ time, value, benchmark }))} />
      </Panel>
      <div className="split">
        <Panel title="Obsunięcie kapitału" description="Spadek względem dotychczasowego szczytu wartości portfela.">
          <MarketChart kind="drawdown" data={history.map(({ time }, i) => ({ time, value: metrics.drawdown[i] }))} />
        </Panel>
        <Panel title="Największe pozycje" description="Udziały pięciu największych pozycji na koniec okresu.">
          <ul className="holdings">
            {holdings.slice(0, 5).map(({ symbol, weight }) => (
              <li key={symbol} className="holding">
                <Link href={`/spolka?symbol=${symbol}`}>{symbol}</Link>
                <div className="holding-track" aria-hidden="true"><span style={{ width: `${weight * 100}%` }} /></div>
                <span className="holding-value">{formatPercent(weight)}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <details className="method">
        <summary>Jak wyceniamy portfel i benchmark?</summary>
        <p>Obie serie startują od {formatMoney(portfolio.initialValuePln)}. Benchmark obejmuje te same spółki, ale każda ma taki sam udział na początku. Liczba akcji w każdej serii pozostaje stała. Do przeliczenia cen zamknięcia używamy ostatniego dostępnego kursu średniego NBP z dnia sesji lub wcześniejszego. Nie doliczamy dywidend ani nie odejmujemy kosztów.</p>
        <p>Zmienność annualizujemy na podstawie 252 sesji. Zmiana zakresu wykresu nie zmienia statystyk całego okresu.</p>
      </details>
    </>
  );
}
