import { Effect, Layer } from "effect";
import { HttpClient, HttpClientError } from "effect/http";

import { Backend } from "../platform/backend.ts"; // #example
import { Notifications, NotificationsBlocked } from "../platform/notifications.ts";
import type { Platform, PlatformLayer } from "../platform/platform.ts";

// #region example
/** Replaces some backend methods; the others keep working. */
const mockBackend = (methods: Partial<Backend["Service"]>) =>
  Layer.effect(
    Backend,
    Effect.map(Backend, (backend) => ({ ...backend, ...methods })),
  );
// #endregion example

/**
 * Situations that are hard to reach by hand. During development, `/?mock=<name>` switches one on;
 * repeat the parameter to combine several. Everything a scenario does not replace stays real.
 */
const scenarios = {
  // #region example
  "greet-pending": mockBackend({ greet: () => Effect.never }),
  "greet-fails": mockBackend({ greet: () => Effect.fail({ _tag: "NameTooLong", max: 3 }) }),
  "greet-crashes": mockBackend({ greet: () => Effect.die("a bug in the backend") }),
  // #endregion example
  "notifications-blocked": Layer.succeed(Notifications, {
    send: () => Effect.fail(new NotificationsBlocked()),
  }),
  offline: Layer.succeed(
    HttpClient.HttpClient,
    HttpClient.make((request) =>
      Effect.fail(
        new HttpClientError.HttpClientError({
          reason: new HttpClientError.TransportError({ request }),
        }),
      ),
    ),
  ),
} satisfies Record<string, Layer.Layer<never, never, Platform>>;

const isScenario = (name: string): name is keyof typeof scenarios => Object.hasOwn(scenarios, name);

export const withScenarios = (platform: PlatformLayer, names: readonly string[]): PlatformLayer => {
  let layer = platform;
  for (const name of names) {
    if (!isScenario(name)) {
      throw new Error(`Unknown mock "${name}". Known: ${Object.keys(scenarios).join(", ")}`);
    }
    const scenario: Layer.Layer<never, never, Platform> = scenarios[name];
    layer = scenario.pipe(Layer.provideMerge(layer));
  }
  return layer;
};
