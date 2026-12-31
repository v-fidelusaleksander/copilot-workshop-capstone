import { notFound } from "next/navigation";
import { Metrics, PageHeader, Panel } from "./dashboard";
import { StockPicker } from "./stock-picker";
import { TimeChart } from "./time-chart";
import { direction, formatCompact, formatDate, formatSignedPercent, formatUsd } from "@/lib/format";
import { loadMarket } from "@/lib/market";
import { returns } from "@/lib/portfolio";

export async function StockView({ ticker }: { ticker?: string }) {
  const { companies, prices } = await loadMarket();
  const company = ticker === undefined ? companies[0] : companies.find((item) => item.ticker === ticker);
  if (!company) notFound();
  const bars = prices.get(company.ticker);
  if (!bars?.length) throw new Error(`Missing candles for ${company.ticker}`);
  const last = bars[bars.length - 1];
  const previous = bars[bars.length - 2];
  const [change] = previous ? returns([previous.close, last.close]) : [];

  return (
    <>
      <PageHeader title="Spółka" description="Dzienne notowania akcji w USD i liczba akcji w obrocie.">
        <StockPicker companies={companies} ticker={company.ticker} />
      </PageHeader>
      <div className="stack">
        <Metrics items={[
          { label: "Ostatnie zamknięcie", value: formatUsd(last.close), note: formatDate(last.date) },
          { label: "Zmiana sesyjna", value: change === undefined ? "—" : formatSignedPercent(change),
            note: "Względem poprzedniego zamknięcia", tone: change === undefined ? undefined : direction(change) },
          { label: "Wolumen sesji", value: formatCompact(last.volume), note: "Liczba akcji w obrocie" },
        ]} />
        <Panel title={`${company.ticker} · ${company.name}`}
          description={`Cena otwarcia, maksimum, minimum i zamknięcie (góra); wolumen (dół). Dane: ${formatDate(bars[0].date)} – ${formatDate(last.date)}.`}
          legend={<div className="legend"><span><i className="key gain" />Wzrost</span><span><i className="key loss" />Spadek</span></div>}>
          <TimeChart kind="stock" label={`Świece i wolumen ${company.ticker}`} data={bars} />
        </Panel>
      </div>
    </>
  );
}
