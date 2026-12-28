import { Context, type Effect, Schema } from "effect";

export const Greeting = Schema.Struct({ message: Schema.String });
export type Greeting = typeof Greeting.Type;

/** Why the server refuses a name. */
export const Refusal = Schema.Union([
  Schema.TaggedStruct("EmptyName", {}),
  Schema.TaggedStruct("NameTooLong", { max: Schema.Finite }),
]);
export type Refusal = typeof Refusal.Type;

export type GreetError = Refusal | { readonly _tag: "Unreachable" };

/** Your own application logic, which runs on the server. `lib/server` contains it. */
export class Backend extends Context.Service<
  Backend,
  {
    readonly greet: (name: string) => Effect.Effect<Greeting, GreetError>;
  }
>()("web/lib/platform/Backend") {}
