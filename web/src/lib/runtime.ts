import type { Layer, ManagedRuntime } from "effect";
import { createContext } from "svelte";

import type { Backend } from "./backend/backend.ts";

/** Services available to every component. Add new ones with `|`. */
export type AppServices = Backend;

export type AppLayer = Layer.Layer<AppServices>;

/** The root layout provides the runtime; components run Effects with `getRuntime().runPromise(…)`. */
export const [getRuntime, setRuntime] =
  createContext<ManagedRuntime.ManagedRuntime<AppServices, never>>();
