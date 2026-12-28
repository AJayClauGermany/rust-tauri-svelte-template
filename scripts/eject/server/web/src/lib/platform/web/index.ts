import { Layer } from "effect";
import { FetchHttpClient } from "effect/http";
import { KeyValueStore } from "effect/persistence";

import type { PlatformLayer } from "../platform.ts";
import { WebBackend } from "./backend.ts";
import { WebNotifications } from "./notifications.ts";

/** Any browser. */
export const WebPlatform: PlatformLayer = Layer.mergeAll(
  WebNotifications,
  WebBackend.pipe(Layer.provideMerge(FetchHttpClient.layer)),
  KeyValueStore.layerStorage(() => localStorage),
);
