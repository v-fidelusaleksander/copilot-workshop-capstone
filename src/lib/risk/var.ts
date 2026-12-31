import { cholesky, dot, mean, quantile, stdev, tailCount } from "@/lib/math/stats";
import { mulberry32, normalRandom } from "@/lib/math/random";

export const confidenceLevels = [95, 99] as const;
type Confidence = typeof confidenceLevels[number];
const normalQuantiles = { 95: 1.6448536, 99: 2.3263479 };

export function historicalLoss(sorted: readonly number[], confidence: Confidence) {
  const tail = 100 - confidence;
  return { var: -quantile(sorted, tail), es: -mean(sorted.slice(0, tailCount(sorted.length, tail))) };
}

export function normalLoss(returns: readonly number[], confidence: Confidence) {
  const mu = mean(returns);
  const sigma = stdev(returns);
  const z = normalQuantiles[confidence];
  const density = Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  return { var: -(mu - z * sigma), es: -(mu - sigma * density / ((100 - confidence) / 100)) };
}

export function simulateReturns(assetMeans: readonly number[], covariance: readonly number[][], weights: readonly number[]) {
  const lower = cholesky(covariance);
  const normal = normalRandom(mulberry32(42));
  return Array.from({ length: 10_000 }, () => {
    const draws = assetMeans.map(() => normal());
    const returns = lower.map((row, i) => assetMeans[i] + dot(row, draws));
    return dot(weights, returns);
  });
}

export function calculateLosses(returns: readonly number[], simulated: readonly number[], value: number) {
  const sorted = [...returns].sort((a, b) => a - b);
  const simulation = [...simulated].sort((a, b) => a - b);
  const methods = [
    { method: "historical", loss: (confidence: Confidence) => historicalLoss(sorted, confidence) },
    { method: "parametric", loss: (confidence: Confidence) => normalLoss(returns, confidence) },
    { method: "simulation", loss: (confidence: Confidence) => historicalLoss(simulation, confidence) },
  ] as const;
  return methods.flatMap(({ method, loss }) => confidenceLevels.map(confidence => {
    const result = loss(confidence);
    return { method, confidence, ...result, varPln: result.var * value, esPln: result.es * value };
  }));
}
