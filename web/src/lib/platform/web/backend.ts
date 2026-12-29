import { Effect, Layer } from "effect";

import { Backend } from "../backend.ts";
import { compute } from "../command.ts";
import { call } from "../command.ts"; // #example
import init, { about } from "./wasm/app_wasm.js";
import { greet } from "./wasm/app_wasm.js"; // #example
import wasm from "./wasm/app_wasm_bg.wasm?url";

/** Runs `app-core` in the browser, as WebAssembly. */
export const WebBackend = Layer.effect(
  Backend,
  Effect.promise(() => init({ module_or_path: wasm })).pipe(
    Effect.as({
      about: compute("about", about),
      greet: (name) => call("greet", () => greet(name)), // #example
    }),
  ),
);
