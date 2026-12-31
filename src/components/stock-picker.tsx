"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import type { Company } from "@/lib/data";

export function StockPicker({ companies, ticker }: { companies: Company[]; ticker: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <label className="stock-picker">
      Wybierz spółkę
      <select value={ticker} aria-busy={pending} onChange={(event) => {
        const symbol = event.target.value;
        startTransition(() => router.push(`/spolka/${symbol}`, { scroll: false }));
      }}>
        {companies.map((company) => (
          <option value={company.ticker} key={company.ticker}>{company.ticker} — {company.name}</option>
        ))}
      </select>
      <span className="sr-only" role="status">{pending ? "Wczytywanie notowań" : ""}</span>
    </label>
  );
}
