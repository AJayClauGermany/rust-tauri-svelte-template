import { Layer } from "effect";

import { Backend } from "../backend.ts";
import { compute } from "../command.ts";
import { call } from "../command.ts"; // #example
import { commands } from "./bindings.ts";

/**
 * Calls the Rust commands. Does not compile if `Backend` and the generated bindings disagree.
 *
 * Call `toWellFormed` on text. Rust rejects half an emoji, which browsers replace for WebAssembly, but
 * only in plain text: inside an object, `platform/web` has to do the same.
 */
export const TauriBackend = Layer.succeed(Backend, {
  about: compute("about", () => commands.about()),
  greet: (name) => call("greet", () => commands.greet(name.toWellFormed())), // #example
});
