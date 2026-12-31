const pln = new Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN" });
const usd = new Intl.NumberFormat("pl-PL", { style: "currency", currency: "USD" });
const decimal = new Intl.NumberFormat("pl-PL", { maximumFractionDigits: 2 });
const ratio = new Intl.NumberFormat("pl-PL", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
const signedPln = new Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN", signDisplay: "exceptZero" });
const compact = new Intl.NumberFormat("pl-PL", { notation: "compact", maximumFractionDigits: 2 });
const percentFormatters = [
  new Intl.NumberFormat("pl-PL", { style: "percent", maximumFractionDigits: 0 }),
  new Intl.NumberFormat("pl-PL", { style: "percent", maximumFractionDigits: 1 }),
  new Intl.NumberFormat("pl-PL", { style: "percent", minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  new Intl.NumberFormat("pl-PL", { style: "percent", minimumFractionDigits: 4, maximumFractionDigits: 4 }),
] as const;
const dateFormat = new Intl.DateTimeFormat("pl-PL", { dateStyle: "long", timeZone: "UTC" });
const shortDateFormat = new Intl.DateTimeFormat("pl-PL", { dateStyle: "short", timeZone: "UTC" });

export const formatPln = pln.format;
export const formatUsd = usd.format;
export const formatNumber = decimal.format;
export const formatRatio = ratio.format;
export const formatSignedPln = signedPln.format;
export const formatCompact = compact.format;
export const formatPercent = (value: number, precision: 0 | 1 | 2 | 4 = 2) =>
  percentFormatters[precision === 4 ? 3 : precision].format(value);
export const formatDate = (date: string) => dateFormat.format(new Date(date));
export const formatShortDate = (date: string) => shortDateFormat.format(new Date(date));

export function signClass(value: number) {
  return value > 0 ? "text-gain" : value < 0 ? "text-loss" : "text-muted-foreground";
}
