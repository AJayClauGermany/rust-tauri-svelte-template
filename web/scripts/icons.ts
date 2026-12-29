// Draws the other icons of the web app from `static/icons/icon.svg`: `pnpm --filter web icons`.
import { readFile } from "node:fs/promises";
import path from "node:path";

import { chromium } from "@playwright/test";
import { Schema } from "effect";

import playwrightConfig from "../playwright.config.ts";

const directory = path.join(import.meta.dirname, "../static");
const Manifest = Schema.fromJsonString(Schema.Struct({ theme_color: Schema.String }));

const icon = await readFile(path.join(directory, "icons/icon.svg"), "base64");
const { theme_color: background } = Schema.decodeUnknownSync(Manifest)(
  await readFile(path.join(directory, "manifest.webmanifest"), "utf8"),
);

const browser = await chromium.launch(playwrightConfig.use?.launchOptions);

const draw = async (file: string, size: number, style = "") => {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(
    `<body style="margin: 0; display: grid; place-items: center; height: 100vh; ${style}">
      <img src="data:image/svg+xml;base64,${icon}" style="height: var(--size)" />
    </body>`,
  );
  await page.screenshot({ path: path.join(directory, "icons", file), omitBackground: true });
};

const whole = "--size: 100vh";
await Promise.all([
  draw("192.png", 192, whole),
  draw("512.png", 512, whole),
  // Phones cut this into a shape of their own, which leaves at least a circle of 80%.
  draw("maskable.png", 512, `background: ${background}; --size: 80vh`),
]);
await browser.close();
