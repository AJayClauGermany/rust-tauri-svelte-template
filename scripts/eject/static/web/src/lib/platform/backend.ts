import { Context, type Effect } from "effect";

interface Greeting {
  readonly message: string;
}

export type GreetError =
  | { readonly _tag: "EmptyName" }
  | { readonly _tag: "NameTooLong"; readonly max: number };

/** Your own application logic, or calls to a server. */
export class Backend extends Context.Service<
  Backend,
  {
    readonly greet: (name: string) => Effect.Effect<Greeting, GreetError>;
  }
>()("web/lib/platform/Backend") {}
