"use client";

import { useEffect, useRef, useState } from "react";
import {
  AreaSeries, CandlestickSeries, ColorType, createChart, HistogramSeries, LineSeries, LineStyle,
  type IChartApi, type MouseEventParams, type Time,
} from "lightweight-charts";
import type { Candle } from "@/lib/market";
import { formatDate, formatInteger, formatMoney, formatPercent, formatPrice } from "@/lib/format";

type Point = { time: string; value: number; benchmark?: number };
type ChartProps =
  | { kind: "portfolio"; data: (Point & { benchmark: number })[] }
  | { kind: "drawdown"; data: Point[] }
  | { kind: "stock"; data: Candle[] };

const periods = [
  { label: "3M", name: "63 sesje", sessions: 63 },
  { label: "1R", name: "252 sesje", sessions: 252 },
  { label: "Całość", name: "Całość", sessions: 0 },
];

const mint = "#63e3bb";
const lavender = "#a4a8f3";
const rose = "#ff9a97";
const labels = {
  portfolio: "Wykres wartości portfela i benchmarku w PLN",
  drawdown: "Wykres obsunięcia portfela od szczytu",
  stock: "Wykres świecowy w PLN i wolumen obrotu",
};

function setRange(chart: IChartApi, length: number, sessions: number) {
  if (!sessions || sessions >= length) chart.timeScale().fitContent();
  else chart.timeScale().setVisibleLogicalRange({ from: length - sessions, to: length });
}

export function MarketChart(props: ChartProps) {
  const { kind, data } = props;
  const container = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const [period, setPeriod] = useState(kind === "stock" ? 63 : 0);
  const [hovered, setHovered] = useState<string>();
  const current = (hovered && data.find(({ time }) => time === hovered)) || data[data.length - 1];

  useEffect(() => {
    if (!container.current) return;
    const number = new Intl.NumberFormat("pl-PL", { notation: "compact", maximumFractionDigits: 2 });
    const chart = createChart(container.current, {
      autoSize: true,
      layout: { background: { type: ColorType.Solid, color: "#171b20" }, textColor: "#9daaad", fontSize: 11,
        panes: { separatorColor: "#2a3339", separatorHoverColor: "#38484f" } },
      grid: { vertLines: { color: "#20272d" }, horzLines: { color: "#263038" } },
      rightPriceScale: { borderColor: "#2a3339", scaleMargins: { top: 0.1, bottom: 0.1 } },
      timeScale: { borderColor: "#2a3339", rightOffset: 3 },
      localization: {
        locale: "pl-PL",
        timeFormatter: (time: Time) => typeof time === "object"
          ? formatDate(new Date(Date.UTC(time.year, time.month - 1, time.day)).toISOString())
          : typeof time === "number" ? formatDate(new Date(time * 1000).toISOString()) : formatDate(time),
        priceFormatter: kind === "portfolio" ? number.format : formatPrice,
      },
    });
    chartRef.current = chart;
    const common = { priceLineVisible: false, lastValueVisible: false };
    if (kind === "stock") {
      chart.addSeries(CandlestickSeries, {
        ...common, upColor: mint, downColor: rose, wickUpColor: mint, wickDownColor: rose, borderVisible: false,
      }).setData(data);
      chart.addSeries(HistogramSeries, {
        ...common, priceFormat: { type: "volume" },
      }, 1).setData(data.map(({ time, volume, open, close }) => ({
        time, value: volume, color: close >= open ? "#3d8b77" : "#91575a",
      })));
      chart.panes()[1].setHeight(Math.round(container.current.clientHeight * 0.24));
    } else {
      chart.addSeries(AreaSeries, {
        ...common,
        lineColor: kind === "portfolio" ? mint : rose,
        topColor: kind === "portfolio" ? "#63e3bb3d" : "#ff9a9710",
        bottomColor: kind === "portfolio" ? "#63e3bb03" : "#ff9a9750",
        lineWidth: 2,
        ...(kind === "drawdown" && { priceFormat: { type: "custom", formatter: formatPercent, minMove: 0.0001 } }),
      }).setData(data);
      if (kind === "portfolio") {
        chart.addSeries(LineSeries, { ...common, color: lavender, lineWidth: 2, lineStyle: LineStyle.Dashed })
          .setData(data.map(({ time, benchmark }) => ({ time, value: benchmark })));
      }
    }

    const onCrosshair = ({ time }: MouseEventParams<Time>) => {
      if (kind !== "drawdown") setHovered(typeof time === "string" ? time : undefined);
    };
    chart.subscribeCrosshairMove(onCrosshair);
    return () => {
      chartRef.current = null;
      chart.remove();
    };
  }, [kind, data]);

  useEffect(() => {
    if (chartRef.current) setRange(chartRef.current, data.length, period);
  }, [data, kind, period]);

  return (
    <>
      {kind !== "drawdown" && <div className="chart-toolbar">
        <div className="chart-readout">
          <span>{formatDate(current.time)}</span>
          {"value" in current && current.benchmark !== undefined && <>
            <span>Portfel <b>{formatMoney(current.value)}</b></span>
            <span>Benchmark <b>{formatMoney(current.benchmark)}</b></span>
          </>}
          {"close" in current && <>
            <span>Otwarcie <b>{formatPrice(current.open)}</b></span>
            <span>Maks. <b>{formatPrice(current.high)}</b></span>
            <span>Min. <b>{formatPrice(current.low)}</b></span>
            <span>Zamknięcie <b>{formatPrice(current.close)}</b></span>
            <span>Wolumen <b>{formatInteger(current.volume)}</b></span>
          </>}
        </div>
        <div className="range" role="group" aria-label="Zakres wykresu">
          {periods.map(({ label, name, sessions }) => (
            <button type="button" key={sessions} aria-label={name} aria-pressed={sessions === period}
              onClick={() => {
                if (chartRef.current) setRange(chartRef.current, data.length, sessions);
                setPeriod(sessions);
              }}>{label}</button>
          ))}
        </div>
      </div>}
      <div ref={container} className={kind === "stock" ? "chart chart-candles" : kind === "drawdown" ? "chart chart-short" : "chart"}
        role="img" aria-label={labels[kind]} />
    </>
  );
}
