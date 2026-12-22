import { Effect, Equal, Schema } from "effect";
import { HttpClient, HttpClientResponse } from "effect/http";
import { KeyValueStore } from "effect/persistence";

import greetCases from "../../../../contracts/greet.json" with { type: "json" };
import { Backend } from "./backend.ts";
import { Notifications } from "./notifications.ts";
import type { Platform } from "./platform.ts";

class Mismatch extends Schema.TaggedError<Mismatch, { readonly brand: unique symbol }>()(
  "Mismatch",
  {
    actual: Schema.Unknown,
    expected: Schema.Unknown,
  },
) {}

const expectEqual = (actual: unknown, expected: unknown) =>
  Equal.equals(actual, expected) ? Effect.void : Effect.fail(new Mismatch({ actual, expected }));

type Check = Effect.Effect<void, unknown, Platform>;

const greets: Check = Effect.gen(function* () {
  const backend = yield* Backend;
  for (const { name, greeting, error } of greetCases) {
    const outcome = yield* backend.greet(name).pipe(
      Effect.match({
        onSuccess: (actual) => ({ greeting: actual }),
        onFailure: (actual) => ({ error: actual }),
      }),
    );
    yield* expectEqual(outcome, greeting === undefined ? { error } : { greeting });
  }
});

const stores: Check = Effect.gen(function* () {
  const store = KeyValueStore.prefix(yield* KeyValueStore.KeyValueStore, "contract:");
  yield* store.clear;
  yield* expectEqual(yield* store.get("a"), undefined);
  yield* store.remove("a");

  yield* store.set("a", "1");
  yield* store.set("a", 'ünï\n"quoted"');
  yield* store.set("b", "2");
  yield* expectEqual(yield* store.get("a"), 'ünï\n"quoted"');
  yield* expectEqual((yield* store.keys).toSorted(), ["a", "b"]);

  yield* store.clear;
  yield* expectEqual(yield* store.size, 0);
});

const fetches: Check = Effect.gen(function* () {
  const { name } = yield* HttpClient.get(`${location.origin}/manifest.webmanifest`).pipe(
    Effect.flatMap(HttpClientResponse.schemaBodyJson(Schema.Struct({ name: Schema.String }))),
  );
  yield* expectEqual(name, "App");
});

const reportsUnreachableServers: Check = HttpClient.get("http://localhost:1").pipe(
  Effect.flip,
  Effect.flatMap((error) => expectEqual(error.reason._tag, "TransportError")),
);

const notifies: Check = Notifications.use((notifications) =>
  notifications.send({ title: "Contract", body: "Notifications work." }),
);

/**
 * The behaviour every platform must share. Runs against the real thing everywhere: in a browser
 * with `pnpm e2e` and in the desktop app with `pnpm e2e:desktop`. Open `/dev/contract` to see it.
 */
export const contract = {
  "greets, or explains why not": greets,
  "stores values": stores,
  "fetches over HTTP": fetches,
  "reports unreachable servers": reportsUnreachableServers,
  "sends notifications": notifies,
} satisfies Record<string, Check>;
