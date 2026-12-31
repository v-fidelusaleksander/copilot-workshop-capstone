import type { Metadata } from "next";
import { DataPeriod, PageHeading, Panel, WeightNotice } from "@/components/dashboard";
import { PageShell } from "@/components/page-shell";
import { StressChart } from "@/components/charts/stress-chart";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getPortfolioRequest } from "@/lib/data/portfolio-request";
import { runStressTests } from "@/lib/stress/scenarios";
import { formatDate, formatPercent, formatPln, formatSignedPln, signClass } from "@/lib/presentation";

export const metadata: Metadata = { title: "Stres-testy" };

export default async function StressPage({ searchParams }: PageProps<"/stress">) {
  const { w } = await searchParams;
  const { data, selection, portfolio } = getPortfolioRequest(w);
  const results = runStressTests(data, portfolio);
  return (
    <PageShell path="/stress" weights={w}>
      <PageHeading title="Stres-testy" description="Ile zyskałby lub stracił portfel w czasie wyprzedaży, zmiany kursu dolara lub szoku sektorowego?"><DataPeriod dates={data.dates} /></PageHeading>
      <WeightNotice {...selection} />
      <Panel title="Wpływ scenariuszy na wartość" description={`Punktem odniesienia są końcowe pozycje o łącznej wartości ${formatPln(portfolio.last.value)}.`}>
        <StressChart data={results.map(({ name, impact }) => ({ name, impact }))} />
      </Panel>
      <Panel title="Wyniki scenariuszy" description="W scenariuszach historycznych wpływ waluty obejmuje zmianę kursu po uwzględnieniu ruchu cen akcji.">
        <Table scrollLabel="Przewijana tabela wyników stres-testów">
          <TableCaption className="sr-only">Siedem scenariuszy historycznych i hipotetycznych</TableCaption>
          <TableHeader><TableRow>
            <TableHead scope="col">Scenariusz</TableHead>
            <TableHead scope="col" className="text-right">Zmiana w PLN</TableHead>
            <TableHead scope="col" className="text-right">Zmiana w %</TableHead>
            <TableHead scope="col" className="text-right">Akcje (PLN)</TableHead>
            <TableHead scope="col" className="text-right">USD/PLN (PLN)</TableHead>
          </TableRow></TableHeader>
          <TableBody>{results.map(result => (
            <TableRow key={result.name}>
              <TableCell className="scenario-cell">
                <div className="flex flex-wrap items-center gap-2">
                  <strong>{result.name}</strong>
                  <Badge variant={result.kind === "historical" ? "secondary" : "outline"}>
                    {result.kind === "historical" ? "Historyczny" : "Hipotetyczny"}
                  </Badge>
                </div>
                <p className="subtle-copy">{result.description}</p>
                {result.kind === "historical" ? <p className="scenario-date">{formatDate(result.from)} – {formatDate(result.to)}</p> : null}
              </TableCell>
              <TableCell className={`text-right ${signClass(result.impact)}`}>{formatSignedPln(result.impact)}</TableCell>
              <TableCell className={`text-right ${signClass(result.fraction)}`}>{formatPercent(result.fraction)}</TableCell>
              <TableCell className="text-right">{result.kind === "historical" ? formatSignedPln(result.stocks) : "—"}</TableCell>
              <TableCell className="text-right">{result.kind === "historical" ? formatSignedPln(result.currency) : "—"}</TableCell>
            </TableRow>
          ))}</TableBody>
        </Table>
      </Panel>
    </PageShell>
  );
}
