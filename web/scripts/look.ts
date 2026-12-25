// Takes screenshots of a page so you can see a change. Names after the path are buttons to click
// first: `pnpm look "/?mock=greet-fails" Greet`.
import { mkdir } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

import { chromium, devices } from "@playwright/test";
import { createServer } from "vite-plus";

import playwrightConfig from "../playwright.config.ts";
import { RECORD } from "./timings.ts";

const root = path.join(import.meta.dirname, "..");
const directory = path.join(root, ".screenshots");
const [target = "/", ...buttons] = process.argv.slice(2);

Object.assign(process.env, RECORD);
const server = await createServer({
  root,
  server: { port: 0, forwardConsole: false },
  logLevel: "error",
});
await server.listen();
const browser = await chromium.launch(playwrightConfig.use?.launchOptions);
await mkdir(directory, { recursive: true });

const views = { desktop: devices["Desktop Chrome"], phone: devices["Pixel 7"] };
const problems = new Set<string>();
const warnings = new Set<string>();

const capture = async (name: keyof typeof views, colorScheme: "light" | "dark") => {
  const page = await browser.newPage({ ...views[name], colorScheme });
  page.on("pageerror", (error) => problems.add(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") {
      problems.add(message.text());
    } else if (message.type() === "warning") {
      warnings.add(message.text());
    }
  });
  await page.goto(new URL(target, server.resolvedUrls?.local[0]).href);
  await page.waitForLoadState("networkidle");
  for (const button of buttons) {
    // oxlint-disable-next-line no-await-in-loop -- clicks happen in order
    await page.getByRole("button", { name: button }).click();
  }
  const file = path.join(directory, `${name}-${colorScheme}.png`);
  await page.screenshot({ path: file, fullPage: true });
  console.log(file);
};

await Promise.all([
  capture("desktop", "light"),
  capture("desktop", "dark"),
  capture("phone", "light"),
  capture("phone", "dark"),
]);

await browser.close();
await server.close();

for (const warning of warnings) {
  console.warn(`Page warning: ${warning}`);
}
for (const problem of problems) {
  console.error(`Page error: ${problem}`);
}
process.exitCode = problems.size === 0 ? 0 : 1;
