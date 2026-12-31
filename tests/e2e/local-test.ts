import { expect, test as base } from "@playwright/test";

export const test = base.extend<{ localOnly: void }>({
  localOnly: [async ({ context, page, baseURL }, use) => {
    const external: string[] = [];
    const errors: string[] = [];
    const origin = new URL(baseURL!).origin;
    await context.route(url => url.origin !== origin, async route => {
      external.push(route.request().url());
      await route.abort();
    });
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => {
      if (message.type() === "error") errors.push(message.text());
    });
    await use();
    expect(external, "All browser requests must stay local").toEqual([]);
    expect(errors, "Dashboard pages should render without console errors").toEqual([]);
  }, { auto: true }],
});

export { expect };
