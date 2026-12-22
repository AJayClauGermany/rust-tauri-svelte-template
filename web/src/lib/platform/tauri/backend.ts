import { Layer } from "effect";

import { Backend } from "../backend.ts";
import { commands } from "./bindings.ts";
import { call } from "./command.ts";

/** Calls the Rust commands. Does not compile if `Backend` and the generated bindings disagree. */
export const TauriBackend = Layer.succeed(Backend, {
  greet: (name) => call(() => commands.greet(name)),
});
