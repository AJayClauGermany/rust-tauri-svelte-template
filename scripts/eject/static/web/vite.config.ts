import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import tailwindcss from "@tailwindcss/vite";
import { svelteTesting } from "@testing-library/svelte/vite";
import { defineConfig } from "vite-plus";
import { playwright } from "vite-plus/test/browser-playwright";

import playwrightConfig from "./playwright.config.ts";
import { recordTimings } from "./scripts/timings.ts";

export default defineConfig({
  plugins: [
    recordTimings(),
    tailwindcss(),
    sveltekit({
      compilerOptions: {
        // Packages may still use the syntax of Svelte 4.
        runes: ({ filename }) => (filename.includes("node_modules") ? undefined : true),
      },
      // A single-page app: any static host serves the files, there is no server.
      adapter: adapter({ fallback: "index.html" }),
      // `platform/web/service-worker.ts` registers it.
      serviceWorker: { register: false },
    }),
    // The tests run in a browser already. Without this, it takes the browser's conditions away.
    svelteTesting({ resolveBrowser: false }),
  ],
  server: {
    port: 5173,
    strictPort: true,
    // Shows the page's errors and warnings in the terminal. Vite only does so by itself for agents.
    forwardConsole: true,
  },
  // A real browser, because others have no layout, so editors, canvases and scrolling do not work.
  test: {
    include: ["src/**/*.test.ts"],
    setupFiles: ["src/lib/testing/setup.ts"],
    browser: {
      enabled: true,
      headless: true,
      provider: playwright({ launchOptions: playwrightConfig.use?.launchOptions ?? {} }),
      instances: [{ browser: "chromium" }],
      viewport: { width: 1280, height: 800 },
      screenshotFailures: false,
    },
  },
});
