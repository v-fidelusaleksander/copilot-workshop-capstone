import { expect, test } from "@playwright/test";

test("visits all four Polish pages, switches stock and loads no remote assets", async ({ page, baseURL }) => {
  const errors: string[] = [];
  const external: string[] = [];
  const origin = new URL(baseURL!).origin;
  await page.route(/^https?:/, async (route) => {
    if (new URL(route.request().url()).origin === origin) await route.continue();
    else {
      external.push(route.request().url());
      await route.abort();
    }
  });
  page.on("pageerror", (error) => errors.push(error.message));

  async function checkPage(name: string) {
    await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
    await expect(page.getByRole("navigation").getByRole("link", { name, exact: true })).toHaveAttribute("aria-current", "page");
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }

  await page.goto("/");
  await checkPage("Pulpit");
  await expect(page.getByText("Wartość portfela", { exact: true })).toBeVisible();
  await expect(page.getByText(/3\s601\s507\s*zł/)).toBeVisible();
  await expect(page.getByRole("group", { name: "Wykres wartości portfela i benchmarku w PLN" }).locator("canvas").first()).toBeVisible();
  await expect(page.getByRole("group", { name: "Wykres obsunięcia portfela" }).locator("canvas").first()).toBeVisible();

  const nav = page.getByRole("navigation");
  await nav.getByRole("link", { name: "Spółka" }).click();
  await checkPage("Spółka");
  await expect(page.getByRole("heading", { name: /AAPL · Apple/ })).toBeVisible();
  const picker = page.getByRole("combobox", { name: "Wybierz spółkę" });
  await expect(picker.locator("option")).toHaveCount(29);
  await picker.selectOption("NVDA");
  await expect(page).toHaveURL(/\/spolka\/NVDA$/);
  await expect(page.getByRole("heading", { name: /NVDA · NVIDIA/ })).toBeVisible();
  const panes = page.getByRole("group", { name: "Świece i wolumen NVDA" }).locator("canvas");
  await expect(panes.first()).toBeVisible();
  await expect.poll(() => panes.count()).toBeGreaterThan(6);

  await nav.getByRole("link", { name: "Ryzyko" }).click();
  await checkPage("Ryzyko");
  await expect(page.getByText(/VaR 99.*1 sesja/)).toBeVisible();
  const matrix = page.getByRole("table", { name: "Macierz korelacji spółek" });
  await expect(matrix.getByRole("row")).toHaveCount(14);
  await expect(matrix.locator('[data-tone="self"]')).toHaveCount(13);

  await nav.getByRole("link", { name: "Stres-testy" }).click();
  await checkPage("Stres-testy");
  await expect(page.getByRole("table", { name: "Scenariusze historyczne" }).getByRole("row")).toHaveCount(3);
  await expect(page.getByRole("row", { name: /Przecena akcji i mocniejszy dolar/ })).toContainText(/[-−]12\s*%/);

  expect(errors).toEqual([]);
  expect(external).toEqual([]);
});
