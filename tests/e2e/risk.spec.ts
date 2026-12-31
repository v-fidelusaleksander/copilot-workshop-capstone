import { expect, test } from "./local-test";

test("displays all VaR methods, the FX correlation row and both statistical plots", async ({ page }) => {
  await page.goto("/risk");
  const losses = page.getByRole("table", { name: "VaR i ES dla trzech metod obliczeń" });
  await expect(losses.getByRole("row")).toHaveCount(7);
  await expect(losses.getByRole("cell", { name: "66 193,96 zł" })).toBeVisible();
  const correlation = page.getByRole("table", { name: "Macierz korelacji Pearsona" });
  await expect(correlation.getByRole("rowheader", { name: "USD/PLN" })).toBeVisible();
  await expect(correlation.getByRole("columnheader", { name: "USD/PLN" })).toBeVisible();
  await expect(page.locator(".recharts-surface")).toHaveCount(2);
  const varLines = page.locator(".histogram-chart line.recharts-reference-line-line");
  await expect(varLines).toHaveCount(2);
  for (const line of await varLines.all()) expect((await line.boundingBox())?.height).toBeGreaterThan(0);
});
