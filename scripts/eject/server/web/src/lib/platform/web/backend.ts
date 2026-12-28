import { Effect, Layer } from "effect";
import { HttpClient, HttpClientRequest, HttpClientResponse } from "effect/http";

import { Backend, type GreetError, Greeting, Refusal } from "../backend.ts";

const unreachable: GreetError = { _tag: "Unreachable" };

/** Calls the server, see `routes/api`. */
export const WebBackend = Layer.effect(
  Backend,
  Effect.map(HttpClient.HttpClient, (client) => ({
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
  })),
);
