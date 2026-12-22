import type { ManagedRuntime } from "effect";
import { createContext } from "svelte";

import type { Platform } from "./platform/platform.ts";

/** The root layout provides the runtime; components run Effects with `getRuntime().runPromise(…)`. */
export const [getRuntime, setRuntime] =
  createContext<ManagedRuntime.ManagedRuntime<Platform, never>>();
