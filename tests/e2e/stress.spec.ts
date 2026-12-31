import { expect, test } from "./local-test";

test("shows all seven stress scenarios with impacts and an annotated chart", async ({ page }) => {
  await page.goto("/stress");
  const table = page.getByRole("table", { name: "Siedem scenariuszy historycznych i hipotetycznych" });
  await expect(table.getByRole("row")).toHaveCount(8);
  for (const name of ["Sierpień 2015", "Styczeń–luty 2016", "Luty 2018", "Akcje −20%", "USD/PLN +10%", "USD/PLN −10%", "Technologia −30%"]) {
    await expect(table.getByText(name, { exact: true })).toBeVisible();
  }
  await expect(table.getByRole("cell", { name: "+360 150,66 zł", exact: true })).toBeVisible();
  await expect(page.locator(".recharts-surface")).toBeVisible();
});
