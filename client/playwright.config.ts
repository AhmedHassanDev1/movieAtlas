import { defineConfig, devices } from "@playwright/test";

// E2E runs against an already running stack. NEVER point it at a production database:
// see e2e/README.md for the local Postgres + backend + client setup.
// E2E_CHANNEL=msedge uses the installed Edge instead of the bundled Chromium.
const channel = process.env.E2E_CHANNEL;

export default defineConfig({
  testDir: "./e2e",
  timeout: 90_000,
  expect: { timeout: 30_000 },
  workers: 1,
  reporter: [["list"]],
  outputDir: "test-results",
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3100",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel } },
    { name: "mobile", use: { ...devices["Pixel 7"], channel } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
});
