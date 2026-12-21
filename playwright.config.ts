import { defineConfig, devices } from "@playwright/test";

// Not 4321: a running `npm run dev` must never be reused, tests always hit the production build.
const PORT = 4322;
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
  },
  // Scroll-driven animations ship in all three engines, so every feature is checked in each.
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  webServer: {
    // --ignore-lock keeps `astro preview` in the foreground; Astro 7 backgrounds it when it
    // detects a coding agent, and Playwright would then see the server exit.
    command: `npx astro build && npx astro preview --port ${PORT} --ignore-lock`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !isCI,
  },
});
