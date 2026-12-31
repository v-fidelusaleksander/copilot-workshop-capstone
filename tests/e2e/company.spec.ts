import { expect, test } from "./local-test";

test("renders AAPL candles, averages and an attributed volume pane", async ({ page }) => {
  await page.goto("/company/AAPL");
  await expect(page.getByRole("heading", { name: "AAPL — Apple Inc." })).toBeVisible();
  await expect(page.getByText("SMA 200", { exact: true })).toBeVisible();
  await expect(page.locator("canvas").first()).toBeVisible();
  await expect(page.locator('a[href*="tradingview.com"]')).toBeVisible();
});

test("returns 404 for an unknown ticker", async ({ request }) => {
  const response = await request.get("/company/XXXX");
  expect(response.status()).toBe(404);
  expect(await response.text()).toContain("Nie znaleziono strony");
});
