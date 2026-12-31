import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:3417";

export default defineConfig({
  testDir: "./e2e",
  use: { ...devices["Desktop Chrome"], baseURL },
  webServer: {
    command: "npm run dev -- --hostname 127.0.0.1 --port 3417",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
