import type { FxRate } from "@/lib/data/parse";

export function alignFx(dates: readonly string[], rates: readonly FxRate[]) {
  const sorted = [...rates].sort((a, b) => a.date.localeCompare(b.date));
  let index = 0;
  return dates.map((date, day) => {
    if (day > 0 && dates[day - 1] >= date) throw new Error("Daty sesji muszą rosnąć.");
    while (index + 1 < sorted.length && sorted[index + 1].date <= date) index++;
    const rate = sorted[index];
    if (!rate || rate.date > date) throw new Error(`Brak wcześniejszego kursu USD/PLN dla ${date}.`);
    return { date, mid: rate.mid, sourceDate: rate.date };
  });
}
