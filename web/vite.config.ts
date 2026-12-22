import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import tailwindcss from "@tailwindcss/vite";
import { svelteTesting } from "@testing-library/svelte/vite";
import { defineConfig } from "vite-plus";

import { rustWasm } from "./scripts/wasm.ts";

export default defineConfig({
  plugins: [
    rustWasm(),
    tailwindcss(),
    sveltekit({
      compilerOptions: { runes: true },
      // A single-page app: Tauri (or any static host) serves files, there is no Node server.
      adapter: adapter({ fallback: "index.html" }),
      // `platform/web/service-worker.ts` registers it, so that the desktop app does not.
      serviceWorker: { register: false },
    }),
    svelteTesting(),
  ],
  // Tauri expects this exact port, see `devUrl` in `crates/desktop/tauri.conf.json`.
  server: { port: 5173, strictPort: true },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.ts"],
    setupFiles: ["src/lib/testing/load-wasm.ts"],
  },
});
