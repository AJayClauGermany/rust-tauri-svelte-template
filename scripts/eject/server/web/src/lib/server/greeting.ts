import { Effect } from "effect";

import type { Greeting, Refusal } from "../platform/backend.ts";

const MAX_NAME_LENGTH = 50;

/** Example feature: `mask init` removes it. */
export const greet = (input: string): Effect.Effect<Greeting, Refusal> => {
  const name = input.trim();
  if (name === "") {
    return Effect.fail({ _tag: "EmptyName" });
  }
  if (Array.from(name).length > MAX_NAME_LENGTH) {
    return Effect.fail({ _tag: "NameTooLong", max: MAX_NAME_LENGTH });
  }
  return Effect.succeed({ message: `Hello, ${name}!` });
};
