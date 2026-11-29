import { defineConfig, devices } from "@playwright/test";
import path from "node:path";

// The API lives in its own repository, checked out next to this one.
const serverDir = path.resolve(process.env.SERVER_DIR || "../server");

export default defineConfig({
  testDir: "e2e",
  testMatch: "*.spec.js",
  // One shared database, so tests run one after another and use their own usernames.
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: "http://localhost:5190", trace: "retain-on-failure", serviceWorkers: "block" },
  projects: [
    {
      name: "chromium",
      // PW_EXECUTABLE reuses a browser already on the machine instead of Playwright's own.
      use: { ...devices["Desktop Chrome"], launchOptions: { executablePath: process.env.PW_EXECUTABLE || undefined } },
    },
  ],
  webServer: [
    { command: "node --import tsx test/e2e-server.js", cwd: serverDir, url: "http://localhost:10100/api/health", reuseExistingServer: false },
    { command: "npm run build && node e2e/serve.js", url: "http://localhost:5190", reuseExistingServer: false },
  ],
});
