import { Context, type Effect, Schema } from "effect";

export const About = Schema.Struct({ version: Schema.String });
export type About = typeof About.Type;

// #region example
export const Greeting = Schema.Struct({ message: Schema.String });
export type Greeting = typeof Greeting.Type;

/** Why the server refuses a name. */
export const Refusal = Schema.Union([
  Schema.TaggedStruct("EmptyName", {}),
  Schema.TaggedStruct("NameTooLong", { max: Schema.Finite }),
]);
export type Refusal = typeof Refusal.Type;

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
