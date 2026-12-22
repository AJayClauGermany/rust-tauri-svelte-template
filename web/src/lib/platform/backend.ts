import { Context, type Effect } from "effect";

export interface Greeting {
  readonly message: string;
}

export type GreetError =
  | { readonly _tag: "EmptyName" }
  | { readonly _tag: "NameTooLong"; readonly max: number };

/** Your own application logic. In the desktop app this is Rust. */
export class Backend extends Context.Service<
  Backend,
  {
    readonly greet: (name: string) => Effect.Effect<Greeting, GreetError>;
  }
>()("web/lib/platform/Backend") {}
