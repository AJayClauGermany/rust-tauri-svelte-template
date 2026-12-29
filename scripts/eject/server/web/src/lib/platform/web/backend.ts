import { Effect, Layer } from "effect";
import { HttpClient, HttpClientResponse } from "effect/http";
import { HttpClientRequest } from "effect/http"; // #example

import { About, Backend } from "../backend.ts";
import { type GreetError, Greeting, Refusal } from "../backend.ts"; // #example

const unreachable: GreetError = { _tag: "Unreachable" }; // #example

/** Calls the server, see `routes/api`. */
export const WebBackend = Layer.effect(
  Backend,
  Effect.map(HttpClient.HttpClient, (client) => ({
    // Whoever sees the page has just reached the server, so failing is not expected.
    about: client
      .get("/api/about")
      .pipe(
        Effect.flatMap(HttpClientResponse.schemaBodyJson(About)),
        Effect.orDie,
        Effect.withSpan("WebBackend.about"),
      ),
    // #region example
    greet: Effect.fn("WebBackend.greet")(function* (name: string) {
      const request = HttpClientRequest.post("/api/greet").pipe(
        HttpClientRequest.bodyJsonUnsafe({ name }),
      );
      const response = yield* client
        .execute(request)
        .pipe(Effect.mapError((): GreetError => unreachable));
      if (response.status === 422) {
        const refusal = yield* HttpClientResponse.schemaBodyJson(Refusal)(response).pipe(
          Effect.mapError((): GreetError => unreachable),
        );
        return yield* Effect.fail<GreetError>(refusal);
      }
      return yield* HttpClientResponse.filterStatusOk(response).pipe(
        Effect.flatMap(HttpClientResponse.schemaBodyJson(Greeting)),
        Effect.mapError((): GreetError => unreachable),
      );
    }),
    // #endregion example
  })),
);
