import { z } from "zod";

export type Weights = Readonly<Record<string, number>>;

const entry = z.string().regex(/^[A-Z][A-Z.]*:(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?$/i)
  .transform(value => {
    const [ticker, percent] = value.split(":");
    return { ticker: ticker.toUpperCase(), percent: Number(percent) };
  })
  .pipe(z.object({ ticker: z.string(), percent: z.number().nonnegative() }));

export function normalizeWeights(weights: Weights): Weights {
  const entries = Object.entries(weights);
  const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
  if (!Number.isFinite(total) || total <= 0 || entries.some(([, weight]) => !Number.isFinite(weight) || weight < 0)) {
    throw new RangeError("Wagi muszą być nieujemne, a ich suma musi być dodatnia.");
  }
  return Object.fromEntries(entries.filter(([, weight]) => weight > 0).map(([ticker, weight]) => [ticker, weight / total]));
}

export function parseWeights(raw: string | string[] | undefined, tickers: readonly string[], defaults: Weights) {
  const fallback = { weights: defaults, unknown: [] as string[], invalid: raw !== undefined };
  if (typeof raw !== "string") return fallback;
  const parsed = z.array(entry).safeParse(raw.split(","));
  if (!parsed.success) return fallback;
  const known = new Set(tickers);
  const seen = new Set<string>();
  const unknown: string[] = [];
  const weights: Record<string, number> = {};
  for (const { ticker, percent } of parsed.data) {
    if (seen.has(ticker)) return fallback;
    seen.add(ticker);
    if (known.has(ticker)) weights[ticker] = percent;
    else unknown.push(ticker);
  }
  const total = Object.values(weights).reduce((sum, weight) => sum + weight, 0);
  return total > 0 && Number.isFinite(total)
    ? { weights: normalizeWeights(weights), unknown, invalid: false }
    : { ...fallback, unknown };
}

export function encodeWeights(percentages: Weights) {
  return Object.entries(percentages).filter(([, value]) => value > 0)
    .map(([ticker, value]) => `${ticker}:${value}`).join(",");
}

export function weightPercentInput(weight: number) {
  const [digits, exponent = "0"] = String(weight).split("e");
  return String(Number(`${digits}e${Number(exponent) + 2}`));
}

export function withWeights(path: string, raw?: string | readonly string[]) {
  if (raw === undefined) return path;
  const params = new URLSearchParams();
  for (const value of typeof raw === "string" ? [raw] : raw) params.append("w", value);
  return params.size ? `${path}?${params}` : path;
}
