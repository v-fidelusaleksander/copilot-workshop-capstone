import { expect, test } from "@playwright/test";

test("loads local market data and switches chart series and ranges without the internet", async ({ page }) => {
  const externalRequests: string[] = [];
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await page.route("**/*", (route) => {
    if (new URL(route.request().url()).hostname === "127.0.0.1") return route.continue();
    externalRequests.push(route.request().url());
    return route.abort();
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Panel ryzyka portfela" })).toBeVisible();
  await expect(page.getByTestId("chart-reading")).toContainText(/3\s601\s507\s*zł/);
  await expect(page.getByText("1259 sesji")).toBeVisible();
  await expect(page.getByTestId("history-chart").locator("canvas").first()).toBeVisible();
  await page.getByRole("radio", { name: "USD/PLN" }).click();
  await expect(page.getByTestId("chart-reading")).toContainText("3,3677");
  await page.getByText("1 mies.", { exact: true }).click();
  await expect(page.getByText("8 sty 2018 – 7 lut 2018")).toBeVisible();
  await expect(page.getByText("22 sesji")).toBeVisible();
  await page.getByRole("link", { name: "Pozycje" }).click();
  await expect(page.getByRole("table").getByRole("row")).toHaveCount(14);
  await page.getByText("Metodyka i źródła danych").click();
  await expect(page.getByText(/W 35 sesjach/)).toBeVisible();
  expect(externalRequests).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test("keeps the mobile page within the viewport and the table scrollable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByTestId("history-chart").locator("canvas").first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  const tableRegion = page.getByRole("region", { name: "Pozycje portfela według wartości" });
  await tableRegion.focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => tableRegion.evaluate((region) => region.scrollLeft)).toBeGreaterThan(0);
});
