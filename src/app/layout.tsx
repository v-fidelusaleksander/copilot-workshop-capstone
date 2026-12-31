import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Panel ryzyka portfela", template: "%s · Panel ryzyka portfela" },
  description: "Analiza historyczna portfela akcji amerykańskich w złotych.",
};
export const viewport: Viewport = { themeColor: "#f3f6f8" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pl"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">
        <a className="skip-link" href="#tresc">Przejdź do treści</a>
        {children}
        <footer className="app-footer">
          <div className="page-width">Dane historyczne 2013–2018, cele edukacyjne — nie stanowi rekomendacji.</div>
        </footer>
      </body>
    </html>
  );
}
