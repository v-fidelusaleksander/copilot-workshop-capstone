import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const dataDir = path.join(process.cwd(), "data");

describe("workshop data", () => {
  it("ships all portfolio source files", () => {
    for (const f of [
      "portfel_v3.xlsx",
      "portfel_v7_FINAL.xlsx",
      "portfel_v7_FINAL_poprawki_Ania.xlsx",
      "portfel_export_2026-11.csv",
    ]) {
      expect(existsSync(path.join(dataDir, f)), f).toBe(true);
    }
  });

  it("ships an offline NBP table A fixture with EUR and USD", () => {
    const tables = JSON.parse(
      readFileSync(path.join(dataDir, "fixtures", "nbp-table-a-last30.json"), "utf8"),
    ) as { table: string; effectiveDate: string; rates: { code: string; mid: number }[] }[];
    expect(tables.length).toBeGreaterThan(0);
    const latest = tables.at(-1)!;
    expect(latest.table).toBe("A");
    const codes = latest.rates.map((r) => r.code);
    expect(codes).toContain("EUR");
    expect(codes).toContain("USD");
  });
});
