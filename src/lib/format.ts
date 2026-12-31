const pln = new Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN", maximumFractionDigits: 0 });
const usd = new Intl.NumberFormat("pl-PL", { style: "currency", currency: "USD" });
const rate = new Intl.NumberFormat("pl-PL", { minimumFractionDigits: 4, maximumFractionDigits: 4 });
const percent = new Intl.NumberFormat("pl-PL", { style: "percent", maximumFractionDigits: 2 });
const signedPercent = new Intl.NumberFormat("pl-PL", { style: "percent", maximumFractionDigits: 2, signDisplay: "exceptZero" });
const signedPln = new Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN", maximumFractionDigits: 0, signDisplay: "exceptZero" });
const date = new Intl.DateTimeFormat("pl-PL", { dateStyle: "medium", timeZone: "UTC" });

export const formatPln = pln.format;
export const formatUsd = usd.format;
export const formatFx = rate.format;
export const formatPercent = percent.format;
export const formatSignedPercent = signedPercent.format;
export const formatSignedPln = signedPln.format;
export const formatDate = (day: string) => date.format(new Date(`${day}T00:00:00Z`));
