import { existsSync } from "node:fs";
import path from "node:path";
import process from "node:process";

import { defineConfig, devices } from "@playwright/test";

// Cloud sandboxes may ship their own Chromium, whose version rarely matches Playwright's.
const preinstalled = path.join(process.env["PLAYWRIGHT_BROWSERS_PATH"] ?? "", "chromium");
// The full browser, because Playwright's default headless shell lacks notifications and installing.
const browser = existsSync(preinstalled)
  ? { executablePath: preinstalled }
  : { channel: "chromium" };

// Keeps Chromium within what fence allows on macOS. docs/sandbox.md says more.
const isFencedMac = process.platform === "darwin" && process.env["FENCE_SANDBOX"] !== undefined;
if (isFencedMac) {
  // The only folder where fence allows sockets. Chromium ignores `TMPDIR`.
  process.env["MAC_CHROMIUM_TMPDIR"] = "/tmp/fence";
  // Instead of a folder in `~/Library`, which is read-only.
  process.env["BREAKPAD_DUMP_LOCATION"] = "/tmp/fence/crashpad";
}
// Without this, Chromium reads `kern.hv_vmm_present`, and crashes because fence forbids it. It replaces
// the features that Playwright disables, because Chromium only uses the last list.
const args = isFencedMac ? ["--disable-features=PartitionAllocMemoryTagging"] : [];
const launchOptions = { ...browser, args };

const isCI = process.env["CI"] !== undefined;

/** Browser tests. They do not need Tauri. */
export default defineConfig({
  testDir: "e2e",
  outputDir: ".playwright",
  forbidOnly: isCI,
  reporter: "list",
  use: { ...devices["Desktop Chrome"], launchOptions, screenshot: "only-on-failure" },
  projects: [
    {
      name: "app",
      testIgnore: "build.spec.ts", // #installable
      use: { baseURL: "http://localhost:5173", permissions: ["notifications"] },
    },
    // #region installable
    { name: "build", testMatch: "build.spec.ts", use: { baseURL: "http://localhost:4173" } },
    // #endregion installable
  ],
  webServer: [
    { command: "vp dev", url: "http://localhost:5173", reuseExistingServer: !isCI },
    // #region installable
    // The production build, because offline support does not exist during development.
    {
      command: "vp build && vp preview --port 4173 --strictPort",
      url: "http://localhost:4173",
      reuseExistingServer: false,
    },
    // #endregion installable
  ],
});
