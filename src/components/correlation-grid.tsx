import { formatRatio } from "@/lib/presentation";

export function CorrelationGrid({ labels, values }: { labels: string[]; values: number[][] }) {
  return (
    <>
      <ul className="chart-legend">
        <li><span className="correlation-key negative-key" />−1: ruch przeciwny</li>
        <li><span className="correlation-key neutral-key" />0: brak korelacji liniowej</li>
        <li><span className="correlation-key positive-key" />+1: ruch zgodny</li>
      </ul>
      <div className="matrix-scroll" tabIndex={0} role="region" aria-label="Przewijana macierz korelacji">
        <div role="table" aria-label="Macierz korelacji Pearsona" className="grid gap-[.2rem]"
          style={{ gridTemplateColumns: `repeat(${labels.length + 1}, minmax(4.15rem, 1fr))` }}>
          <div role="row" className="correlation-row col-span-full grid grid-cols-subgrid">
            <span role="columnheader" className="matrix-label">Para</span>
            {labels.map(label => <span role="columnheader" key={label}>{label}</span>)}
          </div>
          {labels.map((label, i) => <div role="row" className="correlation-row col-span-full grid grid-cols-subgrid" key={label}>
            <span role="rowheader" className="matrix-label">{label}</span>
            {values[i].map((value, j) => (
              <span role="cell" key={labels[j]} style={{
                background: `color-mix(in srgb, ${value < 0 ? "#cb5571" : "#1c9989"} ${Math.abs(value) * 55}%, #f5f8fa)`,
              }}>{formatRatio(value)}</span>
            ))}
          </div>)}
        </div>
      </div>
    </>
  );
}
