import type { Metadata } from "next";
import { Metrics, PageHeader, Panel } from "@/components/dashboard";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDecimal, formatPercent, formatPln } from "@/lib/format";
import { loadPortfolio } from "@/lib/market";
import { returns } from "@/lib/portfolio";
import { correlations, historicalVaR } from "@/lib/risk";

export const metadata: Metadata = { title: "Ryzyko" };

export default async function RiskPage() {
  const { portfolio, history } = await loadPortfolio();
  const tickers = Object.keys(portfolio.weights);
  const matrix = correlations(history);
  const daily = returns(history.map(({ value }) => value));
  const first = history[0];
  const last = history[history.length - 1];
  const levels = [0.95, 0.99].map((confidence) => ({ confidence, result: historicalVaR(daily, confidence, last.value) }));

  return (
    <>
      <PageHeader title="Ryzyko" description="Razem czy osobno? Zobacz, jak poruszały się spółki i jak duże były jednodniowe straty portfela."
        period={[first.date, last.date]} />
      <div className="stack">
        <Metrics items={[
          ...levels.map(({ confidence, result }) => ({
            label: `VaR ${formatPercent(confidence)} · 1 sesja`,
            value: result ? formatPercent(result.fraction) : "—",
            note: result ? `${formatPln(result.amount)} przy ostatniej wycenie` : "Za mało obserwacji",
          })),
          { label: "Próba historyczna", value: String(daily.length), note: "Dziennych zwrotów portfela" },
        ]} />
        <Panel title="Korelacje spółek" description="Współczynnik Pearsona dla dziennych stóp zwrotu w PLN. +1 oznacza pełną dodatnią zależność liniową, −1 pełną ujemną, a 0 brak zależności liniowej.">
          <Table className="matrix" aria-label="Macierz korelacji spółek">
            <TableHeader>
              <TableRow><TableHead scope="col">Spółka</TableHead>{tickers.map((ticker) => <TableHead key={ticker} scope="col">{ticker}</TableHead>)}</TableRow>
            </TableHeader>
            <TableBody>
              {matrix.map((row, i) => (
                <TableRow key={tickers[i]}>
                  <TableHead scope="row">{tickers[i]}</TableHead>
                  {row.map((value, j) => <TableCell key={tickers[j]} data-tone={tone(value, i === j)}>
                    {value === null ? "—" : formatDecimal(value)}
                  </TableCell>)}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Panel>
        <Panel title="Jak czytać VaR?" description="Value at Risk to próg straty, a nie maksymalna możliwa strata.">
          <p className="section-copy">VaR 95% to 95. percentyl historycznych jednodniowych strat portfela, którego wagi zmieniały się wraz z cenami. Przeliczamy ten próg na PLN według ostatniej wyceny. Straty mogą przekraczać próg; rozkład historyczny nie gwarantuje wyniku w przyszłości.</p>
        </Panel>
      </div>
    </>
  );
}

function tone(value: number | null, diagonal: boolean) {
  if (value === null) return undefined;
  if (diagonal) return "self";
  if (value < 0) return "negative";
  if (value >= 0.7) return "strong";
  return value >= 0.35 ? "medium" : "weak";
}
