import { Effect, Layer } from "effect";
import { KeyValueStore } from "effect/persistence";

import { call } from "../command.ts";
import { commands, type StorageError } from "./bindings.ts";

const run = <A>(method: string, command: Parameters<typeof call<A, StorageError>>[1]) =>
  call(`storage.${method}`, command).pipe(
    Effect.mapError(({ message }) => new KeyValueStore.KeyValueStoreError({ method, message })),
  );

const keys = run("keys", () => commands.storageKeys());

/**
 * Stores data through `app-storage`, in the app's data directory. Rust rejects half an emoji, so
 * `toWellFormed` replaces it.
 */
export const TauriStorage = Layer.succeed(
  KeyValueStore.KeyValueStore,
  KeyValueStore.makeStringOnly({
    get: (key) =>
      run("get", () => commands.storageGet(key.toWellFormed())).pipe(
        Effect.map((value) => value ?? undefined),
      ),
    set: (key, value) =>
      run("set", () => commands.storageSet(key.toWellFormed(), value.toWellFormed())).pipe(
        Effect.asVoid,
      ),
    remove: (key) =>
      run("remove", () => commands.storageRemove(key.toWellFormed())).pipe(Effect.asVoid),
    clear: run("clear", () => commands.storageClear()).pipe(Effect.asVoid),
    keys,
    size: keys.pipe(Effect.map((all) => all.length)),
  }),
);
