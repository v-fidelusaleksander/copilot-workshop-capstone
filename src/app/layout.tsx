import type { Metadata } from "next";
import { ChartNoAxesCombined } from "lucide-react";
import Link from "next/link";
import { Navigation } from "@/components/navigation";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Panel ryzyka portfela", template: "%s | Panel ryzyka portfela" },
  description: "Historyczna analiza portfela akcji amerykańskich w złotych.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pl">
      <body>
        <a className="skip" href="#tresc">Przejdź do treści</a>
        <div className="shell">
          <aside className="sidebar">
            <Link href="/" className="brand">
              <span className="brand-mark"><ChartNoAxesCombined size={21} aria-hidden="true" /></span>
              <span>Panel ryzyka<br />portfela</span>
            </Link>
            <p className="nav-caption">Analiza portfela</p>
            <Navigation />
            <p className="sidebar-note"><span>Tryb historyczny</span>Akcje USA · waluta bazowa PLN</p>
          </aside>
          <main className="main" id="tresc">
            {children}
            <footer className="page-footer">Dane historyczne: S&amp;P 500 i NBP (tabela A). Materiał edukacyjny, nie rekomendacja inwestycyjna.</footer>
          </main>
        </div>
      </body>
    </html>
  );
}
