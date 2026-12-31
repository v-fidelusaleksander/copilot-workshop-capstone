const money = new Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN", maximumFractionDigits: 0 });
const price = new Intl.NumberFormat("pl-PL", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const percent = new Intl.NumberFormat("pl-PL", { style: "percent", maximumFractionDigits: 2, minimumFractionDigits: 2 });
const signedPercent = new Intl.NumberFormat("pl-PL", { style: "percent", maximumFractionDigits: 2, minimumFractionDigits: 2, signDisplay: "exceptZero" });
const integer = new Intl.NumberFormat("pl-PL");
const shortDate = new Intl.DateTimeFormat("pl-PL", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export const formatMoney = (value: number) => money.format(value);
export const formatPrice = (value: number) => price.format(value);
export const formatPercent = (value: number) => percent.format(value);
export const formatSignedPercent = (value: number) => signedPercent.format(value);
export const formatInteger = (value: number) => integer.format(value);
export const formatDate = (time: string) => shortDate.format(new Date(time));
