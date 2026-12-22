import { expect, it } from "@effect/vitest";
import { Effect } from "effect";

import { Backend } from "./backend.ts";
import { BrowserBackend } from "./browser.ts";

const greet = (name: string) =>
  Backend.use((backend) => backend.greet(name)).pipe(Effect.provide(BrowserBackend));

it.effect("greets by trimmed name", () =>
  Effect.gen(function* () {
    expect(yield* greet("  Ada ")).toEqual({ message: "Hello, Ada!" });
  }),
);

it.effect("rejects blank names", () =>
  Effect.gen(function* () {
    expect(yield* Effect.flip(greet(" "))).toEqual({ _tag: "EmptyName" });
  }),
);

it.effect("rejects long names", () =>
  Effect.gen(function* () {
    const error = yield* Effect.flip(greet("é".repeat(51)));
    expect(error).toEqual({ _tag: "NameTooLong", max: 50 });
  }),
);
