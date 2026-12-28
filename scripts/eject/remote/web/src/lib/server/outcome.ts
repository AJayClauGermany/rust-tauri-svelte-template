import { Effect } from "effect";

/** Expected errors become values, because SvelteKit hides what is thrown from the browser. */
export const toOutcome = <A, E>(effect: Effect.Effect<A, E>) =>
  Effect.runPromise(
    effect.pipe(
      Effect.match({
        onSuccess: (data) => ({ status: "ok" as const, data }),
        onFailure: (error) => ({ status: "error" as const, error }),
      }),
    ),
  );
