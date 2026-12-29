import { isTauri } from "@tauri-apps/api/core";

import type { PlatformLayer } from "./platform.ts";
import { TauriPlatform } from "./tauri/index.ts";

/** The desktop app. Browsers are only for development and tests, so a build leaves their part out. */
export const PlatformLive: PlatformLayer =
  import.meta.env.DEV && !isTauri() ? (await import("./web/index.ts")).WebPlatform : TauriPlatform;
