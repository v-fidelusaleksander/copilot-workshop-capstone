import type { Metadata } from "next";
import { Navigation } from "@/components/navigation";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Panel ryzyka portfela", template: "%s · Panel ryzyka portfela" },
  description: "Analiza wyników i ryzyka przykładowego portfela akcji USA w PLN.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pl">
      <body>
        <a className="skip-link" href="#tresc">Przejdź do treści</a>
        <div className="shell">
          <Navigation />
          <div className="workspace">
            <div className="topbar"><span>Analiza portfela</span><span className="base"><span>Waluta bazowa</span> <b>PLN</b></span></div>
            <main id="tresc" tabIndex={-1}>{children}</main>
            <footer>
              <span>Ceny akcji: dane historyczne S&amp;P 500 · kurs USD/PLN: NBP, tabela A</span>
              <span>Materiał edukacyjny, nie porada inwestycyjna.</span>
            </footer>
          </div>
        </div>
      </body>
    </html>
  );
}
