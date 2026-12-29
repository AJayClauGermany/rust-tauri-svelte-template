// Runs on the server. In the browser, importing it gives functions that call the server.
import { command } from "$app/server";
import { Schema } from "effect"; // #example

import * as server from "../../server/about.ts";
import * as greeting from "../../server/greeting.ts"; // #example
import { toOutcome } from "../../server/outcome.ts"; // #example

export const about = command(() => server.about());

// #region example
export const greet = command(Schema.toStandardSchemaV1(Schema.String), (name) =>
  toOutcome(greeting.greet(name)),
);
// #endregion example
