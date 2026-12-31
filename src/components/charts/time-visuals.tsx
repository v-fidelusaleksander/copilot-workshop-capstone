"use client";

import dynamic from "next/dynamic";

const VolumePriceChart = dynamic(() => import("./time-series").then(module => module.VolumePriceChart), {
  ssr: false, loading: () => <div className="chart-loading" aria-hidden="true"><div className="time-frame company-frame" /></div>,
});
const LinePlot = dynamic(() => import("./time-series").then(module => module.LinePlot), {
  ssr: false, loading: () => <div className="chart-loading" aria-hidden="true"><div className="time-frame" /></div>,
});

export { LinePlot, VolumePriceChart };
