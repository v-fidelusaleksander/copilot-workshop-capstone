import type { Metadata } from "next";
import { PageHeader, Panel } from "@/components/dashboard";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { direction, formatDate, formatPln, formatSignedPercent, formatSignedPln } from "@/lib/format";
import { loadPortfolio } from "@/lib/market";
import { historicalStress, hypotheticalStress } from "@/lib/risk";

export const metadata: Metadata = { title: "Stres-testy" };

const episodes = [
  { title: "Wyprzedaż w sierpniu 2015", start: "2015-08-20", end: "2015-08-25" },
  { title: "Skok zmienności w lutym 2018", start: "2018-02-01", end: "2018-02-05" },
];

const shocks = [
  { title: "Przecena akcji w USA", stocks: -0.2, fx: 0 },
  { title: "Umocnienie złotego", stocks: 0, fx: -0.1 },
  { title: "Przecena akcji i mocniejszy dolar", stocks: -0.2, fx: 0.1 },
];

export default async function StressPage() {
  const { history } = await loadPortfolio();
  const last = history[history.length - 1];

  return (
    <>
      <PageHeader title="Stres-testy" description="Sprawdź, co działo się z portfelem w wybranych okresach i jak zareagowałby na zadane szoki." />
      <div className="stack">
        <Panel title="Scenariusze historyczne" description="Rzeczywista zmiana wyceny w PLN między zamknięciami pierwszej i ostatniej sesji okna.">
          <Table className="data-table" aria-label="Scenariusze historyczne">
            <TableHeader><TableRow>
              <TableHead scope="col">Epizod</TableHead><TableHead scope="col">Okres</TableHead>
              <TableHead scope="col">Zmiana (%)</TableHead><TableHead scope="col">Wynik (PLN)</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {episodes.map(({ title, start, end }) => {
                const result = historicalStress(history, start, end);
                return (
                  <TableRow key={title}>
                    <TableHead scope="row">{title}</TableHead>
                    <TableCell>{result ? `${formatDate(result.first.date)} – ${formatDate(result.last.date)}` : "Brak sesji w oknie"}</TableCell>
                    <TableCell className={direction(result?.fraction ?? 0)}>{result ? formatSignedPercent(result.fraction) : "—"}</TableCell>
                    <TableCell className={direction(result?.amount ?? 0)}>{result ? formatSignedPln(result.amount) : "—"}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Panel>
        <Panel title="Scenariusze hipotetyczne"
          description={`Punkt wyjścia: ${formatPln(last.value)} (${formatDate(last.date)}). Szok cen jest taki sam dla wszystkich akcji, a efekt walutowy działa równocześnie.`}>
          <Table className="data-table" aria-label="Scenariusze hipotetyczne">
            <TableHeader><TableRow>
              <TableHead scope="col">Scenariusz</TableHead><TableHead scope="col">Ceny akcji (USD)</TableHead>
              <TableHead scope="col">Kurs USD/PLN</TableHead><TableHead scope="col">Zmiana (%)</TableHead><TableHead scope="col">Wynik (PLN)</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {shocks.map(({ title, stocks, fx }) => {
                const result = hypotheticalStress(last.value, stocks, fx);
                return (
                  <TableRow key={title}>
                    <TableHead scope="row">{title}</TableHead>
                    <TableCell>{formatSignedPercent(stocks)}</TableCell><TableCell>{formatSignedPercent(fx)}</TableCell>
                    <TableCell className={direction(result.fraction)}>{formatSignedPercent(result.fraction)}</TableCell>
                    <TableCell className={direction(result.amount)}>{formatSignedPln(result.amount)}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Panel>
      </div>
    </>
  );
}
