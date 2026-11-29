import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 90000,
  expect: { timeout: 15000 },
  use: {
    baseURL: process.env.BASE_URL || "http://localhost:3100",
    headless: true,
    actionTimeout: 15000,
    launchOptions:
      process.platform === "win32"
        ? {
            executablePath:
              process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ||
              "C:/Program Files/Google/Chrome/Application/chrome.exe",
          }
        : {},
    trace: "retain-on-failure",
  },
  reporter: [["list"], ["html", { open: "never" }]],
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: "npm run build && npm run start -- --port 3100",
        url: "http://localhost:3100",
        reuseExistingServer: false,
        // Browser fixtures use the example catalog and intercepted API writes.
        // Keep tests isolated from the shop's configured development backend.
        env: {
          SUPABASE_URL: "",
          SUPABASE_PUBLISHABLE_KEY: "",
          SUPABASE_SECRET_KEY: "",
          INQUIRY_TOKEN_SECRET: "",
          ENABLE_LOCAL_DEMO: "false",
        },
        timeout: 180000,
      },
});
