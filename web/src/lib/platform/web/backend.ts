import { Effect, Layer } from "effect";

import { Backend, type GreetError } from "../backend.ts";

const MAX_NAME_LENGTH = 50;

/**
 * The backend without Rust. `contracts/` holds the cases that keep it in line with `app-core`. For
 * logic too big to write twice, call a server here instead.
 */
export const WebBackend = Layer.succeed(Backend, {
  greet: Effect.fn("WebBackend.greet")(function* (input: string) {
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
