"use client";

import { useRouter } from "next/navigation";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { withWeights } from "@/lib/portfolio/weights";

export function CompanySelect({ tickers, ticker, weights }: { tickers: string[]; ticker?: string; weights?: string | string[] }) {
  const router = useRouter();

  return (
    <Select value={ticker ?? null} onValueChange={(value) => {
      if (value) router.push(withWeights(`/company/${value}`, weights));
    }}>
      <SelectTrigger aria-label="Spółka" className="company-select">
        <SelectValue placeholder="Spółka" />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        <SelectGroup>{tickers.map(symbol => <SelectItem value={symbol} key={symbol}>{symbol}</SelectItem>)}</SelectGroup>
      </SelectContent>
    </Select>
  );
}
