# Recipes

The example feature sends one string to Rust. These are the next things that apps need, as they were solved in [Audio Noter](https://github.com/AJayClauGermany/audio-noter/tree/f8daaf621da13cd259d58b4ddef18840f632925a7ea827489d0826135c3bdb4c), which was made from this template. The links go to code that works.

## Where state belongs

"All logic in the core" does not mean all state. Ask what would have to be written again for another interface, such as a terminal:

| What                                                      | Where                                                           |
| --------------------------------------------------------- | --------------------------------------------------------------- |
| Rules: what is valid, what follows from what, how to sort | `crates/core`, as functions from values to values               |
| What needs the computer: files, devices, long work        | A crate of its own, behind a service in `platform.ts`           |
| What was entered, selected or is open, and when to save   | The frontend, in a class in a `*.svelte.ts` file                |
| What has to survive a restart                             | Saved by the frontend through `KeyValueStore`, or by that crate |

A queue or a player that only exists while the window is open belongs to the frontend. If it has to continue without the window, it belongs to Rust.

## Structs, lists and enums

Types that go to the frontend copy the derives of `Greeting`. Types that come from it work the same way, as arguments of the command. For the browser, the function in `crates/wasm` takes `Ts<T>` and calls `to_rust()`, see [`lib.rs`](https://github.com/AJayClauGermany/audio-noter/blob/f8daaf621da13cd259d58b4ddef18840f632925a7ea827489d0826135c3bdb4c/crates/wasm/src/lib.rs).

## Calls that cannot fail

A command that returns `T` instead of `Result<T, E>` has no `status`, so `call` in `platform/command.ts` does not fit. Add this next to it, and let `call` use it:

```ts
/** Like `call`, for functions in Rust that cannot fail. */
export const compute = <A>(name: string, command: () => A | Promise<A>): Effect.Effect<A> =>
  Effect.promise(async () => {
    const result = await command();
    return result;
  }).pipe(Effect.withSpan(name));
```

## Progress and streams

On the desktop, the command takes a `tauri::ipc::Channel<T>` and sends to it. The service in `platform/` takes a callback, so that the web can do it differently:

```rust
#[tauri::command]
pub(crate) async fn model_download(
    voice: State<'_, AppVoice>,
    model: Model,
    on_progress: Channel<u8>,
) -> Result<(), DownloadError> {
    // Sending fails once the page is gone, which then has nobody to tell.
    voice.download(model, move |percent| drop(on_progress.send(percent))).await
}
```

```ts
download: (model, onProgress) =>
  call("transcriber.download", () => commands.modelDownload(model, new Channel(onProgress))),
```

Run what takes long and does not wait with `tauri::async_runtime::spawn_blocking`, or it blocks other commands.

## Binary data

An array of numbers in JSON is several times larger than the data. Send raw bytes instead: the command takes `tauri::ipc::Request` and reads `InvokeBody::Raw`, with anything else in headers, and returns `tauri::ipc::Response`. See [`voice.rs`](https://github.com/AJayClauGermany/audio-noter/blob/f8daaf621da13cd259d58b4ddef18840f632925a7ea827489d0826135c3bdb4c/crates/desktop/src/voice.rs) and [`voice.ts`](https://github.com/AJayClauGermany/audio-noter/blob/f8daaf621da13cd259d58b4ddef18840f632925a7ea827489d0826135c3bdb4c/web/src/lib/platform/tauri/voice.ts).

## What only the desktop can do

1. Write a crate, such as `crates/voice`. Its types derive `specta::Type`, but not `Tsify`.
2. Add commands in a file of their own in `crates/desktop/src`, register them in `ipc()`, and run `mask bindings`.
3. Describe the service in `platform/`. Take its types from Rust: `import type { Model } from "./tauri/bindings.ts"`. Fallow allows that for types only.
4. Implement it in `platform/tauri` and in `platform/web`, where it may fail with a typed error, or say that nothing is available.
5. Add a check to `contract.ts` that also passes where the device is missing, as on CI.

If the crate needs a system library or must stay out of other crates, these files change too:

| File                                                             | What                                                    |
| ---------------------------------------------------------------- | ------------------------------------------------------- |
| `deny.toml`                                                      | Which crates may depend on it, and new licences         |
| `mise.toml`                                                      | The library, below "What Tauri needs"                   |
| `.github/workflows/desktop.yml` and `.github/drafts/release.yml` | The library, in `apt-get install`                       |
| `.github/workflows/rust.yml`                                     | `--exclude` the crate, and check it in `desktop.yml`    |
| `scripts/eject.sh`                                               | Remove the crate for `rust`, if it is of no use there   |
| `crates/desktop/Info.plist`                                      | Why macOS should allow a device, such as the microphone |

`.github/workflows/platforms.yml` compiles it for macOS and Windows.

## Servers on the same computer

The desktop app may call every HTTPS address, but `http://localhost` only during development. For a tool that people run themselves, such as Ollama, add its address to `crates/desktop/capabilities/default.json`: `{ "url": "http://localhost:11434/*" }`.

## Another interface in Rust

After `mask eject rust`, or next to Tauri, an interface is a crate that depends on `app-core` and contains no logic, like `crates/cli`. The terminal interface shows how to test one: state in a struct, `handle` changes it, `draw` shows it. For a native window, choose a toolkit from [blessed.rs](https://blessed.rs/crates#section-graphics-subsection-gui).
