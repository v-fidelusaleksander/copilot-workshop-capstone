import { mean, returns, type Valuation } from "./portfolio";

export function pearson(x: readonly number[], y: readonly number[]) {
  if (x.length !== y.length || x.length < 2) return null;
  const avgX = mean(x);
  const avgY = mean(y);
  let cross = 0;
  let squareX = 0;
  let squareY = 0;
  for (const [i, value] of x.entries()) {
    const dx = value - avgX;
    const dy = y[i] - avgY;
    cross += dx * dy;
    squareX += dx ** 2;
    squareY += dy ** 2;
  }
  return squareX === 0 || squareY === 0 ? null : Math.max(-1, Math.min(1, cross / Math.sqrt(squareX * squareY)));
}

export function correlations(history: readonly Valuation[]) {
  const series = history[0].stockValues.map((_, i) => returns(history.map((day) => day.stockValues[i])));
  return series.map((x) => series.map((y) => pearson(x, y)));
}

export function historicalVaR(daily: readonly number[], confidence: number, currentValue: number) {
  if (!(confidence > 0 && confidence < 1)) throw new RangeError("Confidence must be between 0 and 1");
  if (!daily.length) return null;
  const losses = daily.map((value) => -value).sort((a, b) => a - b);
  const fraction = Math.max(0, losses[Math.ceil(confidence * losses.length) - 1]);
  return { fraction, amount: fraction * currentValue };
}

export function historicalStress(history: readonly Valuation[], start: string, end: string) {
  if (start >= end) throw new RangeError("Stress window must have a positive length");
  const first = history.find((day) => day.date >= start && day.date <= end);
  const last = history.findLast((day) => day.date >= start && day.date <= end);
  if (!first || !last || first === last) return null;
  return { first, last, fraction: last.value / first.value - 1, amount: last.value - first.value };
}

export function hypotheticalStress(currentValue: number, stocks: number, fx: number) {
  const fraction = (1 + stocks) * (1 + fx) - 1;
  return { fraction, amount: currentValue * fraction };
}
