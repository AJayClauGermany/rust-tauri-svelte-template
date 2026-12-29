import { type ChildProcess, spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import process from "node:process";
import { setTimeout as sleep } from "node:timers/promises";

const root = path.join(import.meta.dirname, "../../..");
// The Nix shell sets this, because its programs are elsewhere.
const DRIVER = process.env["WEBKIT_DRIVER"] ?? "/usr/bin/WebKitWebDriver";
const APP_URL = "http://localhost:5173";

/** Why the desktop app cannot be driven here, if so. */
export const unavailable = (() => {
  if (process.platform !== "linux") {
    return "only Linux is supported so far";
  }
  if (!existsSync(DRIVER)) {
    return "install webkitgtk-webdriver (webkit2gtk-driver before Ubuntu 26.04)";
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

let driverUrl = "";
// Includes what the app logs.
let driverOutput = "";

async function webdriver(method: string, route: string, body?: object): Promise<unknown> {
  const response = await fetch(`${driverUrl}${route}`, {
    method,
    signal: AbortSignal.timeout(20_000),
    // WebKitGTK 2.54 and later refuse anything else.
    ...(body && {
      body: JSON.stringify(body),
      headers: { "content-type": "application/json" },
    }),
  }).catch((error: unknown) => {
    throw new Error(`WebDriver did not answer ${method} ${route}:\n${driverOutput}`, {
      cause: error,
    });
  });
  const { value } = (await response.json()) as { value: unknown };
  if (!response.ok) {
    throw new Error(`WebDriver: ${JSON.stringify(value)}`);
  }
  return value;
}

async function findFreePort(): Promise<number> {
  const server = createServer().listen(0);
  await once(server, "listening");
  const address = server.address();
  server.close();
  if (address === null || typeof address === "string") {
    throw new Error("Found no free port");
  }
  return address.port;
}

/** Starts a server and waits until it responds, or fails with its output if it stops. */
async function serve(child: ChildProcess, url: string) {
  let output = "";
  const collect = (chunk: Buffer) => {
    output += chunk.toString();
  };
  child.stdout?.on("data", collect);
  child.stderr?.on("data", collect);
  const stopped = (async () => {
    await once(child, "exit");
    throw new Error(`${child.spawnfile} stopped:\n${output}`);
  })();
  await Promise.race([waitFor(url, () => isUp(url)), stopped]);
  // Stopping it later is expected.
  stopped.catch(() => undefined);
}

function startFrontend() {
  // Started directly instead of through a package manager, so that killing it works.
  const vp = path.join(root, "web/node_modules/vite-plus/bin/vp");
  return spawn(process.execPath, [vp, "dev"], {
    cwd: path.join(root, "web"),
    // Not the test runner's own environment, which would change how the app is built.
    env: { ...process.env, NODE_ENV: "development", VITEST: undefined },
  });
}

/**
 * Starts the frontend and WebDriver, with app data in a temporary directory. The `e2e` script builds
 * all Rust code first, because the frontend would otherwise compile it before it starts to respond.
 */
export async function setUp() {
  const data = await mkdtemp(path.join(tmpdir(), "app-e2e-"));
  const port = await findFreePort();
  driverUrl = `http://localhost:${port}`;

  const driver = spawn(DRIVER, [`--port=${port}`], {
    // The app inherits this environment.
    env: {
      ...process.env,
      // Keeps the tests away from the real desktop. Without a graphical session, as in CI, the app
      // would also wait half a minute for desktop services that never answer.
      DBUS_SESSION_BUS_ADDRESS: "disabled:",
      // Tauri ignores WebDriver without this.
      TAURI_WEBVIEW_AUTOMATION: "true",
      XDG_DATA_HOME: data,
    },
  });
  driverOutput = "";
  driver.stderr.on("data", (chunk: Buffer) => {
    driverOutput += chunk.toString();
  });
  const children = [driver];
  const servers = [serve(driver, `${driverUrl}/status`)];

  // `pnpm dev` may already be running.
  if (!(await isUp(APP_URL).catch(() => false))) {
    const frontend = startFrontend();
    children.push(frontend);
    servers.push(serve(frontend, APP_URL));
  }

  const tearDown = async () => {
    for (const child of children) {
      child.kill();
    }
    // WebKit's helper processes may still be writing, which once failed CI with ENOTEMPTY.
    await rm(data, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  };
  try {
    await Promise.all(servers);
  } catch (error) {
    await tearDown();
    throw error;
  }
  return tearDown;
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
