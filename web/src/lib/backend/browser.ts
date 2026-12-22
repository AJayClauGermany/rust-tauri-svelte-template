import { Effect, Layer } from "effect";

import { Backend, type GreetError } from "./backend.ts";

const MAX_NAME_LENGTH = 50;

/** Runs without Rust: used in a plain browser and in tests. */
export const BrowserBackend = Layer.succeed(Backend, {
  greet: Effect.fn("BrowserBackend.greet")(function* (input: string) {
    const name = input.trim();
    if (name === "") {
      return yield* Effect.fail<GreetError>({ _tag: "EmptyName" });
    }
    if (Array.from(name).length > MAX_NAME_LENGTH) {
      return yield* Effect.fail<GreetError>({ _tag: "NameTooLong", max: MAX_NAME_LENGTH });
    }
    return { message: `Hello, ${name}!` };
  }),
});
