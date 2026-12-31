import { expect, test } from "./local-test";

test("shows KPIs and both attributed time-series charts", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Pulpit portfela" })).toBeVisible();
  await expect(page.getByTestId("portfolio-value")).toHaveText("3 601 506,57 zł");
  await expect(page.getByText("17,06%", { exact: true })).toBeVisible();
  await expect(page.locator("canvas").first()).toBeVisible();
  await expect(page.locator('a[href*="tradingview.com"]')).toHaveCount(2);
});

test("recalculates weights and keeps them across the dashboard routes", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Wagi portfela", { exact: true }).click();
  await page.getByLabel("AAPL (%)", { exact: true }).fill("40");
  await page.getByRole("button", { name: "Przelicz", exact: true }).click();
  await expect(page).toHaveURL(url => url.searchParams.get("w")?.includes("AAPL:40") === true);
  const weights = new URL(page.url()).searchParams.get("w");
  await expect(page.getByTestId("portfolio-value")).not.toHaveText("3 601 506,57 zł");
  const value = (await page.getByTestId("portfolio-value").innerText()).replace(/\s/g, " ");
  await page.getByRole("link", { name: "Ryzyko", exact: true }).click();
  await expect(page).toHaveURL(url => url.pathname === "/risk" && url.searchParams.get("w") === weights);
  await expect(page.getByText(`Wyniki 1-dniowe dla końcowych wag i wartości ${value}`, { exact: false })).toBeVisible();
  await page.getByRole("link", { name: "Stres-testy", exact: true }).click();
  await expect(page).toHaveURL(url => url.pathname === "/stress" && url.searchParams.get("w") === weights);
  await expect(page.getByText(`Punktem odniesienia są końcowe pozycje o łącznej wartości ${value}`, { exact: false })).toBeVisible();
  await page.getByRole("combobox", { name: "Spółka" }).click();
  await page.getByRole("option", { name: "AAPL", exact: true }).click();
  await expect(page).toHaveURL(url => url.pathname === "/company/AAPL" && url.searchParams.get("w") === weights);
  await page.getByRole("link", { name: "Pulpit", exact: true }).click();
  await expect(page.getByTestId("portfolio-value")).toHaveText(value);
});

test("reports ignored tickers and makes the remaining holdings linkable", async ({ page }) => {
  await page.goto("/?w=AAPL:40,ZZZZ:60");
  await expect(page.getByRole("alert")).toContainText("Pominięto nieznane tickery: ZZZZ.");
  const holdings = page.getByRole("table", { name: "Pozycje portfela, wagi i wartość końcowa" });
  await expect(holdings.getByRole("row")).toHaveCount(2);
  await expect(holdings.getByRole("link", { name: "AAPL" })).toHaveAttribute("href", /\/company\/AAPL\?w=/);
});
