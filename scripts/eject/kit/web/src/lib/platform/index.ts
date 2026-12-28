import type { PlatformLayer } from "./platform.ts";
import { WebPlatform } from "./web/index.ts";

export const PlatformLive: PlatformLayer = WebPlatform;
