import { Context, type Effect } from "effect";

export interface Greeting {
  readonly message: string;
}

/** Why the server refuses a name. */
export type Refusal =
  | { readonly _tag: "EmptyName" }
  | { readonly _tag: "NameTooLong"; readonly max: number };

export type GreetError = Refusal | { readonly _tag: "Unreachable" };

/** Your own application logic, which runs on the server. `lib/server` contains it. */
export class Backend extends Context.Service<
  Backend,
  {
    readonly greet: (name: string) => Effect.Effect<Greeting, GreetError>;
  }
>()("web/lib/platform/Backend") {}
