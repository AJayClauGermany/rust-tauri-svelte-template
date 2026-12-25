import { appendFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import process from "node:process";

import type { Plugin } from "vite-plus";

/** What the running app said and did, for `mask logs` and `mask slow`. */
export const LOGS = path.join(import.meta.dirname, "../../.logs");
export const LOG_FILE = path.join(LOGS, "dev.log");
export const TIMINGS_FILE = path.join(LOGS, "timings.jsonl");

/** Switches it on. `mask dev` and `mask look` do, `pnpm dev` does not. */
export const RECORD = { RECORD_TIMINGS: "1" };

/** Writes down the timings that `src/lib/dev/feedback.ts` sends. */
export function recordTimings(): Plugin {
  return {
    name: "record-timings",
    configureServer({ ws }) {
      if (process.env["RECORD_TIMINGS"] === undefined) {
        return;
      }
      ws.on("app:timing", (timing: unknown) => {
        mkdirSync(LOGS, { recursive: true });
        appendFileSync(TIMINGS_FILE, `${JSON.stringify(timing)}\n`);
      });
    },
  };
}
