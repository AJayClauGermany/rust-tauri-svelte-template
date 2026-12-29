import { Layer } from "effect";
import { FetchHttpClient } from "effect/http";
import { KeyValueStore } from "effect/persistence";

import type { PlatformLayer } from "../platform.ts";
import { WebBackend } from "./backend.ts";
import { WebNotifications } from "./notifications.ts";
import { ServiceWorker } from "./service-worker.ts"; // #installable

/** Any browser, including the installed web app. */
export const WebPlatform: PlatformLayer = Layer.mergeAll(
  WebBackend,
  WebNotifications,
  FetchHttpClient.layer,
  KeyValueStore.layerStorage(() => localStorage),
  ServiceWorker, // #installable
);
