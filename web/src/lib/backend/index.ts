import { isTauri } from "@tauri-apps/api/core";

import { BrowserBackend } from "./browser.ts";
import { TauriBackend } from "./tauri.ts";

export { Backend, type GreetError, type Greeting } from "./backend.ts";

/** The backend for wherever the app is running. */
export const BackendLive = isTauri() ? TauriBackend : BrowserBackend;
