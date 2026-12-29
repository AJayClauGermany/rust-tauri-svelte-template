import { it } from "@effect/vitest";
import { Effect } from "effect";

import { contract } from "./contract.ts";
import { WebPlatform } from "./web/index.ts";

// The checks that need no server or real browser, for quick feedback. `pnpm e2e` runs all of them.
for (const name of ["greets, or explains why not", "stores values", "carries any text"] as const) {
  it.effect(name, () => contract[name].pipe(Effect.provide(WebPlatform)));
}
