"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { formatDate, formatFx, formatPercent, formatPln } from "@/lib/format";
import { selectHistory, type HistoryPoint } from "@/lib/portfolio";

const ChartCanvas = dynamic(() => import("./history-chart"), {
  ssr: false,
  loading: () => <div className="chart-canvas chart-loading">Wczytywanie wykresu…</div>,
});

export type ChartPoint = Pick<HistoryPoint, "date" | "pln" | "fx" | "drawdown">;
type Metric = "pln" | "drawdown" | "fx";

const metrics = {
  pln: { label: "Wartość w PLN", format: formatPln, color: "#5141bf" },
  drawdown: { label: "Obsunięcie", format: formatPercent, color: "#a04257" },
  fx: { label: "USD/PLN", format: formatFx, color: "#14736d" },
};

const ranges = [
  { value: "1m", label: "1 mies.", months: 1 },
  { value: "6m", label: "6 mies.", months: 6 },
  { value: "1y", label: "1 rok", months: 12 },
  { value: "all", label: "Całość", months: null },
];

export function HistoryPanel({ history }: { history: ChartPoint[] }) {
  const [metric, setMetric] = useState<Metric>("pln");
  const [range, setRange] = useState(ranges[ranges.length - 1]);
  const [hover, setHover] = useState<{ date: string; value: number } | null>(null);
  const theme = metrics[metric];
  const visible = useMemo(() => selectHistory(history, range.months), [history, range]);
  const data = useMemo(() => visible.map((point) => ({ time: point.date, value: point[metric] })), [visible, metric]);
  const first = visible[0];
  const last = visible[visible.length - 1];

  return (
    <section className="panel history-panel" aria-labelledby="history-heading">
      <header className="panel-header chart-header">
        <div><h2 id="history-heading">Historia portfela</h2><p>Dzienne wyceny na zamknięciu sesji</p></div>
        <ToggleGroup type="single" value={metric} aria-label="Miara na wykresie" className="chart-measures"
          onValueChange={(value) => {
            if (value === "pln" || value === "drawdown" || value === "fx") {
              setMetric(value);
              setHover(null);
            }
          }}>
          <ToggleGroupItem value="pln">Wartość</ToggleGroupItem>
          <ToggleGroupItem value="drawdown">Obsunięcie</ToggleGroupItem>
          <ToggleGroupItem value="fx">USD/PLN</ToggleGroupItem>
        </ToggleGroup>
      </header>
      <div className="chart-toolbar">
        <div className="chart-reading" data-testid="chart-reading">
          <span className="chart-dot" style={{ backgroundColor: theme.color }} aria-hidden="true" />
          <span>{theme.label}</span>
          <strong>{theme.format(hover?.value ?? last[metric])}</strong>
          <time dateTime={hover?.date ?? last.date}>{formatDate(hover?.date ?? last.date)}</time>
        </div>
        <ToggleGroup type="single" value={range.value} aria-label="Zakres dat" className="chart-ranges"
          onValueChange={(value) => {
            const next = ranges.find((item) => item.value === value);
            if (next) {
              setRange(next);
              setHover(null);
            }
          }}>
          {ranges.map(({ value, label }) => <ToggleGroupItem key={value} value={value}>{label}</ToggleGroupItem>)}
        </ToggleGroup>
      </div>
      <ChartCanvas data={data} metric={metric} color={theme.color} onHover={setHover} />
      <footer className="chart-footer" aria-live="polite">
        <span>{formatDate(first.date)} – {formatDate(last.date)}</span>
        <span>{visible.length} sesji</span>
        <span className="sr-only">{theme.label}: od {theme.format(first[metric])} do {theme.format(last[metric])}</span>
      </footer>
    </section>
  );
}
