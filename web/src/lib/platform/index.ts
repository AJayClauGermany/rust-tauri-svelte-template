import { isTauri } from "@tauri-apps/api/core";

import type { PlatformLayer } from "./platform.ts";
import { TauriPlatform } from "./tauri/index.ts";
import { WebPlatform } from "./web/index.ts";

/** The implementation for wherever the app is running. */
export const PlatformLive: PlatformLayer = isTauri() ? TauriPlatform : WebPlatform;
