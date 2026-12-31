import type { ReactNode } from "react";
import Link from "next/link";
import { ChartNoAxesCombined } from "lucide-react";
import { CompanySelect } from "@/components/navigation";
import { loadData } from "@/lib/data/load";
import { withWeights } from "@/lib/portfolio/weights";

const links = [
  { href: "/", label: "Pulpit" },
  { href: "/risk", label: "Ryzyko" },
  { href: "/stress", label: "Stres-testy" },
];

export function PageShell({ path, ticker, weights, children }: { path?: string; ticker?: string; weights?: string | string[]; children: ReactNode }) {
  const tickers = loadData().companies.map(company => company.ticker).sort();
  return (
    <>
      <header className="app-header">
        <div className="page-width header-inner">
          <Link className="brand" href={withWeights("/", weights)}>
            <span className="brand-mark"><ChartNoAxesCombined size={19} aria-hidden="true" /></span>
            <span>Panel ryzyka<span className="brand-sub"> portfela</span></span>
          </Link>
          <nav className="nav-links" aria-label="Nawigacja główna">
            {links.map(({ href, label }) => (
              <Link key={href} href={withWeights(href, weights)} aria-current={path === href ? "page" : undefined}>{label}</Link>
            ))}
            <CompanySelect tickers={tickers} ticker={ticker} weights={weights} />
          </nav>
        </div>
      </header>
      <main id="tresc" className="page-width page-main" tabIndex={-1}>{children}</main>
    </>
  );
}
