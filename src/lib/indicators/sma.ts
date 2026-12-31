export function sma(values: readonly number[], period: number) {
  if (!Number.isInteger(period) || period < 1) throw new RangeError("Okres średniej musi być dodatnią liczbą całkowitą.");
  let sum = 0;
  return values.map((value, i) => {
    sum += value;
    if (i >= period) sum -= values[i - period];
    return i + 1 >= period ? sum / period : null;
  });
}
