import { expect, test } from "@playwright/test";

test("renders and navigates every Polish dashboard page without external resources", async ({ page }) => {
  const errors: string[] = [];
  const external: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.route("**/*", (route) => {
    const { hostname } = new URL(route.request().url());
    if (hostname === "127.0.0.1") return route.continue();
    external.push(route.request().url());
    return route.abort();
  });

  const noPageOverflow = () => expect.poll(() => page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  )).toBe(true);
  const nav = page.getByRole("navigation", { name: "Nawigacja główna" });

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Pulpit portfela" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Wykres wartości portfela i benchmarku w PLN" }).locator("canvas").first()).toBeVisible();
  await expect(page.getByRole("img", { name: "Wykres obsunięcia portfela od szczytu" }).locator("canvas").first()).toBeVisible();
  await page.getByRole("button", { name: "252 sesje" }).click();
  await expect(page.getByRole("button", { name: "252 sesje" })).toHaveAttribute("aria-pressed", "true");
  await noPageOverflow();

  await nav.getByRole("link", { name: "Spółka" }).click();
  await expect(page.getByRole("heading", { name: /AAPL · Apple/ })).toBeVisible();
  await expect(page.getByRole("img", { name: "Wykres świecowy w PLN i wolumen obrotu" }).locator("canvas").last()).toBeVisible();
  await page.getByRole("combobox", { name: "Spółka" }).selectOption("MSFT");
  await expect(page).toHaveURL(/symbol=MSFT$/);
  await expect(page.getByRole("heading", { name: /MSFT · Microsoft/ })).toBeVisible();
  await expect(page.getByRole("img", { name: "Wykres świecowy w PLN i wolumen obrotu" }).locator("canvas").first()).toBeVisible();
  await noPageOverflow();

  await nav.getByRole("link", { name: "Ryzyko" }).click();
  await expect(page.getByRole("heading", { name: "Ryzyko portfela" })).toBeVisible();
  await expect(page.getByText("VaR 99%", { exact: true })).toBeVisible();
  const matrix = page.getByRole("table", { name: "Korelacje dziennych stóp zwrotu" });
  await expect(matrix.getByRole("rowheader", { name: "USD/PLN" })).toBeVisible();
  await noPageOverflow();

  await nav.getByRole("link", { name: "Stres-testy" }).click();
  await expect(page.getByRole("heading", { name: "Stres-testy" })).toBeVisible();
  await expect(page.getByRole("rowheader", { name: "Referendum brexitowe" })).toBeVisible();
  await expect(page.getByRole("rowheader", { name: "Podwójny szok" })).toBeVisible();
  await page.getByText("Jak łączymy zmiany cen i kursu?").click();
  await expect(page.getByText(/Dla każdej pozycji mnożymy/)).toBeVisible();
  await noPageOverflow();
  expect(errors).toEqual([]);
  expect(external).toEqual([]);
});
