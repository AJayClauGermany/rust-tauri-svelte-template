// Runs Chrome DevTools for agents, in the browser that the tests use: `pnpm browser start`.
import { spawnSync } from "node:child_process";
import process from "node:process";

import { chromium } from "@playwright/test";

import playwrightConfig from "../playwright.config.ts";

const TOOL = "chrome-devtools-mcp@1.17.0";

const [command = "--help", ...args] = process.argv.slice(2);

const launchOptions = playwrightConfig.use?.launchOptions;
const settings =
  command === "start"
    ? [
        "--isolated",
        "--executablePath",
        launchOptions?.executablePath ?? chromium.executablePath(),
        // Like Playwright, because Chrome's own sandbox does not start inside of another.
        "--chromeArg=--no-sandbox",
        ...(launchOptions?.args ?? []).map((arg) => `--chromeArg=${arg}`),
        // Otherwise it sends the addresses of pages, and how it is used, to Google.
        "--no-performance-crux",
        "--no-usage-statistics",
      ]
    : [];

const { status, error } = spawnSync(
  "pnpm",
  ["--silent", `--package=${TOOL}`, "dlx", "chrome-devtools", command, ...settings, ...args],
  {
    env: {
      ...process.env,
      CHROME_DEVTOOLS_MCP_NO_USAGE_STATISTICS: "1",
      CHROME_DEVTOOLS_MCP_NO_UPDATE_CHECKS: "1",
    },
    stdio: "inherit",
  },
);
if (error) {
  throw error;
}
process.exitCode = status ?? 1;
