import { Effect, Layer } from "effect";

import { Backend } from "../backend.ts";
import type { GreetError } from "../backend.ts"; // #example
import { about } from "./backend.remote.ts";
import { greet } from "./backend.remote.ts"; // #example

/** Calls the server through remote functions, whose types come from the server's code. */
export const WebBackend = Layer.succeed(Backend, {
  // Whoever sees the page has just reached the server, so failing is not expected.
  about: Effect.promise(() => about()).pipe(Effect.withSpan("WebBackend.about")),
  // #region example
  greet: Effect.fn("WebBackend.greet")(function* (name: string) {
    const outcome = yield* Effect.tryPromise({
      try: () => greet(name),
      catch: (): GreetError => ({ _tag: "Unreachable" }),
    });
    return yield* outcome.status === "ok"
      ? Effect.succeed(outcome.data)
      : Effect.fail<GreetError>(outcome.error);
  }),
  // #endregion example
});
