import type { Valuation } from "./market";

export const change = (start: number, end: number) => end / start - 1;
export const returns = (values: number[]) => values.slice(1).map((value, i) => change(values[i], value));
const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

export function drawdowns(values: number[]) {
  let peak = -Infinity;
  return values.map((value) => {
    peak = Math.max(peak, value);
    return change(peak, value);
  });
}

export function portfolioMetrics(history: Valuation[]) {
  const first = history[0];
  const last = history[history.length - 1];
  const values = history.map(({ value }) => value);
  const daily = returns(values);
  const average = mean(daily);
  const sampleVariance = daily.reduce((sum, value) => sum + (value - average) ** 2, 0) / (daily.length - 1);
  const drawdown = drawdowns(values);
  return {
    value: last.value,
    totalReturn: change(first.value, last.value),
    annualVolatility: Math.sqrt(sampleVariance * 252),
    drawdown,
    maxDrawdown: Math.min(...drawdown),
  };
}

export function correlation(a: number[], b: number[]) {
  if (a.length !== b.length || a.length < 2) throw new Error("Correlation requires paired observations");
  const meanA = mean(a);
  const meanB = mean(b);
  let cross = 0, sumA = 0, sumB = 0;
  for (let i = 0; i < a.length; i++) {
    const x = a[i] - meanA;
    const y = b[i] - meanB;
    cross += x * y;
    sumA += x * x;
    sumB += y * y;
  }
  return sumA > 0 && sumB > 0 ? Math.max(-1, Math.min(1, cross / Math.sqrt(sumA * sumB))) : null;
}

export function historicalVar(daily: number[], confidence: number) {
  if (!daily.length || !(confidence > 0 && confidence < 1)) throw new Error("Invalid VaR sample or confidence");
  const losses = daily.map((value) => -value).sort((a, b) => a - b);
  return Math.max(0, losses[Math.ceil(confidence * losses.length) - 1]);
}

export function riskMetrics(history: Valuation[], symbols: string[]) {
  const last = history[history.length - 1];
  const daily = returns(history.map(({ value }) => value));
  const market = [
    ...symbols.map((_, i) => returns(history.map(({ pln }) => pln[i]))),
    returns(history.map(({ fx }) => fx)),
  ];
  return {
    sessions: daily.length,
    correlations: market.map((a) => market.map((b) => correlation(a, b))),
    varLevels: [0.95, 0.99].map((confidence) => {
      const fraction = historicalVar(daily, confidence);
      return { confidence, fraction, loss: fraction * last.value };
    }),
  };
}

export function stressImpact(positions: number[], stockShocks: number[], fxShock: number) {
  if (positions.length !== stockShocks.length) throw new Error("Missing stock shocks for stress scenario");
  const value = positions.reduce((sum, position) => sum + position, 0);
  const pnl = positions.reduce((sum, position, i) =>
    sum + position * ((1 + stockShocks[i]) * (1 + fxShock) - 1), 0);
  return { pnl, fraction: pnl / value };
}

const historicalScenarios = [
  { name: "Wyprzedaż w Chinach", from: "2015-08-18", to: "2015-08-25" },
  { name: "Referendum brexitowe", from: "2016-06-23", to: "2016-06-27" },
  { name: "Skok zmienności w USA", from: "2018-02-01", to: "2018-02-05" },
];

const hypotheticalScenarios = [
  { name: "Wyprzedaż akcji", stock: -0.15, fx: 0 },
  { name: "Umocnienie złotego", stock: 0, fx: -0.10 },
  { name: "Podwójny szok", stock: -0.20, fx: -0.10 },
  { name: "Dolar amortyzuje spadki", stock: -0.15, fx: 0.10 },
];

export function stressScenarios(history: Valuation[]) {
  const positions = history[history.length - 1].positions;
  return {
    historical: historicalScenarios.map(({ name, from, to }) => {
      const start = history.find(({ time }) => time === from);
      const end = history.find(({ time }) => time === to);
      if (!start || !end) return { name, from, to, result: null };
      const fx = change(start.fx, end.fx);
      const stock = end.usd.map((price, i) => change(start.usd[i], price));
      return { name, from, to, result: { fx, ...stressImpact(positions, stock, fx) } };
    }),
    hypothetical: hypotheticalScenarios.map(({ name, stock, fx }) => ({
      name, stock, fx, ...stressImpact(positions, positions.map(() => stock), fx),
    })),
  };
}
