"use client";

import {
  AreaSeries, CandlestickSeries, ColorType, HistogramSeries, LineSeries, LineStyle, createChart,
} from "lightweight-charts";
import type { LineData, Time } from "lightweight-charts";
import { useEffect, useRef } from "react";
import type { Bar } from "@/lib/data";
import { formatCompact, formatDate, formatPercent, formatUsd } from "@/lib/format";
import { cn } from "@/lib/utils";

type Props = { label: string } & (
  | { kind: "value"; data: LineData[]; benchmark: LineData[] }
  | { kind: "drawdown"; data: LineData[] }
  | { kind: "stock"; data: readonly Bar[] }
);

const up = "#16745c";
const down = "#b13c4b";

export function TimeChart(props: Props) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!container.current) return;
    const chart = createChart(container.current, {
      autoSize: true,
      layout: { background: { type: ColorType.Solid, color: "#fff" }, textColor: "#526379", attributionLogo: true },
      grid: { vertLines: { visible: false }, horzLines: { color: "#eaf0f6" } },
      timeScale: { borderColor: "#dce5ef", minBarSpacing: 0.1 },
      rightPriceScale: { borderColor: "#dce5ef", minimumWidth: 69 },
      localization: {
        locale: "pl-PL",
        timeFormatter: (time: Time) => typeof time === "string" ? formatDate(time) : chartTimeLabel(time),
      },
    });

    if (props.kind === "value") {
      const priceFormat = { type: "custom", formatter: (value: number) => `${formatCompact(value)} zł`, minMove: 1 } as const;
      chart.addSeries(AreaSeries, {
        lineColor: "#245bcc", topColor: "#245bcc24", bottomColor: "#245bcc03",
        lineWidth: 2, priceLineVisible: false, lastValueVisible: false, priceFormat,
      }).setData(props.data);
      chart.addSeries(LineSeries, {
        color: "#986016", lineStyle: LineStyle.Dashed, lineWidth: 2,
        priceLineVisible: false, lastValueVisible: false, priceFormat,
      }).setData(props.benchmark);
    } else if (props.kind === "drawdown") {
      chart.addSeries(AreaSeries, {
        lineColor: down, topColor: "#b13c4b05", bottomColor: "#b13c4b30", lineWidth: 2,
        priceLineVisible: false, lastValueVisible: false,
        priceFormat: { type: "custom", formatter: formatPercent, minMove: 0.0001 },
      }).setData(props.data);
    } else {
      chart.addSeries(CandlestickSeries, {
        upColor: up, downColor: down, wickUpColor: up, wickDownColor: down,
        borderVisible: false, priceLineVisible: false,
        priceFormat: { type: "custom", formatter: formatUsd, minMove: 0.01 },
      }).setData(props.data.map(({ date, open, high, low, close }) => ({ time: date, open, high, low, close })));
      chart.addSeries(HistogramSeries, {
        priceFormat: { type: "custom", formatter: formatCompact, minMove: 1 }, priceLineVisible: false, lastValueVisible: false,
      }, 1).setData(props.data.map(({ date, open, close, volume }) => ({
        time: date, value: volume, color: close >= open ? "#16745c99" : "#b13c4b99",
      })));
      chart.panes()[0].setStretchFactor(3);
      chart.panes()[1].setStretchFactor(1);
    }

    chart.timeScale().fitContent();
    if (props.kind === "stock") {
      chart.timeScale().setVisibleLogicalRange({ from: Math.max(0, props.data.length - 120), to: props.data.length + 2 });
    }
    return () => chart.remove();
  }, [props]);

  return (
    <>
      <div ref={container} role="group" aria-label={props.label}
        className={cn("chart", props.kind === "stock" && "chart-stock", props.kind === "drawdown" && "chart-short")} />
      <p className="chart-credit">{props.kind === "stock"
        ? "Na start: ostatnie 120 sesji. Przeciągnij, aby sięgnąć do wcześniejszych notowań."
        : "Przeciągnij wykres, aby przesunąć zakres; przewiń, aby zmienić skalę."}</p>
    </>
  );
}

function chartTimeLabel(time: Exclude<Time, string>) {
  const day = typeof time === "number" ? new Date(time * 1000)
    : new Date(Date.UTC(time.year, time.month - 1, time.day));
  return formatDate(day.toISOString());
}
