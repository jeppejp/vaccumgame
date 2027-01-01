import { defineConfig } from "@playwright/test";

/** Browser tests run against the built game, so run `npm run build` first. */
export default defineConfig({
  testDir: "e2e",
  outputDir: "node_modules/.cache/playwright",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  use: {
    actionTimeout: 5000,
    baseURL: "http://localhost:4174",
    // Uses the browser that is already installed, so nothing is downloaded.
    channel: process.platform === "win32" ? "msedge" : "chrome",
    viewport: { width: 1280, height: 800 },
  },
  webServer: {
    command: "npm run preview -- --port 4174 --strictPort",
    url: "http://localhost:4174",
  },
});
