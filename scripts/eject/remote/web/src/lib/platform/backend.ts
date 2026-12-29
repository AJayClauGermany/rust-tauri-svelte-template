import { Context, type Effect } from "effect";

export interface About {
  readonly version: string;
}

// #region example
export interface Greeting {
  readonly message: string;
}

/** Why the server refuses a name. */
export type Refusal =
  | { readonly _tag: "EmptyName" }
  | { readonly _tag: "NameTooLong"; readonly max: number };

export type GreetError = Refusal | { readonly _tag: "Unreachable" };
// #endregion example

/** Your own application logic, which runs on the server. `lib/server` contains it. */
export class Backend extends Context.Service<
  Backend,
  {
    readonly about: Effect.Effect<About>;
    readonly greet: (name: string) => Effect.Effect<Greeting, GreetError>; // #example
  }
>()("web/lib/platform/Backend") {}
