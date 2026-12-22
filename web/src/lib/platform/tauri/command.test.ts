import { expect, it } from "@effect/vitest";
import { clearMocks, mockIPC } from "@tauri-apps/api/mocks";
import { Cause, Effect, Exit } from "effect";
import { afterEach } from "vite-plus/test";

import { Backend } from "../backend.ts";
import { TauriBackend } from "./backend.ts";

const greet = Backend.use((backend) => backend.greet("Ada")).pipe(Effect.provide(TauriBackend));

afterEach(clearMocks);

it.effect("calls the Rust command", () =>
  Effect.gen(function* () {
    mockIPC((command, args) => ({ message: `${command} ${JSON.stringify(args)}` }));
    expect(yield* greet).toEqual({ message: 'greet {"name":"Ada"}' });
  }),
);

it.effect("exposes errors from the command", () =>
  Effect.gen(function* () {
    mockIPC(() => Promise.reject({ _tag: "EmptyName" }));
    expect(yield* Effect.flip(greet)).toEqual({ _tag: "EmptyName" });
  }),
);

it.effect("treats IPC failures as defects", () =>
  Effect.gen(function* () {
    mockIPC(() => Promise.reject("Command greet not found"));
    const exit = yield* Effect.exit(greet);
    expect(Exit.isFailure(exit) && Cause.hasDies(exit.cause)).toBe(true);
  }),
);
