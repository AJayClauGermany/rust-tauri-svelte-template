# Recipes

What apps need next, after the one call that every project starts with. Most of it was solved in [Audio Noter](https://github.com/AJayClauGermany/audio-noter/tree/f8daaf621da13cd259d58b4ddef18840f632925a7ea827489d0826135c3bdb4c), which was made from this template. The links go to code that works.

## Calls to Rust

`about` shows one that cannot fail: `compute` in `platform/command.ts` calls it. One that can fail returns a `Result`, and `call` turns its error into an Effect error. The template greets people by name, and [its example](https://github.com/AJayClauGermany/rust-tauri-svelte-template/tree/main/web/src/lib/greeting) goes all the way:

1. In `crates/core`, a type that is always valid, and an enum that says why a value is not. It needs `cargo add thiserror --package app-core`, and `_tag` makes it an Effect error:

   ```rust
   /// Parsing is the only way to get one, so code that takes a `Name` has nothing left to check.
   #[derive(Debug, Clone, PartialEq, Eq)]
   pub struct Name(String);

   impl FromStr for Name {
       type Err = GreetError;
       // …
   }

   #[derive(Debug, Clone, PartialEq, Eq, thiserror::Error, Serialize, Deserialize)]
   #[cfg_attr(feature = "specta", derive(specta::Type))]
   #[cfg_attr(feature = "wasm", derive(tsify::Tsify))]
   #[serde(tag = "_tag")]
   pub enum GreetError {
       #[error("name must not be empty")]
       EmptyName,
       #[error("name must be at most {max} characters")]
       NameTooLong { max: u32 },
   }
   ```

2. In `crates/desktop/src/commands.rs`:

   ```rust
   #[tauri::command]
   pub(crate) fn greet(name: &str) -> Result<Greeting, GreetError> {
       Ok(app_core::greet(&name.parse()?))
   }
   ```

3. In `crates/wasm/src/lib.rs`, where `outcomes!` gives the result a name that TypeScript can see:

   ```rust
   outcomes! {
       /// What `greet` returns.
       GreetOutcome = Result<Greeting, GreetError>;
   }

   #[wasm_bindgen]
   pub fn greet(name: &str) -> Result<Ts<GreetOutcome>, JsError> {
       Ok(GreetOutcome::from(name.parse().map(|name| app_core::greet(&name))).into_ts()?)
   }
   ```

4. In `backend.ts` of `platform/tauri`. Rust rejects half an emoji, so call `toWellFormed` on text. Browsers do the same for a plain `&str`, so `platform/web` does not need it here:

   ```ts
   greet: (name) => call("greet", () => commands.greet(name.toWellFormed())),
   ```

5. In the component, say what each error means, and also catch defects. Otherwise, a bug in Rust leaves a form waiting forever:

   ```ts
   Effect.match({ onSuccess: show, onFailure: explain }),
   Effect.catchDefect((defect) => Effect.logError(defect).pipe(Effect.as(somethingWentWrong))),
   ```

## Structs, lists and enums

Types that go to the frontend copy the derives of `About`. Types that come from it work the same way, as arguments of the command. For the browser, the function in `crates/wasm` takes `Ts<T>` and calls `to_rust()`, see [`lib.rs`](https://github.com/AJayClauGermany/audio-noter/blob/f8daaf621da13cd259d58b4ddef18840f632925a7ea827489d0826135c3bdb4c/crates/wasm/src/lib.rs).

Text inside them travels as JSON, so half an emoji there also crashes in browsers. Write a function in `platform/backend.ts` that calls `toWellFormed` on what people type in, and use it in `backend.ts` of both platforms. Let `contract.ts` send `"a\uD83D"` to prove it.

## Where state belongs

"All logic in the core" does not mean all state. Ask what would have to be written again for another interface, such as a terminal:

| What                                                      | Where                                                           |
| --------------------------------------------------------- | --------------------------------------------------------------- |
| Rules: what is valid, what follows from what, how to sort | `crates/core`, as functions from values to values               |
| What needs the computer: files, devices, long work        | A crate of its own, behind a service in `platform.ts`           |
| What was entered, selected or is open, and when to save   | The frontend, in a class in a `*.svelte.ts` file                |
| What has to survive a restart                             | Saved by the frontend through `KeyValueStore`, or by that crate |

A queue or a player that only exists while the window is open belongs to the frontend. If it has to continue without the window, it belongs to Rust.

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
6. If it writes to something that belongs to someone else, such as the files of another program, also test that from end to end. [docs/testing.md](testing.md#end-to-end-tests) says why.

If the crate needs a system library or must stay out of other crates, these files change too:

| File                                                                                    | What                                                    |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `deny.toml`                                                                             | Which crates may depend on it, and new licences         |
| `mise.toml`                                                                             | The library, below "What Tauri needs"                   |
| `desktop.yml` and `builds.yml` in `.github/workflows`, and `.github/drafts/release.yml` | The library, in `apt-get install`                       |
| `.github/workflows/rust.yml`                                                            | `--exclude` the crate, and check it in `desktop.yml`    |
| `crates/desktop/Info.plist`                                                             | Why macOS should allow a device, such as the microphone |

`.github/workflows/platforms.yml` compiles it for macOS and Windows.

## Servers on the same computer

The desktop app may call every HTTPS address, but `http://localhost` only during development. For a tool that people run themselves, such as Ollama, add its address to `crates/desktop/capabilities/default.json`: `{ "url": "http://localhost:11434/*" }`.

## Another interface in Rust

An interface is a crate that depends on `app-core` and contains no logic, like `crates/cli`. The terminal interface of the template, in [`tui.rs`](https://github.com/AJayClauGermany/rust-tauri-svelte-template/blob/main/crates/cli/src/tui.rs), shows how to test one: state in a struct, `handle` changes it, `draw` shows it. The tests press keys, and compare the whole screen with text files. For a native window, choose a toolkit from [blessed.rs](https://blessed.rs/crates#section-graphics-subsection-gui).

## SQLite instead of a JSON file

The desktop app keeps its data in a JSON file. For SQLite, add `default = ["sqlite"]` to the features in `crates/desktop/Cargo.toml`. Data that exists is not carried over.

## Which crates work in browsers

`crates/core` has no files, processes, sockets, threads or system clock. Three checks enforce this:

- `cargo lint` rejects those parts of the standard library, listed in `crates/core/clippy.toml`. A plain build does not: they compile for browsers and fail when called.
- `cargo wasm` fails for crates that do not support browsers. A crate that compiles but fails when called is not caught, so call new ones from `contract.ts`.
- TypeScript fails if a platform lacks something the frontend uses.

Prefer the recommendations of [blessed.rs](https://blessed.rs/crates). These were called successfully in WebAssembly: `argon2`, `futures`, `indexmap`, `itertools`, `jiff`, `rand`, `regex`, `rust_decimal`, `sha2`, `uuid` and, for measuring time, `web-time`. Some need a feature for browsers. Enable it in `crates/wasm`, not in the core: `js` for `jiff` and `uuid`, `wasm_js` for the version of `getrandom` that `rand` uses.
