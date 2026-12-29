import { Effect, Layer } from "effect";

import { version } from "../../../../package.json";
import { Backend } from "../backend.ts";
import type { GreetError } from "../backend.ts"; // #example

const MAX_NAME_LENGTH = 50; // #example

export const WebBackend = Layer.succeed(Backend, {
  about: Effect.succeed({ version }),
  // #region example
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
  // #endregion example
});
