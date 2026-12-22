import { Effect, Predicate } from "effect";

type CommandResult<A, E> = { status: "ok"; data: A } | { status: "error"; error: E };

/**
 * Turns a generated command into an Effect. Tagged errors returned by the command are typed.
 * Anything else, such as the plain strings Tauri rejects with when a command is missing or not
 * permitted, is a bug and becomes a defect.
 */
export const call = <A, E extends { readonly _tag: string }>(
  command: () => Promise<CommandResult<A, E>>,
): Effect.Effect<A, E> =>
  Effect.promise(command).pipe(
    Effect.flatMap((result) => {
      if (result.status === "ok") {
        return Effect.succeed(result.data);
      }
      return Predicate.hasProperty(result.error, "_tag")
        ? Effect.fail(result.error)
        : Effect.die(result.error);
    }),
  );
