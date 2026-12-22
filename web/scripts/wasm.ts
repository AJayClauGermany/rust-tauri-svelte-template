import { spawn } from "node:child_process";
import path from "node:path";

import type { Plugin } from "vite-plus";

const root = path.join(import.meta.dirname, "../..");
const sources = ["crates/core", "crates/wasm"].map((crate) => path.join(root, crate, "src"));

const build = () =>
  new Promise<void>((resolve, reject) => {
    const cargo = spawn("cargo", ["wasm"], { cwd: root, stdio: "inherit" });
    cargo.on("error", (cause) => {
      reject(new Error("The backend needs Rust. Install it from https://rustup.rs", { cause }));
    });
    cargo.on("exit", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error("The Rust code does not build for the browser, see the terminal"));
      }
    });
  });

/** Builds `app-core` for the browser, and again whenever its source changes. */
export function rustWasm(): Plugin {
  let latest: Promise<void> | undefined;

  return {
    name: "rust-wasm",
    async buildStart() {
      latest ??= build();
      await latest;
    },
    configureServer({ watcher, ws, config }) {
      watcher.add(sources);
      watcher.on("all", (_event, file) => {
        if (!sources.some((source) => file.startsWith(source))) {
          return;
        }
        // The rebuilt files make the page reload. After a mistake, the previous build stays.
        latest = (latest ?? Promise.resolve()).then(build).catch((error: unknown) => {
          const message = String(error);
          config.logger.error(message);
          ws.send({ type: "error", err: { message, stack: "" } });
        });
      });
    },
  };
}
