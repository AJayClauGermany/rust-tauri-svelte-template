import { Layer } from "effect";

import { Backend } from "../backend.ts";
import { call } from "../command.ts";
import { commands } from "./bindings.ts";

/**
 * Calls the Rust commands. Does not compile if `Backend` and the generated bindings disagree.
 *
 * Rust rejects half an emoji, so `toWellFormed` replaces it, as browsers do for WebAssembly.
 */
export const TauriBackend = Layer.succeed(Backend, {
  greet: (name) => call("greet", () => commands.greet(name.toWellFormed())),
});
