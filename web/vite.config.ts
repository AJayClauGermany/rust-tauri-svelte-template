import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import { svelteTesting } from "@testing-library/svelte/vite";
import { defineConfig } from "vite-plus";

export default defineConfig({
  plugins: [
    sveltekit({
      compilerOptions: { runes: true },
      // A single-page app: Tauri (or any static host) serves files, there is no Node server.
      adapter: adapter({ fallback: "index.html" }),
    }),
    svelteTesting(),
  ],
  // Tauri expects this exact port, see `devUrl` in `crates/desktop/tauri.conf.json`.
  server: { port: 5173, strictPort: true },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.ts"],
  },
});
