import type { Metadata } from "next";
import { StockView } from "@/components/stock-view";

export const metadata: Metadata = { title: "Spółka" };

export default function StockPage() {
  return <StockView />;
}
