import type { Metadata } from "next";
import { ShieldAlert } from "lucide-react";
import { Metric, PageHeading, Panel } from "@/components/structure";
import { riskMetrics } from "@/lib/analytics";
import { loadMarket } from "@/lib/data";
import { formatInteger, formatMoney, formatPercent, formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "Ryzyko" };

export default async function RiskPage() {
  const { portfolio, history } = await loadMarket();
  const symbols = Object.keys(portfolio.weights);
  const labels = [...symbols, "USD/PLN"];
  const risk = riskMetrics(history, symbols);
  return (
    <>
      <PageHeading section="03 / POMIAR RYZYKA" title="Ryzyko portfela"
        description="Jak duża może być jednodniowa strata i które pozycje poruszają się razem?"
        from={history[0].time} to={history[history.length - 1].time} />
      <Panel title="Wartość zagrożona (VaR)" description={`Metoda historyczna · 1 sesja · ${formatInteger(risk.sessions)} obserwacji`}>
        <div className="metrics two">
          {risk.varLevels.map(({ confidence, loss, fraction }) => (
            <Metric key={confidence} label={`VaR ${formatInteger(confidence * 100)}%`} value={formatMoney(loss)}
              note={`${formatPercent(fraction)} ostatniej wartości portfela`} icon={ShieldAlert} />
          ))}
        </div>
        <p className="method risk-note">Przy VaR 95% model wskazuje, że w około 5% sesji strata może przekroczyć podaną kwotę. VaR nie określa maksymalnej możliwej straty.</p>
      </Panel>
      <Panel title="Macierz korelacji" description="Korelacja Pearsona dziennych zwrotów akcji w PLN i zmian kursu USD/PLN.">
        <div className="data-table" tabIndex={0} role="region" aria-label="Przewijana macierz korelacji">
          <table className="corr">
            <caption className="sr-only">Korelacje dziennych stóp zwrotu</caption>
            <thead><tr><th scope="col">Instrument</th>{labels.map((label) => <th key={label} scope="col">{label}</th>)}</tr></thead>
            <tbody>
              {risk.correlations.map((row, i) => (
                <tr key={labels[i]}>
                  <th scope="row">{labels[i]}</th>
                  {row.map((value, j) => (
                    <td key={labels[j]} style={value === null ? undefined : {
                      background: `color-mix(in srgb, ${value < 0 ? "#9e4e53" : "#337a66"} ${Math.abs(value) * 100}%, #20272d)`,
                    }}>{value === null ? "—" : formatPrice(value)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="method risk-key">−1 · przeciwny kierunek <span aria-hidden="true" /> +1 · ten sam kierunek</p>
      </Panel>
      <details className="method">
        <summary>Jak liczymy VaR?</summary>
        <p>Porządkujemy dzienne straty portfela od najmniejszej do największej, wybieramy empiryczny kwantyl 95% lub 99% i mnożymy go przez ostatnią wartość portfela. Wartość jest szacunkiem opartym na zachowaniu portfela w tym okresie, nie prognozą.</p>
      </details>
    </>
  );
}
