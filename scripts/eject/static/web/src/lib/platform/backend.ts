import { Context, type Effect } from "effect";

interface About {
  readonly version: string;
}

// #region example
interface Greeting {
  readonly message: string;
}

export type GreetError =
  | { readonly _tag: "EmptyName" }
  | { readonly _tag: "NameTooLong"; readonly max: number };
// #endregion example

/** Your own application logic, or calls to a server. */
export class Backend extends Context.Service<
  Backend,
  {
    readonly about: Effect.Effect<About>;
    // #region example
    readonly greet: (name: string) => Effect.Effect<Greeting, GreetError>;
    // #endregion example
  }
>()("web/lib/platform/Backend") {}
