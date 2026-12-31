"use client";

import { Bar, BarChart, CartesianGrid, Rectangle, ReferenceLine, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { formatCompact, formatSignedPln } from "@/lib/presentation";

const config = { impact: { label: "Wpływ na wartość", color: "var(--chart-3)" } } satisfies ChartConfig;

export function StressChart({ data }: { data: { name: string; impact: number }[] }) {
  return (
    <ChartContainer config={config} className="stat-chart stress-chart" role="group" aria-label="Wpływ siedmiu scenariuszy na wartość w złotych">
      <BarChart accessibilityLayer layout="vertical" data={data} margin={{ right: 12, bottom: 8 }} barCategoryGap="25%">
        <CartesianGrid horizontal={false} />
        <XAxis type="number" tickFormatter={value => `${formatCompact(value)} zł`} />
        <YAxis type="category" dataKey="name" width={112} tickLine={false} axisLine={false} interval={0} />
        <ReferenceLine x={0} stroke="#60758a" />
        <ChartTooltip content={<ChartTooltipContent formatter={value => formatSignedPln(Number(value))} />} />
        <Bar name="Zmiana wartości" dataKey="impact" isAnimationActive={false} maxBarSize={24}
          shape={({ value, ...geometry }) => <Rectangle {...geometry} radius={2}
            fill={typeof value === "number" && value > 0 ? "var(--chart-1)" : "var(--color-impact)"} />} />
      </BarChart>
    </ChartContainer>
  );
}
