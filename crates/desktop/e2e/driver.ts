import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import process from "node:process";
import { setTimeout as sleep } from "node:timers/promises";

const root = path.join(import.meta.dirname, "../../..");
const DRIVER = "/usr/bin/WebKitWebDriver";
const DRIVER_URL = "http://localhost:4445";
export const APP_URL = "http://localhost:5173";

/** Why the desktop app cannot be driven here, if so. */
export const unavailable = (() => {
  if (process.platform !== "linux") {
    return "only Linux is supported so far";
  }
  if (!existsSync(DRIVER)) {
    return "install webkit2gtk-driver";
  }
  if (process.env["DISPLAY"] === undefined && process.env["WAYLAND_DISPLAY"] === undefined) {
    return "there is no display; use xvfb-run";
  }
  return undefined;
})();

async function waitFor<T>(what: string, attempt: () => Promise<T | undefined>): Promise<T> {
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    // oxlint-disable-next-line no-await-in-loop -- polling
    const result = await attempt().catch(() => undefined);
    if (result !== undefined) {
      return result;
    }
    // oxlint-disable-next-line no-await-in-loop -- polling
    await sleep(100);
  }
  throw new Error(`Timed out waiting for ${what}`);
}

const isUp = async (url: string) => {
  await fetch(url);
  return true;
};

async function webdriver(method: string, route: string, body?: object): Promise<unknown> {
  const response = await fetch(`${DRIVER_URL}${route}`, {
    method,
    signal: AbortSignal.timeout(20_000),
    ...(body && { body: JSON.stringify(body) }),
  });
  const { value } = (await response.json()) as { value: unknown };
  if (!response.ok) {
    throw new Error(`WebDriver: ${JSON.stringify(value)}`);
  }
  return value;
}

/** Starts the frontend and WebDriver, with app data in a temporary directory. */
export async function setUp() {
  const data = await mkdtemp(path.join(tmpdir(), "app-e2e-"));
  const processes = [
    // The app inherits this environment. Without the variable, Tauri ignores WebDriver.
    spawn(DRIVER, ["--port=4445"], {
      env: { ...process.env, TAURI_WEBVIEW_AUTOMATION: "true", XDG_DATA_HOME: data },
    }),
    // Started directly instead of through a package manager, so that killing it works.
    spawn(process.execPath, [path.join(root, "web/node_modules/vite-plus/bin/vp"), "dev"], {
      cwd: path.join(root, "web"),
      // Not the test runner's own environment, which would change how the app is built.
      env: { ...process.env, NODE_ENV: "development", VITEST: undefined },
    }),
  ];
  await Promise.all([
    waitFor("WebDriver", () => isUp(`${DRIVER_URL}/status`)),
    waitFor("the frontend", () => isUp(APP_URL)),
  ]);

  return async () => {
    for (const child of processes) {
      child.kill();
    }
    await rm(data, { recursive: true, force: true });
  };
}

/** Runs the debug build of the app for as long as `use` takes. */
export async function withApp<T>(
  use: (app: {
    open: (route: string) => Promise<void>;
    /** Runs a function body in the page until it returns something. */
    evaluate: (script: string) => Promise<unknown>;
  }) => Promise<T>,
): Promise<T> {
  const { sessionId } = (await webdriver("POST", "/session", {
    capabilities: {
      alwaysMatch: {
        "webkitgtk:browserOptions": { binary: path.join(root, "target/debug/app-desktop") },
      },
    },
  })) as { sessionId: string };
  const session = `/session/${sessionId}`;
  try {
    return await use({
      open: async (route) => {
        await webdriver("POST", `${session}/url`, { url: `${APP_URL}${route}` });
      },
      evaluate: (script) =>
        waitFor(script, async () => {
          const result = await webdriver("POST", `${session}/execute/sync`, { script, args: [] });
          return result ?? undefined;
        }),
    });
  } finally {
    await webdriver("DELETE", session);
  }
}
