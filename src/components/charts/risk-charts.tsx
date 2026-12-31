"use client";

import { Bar, BarChart, CartesianGrid, ReferenceLine, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import type { histogram } from "@/lib/risk/analysis";
import { formatNumber, formatPercent } from "@/lib/presentation";

const contributionConfig = { value: { label: "Udział w ryzyku", color: "var(--chart-1)" } } satisfies ChartConfig;
const histogramConfig = { count: { label: "Liczba sesji", color: "var(--chart-2)" } } satisfies ChartConfig;

export function ContributionChart({ data }: { data: { ticker: string; value: number }[] }) {
  return (
    <ChartContainer config={contributionConfig} className="stat-chart" role="group" aria-label="Wkład poszczególnych spółek do ryzyka"
      style={{ height: Math.max(175, data.length * 22 + 48) }}>
      <BarChart accessibilityLayer layout="vertical" data={data} margin={{ right: 12, bottom: 4 }} barCategoryGap="23%">
        <CartesianGrid horizontal={false} />
        <XAxis type="number" tickFormatter={value => formatPercent(value, 0)} />
        <YAxis type="category" dataKey="ticker" tickLine={false} axisLine={false} width={57} interval={0} />
        <ReferenceLine x={0} stroke="#7d8d9f" />
        <ChartTooltip content={<ChartTooltipContent formatter={(value) => formatPercent(Number(value))} />} />
        <Bar name="Udział w ryzyku" dataKey="value" fill="var(--color-value)" maxBarSize={18} radius={2} isAnimationActive={false} />
      </BarChart>
    </ChartContainer>
  );
}

export function ReturnHistogram({ bins, var95, var99 }: { bins: ReturnType<typeof histogram>; var95: number; var99: number }) {
  const domain = [bins[0].start, bins[bins.length - 1].end];
  return (
    <>
      <ul className="chart-legend">
        <li><span className="legend-line var95-line" />VaR 95%: {formatPercent(-var95)}</li>
        <li><span className="legend-line var99-line" />VaR 99%: {formatPercent(-var99)}</li>
      </ul>
      <ChartContainer config={histogramConfig} className="stat-chart histogram-chart" role="group" aria-label="Histogram dziennych zwrotów z progami VaR">
        <BarChart accessibilityLayer data={bins} barCategoryGap={1} margin={{ right: 12, bottom: 8 }}>
          <CartesianGrid vertical={false} />
          <XAxis type="number" dataKey="center" domain={domain} allowDataOverflow tickFormatter={value => formatPercent(value, 0)} />
          <YAxis width={42} allowDecimals={false} tickFormatter={formatNumber} />
          <ChartTooltip content={<ChartTooltipContent labelFormatter={(_, payload) => {
            const bin: unknown = payload?.[0]?.payload;
            if (typeof bin === "object" && bin !== null && "start" in bin && "end" in bin &&
              typeof bin.start === "number" && typeof bin.end === "number") {
              return `${formatPercent(bin.start)} do ${formatPercent(bin.end)}`;
            }
            return "Przedział zwrotu";
          }} />} />
          <Bar dataKey="count" fill="var(--color-count)" isAnimationActive={false} />
          <ReferenceLine x={-var95} stroke="#984a0b" strokeWidth={2} strokeDasharray="5 3" />
          <ReferenceLine x={-var99} stroke="#a23350" strokeWidth={2} strokeDasharray="2 3" />
        </BarChart>
      </ChartContainer>
    </>
  );
}
