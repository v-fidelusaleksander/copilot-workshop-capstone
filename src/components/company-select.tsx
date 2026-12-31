"use client";

import { useRouter } from "next/navigation";

export function CompanySelect({ value, companies }: {
  value: string; companies: { ticker: string; name: string }[];
}) {
  const router = useRouter();
  return (
    <label className="select-label">
      Spółka
      <select value={value} onChange={(event) => router.push(`/spolka?symbol=${event.currentTarget.value}`, { scroll: false })}>
        {companies.map(({ ticker, name }) => <option key={ticker} value={ticker}>{ticker} · {name}</option>)}
      </select>
    </label>
  );
}
