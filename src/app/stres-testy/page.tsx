import type { Metadata } from "next";
import { PageHeading, Panel } from "@/components/structure";
import { stressScenarios } from "@/lib/analytics";
import { loadMarket } from "@/lib/data";
import { formatDate, formatMoney, formatSignedPercent } from "@/lib/format";

export const metadata: Metadata = { title: "Stres-testy" };

const tone = (value: number) => value < 0 ? "negative" : value > 0 ? "positive" : undefined;

export default async function StressPage() {
  const { history } = await loadMarket();
  const last = history[history.length - 1];
  const { historical, hypothetical } = stressScenarios(history);

  return (
    <>
      <PageHeading section="04 / SYMULACJE" title="Stres-testy"
        description={`Wpływ szoków cenowych i walutowych na portfel o wartości ${formatMoney(last.value)}.`}
        from={history[0].time} to={last.time} />
      <Panel title="Scenariusze historyczne" description="Rzeczywiste zmiany cen akcji i USD/PLN zastosowane do pozycji z końca okresu.">
        <div className="data-table" tabIndex={0} role="region" aria-label="Przewijana tabela scenariuszy historycznych">
          <table className="scenarios">
            <caption className="sr-only">Scenariusze historyczne i ich wpływ na portfel</caption>
            <thead><tr>
              <th className="row-label" scope="col">Zdarzenie</th>
              <th className="row-label" scope="col">Okres</th>
              <th scope="col">USD/PLN</th><th scope="col">Zmiana portfela</th><th scope="col">Wynik w PLN</th>
            </tr></thead>
            <tbody>
              {historical.map(({ name, from, to, result }) => (
                <tr key={name}>
                  <th className="row-label" scope="row">{name}</th>
                  <td className="row-label">{formatDate(from)} – {formatDate(to)}</td>
                  {result ? <>
                    <td>{formatSignedPercent(result.fx)}</td>
                    <td data-tone={tone(result.fraction)}>{formatSignedPercent(result.fraction)}</td>
                    <td data-tone={tone(result.pnl)}>{formatMoney(result.pnl)}</td>
                  </> : <td colSpan={3}>Brak notowań dla tego okresu</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <Panel title="Scenariusze hipotetyczne" description="Zadane jednorazowe szoki, bez przypisywania im prawdopodobieństwa.">
        <div className="data-table" tabIndex={0} role="region" aria-label="Przewijana tabela scenariuszy hipotetycznych">
          <table className="scenarios">
            <caption className="sr-only">Scenariusze hipotetyczne i ich wpływ na portfel</caption>
            <thead><tr>
              <th className="row-label" scope="col">Szok</th><th scope="col">Akcje w USD</th>
              <th scope="col">USD/PLN</th><th scope="col">Zmiana portfela</th><th scope="col">Wynik w PLN</th>
            </tr></thead>
            <tbody>
              {hypothetical.map(({ name, stock, fx, fraction, pnl }) => (
                <tr key={name}>
                  <th className="row-label" scope="row">{name}</th>
                  <td>{formatSignedPercent(stock)}</td><td>{formatSignedPercent(fx)}</td>
                  <td data-tone={tone(fraction)}>{formatSignedPercent(fraction)}</td>
                  <td data-tone={tone(pnl)}>{formatMoney(pnl)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <details className="method">
        <summary>Jak łączymy zmiany cen i kursu?</summary>
        <p>Dla każdej pozycji mnożymy (1 + zmiana ceny w USD) przez (1 + zmiana USD/PLN). W scenariuszach historycznych każda spółka ma własną zmianę ceny, a w hipotetycznych szok cenowy jest wspólny dla wszystkich spółek. Rosnący USD/PLN może zmniejszać stratę z akcji.</p>
      </details>
    </>
  );
}
