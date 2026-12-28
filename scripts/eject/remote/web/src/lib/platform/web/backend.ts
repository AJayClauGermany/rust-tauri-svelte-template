import { Effect, Layer } from "effect";

import { Backend, type GreetError } from "../backend.ts";
import { greet } from "./greet.remote.ts";

/** Calls the server through remote functions, whose types come from the server's code. */
export const WebBackend = Layer.succeed(Backend, {
  greet: Effect.fn("WebBackend.greet")(function* (name: string) {
    const outcome = yield* Effect.tryPromise({
      try: () => greet(name),
      catch: (): GreetError => ({ _tag: "Unreachable" }),
    });
    return yield* outcome.status === "ok"
      ? Effect.succeed(outcome.data)
      : Effect.fail<GreetError>(outcome.error);
  }),
});
