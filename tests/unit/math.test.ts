import { expect, it } from "vitest";
import { cholesky, correlation, covariance, mean, quantile, stdev, tailCount } from "@/lib/math/stats";
import { mulberry32, normalRandom } from "@/lib/math/random";
import { sma } from "@/lib/indicators/sma";

it("computes sample statistics and a nearest-rank quantile", () => {
  expect(mean([1, 2, 3])).toBe(2);
  expect(stdev([1, 2, 3])).toBe(1);
  expect(covariance([1, 2, 3], [6, 4, 2])).toBe(-2);
  expect(correlation([1, 2, 3], [6, 4, 2])).toBe(-1);
  expect(quantile([-4, -2, 1, 3], 40)).toBe(-2);
  expect(tailCount(10_000, 5)).toBe(500);
});

it("factorizes a hand-computed 3 by 3 matrix", () => {
  expect(cholesky([[4, 12, -16], [12, 37, -43], [-16, -43, 98]]))
    .toEqual([[2, 0, 0], [6, 1, 0], [-8, 5, 3]]);
  expect(() => cholesky([[1, 2], [2, 1]])).toThrow(RangeError);
});

it("generates repeatable uniforms and Box–Muller pairs", () => {
  const sequence = (seed: number) => Array.from({ length: 10 }, mulberry32(seed));
  expect(sequence(42)[0]).toBe(0.6011037519201636);
  expect(sequence(42)).toEqual(sequence(42));
  expect(sequence(42)).not.toEqual(sequence(43));
  const uniforms = [Math.exp(-2), 0.25];
  const random = normalRandom(() => uniforms.shift()!);
  expect(random()).toBeCloseTo(0);
  expect(random()).toBeCloseTo(2);
});

it("waits for a full window and then drops the oldest close", () => {
  expect(sma([2, 4, 9, 8, 1], 3)).toEqual([null, null, 5, 7, 6]);
  expect(sma([2], 20)).toEqual([null]);
  expect(() => sma([2], 0)).toThrow(RangeError);
});
