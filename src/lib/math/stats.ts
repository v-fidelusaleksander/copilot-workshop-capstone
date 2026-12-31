export function mean(values: readonly number[]) {
  if (!values.length) throw new RangeError("Średnia wymaga co najmniej jednej obserwacji.");
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function covariance(a: readonly number[], b: readonly number[]) {
  if (a.length !== b.length || a.length < 2) throw new RangeError("Kowariancja wymaga zgodnych prób.");
  const ma = mean(a);
  const mb = mean(b);
  return a.reduce((sum, value, i) => sum + (value - ma) * (b[i] - mb), 0) / (a.length - 1);
}

export const stdev = (values: readonly number[]) => Math.sqrt(covariance(values, values));

export function correlation(a: readonly number[], b: readonly number[]) {
  const denominator = stdev(a) * stdev(b);
  if (denominator === 0) throw new RangeError("Korelacja nie jest określona dla stałej próby.");
  return Math.max(-1, Math.min(1, covariance(a, b) / denominator));
}

export function tailCount(length: number, percentile: number) {
  if (length < 1 || percentile <= 0 || percentile > 100) throw new RangeError("Nieprawidłowy kwantyl.");
  return Math.ceil(percentile * length / 100);
}

export const quantile = (sorted: readonly number[], percentile: number) =>
  sorted[tailCount(sorted.length, percentile) - 1];

export function dot(a: readonly number[], b: readonly number[]) {
  if (a.length !== b.length) throw new RangeError("Wektory muszą mieć ten sam wymiar.");
  return a.reduce((sum, value, i) => sum + value * b[i], 0);
}

export function cholesky(matrix: readonly (readonly number[])[]) {
  if (!matrix.length || matrix.some(row => row.length !== matrix.length)) {
    throw new RangeError("Rozkład Cholesky’ego wymaga macierzy kwadratowej.");
  }
  const lower = matrix.map(row => row.map(() => 0));
  for (let i = 0; i < matrix.length; i++) {
    for (let j = 0; j <= i; j++) {
      let pivot = matrix[i][j];
      for (let k = 0; k < j; k++) pivot -= lower[i][k] * lower[j][k];
      if (i === j && !(pivot > 0)) throw new RangeError("Macierz nie jest dodatnio określona.");
      lower[i][j] = i === j ? Math.sqrt(pivot) : pivot / lower[j][j];
    }
  }
  return lower;
}
