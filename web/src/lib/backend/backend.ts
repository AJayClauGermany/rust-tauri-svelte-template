import { Context, type Effect } from "effect";

export interface Greeting {
  readonly message: string;
}

export type GreetError =
  | { readonly _tag: "EmptyName" }
  | { readonly _tag: "NameTooLong"; readonly max: number };

/**
 * Everything the UI needs from the outside world.
 *
 * Components depend on this service, never on Tauri. `tauri.ts` implements it with the Rust
 * commands and `browser.ts` without them.
 */
export class Backend extends Context.Service<
  Backend,
  {
    readonly greet: (name: string) => Effect.Effect<Greeting, GreetError>;
  }
>()("web/lib/backend/Backend") {}
