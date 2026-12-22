import { Context, type Effect } from "effect";

// Generated from the Rust types.
import type { GreetError, Greeting } from "./web/wasm/app_wasm.js";

export type { GreetError, Greeting };

/** Your own application logic: `app-core`, in Rust. */
export class Backend extends Context.Service<
  Backend,
  {
    readonly greet: (name: string) => Effect.Effect<Greeting, GreetError>;
  }
>()("web/lib/platform/Backend") {}
