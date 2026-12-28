// Runs on the server. In the browser, importing it gives a function that calls the server.
import { command } from "$app/server";
import { Schema } from "effect";

import * as greeting from "../../server/greeting.ts";
import { toOutcome } from "../../server/outcome.ts";

export const greet = command(Schema.toStandardSchemaV1(Schema.String), (name) =>
  toOutcome(greeting.greet(name)),
);
