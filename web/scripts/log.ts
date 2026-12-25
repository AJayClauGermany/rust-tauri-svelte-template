// Runs a command, and also writes what it prints to `.logs/dev.log`, so that an agent can read what an
// app says that someone else started: `node web/scripts/log.ts pnpm dev`.
import { spawn } from "node:child_process";
import { createWriteStream, mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { stripVTControlCharacters } from "node:util";

import { LOG_FILE, LOGS, RECORD, TIMINGS_FILE } from "./timings.ts";

const [command = "", ...args] = process.argv.slice(2);

mkdirSync(LOGS, { recursive: true });
rmSync(TIMINGS_FILE, { force: true });
const log = createWriteStream(LOG_FILE);
const note = (text: string) => log.write(`# ${new Date().toISOString()} ${text}\n`);
note(`started: ${path.basename(command)} ${args.join(" ")}`);

// The command prints to a pipe, so it has to be told that the terminal behind it has colours.
const colours = process.stdout.isTTY ? { FORCE_COLOR: "1", CARGO_TERM_COLOR: "always" } : {};
const child = spawn(command, args, {
  env: { ...process.env, ...colours, ...RECORD },
  // Keeps the keyboard shortcuts of the development server.
  stdio: ["inherit", "pipe", "pipe"],
});

for (const [from, to] of [
  [child.stdout, process.stdout],
  [child.stderr, process.stderr],
] as const) {
  from.setEncoding("utf8");
  from.on("data", (text: string) => {
    const plain = stripVTControlCharacters(text);
    log.write(plain);
    to.write(to.isTTY ? text : plain);
  });
}

// Ctrl+C reaches the command by itself. This only has to outlive it, to log how it ended.
process.on("SIGINT", () => undefined);
process.on("SIGTERM", () => {
  child.kill();
});

child.on("error", (error) => {
  console.error(error.message);
  process.exitCode = 127;
});
child.on("close", (code, signal) => {
  note(`stopped: ${signal ?? `exit code ${code}`}`);
  process.exitCode ??= code ?? 1;
});
