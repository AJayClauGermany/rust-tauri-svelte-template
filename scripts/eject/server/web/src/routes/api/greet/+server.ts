import { error } from "@sveltejs/kit";
import { Effect, Option, Schema } from "effect";

import { greet } from "#lib/server/greeting.ts";

import type { RequestHandler } from "./$types";

const parse = Schema.decodeUnknownOption(
  Schema.fromJsonString(Schema.Struct({ name: Schema.String })),
);

export const POST: RequestHandler = async ({ request }) => {
  const body = parse(await request.text());
  if (Option.isNone(body)) {
    error(400);
  }
  return Effect.runPromise(
    greet(body.value.name).pipe(
      Effect.match({
        onSuccess: (greeting) => Response.json(greeting),
        onFailure: (refusal) => Response.json(refusal, { status: 422 }),
      }),
    ),
  );
};
