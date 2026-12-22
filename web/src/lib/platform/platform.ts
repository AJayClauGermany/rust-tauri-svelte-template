import type { Layer } from "effect";
import type { HttpClient } from "effect/http";
import type { KeyValueStore } from "effect/persistence";

import type { Backend } from "./backend.ts";
import type { Notifications } from "./notifications.ts";

/**
 * Everything the app needs from its surroundings. `web/` and `tauri/` both implement all of it, so
 * the rest of the app never knows where it runs. To add a capability, add it here and follow the
 * type errors, then describe its behaviour in `contract.ts`.
 */
export type Platform =
  | Backend
  | HttpClient.HttpClient
  | KeyValueStore.KeyValueStore
  | Notifications;

export type PlatformLayer = Layer.Layer<Platform>;
