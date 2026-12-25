import { expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { vi } from "vite-plus/test";

import { WebPlatform } from "../platform/web/index.ts";
import { withFeedback } from "./feedback.ts";

// Effect logged warnings with `console.log`, which never reached the terminal. When storing a name
// failed, nobody could see it outside of the browser.
// `it.effect` would replace the console.
it.live("warns about warnings", () =>
  Effect.gen(function* () {
    const warn = vi.spyOn(console, "warn").mockReturnValue();
    yield* Effect.logWarning("Storage is full").pipe(Effect.provide(withFeedback(WebPlatform)));
    expect(warn.mock.lastCall?.join(" ")).toContain("Storage is full");
  }),
);
