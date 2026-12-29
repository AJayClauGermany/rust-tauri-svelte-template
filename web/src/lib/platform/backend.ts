import { Context, type Effect } from "effect";

// Generated from the Rust types.
import type { About } from "./web/wasm/app_wasm.js";
import type { GreetError, Greeting } from "./web/wasm/app_wasm.js"; // #example

export type { GreetError }; // #example

/** Your own application logic: `app-core`, in Rust. */
export class Backend extends Context.Service<
  Backend,
  {
    readonly about: Effect.Effect<About>;
    readonly greet: (name: string) => Effect.Effect<Greeting, GreetError>; // #example
  }
>()("web/lib/platform/Backend") {}
