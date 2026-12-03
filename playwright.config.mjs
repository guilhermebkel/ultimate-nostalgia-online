import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  // Why: the clock and the language are fixed, so a date or a sort order never depends on the machine that runs the tests.
  use: { baseURL: "http://localhost:4173", timezoneId: "UTC", locale: "en-US" },
  webServer: {
    command: "pnpm exec serve dist --listen 4173 --no-clipboard",
    url: "http://localhost:4173",
    reuseExistingServer: !process.env.CI,
  },
});
