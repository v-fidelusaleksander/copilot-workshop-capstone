import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Panel ryzyka portfela",
  description: "Historyczna analiza portfela amerykańskich akcji w złotych.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pl"><body>{children}</body></html>;
}
