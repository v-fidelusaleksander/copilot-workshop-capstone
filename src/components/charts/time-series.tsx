"use client";

import { useCallback, useEffect, useRef } from "react";
import {
  AreaSeries, CandlestickSeries, ColorType, HistogramSeries, LineSeries, LineStyle, createChart,
  type IChartApi, type Time,
} from "lightweight-charts";
import type { Candle } from "@/lib/data/parse";
import type { Point } from "@/lib/portfolio/valuation";
import { formatCompact, formatDate, formatPercent, formatUsd } from "@/lib/presentation";
import { Button } from "@/components/ui/button";

const colors = { ink: "#425568", grid: "#e7edf1", border: "#d9e3eb", up: "#147a6d", down: "#ba4258" };

function useChart<T>(setup: (chart: IChartApi) => T) {
  const container = useRef<HTMLDivElement>(null);
  const chart = useRef<IChartApi | null>(null);
  const series = useRef<T | null>(null);
  useEffect(() => {
    if (!container.current) return;
    const instance = createChart(container.current, {
      autoSize: true,
      layout: { background: { type: ColorType.Solid, color: "#ffffff" }, textColor: colors.ink, attributionLogo: true },
      localization: {
        locale: "pl-PL",
        timeFormatter: (time: Time) => typeof time === "object"
          ? formatDate(`${time.year}-${String(time.month).padStart(2, "0")}-${String(time.day).padStart(2, "0")}`)
          : typeof time === "string" ? formatDate(time) : formatDate(new Date(time * 1000).toISOString()),
      },
      grid: { horzLines: { color: colors.grid }, vertLines: { color: colors.grid } },
      rightPriceScale: { borderColor: colors.border },
      timeScale: { borderColor: colors.border, minBarSpacing: 0.1 },
    });
    chart.current = instance;
    series.current = setup(instance);
    return () => { chart.current = null; series.current = null; instance.remove(); };
  }, [setup]);
  return { container, chart, series };
}

const plotStyles = {
  comparison: { format: (value: number) => `${formatCompact(value)} zł`, primary: "#087c70", secondary: "#536e9a" },
  drawdown: { format: (value: number) => formatPercent(value, 1), primary: "#b53f5c", secondary: "#536e9a" },
};

function showRecent(chart: IChartApi | null, history: readonly { time: string }[]) {
  const to = history.at(-1)?.time;
  if (to) chart?.timeScale().setVisibleRange({ from: history[Math.max(0, history.length - 252)].time, to });
}

function RangeControls({ recent, full }: { recent: () => void; full: () => void }) {
  return (
    <div className="chart-controls" role="group" aria-label="Zakres dat wykresu">
      <Button type="button" size="sm" variant="outline" onClick={recent}>Ostatnie 252 sesje</Button>
      <Button type="button" size="sm" variant="outline" onClick={full}>Cały okres</Button>
    </div>
  );
}

export function LinePlot({ primary, secondary, variant, label }: {
  primary: Point[]; secondary?: Point[]; variant: keyof typeof plotStyles; label: string;
}) {
  const setup = useCallback((instance: IChartApi) => {
    const { format, primary, secondary } = plotStyles[variant];
    const priceFormat = { type: "custom" as const, formatter: format, minMove: variant === "drawdown" ? 0.001 : 1 };
    if (variant === "drawdown") {
      return { primary: instance.addSeries(AreaSeries, {
        lineColor: primary, topColor: "rgba(181, 63, 92, 0.16)", bottomColor: "rgba(181, 63, 92, 0.03)",
        priceFormat, priceLineVisible: false, lastValueVisible: false, lineWidth: 2,
      }) };
    }
    return {
      primary: instance.addSeries(LineSeries, { color: primary, lineWidth: 2, priceFormat, priceLineVisible: false, lastValueVisible: false }),
      secondary: instance.addSeries(LineSeries, { color: secondary, lineStyle: LineStyle.Dashed, lineWidth: 2, priceFormat, priceLineVisible: false, lastValueVisible: false }),
    };
  }, [variant]);
  const { chart, container, series } = useChart(setup);

  useEffect(() => {
    series.current?.primary.setData(primary);
    series.current?.secondary?.setData(secondary ?? []);
    chart.current?.timeScale().fitContent();
  }, [chart, primary, secondary, series, setup]);

  return (
    <div aria-label={label} role="group">
      <RangeControls recent={() => showRecent(chart.current, primary)} full={() => chart.current?.timeScale().fitContent()} />
      <div ref={container} className="time-frame" />
    </div>
  );
}

const averageColors = ["#1465a5", "#a05b12", "#794b98"];

function setupCompanyChart(chart: IChartApi) {
  const price = chart.addSeries(CandlestickSeries, {
    upColor: colors.up, downColor: colors.down, wickUpColor: colors.up, wickDownColor: colors.down,
    borderVisible: false, priceFormat: { type: "custom", formatter: formatUsd, minMove: 0.01 },
  });
  const averages = averageColors.map(color => chart.addSeries(LineSeries, {
    color, lineWidth: 1, priceLineVisible: false, lastValueVisible: false,
  }));
  const volume = chart.addSeries(HistogramSeries, {
    priceFormat: { type: "volume" }, priceLineVisible: false, lastValueVisible: false,
  }, 1);
  chart.panes()[1].setHeight(95);
  return { price, volume, averages };
}

export function VolumePriceChart({ candles, averages, ticker }: { candles: Candle[]; averages: Point[][]; ticker: string }) {
  const { chart, container, series } = useChart(setupCompanyChart);
  useEffect(() => {
    series.current?.price.setData(candles);
    series.current?.volume.setData(candles.map(({ time, open, close, volume }) => ({
      time, value: volume, color: close >= open ? "rgba(20, 122, 109, 0.45)" : "rgba(186, 66, 88, 0.45)",
    })));
    series.current?.averages.forEach((line, i) => line.setData(averages[i]));
    showRecent(chart.current, candles);
  }, [chart, candles, averages, series]);
  return (
    <div role="group" aria-label={`Notowania ${ticker}: cena, średnie kroczące i wolumen`}>
      <RangeControls recent={() => showRecent(chart.current, candles)} full={() => chart.current?.timeScale().fitContent()} />
      <div ref={container} className="time-frame company-frame" />
    </div>
  );
}
