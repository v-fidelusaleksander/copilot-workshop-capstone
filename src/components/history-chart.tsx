"use client";

import { AreaSeries, ColorType, createChart, type AreaData, type IChartApi, type ISeriesApi } from "lightweight-charts";
import { useEffect, useRef } from "react";
import { formatFx, formatPercent } from "@/lib/format";

const thousands = new Intl.NumberFormat("pl-PL", { maximumFractionDigits: 0 });

export default function HistoryChart({ data, metric, color, onHover }: {
  data: AreaData<string>[];
  metric: "pln" | "drawdown" | "fx";
  color: string;
  onHover: (point: { date: string; value: number } | null) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi>(null);
  const seriesRef = useRef<ISeriesApi<"Area">>(null);

  useEffect(() => {
    if (!container.current) return;
    const chart = createChart(container.current, {
      autoSize: true,
      layout: { background: { type: ColorType.Solid, color: "#fff" }, textColor: "#555b71", fontSize: 11 },
      grid: { vertLines: { visible: false }, horzLines: { color: "#ececf4" } },
      rightPriceScale: { borderVisible: false, scaleMargins: { top: 0.1, bottom: 0.08 } },
      timeScale: { borderColor: "#e5e6f0" },
      localization: { locale: "pl-PL" },
      handleScale: false,
      handleScroll: false,
      crosshair: {
        vertLine: { color: "#a3a1b9", labelVisible: false },
        horzLine: { visible: false, labelVisible: false },
      },
    });
    const series = chart.addSeries(AreaSeries, {
      lineWidth: 2, priceLineVisible: false, lastValueVisible: false,
    });
    chartRef.current = chart;
    seriesRef.current = series;
    chart.subscribeCrosshairMove(({ seriesData, time }) => {
      const point = seriesData.get(series);
      onHover(point && "value" in point && typeof time === "string" ? { date: time, value: point.value } : null);
    });
    return () => {
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, [onHover]);

  useEffect(() => {
    const chart = chartRef.current;
    const series = seriesRef.current;
    if (!series || !chart) return;
    const formatter = metric === "pln"
      ? (value: number) => `${thousands.format(value / 1000)} tys.`
      : metric === "fx" ? formatFx : formatPercent;
    series.applyOptions({
      lineColor: color, topColor: `${color}34`, bottomColor: `${color}05`,
      crosshairMarkerBackgroundColor: color,
      priceFormat: { type: "custom", formatter, minMove: metric === "pln" ? 1 : 0.0001 },
    });
    series.setData(data);
    chart.timeScale().fitContent();
  }, [data, metric, color]);

  return <div ref={container} className="chart-canvas" data-testid="history-chart" aria-hidden="true" />;
}
